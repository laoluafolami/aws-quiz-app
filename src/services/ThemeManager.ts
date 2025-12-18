import { Theme } from '../types';
import { storageManager } from './StorageManager';

export class ThemeManager {
  private readonly THEME_KEY = 'theme-preference';
  private currentTheme: Theme = 'light';

  constructor() {
    this.initialize();
  }

  private initialize(): void {
    const savedTheme = storageManager.getPreference<Theme>(this.THEME_KEY);
    if (savedTheme) {
      this.currentTheme = savedTheme;
    } else {
      this.currentTheme = this.detectSystemTheme();
    }
    this.applyTheme(this.currentTheme);
  }

  setTheme(theme: Theme): void {
    this.currentTheme = theme;
    this.applyTheme(theme);
    storageManager.setPreference(this.THEME_KEY, theme);
  }

  getTheme(): Theme {
    return this.currentTheme;
  }

  toggleTheme(): void {
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  detectSystemTheme(): Theme {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  private applyTheme(theme: Theme): void {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
}

export const themeManager = new ThemeManager();
