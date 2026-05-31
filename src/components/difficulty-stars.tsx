import { Pressable, StyleSheet } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

interface Props {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
}

export function DifficultyStars({ value, onChange, size = 16 }: Props) {
  const interactive = !!onChange;

  return (
    <ThemedView style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        return (
          <Pressable
            key={star}
            onPress={interactive ? () => onChange(star) : undefined}
            disabled={!interactive}
            hitSlop={4}
          >
            <ThemedView style={styles.starWrap}>
              <ThemedView
                style={[
                  styles.star,
                  {
                    width: size + 4,
                    height: size + 4,
                    borderRadius: (size + 4) / 2,
                    backgroundColor: filled ? '#F59E0B' : 'transparent',
                    borderWidth: 1.5,
                    borderColor: filled ? '#F59E0B' : '#D1D5DB',
                  },
                ]}
              />
            </ThemedView>
          </Pressable>
        );
      })}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  starWrap: {
    padding: 2,
  },
  star: {},
});
