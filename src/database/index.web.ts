import type { SQLiteDatabase } from 'expo-sqlite';

// In-memory mock for web platform
let store: Record<string, unknown[]> = { subjects: [], problems: [] };

function ensureDefaults(): void {
  if ((store.subjects as unknown[]).length === 0) {
    store.subjects = [
      { id: 'english', name: '英语', color: '#4A90D9', sort_order: 0 },
      { id: 'math', name: '数学', color: '#E85D75', sort_order: 1 },
      { id: 'politics', name: '政治', color: '#F39C12', sort_order: 2 },
      { id: 'major', name: '专业课', color: '#52B788', sort_order: 3 },
    ];
  }
}

ensureDefaults();

function createFakeDB(): SQLiteDatabase {
  return {
    execSync: () => {},
    runSync: () => ({ lastInsertRowId: 0, changes: 0 }),
    getFirstSync: (_sql: string, ..._params: unknown[]) => {
      ensureDefaults();
      return store.subjects[0] as unknown as Record<string, unknown> | null;
    },
    getAllSync: (_sql: string, ..._params: unknown[]) => {
      ensureDefaults();
      if (_sql.includes('subjects')) return store.subjects as unknown[];
      return store.problems as unknown[];
    },
    closeSync: () => {},
  } as unknown as SQLiteDatabase;
}

const fakeDb = createFakeDB();

export function getDatabase(): SQLiteDatabase {
  return fakeDb;
}

export function closeDatabase(): void {}
