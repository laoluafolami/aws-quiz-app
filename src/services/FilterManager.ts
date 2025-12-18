import { Question, ActiveFilters } from '../types';
import { questionRepository } from './QuestionRepository';

export class FilterManager {
  private activeFilters: ActiveFilters = {
    topics: [],
    categories: [],
    searchTerm: '',
    bookmarksOnly: false,
  };

  private allQuestions: Question[] = [];
  private bookmarkedQuestionIds: Set<string> = new Set();

  async initialize(questions: Question[], bookmarkedIds: string[]): Promise<void> {
    this.allQuestions = questions;
    this.bookmarkedQuestionIds = new Set(bookmarkedIds);
  }

  applyTopicFilter(topics: string[]): void {
    this.activeFilters.topics = topics;
  }

  applyCategoryFilter(categoryIds: string[]): void {
    this.activeFilters.categories = categoryIds;
  }

  applySearchFilter(searchTerm: string): void {
    this.activeFilters.searchTerm = searchTerm;
  }

  applyBookmarkFilter(bookmarksOnly: boolean): void {
    this.activeFilters.bookmarksOnly = bookmarksOnly;
  }

  clearFilters(): void {
    this.activeFilters = {
      topics: [],
      categories: [],
      searchTerm: '',
      bookmarksOnly: false,
    };
  }

  getFilteredQuestions(): Question[] {
    let filtered = [...this.allQuestions];

    // Apply topic filter (OR logic)
    if (this.activeFilters.topics.length > 0) {
      filtered = filtered.filter(q =>
        this.activeFilters.topics.some(topic => q.topics.includes(topic))
      );
    }

    // Apply category filter (AND logic - must be in all selected categories)
    if (this.activeFilters.categories.length > 0) {
      filtered = filtered.filter(q =>
        this.activeFilters.categories.every(catId => q.categoryIds.includes(catId))
      );
    }

    // Apply search filter (AND logic)
    if (this.activeFilters.searchTerm) {
      const searchLower = this.activeFilters.searchTerm.toLowerCase();
      filtered = filtered.filter(q => {
        const questionText = q.questionText.toLowerCase();
        const optionsText = q.options.map(o => o.text.toLowerCase()).join(' ');
        const explanation = q.explanation.toLowerCase();

        return (
          questionText.includes(searchLower) ||
          optionsText.includes(searchLower) ||
          explanation.includes(searchLower)
        );
      });
    }

    // Apply bookmark filter
    if (this.activeFilters.bookmarksOnly) {
      filtered = filtered.filter(q => this.bookmarkedQuestionIds.has(q.id));
    }

    return filtered;
  }

  getActiveFilters(): ActiveFilters {
    return { ...this.activeFilters };
  }

  updateQuestions(questions: Question[]): void {
    this.allQuestions = questions;
  }

  updateBookmarks(bookmarkedIds: string[]): void {
    this.bookmarkedQuestionIds = new Set(bookmarkedIds);
  }
}

export const filterManager = new FilterManager();
