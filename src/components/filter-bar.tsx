import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface FilterOption {
  key: string;
  label: string;
  color?: string;
}

interface Props {
  options: FilterOption[];
  selected: string | null;
  onSelect: (key: string | null) => void;
  label?: string;
}

export function FilterBar({ options, selected, onSelect, label }: Props) {
  const theme = useTheme();

  return (
    <ThemedView style={styles.wrapper}>
      {label && (
        <ThemedText type="small" style={styles.label} themeColor="textSecondary">
          {label}
        </ThemedText>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {options.map((opt) => {
          const isSelected = selected === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => onSelect(isSelected ? null : opt.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? opt.color ?? theme.text : 'transparent',
                  borderColor: opt.color ?? theme.border ?? '#E5E7EB',
                },
              ]}
            >
              <ThemedText
                type="small"
                style={{
                  color: isSelected ? '#ffffff' : opt.color ?? theme.text,
                  fontWeight: isSelected ? '600' : '400',
                }}
              >
                {opt.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: Spacing.one,
  },
  label: {
    marginBottom: Spacing.half,
    paddingHorizontal: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 4,
    borderRadius: Radius.full,
    borderWidth: 1.5,
  },
});
