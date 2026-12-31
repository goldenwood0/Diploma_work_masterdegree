import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { getConfig } from './config.js';
import { z } from 'zod';
import { Database } from './database.js';
import { publicUser } from './auth.service.js';
import { SessionGuard, type AuthRequest } from './security.js';
import { parse } from './validation.js';
import { courseLanguage, hskProgram } from './course-language.js';
import { checkName, withNameCheck } from './names.js';

const language = z.enum(['ru', 'kk', 'en']);
const accountName = z.string().trim().min(1).max(80);
const schema = z.object({
  name: accountName,
  uiLanguage: language, explanationLanguage: language,
  learningLanguage: courseLanguage.optional(),
  hskProgram: hskProgram.optional(),
  timezone: z.string().min(1).max(80).refine(value => {
    try { new Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; }
  }),
  dailyGoalMinutes: z.number().int().min(5).max(60).multipleOf(5),
  experience: z.enum(['beginner', 'some', 'experienced']),
  goal: z.enum(['communication', 'study', 'work', 'exam']),
  startLevel: z.number().int().min(1).max(6),
  remindersEnabled: z.boolean(),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  completeOnboarding: z.boolean().optional(),
}).strict();

@Controller('profile') @UseGuards(SessionGuard)
export class ProfileController {
  constructor(private db: Database) {}
  @Get('reminders')
  async reminders(@Req() req: AuthRequest) {
    const latest = await this.db.reminderDelivery.findFirst({ where: { userId: req.session!.user.id }, orderBy: { attemptedAt: 'desc' }, select: { status: true, attemptedAt: true } });
    return { available: getConfig().REMINDERS_ENABLED === 'true', latest };
  }
  // The header switch: changes only the course language, available once the profile exists.
  @Patch('learning-language')
  async learningLanguage(@Req() req: AuthRequest, @Body() body: unknown) {
    const { learningLanguage } = parse(z.object({ learningLanguage: courseLanguage }).strict(), body, 'Проверьте настройки профиля.');
    const user = await this.db.user.update({
      where: { id: req.session!.userId },
      data: { settings: { upsert: { create: { learningLanguage }, update: { learningLanguage } } } }, select: publicUser,
    });
    return { user: withNameCheck(user) };
  }
  // The choice above the catalog: which HSK word list the Chinese course follows. Progress is kept in both.
  @Patch('hsk-program')
  async program(@Req() req: AuthRequest, @Body() body: unknown) {
    const input = parse(z.object({ hskProgram }).strict(), body, 'Проверьте настройки профиля.');
    const user = await this.db.user.update({
      where: { id: req.session!.userId },
      data: { settings: { upsert: { create: input, update: input } } }, select: publicUser,
    });
    return { user: withNameCheck(user) };
  }
  // Asked at sign-in when the saved name does not pass the check.
  @Patch('name')
  async rename(@Req() req: AuthRequest, @Body() body: unknown) {
    const { name } = parse(z.object({ name: accountName }).strict(), body, 'Введите имя от 1 до 80 символов.');
    checkName(name);
    return { user: withNameCheck(await this.db.user.update({ where: { id: req.session!.userId }, data: { name }, select: publicUser })) };
  }
  @Patch()
  async update(@Req() req: AuthRequest, @Body() body: unknown) {
    const { name, completeOnboarding, ...settings } = parse(schema, body, 'Проверьте настройки профиля.');
    checkName(name);
    const onboardingCompletedAt = completeOnboarding ? req.session!.user.settings?.onboardingCompletedAt ?? new Date() : undefined;
    const user = await this.db.user.update({
      where: { id: req.session!.userId },
      data: { name, settings: { upsert: {
        create: { ...settings, onboardingCompletedAt },
        update: { ...settings, onboardingCompletedAt },
      } } }, select: publicUser,
    });
    return { user: withNameCheck(user) };
  }
}
