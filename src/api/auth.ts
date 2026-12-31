import { z } from 'zod';
import { request } from './client';

const userSchema = z.object({
  id: z.string(), email: z.string(), name: z.string(),
  role: z.enum(['STUDENT', 'EDITOR', 'ADMIN']), emailVerifiedAt: z.string().nullable(),
  // Address of the connected Google account.
  googleEmail: z.string().nullable().default(null),
  // The saved name did not pass the check for rude words.
  nameNeedsChange: z.boolean().default(false),
  settings: z.object({
    uiLanguage: z.enum(['ru', 'kk', 'en']), explanationLanguage: z.enum(['ru', 'kk', 'en']),
    learningLanguage: z.enum(['zh', 'ja', 'ko']).default('zh'),
    hskProgram: z.enum(['hsk3', 'hsk2015']).default('hsk3'),
    timezone: z.string(), dailyGoalMinutes: z.number(), startLevel: z.number(),
    experience: z.enum(['beginner', 'some', 'experienced']),
    goal: z.enum(['communication', 'study', 'work', 'exam']),
    remindersEnabled: z.boolean(), onboardingCompletedAt: z.string().nullable(),
    reminderTime: z.string(),
  }).nullable(),
});
export type Account = z.infer<typeof userSchema>;
export type Settings = NonNullable<Account['settings']>;
export type ProfileInput = Omit<Settings, 'onboardingCompletedAt'> & { name: string; completeOnboarding?: boolean };
export async function saveProfile(body: ProfileInput) {
  return z.object({ user: userSchema }).parse(await request('/profile', {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })).user;
}
export async function saveLearningLanguage(learningLanguage: Settings['learningLanguage']) {
  return z.object({ user: userSchema }).parse(await request('/profile/learning-language', {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ learningLanguage }),
  })).user;
}
export async function saveHskProgram(hskProgram: Settings['hskProgram']) {
  return z.object({ user: userSchema }).parse(await request('/profile/hsk-program', {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hskProgram }),
  })).user;
}
export async function saveName(name: string) {
  return z.object({ user: userSchema }).parse(await request('/profile/name', {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }),
  })).user;
}
export async function currentAccount() {
  return z.object({ user: userSchema }).parse(await request('/auth/me')).user;
}
export async function authAction(action: string, body: Record<string, string> = {}) {
  return request(`/auth/${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}
export async function googleAvailable() {
  return z.object({ google: z.boolean() }).parse(await request('/auth/providers')).google;
}
// Opens the Google page; Google returns the learner to the site.
export async function openGoogle(action: 'start' | 'link', body: Record<string, string> = {}) {
  window.location.assign(z.object({ url: z.string().startsWith('https://accounts.google.com/') }).parse(await authAction(`google/${action}`, body)).url);
}
export async function unlinkGoogle() {
  return z.object({ user: userSchema }).parse(await authAction('google/unlink')).user;
}
