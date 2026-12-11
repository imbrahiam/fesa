import { signInSchema } from '@contracts/auth/auth.schema';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import appIcon from '@/assets/images/icon.png';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { authClient } from '@/core/auth-client';
import { spacing, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';

type FieldErrors = { email?: string; password?: string };

export function SignInScreen() {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    const parsed = signInSchema.safeParse({ email: email.trim(), password });
    if (!parsed.success) {
      const fields = new Set(parsed.error.issues.map((issue) => issue.path[0]));
      setErrors({
        ...(fields.has('email') ? { email: m.auth_error_email() } : {}),
        ...(fields.has('password') ? { password: m.auth_error_password_required() } : {}),
      });
      return;
    }
    setErrors({});
    setFormError(null);
    setPending(true);
    const result = await authClient.signIn.email(parsed.data);
    setPending(false);
    if (result.error) {
      setFormError(
        result.error.status === 401 ? m.auth_error_credentials() : m.auth_error_generic(),
      );
      return;
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Image
              source={appIcon}
              style={[styles.icon, { borderColor: colors.border }]}
              accessible={false}
            />
            <Text variant="headline" accessibilityRole="header" style={styles.centred}>
              {m.auth_login_title()}
            </Text>
            <Text tone="mutedForeground" style={styles.centred}>
              {m.auth_login_subtitle()}
            </Text>
          </View>
          <TextField
            label={m.auth_email()}
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
          />
          <TextField
            label={m.auth_password()}
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry={!revealed}
            trailing={
              <IconButton
                icon={
                  revealed
                    ? { ios: 'eye.slash', android: 'visibility_off' }
                    : { ios: 'eye', android: 'visibility' }
                }
                label={revealed ? m.mobile_hide_password() : m.mobile_show_password()}
                onPress={() => setRevealed((value) => !value)}
              />
            }
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
          />
          {formError ? (
            <Text tone="destructive" accessibilityRole="alert">
              {formError}
            </Text>
          ) : null}
          <Button label={m.auth_submit_login()} pending={pending} onPress={() => void submit()} />
          <Button
            label={m.mobile_to_sign_up()}
            variant="ghost"
            onPress={() => router.replace('/sign-up')}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const iconSize = 72;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Centred in the space the keyboard leaves, so the form never sits under it.
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.lg },
  intro: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  // The app icon, drawn the way the launcher draws it.
  icon: {
    width: iconSize,
    height: iconSize,
    borderRadius: iconSize * 0.25,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.md,
  },
  centred: { textAlign: 'center', maxWidth: 300 },
});
