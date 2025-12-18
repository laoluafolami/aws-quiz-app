import { Category, Question } from '../types';
import { storageManager } from './StorageManager';
import { questionRepository } from './QuestionRepository';

export class CategoryManager {
  private readonly STORE_NAME = 'categories';

  async createCategory(name: string, description?: string): Promise<Category> {
    const categories = await this.getCategories();
    
    // Check for duplicate names
    if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('Category with this name already exists');
    }

    const category: Category = {
      id: `cat-${Date.now()}`,
      name,
      description,
      questionIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await storageManager.set(this.STORE_NAME, category.id, category);
    return category;
  }

  async deleteCategory(categoryId: string): Promise<void> {
    // Remove category from all questions
    const questions = await questionRepository.getQuestionsByCategory(categoryId);
    for (const question of questions) {
      const updatedCategoryIds = question.categoryIds.filter(id => id !== categoryId);
      await questionRepository.updateQuestion(question.id, { categoryIds: updatedCategoryIds });
    }

    await storageManager.remove(this.STORE_NAME, categoryId);
  }

  async assignQuestionToCategory(questionId: string, categoryId: string): Promise<void> {
    const category = await this.getCategoryById(categoryId);
    const question = await questionRepository.getQuestionById(questionId);

    if (!category || !question) {
      throw new Error('Category or question not found');
    }

    // Add to category's question list
    if (!category.questionIds.includes(questionId)) {
      category.questionIds.push(questionId);
      category.updatedAt = new Date();
      await storageManager.set(this.STORE_NAME, categoryId, category);
    }

    // Add to question's category list
    if (!question.categoryIds.includes(categoryId)) {
      question.categoryIds.push(categoryId);
      await questionRepository.updateQuestion(questionId, { categoryIds: question.categoryIds });
    }
  }

  async removeQuestionFromCategory(questionId: string, categoryId: string): Promise<void> {
    const category = await this.getCategoryById(categoryId);
    const question = await questionRepository.getQuestionById(questionId);

    if (!category || !question) {
      throw new Error('Category or question not found');
    }

    // Remove from category's question list
    category.questionIds = category.questionIds.filter(id => id !== questionId);
    category.updatedAt = new Date();
    await storageManager.set(this.STORE_NAME, categoryId, category);

    // Remove from question's category list
    question.categoryIds = question.categoryIds.filter(id => id !== categoryId);
    await questionRepository.updateQuestion(questionId, { categoryIds: question.categoryIds });
  }

  async getCategories(): Promise<Category[]> {
    return storageManager.getAll<Category>(this.STORE_NAME);
  }

  async getCategoryById(categoryId: string): Promise<Category | null> {
    return storageManager.get<Category>(this.STORE_NAME, categoryId);
  }

  async getQuestionCategories(questionId: string): Promise<Category[]> {
    const question = await questionRepository.getQuestionById(questionId);
    if (!question) return [];

    const categories = await this.getCategories();
    return categories.filter(c => question.categoryIds.includes(c.id));
  }
}

export const categoryManager = new CategoryManager();
