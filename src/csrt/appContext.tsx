import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { isDemoModeEnabled } from '@/lib/demoMode';

export type SchoolIdentity = {
  name: string;
  shortName: string;
  location: string;
  logoUrl: string;
  schoolYear: string;
};

const STORAGE_KEY = 'school-identity-v1';

export const defaultSchoolIdentity: SchoolIdentity = {
  name: import.meta.env['VITE_SCHOOL_NAME'] || 'Complexe Scolaire Renaissance de Tondo',
  shortName: import.meta.env['VITE_SCHOOL_SHORT_NAME'] || 'C.S.R.T.',
  location: import.meta.env['VITE_SCHOOL_LOCATION'] || 'Pointe-Noire, République du Congo',
  logoUrl: import.meta.env['VITE_SCHOOL_LOGO_URL'] || '/photo_2026-09-18_05-59-50.jpg',
  schoolYear: import.meta.env['VITE_SCHOOL_YEAR'] || '2026–2027',
};

type AppContextValue = {
  demoMode: boolean;
  identity: SchoolIdentity;
  updateIdentity: (patch: Partial<SchoolIdentity>) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

function readIdentity(): SchoolIdentity {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return defaultSchoolIdentity;
    const parsed: unknown = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object') return defaultSchoolIdentity;
    const value = parsed as Record<string, unknown>;
    return {
      name: typeof value.name === 'string' && value.name.trim() ? value.name : defaultSchoolIdentity.name,
      shortName: typeof value.shortName === 'string' && value.shortName.trim() ? value.shortName : defaultSchoolIdentity.shortName,
      location: typeof value.location === 'string' ? value.location : defaultSchoolIdentity.location,
      logoUrl: typeof value.logoUrl === 'string' && value.logoUrl.trim() ? value.logoUrl : defaultSchoolIdentity.logoUrl,
      schoolYear: typeof value.schoolYear === 'string' && value.schoolYear.trim() ? value.schoolYear : defaultSchoolIdentity.schoolYear,
    };
  } catch {
    return defaultSchoolIdentity;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [demoMode, setDemoMode] = useState(false);
  const [identity, setIdentity] = useState<SchoolIdentity>(defaultSchoolIdentity);

  useEffect(() => {
    setDemoMode(isDemoModeEnabled(window.location.search, import.meta.env.VITE_DEMO_MODE));
    setIdentity(readIdentity());
  }, []);

  const value = useMemo<AppContextValue>(() => ({
    demoMode,
    identity,
    updateIdentity: (patch) => {
      setIdentity((current) => {
        const next = { ...current, ...patch };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    },
  }), [demoMode, identity]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useAppContext must be used within AppProvider');
  return value;
}

export function useDemoMode(): boolean {
  return useAppContext().demoMode;
}

export function useSchoolIdentity() {
  const { identity, updateIdentity } = useAppContext();
  return { identity, updateIdentity };
}

export function useDemoData<T>(fixtures: T): T {
  const demoMode = useDemoMode();
  return demoMode ? fixtures : ([] as T);
}

export function useDemoRecords<T>(fixtures: T[]): [T[], Dispatch<SetStateAction<T[]>>] {
  const demoMode = useDemoMode();
  const [records, setRecords] = useState<T[]>([]);
  useEffect(() => setRecords(demoMode ? fixtures : []), [demoMode, fixtures]);
  return [records, setRecords];
}
