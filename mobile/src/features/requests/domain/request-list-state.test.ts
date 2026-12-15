import { expect, it } from 'vitest';
import { requestListState } from './request-list-state';

const idle = {
  hasRows: false,
  isPending: false,
  isError: false,
  isFetchNextPageError: false,
  isFetching: false,
};

it('distinguishes loading, empty and initial failure without rows', () => {
  expect(requestListState({ ...idle, isPending: true })).toBe('loading');
  expect(requestListState(idle)).toBe('empty');
  expect(requestListState({ ...idle, isError: true })).toBe('error');
});

it('keeps existing rows and retries only the failed operation', () => {
  const failed = { ...idle, hasRows: true, isError: true };
  expect(requestListState(failed)).toBe('refresh-error');
  expect(requestListState({ ...failed, isFetchNextPageError: true })).toBe('page-error');
  expect(requestListState({ ...failed, isFetching: true })).toBe('ready');
  expect(requestListState({ ...idle, hasRows: true })).toBe('ready');
});
