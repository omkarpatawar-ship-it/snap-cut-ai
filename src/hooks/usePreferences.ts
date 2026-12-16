import { useCallback, useState } from 'react';

export interface UserPreferences {
  emailNotifications: boolean;
  autoDownload: boolean;
  checkerboardPreview: boolean;
}

const STORAGE_KEY = 'snapcut.preferences';

export const DEFAULT_PREFERENCES: UserPreferences = {
  emailNotifications: true,
  autoDownload: false,
  checkerboardPreview: true,
};

export function readPreferences(): UserPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...(JSON.parse(raw) as Partial<UserPreferences>) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function persistPreferences(preferences: UserPreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Preferences are a convenience only — ignore storage failures.
  }
}

/**
 * Local, browser-persisted preferences. No backend is involved.
 */
export function usePreferences() {
  const [preferences, setPreferences] = useState<UserPreferences>(readPreferences);

  const setPreference = useCallback(<K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: value };
      persistPreferences(next);
      return next;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
    persistPreferences(DEFAULT_PREFERENCES);
  }, []);

  return { preferences, setPreference, resetPreferences };
}
