// Loads a generated module (docs/hsk1-content/moduleN.json, docs/hsk2-content/moduleN.json) into ZhPath through the running API,
// with the same validation, audit log and lesson chaining as the admin UI. New lessons are appended to
// the module's unit (`unitId` in the file, the HSK 1 unit by default) after its last lesson and unlock
// one after another. Lessons whose address already
// exists are skipped, so the script can be run again safely.
// Usage (API running, an ADMIN account; the password is read from the environment, never printed):
//   $env:ZHPATH_ADMIN_EMAIL='admin@…'; $env:ZHPATH_ADMIN_PASSWORD='…'
//   node --env-file=.env scripts/load-hsk1-module.mjs docs/hsk1-content/module3.json [--publish]
// Without --publish the lessons stay drafts: send them to review and publish them in the admin UI.
// --update also replaces existing published lessons with the file's version (e.g. module 1 with 6 tasks
// per lesson: docs/hsk1-audit/proposed-content.json). It goes through a working copy, like the admin UI;
// with --publish the new version is published and learners' progress on that lesson starts again.
import { readFileSync } from 'node:fs';

const [file = 'docs/hsk1-content/module3.json', ...flags] = process.argv.slice(2);
const publish = flags.includes('--publish');
const update = flags.includes('--update');
const origin = process.env.APP_ORIGIN ?? 'http://127.0.0.1:8443';
const api = `http://127.0.0.1:${process.env.API_PORT ?? 3001}/api`;
const { ZHPATH_ADMIN_EMAIL: email, ZHPATH_ADMIN_PASSWORD: password } = process.env;
if (!email || !password) throw new Error('Set ZHPATH_ADMIN_EMAIL and ZHPATH_ADMIN_PASSWORD for an ADMIN account.');

// A caller that loads many files signs in once and passes its session: sign-in allows 10 attempts per 15 minutes.
const session = process.env.ZHPATH_ADMIN_SESSION;
let cookie = session ?? '';
async function call(method, path, body) {
  const response = await fetch(`${api}${path}`, { method, headers: { Origin: origin, 'X-ZhPath-Request': '1', 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const setCookie = response.headers.get('set-cookie'); if (setCookie) cookie = setCookie.split(';')[0];
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${data.message ?? ''}`);
  return data;
}

const module = JSON.parse(readFileSync(file, 'utf8'));
if (!session) await call('POST', '/auth/login', { email, password });
const { lessons: existing } = await call('GET', '/content/lessons');
// HSK 1 files have no unitId: their lessons live in the unit of the first lesson.
const unitId = module.unitId ?? existing.find(lesson => lesson.slug === 'hsk1-greetings')?.unitId;
const { units } = await call('GET', '/content/units');
if (!units.some(unit => unit.id === unitId)) throw new Error(`Unit ${unitId ?? 'of hsk1-greetings'} not found: run the seed first.`);
for (const { slug, draft } of module.lessons) {
  const found = existing.find(lesson => lesson.slug === slug);
  if (found && !update) { console.log(`${slug}: already exists, skipped`); continue; }
  if (found) {
    const detail = await call('GET', `/content/lessons/${found.id}`);
    let version = detail.editVersion;
    if (detail.published && !detail.hasDraft) ({ version } = await call('POST', `/content/lessons/${found.id}/draft`, { version }));
    ({ version } = await call('PATCH', `/content/lessons/${found.id}`, { version, title: draft.title, minutes: draft.minutes, blocks: draft.blocks, ...(draft.quiz ? { quiz: draft.quiz } : {}) }));
    if (publish) {
      ({ version } = await call('POST', `/content/lessons/${found.id}/state`, { version, state: 'REVIEW' }));
      await call('POST', `/content/lessons/${found.id}/state`, { version, state: 'PUBLISHED' });
    }
    console.log(`${slug}: updated${publish ? ' and published' : ' as a working copy'}`);
    continue;
  }
  const { id } = await call('POST', '/content/lessons', { unitId, slug, title: draft.title, minutes: draft.minutes });
  let { version } = await call('PATCH', `/content/lessons/${id}`, { version: 0, title: draft.title, minutes: draft.minutes, blocks: draft.blocks, ...(draft.quiz ? { quiz: draft.quiz } : {}) });
  if (publish) {
    ({ version } = await call('POST', `/content/lessons/${id}/state`, { version, state: 'REVIEW' }));
    await call('POST', `/content/lessons/${id}/state`, { version, state: 'PUBLISHED' });
  }
  console.log(`${slug}: created${publish ? ' and published' : ' as a draft'}`);
}
if (!session) await call('POST', '/auth/logout');
