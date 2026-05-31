import { getDatabase } from './index';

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

let problems: Problem[] = [];

const INTERVALS = [1, 2, 4, 7, 15, 30];

export function createProblem(input: CreateProblemInput): Problem {
  getDatabase();
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const p: Problem = {
    id: input.id,
    subject_id: input.subject_id,
    problem_photo: input.problem_photo,
    problem_text: input.problem_text ?? null,
    solution_photo: input.solution_photo ?? null,
    source: input.source ?? null,
    error_reason: input.error_reason ?? null,
    difficulty: input.difficulty ?? 3,
    chapter: input.chapter ?? null,
    review_status: input.review_status ?? 'pending',
    notes: input.notes ?? null,
    review_count: 0,
    next_review_date: null,
    last_review_date: null,
    created_at: now,
    updated_at: now,
  };
  problems.push(p);
  return p;
}

export function getProblems(filter?: ProblemFilter): Problem[] {
  getDatabase();
  let result = [...problems];

  if (filter?.subject_id) {
    result = result.filter((p) => p.subject_id === filter.subject_id);
  }
  if (filter?.review_status) {
    result = result.filter((p) => p.review_status === filter.review_status);
  }
  if (filter?.dueOnly) {
    const today = new Date().toISOString().slice(0, 10);
    result = result.filter(
      (p) => p.next_review_date && p.next_review_date <= today
    );
  }
  if (filter?.search) {
    const s = filter.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.chapter?.toLowerCase().includes(s) ||
        p.notes?.toLowerCase().includes(s) ||
        p.source?.toLowerCase().includes(s) ||
        p.problem_text?.toLowerCase().includes(s) ||
        p.error_reason?.toLowerCase().includes(s)
    );
  }

  return result.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getProblemById(id: string): Problem | null {
  return problems.find((p) => p.id === id) ?? null;
}

export function updateProblem(
  id: string,
  changes: Partial<Omit<CreateProblemInput, 'id' | 'problem_photo'>>
): Problem | null {
  const idx = problems.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const p = problems[idx];

  if (changes.subject_id !== undefined) p.subject_id = changes.subject_id;
  if (changes.problem_text !== undefined) p.problem_text = changes.problem_text;
  if (changes.solution_photo !== undefined) p.solution_photo = changes.solution_photo;
  if (changes.source !== undefined) p.source = changes.source;
  if (changes.error_reason !== undefined) p.error_reason = changes.error_reason;
  if (changes.difficulty !== undefined) p.difficulty = changes.difficulty;
  if (changes.chapter !== undefined) p.chapter = changes.chapter;
  if (changes.review_status !== undefined) p.review_status = changes.review_status;
  if (changes.notes !== undefined) p.notes = changes.notes;
  p.updated_at = now;

  problems[idx] = p;
  return p;
}

export function deleteProblem(id: string): void {
  problems = problems.filter((p) => p.id !== id);
}

export function markReviewed(id: string): Problem | null {
  const p = problems.find((p) => p.id === id);
  if (!p) return null;

  const nextCount = p.review_count + 1;
  const intervalIndex = Math.min(nextCount - 1, INTERVALS.length - 1);
  const intervalDays = INTERVALS[intervalIndex];
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + intervalDays);

  p.review_status = 'reviewed';
  p.review_count = nextCount;
  p.last_review_date = new Date().toISOString().slice(0, 10);
  p.next_review_date = nextDate.toISOString().slice(0, 10);
  p.updated_at = new Date().toISOString().replace('T', ' ').slice(0, 19);

  return p;
}

export function getDueProblemsCount(): number {
  const today = new Date().toISOString().slice(0, 10);
  return problems.filter(
    (p) => p.next_review_date && p.next_review_date <= today
  ).length;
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
  getDatabase();
  const bySubjectMap = new Map<string, number>();
  let totalReviews = 0;
  for (const p of problems) {
    bySubjectMap.set(p.subject_id, (bySubjectMap.get(p.subject_id) ?? 0) + 1);
    totalReviews += p.review_count;
  }

  return {
    total: problems.length,
    pending: problems.filter((p) => p.review_status === 'pending').length,
    reviewed: problems.filter((p) => p.review_status === 'reviewed').length,
    mastered: problems.filter((p) => p.review_status === 'mastered').length,
    dueToday: getDueProblemsCount(),
    totalReviews,
    bySubject: Array.from(bySubjectMap.entries()).map(([subject_id, count]) => ({
      subject_id,
      count,
    })),
  };
}
