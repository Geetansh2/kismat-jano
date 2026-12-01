import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { LanguageOption } from '@/components/LanguageOption';
import { Logo } from '@/components/Logo';
import { SunIllustration } from '@/components/SunIllustration';
import { colors, spacing, text } from '@/theme/tokens';

// Screen 1 of the design: Welcome + choose language
export default function WelcomeScreen() {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Logo />

        <View style={styles.illustration}>
          <SunIllustration />
        </View>

        <Text style={text.display}>{t('welcome.title')}</Text>
        <Text style={[text.body, styles.subtitle]}>{t('welcome.subtitle')}</Text>

        <Text style={[text.label, styles.chooseLabel]}>{t('welcome.chooseLanguage')}</Text>
        <View style={styles.languages}>
          <LanguageOption label="English" selected={language === 'en'} onPress={() => i18n.changeLanguage('en')} />
          <LanguageOption label="हिन्दी" selected={language === 'hi'} onPress={() => i18n.changeLanguage('hi')} />
        </View>

        <View style={styles.spacer} />

        <Button title={t('welcome.getStarted')} onPress={() => router.push('/phone')} />
        <Text style={[text.caption, styles.terms]}>
          {t('welcome.agree')} <Text style={styles.link}>{t('welcome.terms')}</Text> {t('welcome.and')}{' '}
          <Text style={styles.link}>{t('welcome.privacy')}</Text>
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.haldi },
  content: { flexGrow: 1, padding: spacing.xxl },
  illustration: { alignItems: 'center', marginVertical: spacing.xxl },
  subtitle: { color: colors.muted, marginTop: spacing.sm },
  chooseLabel: { marginTop: spacing.xxl, marginBottom: spacing.md },
  languages: { flexDirection: 'row', gap: spacing.md },
  spacer: { flex: 1, minHeight: spacing.xxl },
  terms: { textAlign: 'center', marginTop: spacing.md },
  link: { color: colors.sindoor, textDecorationLine: 'underline' },
});
