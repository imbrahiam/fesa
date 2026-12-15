import { router } from 'expo-router';
import { Button } from '@/components/ui/button';
import { m } from '@/paraglide/messages';
import { useRequestDraft } from '../data/request-draft-provider';

/** The way back to the request being built; absent while it is empty. */
export function RequestDraftButton({ variant }: { readonly variant: 'primary' | 'secondary' }) {
  const { draft } = useRequestDraft();
  if (draft.lines.length === 0) return null;
  return (
    <Button
      label={m.mobile_request_open_draft()}
      count={draft.lines.length}
      variant={variant}
      onPress={() => router.push('/requests/new')}
    />
  );
}
