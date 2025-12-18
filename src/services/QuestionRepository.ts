import { Question } from '../types';
import { storageManager } from './StorageManager';

export class QuestionRepository {
  private readonly STORE_NAME = 'questions';

  async saveQuestions(questions: Question[]): Promise<void> {
    for (const question of questions) {
      await storageManager.set(this.STORE_NAME, question.id, question);
    }
  }

  async getQuestionById(id: string): Promise<Question | null> {
    return storageManager.get<Question>(this.STORE_NAME, id);
  }

  async getAllQuestions(): Promise<Question[]> {
    return storageManager.getAll<Question>(this.STORE_NAME);
  }

  async getQuestionsByTopic(topic: string): Promise<Question[]> {
    const allQuestions = await this.getAllQuestions();
    return allQuestions.filter(q => q.topics.includes(topic));
  }

  async getQuestionsByCategory(categoryId: string): Promise<Question[]> {
    const allQuestions = await this.getAllQuestions();
    return allQuestions.filter(q => q.categoryIds.includes(categoryId));
  }

  async searchQuestions(searchTerm: string): Promise<Question[]> {
    const allQuestions = await this.getAllQuestions();
    const lowerSearchTerm = searchTerm.toLowerCase();

    return allQuestions.filter(q => {
      const questionText = q.questionText.toLowerCase();
      const optionsText = q.options.map(o => o.text.toLowerCase()).join(' ');
      const explanation = q.explanation.toLowerCase();

      return (
        questionText.includes(lowerSearchTerm) ||
        optionsText.includes(lowerSearchTerm) ||
        explanation.includes(lowerSearchTerm)
      );
    });
  }

  async updateQuestion(id: string, updates: Partial<Question>): Promise<void> {
    const question = await this.getQuestionById(id);
    if (question) {
      const updated = { ...question, ...updates };
      await storageManager.set(this.STORE_NAME, id, updated);
    }
  }

  async clearAll(): Promise<void> {
    await storageManager.clear(this.STORE_NAME);
  }
}

export const questionRepository = new QuestionRepository();
