import { randomUUID } from 'expo-crypto';
import {
  documentDirectory,
  copyAsync,
  makeDirectoryAsync,
} from 'expo-file-system/legacy';
import { createProblem, type CreateProblemInput } from '@/database/problems';

const PROBLEMS_DIR = `${documentDirectory}problems/`;

async function ensureDir(): Promise<void> {
  await makeDirectoryAsync(PROBLEMS_DIR, { intermediates: true });
}

export async function savePhotoFromPicker(uri: string): Promise<string> {
  await ensureDir();
  const ext = uri.split('.').pop()?.split('?')[0] ?? 'jpg';
  const filename = `${randomUUID()}.${ext}`;
  const dest = `${PROBLEMS_DIR}${filename}`;
  await copyAsync({ from: uri, to: dest });
  return dest;
}

export async function saveProblem(input: {
  subject_id: string;
  problem_photo_uri: string;
  problem_text?: string | null;
  solution_photo_uri?: string | null;
  source?: string;
  error_reason?: string;
  difficulty?: number;
  chapter?: string;
  notes?: string;
}): Promise<string> {
  const problemPhoto = await savePhotoFromPicker(input.problem_photo_uri);

  let solutionPhoto: string | null = null;
  if (input.solution_photo_uri) {
    solutionPhoto = await savePhotoFromPicker(input.solution_photo_uri);
  }

  const id = randomUUID();
  const createInput: CreateProblemInput = {
    id,
    subject_id: input.subject_id,
    problem_photo: problemPhoto,
    problem_text: input.problem_text ?? null,
    solution_photo: solutionPhoto,
    source: input.source ?? null,
    error_reason: input.error_reason ?? null,
    difficulty: input.difficulty ?? 3,
    chapter: input.chapter ?? null,
    notes: input.notes ?? null,
  };

  createProblem(createInput);
  return id;
}
