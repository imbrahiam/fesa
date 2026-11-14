import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { z } from 'zod';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { unwrap } from '@/features/auth/auth.errors';
import { changePasswordSchema, PASSWORD_MIN_LENGTH } from '@/features/auth/auth.schema';
import { authClient } from '@/lib/auth-client';
import { m } from '@/paraglide/messages';

type Values = z.infer<typeof changePasswordSchema>;
type Invalid = Partial<Record<keyof Values, boolean>>;

export function SecurityPanel() {
  const [invalid, setInvalid] = useState<Invalid>({});

  const change = useMutation({
    mutationFn: async (values: Values) =>
      unwrap(await authClient.changePassword({ ...values, revokeOtherSessions: true })),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = changePasswordSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      setInvalid({
        currentPassword: Boolean(fieldErrors.currentPassword),
        newPassword: Boolean(fieldErrors.newPassword),
      });
      return;
    }
    setInvalid({});
    change.mutate(parsed.data, { onSuccess: () => form.reset() });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col">
      <FieldGroup className="flex-1">
        {change.error && (
          <Alert variant="destructive">
            <AlertDescription>{change.error.message}</AlertDescription>
          </Alert>
        )}
        <Field data-invalid={invalid.currentPassword}>
          <FieldLabel htmlFor="current-password">{m.settings_current_password()}</FieldLabel>
          <Input
            id="current-password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            aria-invalid={invalid.currentPassword}
            required
          />
          {invalid.currentPassword && <FieldError>{m.auth_error_password_required()}</FieldError>}
        </Field>
        <Field data-invalid={invalid.newPassword}>
          <FieldLabel htmlFor="new-password">{m.settings_new_password()}</FieldLabel>
          <Input
            id="new-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={invalid.newPassword}
            required
          />
          {invalid.newPassword ? (
            <FieldError>{m.auth_error_password_length({ min: PASSWORD_MIN_LENGTH })}</FieldError>
          ) : (
            <FieldDescription>
              {m.auth_password_hint({ min: PASSWORD_MIN_LENGTH })}
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>
      <div className="flex items-center justify-end gap-3 pt-6">
        <p role="status" className="text-muted-foreground text-sm">
          {change.isSuccess && m.settings_password_changed()}
        </p>
        <Button type="submit" disabled={change.isPending}>
          {change.isPending && <Spinner />}
          {m.settings_change_password()}
        </Button>
      </div>
    </form>
  );
}
