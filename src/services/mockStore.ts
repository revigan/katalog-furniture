import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '@/data/mockData';
import type { AdminUser, Category, Product, WebsiteSettings } from '@/types';

const STORAGE_KEY = 'katalog_furniture_mock_db_v1';
const AUTH_KEY = 'katalog_furniture_mock_auth_v1';

interface MockDatabase {
  categories: Category[];
  products: Product[];
  settings: WebsiteSettings;
}

function readDb(): MockDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MockDatabase>;
      if (parsed.categories && parsed.products && parsed.settings) {
        return {
          categories: parsed.categories,
          products: parsed.products,
          settings: parsed.settings,
        };
      }
    }
  } catch {
    // Fallback to initial data if storage is unavailable or corrupted
  }

  const initial: MockDatabase = {
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
    settings: INITIAL_SETTINGS,
  };
  writeDb(initial);
  return initial;
}

function writeDb(db: MockDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota errors in mock mode
  }
}

export function getMockDb(): MockDatabase {
  return readDb();
}

export function saveMockDb(updater: (current: MockDatabase) => MockDatabase): MockDatabase {
  const next = updater(readDb());
  writeDb(next);
  return next;
}

export function getMockAuthUser(): AdminUser | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch {
    return null;
  }
}

export function setMockAuthUser(user: AdminUser | null): void {
  try {
    if (user) {
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_KEY);
    }
  } catch {
    // Ignore storage error
  }
}
