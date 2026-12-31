// Starts ZhPath on a public host (see render.yaml). One process serves the site and the API.
// The first start applies migrations and loads the course; later starts (a free host restarts
// after every sleep) see that the work is done and go straight to the server. Never used on the laptop.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';
import { hashPassword, verifyPassword } from '../dist-server/passwords.js';

const env = process.env;
env.ZHPATH_HOSTED = 'true';
env.NODE_ENV = 'production';
env.APP_ORIGIN ||= env.RENDER_EXTERNAL_URL;
env.API_PORT = env.PORT || env.API_PORT || '3001';
env.REMINDERS_ENABLED = 'false';
env.SMTP_HOST ||= 'mail.invalid'; // Required by the config; hosted mode never sends mail.
const { STUDENT_PASSWORD, ADMIN_PASSWORD } = env;
for (const name of ['DATABASE_URL', 'APP_ORIGIN', 'STUDENT_PASSWORD', 'ADMIN_PASSWORD']) if (!env[name]) throw new Error(`Set ${name}`);
if (STUDENT_PASSWORD.length < 12 || ADMIN_PASSWORD.length < 12) throw new Error('Account passwords must have at least 12 characters');
const adminEmail = 'admin@zhpath.local';
// Ready-made student accounts for friends. Optional: without its password an account is not created.
const friends = [1, 2].map(n => ({ email: `friend${n}@zhpath.local`, name: `Друг ${n}`, variable: `FRIEND${n}_PASSWORD`, password: env[`FRIEND${n}_PASSWORD`] })).filter(friend => friend.password);
for (const { variable, password } of friends) if (password.length < 12) throw new Error(`${variable} must have at least 12 characters`);

const run = (args, extra = {}) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, args, { stdio: 'inherit', env: { ...env, ...extra } });
  child.once('error', reject);
  child.once('exit', code => code === 0 ? resolve() : reject(new Error(`${args[0]} exited with ${code}`)));
});

const db = new PrismaClient();
// Course files in loading order. A file missing from this version of the site is skipped;
// when a later version brings it, the next start loads it into the existing database.
const modules = [
  ...['module2', 'module3'].map(name => `docs/hsk1-content/${name}.json`),
  ...[1, 2, 3].map(n => `docs/hsk30-content/module${n}.json`),
  // HSK 2–6: module1.json, module2.json, … in each level's folder.
  ...[2, 3, 4, 5, 6].flatMap(level => Array.from({ length: 60 }, (_, i) => `docs/hsk${level}-content/module${i + 1}.json`)),
  ...['hiragana', 'katakana', 'sounds', 'n5-module1', 'n5-module2', 'n5-module3', 'n5-words', 'n5-exam', 'n4-module1', 'n4-module2', 'n4-module3', 'n4-words', 'n4-exam', 'n3-module1', 'n3-module2', 'n3-module3', 'n3-words', 'n3-exam', 'n2-module1', 'n2-module2', 'n2-module3', 'n2-words', 'n2-exam', 'n1-module1', 'n1-module2', 'n1-module3', 'n1-words', 'n1-exam'].map(name => `docs/ja-content/${name}.json`),
  ...['hangul', 'sounds', 'topik1-module1', 'topik1-module2', 'topik1-module3', 'topik1-words', 'topik1-exam'].map(name => `docs/ko-content/${name}.json`),
].filter(file => existsSync(file));
async function pendingModules() {
  const published = new Set((await db.lesson.findMany({ where: { published: true }, select: { slug: true } })).map(lesson => lesson.slug));
  return modules.filter(file => JSON.parse(readFileSync(file, 'utf8')).lessons.some(lesson => !published.has(lesson.slug)));
}

async function migrated() {
  const expected = readdirSync('prisma/migrations', { withFileTypes: true }).filter(entry => entry.isDirectory()).length;
  try {
    const [{ count }] = await db.$queryRaw`SELECT count(*)::int AS count FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
    return count === expected;
  } catch { return false; } // A new, empty database.
}
async function account(email, name, role, password) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    await db.user.create({ data: { email, name, role, passwordHash: await hashPassword(password), emailVerifiedAt: new Date(), settings: { create: { timezone: 'Asia/Almaty' } } } });
  } else if (!await verifyPassword(password, user.passwordHash)) {
    // The password was changed in the hosting settings: apply it and end old sessions.
    await db.user.update({ where: { email }, data: { passwordHash: await hashPassword(password), sessions: { deleteMany: {} } } });
  }
}

if (!await migrated()) await run(['node_modules/prisma/build/index.js', 'migrate', 'deploy']);
const pending = await pendingModules();
if (pending.length) await run(['dist-server/seed.js']);
await account('student@zhpath.local', 'Демо Ученик', 'STUDENT', STUDENT_PASSWORD);
await account(adminEmail, 'Администратор', 'ADMIN', ADMIN_PASSWORD);
for (const friend of friends) await account(friend.email, friend.name, 'STUDENT', friend.password);
await db.$disconnect();
// The server process does not need them.
delete env.STUDENT_PASSWORD; delete env.ADMIN_PASSWORD;
for (const { variable } of friends) delete env[variable];

await import('../dist-server/main.js');
if (pending.length) {
  const api = `http://127.0.0.1:${env.API_PORT}/api/auth`;
  const headers = { Origin: env.APP_ORIGIN, 'X-ZhPath-Request': '1', 'Content-Type': 'application/json' };
  const login = await fetch(`${api}/login`, { method: 'POST', headers, body: JSON.stringify({ email: adminEmail, password: ADMIN_PASSWORD }) });
  if (!login.ok) throw new Error(`Admin sign-in failed: ${login.status}`);
  const session = login.headers.get('set-cookie').split(';')[0];
  const credentials = { ZHPATH_ADMIN_EMAIL: adminEmail, ZHPATH_ADMIN_PASSWORD: ADMIN_PASSWORD, ZHPATH_ADMIN_SESSION: session };
  // First start only: module 1 replaces the four seeded pilot lessons (this resets progress on them).
  if (pending.includes(modules[0])) await run(['scripts/load-hsk1-module.mjs', 'docs/hsk1-audit/proposed-content.json', '--publish', '--update'], credentials);
  for (const file of pending) await run(['scripts/load-hsk1-module.mjs', file, '--publish'], credentials);
  await fetch(`${api}/logout`, { method: 'POST', headers: { ...headers, Cookie: session } });
  console.log('Course content loaded');
}
