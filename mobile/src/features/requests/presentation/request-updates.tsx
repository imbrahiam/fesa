import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { listenForChanges } from '../data/request-events';

export function RequestUpdates({ userId }: { userId: string }) {
  const client = useQueryClient();
  useEffect(() => {
    let stop: (() => void) | undefined;
    function sync() {
      if (AppState.currentState !== 'active') {
        stop?.();
        stop = undefined;
        return;
      }
      stop ??= listenForChanges((id) => {
        void client.invalidateQueries({
          queryKey: ['requests', userId],
          predicate: ({ queryKey }) =>
            id === undefined || queryKey[2] === 'list' || queryKey[3] === id,
        });
      });
    }
    const listener = AppState.addEventListener('change', sync);
    sync();
    return () => {
      listener.remove();
      stop?.();
    };
  }, [client, userId]);
  return null;
}
