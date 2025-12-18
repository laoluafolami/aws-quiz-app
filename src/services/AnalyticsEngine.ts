import { OverallStats, TopicStats, CategoryStats, WeakArea, PerformanceTrend } from '../types';
import { storageManager } from './StorageManager';

interface AnswerRecord {
  questionId: string;
  topic: string[];
  categoryIds: string[];
  isCorrect: boolean;
  timeSpent: number;
  timestamp: Date;
}

export class AnalyticsEngine {
  private readonly STORE_NAME = 'analytics';
  private readonly RECORDS_KEY = 'answer-records';

  async recordAnswer(
    questionId: string,
    topics: string[],
    categoryIds: string[],
    isCorrect: boolean,
    timeSpent: number
  ): Promise<void> {
    const records = await this.getRecords();
    records.push({
      questionId,
      topic: topics,
      categoryIds,
      isCorrect,
      timeSpent,
      timestamp: new Date(),
    });
    await storageManager.set(this.STORE_NAME, this.RECORDS_KEY, records);
  }

  async getOverallStats(): Promise<OverallStats> {
    const records = await this.getRecords();
    const totalAttempted = records.length;
    const totalCorrect = records.filter(r => r.isCorrect).length;
    const accuracy = totalAttempted > 0 ? (totalCorrect / totalAttempted) * 100 : 0;
    const totalTimeSpent = records.reduce((sum, r) => sum + r.timeSpent, 0);

    return {
      totalAttempted,
      totalCorrect,
      accuracy,
      totalTimeSpent,
    };
  }

  async getTopicStats(): Promise<TopicStats[]> {
    const records = await this.getRecords();
    const topicMap = new Map<string, { attempted: number; correct: number }>();

    records.forEach(record => {
      record.topic.forEach(topic => {
        const stats = topicMap.get(topic) || { attempted: 0, correct: 0 };
        stats.attempted++;
        if (record.isCorrect) stats.correct++;
        topicMap.set(topic, stats);
      });
    });

    return Array.from(topicMap.entries()).map(([topic, stats]) => ({
      topic,
      attempted: stats.attempted,
      correct: stats.correct,
      accuracy: (stats.correct / stats.attempted) * 100,
    }));
  }

  async getCategoryStats(): Promise<CategoryStats[]> {
    const records = await this.getRecords();
    const categoryMap = new Map<string, { attempted: number; correct: number }>();

    records.forEach(record => {
      record.categoryIds.forEach(catId => {
        const stats = categoryMap.get(catId) || { attempted: 0, correct: 0 };
        stats.attempted++;
        if (record.isCorrect) stats.correct++;
        categoryMap.set(catId, stats);
      });
    });

    return Array.from(categoryMap.entries()).map(([categoryId, stats]) => ({
      categoryId,
      categoryName: categoryId, // Will be resolved by the UI
      attempted: stats.attempted,
      correct: stats.correct,
      accuracy: (stats.correct / stats.attempted) * 100,
    }));
  }

  async getWeakAreas(): Promise<WeakArea[]> {
    const topicStats = await this.getTopicStats();
    return topicStats
      .filter(t => t.attempted >= 3) // Only topics with at least 3 attempts
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 5)
      .map(t => ({
        topic: t.topic,
        accuracy: t.accuracy,
        questionsAttempted: t.attempted,
      }));
  }

  async getPerformanceTrends(): Promise<PerformanceTrend[]> {
    const records = await this.getRecords();
    const dateMap = new Map<string, { correct: number; total: number }>();

    records.forEach(record => {
      const dateKey = new Date(record.timestamp).toDateString();
      const stats = dateMap.get(dateKey) || { correct: 0, total: 0 };
      stats.total++;
      if (record.isCorrect) stats.correct++;
      dateMap.set(dateKey, stats);
    });

    return Array.from(dateMap.entries())
      .map(([dateStr, stats]) => ({
        date: new Date(dateStr),
        accuracy: (stats.correct / stats.total) * 100,
        questionsAttempted: stats.total,
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  private async getRecords(): Promise<AnswerRecord[]> {
    const records = await storageManager.get<AnswerRecord[]>(this.STORE_NAME, this.RECORDS_KEY);
    return records || [];
  }
}

export const analyticsEngine = new AnalyticsEngine();
