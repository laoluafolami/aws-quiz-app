import { Question } from '../types';
import { storageManager } from './StorageManager';
import { questionRepository } from './QuestionRepository';

export class BookmarkManager {
  private readonly STORE_NAME = 'bookmarks';

  async addBookmark(questionId: string): Promise<void> {
    await storageManager.set(this.STORE_NAME, questionId, {
      questionId,
      timestamp: new Date(),
    });
  }

  async removeBookmark(questionId: string): Promise<void> {
    await storageManager.remove(this.STORE_NAME, questionId);
  }

  async toggleBookmark(questionId: string): Promise<boolean> {
    const isBookmarked = await this.isBookmarked(questionId);
    if (isBookmarked) {
      await this.removeBookmark(questionId);
      return false;
    } else {
      await this.addBookmark(questionId);
      return true;
    }
  }

  async isBookmarked(questionId: string): Promise<boolean> {
    const bookmark = await storageManager.get(this.STORE_NAME, questionId);
    return bookmark !== null;
  }

  async getBookmarkedQuestions(): Promise<Question[]> {
    const bookmarks = await storageManager.getAll<{ questionId: string }>(this.STORE_NAME);
    const questionIds = bookmarks.map(b => b.questionId);

    const questions: Question[] = [];
    for (const id of questionIds) {
      const question = await questionRepository.getQuestionById(id);
      if (question) {
        questions.push(question);
      }
    }

    return questions;
  }

  async getBookmarkedQuestionIds(): Promise<string[]> {
    const bookmarks = await storageManager.getAll<{ questionId: string }>(this.STORE_NAME);
    return bookmarks.map(b => b.questionId);
  }
}

export const bookmarkManager = new BookmarkManager();
