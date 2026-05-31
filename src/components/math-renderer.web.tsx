import { ThemedText } from '@/components/themed-text';
import { View } from 'react-native';

interface Props {
  content: string;
}

export function MathRenderer({ content }: Props) {
  return (
    <View style={{ padding: 8 }}>
      <ThemedText type="small">{content}</ThemedText>
    </View>
  );
}
