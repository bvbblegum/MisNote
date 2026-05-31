import { getDatabase } from './index';
import type { SQLiteBindValue } from 'expo-sqlite';

export interface Problem {
  id: string;
  subject_id: string;
  problem_photo: string;
  problem_text: string | null;
  solution_photo: string | null;
  source: string | null;
  error_reason: string | null;
  difficulty: number;
  chapter: string | null;
  review_status: 'pending' | 'reviewed' | 'mastered';
  notes: string | null;
  review_count: number;
  next_review_date: string | null;
  last_review_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateProblemInput {
  id: string;
  subject_id: string;
  problem_photo: string;
  problem_text?: string | null;
  solution_photo?: string | null;
  source?: string | null;
  error_reason?: string | null;
  difficulty?: number;
  chapter?: string | null;
  review_status?: 'pending' | 'reviewed' | 'mastered';
  notes?: string | null;
}

export interface ProblemFilter {
  subject_id?: string;
  review_status?: 'pending' | 'reviewed' | 'mastered';
  search?: string;
  dueOnly?: boolean;
}

export function createProblem(input: CreateProblemInput): Problem {
  const db = getDatabase();
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  db.runSync(
    `INSERT INTO problems
      (id, subject_id, problem_photo, problem_text, solution_photo, source, error_reason,
       difficulty, chapter, review_status, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    input.id,
    input.subject_id,
    input.problem_photo,
    input.problem_text ?? null,
    input.solution_photo ?? null,
    input.source ?? null,
    input.error_reason ?? null,
    input.difficulty ?? 3,
    input.chapter ?? null,
    input.review_status ?? 'pending',
    input.notes ?? null,
    now,
    now
  );
  return getProblemById(input.id)!;
}

export function getProblems(filter?: ProblemFilter): Problem[] {
  const db = getDatabase();
  const conditions: string[] = [];
  const params: SQLiteBindValue[] = [];

  if (filter?.subject_id) {
    conditions.push('p.subject_id = ?');
    params.push(filter.subject_id);
  }
  if (filter?.review_status) {
    conditions.push('p.review_status = ?');
    params.push(filter.review_status);
  }
  if (filter?.dueOnly) {
    conditions.push(
      "(p.next_review_date IS NOT NULL AND p.next_review_date <= date('now'))"
    );
  }
  if (filter?.search) {
    conditions.push(
      '(p.chapter LIKE ? OR p.notes LIKE ? OR p.source LIKE ? OR p.error_reason LIKE ? OR p.problem_text LIKE ?)'
    );
    const pattern = `%${filter.search}%`;
    params.push(pattern, pattern, pattern, pattern, pattern);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return db.getAllSync<Problem>(
    `SELECT p.* FROM problems p ${where} ORDER BY p.created_at DESC`,
    ...params
  );
}

export function getProblemById(id: string): Problem | null {
  const db = getDatabase();
  return db.getFirstSync<Problem>('SELECT * FROM problems WHERE id = ?', id);
}

export function updateProblem(
  id: string,
  changes: Partial<Omit<CreateProblemInput, 'id' | 'problem_photo'>>
): Problem | null {
  const db = getDatabase();
  const sets: string[] = [];
  const params: SQLiteBindValue[] = [];

  if (changes.subject_id !== undefined) {
    sets.push('subject_id = ?');
    params.push(changes.subject_id);
  }
  if (changes.problem_text !== undefined) {
    sets.push('problem_text = ?');
    params.push(changes.problem_text);
  }
  if (changes.solution_photo !== undefined) {
    sets.push('solution_photo = ?');
    params.push(changes.solution_photo);
  }
  if (changes.source !== undefined) {
    sets.push('source = ?');
    params.push(changes.source);
  }
  if (changes.error_reason !== undefined) {
    sets.push('error_reason = ?');
    params.push(changes.error_reason);
  }
  if (changes.difficulty !== undefined) {
    sets.push('difficulty = ?');
    params.push(changes.difficulty);
  }
  if (changes.chapter !== undefined) {
    sets.push('chapter = ?');
    params.push(changes.chapter);
  }
  if (changes.review_status !== undefined) {
    sets.push('review_status = ?');
    params.push(changes.review_status);
  }
  if (changes.notes !== undefined) {
    sets.push('notes = ?');
    params.push(changes.notes);
  }

  if (sets.length === 0) return getProblemById(id);

  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  sets.push('updated_at = ?');
  params.push(now);

  params.push(id);
  db.runSync(`UPDATE problems SET ${sets.join(', ')} WHERE id = ?`, ...params);
  return getProblemById(id);
}

export function deleteProblem(id: string): void {
  const db = getDatabase();
  db.runSync('DELETE FROM problems WHERE id = ?', id);
}

// Ebbinghaus intervals: review #1 → 1d, #2 → 2d, #3 → 4d, #4 → 7d, #5 → 15d, #6+ → 30d
const INTERVALS = [1, 2, 4, 7, 15, 30];

export function markReviewed(id: string): Problem | null {
  const db = getDatabase();
  const problem = getProblemById(id);
  if (!problem) return null;

  const nextCount = problem.review_count + 1;
  const intervalIndex = Math.min(nextCount - 1, INTERVALS.length - 1);
  const intervalDays = INTERVALS[intervalIndex];
  const today = new Date();
  today.setDate(today.getDate() + intervalDays);
  const nextDate = today.toISOString().slice(0, 10);

  db.runSync(
    `UPDATE problems SET
       review_status = 'reviewed',
       review_count = ?,
       last_review_date = date('now'),
       next_review_date = ?,
       updated_at = datetime('now')
     WHERE id = ?`,
    nextCount,
    nextDate,
    id
  );

  return getProblemById(id);
}

export function getDueProblemsCount(): number {
  const db = getDatabase();
  const row = db.getFirstSync<{ cnt: number }>(
    `SELECT COUNT(*) as cnt FROM problems
     WHERE next_review_date IS NOT NULL AND next_review_date <= date('now')`
  );
  return row?.cnt ?? 0;
}

export function getProblemStats(): {
  total: number;
  pending: number;
  reviewed: number;
  mastered: number;
  dueToday: number;
  totalReviews: number;
  bySubject: { subject_id: string; count: number }[];
} {
  const db = getDatabase();
  const status = db.getAllSync<{ status: string; cnt: number }>(
    `SELECT review_status as status, COUNT(*) as cnt
     FROM problems GROUP BY review_status`
  );
  const bySubject = db.getAllSync<{ subject_id: string; count: number }>(
    `SELECT subject_id, COUNT(*) as count
     FROM problems GROUP BY subject_id`
  );
  const reviewSum = db.getFirstSync<{ sum: number }>(
    'SELECT COALESCE(SUM(review_count), 0) as sum FROM problems'
  );

  const find = (s: string) =>
    status.find((r) => r.status === s)?.cnt ?? 0;

  return {
    total: status.reduce((sum, r) => sum + r.cnt, 0),
    pending: find('pending'),
    reviewed: find('reviewed'),
    mastered: find('mastered'),
    dueToday: getDueProblemsCount(),
    totalReviews: reviewSum?.sum ?? 0,
    bySubject,
  };
}
