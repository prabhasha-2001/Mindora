import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AppSettings, MascotId, NavRoute } from '../data/gameMeta';
import { stopAmbientMusic, syncAmbientMusic } from '../utils/music';

export interface CategoryStat {
  attempts: number;
  correct: number;
  hintsUsed: number;
  totalTimeMs: number;
}

export interface PlayerProgress {
  xp: number;
  coins: number;
  streakDays: number;
  lastPlayDate: string | null;
  levelStars: Record<string, number>;
  completedLevels: string[];
  categoryStats: Record<string, CategoryStat>;
  totalAnswered: number;
  totalCorrect: number;
  bestStreakRun: number;
}

interface GameShellState {
  route: NavRoute;
  setRoute: (route: NavRoute) => void;
  activeLevelId: string | null;
  startLevel: (levelId: string) => void;
  nickname: string;
  setNickname: (name: string) => void;
  mascotId: MascotId;
  setMascotId: (id: MascotId) => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  progress: PlayerProgress;
  totalStars: number;
  playerLevel: number;
  recordAnswer: (category: string, correct: boolean, xp: number, coins: number, hintsUsed: number, timeMs: number) => void;
  completeLevel: (levelId: string, starsEarned: number) => void;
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

const DEFAULT_PROGRESS: PlayerProgress = {
  xp: 0,
  coins: 50,
  streakDays: 0,
  lastPlayDate: null,
  levelStars: {},
  completedLevels: [],
  categoryStats: {},
  totalAnswered: 0,
  totalCorrect: 0,
  bestStreakRun: 0,
};

const STORAGE_KEY = 'mindora_shell_v1';

interface PersistedState {
  nickname?: string;
  mascotId?: MascotId;
  settings?: Partial<AppSettings>;
  progress?: Partial<PlayerProgress>;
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
  const [activeLevelId, setActiveLevelId] = useState<string | null>(null);
  const [nickname, setNicknameState] = useState(initial.nickname ?? 'Explorer');
  const [mascotId, setMascotIdState] = useState<MascotId>(initial.mascotId ?? 'fox');
  const [settings, setSettings] = useState<AppSettings>({
    ...DEFAULT_SETTINGS,
    ...initial.settings,
  });
  const [progress, setProgress] = useState<PlayerProgress>({
    ...DEFAULT_PROGRESS,
    ...initial.progress,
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
    syncAmbientMusic(settings.musicEnabled, settings.musicVolume);
    return () => stopAmbientMusic();
  }, [settings.musicEnabled, settings.musicVolume]);

  useEffect(() => {
    try {
      const payload: PersistedState = { nickname, mascotId, settings, progress };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private mode issues
    }
  }, [nickname, mascotId, settings, progress]);

  const setNickname = (name: string) => setNicknameState(name.trim() ? name.slice(0, 24) : 'Explorer');
  const setMascotId = (id: MascotId) => setMascotIdState(id);
  const updateSettings = (partial: Partial<AppSettings>) =>
    setSettings((prev) => ({ ...prev, ...partial }));

  const startLevel = (levelId: string) => {
    setActiveLevelId(levelId);
    setRoute('level');
  };

  const recordAnswer = (
    category: string,
    correct: boolean,
    xp: number,
    coins: number,
    hintsUsed: number,
    timeMs: number
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setProgress((prev) => {
      const cat = prev.categoryStats[category] ?? { attempts: 0, correct: 0, hintsUsed: 0, totalTimeMs: 0 };
      const streakDays =
        prev.lastPlayDate === today
          ? prev.streakDays
          : prev.streakDays + 1;
      return {
        ...prev,
        xp: prev.xp + xp,
        coins: prev.coins + coins,
        streakDays: Math.max(1, streakDays),
        lastPlayDate: today,
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
        categoryStats: {
          ...prev.categoryStats,
          [category]: {
            attempts: cat.attempts + 1,
            correct: cat.correct + (correct ? 1 : 0),
            hintsUsed: cat.hintsUsed + hintsUsed,
            totalTimeMs: cat.totalTimeMs + timeMs,
          },
        },
      };
    });
  };

  const completeLevel = (levelId: string, starsEarned: number) => {
    setProgress((prev) => {
      const prevStars = prev.levelStars[levelId] ?? 0;
      const bonusCoins = starsEarned > prevStars ? (starsEarned - prevStars) * 15 : 5;
      const completedLevels = prev.completedLevels.includes(levelId)
        ? prev.completedLevels
        : [...prev.completedLevels, levelId];
      return {
        ...prev,
        coins: prev.coins + bonusCoins,
        completedLevels,
        levelStars: {
          ...prev.levelStars,
          [levelId]: Math.max(prevStars, starsEarned),
        },
      };
    });
  };

  const totalStars = Object.values(progress.levelStars).reduce((acc, s) => acc + s, 0);
  const playerLevel = Math.floor(progress.xp / 100) + 1;
  const reducedMotion = systemReducedMotion || !settings.animationsEnabled;

  return (
    <GameShellContext.Provider
      value={{
        route,
        setRoute,
        activeLevelId,
        startLevel,
        nickname,
        setNickname,
        mascotId,
        setMascotId,
        settings,
        updateSettings,
        progress,
        totalStars,
        playerLevel,
        recordAnswer,
        completeLevel,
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
