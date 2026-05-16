export type Difficulty = 'easy' | 'medium' | 'hard';

export type GameMode = 'classic' | 'true_false' | 'multiple_choice' | 'time_attack';

export interface GameSettings {
  difficulty: Difficulty;
  mode: GameMode;
  iterations: number;
}

export interface Operation {
  text: string;
  result: number;
  options?: number[];
  isCorrect?: boolean; // For true/false mode
}

export interface GameResult {
  correct: boolean;
  responseTime: number;
  points: number;
}

export interface RoundStats {
  id: string;
  date: string;
  settings: GameSettings;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  averageResponseTime: number;
  history: GameResult[];
}

export const DIFFICULTY_CONFIG = {
  easy: {
    range: [1, 10],
    operators: ['+', '-'],
    timePerOperation: 10,
    totalTimeAttack: 30, // 30 seconds for easy
  },
  medium: {
    range: [1, 50],
    operators: ['+', '-', '*'],
    timePerOperation: 7,
    totalTimeAttack: 45, // 45 seconds
  },
  hard: {
    range: [1, 100],
    operators: ['+', '-', '*', '/'],
    timePerOperation: 5,
    totalTimeAttack: 60, // 60 seconds
  },
};

export const SCORING_RULES = {
  QUICK_CORRECT_THRESHOLD: 0.75, // 75% of time remaining
  POINTS_QUICK_CORRECT: 100,
  POINTS_CORRECT: 70,
  POINTS_INCORRECT: -30,
  POINTS_TIMEOUT: -50,
};
