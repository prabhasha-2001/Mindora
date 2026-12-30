export interface QuestionOption {
  id: string;
  label: string;
  visual?: string | null;
}

export interface ScoringRules {
  base_points: number;
  hint_penalty: number;
  max_attempts: number;
  xp_reward: number;
  coin_reward: number;
}

export interface PlayQuestion {
  id: string;
  category: string;
  difficulty: 'easy' | 'normal' | 'medium' | 'hard' | 'advanced';
  prompt: string;
  visual_prompt: string[];
  options: QuestionOption[];
  scoring: ScoringRules;
  interaction_type: string;
  world_id: string;
  source: string;
}

export interface LocalQuestion extends PlayQuestion {
  correct_answer: string;
  explanation: string;
  hint: string;
}

export interface AnswerResult {
  question_id: string;
  correct: boolean;
  score_awarded: number;
  xp_awarded: number;
  coins_awarded: number;
  encouragement: string;
  explanation: string | null;
  hint: string | null;
  allow_retry: boolean;
  correct_answer: string | null;
}

export interface LevelDef {
  id: string;
  worldId: string;
  number: number;
  title: string;
  subtitle: string;
  difficulty: 'easy' | 'normal' | 'medium' | 'hard' | 'advanced';
  questionIds: string[];
  requiredStars: number;
}

const DEFAULT_SCORING: ScoringRules = {
  base_points: 100,
  hint_penalty: 20,
  max_attempts: 3,
  xp_reward: 25,
  coin_reward: 10,
};

export const LOCAL_QUESTIONS: LocalQuestion[] = [
  {
    id: 'hf-num-01',
    category: 'number_patterns',
    difficulty: 'easy',
    prompt: 'Which number comes next on the stepping stones?',
    visual_prompt: ['2', '4', '6', '8', '?'],
    options: [
      { id: 'a', label: '9' },
      { id: 'b', label: '10' },
      { id: 'c', label: '12' },
      { id: 'd', label: '11' },
    ],
    correct_answer: 'b',
    explanation: 'Each stone adds 2 more! 2 → 4 → 6 → 8 → 10.',
    hint: 'Try counting how many numbers you jump between 2 and 4.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'multiple_choice',
    world_id: 'happy-forest',
    source: 'authored',
  },
  {
    id: 'hf-shp-01',
    category: 'shape_patterns',
    difficulty: 'easy',
    prompt: "What shape keeps Mindi's forest garland repeating?",
    visual_prompt: ['🔴', '🔵', '🔴', '🔵', '?'],
    options: [
      { id: 'a', label: 'Red Circle', visual: '🔴' },
      { id: 'b', label: 'Blue Circle', visual: '🔵' },
      { id: 'c', label: 'Yellow Star', visual: '⭐' },
      { id: 'd', label: 'Green Leaf', visual: '🍃' },
    ],
    correct_answer: 'a',
    explanation: 'The garland alternates red, blue, red, blue — so red comes next!',
    hint: 'Look at the color right before the last blue circle.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'visual_pattern',
    world_id: 'happy-forest',
    source: 'authored',
  },
  {
    id: 'hf-odd-01',
    category: 'odd_one_out',
    difficulty: 'easy',
    prompt: 'Which item does NOT belong in the fruit basket?',
    visual_prompt: ['🍎', '🍌', '🍇', '🥕'],
    options: [
      { id: 'a', label: 'Apple', visual: '🍎' },
      { id: 'b', label: 'Banana', visual: '🍌' },
      { id: 'c', label: 'Grapes', visual: '🍇' },
      { id: 'd', label: 'Carrot', visual: '🥕' },
    ],
    correct_answer: 'd',
    explanation: 'Apple, banana, and grapes are fruits — a carrot is a vegetable!',
    hint: 'Three of these grow as sweet fruits, and one grows underground.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'multiple_choice',
    world_id: 'happy-forest',
    source: 'authored',
  },
  {
    id: 'hf-att-01',
    category: 'attention_tests',
    difficulty: 'easy',
    prompt: 'How many ⭐ stars appear in this row?',
    visual_prompt: ['🌙', '⭐', '☁️', '⭐', '🌟', '⭐', '☁️'],
    options: [
      { id: 'a', label: '2' },
      { id: 'b', label: '3' },
      { id: 'c', label: '4' },
      { id: 'd', label: '5' },
    ],
    correct_answer: 'b',
    explanation: 'Scan slowly from left to right: there are 3 plain ⭐ stars (plus 1 glowing 🌟).',
    hint: 'Count only the matching yellow five-point ⭐ symbols.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'multiple_choice',
    world_id: 'happy-forest',
    source: 'authored',
  },
  {
    id: 'hf-cls-01',
    category: 'classification',
    difficulty: 'easy',
    prompt: 'Which group name fits: Triangle, Square, Circle, Star?',
    visual_prompt: ['🔺', '🟦', '🟣', '⭐'],
    options: [
      { id: 'a', label: 'Colors' },
      { id: 'b', label: 'Shapes' },
      { id: 'c', label: 'Animals' },
      { id: 'd', label: 'Numbers' },
    ],
    correct_answer: 'b',
    explanation: 'Triangle, square, circle, and star are all 2D shapes!',
    hint: 'Ask yourself what you draw when you make a triangle or a star.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'multiple_choice',
    world_id: 'happy-forest',
    source: 'authored',
  },
  {
    id: 'hf-log-01',
    category: 'logical_reasoning',
    difficulty: 'easy',
    prompt: 'Pip has more berries than Ollie. Bambu has more berries than Pip. Who has the most?',
    visual_prompt: ['🐰 Pip > 🦉 Ollie', '🐼 Bambu > 🐰 Pip'],
    options: [
      { id: 'a', label: 'Pip' },
      { id: 'b', label: 'Ollie' },
      { id: 'c', label: 'Bambu' },
      { id: 'd', label: 'All equal' },
    ],
    correct_answer: 'c',
    explanation: 'Order from fewest to most: Ollie < Pip < Bambu. So Bambu has the most!',
    hint: 'Line up the three friends from fewest berries to most berries.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'multiple_choice',
    world_id: 'happy-forest',
    source: 'authored',
  },
  {
    id: 'hf-ana-01',
    category: 'analogies',
    difficulty: 'normal',
    prompt: 'Bird is to Sky as Fish is to ... ?',
    visual_prompt: ['🐦 → ☁️', '🐟 → ?'],
    options: [
      { id: 'a', label: 'Tree', visual: '🌳' },
      { id: 'b', label: 'Water', visual: '💧' },
      { id: 'c', label: 'Cloud', visual: '☁️' },
      { id: 'd', label: 'Sand', visual: '🏖️' },
    ],
    correct_answer: 'b',
    explanation: 'Birds travel through the sky, and fish swim through water!',
    hint: 'Think about where each animal lives and moves.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'multiple_choice',
    world_id: 'happy-forest',
    source: 'authored',
  },
  {
    id: 'hf-mth-01',
    category: 'mathematical_reasoning',
    difficulty: 'normal',
    prompt: 'Acorn hides 3 nuts in each of 4 hollow trees. How many nuts are hidden in total?',
    visual_prompt: ['🌳3', '🌳3', '🌳3', '🌳3'],
    options: [
      { id: 'a', label: '7' },
      { id: 'b', label: '9' },
      { id: 'c', label: '12' },
      { id: 'd', label: '16' },
    ],
    correct_answer: 'c',
    explanation: '4 groups of 3 is 3 + 3 + 3 + 3 = 12 nuts!',
    hint: 'Try adding 3 four separate times.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'multiple_choice',
    world_id: 'happy-forest',
    source: 'authored',
  },
  {
    id: 'pm-seq-01',
    category: 'sequence_completion',
    difficulty: 'normal',
    prompt: 'Complete the growing forest pattern:',
    visual_prompt: ['🌱', '🌱🌱', '🌱🌱🌱', '?'],
    options: [
      { id: 'a', label: '2 Sprouts', visual: '🌱🌱' },
      { id: 'b', label: '4 Sprouts', visual: '🌱🌱🌱🌱' },
      { id: 'c', label: '5 Sprouts', visual: '🌱🌱🌱🌱🌱' },
      { id: 'd', label: '1 Sprout', visual: '🌱' },
    ],
    correct_answer: 'b',
    explanation: 'Each step adds 1 more sprout: 1, 2, 3, then 4!',
    hint: 'Count the sprouts in each box from left to right.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'visual_pattern',
    world_id: 'puzzle-meadow',
    source: 'authored',
  },
  {
    id: 'pm-rot-01',
    category: 'rotation_and_mirror',
    difficulty: 'medium',
    prompt: 'An arrow points UP (⬆️). Turn it one quarter-turn clockwise. Where does it point?',
    visual_prompt: ['⬆️', '↻ 90°', '?'],
    options: [
      { id: 'a', label: 'Right', visual: '➡️' },
      { id: 'b', label: 'Left', visual: '⬅️' },
      { id: 'c', label: 'Down', visual: '⬇️' },
      { id: 'd', label: 'Up', visual: '⬆️' },
    ],
    correct_answer: 'a',
    explanation: "Moving clockwise from 12 o'clock (up) reaches 3 o'clock (right)!",
    hint: 'Picture a clock hand starting at 12 and moving forward to 3.',
    scoring: DEFAULT_SCORING,
    interaction_type: 'rotation_puzzle',
    world_id: 'puzzle-meadow',
    source: 'authored',
  },
  {
    id: 'cc-abs-01',
    category: 'abstract_reasoning',
    difficulty: 'medium',
    prompt: 'Find the next number in this doubling crystal sequence:',
    visual_prompt: ['3', '6', '12', '24', '?'],
    options: [
      { id: 'a', label: '30' },
      { id: 'b', label: '36' },
      { id: 'c', label: '48' },
      { id: 'd', label: '42' },
    ],
    correct_answer: 'c',
    explanation: 'Each number doubles (×2): 24 × 2 = 48!',
    hint: 'Compare each pair: how does 6 relate to 3, and 12 relate to 6?',
    scoring: DEFAULT_SCORING,
    interaction_type: 'multiple_choice',
    world_id: 'crystal-cave',
    source: 'authored',
  },
];

export const PLAYABLE_LEVELS: LevelDef[] = [
  {
    id: 'hf-1',
    worldId: 'happy-forest',
    number: 1,
    title: 'Sunny Stepping Stones',
    subtitle: 'Easy warm-up patterns & shapes',
    difficulty: 'easy',
    questionIds: ['hf-num-01', 'hf-shp-01', 'hf-odd-01'],
    requiredStars: 0,
  },
  {
    id: 'hf-2',
    worldId: 'happy-forest',
    number: 2,
    title: 'Sparkle Spotter Trail',
    subtitle: 'Attention, groups & friendly logic',
    difficulty: 'easy',
    questionIds: ['hf-att-01', 'hf-cls-01', 'hf-log-01'],
    requiredStars: 2,
  },
  {
    id: 'hf-3',
    worldId: 'happy-forest',
    number: 3,
    title: 'Acorn Hollow Riddle',
    subtitle: 'Analogies & playful forest math',
    difficulty: 'normal',
    questionIds: ['hf-ana-01', 'hf-mth-01', 'hf-num-01'],
    requiredStars: 4,
  },
  {
    id: 'pm-1',
    worldId: 'puzzle-meadow',
    number: 1,
    title: 'Growing Meadow Gate',
    subtitle: 'Visual growth & clock turns',
    difficulty: 'normal',
    questionIds: ['pm-seq-01', 'pm-rot-01', 'cc-abs-01'],
    requiredStars: 6,
  },
];

export function calculateStars(correctCount: number, totalCount: number): number {
  if (totalCount <= 0 || correctCount <= 0) return 0;
  const ratio = correctCount / totalCount;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.65) return 2;
  return 1;
}

export function getLocalQuestion(id: string): LocalQuestion | undefined {
  return LOCAL_QUESTIONS.find((q) => q.id === id);
}

export function evaluateLocalAnswer(
  questionId: string,
  selectedAnswer: string,
  attempt: number,
  hintsUsed: number
): AnswerResult {
  const q = getLocalQuestion(questionId);
  if (!q) {
    return {
      question_id: questionId,
      correct: false,
      score_awarded: 0,
      xp_awarded: 0,
      coins_awarded: 0,
      encouragement: 'Oops! That puzzle wandered off — let us try the next one.',
      explanation: null,
      hint: null,
      allow_retry: false,
      correct_answer: null,
    };
  }
  const correct = selectedAnswer === q.correct_answer;
  const allowRetry = !correct && attempt < q.scoring.max_attempts;
  if (!correct) {
    return {
      question_id: q.id,
      correct: false,
      score_awarded: 0,
      xp_awarded: allowRetry ? 0 : 5,
      coins_awarded: 0,
      encouragement: allowRetry
        ? 'Nice try! Check the friendly clue and give it another shot.'
        : "Learning win! Here's how this puzzle works.",
      explanation: allowRetry ? null : q.explanation,
      hint: allowRetry ? q.hint : null,
      allow_retry: allowRetry,
      correct_answer: allowRetry ? null : q.correct_answer,
    };
  }

  const factor = Math.max(0.5, 1 - (attempt - 1) * 0.2);
  const score = Math.max(10, Math.round(q.scoring.base_points * factor - hintsUsed * q.scoring.hint_penalty));
  const xp = Math.max(5, Math.round(q.scoring.xp_reward * factor));
  const coins = Math.max(2, Math.round(q.scoring.coin_reward * (attempt === 1 ? 1 : 0.7)));
  return {
    question_id: q.id,
    correct: true,
    score_awarded: score,
    xp_awarded: xp,
    coins_awarded: coins,
    encouragement: 'Sparkling thinking! You nailed it!',
    explanation: q.explanation,
    hint: null,
    allow_retry: false,
    correct_answer: q.correct_answer,
  };
}
