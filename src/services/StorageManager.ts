import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Question, Session, Category, UserAnswer } from '../types';

interface QuizDB extends DBSchema {
  questions: {
    key: string;
    value: Question;
    indexes: { 'by-topic': string; 'by-category': string };
  };
  sessions: {
    key: string;
    value: any;
  };
  categories: {
    key: string;
    value: Category;
  };
  bookmarks: {
    key: string;
    value: { questionId: string; timestamp: Date };
  };
  analytics: {
    key: string;
    value: any;
  };
}

class StorageManager {
  private dbPromise: Promise<IDBPDatabase<QuizDB>>;
  private readonly DB_NAME = 'aws-quiz-db';
  private readonly DB_VERSION = 1;

  constructor() {
    this.dbPromise = this.initDB();
  }

  private async initDB(): Promise<IDBPDatabase<QuizDB>> {
    return openDB<QuizDB>(this.DB_NAME, this.DB_VERSION, {
      upgrade(db) {
        // Questions store
        if (!db.objectStoreNames.contains('questions')) {
          const questionStore = db.createObjectStore('questions', { keyPath: 'id' });
          questionStore.createIndex('by-topic', 'topics', { multiEntry: true });
          questionStore.createIndex('by-category', 'categoryIds', { multiEntry: true });
        }

        // Sessions store
        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', { keyPath: 'id' });
        }

        // Categories store
        if (!db.objectStoreNames.contains('categories')) {
          db.createObjectStore('categories', { keyPath: 'id' });
        }

        // Bookmarks store
        if (!db.objectStoreNames.contains('bookmarks')) {
          db.createObjectStore('bookmarks', { keyPath: 'questionId' });
        }

        // Analytics store
        if (!db.objectStoreNames.contains('analytics')) {
          db.createObjectStore('analytics');
        }
      },
    });
  }

  // Generic storage operations
  async set<T>(storeName: string, key: string, value: T): Promise<void> {
    const db = await this.dbPromise;
    // For stores with keyPath, don't pass the key parameter
    if (storeName === 'analytics') {
      // Analytics store doesn't have keyPath, so we need to provide the key
      await db.put(storeName as any, value as any, key as any);
    } else {
      // Other stores have keyPath, so the key is in the value
      await db.put(storeName as any, value as any);
    }
  }

  async get<T>(storeName: string, key: string): Promise<T | null> {
    const db = await this.dbPromise;
    const value = await db.get(storeName as any, key as any);
    return value || null;
  }

  async remove(storeName: string, key: string): Promise<void> {
    const db = await this.dbPromise;
    await db.delete(storeName as any, key as any);
  }

  async clear(storeName: string): Promise<void> {
    const db = await this.dbPromise;
    await db.clear(storeName as any);
  }

  async getAll<T>(storeName: string): Promise<T[]> {
    const db = await this.dbPromise;
    return db.getAll(storeName as any) as Promise<T[]>;
  }

  // LocalStorage operations for preferences
  setPreference(key: string, value: any): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to save preference:', error);
    }
  }

  getPreference<T>(key: string): T | null {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Failed to load preference:', error);
      return null;
    }
  }

  removePreference(key: string): void {
    localStorage.removeItem(key);
  }
}

export const storageManager = new StorageManager();
