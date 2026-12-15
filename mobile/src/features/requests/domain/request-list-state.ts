type ListState = {
  readonly hasRows: boolean;
  readonly isPending: boolean;
  readonly isError: boolean;
  readonly isFetchNextPageError: boolean;
  readonly isFetching: boolean;
};

export function requestListState(state: ListState) {
  if (!state.hasRows) {
    if (state.isPending || (state.isError && state.isFetching)) return 'loading';
    return state.isError ? 'error' : 'empty';
  }
  if (!state.isError || state.isFetching) return 'ready';
  return state.isFetchNextPageError ? 'page-error' : 'refresh-error';
}
