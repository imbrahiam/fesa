import { router } from 'expo-router';
import { StateView } from '@/components/ui/state-view';
import { m } from '@/paraglide/messages';

/** Shown in place of private content while signed out. */
export function SignInPrompt() {
  return (
    <StateView
      kind="empty"
      icon={{ ios: 'person.crop.circle', android: 'account_circle' }}
      title={m.auth_login_title()}
      description={m.auth_login_subtitle()}
      actionLabel={m.nav_sign_in()}
      primaryAction
      onAction={() => router.push('/sign-in')}
    />
  );
}
