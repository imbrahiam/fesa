import { createContext, type Dispatch, type ReactNode, useContext, useReducer } from 'react';
import {
  emptyDraft,
  type RequestDraft,
  type RequestDraftAction,
  requestDraftReducer,
} from '../domain/request-draft';

type DraftContext = {
  readonly draft: RequestDraft;
  readonly dispatch: Dispatch<RequestDraftAction>;
};

const Context = createContext<DraftContext | null>(null);

/** Holds the request being built while the app is open; it is never stored or sent until submit. */
export function RequestDraftProvider({ children }: { readonly children: ReactNode }) {
  const [draft, dispatch] = useReducer(requestDraftReducer, emptyDraft);
  return <Context value={{ draft, dispatch }}>{children}</Context>;
}

export function useRequestDraft(): DraftContext {
  const context = useContext(Context);
  if (!context) throw new Error('useRequestDraft must be used inside RequestDraftProvider');
  return context;
}
