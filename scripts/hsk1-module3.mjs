// HSK 1, module 3: lessons 13–19 and a module test. Together with modules 1–2 the course covers
// all 150 words of the HSK 1 (2015) list. Offline content only: writes docs/hsk1-content/module3.json
// after schema validation; never touches the database. DRAFT: needs a teacher's review of Chinese,
// pinyin and ru/kk/en (Kazakh was not written by a native speaker).
// Usage (after server:build): node scripts/hsk1-module3.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { draftSchema } from '../dist-server/content.schema.js';

const l = (ru, kk, en) => ({ ru, kk, en });
const same = text => l(text, text, text);
const word = (hanzi, pinyin, ru, kk, en) => ({ hanzi, pinyin, translation: l(ru, kk, en) });
const vocabulary = words => ({ kind: 'vocabulary', content: { title: l('Новые слова', 'Жаңа сөздер', 'New words'), words } });
const reading = (title, text, hanzi, pinyin, translation) => ({ kind: 'reading', content: { title, text, hanzi, pinyin, translation } });
const goal = (text, hanzi, pinyin, translation) => reading(l('Цель и порядок работы', 'Мақсат және жұмыс реті', 'Goal and sequence'), text, hanzi, pinyin, translation);
const dialogue = (hanzi, pinyin, translation) => reading(l('Диалог', 'Диалог', 'Dialogue'),
  l('Прочитайте диалог по ролям вслух, затем замените слова своими.', 'Диалогты рөлге бөліп дауыстап оқыңыз, содан кейін сөздерді өзіңізше ауыстырыңыз.', 'Read the dialogue aloud in roles, then swap in your own words.'),
  hanzi, pinyin, translation);
const opt = (id, text) => ({ id, text: typeof text === 'string' ? same(text) : text });
const choice = (id, topic, skill, prompt, options, correct, explanation) => ({ id, kind: 'choice', topic, skill, prompt, options: options.map(([key, text]) => opt(key, text)), correct, explanation });
// Pairs are listed in the correct order; the right column is shown rotated by one.
const match = (id, topic, prompt, pairs, explanation) => {
  const left = pairs.map(([text], i) => opt(`l${i}`, text));
  const right = pairs.map(([, text], i) => opt(`r${i}`, text));
  return { id, kind: 'match', topic, skill: 'vocabulary', prompt, left, right: [...right.slice(1), right[0]], correct: pairs.map((_, i) => `r${i}`), explanation };
};
// Words are given in the correct order; the learner sees them reversed.
const order = (id, topic, prompt, words, explanation) => ({ id, kind: 'order', topic, skill: 'grammar', prompt,
  options: words.map((w, i) => opt(`w${i}`, w)).reverse(), correct: words.map((_, i) => `w${i}`), explanation });
const input = (id, topic, prompt, accepted, explanation, skill = 'writing') => ({ id, kind: 'input', topic, skill, prompt, accepted, explanation });
const gap = (id, topic, prompt, accepted, explanation) => ({ id, kind: 'gap', topic, skill: 'grammar', prompt, accepted, explanation });
const quiz = questions => ({ kind: 'lesson', passPercent: 80, questions });

const lessons = [];

// 13. Time of day.
lessons.push({ slug: 'hsk1-time', draft: { title: l('Который час?', 'Сағат неше?', 'What time is it?'), minutes: 15, blocks: [
  goal(l('Цель: спросить и назвать время, сказать, когда вы что-то делаете. Нужны числа из урока 5.',
    'Мақсат: уақытты сұрау және айту, бір нәрсені қашан істейтініңізді айту. 5-сабақтағы сандар қажет.',
    'Goal: ask and tell the time and say when you do things. You need the numbers from lesson 5.'),
    '现在几点？', 'Xiànzài jǐ diǎn?', l('Который сейчас час?', 'Қазір сағат неше?', 'What time is it now?')),
  vocabulary([
    word('现在', 'xiànzài', 'сейчас', 'қазір', 'now'),
    word('点', 'diǎn', 'час (при указании времени)', 'сағат (уақытты айтқанда)', 'o’clock'),
    word('分钟', 'fēnzhōng', 'минута', 'минут', 'minute'),
    word('时候', 'shíhou', 'время, момент', 'уақыт, кез', 'time, moment'),
    word('上午', 'shàngwǔ', 'утро, первая половина дня', 'таң, түске дейін', 'morning'),
    word('中午', 'zhōngwǔ', 'полдень', 'түс', 'noon'),
    word('下午', 'xiàwǔ', 'вторая половина дня', 'түстен кейін', 'afternoon'),
    word('年', 'nián', 'год', 'жыл', 'year'),
    word('睡觉', 'shuì jiào', 'спать, ложиться спать', 'ұйықтау', 'to sleep'),
    word('回', 'huí', 'возвращаться', 'қайту', 'to return'),
  ]),
  reading(l('Время и 什么时候', 'Уақыт және 什么时候', 'Time and 什么时候'),
    l('Время: число + 点: 八点 — восемь часов. Минуты: 八点十分 — 8:10. Часть дня ставится перед временем: 下午三点 — три часа дня. Вопрос «когда?» — 什么时候; время стоит перед глаголом: 我十点睡觉.',
      'Уақыт: сан + 点: 八点 — сағат сегіз. Минуттар: 八点十分 — 8:10. Күн бөлігі уақыттың алдында тұрады: 下午三点 — күндізгі сағат үш. «Қашан?» сұрағы — 什么时候; уақыт етістіктің алдында тұрады: 我十点睡觉.',
      'Time: number + 点: 八点 is eight o’clock. Minutes: 八点十分 is 8:10. The part of the day comes first: 下午三点 is 3 p.m. “When?” is 什么时候; the time goes before the verb: 我十点睡觉.'),
    '我十点睡觉。', 'Wǒ shí diǎn shuì jiào.', l('Я ложусь спать в десять часов.', 'Мен сағат онда ұйықтаймын.', 'I go to bed at ten.')),
  dialogue('A：现在几点？\nB：现在中午十二点。\nA：你什么时候回家？\nB：下午五点。', 'A: Xiànzài jǐ diǎn?\nB: Xiànzài zhōngwǔ shí’èr diǎn.\nA: Nǐ shénme shíhou huí jiā?\nB: Xiàwǔ wǔ diǎn.',
    l('A: Который час?\nB: Сейчас двенадцать, полдень.\nA: Когда ты вернёшься домой?\nB: В пять часов дня.', 'A: Сағат неше?\nB: Қазір түскі сағат он екі.\nA: Үйге қашан қайтасың?\nB: Түстен кейін сағат беcте.', 'A: What time is it?\nB: It is twelve noon.\nA: When are you going home?\nB: At five in the afternoon.')),
], quiz: quiz([
  match('time-match', 'time', l('Сопоставьте слова и переводы.', 'Сөздер мен аудармаларды сәйкестендіріңіз.', 'Match the words and translations.'),
    [['上午', l('утро', 'таң', 'morning')], ['中午', l('полдень', 'түс', 'noon')], ['下午', l('вторая половина дня', 'түстен кейін', 'afternoon')]],
    l('上午 — до полудня, 中午 — полдень, 下午 — после полудня.', '上午 — түске дейін, 中午 — түс, 下午 — түстен кейін.', '上午 is morning, 中午 is noon, 下午 is afternoon.')),
  choice('time-read', 'time', 'reading', l('Сколько времени: 八点十分?', '八点十分 — сағат неше?', 'What time is 八点十分?'), [['810', '8:10'], ['1008', '10:08'], ['800', '8:00']], '810',
    l('八点 — 8 часов, 十分 — 10 минут: 8:10.', '八点 — сағат 8, 十分 — 10 минут: 8:10.', '八点 is 8 o’clock and 十分 is 10 minutes: 8:10.')),
  order('sleep-order', 'time', l('Соберите «Я ложусь спать в десять часов».', '«Мен сағат онда ұйықтаймын» сөйлемін құрастырыңыз.', 'Build “I go to bed at ten”.'), ['我', '十点', '睡觉'],
    l('Время стоит перед глаголом: 我 + 十点 + 睡觉.', 'Уақыт етістіктің алдында тұрады: 我 + 十点 + 睡觉.', 'The time goes before the verb: 我 + 十点 + 睡觉.')),
  gap('now-gap', 'time', l('Дополните «Который сейчас час?»: ___几点？', '«Қазір сағат неше?» сұрағын толықтырыңыз: ___几点？', 'Complete “What time is it now?”: ___几点？'), ['现在'],
    l('现在 (xiànzài) — сейчас: 现在几点？', '现在 (xiànzài) — қазір: 现在几点？', '现在 (xiànzài) means now: 现在几点？')),
  input('year-input', 'time', l('Напишите иероглиф «год».', '«Жыл» иероглифін жазыңыз.', 'Write the character for “year”.'), ['年'],
    l('年 (nián) — год: 二〇二六年 — 2026 год.', '年 (nián) — жыл: 二〇二六年 — 2026 жыл.', '年 (nián) means year: 二〇二六年 is the year 2026.')),
  choice('when-choice', 'time', 'reading', l('A: 你什么时候回家？ B: 下午五点。 Когда B вернётся домой?', 'A: 你什么时候回家？ B: 下午五点。 B үйге қашан қайтады?', 'A: 你什么时候回家？ B: 下午五点。 When will B go home?'),
    [['5pm', l('В 5 часов дня', 'Күндізгі сағат 5-те', 'At 5 p.m.')], ['5am', l('В 5 утра', 'Таңғы сағат 5-те', 'At 5 a.m.')], ['noon', l('В полдень', 'Түсте', 'At noon')]], '5pm',
    l('下午 — после полудня, 五点 — пять часов: в пять часов дня.', '下午 — түстен кейін, 五点 — сағат бес: күндізгі сағат беcте.', '下午 is afternoon and 五点 is five o’clock: 5 p.m.')),
]) } });

// 14. School and friends.
lessons.push({ slug: 'hsk1-school', draft: { title: l('Мои друзья и учёба', 'Достарым және оқу', 'Friends and study'), minutes: 15, blocks: [
  goal(l('Цель: рассказать, кто ваш учитель и друзья, что вы изучаете, и спросить «кто?».',
    'Мақсат: мұғаліміңіз бен достарыңыз кім екенін, не оқитыныңызды айту және «кім?» деп сұрау.',
    'Goal: say who your teacher and friends are, what you study, and ask “who?”.'),
    '我学习汉语。', 'Wǒ xuéxí Hànyǔ.', l('Я изучаю китайский язык.', 'Мен қытай тілін оқимын.', 'I study Chinese.')),
  vocabulary([
    word('老师', 'lǎoshī', 'учитель', 'мұғалім', 'teacher'),
    word('学生', 'xuésheng', 'ученик, студент', 'оқушы, студент', 'student'),
    word('同学', 'tóngxué', 'одноклассник, однокурсник', 'сыныптас, курстас', 'classmate'),
    word('朋友', 'péngyou', 'друг', 'дос', 'friend'),
    word('认识', 'rènshi', 'знать (кого-то), познакомиться', 'таныс болу, танысу', 'to know (someone), to meet'),
    word('高兴', 'gāoxìng', 'радостный, рад', 'қуанышты', 'happy, glad'),
    word('汉语', 'Hànyǔ', 'китайский язык', 'қытай тілі', 'Chinese language'),
    word('学习', 'xuéxí', 'учиться, изучать', 'оқу, үйрену', 'to study'),
    word('我们', 'wǒmen', 'мы', 'біз', 'we'),
    word('谁', 'shéi', 'кто', 'кім', 'who'),
    word('很', 'hěn', 'очень', 'өте', 'very'),
  ]),
  reading(l('很 и 谁', '很 және 谁', '很 and 谁'),
    l('Прилагательное в китайском работает как сказуемое без 是, обычно со словом 很: 我很高兴 — я рад. Вопрос «кто?» — 谁; он стоит на месте ответа: 他是谁？ — 他是我的老师.',
      'Қытай тілінде сын есім 是 сөзінсіз баяндауыш бола алады, әдетте 很 сөзімен: 我很高兴 — мен қуаныштымын. «Кім?» сұрағы — 谁; ол жауаптың орнында тұрады: 他是谁？ — 他是我的老师.',
      'An adjective works as the predicate without 是, usually with 很: 我很高兴 means I am glad. “Who?” is 谁 and takes the place of the answer: 他是谁？ — 他是我的老师.'),
    '认识你很高兴。', 'Rènshi nǐ hěn gāoxìng.', l('Рад с тобой познакомиться.', 'Сенімен танысқаныма қуаныштымын.', 'Nice to meet you.')),
  dialogue('A：他是谁？\nB：他是我的同学，是我的朋友。\nA：你们学习什么？\nB：我们学习汉语。', 'A: Tā shì shéi?\nB: Tā shì wǒ de tóngxué, shì wǒ de péngyou.\nA: Nǐmen xuéxí shénme?\nB: Wǒmen xuéxí Hànyǔ.',
    l('A: Кто он?\nB: Он мой однокурсник и мой друг.\nA: Что вы изучаете?\nB: Мы изучаем китайский язык.', 'A: Ол кім?\nB: Ол менің курстасым, әрі досым.\nA: Сендер не оқисыңдар?\nB: Біз қытай тілін оқимыз.', 'A: Who is he?\nB: He is my classmate and also my friend.\nA: What do you study?\nB: We study Chinese.')),
], quiz: quiz([
  match('school-match', 'study', l('Сопоставьте слова и переводы.', 'Сөздер мен аудармаларды сәйкестендіріңіз.', 'Match the words and translations.'),
    [['老师', l('учитель', 'мұғалім', 'teacher')], ['学生', l('ученик', 'оқушы', 'student')], ['朋友', l('друг', 'дос', 'friend')], ['汉语', l('китайский язык', 'қытай тілі', 'Chinese')]],
    l('老师 — учитель, 学生 — ученик, 朋友 — друг, 汉语 — китайский язык.', '老师 — мұғалім, 学生 — оқушы, 朋友 — дос, 汉语 — қытай тілі.', '老师 is teacher, 学生 is student, 朋友 is friend, 汉语 is Chinese.')),
  choice('shei-choice', 'study', 'grammar', l('Как спросить «Кто он?»', '«Ол кім?» деп қалай сұрайды?', 'How do you ask “Who is he?”'), [['shei', '他是谁？'], ['shenme', '他是什么？'], ['nar', '他是哪儿？']], 'shei',
    l('谁 — «кто», 什么 — «что», 哪儿 — «где». О человеке спрашивают 谁.', '谁 — «кім», 什么 — «не», 哪儿 — «қайда». Адам туралы 谁 арқылы сұрайды.', '谁 means who, 什么 means what, 哪儿 means where. Ask about a person with 谁.')),
  gap('hen-gap', 'study', l('Дополните «Я очень рад»: 我___高兴。', '«Мен өте қуаныштымын»: 我___高兴。', 'Complete “I am very glad”: 我___高兴。'), ['很'],
    l('Перед прилагательным обычно ставят 很, а 是 не нужен: 我很高兴.', 'Сын есімнің алдында әдетте 很 тұрады, 是 керек емес: 我很高兴.', 'Put 很 before an adjective; 是 is not used: 我很高兴.')),
  order('study-order', 'study', l('Соберите «Мы изучаем китайский язык».', '«Біз қытай тілін оқимыз» сөйлемін құрастырыңыз.', 'Build “We study Chinese”.'), ['我们', '学习', '汉语'],
    l('Подлежащее + глагол + дополнение: 我们 + 学习 + 汉语.', 'Бастауыш + етістік + толықтауыш: 我们 + 学习 + 汉语.', 'Subject + verb + object: 我们 + 学习 + 汉语.')),
  input('teacher-input', 'study', l('Напишите иероглифами «учитель».', '«Мұғалім» сөзін иероглифпен жазыңыз.', 'Write “teacher” in Chinese characters.'), ['老师'],
    l('老师 (lǎoshī) — учитель.', '老师 (lǎoshī) — мұғалім.', '老师 (lǎoshī) means teacher.')),
  choice('friend-reading', 'study', 'reading', l('B: 他是我的同学，是我的朋友。 Кто он для B?', 'B: 他是我的同学，是我的朋友。 Ол B үшін кім?', 'B: 他是我的同学，是我的朋友。 Who is he to B?'),
    [['both', l('Однокурсник и друг', 'Курстас және дос', 'A classmate and a friend')], ['teacher', l('Учитель', 'Мұғалім', 'A teacher')], ['brother', l('Брат', 'Аға', 'A brother')]], 'both',
    l('同学 — однокурсник, 朋友 — друг: он и то и другое.', '同学 — курстас, 朋友 — дос: ол екеуі де.', '同学 is classmate and 朋友 is friend: he is both.')),
]) } });

// 15. Hobbies and everyday actions.
lessons.push({ slug: 'hsk1-hobbies', draft: { title: l('Что ты любишь делать?', 'Не істегенді ұнатасың?', 'What do you like doing?'), minutes: 15, blocks: [
  goal(l('Цель: рассказать, что вы любите делать, и спросить об этом собеседника.',
    'Мақсат: не істегенді ұнататыныңызды айту және әңгімелесушіден сұрау.',
    'Goal: say what you like doing and ask the other person.'),
    '我喜欢看书。', 'Wǒ xǐhuan kàn shū.', l('Я люблю читать книги.', 'Мен кітап оқығанды ұнатамын.', 'I like reading books.')),
  vocabulary([
    word('喜欢', 'xǐhuan', 'нравиться, любить', 'ұнату', 'to like'),
    word('爱', 'ài', 'любить', 'жақсы көру', 'to love'),
    word('看', 'kàn', 'смотреть, читать (про себя)', 'қарау, оқу (іштей)', 'to look, to watch, to read'),
    word('看见', 'kànjiàn', 'увидеть', 'көру', 'to see'),
    word('听', 'tīng', 'слушать', 'тыңдау', 'to listen'),
    word('说', 'shuō', 'говорить', 'сөйлеу, айту', 'to speak, to say'),
    word('读', 'dú', 'читать (вслух)', 'оқу (дауыстап)', 'to read aloud'),
    word('写', 'xiě', 'писать', 'жазу', 'to write'),
    word('书', 'shū', 'книга', 'кітап', 'book'),
    word('电影', 'diànyǐng', 'фильм', 'фильм', 'film'),
    word('电视', 'diànshì', 'телевизор', 'теледидар', 'TV'),
    word('电脑', 'diànnǎo', 'компьютер', 'компьютер', 'computer'),
  ]),
  reading(l('喜欢 + действие', '喜欢 + әрекет', '喜欢 + action'),
    l('После 喜欢 может стоять существительное или целое действие: 我喜欢电影; 我喜欢看电影. Отрицание — 不喜欢. 看 — смотреть фильм, телевизор и читать книгу про себя; 读 — читать вслух.',
      '喜欢 сөзінен кейін зат есім немесе тұтас әрекет тұра алады: 我喜欢电影; 我喜欢看电影. Болымсыз түрі — 不喜欢. 看 — фильм, теледидар көру және кітапты іштей оқу; 读 — дауыстап оқу.',
      'After 喜欢 you can put a noun or a whole action: 我喜欢电影; 我喜欢看电影. The negation is 不喜欢. 看 is for films, TV and reading silently; 读 is reading aloud.'),
    '你喜欢做什么？', 'Nǐ xǐhuan zuò shénme?', l('Что ты любишь делать?', 'Сен не істегенді ұнатасың?', 'What do you like doing?')),
  dialogue('A：你喜欢做什么？\nB：我喜欢看电影。你呢？\nA：我不喜欢看电视，我喜欢看书。', 'A: Nǐ xǐhuan zuò shénme?\nB: Wǒ xǐhuan kàn diànyǐng. Nǐ ne?\nA: Wǒ bù xǐhuan kàn diànshì, wǒ xǐhuan kàn shū.',
    l('A: Что ты любишь делать?\nB: Я люблю смотреть фильмы. А ты?\nA: Я не люблю смотреть телевизор, я люблю читать книги.', 'A: Сен не істегенді ұнатасың?\nB: Мен фильм көргенді ұнатамын. Ал сен ше?\nA: Мен теледидар көргенді ұнатпаймын, кітап оқығанды ұнатамын.', 'A: What do you like doing?\nB: I like watching films. And you?\nA: I don’t like watching TV, I like reading books.')),
], quiz: quiz([
  match('verbs-match', 'hobbies', l('Сопоставьте глаголы и переводы.', 'Етістіктер мен аудармаларды сәйкестендіріңіз.', 'Match the verbs and translations.'),
    [['听', l('слушать', 'тыңдау', 'listen')], ['说', l('говорить', 'сөйлеу', 'speak')], ['写', l('писать', 'жазу', 'write')], ['看', l('смотреть', 'қарау', 'watch')]],
    l('听 — слушать, 说 — говорить, 写 — писать, 看 — смотреть.', '听 — тыңдау, 说 — сөйлеу, 写 — жазу, 看 — қарау.', '听 is listen, 说 is speak, 写 is write, 看 is watch.')),
  choice('film-choice', 'hobbies', 'vocabulary', l('Какое слово означает «фильм»?', '«Фильм» деген қай сөз?', 'Which word means “film”?'), [['film', '电影'], ['tv', '电视'], ['pc', '电脑']], 'film',
    l('电影 — фильм, 电视 — телевизор, 电脑 — компьютер. Все три начинаются с 电 «электричество».', '电影 — фильм, 电视 — теледидар, 电脑 — компьютер. Үшеуі де 电 «электр» сөзінен басталады.', '电影 is film, 电视 is TV, 电脑 is computer. All three start with 电, electricity.')),
  order('like-order', 'hobbies', l('Соберите «Я люблю читать книги».', '«Мен кітап оқығанды ұнатамын» сөйлемін құрастырыңыз.', 'Build “I like reading books”.'), ['我', '喜欢', '看', '书'],
    l('我 + 喜欢 + действие: 看书 — читать книгу.', '我 + 喜欢 + әрекет: 看书 — кітап оқу.', '我 + 喜欢 + action: 看书 means reading a book.')),
  gap('bu-xihuan-gap', 'hobbies', l('Скажите «Я не люблю смотреть телевизор»: 我___喜欢看电视。', '«Мен теледидар көргенді ұнатпаймын»: 我___喜欢看电视。', 'Say “I don’t like watching TV”: 我___喜欢看电视。'), ['不'],
    l('Отрицание ставится перед глаголом: 不喜欢.', 'Болымсыздық етістіктің алдында тұрады: 不喜欢.', 'The negation goes before the verb: 不喜欢.')),
  input('book-input', 'hobbies', l('Напишите иероглиф «книга».', '«Кітап» иероглифін жазыңыз.', 'Write the character for “book”.'), ['书'],
    l('书 (shū) — книга: 看书 — читать книгу.', '书 (shū) — кітап: 看书 — кітап оқу.', '书 (shū) means book: 看书 is reading a book.')),
  choice('hobby-reading', 'hobbies', 'reading', l('A: 我不喜欢看电视，我喜欢看书。 Что любит A?', 'A: 我不喜欢看电视，我喜欢看书。 A не ұнатады?', 'A: 我不喜欢看电视，我喜欢看书。 What does A like?'),
    [['books', l('Читать книги', 'Кітап оқуды', 'Reading books')], ['tv', l('Смотреть телевизор', 'Теледидар көруді', 'Watching TV')], ['films', l('Смотреть фильмы', 'Фильм көруді', 'Watching films')]], 'books',
    l('不喜欢看电视 — не любит телевизор, 喜欢看书 — любит читать книги.', '不喜欢看电视 — теледидарды ұнатпайды, 喜欢看书 — кітап оқығанды ұнатады.', '不喜欢看电视: does not like TV; 喜欢看书: likes reading books.')),
]) } });

// 16. Weather and descriptions.
lessons.push({ slug: 'hsk1-weather', draft: { title: l('Какая сегодня погода?', 'Бүгін ауа райы қандай?', 'What is the weather like?'), minutes: 15, blocks: [
  goal(l('Цель: описать погоду и предметы, спросить «как?» с 怎么样 и сказать «слишком».',
    'Мақсат: ауа райын және заттарды сипаттау, 怎么样 арқылы «қалай?» деп сұрау және «тым» деп айту.',
    'Goal: describe the weather and things, ask “how is it?” with 怎么样 and say “too”.'),
    '今天天气怎么样？', 'Jīntiān tiānqì zěnmeyàng?', l('Какая сегодня погода?', 'Бүгін ауа райы қандай?', 'What is the weather like today?')),
  vocabulary([
    word('天气', 'tiānqì', 'погода', 'ауа райы', 'weather'),
    word('冷', 'lěng', 'холодный', 'суық', 'cold'),
    word('热', 'rè', 'жаркий', 'ыстық', 'hot'),
    word('下雨', 'xià yǔ', 'идёт дождь', 'жаңбыр жауады', 'to rain'),
    word('太', 'tài', 'слишком', 'тым', 'too'),
    word('漂亮', 'piàoliang', 'красивый', 'әдемі', 'beautiful'),
    word('小', 'xiǎo', 'маленький', 'кішкентай', 'small'),
    word('怎么样', 'zěnmeyàng', 'как? какой?', 'қалай? қандай?', 'how is it?'),
    word('都', 'dōu', 'все, всё', 'бәрі', 'all, both'),
    word('些', 'xiē', 'несколько (счётное слово)', 'бірнеше (мөлшер сөзі)', 'some (measure word)'),
    word('一点儿', 'yìdiǎnr', 'немного', 'аздап', 'a little'),
  ]),
  reading(l('太……了 и 都', '太……了 және 都', '太……了 and 都'),
    l('«Слишком» — 太 + прилагательное + 了: 太热了！ — слишком жарко! 都 стоит перед глаголом или прилагательным и значит «все»: 我们都很高兴. 一点儿 после прилагательного — «немного»: 冷一点儿.',
      '«Тым» — 太 + сын есім + 了: 太热了！ — тым ыстық! 都 етістіктің не сын есімнің алдында тұрып, «бәрі» дегенді білдіреді: 我们都很高兴. Сын есімнен кейінгі 一点儿 — «аздап»: 冷一点儿.',
      '“Too” is 太 + adjective + 了: 太热了！ means it is too hot! 都 goes before a verb or adjective and means all: 我们都很高兴. 一点儿 after an adjective means a little: 冷一点儿.'),
    '今天太冷了！', 'Jīntiān tài lěng le!', l('Сегодня слишком холодно!', 'Бүгін тым суық!', 'It is too cold today!')),
  dialogue('A：今天天气怎么样？\nB：今天下雨，有一点儿冷。\nA：明天呢？\nB：明天很热。', 'A: Jīntiān tiānqì zěnmeyàng?\nB: Jīntiān xià yǔ, yǒu yìdiǎnr lěng.\nA: Míngtiān ne?\nB: Míngtiān hěn rè.',
    l('A: Какая сегодня погода?\nB: Сегодня идёт дождь, немного холодно.\nA: А завтра?\nB: Завтра будет жарко.', 'A: Бүгін ауа райы қандай?\nB: Бүгін жаңбыр жауып тұр, аздап суық.\nA: Ал ертең ше?\nB: Ертең ыстық болады.', 'A: What is the weather like today?\nB: It is raining today and a little cold.\nA: And tomorrow?\nB: Tomorrow it will be hot.')),
], quiz: quiz([
  match('weather-match', 'weather', l('Сопоставьте слова и переводы.', 'Сөздер мен аудармаларды сәйкестендіріңіз.', 'Match the words and translations.'),
    [['冷', l('холодный', 'суық', 'cold')], ['热', l('жаркий', 'ыстық', 'hot')], ['下雨', l('идёт дождь', 'жаңбыр жауады', 'it rains')], ['天气', l('погода', 'ауа райы', 'weather')]],
    l('冷 — холодный, 热 — жаркий, 下雨 — идёт дождь, 天气 — погода.', '冷 — суық, 热 — ыстық, 下雨 — жаңбыр жауады, 天气 — ауа райы.', '冷 is cold, 热 is hot, 下雨 means it rains, 天气 is weather.')),
  choice('zenmeyang-choice', 'weather', 'grammar', l('Как спросить «Какая сегодня погода?»', '«Бүгін ауа райы қандай?» деп қалай сұрайды?', 'How do you ask “What is the weather like today?”'),
    [['zmy', '今天天气怎么样？'], ['shei', '今天天气谁？'], ['ji', '今天天气几？']], 'zmy',
    l('怎么样 спрашивает «как? какой?». 谁 — кто, 几 — сколько.', '怎么样 «қалай? қандай?» деп сұрайды. 谁 — кім, 几 — неше.', '怎么样 asks “how is it?”. 谁 is who, 几 is how many.')),
  order('too-cold-order', 'weather', l('Соберите «Сегодня слишком холодно!»', '«Бүгін тым суық!» сөйлемін құрастырыңыз.', 'Build “It is too cold today!”'), ['今天', '太', '冷', '了'],
    l('Конструкция 太 + прилагательное + 了: 今天太冷了.', '太 + сын есім + 了 құрылымы: 今天太冷了.', 'The pattern is 太 + adjective + 了: 今天太冷了.')),
  gap('dou-gap', 'weather', l('Скажите «Мы все рады»: 我们___很高兴。', '«Біз бәріміз қуаныштымыз»: 我们___很高兴。', 'Say “We are all glad”: 我们___很高兴。'), ['都'],
    l('都 (dōu) — «все»; стоит после подлежащего и перед 很: 我们都很高兴.', '都 (dōu) — «бәрі»; бастауыштан кейін, 很 алдында тұрады: 我们都很高兴.', '都 (dōu) means all; it goes after the subject and before 很: 我们都很高兴.')),
  input('hot-input', 'weather', l('Напишите иероглиф «жаркий».', '«Ыстық» иероглифін жазыңыз.', 'Write the character for “hot”.'), ['热'],
    l('热 (rè) — жаркий: 太热了！', '热 (rè) — ыстық: 太热了！', '热 (rè) means hot: 太热了！')),
  choice('weather-reading', 'weather', 'reading', l('B: 今天下雨，有一点儿冷。 Какая сегодня погода?', 'B: 今天下雨，有一点儿冷。 Бүгін ауа райы қандай?', 'B: 今天下雨，有一点儿冷。 What is the weather like today?'),
    [['rain', l('Дождь, немного холодно', 'Жаңбыр, аздап суық', 'Rain, a little cold')], ['hot', l('Очень жарко', 'Өте ыстық', 'Very hot')], ['sun', l('Хорошая и тёплая', 'Жақсы әрі жылы', 'Nice and warm')]], 'rain',
    l('下雨 — идёт дождь, 有一点儿冷 — немного холодно.', '下雨 — жаңбыр жауады, 有一点儿冷 — аздап суық.', '下雨 means it rains, 有一点儿冷 means a little cold.')),
]) } });

// 17. Transport and phone calls.
lessons.push({ slug: 'hsk1-transport', draft: { title: l('Как ты поедешь?', 'Немен барасың?', 'How will you get there?'), minutes: 15, blocks: [
  goal(l('Цель: сказать, на чём вы едете, позвонить по телефону и сказать, что вы умеете и можете.',
    'Мақсат: немен баратыныңызды айту, телефон соғу және не істей алатыныңызды айту.',
    'Goal: say how you travel, make a phone call and say what you can do.'),
    '我坐飞机去北京。', 'Wǒ zuò fēijī qù Běijīng.', l('Я лечу в Пекин на самолёте.', 'Мен Бейжіңге ұшақпен барамын.', 'I am flying to Beijing.')),
  vocabulary([
    word('坐', 'zuò', 'сидеть; ехать (на транспорте)', 'отыру; (көлікпен) бару', 'to sit; to travel by'),
    word('出租车', 'chūzūchē', 'такси', 'такси', 'taxi'),
    word('飞机', 'fēijī', 'самолёт', 'ұшақ', 'plane'),
    word('开', 'kāi', 'открывать; водить (машину)', 'ашу; (көлік) жүргізу', 'to open; to drive'),
    word('来', 'lái', 'приходить, приезжать', 'келу', 'to come'),
    word('北京', 'Běijīng', 'Пекин', 'Бейжің', 'Beijing'),
    word('打电话', 'dǎ diànhuà', 'звонить по телефону', 'телефон соғу', 'to make a phone call'),
    word('喂', 'wéi', 'алло', 'алло', 'hello (on the phone)'),
    word('请', 'qǐng', 'пожалуйста; приглашать', 'өтінемін; шақыру', 'please; to invite'),
    word('和', 'hé', 'и (между существительными)', 'және (зат есімдер арасында)', 'and'),
    word('能', 'néng', 'мочь (есть возможность)', 'алу (мүмкіндік бар)', 'can, be able to'),
    word('会', 'huì', 'уметь (научился)', 'білу, істей алу (үйренген)', 'can (know how to)'),
  ]),
  reading(l('坐 + транспорт, 会 и 能', '坐 + көлік, 会 және 能', '坐 + transport, 会 and 能'),
    l('Способ передвижения стоит перед глаголом: 坐 + транспорт + 去 + место: 我坐出租车去学校. 会 — умение, которому научились: 我会说汉语. 能 — возможность сейчас: 你能来吗？ 和 соединяет только существительные: 我和朋友.',
      'Бару тәсілі етістіктің алдында тұрады: 坐 + көлік + 去 + орын: 我坐出租车去学校. 会 — үйреніп алған дағды: 我会说汉语. 能 — қазіргі мүмкіндік: 你能来吗？ 和 тек зат есімдерді жалғайды: 我和朋友.',
      'How you travel goes before the verb: 坐 + transport + 去 + place: 我坐出租车去学校. 会 is a learned skill: 我会说汉语. 能 is being able to right now: 你能来吗？ 和 joins only nouns: 我和朋友.'),
    '我会说一点儿汉语。', 'Wǒ huì shuō yìdiǎnr Hànyǔ.', l('Я немного говорю по-китайски.', 'Мен қытайша аздап сөйлей аламын.', 'I can speak a little Chinese.')),
  dialogue('A：喂，你好！你明天能来北京吗？\nB：能。我和朋友坐飞机去。\nA：太好了！明天我打电话。', 'A: Wéi, nǐ hǎo! Nǐ míngtiān néng lái Běijīng ma?\nB: Néng. Wǒ hé péngyou zuò fēijī qù.\nA: Tài hǎo le! Míngtiān wǒ dǎ diànhuà.',
    l('A: Алло, здравствуй! Ты сможешь завтра приехать в Пекин?\nB: Смогу. Мы с другом полетим на самолёте.\nA: Отлично! Завтра я позвоню.', 'A: Алло, сәлем! Ертең Бейжіңге келе аласың ба?\nB: Келе аламын. Досым екеуміз ұшақпен барамыз.\nA: Керемет! Ертең телефон соғамын.', 'A: Hello! Can you come to Beijing tomorrow?\nB: Yes. My friend and I are flying.\nA: Great! I will call tomorrow.')),
], quiz: quiz([
  match('transport-match', 'transport', l('Сопоставьте слова и переводы.', 'Сөздер мен аудармаларды сәйкестендіріңіз.', 'Match the words and translations.'),
    [['出租车', l('такси', 'такси', 'taxi')], ['飞机', l('самолёт', 'ұшақ', 'plane')], ['北京', l('Пекин', 'Бейжің', 'Beijing')], ['喂', l('алло', 'алло', 'hello (phone)')]],
    l('出租车 — такси, 飞机 — самолёт, 北京 — Пекин, 喂 — «алло» по телефону.', '出租车 — такси, 飞机 — ұшақ, 北京 — Бейжің, 喂 — телефондағы «алло».', '出租车 is taxi, 飞机 is plane, 北京 is Beijing, 喂 is hello on the phone.')),
  choice('hui-neng-choice', 'transport', 'grammar', l('«Я умею говорить по-китайски» (научился): 我___说汉语。', '«Мен қытайша сөйлей аламын» (үйрендім): 我___说汉语。', '“I can speak Chinese” (I learned it): 我___说汉语。'), [['hui', '会'], ['neng', '能'], ['zuo', '坐']], 'hui',
    l('会 — умение, которому научились; 能 — возможность в данный момент.', '会 — үйреніп алған дағды; 能 — қазіргі мүмкіндік.', '会 is a learned skill; 能 is being able to at the moment.')),
  order('taxi-order', 'transport', l('Соберите «Я еду в школу на такси».', '«Мен мектепке таксимен барамын» сөйлемін құрастырыңыз.', 'Build “I go to school by taxi”.'), ['我', '坐', '出租车', '去', '学校'],
    l('坐 + транспорт стоит перед 去 + место.', '坐 + көлік 去 + орын алдында тұрады.', '坐 + transport comes before 去 + place.')),
  gap('he-gap', 'transport', l('Скажите «я и друг»: 我___朋友', '«мен және досым»: 我___朋友', 'Say “my friend and I”: 我___朋友'), ['和'],
    l('和 (hé) соединяет существительные и местоимения: 我和朋友.', '和 (hé) зат есімдер мен есімдіктерді жалғайды: 我和朋友.', '和 (hé) joins nouns and pronouns: 我和朋友.')),
  input('come-input', 'transport', l('Напишите иероглиф «приходить, приезжать».', '«Келу» иероглифін жазыңыз.', 'Write the character for “come”.'), ['来'],
    l('来 (lái) — приходить сюда; 去 — уходить туда.', '来 (lái) — осында келу; 去 — анда бару.', '来 (lái) means come here; 去 means go there.')),
  choice('phone-reading', 'transport', 'reading', l('B: 能。我和朋友坐飞机去。 Как B поедет в Пекин?', 'B: 能。我和朋友坐飞机去。 B Бейжіңге немен барады?', 'B: 能。我和朋友坐飞机去。 How will B travel to Beijing?'),
    [['plane', l('На самолёте с другом', 'Досымен ұшақпен', 'By plane with a friend')], ['taxi', l('На такси один', 'Жалғыз таксимен', 'By taxi alone')], ['no', l('Не поедет', 'Бармайды', 'Will not go')]], 'plane',
    l('坐飞机 — на самолёте, 我和朋友 — я и друг.', '坐飞机 — ұшақпен, 我和朋友 — мен және досым.', '坐飞机 means by plane, 我和朋友 means my friend and I.')),
]) } });

// 18. Things at home.
lessons.push({ slug: 'hsk1-home', draft: { title: l('Где мой кот?', 'Мысығым қайда?', 'Where is my cat?'), minutes: 15, blocks: [
  goal(l('Цель: назвать предметы дома и сказать, где они находятся: на, под, впереди, сзади.',
    'Мақсат: үйдегі заттарды атау және олардың қайда екенін айту: үстінде, астында, алдында, артында.',
    'Goal: name things at home and say where they are: on, under, in front, behind.'),
    '猫在桌子上。', 'Māo zài zhuōzi shang.', l('Кот на столе.', 'Мысық үстелдің үстінде.', 'The cat is on the table.')),
  vocabulary([
    word('桌子', 'zhuōzi', 'стол', 'үстел', 'table'),
    word('椅子', 'yǐzi', 'стул', 'орындық', 'chair'),
    word('杯子', 'bēizi', 'чашка, стакан', 'кесе, стақан', 'cup'),
    word('东西', 'dōngxi', 'вещь, вещи', 'зат, заттар', 'thing'),
    word('衣服', 'yīfu', 'одежда', 'киім', 'clothes'),
    word('水果', 'shuǐguǒ', 'фрукты', 'жеміс', 'fruit'),
    word('猫', 'māo', 'кошка, кот', 'мысық', 'cat'),
    word('狗', 'gǒu', 'собака', 'ит', 'dog'),
    word('上', 'shàng', 'на, сверху', 'үсті, жоғары', 'on, above'),
    word('下', 'xià', 'под, снизу', 'асты, төмен', 'under, below'),
    word('前面', 'qiánmiàn', 'впереди, перед', 'алды, алдында', 'in front'),
    word('后面', 'hòumiàn', 'сзади, за', 'арты, артында', 'behind'),
    word('本', 'běn', 'счётное слово для книг', 'кітапқа арналған мөлшер сөзі', 'measure word for books'),
  ]),
  reading(l('Где находится предмет', 'Зат қайда тұр', 'Where things are'),
    l('Схема: предмет + 在 + ориентир + 上 / 下 / 前面 / 后面: 杯子在桌子上 — чашка на столе; 狗在椅子下 — собака под стулом. Книги считают словом 本: 三本书 — три книги.',
      'Үлгі: зат + 在 + бағдар + 上 / 下 / 前面 / 后面: 杯子在桌子上 — кесе үстелдің үстінде; 狗在椅子下 — ит орындықтың астында. Кітаптар 本 сөзімен саналады: 三本书 — үш кітап.',
      'Pattern: thing + 在 + landmark + 上 / 下 / 前面 / 后面: 杯子在桌子上 means the cup is on the table; 狗在椅子下 means the dog is under the chair. Books are counted with 本: 三本书 is three books.'),
    '我的书在椅子后面。', 'Wǒ de shū zài yǐzi hòumiàn.', l('Моя книга за стулом.', 'Менің кітабым орындықтың артында.', 'My book is behind the chair.')),
  dialogue('A：我的猫在哪儿？\nB：在桌子下。\nA：我的杯子呢？\nB：杯子在桌子上，水果前面。', 'A: Wǒ de māo zài nǎr?\nB: Zài zhuōzi xià.\nA: Wǒ de bēizi ne?\nB: Bēizi zài zhuōzi shang, shuǐguǒ qiánmiàn.',
    l('A: Где мой кот?\nB: Под столом.\nA: А моя чашка?\nB: Чашка на столе, перед фруктами.', 'A: Менің мысығым қайда?\nB: Үстелдің астында.\nA: Ал кесем ше?\nB: Кесе үстелдің үстінде, жемістің алдында.', 'A: Where is my cat?\nB: Under the table.\nA: And my cup?\nB: The cup is on the table, in front of the fruit.')),
], quiz: quiz([
  match('home-match', 'home', l('Сопоставьте слова и переводы.', 'Сөздер мен аудармаларды сәйкестендіріңіз.', 'Match the words and translations.'),
    [['桌子', l('стол', 'үстел', 'table')], ['椅子', l('стул', 'орындық', 'chair')], ['杯子', l('чашка', 'кесе', 'cup')], ['衣服', l('одежда', 'киім', 'clothes')]],
    l('桌子 — стол, 椅子 — стул, 杯子 — чашка, 衣服 — одежда.', '桌子 — үстел, 椅子 — орындық, 杯子 — кесе, 衣服 — киім.', '桌子 is table, 椅子 is chair, 杯子 is cup, 衣服 is clothes.')),
  choice('position-choice', 'home', 'grammar', l('«Кот под столом»: 猫在桌子___。', '«Мысық үстелдің астында»: 猫在桌子___。', '“The cat is under the table”: 猫在桌子___。'), [['xia', '下'], ['shang', '上'], ['qian', '前面']], 'xia',
    l('下 — под, 上 — на, 前面 — впереди.', '下 — асты, 上 — үсті, 前面 — алды.', '下 is under, 上 is on, 前面 is in front.')),
  order('cup-order', 'home', l('Соберите «Чашка на столе».', '«Кесе үстелдің үстінде» сөйлемін құрастырыңыз.', 'Build “The cup is on the table”.'), ['杯子', '在', '桌子', '上'],
    l('Предмет + 在 + ориентир + 上.', 'Зат + 在 + бағдар + 上.', 'Thing + 在 + landmark + 上.')),
  gap('ben-gap', 'home', l('Дополните «три книги»: 三___书', '«үш кітап»: 三___书', 'Complete “three books”: 三___书'), ['本'],
    l('Книги считают словом 本 (běn): 三本书.', 'Кітаптар 本 (běn) сөзімен саналады: 三本书.', 'Books take the measure word 本 (běn): 三本书.')),
  input('dog-input', 'home', l('Напишите иероглиф «собака».', '«Ит» иероглифін жазыңыз.', 'Write the character for “dog”.'), ['狗'],
    l('狗 (gǒu) — собака, 猫 (māo) — кошка.', '狗 (gǒu) — ит, 猫 (māo) — мысық.', '狗 (gǒu) is dog, 猫 (māo) is cat.')),
  choice('home-reading', 'home', 'reading', l('B: 杯子在桌子上，水果前面。 Где чашка?', 'B: 杯子在桌子上，水果前面。 Кесе қайда?', 'B: 杯子在桌子上，水果前面。 Where is the cup?'),
    [['table', l('На столе, перед фруктами', 'Үстелде, жемістің алдында', 'On the table, in front of the fruit')], ['under', l('Под столом', 'Үстелдің астында', 'Under the table')], ['behind', l('За фруктами', 'Жемістің артында', 'Behind the fruit')]], 'table',
    l('在桌子上 — на столе, 水果前面 — перед фруктами.', '在桌子上 — үстелдің үстінде, 水果前面 — жемістің алдында.', '在桌子上 means on the table, 水果前面 means in front of the fruit.')),
]) } });

// 19. Work and polite phrases.
lessons.push({ slug: 'hsk1-work', draft: { title: l('Где ты работаешь?', 'Қайда жұмыс істейсің?', 'Where do you work?'), minutes: 15, blocks: [
  goal(l('Цель: рассказать, кем и где вы работаете и где живёте, извиниться и ответить на извинение.',
    'Мақсат: кім болып және қайда жұмыс істейтініңізді, қайда тұратыныңызды айту, кешірім сұрау және оған жауап беру.',
    'Goal: say what you do, where you work and live, apologise and answer an apology.'),
    '对不起！　没关系。', 'Duìbuqǐ!　Méi guānxi.', l('Извините!　Ничего страшного.', 'Кешіріңіз!　Оқасы жоқ.', 'Sorry!　That’s all right.')),
  vocabulary([
    word('工作', 'gōngzuò', 'работа; работать', 'жұмыс; жұмыс істеу', 'work; to work'),
    word('做', 'zuò', 'делать', 'істеу', 'to do'),
    word('医生', 'yīshēng', 'врач', 'дәрігер', 'doctor'),
    word('先生', 'xiānsheng', 'господин', 'мырза', 'Mr., sir'),
    word('小姐', 'xiǎojiě', 'девушка, госпожа', 'бойжеткен, ханым', 'Miss'),
    word('饭店', 'fàndiàn', 'гостиница, ресторан', 'қонақүй, мейрамхана', 'hotel, restaurant'),
    word('住', 'zhù', 'жить', 'тұру', 'to live'),
    word('怎么', 'zěnme', 'как', 'қалай', 'how'),
    word('对不起', 'duìbuqǐ', 'извините', 'кешіріңіз', 'sorry'),
    word('没关系', 'méi guānxi', 'ничего страшного', 'оқасы жоқ', 'it doesn’t matter'),
  ]),
  reading(l('在 + место + действие', '在 + орын + әрекет', '在 + place + action'),
    l('Место действия стоит перед глаголом: 我在医院工作 — я работаю в больнице; 他住在北京 — он живёт в Пекине (после 住 место ставится с 在). Вопрос о работе: 你做什么工作？ 怎么 + глагол — «как?»: 怎么去？ — как добраться?',
      'Әрекет орны етістіктің алдында тұрады: 我在医院工作 — мен ауруханада жұмыс істеймін; 他住在北京 — ол Бейжіңде тұрады (住 сөзінен кейін орын 在 арқылы айтылады). Жұмыс туралы сұрақ: 你做什么工作？ 怎么 + етістік — «қалай?»: 怎么去？ — қалай барады?',
      'The place of an action goes before the verb: 我在医院工作 means I work at a hospital; 他住在北京 means he lives in Beijing (after 住 the place takes 在). Asking about work: 你做什么工作？ 怎么 + verb means how: 怎么去？ is how do I get there?'),
    '你做什么工作？　我是医生。', 'Nǐ zuò shénme gōngzuò?　Wǒ shì yīshēng.', l('Кем ты работаешь?　Я врач.', 'Сен кім болып жұмыс істейсің?　Мен дәрігермін.', 'What do you do?　I am a doctor.')),
  dialogue('A：对不起，王先生在饭店吗？\nB：没关系。他不在，他在医院工作。\nA：医院怎么去？\nB：坐出租车去。', 'A: Duìbuqǐ, Wáng xiānsheng zài fàndiàn ma?\nB: Méi guānxi. Tā bú zài, tā zài yīyuàn gōngzuò.\nA: Yīyuàn zěnme qù?\nB: Zuò chūzūchē qù.',
    l('A: Извините, господин Ван в гостинице?\nB: Ничего. Его нет, он работает в больнице.\nA: Как доехать до больницы?\nB: На такси.', 'A: Кешіріңіз, Ван мырза қонақүйде ме?\nB: Оқасы жоқ. Ол жоқ, ол ауруханада жұмыс істейді.\nA: Ауруханаға қалай барады?\nB: Таксимен.', 'A: Excuse me, is Mr. Wang at the hotel?\nB: That’s all right. He isn’t, he works at the hospital.\nA: How do I get to the hospital?\nB: By taxi.')),
], quiz: quiz([
  match('work-match', 'people', l('Сопоставьте слова и переводы.', 'Сөздер мен аудармаларды сәйкестендіріңіз.', 'Match the words and translations.'),
    [['医生', l('врач', 'дәрігер', 'doctor')], ['先生', l('господин', 'мырза', 'Mr.')], ['小姐', l('девушка, госпожа', 'ханым', 'Miss')], ['饭店', l('гостиница', 'қонақүй', 'hotel')]],
    l('医生 — врач, 先生 — господин, 小姐 — девушка, 饭店 — гостиница или ресторан.', '医生 — дәрігер, 先生 — мырза, 小姐 — ханым, 饭店 — қонақүй немесе мейрамхана.', '医生 is doctor, 先生 is Mr., 小姐 is Miss, 饭店 is hotel or restaurant.')),
  choice('sorry-choice', 'people', 'vocabulary', l('Вам сказали 对不起. Как ответить?', 'Сізге 对不起 деді. Қалай жауап бересіз?', 'Someone says 对不起. How do you answer?'), [['mgx', '没关系'], ['xx', '谢谢'], ['zj', '再见']], 'mgx',
    l('对不起 — «извините», ответ — 没关系 «ничего страшного».', '对不起 — «кешіріңіз», жауабы — 没关系 «оқасы жоқ».', '对不起 means sorry; the answer is 没关系, it doesn’t matter.')),
  order('work-order', 'people', l('Соберите «Я работаю в больнице».', '«Мен ауруханада жұмыс істеймін» сөйлемін құрастырыңыз.', 'Build “I work at a hospital”.'), ['我', '在', '医院', '工作'],
    l('Место с 在 стоит перед глаголом: 我 + 在医院 + 工作.', '在 бар орын етістіктің алдында тұрады: 我 + 在医院 + 工作.', 'The place with 在 comes before the verb: 我 + 在医院 + 工作.')),
  gap('zhu-gap', 'people', l('«Он живёт в Пекине»: 他___在北京。', '«Ол Бейжіңде тұрады»: 他___在北京。', '“He lives in Beijing”: 他___在北京。'), ['住'],
    l('住 (zhù) — жить: 他住在北京.', '住 (zhù) — тұру: 他住在北京.', '住 (zhù) means to live: 他住在北京.')),
  input('doctor-input', 'people', l('Напишите иероглифами «врач».', '«Дәрігер» сөзін иероглифпен жазыңыз.', 'Write “doctor” in Chinese characters.'), ['医生'],
    l('医生 (yīshēng) — врач; 医院 — больница.', '医生 (yīshēng) — дәрігер; 医院 — аурухана.', '医生 (yīshēng) is doctor; 医院 is hospital.')),
  choice('work-reading', 'people', 'reading', l('B: 他不在，他在医院工作。 Где работает господин Ван?', 'B: 他不在，他在医院工作。 Ван мырза қайда жұмыс істейді?', 'B: 他不在，他在医院工作。 Where does Mr. Wang work?'),
    [['hospital', l('В больнице', 'Ауруханада', 'At a hospital')], ['hotel', l('В гостинице', 'Қонақүйде', 'At a hotel')], ['school', l('В школе', 'Мектепте', 'At a school')]], 'hospital',
    l('他在医院工作 — он работает в больнице.', '他在医院工作 — ол ауруханада жұмыс істейді.', '他在医院工作 means he works at a hospital.')),
]) } });

// Module 3 test: 10 questions over lessons 13–19.
const pick = (slug, id) => structuredClone(lessons.find(x => x.slug === slug).draft.quiz.questions.find(q => q.id === id));
lessons.push({ slug: 'hsk1-module3-test', draft: { title: l('Итоговый тест: модуль 3', 'Қорытынды тест: 3-модуль', 'Final quiz: module 3'), minutes: 15, blocks: [
  reading(l('Перед тестом', 'Тест алдында', 'Before the quiz'),
    l('В тесте 10 заданий по урокам 13–19: время, учёба, увлечения, погода, транспорт, дом и работа. Для зачёта нужно 8 верных ответов (80%). После этого модуля вы прошли все 150 слов списка HSK 1. Это тест учебного модуля, не экзамен HSK 1.',
      'Тестте 13–19 сабақтар бойынша 10 тапсырма бар: уақыт, оқу, қызығушылық, ауа райы, көлік, үй және жұмыс. Өту үшін 8 дұрыс жауап (80%) қажет. Осы модульден кейін HSK 1 тізіміндегі 150 сөздің бәрін өтесіз. Бұл HSK 1 емтиханы емес, оқу модулінің тесті.',
      'The quiz has 10 questions on lessons 13–19: time, study, hobbies, weather, transport, home and work. You need 8 correct answers (80%) to pass. After this module you have covered all 150 words of the HSK 1 list. This is a module quiz, not an HSK 1 exam.'),
    '加油！', 'Jiāyóu!', l('Удачи!', 'Сәттілік!', 'Good luck!')),
], quiz: { kind: 'module', passPercent: 80, questions: [
  pick('hsk1-time', 'time-read'), pick('hsk1-time', 'sleep-order'), pick('hsk1-school', 'shei-choice'),
  pick('hsk1-school', 'hen-gap'), pick('hsk1-hobbies', 'film-choice'), pick('hsk1-weather', 'too-cold-order'),
  pick('hsk1-transport', 'hui-neng-choice'), pick('hsk1-home', 'position-choice'), pick('hsk1-work', 'sorry-choice'), pick('hsk1-work', 'work-order'),
] } } });

const checked = lessons.map(({ slug, draft }) => ({ slug, draft: draftSchema.parse(draft) }));
await mkdir('docs/hsk1-content', { recursive: true });
await writeFile('docs/hsk1-content/module3.json', JSON.stringify({ status: 'DRAFT_REQUIRES_HUMAN_REVIEW', publish: false, lessons: checked }, null, 2) + '\n');
console.log(checked.map(x => `${x.slug}: ${x.draft.blocks.length} blocks, ${x.draft.quiz?.questions.length ?? 0} questions`).join('\n'));
