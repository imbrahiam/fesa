import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { type FormEvent, useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { unwrap } from '@/features/auth/auth.errors';
import { authKeys } from '@/features/auth/auth.queries';
import { profileSchema, type SessionUser } from '@/features/auth/auth.schema';
import { roleLabels } from '@/features/dashboard/navigation';
import { authClient } from '@/lib/auth-client';
import { m } from '@/paraglide/messages';

export function ProfilePanel({ user }: { user: SessionUser }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [invalid, setInvalid] = useState(false);

  const save = useMutation({
    mutationFn: async (name: string) => unwrap(await authClient.updateUser({ name })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authKeys.session });
      // The panel reads the user from the route context, which only a new load refreshes.
      await router.invalidate();
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = profileSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setInvalid(!parsed.success);
    if (parsed.success) save.mutate(parsed.data.name);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col">
      <FieldGroup className="flex-1">
        {save.error && (
          <Alert variant="destructive">
            <AlertDescription>{save.error.message}</AlertDescription>
          </Alert>
        )}
        <Field data-invalid={invalid}>
          <FieldLabel htmlFor="profile-name">{m.auth_name()}</FieldLabel>
          <Input
            id="profile-name"
            name="name"
            autoComplete="name"
            defaultValue={user.name}
            aria-invalid={invalid}
            required
          />
          {invalid && <FieldError>{m.auth_error_name()}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor="profile-email">{m.auth_email()}</FieldLabel>
          <Input id="profile-email" type="email" value={user.email} readOnly disabled />
          <FieldDescription>{m.settings_email_hint()}</FieldDescription>
        </Field>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">{m.settings_role()}</span>
          <Badge variant="secondary">{roleLabels[user.role]()}</Badge>
        </div>
      </FieldGroup>
      <div className="flex items-center justify-end gap-3 pt-6">
        <p role="status" className="text-muted-foreground text-sm">
          {save.isSuccess && m.settings_saved()}
        </p>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending && <Spinner />}
          {m.settings_save()}
        </Button>
      </div>
    </form>
  );
}
