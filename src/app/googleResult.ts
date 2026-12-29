// The server returns from Google to #/login?google=<code> or #/profile?google=<code>.
const results: Record<string, string> = {
  cancelled: 'Вход через Google отменён.',
  expired: 'Вход через Google занял слишком много времени. Попробуйте ещё раз.',
  failed: 'Не удалось войти через Google. Попробуйте ещё раз.',
  exists: 'Аккаунт с этим email уже есть. Войдите по паролю и подключите Google в профиле.',
  invite: 'Аккаунта с этим Google ещё нет, а регистрация только по приглашению. Если аккаунт у вас уже есть, войдите по паролю и подключите Google в профиле.',
  taken: 'Этот Google уже подключён к другому аккаунту.',
  linked: 'Google подключён. Теперь можно входить через него.',
};
export function googleResult() {
  const code = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('google') ?? '';
  const text = results[code] as string | undefined;
  return typeof text === 'string' ? { ok: code === 'linked', text } : null;
}
