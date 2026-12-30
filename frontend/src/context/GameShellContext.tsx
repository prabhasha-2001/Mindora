import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AppSettings, MascotId, NavRoute } from '../data/gameMeta';

interface GameShellState {
  route: NavRoute;
  setRoute: (route: NavRoute) => void;
  nickname: string;
  setNickname: (name: string) => void;
  mascotId: MascotId;
  setMascotId: (id: MascotId) => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  reducedMotion: boolean;
  apiStatus: 'checking' | 'online' | 'offline';
}

const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  musicEnabled: false,
  sfxVolume: 75,
  musicVolume: 40,
  animationsEnabled: true,
  timerEnabled: false,
  preferredDifficulty: 'easy',
};

const STORAGE_KEY = 'mindora_shell_v1';

interface PersistedState {
  nickname?: string;
  mascotId?: MascotId;
  settings?: Partial<AppSettings>;
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PersistedState;
  } catch {
    return {};
  }
}

const GameShellContext = createContext<GameShellState | null>(null);

export function GameShellProvider({
  children,
  apiBaseUrl,
}: {
  children: ReactNode;
  apiBaseUrl: string;
}) {
  const initial = loadPersisted();
  const [route, setRoute] = useState<NavRoute>('home');
  const [nickname, setNicknameState] = useState(initial.nickname ?? 'Explorer');
  const [mascotId, setMascotIdState] = useState<MascotId>(initial.mascotId ?? 'fox');
  const [settings, setSettings] = useState<AppSettings>({
    ...DEFAULT_SETTINGS,
    ...initial.settings,
  });
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${apiBaseUrl}/api/health`, { signal: controller.signal })
      .then((res) => setApiStatus(res.ok ? 'online' : 'offline'))
      .catch(() => {
        if (!controller.signal.aborted) setApiStatus('offline');
      });
    return () => controller.abort();
  }, [apiBaseUrl]);

  useEffect(() => {
    try {
      const payload: PersistedState = { nickname, mascotId, settings };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private mode issues
    }
  }, [nickname, mascotId, settings]);

  const setNickname = (name: string) => setNicknameState(name.trim() ? name.slice(0, 24) : 'Explorer');
  const setMascotId = (id: MascotId) => setMascotIdState(id);
  const updateSettings = (partial: Partial<AppSettings>) =>
    setSettings((prev) => ({ ...prev, ...partial }));

  const reducedMotion = systemReducedMotion || !settings.animationsEnabled;

  return (
    <GameShellContext.Provider
      value={{
        route,
        setRoute,
        nickname,
        setNickname,
        mascotId,
        setMascotId,
        settings,
        updateSettings,
        reducedMotion,
        apiStatus,
      }}
    >
      {children}
    </GameShellContext.Provider>
  );
}

export function useGameShell(): GameShellState {
  const ctx = useContext(GameShellContext);
  if (!ctx) throw new Error('useGameShell must be used inside GameShellProvider');
  return ctx;
}
