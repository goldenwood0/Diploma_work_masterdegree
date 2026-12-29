import { Body, Controller, Get, HttpCode, Logger, NotFoundException, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { z } from 'zod';
import { AuthService } from './auth.service.js';
import { getConfig } from './config.js';
import { beginFlow, fetchPerson, flowMinutes, googleKeys, openFlow } from './google.js';
import { checkInvite, isHosted } from './hosted.js';
import { withNameCheck } from './names.js';
import { AuthRateGuard, SessionGuard, setSessionCookie, type AuthRequest } from './security.js';
import { parse } from './validation.js';

const secure = () => getConfig().NODE_ENV === 'production';
const flowCookie = () => secure() ? '__Host-zhpath-google' : 'zhpath_google';
// Lax: the cookie must come back with the redirect from Google.
const flowOptions = () => ({ httpOnly: true, secure: secure(), sameSite: 'lax' as const, path: '/' });
const startSchema = z.object({ uiLanguage: z.enum(['ru', 'kk', 'en']).default('ru'), invite: z.string().max(200).optional() }).strict();

@Controller('auth')
export class GoogleController {
  private log = new Logger('Google');
  constructor(private auth: AuthService) {}

  @Get('providers')
  providers() { return { google: !!googleKeys() }; }

  private begin(res: Response, input: Parameters<typeof beginFlow>[1]) {
    const keys = googleKeys();
    if (!keys) throw new NotFoundException('Вход через Google пока не настроен.');
    const { url, cookie } = beginFlow(keys, input);
    res.cookie(flowCookie(), cookie, { ...flowOptions(), maxAge: flowMinutes * 60 * 1000 });
    return { url };
  }

  @Post('google/start') @HttpCode(200) @UseGuards(AuthRateGuard)
  start(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const { uiLanguage, invite } = parse(startSchema, body);
    if (isHosted() && invite) checkInvite(invite);
    return this.begin(res, { uiLanguage, invited: !isHosted() || !!invite, link: null });
  }

  @Post('google/link') @HttpCode(200) @UseGuards(AuthRateGuard, SessionGuard)
  link(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) {
    const { id: sessionId, userId, user } = req.session!;
    return this.begin(res, { uiLanguage: z.enum(['ru', 'kk', 'en']).catch('ru').parse(user.settings?.uiLanguage), invited: false, link: { userId, sessionId } });
  }

  @Post('google/unlink') @HttpCode(200) @UseGuards(SessionGuard)
  async unlink(@Req() req: AuthRequest) { return { user: withNameCheck(await this.auth.unlinkGoogle(req.session!.userId)) }; }

  // The browser arrives here from Google, so every outcome is a redirect to a page of the site.
  @Get('google/callback')
  async callback(@Query() query: Record<string, unknown>, @Req() req: AuthRequest, @Res() res: Response) {
    const raw = req.cookies?.[flowCookie()];
    res.clearCookie(flowCookie(), flowOptions());
    const go = (hash: string) => res.redirect(302, `${getConfig().APP_ORIGIN}/#${hash}`);
    const keys = googleKeys();
    const flow = keys && openFlow(raw, query.state, keys);
    if (!keys || !flow) return go('/login?google=expired');
    const page = flow.link ? '/profile' : '/login';
    if (typeof query.code !== 'string') return go(`${page}?google=${query.error === 'access_denied' ? 'cancelled' : 'failed'}`);
    let person;
    try { person = await fetchPerson(query.code, flow, keys); }
    catch (error) {
      this.log.warn(`Sign-in failed: ${error instanceof z.ZodError ? 'unexpected answer' : (error as Error).message}`);
      return go(`${page}?google=failed`);
    }
    if (flow.link) return go(`/profile?google=${await this.auth.linkGoogle(flow.link, person)}`);
    const result = await this.auth.loginWithGoogle(person, flow);
    if (typeof result === 'string') return go(`/login?google=${result}`);
    setSessionCookie(res, result);
    return go('/');
  }
}
