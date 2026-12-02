import { signInSchema } from '@contracts/auth/auth.schema';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import logo from '@/assets/images/logo.png';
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
    if (router.canGoBack()) router.back();
  }

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.intro}>
          <Image source={logo} style={styles.logo} contentFit="contain" accessible={false} />
          <Text variant="title" accessibilityRole="header">
            {m.auth_login_title()}
          </Text>
          <Text tone="mutedForeground">{m.auth_login_subtitle()}</Text>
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
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, paddingTop: spacing.xxl, gap: spacing.lg },
  intro: { gap: spacing.sm, marginBottom: spacing.sm },
  logo: { width: 48, height: 48, marginBottom: spacing.md },
});
