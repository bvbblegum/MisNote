import { getDatabase } from './index';

export interface Subject {
  id: string;
  name: string;
  color: string;
  sort_order: number;
}

export function getAllSubjects(): Subject[] {
  const db = getDatabase();
  return db.getAllSync<Subject>(
    'SELECT * FROM subjects ORDER BY sort_order ASC'
  );
}

export function getSubjectById(id: string): Subject | null {
  const db = getDatabase();
  return db.getFirstSync<Subject>('SELECT * FROM subjects WHERE id = ?', id);
}
