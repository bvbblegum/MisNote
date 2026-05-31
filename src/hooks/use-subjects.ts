import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { getAllSubjects, type Subject } from '@/database/subjects';

export function useSubjects(): Subject[] {
  const [subjects, setSubjects] = useState<Subject[]>([]);

  useFocusEffect(
    useCallback(() => {
      setSubjects(getAllSubjects());
    }, [])
  );

  return subjects;
}
