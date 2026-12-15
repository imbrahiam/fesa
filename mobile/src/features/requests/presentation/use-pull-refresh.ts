import { useState } from 'react';

// RefreshControl changes the native scroll inset. Only a pull gesture should move the list.
export function usePullRefresh(refetch: (options: { cancelRefetch: false }) => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);
  async function onRefresh() {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await refetch({ cancelRefetch: false });
    } finally {
      setRefreshing(false);
    }
  }
  return { refreshing, onRefresh };
}
