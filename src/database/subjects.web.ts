import { getDatabase } from './index';

export interface Subject {
  id: string;
  name: string;
  color: string;
  sort_order: number;
}

// Pre-seeded default subjects for web
const defaults: Subject[] = [
  { id: 'english', name: '英语', color: '#4A90D9', sort_order: 0 },
  { id: 'math', name: '数学', color: '#E85D75', sort_order: 1 },
  { id: 'politics', name: '政治', color: '#F39C12', sort_order: 2 },
  { id: 'major', name: '专业课', color: '#52B788', sort_order: 3 },
];

let subjects = [...defaults];

export function getAllSubjects(): Subject[] {
  getDatabase();
  return subjects;
}

export function getSubjectById(id: string): Subject | null {
  return subjects.find((s) => s.id === id) ?? null;
}
