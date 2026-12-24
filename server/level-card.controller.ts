import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { Database } from './database.js';
import { SessionGuard, type AuthRequest } from './security.js';
import { parse } from './validation.js';
import { courseSummary, levelCardSchema } from './level-card.js';

const publicCard = { nickname: true, avatar: true, photo: true } as const;

@Controller('learning/card') @UseGuards(SessionGuard)
export class LevelCardController {
  constructor(private db: Database) {}
  @Get()
  async card(@Req() req: AuthRequest) {
    const userId = req.session!.user.id;
    const [profile, curricula, cards] = await this.db.$transaction([
      this.db.levelCard.findUnique({ where: { userId }, select: publicCard }),
      this.db.curriculum.findMany({ orderBy: { id: 'asc' }, select: { id: true, language: true, title: true, levels: { orderBy: { number: 'asc' }, select: { number: true, units: { select: { lessons: {
        where: { published: true, blocks: { some: {} } },
        select: { progress: { where: { userId }, select: { completedAt: true } }, blocks: { where: { kind: 'vocabulary' }, select: { content: true } } },
      } } } } } } }),
      this.db.reviewCard.findMany({ where: { userId }, select: { language: true, wordKey: true, interval: true, content: true } }),
    ]);
    return { profile, courses: curricula.map(course => courseSummary(course, cards)).filter(course => course.totalLessons > 0) };
  }
  @Put()
  async save(@Req() req: AuthRequest, @Body() body: unknown) {
    const input = parse(levelCardSchema, body, 'Проверьте ник и фото для карточки.');
    const userId = req.session!.user.id;
    return { profile: await this.db.levelCard.upsert({ where: { userId }, create: { userId, ...input }, update: input, select: publicCard }) };
  }
}
