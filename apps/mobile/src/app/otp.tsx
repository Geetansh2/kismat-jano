import { router, useLocalSearchParams } from 'expo-router';
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { sendOtp, verifyOtp } from '@/api/auth';
import { ApiError } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { colors, fonts, radius, spacing, text } from '@/theme/tokens';

const CODE_LENGTH = 6;

// Screen 3 of the design: Verify your number
export default function OtpScreen() {
  const { t } = useTranslation();
  const { signIn } = useAuth();
  const params = useLocalSearchParams<{ phone: string; resendAfter: string }>();
  const phone = params.phone ?? '';

  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(Number(params.resendAfter ?? 30));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  // Count down 1 second at a time until 0
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function onVerify() {
    setError(null);
    setLoading(true);
    try {
      const result = await verifyOtp(phone, code);
      await signIn(result); // saves tokens → the layout switches to the "logged in" screens
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong');
      setCode('');
    } finally {
      setLoading(false);
    }
  }

  async function onResend() {
    setError(null);
    try {
      const { resendAfterSeconds } = await sendOtp(phone);
      setSecondsLeft(resendAfterSeconds);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong');
    }
  }

  const prettyPhone = `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
  const timeText = `0:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <BackButton />

        <Text style={[text.display, styles.title]}>{t('otp.title')}</Text>
        <Text style={[text.body, styles.muted]}>
          {t('otp.sentTo')} <Text style={styles.bold}>{prettyPhone}</Text> ·{' '}
          <Text style={styles.link} onPress={() => router.back()}>
            {t('otp.change')}
          </Text>
        </Text>

        <Text style={[text.label, styles.label]}>{t('otp.label')}</Text>

        {/* One invisible input holds the code; the 6 boxes just show its digits */}
        <Pressable style={styles.boxes} onPress={() => inputRef.current?.focus()}>
          {Array.from({ length: CODE_LENGTH }, (_, i) => (
            <View key={i} style={[styles.box, i === code.length && styles.boxActive]}>
              <Text style={styles.digit}>{code[i] ?? ''}</Text>
            </View>
          ))}
        </Pressable>
        <TextInput
          ref={inputRef}
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, CODE_LENGTH))}
          keyboardType="number-pad"
          textContentType="oneTimeCode" // iPhone: suggests the code from SMS
          autoComplete="one-time-code" // Android: same
          autoFocus
          style={styles.hiddenInput}
        />

        <View style={styles.resendRow}>
          <Text style={[text.body, styles.muted]}>{t('otp.didntGet')}</Text>
          {secondsLeft > 0 ? (
            <Text style={[text.label, styles.muted]}>{t('otp.resendIn', { time: timeText })}</Text>
          ) : (
            <Text style={[text.label, styles.link]} onPress={onResend}>
              {t('otp.resend')}
            </Text>
          )}
        </View>
        <ErrorText message={error} />

        <View style={styles.spacer} />

        <Button title={t('otp.verify')} onPress={onVerify} disabled={code.length !== CODE_LENGTH || loading} />
        <Text style={[text.caption, styles.center]}>{t('otp.autoFill')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.haldi },
  content: { flexGrow: 1, padding: spacing.xxl },
  title: { marginTop: spacing.xxl },
  muted: { color: colors.muted, marginTop: spacing.sm },
  bold: { fontFamily: fonts.bodySemi, color: colors.ink },
  link: { color: colors.sindoor, textDecorationLine: 'underline' },
  label: { marginTop: spacing.xxl, marginBottom: spacing.sm },
  boxes: { flexDirection: 'row', gap: spacing.sm },
  box: {
    flex: 1,
    aspectRatio: 0.85,
    borderRadius: radius.input,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { borderColor: colors.sindoor, borderWidth: 2 },
  digit: { fontFamily: fonts.heading, fontSize: 24, color: colors.ink },
  hiddenInput: { position: 'absolute', opacity: 0, height: 1, width: 1 },
  resendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: spacing.lg },
  spacer: { flex: 1, minHeight: spacing.xxl },
  center: { textAlign: 'center', marginTop: spacing.md },
});
