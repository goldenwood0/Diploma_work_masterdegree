import { Inject, Injectable, Optional, HttpException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { z } from 'zod';
import { Database } from './database.js';
import { searchableContent } from './content-search.js';
import { TutorBudgetError } from './tutor-budget.js';
import { QuizChecks } from './quiz-checks.js';
import { isAlphabetTest, wordsClosed } from './alphabet.js';
import { levelName, toCourseLanguage, type CourseLanguage } from './course-language.js';
import { TUTOR_PROVIDER, fillMissingHanzi, instructionsFor, missingHanzi, stripInsufficientOpening, tutorOutput, type TutorInput, type TutorProvider } from './tutor-provider.js';

const errorSummary = z.object({ items: z.array(z.object({ correct: z.boolean(), question: z.object({
  kind: z.enum(['choice', 'match', 'order', 'gap', 'input', 'dictation']),
  topic: z.enum(['greetings', 'introductions', 'courtesy', 'numbers', 'countries', 'age', 'family', 'dates', 'food', 'shopping', 'places', 'time', 'study', 'hobbies', 'weather', 'transport', 'home', 'people']).optional(),
  skill: z.enum(['vocabulary', 'grammar', 'reading', 'listening', 'writing']).optional(),
}) })).max(30) });
// The graded snapshot the learner already sees after submitting a quiz.
const localizedText = z.object({ ru: z.string(), kk: z.string(), en: z.string() });
const answerOption = z.object({ id: z.string(), text: localizedText });
const gradedAttempt = z.object({ items: z.array(z.object({
  correct: z.boolean(), value: z.union([z.string(), z.array(z.string())]),
  expected: z.union([z.string(), localizedText, z.array(localizedText)]), explanation: localizedText,
  question: z.object({ kind: z.string(), prompt: localizedText, options: z.array(answerOption).optional(), right: z.array(answerOption).optional() }),
})).max(30) });
type Language = 'ru' | 'kk' | 'en';
export function describeMistakes(result: unknown, language: Language) {
  const parsed = gradedAttempt.safeParse(result);
  if (!parsed.success) return [];
  const short = (value: string) => redact(value).slice(0, 300);
  return parsed.data.items.filter(item => !item.correct).slice(0, 5).map(item => {
    const choices = item.question.options ?? item.question.right ?? [];
    const show = (id: string) => choices.find(option => option.id === id)?.text[language] ?? id;
    const expected = typeof item.expected === 'string' ? item.expected : Array.isArray(item.expected) ? item.expected.map(text => text[language]).join(' · ') : item.expected[language];
    return { kind: item.question.kind, prompt: short(item.question.prompt[language]), given: short(Array.isArray(item.value) ? item.value.map(show).join(' · ') : show(item.value)),
      expected: short(expected), explanation: short(item.explanation[language]) };
  });
}
// startLevel is an HSK level: other courses describe the level of the lesson instead.
const levelData = (target: CourseLanguage, startLevel = 1, number = 1) =>
  target === 'zh' ? { level: startLevel } : { level: 1, course: levelName(target, number) };
const fail = (code: string, status: number): never => { throw new HttpException({ message: code }, status); };
export function redact(value: string) {
  return value.replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, '[redacted]')
    .replace(/\b(?:Bearer\s+\S+|sk-[\w-]+|[a-f0-9]{64}|eyJ[\w-]+\.[\w-]+\.[\w-]+)\b/gi, '[redacted]')
    .replace(/(?:password|пароль|құпиясөз|token|api[_ -]?key)\s*[:=]\s*\S+/gi, '[redacted]');
}
@Injectable()
export class TutorService {
  private buckets = new Map<string, { count: number; until: number }>();
  private active = new Set<string>();
  // Bounded process-local ledger: no prompts or personal data.
  readonly usage: Array<{ status: string; provider: string; inputTokens?: number; outputTokens?: number; cost?: { amount: number; currency: string } }> = [];
  constructor(private db: Database, @Inject(TUTOR_PROVIDER) private provider: TutorProvider, @Optional() private checks?: QuizChecks) {}
  status() { return { provider: this.provider.kind }; }
  async context(userId: string, input: TutorInput) {
    if (input.mode === 'chat') {
      // Free chat about the language being learned: no lesson, material or quiz data, only the learner's own level and language.
      const settings = await this.db.userSettings.findUnique({ where: { userId }, select: { startLevel: true, explanationLanguage: true, learningLanguage: true } });
      const target = toCourseLanguage(settings?.learningLanguage);
      const language = (['ru', 'kk', 'en'].includes(settings?.explanationLanguage ?? '') ? settings!.explanationLanguage : 'ru') as Language;
      return { target, data: { ...levelData(target, settings?.startLevel, 1), language, mode: input.mode, material: '', errors: [],
        text: redact(input.text), history: input.history.map(m => ({ role: m.role, text: redact(m.text) })) } };
    }
    // An undefined slug would drop the filter and match any published lesson.
    if (!input.lessonSlug) throw new NotFoundException('TUTOR_LESSON_UNAVAILABLE');
    const lesson = await this.db.lesson.findFirst({
      where: { slug: input.lessonSlug, published: true, blocks: { some: {} } },
      select: { id: true, revision: true, prerequisiteId: true, prerequisite: { select: { revision: true } },
        blocks: { orderBy: { position: 'asc' }, select: { kind: true, content: true } },
        quiz: { select: { id: true, revision: true } },
        unit: { select: { level: { select: { number: true, curriculumId: true, curriculum: { select: { language: true } } } } } } },
    });
    if (!lesson) throw new NotFoundException('TUTOR_LESSON_UNAVAILABLE');
    if (lesson.unit && await wordsClosed(this.db, userId, lesson.unit.level)) throw new ForbiddenException('TUTOR_LESSON_LOCKED');
    if (lesson.prerequisiteId && !isAlphabetTest(input.lessonSlug)) {
      const prior = await this.db.lessonProgress.findUnique({ where: { userId_lessonId: { userId, lessonId: lesson.prerequisiteId } } });
      if (!prior?.completedAt || prior.revision !== lesson.prerequisite?.revision) throw new ForbiddenException('TUTOR_LESSON_LOCKED');
    }
    const settings = await this.db.userSettings.findUnique({ where: { userId }, select: { startLevel: true, explanationLanguage: true } });
    const progress = await this.db.lessonProgress.findUnique({ where: { userId_lessonId: { userId, lessonId: lesson.id } } });
    const language = (['ru', 'kk', 'en'].includes(settings?.explanationLanguage ?? '') ? settings!.explanationLanguage : 'ru') as Language;
    const index = progress?.revision === lesson.revision ? Math.min(progress.nextBlock, lesson.blocks.length - 1) : 0;
    // Retrieval is scoped to this published accessible lesson and reached blocks.
    const reached = lesson.blocks.slice(0, index + 1);
    const query = input.text.toLocaleLowerCase();
    const related = query ? reached.filter((b, i) => i !== index && searchableContent([b]).toLocaleLowerCase().includes(query)).slice(-2) : [];
    // A mistake review needs the whole reached lesson, not only the current block.
    const material = redact(searchableContent(input.mode === 'mistakes' ? reached : [reached[index], ...related], { languages: [language], toneless: false })).slice(0, 8000);
    const attempts = lesson.quiz ? await this.db.quizAttempt.findMany({
      where: { userId, quizId: lesson.quiz.id, lessonRevision: lesson.revision, quizRevision: lesson.quiz.revision },
      orderBy: { createdAt: 'desc' }, take: 3, select: { result: true },
    }) : [];
    const errors = attempts.flatMap(a => {
      const parsed = errorSummary.safeParse(a.result);
      return parsed.success ? parsed.data.items.filter(i => !i.correct).map(i => i.question) : [];
    }).slice(0, 10);
    // Latest attempt of the current revisions only; nothing to review is an explicit state.
    const checked = input.questionId && lesson.quiz ? this.checks?.get(userId, lesson.quiz.id, lesson.quiz.revision, input.questionId) : undefined;
    const mistakes = input.mode !== 'mistakes' ? undefined
      : input.questionId ? (checked && !checked.result.correct ? describeMistakes({ items: [checked.result] }, language) : [])
      : describeMistakes(attempts[0]?.result, language);
    if (mistakes && !mistakes.length) fail('TUTOR_NO_MISTAKES', 409);
    const target = toCourseLanguage(lesson.unit?.level.curriculum.language);
    return { target, data: { ...levelData(target, settings?.startLevel, lesson.unit?.level.number), language, ...(mistakes ? { mistakes } : {}),
      mode: input.mode, material, errors, text: redact(input.text), history: input.history.map(m => ({ role: m.role, text: redact(m.text) })) } };
  }
  // Chinese words of a published lesson with their pinyin: vocabulary, readings and audio phrases.
  private async lessonWords(slug: string) {
    const lesson = await this.db.lesson.findFirst({ where: { slug, published: true }, select: { blocks: { select: { content: true } } } });
    const words: Array<{ hanzi: string; pinyin: string }> = [];
    const pair = z.object({ hanzi: z.string(), pinyin: z.string() });
    for (const { content } of lesson?.blocks ?? []) {
      const parsed = z.object({ words: z.array(pair).optional(), hanzi: z.string().optional(), pinyin: z.string().optional() }).safeParse(content);
      if (!parsed.success) continue;
      words.push(...(parsed.data.words ?? []));
      if (parsed.data.hanzi && parsed.data.pinyin) words.push({ hanzi: parsed.data.hanzi, pinyin: parsed.data.pinyin });
    }
    return words;
  }
  async ask(userId: string, input: TutorInput, signal: AbortSignal, timeoutMs = this.provider.timeoutMs ?? 20000) {
    const now = Date.now();
    for (const [id, b] of this.buckets) if (b.until <= now) this.buckets.delete(id);
    const bucket = this.buckets.get(userId) ?? { count: 0, until: now + 60000 };
    if (bucket.count >= 10 || this.active.has(userId) || this.active.size >= 20 || this.buckets.size >= 10000) fail('TUTOR_LIMIT', 429);
    this.buckets.set(userId, { ...bucket, count: bucket.count + 1 });
    this.active.add(userId);
    const controller = new AbortController();
    let timedOut = false;
    const abort = () => controller.abort();
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
    const timer = setTimeout(() => { timedOut = true; abort(); }, timeoutMs);
    let status = 'failed';
    let result: z.infer<typeof tutorOutput> | undefined;
    let onAbort: () => void = () => {};
    try {
      if (controller.signal.aborted) fail(timedOut ? 'TUTOR_TIMEOUT' : 'TUTOR_CANCELLED', timedOut ? 504 : 408);
      const aborted = new Promise<never>((_, reject) => {
        onAbort = () => reject(new Error('aborted'));
        controller.signal.addEventListener('abort', onAbort, { once: true });
      });
      const { target, data } = await Promise.race([this.context(userId, input), aborted]);
      if (this.provider.kind === 'unconfigured') fail('TUTOR_NOT_CONFIGURED', 503);
      if (JSON.stringify(data).length > 16000) fail('TUTOR_CONTEXT_LIMIT', 413);
      const envelope = { system: instructionsFor(target, input.mode), data, maxOutputTokens: 1200 };
      const generate = async () => tutorOutput.parse(await Promise.race([this.provider.generate(envelope, controller.signal), aborted]));
      // A small local model sometimes runs into the token limit (a looping answer, seen in Kazakh):
      // one more attempt before reporting a provider error. Budget errors and cancellation are final.
      try { result = await generate(); }
      catch (error) {
        if (error instanceof TutorBudgetError || controller.signal.aborted) throw error;
        result = await generate();
      }
      // Small local models sometimes drop the Chinese characters and leave only pinyin or empty quotes,
      // in every mode (checked 01.12.2026); ask once more and keep the better answer.
      // The check looks for pinyin, so it applies to the Chinese course only.
      if (target === 'zh' && missingHanzi(result.text)) {
        const second = await generate();
        if (!missingHanzi(second.text)) result = second;
        else if (input.lessonSlug) result.text = fillMissingHanzi(result.text, await this.lessonWords(input.lessonSlug));
      }
      if (input.mode === 'mistakes') result.text = stripInsufficientOpening(result.text);
      result.text = redact(result.text);
      status = 'ok';
      return { ...result, provider: this.provider.kind };
    } catch (error) {
      if (error instanceof TutorBudgetError) { status = 'budget_blocked'; fail('TUTOR_BUDGET', 402); }
      if (error instanceof HttpException) { status = `http_${error.getStatus()}`; throw error; }
      status = controller.signal.aborted ? (timedOut ? 'timeout' : 'cancelled') : 'provider_error';
      fail(timedOut ? 'TUTOR_TIMEOUT' : controller.signal.aborted ? 'TUTOR_CANCELLED' : 'TUTOR_PROVIDER_ERROR', timedOut ? 504 : controller.signal.aborted ? 408 : 502);
    } finally {
      clearTimeout(timer); signal.removeEventListener('abort', abort); controller.signal.removeEventListener('abort', onAbort); this.active.delete(userId);
      this.usage.push({ status, provider: this.provider.kind, ...result?.usage, ...(result?.cost ? { cost: result.cost } : {}) });
      if (this.usage.length > 1000) this.usage.shift();
    }
  }
}
