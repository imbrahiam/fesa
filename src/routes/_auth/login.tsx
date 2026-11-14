import { createFileRoute } from '@tanstack/react-router';
import { SignInForm } from '@/features/auth/components/sign-in-form';
import { pageTitle } from '@/lib/page-title';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/_auth/login')({
  head: () => ({ meta: [{ title: pageTitle(m.auth_submit_login()) }] }),
  component: LoginPage,
});

function LoginPage() {
  const { redirect } = Route.useSearch();
  return (
    <div className="space-y-10">
      <div className="space-y-3 text-center">
        <h1 className="text-balance font-semibold text-4xl tracking-tight">
          {m.auth_login_title()}
        </h1>
        <p className="text-pretty text-lg text-muted-foreground">{m.auth_login_subtitle()}</p>
      </div>
      <SignInForm redirectTo={redirect} />
    </div>
  );
}
