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
import { PASSWORD_MIN_LENGTH, signUpSchema } from '../auth.schema';

type Values = z.infer<typeof signUpSchema>;
type Invalid = Partial<Record<keyof Values, boolean>>;

export function SignUpForm({ redirectTo }: { redirectTo: string | undefined }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [invalid, setInvalid] = useState<Invalid>({});

  const signUp = useMutation({
    mutationFn: async (values: Values) => unwrap(await authClient.signUp.email(values)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authKeys.session });
      if (redirectTo) await router.navigate({ href: redirectTo });
      else await router.navigate({ to: '/dashboard' });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signUpSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      setInvalid({
        name: Boolean(fieldErrors.name),
        email: Boolean(fieldErrors.email),
        password: Boolean(fieldErrors.password),
      });
      return;
    }
    setInvalid({});
    signUp.mutate(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
      {signUp.error && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertDescription>{signUp.error.message}</AlertDescription>
        </Alert>
      )}
      <FloatingField
        id="name"
        name="name"
        label={m.auth_name()}
        autoComplete="name"
        error={invalid.name ? m.auth_error_name() : undefined}
        required
      />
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
        autoComplete="new-password"
        error={
          invalid.password ? m.auth_error_password_length({ min: PASSWORD_MIN_LENGTH }) : undefined
        }
        hint={m.auth_password_hint({ min: PASSWORD_MIN_LENGTH })}
        required
      />
      <Button
        type="submit"
        size="lg"
        disabled={signUp.isPending}
        className="mt-3 h-12 rounded-full text-base"
      >
        {signUp.isPending && <Spinner />}
        {m.auth_submit_register()}
      </Button>
      <p className="mt-3 text-center text-muted-foreground">
        {m.auth_has_account()}{' '}
        <Link
          to="/login"
          search={{ redirect: redirectTo }}
          className="rounded-sm font-medium text-foreground underline-offset-4 outline-offset-4 hover:underline"
        >
          {m.auth_to_login()}
        </Link>
      </p>
    </form>
  );
}
