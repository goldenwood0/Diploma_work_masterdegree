// Starts ZhPath on a public host (see render.yaml). One process serves the site and the API.
// The first start applies migrations and loads the HSK 1 course; later starts (a free host restarts
// after every sleep) see that the work is done and go straight to the server. Never used on the laptop.
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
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

const run = (args, extra = {}) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, args, { stdio: 'inherit', env: { ...env, ...extra } });
  child.once('error', reject);
  child.once('exit', code => code === 0 ? resolve() : reject(new Error(`${args[0]} exited with ${code}`)));
});

const db = new PrismaClient();
const modules = ['docs/hsk1-audit/proposed-content.json', 'docs/hsk1-content/module2.json', 'docs/hsk1-content/module3.json'];
const lastSlug = JSON.parse(readFileSync(modules.at(-1), 'utf8')).lessons.at(-1).slug;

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
const loaded = await db.lesson.count({ where: { slug: lastSlug, published: true } }) === 1;
if (!loaded) await run(['dist-server/seed.js']);
await account('student@zhpath.local', 'Демо Ученик', 'STUDENT', STUDENT_PASSWORD);
await account(adminEmail, 'Администратор', 'ADMIN', ADMIN_PASSWORD);
await db.$disconnect();
// The server process does not need them.
delete env.STUDENT_PASSWORD; delete env.ADMIN_PASSWORD;

await import('../dist-server/main.js');
if (!loaded) {
  const credentials = { ZHPATH_ADMIN_EMAIL: adminEmail, ZHPATH_ADMIN_PASSWORD: ADMIN_PASSWORD };
  // Module 1 replaces the four seeded pilot lessons; modules 2 and 3 are appended.
  await run(['scripts/load-hsk1-module.mjs', modules[0], '--publish', '--update'], credentials);
  for (const file of modules.slice(1)) await run(['scripts/load-hsk1-module.mjs', file, '--publish'], credentials);
  console.log('HSK 1 course loaded');
}
