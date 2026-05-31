import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

let db: SQLiteDatabase | null = null;

export function getDatabase(): SQLiteDatabase {
  if (!db) {
    db = openDatabaseSync('mistakes.db');
    initDatabase(db);
  }
  return db;
}

function initDatabase(db: SQLiteDatabase): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS problems (
      id TEXT PRIMARY KEY,
      subject_id TEXT NOT NULL REFERENCES subjects(id),
      problem_photo TEXT NOT NULL,
      problem_text TEXT,
      solution_photo TEXT,
      source TEXT,
      error_reason TEXT,
      difficulty INTEGER DEFAULT 3,
      chapter TEXT,
      review_status TEXT DEFAULT 'pending',
      notes TEXT,
      review_count INTEGER DEFAULT 0,
      next_review_date TEXT,
      last_review_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Migrations for existing databases — use PRAGMA to check columns
  const columns = db.getAllSync<{ name: string }>(
    "PRAGMA table_info(problems)"
  );
  const colNames = new Set(columns.map((c) => c.name));

  const needed = [
    'problem_text TEXT',
    'review_count INTEGER DEFAULT 0',
    'next_review_date TEXT',
    'last_review_date TEXT',
  ];

  for (const colDef of needed) {
    const colName = colDef.split(' ')[0];
    if (!colNames.has(colName)) {
      db.execSync(`ALTER TABLE problems ADD COLUMN ${colDef}`);
    }
  }

  const count = db.getFirstSync<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM subjects'
  );
  if (count?.cnt === 0) {
    db.execSync(`
      INSERT INTO subjects (id, name, color, sort_order) VALUES
        ('english', '英语', '#4A90D9', 0),
        ('math', '数学', '#E85D75', 1),
        ('politics', '政治', '#F39C12', 2),
        ('major', '专业课', '#52B788', 3);
    `);
  }
}

export function closeDatabase(): void {
  if (db) {
    db.closeSync();
    db = null;
  }
}
