import React, { useState, useEffect } from 'react';
import { Question, QuizMode } from '../types';
import { useQuiz } from '../contexts/QuizContext';
import { bookmarkManager } from '../services/BookmarkManager';
import QuestionDisplay from './QuestionDisplay';
import QuizModeSelector from './QuizModeSelector';
import FilterPanel from './FilterPanel';
import CompletionSummary from './CompletionSummary';

interface QuizInterfaceProps {
  questions: Question[];
}

const QuizInterface: React.FC<QuizInterfaceProps> = ({ questions }) => {
  const { session, startQuiz, startCombinedQuiz, clearSession } = useQuiz();
  const [selectedMode, setSelectedMode] = useState<QuizMode>('practice');
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>(questions);
  const [showSummary, setShowSummary] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = async () => {
    const ids = await bookmarkManager.getBookmarkedQuestionIds();
    setBookmarkedIds(new Set(ids));
  };

  const handleStartQuiz = () => {
    if (filteredQuestions.length === 0) {
      alert('No questions available. Please adjust your filters.');
      return;
    }
    
    let quizQuestions = filteredQuestions;
    
    if (selectedMode === 'exam') {
      const allQuestions = [...questions];
      const shuffled = allQuestions.sort(() => Math.random() - 0.5);
      quizQuestions = shuffled.slice(0, Math.min(60, shuffled.length));
      
      if (quizQuestions.length < 60) {
        alert(`Note: Only ${quizQuestions.length} questions available. Real AWS exam has 60 questions.`);
      }
    }
    
    startQuiz(selectedMode, quizQuestions);
    setShowSummary(false);
  };

  const handleStartCombinedQuiz = () => {
    startCombinedQuiz(questions);
    setShowSummary(false);
  };

  const handleQuizComplete = () => {
    setShowSummary(true);
  };

  const handleBackToHome = async () => {
    await clearSession();
    setShowSummary(false);
  };

  if (showSummary) {
    return <CompletionSummary onRestart={handleStartQuiz} onBackToHome={handleBackToHome} />;
  }

  if (!session) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-7xl mx-auto mb-12 text-center animate-slide-in">
          <h1 className="text-6xl font-black mb-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
            AWS Quiz Master
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Ace your AWS Cloud Practitioner certification with {questions.length} expertly crafted questions
          </p>
        </div>
        
        <div className="max-w-7xl mx-auto">
          <div className="lg:hidden mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="w-full btn-secondary flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className={`lg:block ${showFilters ? 'block' : 'hidden'}`}>
              <FilterPanel
                questions={questions}
                onFilterChange={setFilteredQuestions}
                bookmarkedIds={bookmarkedIds}
              />
            </div>
            
            <div className="lg:col-span-3">
              <QuizModeSelector
                selectedMode={selectedMode}
                onModeChange={setSelectedMode}
                onStartQuiz={handleStartQuiz}
                onStartCombinedQuiz={handleStartCombinedQuiz}
                questionCount={filteredQuestions.length}
                totalQuestions={questions.length}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!session.questions || session.questions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 text-lg">Error: No questions in session</p>
          <button
            onClick={handleBackToHome}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = session.questions[session.currentQuestionIndex];

  if (!currentQuestion) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 text-lg">Error: Current question not found</p>
          <button
            onClick={handleBackToHome}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <QuestionDisplay
        question={currentQuestion}
        onComplete={handleQuizComplete}
        bookmarkedIds={bookmarkedIds}
        onBookmarkChange={loadBookmarks}
      />
    </div>
  );
};

export default QuizInterface;
