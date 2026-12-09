import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { loadOnboardingCompleted, saveOnboardingCompleted } from '@/storage/onboarding';

type Status = 'loading' | 'needed' | 'completed' | 'error';
type OnboardingContextValue = {
  status: Status;
  saving: boolean;
  saveError: string;
  retry: () => void;
  complete: () => Promise<void>;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const pendingWrite = useRef<Promise<void> | null>(null);

  useEffect(() => {
    let active = true;
    loadOnboardingCompleted()
      .then((completed) => { if (active) setStatus(completed ? 'completed' : 'needed'); })
      .catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [attempt]);

  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((value) => value + 1);
  }, []);

  const complete = useCallback(() => {
    if (pendingWrite.current) return pendingWrite.current;
    if (status !== 'needed') return Promise.resolve();
    setSaving(true);
    setSaveError('');
    const write = saveOnboardingCompleted()
      .then(() => { setStatus('completed'); })
      .catch(() => { setSaveError('No pudimos guardar tu elección. Toca Saltar o Empezar para volver a intentar.'); })
      .finally(() => { setSaving(false); pendingWrite.current = null; });
    pendingWrite.current = write;
    return write;
  }, [status]);

  return (
    <OnboardingContext.Provider value={{ status, saving, saveError, retry, complete }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) throw new Error('OnboardingProvider is required.');
  return context;
}
