import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { sendOtp } from '@/api/auth';
import { ApiError } from '@/api/client';
import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { colors, fonts, radius, spacing, text } from '@/theme/tokens';

// Screen 2 of the design: Enter your mobile number
export default function PhoneScreen() {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValid = /^[6-9]\d{9}$/.test(phone); // same rule as the server's DTO

  async function onGetOtp() {
    setError(null);
    setLoading(true);
    try {
      const { resendAfterSeconds } = await sendOtp(phone);
      router.push({ pathname: '/otp', params: { phone, resendAfter: String(resendAfterSeconds) } });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <BackButton />

          <Text style={[text.display, styles.title]}>{t('phone.title')}</Text>
          <Text style={[text.body, styles.muted]}>{t('phone.subtitle')}</Text>

          <Text style={[text.label, styles.label]}>{t('phone.label')}</Text>
          <View style={[styles.inputBox, phone.length > 0 && styles.inputBoxActive]}>
            <Text style={styles.prefix}>+91</Text>
            <View style={styles.divider} />
            <TextInput
              value={phone}
              onChangeText={(value) => setPhone(value.replace(/\D/g, '').slice(0, 10))} // digits only, max 10
              keyboardType="number-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              placeholder="98765 43210"
              placeholderTextColor={colors.line}
              autoFocus
              style={styles.input}
            />
          </View>
          <Text style={[text.caption, styles.helper]}>{t('phone.neverShown')}</Text>
          <ErrorText message={error} />

          <View style={styles.privacyCard}>
            <Svg width={22} height={22} viewBox="0 0 24 24">
              <Path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" stroke={colors.sindoor} strokeWidth={2} fill="none" strokeLinejoin="round" />
              <Path d="M9 12l2 2 4-4" stroke={colors.sindoor} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
            <Text style={[text.body, styles.privacyText]}>{t('phone.privacy')}</Text>
          </View>

          <View style={styles.spacer} />

          <Button title={t('phone.getOtp')} onPress={onGetOtp} disabled={!isValid || loading} />
          <Text style={[text.caption, styles.center]}>{t('phone.smsCharges')}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.haldi },
  content: { flexGrow: 1, padding: spacing.xxl },
  title: { marginTop: spacing.xxl },
  muted: { color: colors.muted, marginTop: spacing.sm },
  label: { marginTop: spacing.xxl, marginBottom: spacing.sm },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    borderRadius: radius.input,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  inputBoxActive: { borderColor: colors.sindoor, borderWidth: 2 },
  prefix: { fontFamily: fonts.bodySemi, fontSize: 18, color: colors.ink, paddingHorizontal: spacing.lg },
  divider: { width: 1, alignSelf: 'stretch', backgroundColor: colors.line },
  input: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 20, color: colors.ink, paddingHorizontal: spacing.lg, letterSpacing: 1 },
  helper: { marginTop: spacing.sm },
  privacyCard: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xxl,
    padding: spacing.lg,
    borderRadius: radius.input,
    backgroundColor: colors.marigoldTint,
  },
  privacyText: { flex: 1, fontSize: 15, lineHeight: 22 },
  spacer: { flex: 1, minHeight: spacing.xxl },
  center: { textAlign: 'center', marginTop: spacing.md },
});
