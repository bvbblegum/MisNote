import { useState, useMemo, useCallback } from 'react';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EmptyState } from '@/components/empty-state';
import { SearchInput } from '@/components/search-input';
import { FilterBar } from '@/components/filter-bar';
import { SubjectSection } from '@/components/subject-section';
import { ProblemCard } from '@/components/problem-card';
import { Spacing } from '@/constants/theme';
import { useSubjects } from '@/hooks/use-subjects';
import { useProblems } from '@/hooks/use-problems';
import { getDueProblemsCount } from '@/database/problems';
import { useTheme } from '@/hooks/use-theme';

const statusOptions = [
  { key: 'pending', label: '待复习', color: '#E85D75' },
  { key: 'reviewed', label: '已复习', color: '#F39C12' },
  { key: 'mastered', label: '已掌握', color: '#52B788' },
];

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const subjects = useSubjects();
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [showDueOnly, setShowDueOnly] = useState(false);
  const [dueCount, setDueCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setDueCount(getDueProblemsCount());
    }, [])
  );

  const problems = useProblems({
    search: search || undefined,
    subject_id: selectedSubject ?? undefined,
    review_status: (selectedStatus as 'pending' | 'reviewed' | 'mastered') ?? undefined,
    dueOnly: showDueOnly || undefined,
  });

  const subjectOptions = useMemo(
    () =>
      subjects.map((s) => ({
        key: s.id,
        label: s.name,
        color: s.color,
      })),
    [subjects]
  );

  const groupedProblems = useMemo(() => {
    const grouped = new Map<
      string,
      { subject: (typeof subjects)[0]; problems: typeof problems }
    >();
    for (const p of problems) {
      const subj = subjects.find((s) => s.id === p.subject_id);
      if (!subj) continue;
      if (!grouped.has(p.subject_id)) {
        grouped.set(p.subject_id, { subject: subj, problems: [] });
      }
      grouped.get(p.subject_id)!.problems.push(p);
    }
    return Array.from(grouped.values());
  }, [problems, subjects]);

  if (problems.length === 0 && !search && !selectedSubject && !selectedStatus && !showDueOnly) {
    return (
      <ThemedView style={styles.page}>
        <EmptyState />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.page}>
      {dueCount > 0 && (
        <Pressable
          style={[
            styles.dueBanner,
            { backgroundColor: showDueOnly ? '#E85D75' : '#E85D7515' },
          ]}
          onPress={() => {
            setShowDueOnly(!showDueOnly);
            setSelectedSubject(null);
            setSelectedStatus(null);
          }}
        >
          <ThemedText
            type="smallBold"
            style={{ color: showDueOnly ? '#ffffff' : '#E85D75' }}
          >
            {showDueOnly ? '正在查看待复习' : `今日待复习：${dueCount} 题`}
          </ThemedText>
          <ThemedText
            type="small"
            style={{ color: showDueOnly ? '#ffffff' : '#E85D75', opacity: 0.7 }}
          >
            {showDueOnly ? '点击取消' : '点击筛选'}
          </ThemedText>
        </Pressable>
      )}
      <SearchInput value={search} onChangeText={setSearch} />
      <FilterBar
        options={subjectOptions}
        selected={selectedSubject}
        onSelect={setSelectedSubject}
        label="按科目"
      />
      <FilterBar
        options={statusOptions}
        selected={selectedStatus}
        onSelect={setSelectedStatus}
        label="按复习状态"
      />
      <ScrollView contentContainerStyle={styles.list}>
        {groupedProblems.length === 0 ? (
          <View style={styles.noResult}>
            <ThemedText themeColor="textSecondary">没有找到匹配的错题</ThemedText>
          </View>
        ) : (
          groupedProblems.map(({ subject, problems: items }) => (
            <SubjectSection
              key={subject.id}
              subjectName={subject.name}
              subjectColor={subject.color}
              count={items.length}
            >
              {items.map((p) => (
                <ProblemCard
                  key={p.id}
                  problem={p}
                  subject={subject}
                  onPress={() => router.push(`/problem/${p.id}`)}
                />
              ))}
            </SubjectSection>
          ))
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingTop: Spacing.three,
  },
  list: {
    paddingBottom: Spacing.six,
  },
  noResult: {
    alignItems: 'center',
    paddingVertical: Spacing.five,
  },
  dueBanner: {
    marginHorizontal: Spacing.three,
    marginTop: Spacing.two,
    borderRadius: 12,
    padding: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
