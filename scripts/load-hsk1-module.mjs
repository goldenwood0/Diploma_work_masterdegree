// Loads a generated HSK 1 module (docs/hsk1-content/moduleN.json) into ZhPath through the running API,
// with the same validation, audit log and lesson chaining as the admin UI. New lessons are appended to
// the HSK 1 unit after its last lesson and unlock one after another. Lessons whose address already
// exists are skipped, so the script can be run again safely.
// Usage (API running, an ADMIN account; the password is read from the environment, never printed):
//   $env:ZHPATH_ADMIN_EMAIL='admin@…'; $env:ZHPATH_ADMIN_PASSWORD='…'
//   node --env-file=.env scripts/load-hsk1-module.mjs docs/hsk1-content/module3.json [--publish]
// Without --publish the lessons stay drafts: send them to review and publish them in the admin UI.
import { readFileSync } from 'node:fs';

const [file = 'docs/hsk1-content/module3.json', ...flags] = process.argv.slice(2);
const publish = flags.includes('--publish');
const origin = process.env.APP_ORIGIN ?? 'http://127.0.0.1:8443';
const api = `http://127.0.0.1:${process.env.API_PORT ?? 3001}/api`;
const { ZHPATH_ADMIN_EMAIL: email, ZHPATH_ADMIN_PASSWORD: password } = process.env;
if (!email || !password) throw new Error('Set ZHPATH_ADMIN_EMAIL and ZHPATH_ADMIN_PASSWORD for an ADMIN account.');

let cookie = '';
async function call(method, path, body) {
  const response = await fetch(`${api}${path}`, { method, headers: { Origin: origin, 'X-ZhPath-Request': '1', 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const setCookie = response.headers.get('set-cookie'); if (setCookie) cookie = setCookie.split(';')[0];
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${data.message ?? ''}`);
  return data;
}

const module = JSON.parse(readFileSync(file, 'utf8'));
await call('POST', '/auth/login', { email, password });
const { lessons: existing } = await call('GET', '/content/lessons');
// All HSK 1 lessons live in the unit of the first lesson; new ones are appended after the last one.
const anchor = existing.find(lesson => lesson.slug === 'hsk1-greetings');
if (!anchor) throw new Error('Lesson hsk1-greetings not found: run the seed first.');
for (const { slug, draft } of module.lessons) {
  if (existing.some(lesson => lesson.slug === slug)) { console.log(`${slug}: already exists, skipped`); continue; }
  const { id } = await call('POST', '/content/lessons', { unitId: anchor.unitId, slug, title: draft.title, minutes: draft.minutes });
  let { version } = await call('PATCH', `/content/lessons/${id}`, { version: 0, title: draft.title, minutes: draft.minutes, blocks: draft.blocks, ...(draft.quiz ? { quiz: draft.quiz } : {}) });
  if (publish) {
    ({ version } = await call('POST', `/content/lessons/${id}/state`, { version, state: 'REVIEW' }));
    await call('POST', `/content/lessons/${id}/state`, { version, state: 'PUBLISHED' });
  }
  console.log(`${slug}: created${publish ? ' and published' : ' as a draft'}`);
}
await call('POST', '/auth/logout');
