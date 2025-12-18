// Core data models
export interface Question {
  id: string;
  questionNumber: number;
  questionText: string;
  options: QuestionOption[];
  correctAnswer: string;
  explanation: string;
  referenceLinks: string[];
  topics: string[];
  categoryIds: string[];
  metadata: QuestionMetadata;
}

export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuestionMetadata {
  difficulty?: 'easy' | 'medium' | 'hard';
  awsService?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  questionIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type QuizMode = 'practice' | 'exam' | 'review';
export type Theme = 'light' | 'dark';

export interface Session {
  id: string;
  mode: QuizMode;
  questions: Question[];
  currentQuestionIndex: number;
  answers: Map<string, UserAnswer>;
  score: number;
  startTime: Date;
  endTime?: Date;
  elapsedTime: number;
  isPaused: boolean;
  isCombinedQuiz: boolean;
}

export interface UserAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
  timestamp: Date;
}

export interface AnswerResult {
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  referenceLinks: string[];
}

export interface QuizSummary {
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracy: number;
  timeSpent: number;
  mode: QuizMode;
}

// Analytics models
export interface OverallStats {
  totalAttempted: number;
  totalCorrect: number;
  accuracy: number;
  totalTimeSpent: number;
}

export interface TopicStats {
  topic: string;
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface CategoryStats {
  categoryId: string;
  categoryName: string;
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface WeakArea {
  topic: string;
  accuracy: number;
  questionsAttempted: number;
}

export interface PerformanceTrend {
  date: Date;
  accuracy: number;
  questionsAttempted: number;
}

// Filter models
export interface ActiveFilters {
  topics: string[];
  categories: string[];
  searchTerm: string;
  bookmarksOnly: boolean;
}

// PDF Parser models
export interface ParseResult {
  questions: Question[];
  errors: ParseError[];
  totalParsed: number;
}

export interface ParseError {
  questionNumber: number;
  error: string;
}

export interface RawQuestion {
  questionNumber: number;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}
