import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/Button';
import { colors, radius, spacing, text } from '@/theme/tokens';

// Temporary home screen: proves login works. The real Home comes in Phase 3.
export default function HomeScreen() {
  const { t } = useTranslation();
  const { user, isNewUser, signOut } = useAuth();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={text.display}>{t('home.namaste')}</Text>
        <View style={styles.card}>
          <Text style={[text.body, styles.muted]}>{t('home.loggedInAs')}</Text>
          <Text style={text.title}>{user?.phone}</Text>
          <Text style={[text.body, styles.message]}>{isNewUser ? t('home.newUser') : t('home.returningUser')}</Text>
        </View>
        <View style={styles.spacer} />
        <Button title={t('home.logout')} variant="secondary" onPress={signOut} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.haldi },
  content: { flex: 1, padding: spacing.xxl },
  card: {
    marginTop: spacing.xxl,
    padding: spacing.xl,
    borderRadius: radius.card,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  muted: { color: colors.muted },
  message: { marginTop: spacing.md },
  spacer: { flex: 1 },
});
