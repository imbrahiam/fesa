import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { m } from '@/paraglide/messages';
import { canTransition } from '../request-status';
import { changeRequestStatus } from '../requests.functions';
import { staffDetail } from '../requests.queries';
import { type RequestStatus, requestStatuses } from '../requests.schema';

export const statusText = {
  pending: m.request_status_pending,
  in_review: m.request_status_in_review,
  quoted: m.request_status_quoted,
  confirmed: m.request_status_confirmed,
  dispatched: m.request_status_dispatched,
  delivered: m.request_status_delivered,
  cancelled: m.request_status_cancelled,
};
export const dateText = new Intl.DateTimeFormat('es-DO', {
  timeZone: 'America/Santo_Domingo',
  dateStyle: 'medium',
  timeStyle: 'short',
});
export function RequestSheet({ id, close }: { id: number; close: () => void }) {
  const client = useQueryClient();
  const { data, isPending } = useQuery(staffDetail(id));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const action = useMutation({
    mutationFn: (to: RequestStatus) => changeRequestStatus({ data: { requestId: id, note, to } }),
    onSuccess: async (result) => {
      if (result.ok) {
        setNote('');
        setError('');
      } else setError(m.sales_changed());
      await client.invalidateQueries({ queryKey: ['requests'] });
    },
    onError: () => setError(m.sales_failed()),
  });
  const targets = data
    ? requestStatuses.filter((to) => canTransition(data.status, to, 'sales', data.type))
    : [];
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{data?.reference ?? m.sales_reference()}</SheetTitle>
          <SheetDescription>{data ? statusText[data.status]() : m.sales_detail()}</SheetDescription>
        </SheetHeader>
        <div className="space-y-6 px-4 pb-6">
          {isPending ? (
            <Skeleton className="h-32" />
          ) : !data ? (
            <p role="alert">{m.sales_failed()}</p>
          ) : (
            <>
              <ul className="divide-y">
                {data.items.map((line) => (
                  <li className="flex justify-between gap-2 py-2 text-sm" key={line.productId}>
                    {line.productName}
                    <strong>×{line.quantity}</strong>
                  </li>
                ))}
              </ul>
              {data.comment && <p className="break-words text-sm">{data.comment}</p>}
              <h3 className="font-semibold">{m.mobile_request_history()}</h3>
              <ol className="space-y-3">
                {data.history.map((event) => (
                  <li key={event.createdAt} className="border-l-2 pl-3 text-sm">
                    <strong>
                      {event.fromStatus && <>{statusText[event.fromStatus]()} → </>}
                      {statusText[event.toStatus]()}
                    </strong>
                    <p className="text-muted-foreground">
                      {event.changedByName} · {dateText.format(new Date(event.createdAt))}
                    </p>
                    <p className="break-words">{event.note}</p>
                  </li>
                ))}
              </ol>
              {targets.length > 0 && (
                <Field>
                  <FieldLabel htmlFor="note">{m.sales_note()}</FieldLabel>
                  <Input
                    id="note"
                    required
                    maxLength={500}
                    value={note}
                    disabled={action.isPending}
                    onChange={(e) => {
                      setNote(e.target.value);
                      setError('');
                    }}
                  />
                  {targets.map((to) => (
                    <Button
                      key={to}
                      variant={to === 'cancelled' ? 'outline' : 'default'}
                      disabled={action.isPending}
                      onClick={() => {
                        if (!note.trim()) return setError(m.sales_required());
                        action.mutate(to);
                      }}
                    >
                      {m.sales_move({ state: statusText[to]() })}
                    </Button>
                  ))}
                </Field>
              )}
              {error && <FieldError>{error}</FieldError>}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
