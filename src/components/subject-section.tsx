import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, Radius } from '@/constants/theme';

interface Props {
  subjectName: string;
  subjectColor: string;
  count: number;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export function SubjectSection({
  subjectName,
  subjectColor,
  count,
  children,
  defaultOpen = true,
}: Props) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <ThemedView style={styles.container}>
      <Pressable
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
        onPress={() => setIsOpen((v) => !v)}
      >
        <View style={styles.left}>
          <View style={[styles.colorBar, { backgroundColor: subjectColor }]} />
          <ThemedText style={styles.name}>{subjectName}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {count} 题
          </ThemedText>
        </View>
        <ThemedText themeColor="textSecondary" style={styles.arrow}>
          {isOpen ? '▾' : '▸'}
        </ThemedText>
      </Pressable>
      {isOpen && (
        <Animated.View entering={FadeIn.duration(200)}>
          <View style={styles.content}>{children}</View>
        </Animated.View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.one,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  pressed: {
    opacity: 0.5,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  colorBar: {
    width: 3,
    height: 18,
    borderRadius: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
  },
  arrow: {
    fontSize: 16,
    paddingHorizontal: Spacing.two,
  },
  content: {
    paddingHorizontal: Spacing.three,
  },
});
