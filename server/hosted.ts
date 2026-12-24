import { CanActivate, ConflictException, ForbiddenException, HttpException, Injectable } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import helmet from 'helmet';
import { getConfig } from './config.js';
import type { Database } from './database.js';
import { digest } from './passwords.js';

// Everything that differs on the public site (ZHPATH_HOSTED=true). Local runs never enter this code.
export const isHosted = () => getConfig().ZHPATH_HOSTED === 'true';

export function serveHostedSite(app: NestExpressApplication) {
  // The hosting proxy ends TLS; trust only its own (last) hop, so visitors cannot fake their address.
  app.set('trust proxy', 1);
  // Lesson audio comes from Wikimedia and other https sources; voice recordings are blob: URLs.
  // Videos with native speakers are shown by the YouGlish widget: its script and its frame.
  app.use(helmet({ contentSecurityPolicy: { directives: { 'media-src': ["'self'", 'blob:', 'https:'], 'script-src': ["'self'", 'https://youglish.com'], 'frame-src': ["'self'", 'https://youglish.com'] } } }));
  app.useStaticAssets(fileURLToPath(new URL('../dist', import.meta.url)), {
    setHeaders: (res, path) => { res.setHeader('Cache-Control', /[\\/]assets[\\/]/.test(path) ? 'public, max-age=31536000, immutable' : 'no-cache'); },
  });
}

// The site has no mail service: links by email cannot be sent.
@Injectable()
export class MailAvailableGuard implements CanActivate {
  canActivate() {
    if (isHosted()) throw new ForbiddenException('Письма на этом сайте пока не отправляются. Напишите автору сайта.');
    return true;
  }
}

// Punctuation is ignored: "+" and "=" of a generated code get lost when a link is typed or copied.
const plain = (code: string) => digest(code.replace(/[^A-Za-z0-9]/g, ''));
export function checkInvite(code: string | undefined) {
  const expected = getConfig().ZHPATH_INVITE_CODE;
  if (!expected || !code || !timingSafeEqual(Buffer.from(plain(code)), Buffer.from(plain(expected))))
    throw new ForbiddenException('Регистрация только по приглашению. Откройте ссылку, которую прислал автор сайта.');
}
export const emailTaken = () => new ConflictException('Этот email уже зарегистрирован. Войдите в аккаунт.');

// One learner cannot use up the shared AI budget: persistent daily limits of requests per account.
export async function claimDaily(db: Pick<Database, 'tutorLedger'>, kind: string, userId: string, limit: number, now = new Date()) {
  const id = `${kind}:${now.toISOString().slice(0, 10)}:${userId}`;
  await db.tutorLedger.createMany({ data: { id }, skipDuplicates: true });
  const claimed = await db.tutorLedger.updateMany({ where: { id, answers: { lt: limit } }, data: { answers: { increment: 1 } } });
  return claimed.count === 1;
}
export async function claimDailyTutorRequest(db: Pick<Database, 'tutorLedger'>, userId: string, now = new Date()) {
  if (!await claimDaily(db, 'day', userId, getConfig().ZHPATH_TUTOR_DAILY_LIMIT, now)) throw new HttpException({ message: 'TUTOR_DAILY_LIMIT' }, 429);
}
