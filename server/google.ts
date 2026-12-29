import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { getConfig } from './config.js';
import { newToken } from './passwords.js';

// Sign-in with Google: OAuth authorization code flow with PKCE, state and nonce.
// Off until both keys are set; see docs/DEPLOY.md.
export function googleKeys() {
  const { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret } = getConfig();
  return id && secret ? { id, secret } : null;
}
export type GoogleKeys = NonNullable<ReturnType<typeof googleKeys>>;
const redirectUri = () => `${getConfig().APP_ORIGIN}/api/auth/google/callback`;
export const flowMinutes = 10;

const flowSchema = z.object({
  state: z.string(), nonce: z.string(), verifier: z.string(), expires: z.number(),
  uiLanguage: z.enum(['ru', 'kk', 'en']),
  invited: z.boolean(),
  // Set only when a signed-in learner connects Google to the current account.
  link: z.object({ userId: z.string(), sessionId: z.string() }).nullable(),
});
export type GoogleFlow = z.infer<typeof flowSchema>;

// The flow travels in a cookie. It is signed because it names the account to connect:
// the strict session cookie does not come with the redirect back from Google.
const sign = (payload: string, keys: GoogleKeys) => createHmac('sha256', keys.secret).update(`zhpath-google-flow:${payload}`).digest();
export function sealFlow(flow: GoogleFlow, keys: GoogleKeys) {
  const payload = Buffer.from(JSON.stringify(flow)).toString('base64url');
  return `${payload}.${sign(payload, keys).toString('base64url')}`;
}
export function openFlow(raw: unknown, state: unknown, keys: GoogleKeys): GoogleFlow | null {
  if (typeof raw !== 'string' || typeof state !== 'string') return null;
  const [payload, signature = ''] = raw.split('.');
  const actual = Buffer.from(signature, 'base64url'); const expected = sign(payload, keys);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  const flow = flowSchema.parse(JSON.parse(Buffer.from(payload, 'base64url').toString()));
  return flow.expires > Date.now() && flow.state === state ? flow : null;
}

export function beginFlow(keys: GoogleKeys, input: Pick<GoogleFlow, 'uiLanguage' | 'invited' | 'link'>) {
  const flow: GoogleFlow = { ...input, state: newToken(), nonce: newToken(), verifier: newToken(), expires: Date.now() + flowMinutes * 60 * 1000 };
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: keys.id, redirect_uri: redirectUri(), response_type: 'code', scope: 'openid email profile',
    state: flow.state, nonce: flow.nonce, prompt: 'select_account', hl: flow.uiLanguage,
    code_challenge: createHash('sha256').update(flow.verifier).digest('base64url'), code_challenge_method: 'S256',
  }).toString();
  return { url: url.toString(), cookie: sealFlow(flow, keys) };
}

const claimsSchema = z.object({
  iss: z.enum(['https://accounts.google.com', 'accounts.google.com']), aud: z.string(), exp: z.number(), nonce: z.string(),
  sub: z.string().min(1).max(255), email: z.string().trim().toLowerCase().email().max(254), email_verified: z.literal(true), name: z.string().optional(),
});
export type GooglePerson = Pick<z.infer<typeof claimsSchema>, 'sub' | 'email' | 'name'>;

export async function fetchPerson(code: string, flow: GoogleFlow, keys: GoogleKeys): Promise<GooglePerson> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({ grant_type: 'authorization_code', code, client_id: keys.id, client_secret: keys.secret, redirect_uri: redirectUri(), code_verifier: flow.verifier }),
  });
  // Google's error code (for example invalid_client) holds no personal data and shows what is set up wrong.
  if (!response.ok) throw new Error(`token endpoint ${response.status} ${z.object({ error: z.string().max(60) }).safeParse(await response.json().catch(() => null)).data?.error ?? ''}`);
  const { id_token } = z.object({ id_token: z.string() }).parse(await response.json());
  // The token comes straight from Google over TLS, so its signature needs no separate check (OpenID Connect Core, 3.1.3.7).
  const claims = claimsSchema.parse(JSON.parse(Buffer.from(id_token.split('.')[1] ?? '', 'base64url').toString()));
  if (claims.aud !== keys.id || claims.nonce !== flow.nonce || claims.exp * 1000 <= Date.now()) throw new Error('id token claims do not match');
  return claims;
}
