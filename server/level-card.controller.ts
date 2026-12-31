import { randomBytes } from 'node:crypto';
import { BadRequestException, Body, ConflictException, Controller, Delete, Get, HttpCode, HttpException, Inject, NotFoundException, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { activitySummary, localDay, xpSummary } from './analytics.js';
import { Database } from './database.js';
import { SessionGuard, type AuthRequest } from './security.js';
import { quizBest, scoredReviews, studyDays } from './study-summary.js';
import { parse } from './validation.js';
import { claimDaily } from './hosted.js';
import { courseSummary, hiddenParts, jpegPrefix, levelCardSchema, ownProfile, publicProfile } from './level-card.js';
import { checkName } from './names.js';
import { toHskProgram } from './course-language.js';
import { PHOTO_CHECK, type PhotoCheck } from './photo-check.js';

const savedProfile = { nickname: true, avatar: true, photo: true, photoCheckedAt: true, background: true } as const;
// Every upload costs a paid check.
const dailyPhotos = 5;
const photoUnavailable = 'Фото сейчас не удалось проверить, поэтому оно не сохранено. Попробуйте позже или выберите готовый аватар.';
const tokenSchema = z.string().regex(/^[a-f0-9]{32}$/);
const friendLimit = 30;
const pair = (a: string, b: string) => a < b ? { firstId: a, secondId: b } : { firstId: b, secondId: a };

// What a card shows; only the viewer's own card comes with the parts hidden from others. No account name, email or user id: the same data goes to people without an account.
async function cards(db: Database, userIds: string[], viewerId?: string) {
  const now = new Date();
  const users = await db.user.findMany({ where: { id: { in: userIds } }, select: { id: true, settings: { select: { timezone: true, hskProgram: true } }, levelCard: { select: savedProfile } } });
  const [curricula, reviewCards] = await db.$transaction([
    db.curriculum.findMany({ orderBy: { id: 'asc' }, select: { id: true, language: true, title: true, levels: { orderBy: { number: 'asc' }, select: { number: true, units: { select: { program: true, lessons: {
      where: { published: true, blocks: { some: {} } },
      select: { progress: { where: { userId: { in: userIds } }, select: { userId: true, completedAt: true } }, blocks: { where: { kind: 'vocabulary' }, select: { content: true } } },
    } } } } } } }),
    db.reviewCard.findMany({ where: { userId: { in: userIds } }, select: { userId: true, language: true, wordKey: true, interval: true, content: true } }),
  ]);
  const result = new Map<string, Awaited<ReturnType<typeof summary>>>();
  async function summary(user: (typeof users)[number]) {
    const timezone = user.settings?.timezone ?? 'UTC';
    const program = toHskProgram(user.settings?.hskProgram);
    const [days, best, reviews] = await db.$transaction([studyDays(db, user.id, timezone, now), quizBest(db, user.id), scoredReviews(db, user.id)]);
    const today = localDay(now, timezone);
    const own = reviewCards.filter(card => card.userId === user.id);
    const courses = curricula.map(course => courseSummary({ ...course, levels: course.levels.map(level => ({ ...level, units: level.units.filter(unit => !unit.program || unit.program === program).map(unit => ({
      lessons: unit.lessons.map(lesson => ({ ...lesson, progress: lesson.progress.filter(progress => progress.userId === user.id) })),
    })) })) }, own)).filter(course => course.totalLessons > 0);
    const saved = user.levelCard;
    return { profile: saved && (user.id === viewerId ? ownProfile(saved) : publicProfile(saved)), courses, points: xpSummary(best, reviews), streak: activitySummary(days.map(row => row.day), today).streak, date: today };
  }
  for (const user of users) result.set(user.id, await summary(user));
  return result;
}

// Opened by a link without signing in. The owner can switch the link off at any time.
@Controller('cards')
export class SharedCardController {
  constructor(private db: Database) {}
  @Get(':token')
  async shared(@Param('token') token: string) {
    return (await cards(this.db, [await ownerOf(this.db, token)])).values().next().value;
  }
}
async function ownerOf(db: Database, token: string) {
  const card = tokenSchema.safeParse(token).success ? await db.levelCard.findUnique({ where: { shareToken: token }, select: { userId: true } }) : null;
  if (!card) throw new NotFoundException('Карточка не найдена. Возможно, владелец отключил ссылку.');
  return card.userId;
}

@Controller('learning/card') @UseGuards(SessionGuard)
export class LevelCardController {
  constructor(private db: Database, @Inject(PHOTO_CHECK) private photos: PhotoCheck) {}
  @Get()
  async card(@Req() req: AuthRequest) {
    const userId = req.session!.user.id;
    const own = await this.db.levelCard.findUnique({ where: { userId }, select: { shareToken: true } });
    return { ...(await cards(this.db, [userId], userId)).get(userId)!, shareToken: own?.shareToken ?? null };
  }
  // The header and the profile page need only the look of the card, without the study results.
  @Get('profile')
  async profile(@Req() req: AuthRequest) {
    const saved = await this.db.levelCard.findUnique({ where: { userId: req.session!.user.id }, select: savedProfile });
    return { profile: saved && ownProfile(saved), hidden: saved && hiddenParts(saved) };
  }
  @Put()
  async save(@Req() req: AuthRequest, @Body() body: unknown) {
    const input = parse(levelCardSchema, body, 'Проверьте ник и фото для карточки.');
    checkName(input.nickname);
    const userId = req.session!.user.id;
    const before = await this.db.levelCard.findUnique({ where: { userId }, select: { photo: true, photoCheckedAt: true } });
    const samePhoto = before?.photo === input.photo;
    const photoCheckedAt = !input.photo ? null
      : samePhoto && before.photoCheckedAt ? before.photoCheckedAt
      // An old photo that cannot be checked now stays hidden from others, but does not block other changes.
      : await this.checkPhoto(userId, input.photo).catch(error => { if (samePhoto && !(error instanceof BadRequestException)) return null; throw error; });
    const data = { ...input, photoCheckedAt };
    const saved = await this.db.levelCard.upsert({ where: { userId }, create: { userId, ...data }, update: data, select: savedProfile });
    return { profile: ownProfile(saved), hidden: hiddenParts(saved) };
  }
  // Nothing is saved unless the check says yes: a refusal, an error and an empty budget all keep the old card.
  private async checkPhoto(userId: string, photo: string) {
    if (!this.photos.available) throw new HttpException(photoUnavailable, 422);
    if (!await claimDaily(this.db, 'photo', userId, dailyPhotos)) throw new HttpException('Сегодня вы уже проверили 5 фото. Попробуйте завтра или выберите готовый аватар.', 429);
    let allowed;
    try { allowed = await this.photos.allows(photo.slice(jpegPrefix.length)); }
    catch { throw new HttpException(photoUnavailable, 422); }
    if (!allowed) throw new BadRequestException('Это фото не прошло проверку. Выберите другое фото или готовый аватар.');
    return new Date();
  }
  @Post('link')
  @HttpCode(200)
  async link(@Req() req: AuthRequest) {
    const userId = req.session!.user.id;
    // Only the first request sets the token, so a double click cannot break a link already sent.
    await this.db.levelCard.updateMany({ where: { userId, shareToken: null }, data: { shareToken: randomBytes(16).toString('hex') } });
    const card = await this.db.levelCard.findUnique({ where: { userId }, select: { shareToken: true } });
    if (!card) throw new BadRequestException('Сначала сохраните свою карточку.');
    return { shareToken: card.shareToken };
  }
  @Delete('link')
  async unlink(@Req() req: AuthRequest) {
    await this.db.levelCard.updateMany({ where: { userId: req.session!.user.id }, data: { shareToken: null } });
    return { shareToken: null };
  }
  @Get('compare/:token')
  async compare(@Req() req: AuthRequest, @Param('token') token: string) {
    const userId = req.session!.user.id;
    const owner = await ownerOf(this.db, token);
    const both = await cards(this.db, [userId, owner], userId === owner ? undefined : userId);
    const friend = userId !== owner && await this.db.cardFriendship.count({ where: pair(userId, owner) });
    return { mine: both.get(userId)!, theirs: both.get(owner)!, relation: userId === owner ? 'self' : friend ? 'friend' : 'none' };
  }
  @Get('friends')
  async friends(@Req() req: AuthRequest) {
    const userId = req.session!.user.id;
    const friendships = await this.db.cardFriendship.findMany({ where: { OR: [{ firstId: userId }, { secondId: userId }] }, orderBy: { createdAt: 'asc' } });
    const other = (row: (typeof friendships)[number]) => row.firstId === userId ? row.secondId : row.firstId;
    const all = await cards(this.db, [userId, ...friendships.map(other)], userId);
    return { me: all.get(userId)!, friends: friendships.map(row => ({ id: row.id, ...all.get(other(row))! })) };
  }
  // The link is the owner's consent to be seen; the button that calls this says that both sides see each other.
  @Post('friends')
  @HttpCode(200)
  async addFriend(@Req() req: AuthRequest, @Body() body: unknown) {
    const { token } = parse(z.object({ token: tokenSchema }).strict(), body, 'Карточка не найдена. Возможно, владелец отключил ссылку.');
    const userId = req.session!.user.id;
    const owner = await ownerOf(this.db, token);
    if (owner === userId) throw new BadRequestException('Это ваша карточка. Отправьте ссылку другу.');
    if (!await this.db.levelCard.count({ where: { userId } })) throw new BadRequestException('Сначала сохраните свою карточку.');
    for (const id of [userId, owner])
      if (await this.db.cardFriendship.count({ where: { OR: [{ firstId: id }, { secondId: id }], NOT: pair(userId, owner) } }) >= friendLimit) throw new ConflictException('В списке друзей не больше 30 человек.');
    await this.db.cardFriendship.createMany({ data: pair(userId, owner), skipDuplicates: true });
    return { ok: true };
  }
  @Delete('friends/:id')
  async removeFriend(@Req() req: AuthRequest, @Param('id') id: string) {
    const userId = req.session!.user.id;
    const removed = await this.db.cardFriendship.deleteMany({ where: { id, OR: [{ firstId: userId }, { secondId: userId }] } });
    if (!removed.count) throw new NotFoundException('Этого друга уже нет в списке.');
    return { ok: true };
  }
}
