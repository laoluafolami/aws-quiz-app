import { Session } from '../types';
import { storageManager } from './StorageManager';

export class SessionManager {
  private readonly STORE_NAME = 'sessions';
  private readonly ACTIVE_SESSION_KEY = 'active-session';

  async saveSession(session: Session): Promise<void> {
    // Convert Map to array for storage
    const sessionData = {
      ...session,
      answers: Array.from(session.answers.entries()),
    };
    await storageManager.set(this.STORE_NAME, this.ACTIVE_SESSION_KEY, sessionData);
  }

  async loadSession(): Promise<Session | null> {
    const sessionData = await storageManager.get<any>(this.STORE_NAME, this.ACTIVE_SESSION_KEY);
    if (!sessionData) return null;

    // Convert array back to Map
    return {
      ...sessionData,
      answers: new Map(sessionData.answers),
      startTime: new Date(sessionData.startTime),
      endTime: sessionData.endTime ? new Date(sessionData.endTime) : undefined,
    };
  }

  async clearSession(): Promise<void> {
    await storageManager.remove(this.STORE_NAME, this.ACTIVE_SESSION_KEY);
  }

  async hasActiveSession(): Promise<boolean> {
    const session = await this.loadSession();
    return session !== null && !session.endTime;
  }
}

export const sessionManager = new SessionManager();
