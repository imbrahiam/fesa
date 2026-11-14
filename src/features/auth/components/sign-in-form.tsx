import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useRouter } from '@tanstack/react-router';
import { type FormEvent, useState } from 'react';
import { z } from 'zod';
import { FloatingField } from '@/components/floating-field';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { authClient } from '@/lib/auth-client';
import { m } from '@/paraglide/messages';
import { unwrap } from '../auth.errors';
import { authKeys } from '../auth.queries';
import { signInSchema } from '../auth.schema';

type Values = z.infer<typeof signInSchema>;
type Invalid = Partial<Record<keyof Values, boolean>>;

export function SignInForm({ redirectTo }: { redirectTo: string | undefined }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [invalid, setInvalid] = useState<Invalid>({});

  const signIn = useMutation({
    mutationFn: async (values: Values) => unwrap(await authClient.signIn.email(values)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authKeys.session });
      if (redirectTo) await router.navigate({ href: redirectTo });
      else await router.navigate({ to: '/dashboard' });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signInSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      setInvalid({ email: Boolean(fieldErrors.email), password: Boolean(fieldErrors.password) });
      return;
    }
    setInvalid({});
    signIn.mutate(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
      {signIn.error && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertDescription>{signIn.error.message}</AlertDescription>
        </Alert>
      )}
      <FloatingField
        id="email"
        name="email"
        type="email"
        label={m.auth_email()}
        autoComplete="email"
        inputMode="email"
        error={invalid.email ? m.auth_error_email() : undefined}
        required
      />
      <FloatingField
        id="password"
        name="password"
        type="password"
        label={m.auth_password()}
        autoComplete="current-password"
        error={invalid.password ? m.auth_error_password_required() : undefined}
        required
      />
      <Button
        type="submit"
        size="lg"
        disabled={signIn.isPending}
        className="mt-3 h-12 rounded-full text-base"
      >
        {signIn.isPending && <Spinner />}
        {m.auth_submit_login()}
      </Button>
      <p className="mt-3 text-center text-muted-foreground">
        {m.auth_no_account()}{' '}
        <Link
          to="/register"
          search={{ redirect: redirectTo }}
          className="rounded-sm font-medium text-foreground underline-offset-4 outline-offset-4 hover:underline"
        >
          {m.auth_to_register()}
        </Link>
      </p>
    </form>
  );
}
