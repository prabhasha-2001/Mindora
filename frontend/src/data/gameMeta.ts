export type MascotId = 'fox' | 'bunny' | 'owl' | 'panda' | 'squirrel' | 'cat';
export type MascotMood = 'idle' | 'happy' | 'curious' | 'encourage' | 'celebrate' | 'sleep';
export type NavRoute =
  | 'home'
  | 'worlds'
  | 'modes'
  | 'play'
  | 'level'
  | 'memory'
  | 'pattern'
  | 'progress'
  | 'profile'
  | 'settings';

export interface MascotInfo {
  id: MascotId;
  name: string;
  species: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
}

export interface WorldInfo {
  id: string;
  number: number;
  name: string;
  theme: string;
  requiredStars: number;
  totalLevels: number;
  colorFrom: string;
  colorTo: string;
  icon: string;
  unlocked: boolean;
}

export interface GameModeInfo {
  id: string;
  title: string;
  description: string;
  badge: string;
  accent: string;
  icon: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  animationsEnabled: boolean;
  timerEnabled: boolean;
  preferredDifficulty: 'easy' | 'normal' | 'medium' | 'hard' | 'advanced';
}

export const MASCOTS: MascotInfo[] = [
  {
    id: 'fox',
    name: 'Mindi',
    species: 'Baby Fox',
    tagline: 'Curious & clever puzzle explorer',
    primaryColor: '#FF9F68',
    accentColor: '#FFE0CC',
  },
  {
    id: 'bunny',
    name: 'Pip',
    species: 'Friendly Bunny',
    tagline: 'Speedy hopper & pattern spotter',
    primaryColor: '#F9A8D4',
    accentColor: '#FCE7F3',
  },
  {
    id: 'owl',
    name: 'Ollie',
    species: 'Little Owl',
    tagline: 'Wise guide for tricky logic riddles',
    primaryColor: '#A78BFA',
    accentColor: '#EDE9FE',
  },
  {
    id: 'panda',
    name: 'Bambu',
    species: 'Baby Panda',
    tagline: 'Calm thinker & memory champion',
    primaryColor: '#64748B',
    accentColor: '#F1F5F9',
  },
  {
    id: 'squirrel',
    name: 'Acorn',
    species: 'Clever Squirrel',
    tagline: 'Loves counting & number trails',
    primaryColor: '#D97706',
    accentColor: '#FEF3C7',
  },
  {
    id: 'cat',
    name: 'Mochi',
    species: 'Cute Cat',
    tagline: 'Spot-on attention & visual ninja',
    primaryColor: '#38BDF8',
    accentColor: '#E0F2FE',
  },
];

export const WORLDS: WorldInfo[] = [
  {
    id: 'happy-forest',
    number: 1,
    name: 'Happy Forest',
    theme: 'Patterns & warm-up logic',
    requiredStars: 0,
    totalLevels: 6,
    colorFrom: '#34D399',
    colorTo: '#10B981',
    icon: '🌲',
    unlocked: true,
  },
  {
    id: 'puzzle-meadow',
    number: 2,
    name: 'Puzzle Meadow',
    theme: 'Shapes & odd one out',
    requiredStars: 10,
    totalLevels: 6,
    colorFrom: '#FBBF24',
    colorTo: '#F59E0B',
    icon: '🌼',
    unlocked: false,
  },
  {
    id: 'crystal-cave',
    number: 3,
    name: 'Crystal Cave',
    theme: 'Memory & reflections',
    requiredStars: 22,
    totalLevels: 6,
    colorFrom: '#38BDF8',
    colorTo: '#0EA5E9',
    icon: '💎',
    unlocked: false,
  },
  {
    id: 'cloud-kingdom',
    number: 4,
    name: 'Cloud Kingdom',
    theme: 'Spatial & rotation puzzles',
    requiredStars: 36,
    totalLevels: 6,
    colorFrom: '#A78BFA',
    colorTo: '#7C5CFA',
    icon: '☁️',
    unlocked: false,
  },
  {
    id: 'space-adventure',
    number: 5,
    name: 'Space Adventure',
    theme: 'Abstract sequences & math',
    requiredStars: 52,
    totalLevels: 6,
    colorFrom: '#60A5FA',
    colorTo: '#4F46E5',
    icon: '🚀',
    unlocked: false,
  },
  {
    id: 'mystery-island',
    number: 6,
    name: 'Mystery Island',
    theme: 'Multi-step deductions',
    requiredStars: 68,
    totalLevels: 6,
    colorFrom: '#F472B6',
    colorTo: '#EC4899',
    icon: '🏝️',
    unlocked: false,
  },
  {
    id: 'genius-galaxy',
    number: 7,
    name: 'Genius Galaxy',
    theme: 'Master brain adventures',
    requiredStars: 84,
    totalLevels: 8,
    colorFrom: '#8B5CF6',
    colorTo: '#06B6D4',
    icon: '🌌',
    unlocked: false,
  },
];

export const GAME_MODES: GameModeInfo[] = [
  {
    id: 'adventure',
    title: 'Adventure Mode',
    description: 'Journey through 7 magical worlds and earn stars, coins, and badges.',
    badge: 'Main Quest',
    accent: '#7C5CFA',
    icon: '🗺️',
  },
  {
    id: 'quick',
    title: 'Quick Brain Training',
    description: 'A playful 5-question warm-up tailored to your skill pace.',
    badge: '3 min',
    accent: '#34D399',
    icon: '⚡',
  },
  {
    id: 'daily',
    title: 'Daily Challenge',
    description: 'Fresh puzzle mix every day to build streaks and bonus coins.',
    badge: 'Bonus XP',
    accent: '#FBBF24',
    icon: '🌟',
  },
  {
    id: 'memory',
    title: 'Memory Mode',
    description: 'Flip, match, and recall adorable animal cards and patterns.',
    badge: 'Visual',
    accent: '#F472B6',
    icon: '🃏',
  },
  {
    id: 'visual',
    title: 'Visual Puzzle Mode',
    description: 'Drag, rotate, and complete shape and symmetry challenges.',
    badge: 'Interactive',
    accent: '#38BDF8',
    icon: '🧩',
  },
  {
    id: 'practice',
    title: 'Practice Mode',
    description: 'Calm, untimed learning with friendly step-by-step hints.',
    badge: 'No Timer',
    accent: '#FF9F68',
    icon: '🌱',
  },
];

export const SKILL_CATEGORIES = [
  'Number Patterns',
  'Shape Patterns',
  'Visual Reasoning',
  'Abstract Reasoning',
  'Spatial Intelligence',
  'Logical Reasoning',
  'Odd One Out',
  'Memory Challenges',
  'Attention Tests',
  'Mathematical Reasoning',
  'Verbal Reasoning',
  'Classification',
  'Analogies',
  'Rotation & Mirror',
  'Sequence Completion',
  'Multi-Step Logic',
  'Interactive Puzzles',
];
