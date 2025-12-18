import React, { useState, useEffect } from 'react';
import { Question, AnswerResult } from '../types';
import { useQuiz } from '../contexts/QuizContext';
import { bookmarkManager } from '../services/BookmarkManager';

interface QuestionDisplayProps {
  question: Question;
  onComplete: () => void;
  bookmarkedIds: Set<string>;
  onBookmarkChange: () => void;
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = ({
  question,
  onComplete,
  bookmarkedIds,
  onBookmarkChange,
}) => {
  const {
    session,
    submitAnswer,
    nextQuestion,
    previousQuestion,
    navigateToQuestion,
    endQuiz,
    isQuestionAnswered,
  } = useQuiz();

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AnswerResult | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    setSelectedAnswer(null);
    setFeedback(null);
    setShowFeedback(false);
    
    if (session && isQuestionAnswered(question.id)) {
      const answer = session.answers.get(question.id);
      if (answer) {
        setSelectedAnswer(answer.selectedAnswer);
        // Only show feedback in practice mode, not in exam mode
        if (session.mode === 'practice' || session.mode === 'review') {
          setShowFeedback(true);
          // Reconstruct feedback for review mode
          const result = {
            isCorrect: answer.isCorrect,
            correctAnswer: question.correctAnswer,
            explanation: question.explanation,
            referenceLinks: question.referenceLinks,
          };
          setFeedback(result);
        }
      }
    }
  }, [question.id]);

  const handleAnswerSelect = (answerId: string) => {
    if (isQuestionAnswered(question.id)) return;
    setSelectedAnswer(answerId);
  };

  const handleSubmit = () => {
    if (!selectedAnswer || isQuestionAnswered(question.id)) return;

    const result = submitAnswer(question.id, selectedAnswer);
    setFeedback(result);
    
    // Only show feedback immediately in practice mode
    if (session?.mode === 'practice') {
      setShowFeedback(true);
    } else if (session?.mode === 'exam') {
      // In exam mode, don't show feedback until the end
      setShowFeedback(false);
    }
  };

  const handleNext = () => {
    if (session && session.currentQuestionIndex === session.questions.length - 1) {
      endQuiz();
      onComplete();
    } else {
      nextQuestion();
    }
  };

  const handleBookmark = async () => {
    await bookmarkManager.toggleBookmark(question.id);
    onBookmarkChange();
  };

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400">Error: No active session</p>
        </div>
      </div>
    );
  }

  const progress = ((session.currentQuestionIndex + 1) / session.questions.length) * 100;
  const score = session.answers.size > 0
    ? (session.score / session.answers.size) * 100
    : 0;

  // Calculate remaining time for exam mode (180 minutes = 10800 seconds)
  const examDuration = 180 * 60; // 180 minutes in seconds
  const remainingTime = session.mode === 'exam' ? Math.max(0, examDuration - session.elapsedTime) : 0;

  // Auto-submit exam when time runs out
  useEffect(() => {
    if (session?.mode === 'exam' && remainingTime === 0 && session.elapsedTime > 0) {
      alert('Time is up! Your exam will be submitted automatically.');
      endQuiz();
      onComplete();
    }
  }, [remainingTime, session?.mode, session?.elapsedTime, endQuiz, onComplete]);
  const hours = Math.floor(remainingTime / 3600);
  const minutes = Math.floor((remainingTime % 3600) / 60);
  const seconds = remainingTime % 60;

  return (
    <div className="max-w-5xl mx-auto px-4 animate-slide-in">
      {/* Progress Header */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Question {session.currentQuestionIndex + 1} of {session.questions.length}
            </div>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-700"></div>
            {/* Mode Indicator */}
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
              session.mode === 'practice' ? 'bg-blue-100 dark:bg-blue-900' :
              session.mode === 'exam' ? 'bg-purple-100 dark:bg-purple-900' :
              'bg-green-100 dark:bg-green-900'
            }`}>
              <span className={`text-sm font-semibold ${
                session.mode === 'practice' ? 'text-blue-700 dark:text-blue-300' :
                session.mode === 'exam' ? 'text-purple-700 dark:text-purple-300' :
                'text-green-700 dark:text-green-300'
              }`}>
                {session.mode === 'practice' ? '📚 Practice' : session.mode === 'exam' ? '📝 Exam' : '🔍 Review'}
              </span>
            </div>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-700"></div>
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900 rounded-full">
              <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                {session.mode === 'exam' ? `${session.answers.size}/${session.questions.length} answered` : `${session.score}/${session.answers.size} (${score.toFixed(0)}%)`}
              </span>
            </div>
            
            {/* Exam Timer */}
            {session.mode === 'exam' && (
              <>
                <div className="h-6 w-px bg-gray-300 dark:bg-gray-700"></div>
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
                  remainingTime < 600 ? 'bg-red-100 dark:bg-red-900' : 'bg-orange-100 dark:bg-orange-900'
                }`}>
                  <svg className={`w-4 h-4 ${remainingTime < 600 ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className={`text-sm font-semibold ${remainingTime < 600 ? 'text-red-700 dark:text-red-300' : 'text-orange-700 dark:text-orange-300'}`}>
                    {hours}:{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
                  </span>
                </div>
              </>
            )}
          </div>
          <button
            onClick={handleBookmark}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            title={bookmarkedIds.has(question.id) ? "Remove bookmark" : "Add bookmark"}
          >
            {bookmarkedIds.has(question.id) ? (
              <svg className="w-6 h-6 text-yellow-500 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" fill="none" viewBox="0 0 20 20" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            )}
          </button>
        </div>
        
        {/* Progress Bar */}
        <div className="relative h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="card p-8 mb-6">
        {/* Topics */}
        <div className="flex flex-wrap gap-2 mb-6">
          {question.topics.map((topic, idx) => (
            <span
              key={idx}
              className="px-3 py-1 text-xs font-semibold bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-700 dark:text-blue-300 rounded-full border border-blue-200 dark:border-blue-800"
            >
              {topic}
            </span>
          ))}
        </div>

        {/* Question Text */}
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-8 leading-relaxed">
          {question.questionText}
        </h2>

        {/* Options */}
        <div className="space-y-3 mb-8">
          {question.options.map((option) => {
            const isSelected = selectedAnswer === option.id;
            const isAnswered = isQuestionAnswered(question.id);
            const isCorrect = option.id === question.correctAnswer;
            
            let className = 'relative p-5 rounded-xl cursor-pointer transition-all duration-200 border-2 ';
            
            if (isAnswered && showFeedback) {
              if (isCorrect) {
                className += 'border-emerald-500 bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950/50 dark:to-green-950/50';
              } else if (isSelected) {
                className += 'border-red-500 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-950/50 dark:to-rose-950/50';
              } else {
                className += 'border-gray-200 dark:border-gray-800 opacity-50';
              }
            } else if (isSelected) {
              className += 'border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 shadow-lg';
            } else {
              className += 'border-gray-200 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-gray-50 dark:hover:bg-gray-800/50';
            }

            return (
              <div
                key={option.id}
                className={className}
                onClick={() => handleAnswerSelect(option.id)}
              >
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                    isAnswered && showFeedback && isCorrect
                      ? 'bg-emerald-500 text-white'
                      : isAnswered && showFeedback && isSelected
                      ? 'bg-red-500 text-white'
                      : isSelected
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                  }`}>
                    {option.id}
                  </div>
                  <span className="flex-1 text-gray-900 dark:text-gray-100 leading-relaxed">
                    {option.text}
                  </span>
                  {isAnswered && showFeedback && isCorrect && (
                    <svg className="flex-shrink-0 w-6 h-6 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                  {isAnswered && showFeedback && isSelected && !isCorrect && (
                    <svg className="flex-shrink-0 w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Feedback */}
        {showFeedback && feedback && (
          <div className={`p-6 rounded-xl mb-8 border-2 ${
            feedback.isCorrect
              ? 'bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950/50 dark:to-green-950/50 border-emerald-500'
              : 'bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-950/50 dark:to-rose-950/50 border-red-500'
          }`}>
            <div className="flex items-start gap-4 mb-4">
              <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                feedback.isCorrect ? 'bg-emerald-500' : 'bg-red-500'
              }`}>
                {feedback.isCorrect ? (
                  <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  {feedback.isCorrect ? 'Correct!' : 'Incorrect'}
                </h3>
                {!feedback.isCorrect && (
                  <p className="text-gray-800 dark:text-gray-100 font-medium">
                    The correct answer is: <span className="font-bold text-emerald-600 dark:text-emerald-400">{feedback.correctAnswer}</span>
                  </p>
                )}
              </div>
            </div>
            
            {feedback.explanation && (
              <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Explanation:</p>
                <p className="text-gray-700 dark:text-gray-200 leading-relaxed">{feedback.explanation}</p>
              </div>
            )}
            
            {feedback.referenceLinks.length > 0 && (
              <div className="mt-4">
                <p className="font-semibold text-gray-900 dark:text-gray-100 mb-2">References:</p>
                <div className="space-y-2">
                  {feedback.referenceLinks.map((link, idx) => (
                    <a
                      key={idx}
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-800">
          <div className="flex gap-3">
            <button
              onClick={previousQuestion}
              disabled={session.currentQuestionIndex === 0}
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </button>
            
            <button
              onClick={() => {
                if (confirm('Are you sure you want to exit the quiz? Your progress will be saved.')) {
                  endQuiz();
                  onComplete();
                }
              }}
              className="px-6 py-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 font-semibold rounded-xl transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Exit Quiz
            </button>
          </div>

          <div className="flex gap-3">
            {!isQuestionAnswered(question.id) && (
              <button
                onClick={handleSubmit}
                disabled={!selectedAnswer}
                className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none hover:-translate-y-0.5"
              >
                Submit Answer
              </button>
            )}
            <button
              onClick={handleNext}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 flex items-center gap-2 hover:-translate-y-0.5"
            >
              {session.currentQuestionIndex === session.questions.length - 1 ? 'Finish Quiz' : 'Next'}
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionDisplay;
