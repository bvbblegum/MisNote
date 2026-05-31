import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { getProblems, type Problem, type ProblemFilter } from '@/database/problems';

export function useProblems(filter?: ProblemFilter): Problem[] {
  const [problems, setProblems] = useState<Problem[]>([]);

  useFocusEffect(
    useCallback(() => {
      setProblems(getProblems(filter));
    }, [JSON.stringify(filter)])
  );

  return problems;
}
