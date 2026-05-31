import { ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, Radius, Colors } from '@/constants/theme';
import { useSubjects } from '@/hooks/use-subjects';
import { getProblemStats } from '@/database/problems';

export default function ProfileScreen() {
  const router = useRouter();
  const subjects = useSubjects();
  const stats = getProblemStats();

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  return (
    <ThemedView style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          统计概览
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.statsCard}>
          <View style={styles.statItem}>
            <ThemedText type="subtitle" style={styles.statNum}>
              {stats.total}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              总错题数
            </ThemedText>
          </View>
          <View style={styles.statRow}>
            <StatusBadge label="待复习" count={stats.pending} color="#E85D75" />
            <StatusBadge label="已复习" count={stats.reviewed} color="#F39C12" />
            <StatusBadge label="已掌握" count={stats.mastered} color="#52B788" />
          </View>
        </ThemedView>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          复习进度
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.statsCard}>
          <View style={styles.statRow}>
            <StatusBadge label="今日待复习" count={stats.dueToday} color="#E85D75" />
            <StatusBadge label="累计复习" count={stats.totalReviews} color="#52B788" />
          </View>
        </ThemedView>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          各科分布
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.statsCard}>
          {subjects.map((s) => {
            const count =
              stats.bySubject.find((b) => b.subject_id === s.id)?.count ?? 0;
            const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
            return (
              <View key={s.id} style={styles.subjectRow}>
                <ThemedView
                  style={[styles.colorDot, { backgroundColor: s.color }]}
                />
                <ThemedText type="small" style={styles.subjectName}>
                  {s.name}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {count} 题
                </ThemedText>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${pct}%`, backgroundColor: s.color },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </ThemedView>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          设置
        </ThemedText>

        <Pressable
          style={styles.settingsBtn}
          onPress={() => router.push('/settings')}
        >
          <ThemedText>AI 分析设置</ThemedText>
          <ThemedText themeColor="textSecondary">▸</ThemedText>
        </Pressable>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          关于
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.aboutCard}>
          <ThemedText type="small" themeColor="textSecondary">
            错题收集App v2.0
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            拍照记录，高效复习
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

function StatusBadge({
  label,
  count,
  color,
}: {
  label: string;
  count: number;
  color: string;
}) {
  return (
    <View style={badgeStyles.container}>
      <ThemedText style={[badgeStyles.count, { color }]}>{count}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  count: {
    fontSize: 20,
    fontWeight: '700',
  },
});

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  scroll: {
    padding: Spacing.three,
    paddingBottom: Spacing.six,
  },
  sectionTitle: {
    marginBottom: Spacing.three,
    marginTop: Spacing.three,
  },
  statsCard: {
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  statItem: {
    alignItems: 'center',
  },
  statNum: {
    fontSize: 48,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  subjectName: {
    width: 56,
  },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E0E1E6',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  aboutCard: {
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.one,
  },
  settingsBtn: {
    backgroundColor: Colors.light.card,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
