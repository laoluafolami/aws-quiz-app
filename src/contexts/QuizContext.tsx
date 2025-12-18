import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Question, Session, QuizMode, AnswerResult, QuizSummary } from '../types';
import { quizEngine } from '../services/QuizEngine';
import { sessionManager } from '../services/SessionManager';
import { analyticsEngine } from '../services/AnalyticsEngine';

interface QuizContextType {
  session: Session | null;
  startQuiz: (mode: QuizMode, questions: Question[]) => void;
  startCombinedQuiz: (allQuestions: Question[]) => void;
  submitAnswer: (questionId: string, answer: string) => AnswerResult;
  nextQuestion: () => void;
  previousQuestion: () => void;
  navigateToQuestion: (index: number) => void;
  endQuiz: () => QuizSummary;
  pauseQuiz: () => void;
  resumeQuiz: () => void;
  loadSession: () => Promise<void>;
  clearSession: () => Promise<void>;
  isQuestionAnswered: (questionId: string) => boolean;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export const QuizProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);

  const startQuiz = (mode: QuizMode, questions: Question[]) => {
    const newSession = quizEngine.startQuiz(mode, questions);
    setSession(newSession);
  };

  const startCombinedQuiz = (allQuestions: Question[]) => {
    const newSession = quizEngine.startCombinedQuiz(allQuestions);
    setSession(newSession);
  };

  const submitAnswer = (questionId: string, answer: string): AnswerResult => {
    const result = quizEngine.submitAnswer(questionId, answer);
    const updatedSession = quizEngine.getCurrentSession();
    if (updatedSession) {
      setSession({ ...updatedSession });
      
      const question = updatedSession.questions.find(q => q.id === questionId);
      if (question) {
        analyticsEngine.recordAnswer(
          questionId,
          question.topics,
          question.categoryIds,
          result.isCorrect,
          0
        );
      }
    }
    return result;
  };

  const nextQuestion = () => {
    quizEngine.nextQuestion();
    const updatedSession = quizEngine.getCurrentSession();
    if (updatedSession) setSession({ ...updatedSession });
  };

  const previousQuestion = () => {
    quizEngine.previousQuestion();
    const updatedSession = quizEngine.getCurrentSession();
    if (updatedSession) setSession({ ...updatedSession });
  };

  const navigateToQuestion = (index: number) => {
    quizEngine.navigateToQuestion(index);
    const updatedSession = quizEngine.getCurrentSession();
    if (updatedSession) setSession({ ...updatedSession });
  };

  const endQuiz = (): QuizSummary => {
    const summary = quizEngine.endQuiz();
    const updatedSession = quizEngine.getCurrentSession();
    if (updatedSession) setSession({ ...updatedSession });
    return summary;
  };

  const pauseQuiz = () => {
    quizEngine.pauseQuiz();
    const updatedSession = quizEngine.getCurrentSession();
    if (updatedSession) setSession({ ...updatedSession });
  };

  const resumeQuiz = () => {
    quizEngine.resumeQuiz();
    const updatedSession = quizEngine.getCurrentSession();
    if (updatedSession) setSession({ ...updatedSession });
  };

  const loadSession = async () => {
    const savedSession = await sessionManager.loadSession();
    if (savedSession) {
      setSession(savedSession);
    }
  };

  const clearSession = async () => {
    await sessionManager.clearSession();
    setSession(null);
  };

  const isQuestionAnswered = (questionId: string): boolean => {
    return quizEngine.isQuestionAnswered(questionId);
  };

  return (
    <QuizContext.Provider
      value={{
        session,
        startQuiz,
        startCombinedQuiz,
        submitAnswer,
        nextQuestion,
        previousQuestion,
        navigateToQuestion,
        endQuiz,
        pauseQuiz,
        resumeQuiz,
        loadSession,
        clearSession,
        isQuestionAnswered,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
};

export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within QuizProvider');
  }
  return context;
};
