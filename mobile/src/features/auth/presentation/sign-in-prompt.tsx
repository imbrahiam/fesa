import { router } from 'expo-router';
import { StateView } from '@/components/ui/state-view';
import { m } from '@/paraglide/messages';

/** Shown in place of private content while signed out. */
export function SignInPrompt() {
  return (
    <StateView
      kind="empty"
      title={m.auth_login_title()}
      description={m.auth_login_subtitle()}
      actionLabel={m.nav_sign_in()}
      onAction={() => router.push('/sign-in')}
    />
  );
}
