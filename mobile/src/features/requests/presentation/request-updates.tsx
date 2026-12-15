import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { StatusNotice } from '@/features/notifications/presentation/status-notice';
import { listenForChanges } from '../data/request-events';

export function RequestUpdates({ userId }: { userId: string }) {
  const client = useQueryClient();
  const [notice, setNotice] = useState<{ id: number; sequence: number }>();
  const dismiss = useCallback(() => setNotice(undefined), []);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let sequence = 0;
    function sync() {
      if (AppState.currentState !== 'active') {
        stop?.();
        stop = undefined;
        dismiss();
        return;
      }
      stop ??= listenForChanges((id) => {
        void client.invalidateQueries({
          queryKey: ['requests', userId],
          predicate: ({ queryKey }) =>
            id === undefined || queryKey[2] === 'list' || queryKey[3] === id,
        });
        if (id !== undefined) setNotice({ id, sequence: ++sequence });
      });
    }
    const listener = AppState.addEventListener('change', sync);
    sync();
    return () => {
      listener.remove();
      stop?.();
    };
  }, [client, userId, dismiss]);
  return notice ? (
    <StatusNotice key={notice.sequence} userId={userId} requestId={notice.id} dismiss={dismiss} />
  ) : null;
}
