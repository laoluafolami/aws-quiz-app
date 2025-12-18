import { Question, Session, QuizMode, UserAnswer, AnswerResult, QuizSummary } from '../types';

export class QuizEngine {
  private currentSession: Session | null = null;
  private timerInterval: number | null = null;

  startQuiz(mode: QuizMode, questions: Question[]): Session {
    this.stopTimer();

    this.currentSession = {
      id: `session-${Date.now()}`,
      mode,
      questions,
      currentQuestionIndex: 0,
      answers: new Map(),
      score: 0,
      startTime: new Date(),
      elapsedTime: 0,
      isPaused: false,
      isCombinedQuiz: false,
    };

    this.startTimer();
    return this.currentSession;
  }

  startCombinedQuiz(allQuestions: Question[]): Session {
    const session = this.startQuiz('practice', allQuestions);
    session.isCombinedQuiz = true;
    this.currentSession = session;
    return session;
  }

  submitAnswer(questionId: string, answer: string): AnswerResult {
    if (!this.currentSession) {
      throw new Error('No active session');
    }

    const question = this.currentSession.questions.find(q => q.id === questionId);
    if (!question) {
      throw new Error('Question not found');
    }

    // Check if already answered
    if (this.currentSession.answers.has(questionId)) {
      throw new Error('Question already answered');
    }

    const isCorrect = answer === question.correctAnswer;
    const userAnswer: UserAnswer = {
      questionId,
      selectedAnswer: answer,
      isCorrect,
      timeSpent: 0,
      timestamp: new Date(),
    };

    this.currentSession.answers.set(questionId, userAnswer);

    if (isCorrect) {
      this.currentSession.score++;
    }

    return {
      isCorrect,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      referenceLinks: question.referenceLinks,
    };
  }

  navigateToQuestion(index: number): void {
    if (!this.currentSession) return;

    if (index >= 0 && index < this.currentSession.questions.length) {
      this.currentSession.currentQuestionIndex = index;
    }
  }

  nextQuestion(): void {
    if (!this.currentSession) return;

    if (this.currentSession.currentQuestionIndex < this.currentSession.questions.length - 1) {
      this.currentSession.currentQuestionIndex++;
    }
  }

  previousQuestion(): void {
    if (!this.currentSession) return;

    if (this.currentSession.currentQuestionIndex > 0) {
      this.currentSession.currentQuestionIndex--;
    }
  }

  getCurrentQuestion(): Question | null {
    if (!this.currentSession) return null;
    return this.currentSession.questions[this.currentSession.currentQuestionIndex] || null;
  }

  getCurrentSession(): Session | null {
    return this.currentSession;
  }

  endQuiz(): QuizSummary {
    if (!this.currentSession) {
      throw new Error('No active session');
    }

    this.stopTimer();

    const totalQuestions = this.currentSession.questions.length;
    const correctAnswers = this.currentSession.score;
    const incorrectAnswers = this.currentSession.answers.size - correctAnswers;
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

    this.currentSession.endTime = new Date();

    const summary: QuizSummary = {
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      accuracy,
      timeSpent: this.currentSession.elapsedTime,
      mode: this.currentSession.mode,
    };

    return summary;
  }

  pauseQuiz(): void {
    if (this.currentSession && !this.currentSession.isPaused) {
      this.currentSession.isPaused = true;
      this.stopTimer();
    }
  }

  resumeQuiz(): void {
    if (this.currentSession && this.currentSession.isPaused) {
      this.currentSession.isPaused = false;
      this.startTimer();
    }
  }

  private startTimer(): void {
    this.timerInterval = window.setInterval(() => {
      if (this.currentSession && !this.currentSession.isPaused) {
        this.currentSession.elapsedTime++;
      }
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  isQuestionAnswered(questionId: string): boolean {
    return this.currentSession?.answers.has(questionId) || false;
  }

  getAnswer(questionId: string): UserAnswer | undefined {
    return this.currentSession?.answers.get(questionId);
  }
}

export const quizEngine = new QuizEngine();
