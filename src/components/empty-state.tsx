import { Pressable, StyleSheet } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export function EmptyState() {
  return (
    <ThemedView style={styles.container}>
      <ThemedView type="backgroundElement" style={styles.iconBox}>
        <SymbolView
          name={{ ios: 'doc.text.image', android: 'description', web: 'image' }}
          size={40}
          weight="regular"
          tintColor="#94A3B8"
        />
      </ThemedView>
      <ThemedText type="subtitle" style={styles.title}>
        还没有错题记录
      </ThemedText>
      <ThemedText style={styles.desc} themeColor="textSecondary">
        点击底部「录入」Tab，拍下你的第一道错题
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.five,
    gap: Spacing.three,
  },
  iconBox: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  title: {
    textAlign: 'center',
    fontSize: 22,
  },
  desc: {
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
    paddingHorizontal: Spacing.four,
  },
});
