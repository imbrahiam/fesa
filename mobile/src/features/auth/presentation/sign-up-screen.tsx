import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { authClient } from '@/core/auth-client';
import { spacing, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';
import { PASSWORD_MIN_LENGTH, parseSignUp, type SignUpField } from '../domain/sign-up';

const alreadyExists = new Set(['USER_ALREADY_EXISTS', 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL']);

/** A new customer account. Better Auth gives it the customer role and signs it in. */
export function SignUpScreen() {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [invalid, setInvalid] = useState<ReadonlySet<SignUpField>>(new Set());
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    const result = parseSignUp({ name, email, password });
    if (!result.ok) {
      setInvalid(result.fields);
      return;
    }
    setInvalid(new Set());
    setFormError(null);
    setPending(true);
    const response = await authClient.signUp.email(result.input);
    setPending(false);
    if (response.error) {
      setFormError(
        alreadyExists.has(response.error.code ?? '')
          ? m.auth_error_exists()
          : m.auth_error_generic(),
      );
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
            <Text variant="headline" accessibilityRole="header" style={styles.centred}>
              {m.auth_register_title()}
            </Text>
            <Text tone="mutedForeground" style={styles.centred}>
              {m.auth_register_subtitle()}
            </Text>
          </View>
          <TextField
            label={m.auth_name()}
            value={name}
            onChangeText={setName}
            error={invalid.has('name') ? m.auth_error_name() : undefined}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
          />
          <TextField
            label={m.auth_email()}
            value={email}
            onChangeText={setEmail}
            error={invalid.has('email') ? m.auth_error_email() : undefined}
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
            hint={m.auth_password_hint({ min: PASSWORD_MIN_LENGTH })}
            error={
              invalid.has('password')
                ? m.auth_error_password_length({ min: PASSWORD_MIN_LENGTH })
                : undefined
            }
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
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
          />
          {formError ? (
            <Text tone="destructive" accessibilityRole="alert">
              {formError}
            </Text>
          ) : null}
          <Button
            label={m.auth_submit_register()}
            pending={pending}
            onPress={() => void submit()}
          />
          <Button
            label={m.mobile_to_sign_in()}
            variant="ghost"
            onPress={() => router.replace('/sign-in')}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.lg },
  intro: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  centred: { textAlign: 'center', maxWidth: 300 },
});
