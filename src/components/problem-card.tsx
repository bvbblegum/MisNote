import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DifficultyStars } from '@/components/difficulty-stars';
import { Spacing, Radius, Shadows, Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Problem } from '@/database/problems';
import type { Subject } from '@/database/subjects';

interface Props {
  problem: Problem;
  subject?: Subject;
  onPress: () => void;
  onLongPress?: () => void;
}

const statusLabels: Record<string, string> = {
  pending: '待复习',
  reviewed: '已复习',
  mastered: '已掌握',
};

const statusColors: Record<string, string> = {
  pending: Colors.light.danger,
  reviewed: Colors.light.warning,
  mastered: Colors.light.success,
};

export function ProblemCard({ problem, subject, onPress, onLongPress }: Props) {
  const theme = useTheme();
  const tagColor = subject?.color ?? Colors.light.tint;
  const statusColor = statusColors[problem.review_status];
  const isDark = false; // simplified — theme detection from Colors

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        Shadows.light.card,
        { backgroundColor: theme.card ?? '#FFFFFF' },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
    >
      <Image
        source={{ uri: problem.problem_photo }}
        style={styles.thumbnail}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
      />
      <View style={styles.info}>
        <View style={styles.topRow}>
          <View style={[styles.subjectTag, { backgroundColor: tagColor }]}>
            <ThemedText type="small" style={styles.tagText}>
              {subject?.name ?? '未知'}
            </ThemedText>
          </View>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        </View>
        {problem.problem_text ? (
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
            {problem.problem_text}
          </ThemedText>
        ) : null}
        <View style={styles.bottomRow}>
          <DifficultyStars value={problem.difficulty} size={11} />
          <ThemedText type="small" themeColor="textSecondary">
            {problem.created_at?.slice(0, 10)}
          </ThemedText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    padding: Spacing.two + 2,
    gap: Spacing.two + 2,
    marginBottom: Spacing.two,
  },
  pressed: {
    opacity: 0.85,
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: Radius.sm,
    backgroundColor: '#F0F1F3',
  },
  info: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subjectTag: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  tagText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
