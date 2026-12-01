import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { colors, spacing, text } from '@/theme/tokens';

// Placeholder: the real "Enter your mobile number" screen comes in step 1.9
export default function PhoneScreen() {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={text.title}>{t('comingSoon')}</Text>
      <Button title="←" variant="secondary" onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', gap: spacing.xl, padding: spacing.xxl, backgroundColor: colors.haldi },
});
