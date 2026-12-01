import { StyleSheet, Text } from 'react-native';
import { colors, text } from '@/theme/tokens';

export function ErrorText({ message }: { message: string | null }) {
  if (!message) return null;
  return <Text style={[text.caption, styles.error]}>{message}</Text>;
}

const styles = StyleSheet.create({ error: { color: colors.danger, marginTop: 8 } });
