import React, { useState, useEffect } from 'react';
import { Question } from '../types';

interface FilterPanelProps {
  questions: Question[];
  onFilterChange: (filtered: Question[]) => void;
  bookmarkedIds: Set<string>;
}

const FilterPanel: React.FC<FilterPanelProps> = ({
  questions,
  onFilterChange,
  bookmarkedIds,
}) => {
  const [selectedTopics, setSelectedTopics] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  const allTopics = Array.from(
    new Set(questions.flatMap(q => q.topics))
  ).sort();

  useEffect(() => {
    applyFilters();
  }, [selectedTopics, searchTerm, showBookmarksOnly, questions]);

  const applyFilters = () => {
    let filtered = [...questions];

    if (selectedTopics.size > 0) {
      filtered = filtered.filter(q =>
        q.topics.some(t => selectedTopics.has(t))
      );
    }

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(q =>
        q.questionText.toLowerCase().includes(lower) ||
        q.options.some(o => o.text.toLowerCase().includes(lower)) ||
        q.explanation.toLowerCase().includes(lower)
      );
    }

    if (showBookmarksOnly) {
      filtered = filtered.filter(q => bookmarkedIds.has(q.id));
    }

    onFilterChange(filtered);
  };

  const toggleTopic = (topic: string) => {
    const newTopics = new Set(selectedTopics);
    if (newTopics.has(topic)) {
      newTopics.delete(topic);
    } else {
      newTopics.add(topic);
    }
    setSelectedTopics(newTopics);
  };

  const clearFilters = () => {
    setSelectedTopics(new Set());
    setSearchTerm('');
    setShowBookmarksOnly(false);
  };

  return (
    <div className="card p-6 sticky top-4 animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Filters
        </h2>
        {(selectedTopics.size > 0 || searchTerm || showBookmarksOnly) && (
          <button
            onClick={clearFilters}
            className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
          >
            Clear
          </button>
        )}
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search questions..."
            className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Bookmarks */}
      <div className="mb-6">
        <label className="flex items-center gap-3 p-4 bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 rounded-xl cursor-pointer hover:from-yellow-100 hover:to-amber-100 dark:hover:from-yellow-900/30 dark:hover:to-amber-900/30 transition-all border border-yellow-200 dark:border-yellow-800">
          <input
            type="checkbox"
            checked={showBookmarksOnly}
            onChange={(e) => setShowBookmarksOnly(e.target.checked)}
            className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex-1">
            <div className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              Bookmarked
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">{bookmarkedIds.size} questions</div>
          </div>
        </label>
      </div>

      {/* Topics */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 dark:text-white">AWS Topics</h3>
          {selectedTopics.size > 0 && (
            <span className="text-sm px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">
              {selectedTopics.size}
            </span>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto custom-scrollbar space-y-1">
          {allTopics.map((topic) => (
            <label
              key={topic}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors group"
            >
              <input
                type="checkbox"
                checked={selectedTopics.has(topic)}
                onChange={() => toggleTopic(topic)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                {topic}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;
