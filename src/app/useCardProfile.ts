import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { getOwnProfile, type OwnProfile } from '../api/levelCard';

// The learner's own avatar, nickname and background: shared by the site header and the profile page.
export default function useCardProfile(userId: string | undefined) {
  const [value, setValue] = useState<OwnProfile | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setValue(null); setError('');
    if (!userId) return;
    const controller = new AbortController();
    getOwnProfile(controller.signal)
      .then(own => { if (!controller.signal.aborted) setValue(own); })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Не удалось загрузить учебные данные.'); });
    return () => controller.abort();
  }, [userId, attempt]);
  const reload = useCallback(() => setAttempt(n => n + 1), []);
  return { value, error, reload, accept: setValue };
}
export type OwnCard = ReturnType<typeof useCardProfile>;
