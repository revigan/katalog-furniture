import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_SETTINGS } from '@/data/mockData';
import { settingsService } from '@/services/settingsService';
import type { WebsiteSettings, WebsiteSettingsInput } from '@/types';

interface SettingsContextValue {
  settings: WebsiteSettings;
  isLoading: boolean;
  refreshSettings: () => Promise<void>;
  updateSettings: (input: WebsiteSettingsInput) => Promise<WebsiteSettings>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<WebsiteSettings>(INITIAL_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await settingsService.get();
      setSettings(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const updateSettings = useCallback(async (input: WebsiteSettingsInput) => {
    const updated = await settingsService.update(input);
    setSettings(updated);
    return updated;
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        isLoading,
        refreshSettings,
        updateSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings harus digunakan di dalam SettingsProvider.');
  }
  return ctx;
}
