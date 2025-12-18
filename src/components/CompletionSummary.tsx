import React from 'react';
import { useQuiz } from '../contexts/QuizContext';

interface CompletionSummaryProps {
  onRestart: () => void;
  onBackToHome: () => void;
}

const CompletionSummary: React.FC<CompletionSummaryProps> = ({ onRestart, onBackToHome }) => {
  const { session } = useQuiz();

  if (!session) return null;

  const totalQuestions = session.questions.length;
  const correctAnswers = session.score;
  const incorrectAnswers = session.answers.size - correctAnswers;
  const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
  const timeSpent = Math.floor(session.elapsedTime / 60);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">
            Quiz Complete! 🎉
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Great job completing the quiz!
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Score</p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {correctAnswers}/{totalQuestions}
            </p>
          </div>

          <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Accuracy</p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              {accuracy.toFixed(1)}%
            </p>
          </div>

          <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-lg text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Correct</p>
            <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
              {correctAnswers}
            </p>
          </div>

          <div className="bg-orange-50 dark:bg-orange-900/20 p-6 rounded-lg text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Time Spent</p>
            <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
              {timeSpent}m
            </p>
          </div>
        </div>

        {incorrectAnswers > 0 && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
            <p className="text-yellow-800 dark:text-yellow-200">
              You got {incorrectAnswers} question{incorrectAnswers !== 1 ? 's' : ''} wrong. 
              Consider reviewing those topics!
            </p>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={onBackToHome}
            className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Back to Home
          </button>
          <button
            onClick={onRestart}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40"
          >
            Start New Quiz
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompletionSummary;
