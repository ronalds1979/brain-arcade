'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_A11Y_PREFS,
  type AccessibilityPreferences,
} from './types';

const STORAGE_KEY = 'brain-arcade-a11y-v1';

interface AccessibilityContextValue {
  prefs: AccessibilityPreferences;
  updatePref: <K extends keyof AccessibilityPreferences>(
    key: K,
    value: AccessibilityPreferences[K]
  ) => void;
  resetPrefs: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  statementOpen: boolean;
  setStatementOpen: (open: boolean) => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue>({
  prefs: DEFAULT_A11Y_PREFS,
  updatePref: () => undefined,
  resetPrefs: () => undefined,
  drawerOpen: false,
  setDrawerOpen: () => undefined,
  statementOpen: false,
  setStatementOpen: () => undefined,
});

function applyRootAttributes(prefs: AccessibilityPreferences) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.highContrast = String(prefs.highContrast);
  root.dataset.dyslexia = String(prefs.dyslexiaFriendly);
  root.dataset.reducedMotion = String(prefs.reducedMotion);
  root.dataset.textScale = String(prefs.textScale);
  root.dataset.cvdSafe = String(prefs.cvdSafePalette);
}

export function AccessibilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [prefs, setPrefs] = useState<AccessibilityPreferences>(DEFAULT_A11Y_PREFS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [statementOpen, setStatementOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let initial: AccessibilityPreferences = { ...DEFAULT_A11Y_PREFS };
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        initial = { ...DEFAULT_A11Y_PREFS, ...JSON.parse(saved) };
      } else {
        // Respect OS accessibility preferences out of the box when no saved setting exists
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          initial.reducedMotion = true;
        }
        if (window.matchMedia?.('(prefers-contrast: more)').matches) {
          initial.highContrast = true;
        }
      }
    } catch {
      // Use defaults
    }

    setPrefs(initial);
    applyRootAttributes(initial);
  }, []);

  const updatePref = useCallback(
    <K extends keyof AccessibilityPreferences>(
      key: K,
      value: AccessibilityPreferences[K]
    ) => {
      setPrefs((prev) => {
        const next = { ...prev, [key]: value };
        applyRootAttributes(next);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
        return next;
      });
    },
    []
  );

  const resetPrefs = useCallback(() => {
    setPrefs(DEFAULT_A11Y_PREFS);
    applyRootAttributes(DEFAULT_A11Y_PREFS);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      prefs,
      updatePref,
      resetPrefs,
      drawerOpen,
      setDrawerOpen,
      statementOpen,
      setStatementOpen,
    }),
    [drawerOpen, prefs, resetPrefs, statementOpen, updatePref]
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  return useContext(AccessibilityContext);
}
