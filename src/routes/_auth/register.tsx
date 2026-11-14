import { createFileRoute } from '@tanstack/react-router';
import { SignUpForm } from '@/features/auth/components/sign-up-form';
import { pageTitle } from '@/lib/page-title';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/_auth/register')({
  head: () => ({ meta: [{ title: pageTitle(m.auth_submit_register()) }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const { redirect } = Route.useSearch();
  return (
    <div className="space-y-10">
      <div className="space-y-3 text-center">
        <h1 className="text-balance font-semibold text-4xl tracking-tight">
          {m.auth_register_title()}
        </h1>
        <p className="text-pretty text-lg text-muted-foreground">{m.auth_register_subtitle()}</p>
      </div>
      <SignUpForm redirectTo={redirect} />
    </div>
  );
}
