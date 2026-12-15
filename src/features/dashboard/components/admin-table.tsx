import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Empty, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { AdminSearch } from '@/features/users/users.schema';
import { m } from '@/paraglide/messages';
import { modules } from '../navigation';
import { PageHeader } from './page-header';

export function AdminTable({
  area,
  search,
  change,
  hasNext,
  create,
  children,
  empty,
}: {
  area: 'products' | 'customers' | 'users';
  search: AdminSearch;
  change: (s: AdminSearch) => void;
  hasNext: boolean;
  create?: ReactNode;
  children: ReactNode;
  empty: boolean;
}) {
  const page = search.page ?? 1;
  return (
    <>
      <PageHeader
        title={modules[area].label()}
        description={modules[area].description()}
        actions={create}
      />
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          change({ q: String(new FormData(e.currentTarget).get('q') ?? '').trim() || undefined });
        }}
      >
        <Input
          key={search.q}
          name="q"
          maxLength={150}
          defaultValue={search.q}
          aria-label={m.catalog_search_submit()}
          placeholder={m.catalog_search_submit()}
        />
        <Button variant="outline">{m.catalog_search_submit()}</Button>
      </form>
      {empty ? (
        <Empty>
          <EmptyTitle>{m.admin_empty()}</EmptyTitle>
          <Button variant="outline" onClick={() => change({})}>
            {m.catalog_search_clear()}
          </Button>
        </Empty>
      ) : (
        <table aria-label={modules[area].label()} className="w-full table-fixed text-left text-sm">
          <tbody className="divide-y">{children}</tbody>
        </table>
      )}
      {(page > 1 || hasNext) && (
        <div className="flex justify-between">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => change({ ...search, page: page - 1 })}
          >
            {m.catalog_previous()}
          </Button>
          <Button
            variant="outline"
            disabled={!hasNext}
            onClick={() => change({ ...search, page: page + 1 })}
          >
            {m.catalog_next()}
          </Button>
        </div>
      )}
    </>
  );
}

export function AdminDialog({
  label,
  title,
  save,
  children,
}: {
  label: string;
  title: string;
  save: (form: FormData) => Promise<{ error: string | null }>;
  children?: (error: string | null) => ReactNode;
}) {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!busy) {
          setError(null);
          setOpen(v);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{label}</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const data = new FormData(e.currentTarget);
            setBusy(true);
            try {
              const result = await save(data);
              setError(result.error);
              if (!result.error) {
                await Promise.all(
                  ['admin', 'catalog', 'requests'].map((key) =>
                    client.invalidateQueries({ queryKey: [key] }),
                  ),
                );
                setOpen(false);
              }
            } catch {
              setError('failed');
            } finally {
              setBusy(false);
            }
          }}
        >
          {children?.(error)}
          {error && (
            <FieldError role="alert">
              {error === 'linked'
                ? m.admin_linked()
                : error === 'self'
                  ? m.admin_self()
                  : error === 'failed'
                    ? m.admin_failed()
                    : m.admin_invalid()}
            </FieldError>
          )}
          <Button disabled={busy} type="submit">
            {m.settings_save()}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function TextField({
  name,
  label,
  value,
  error,
  price = false,
}: {
  name: string;
  label: string;
  value?: string | number | null | undefined;
  error: string | null;
  price?: boolean;
}) {
  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        id={name}
        name={name}
        defaultValue={value ?? ''}
        type={price ? 'number' : 'text'}
        min={price ? 0 : undefined}
        step={price ? 0.01 : undefined}
        required={price}
        aria-invalid={error === name}
      />
      {error === name && (
        <FieldError>
          {name === 'sku' || name === 'taxId' ? m.admin_unique() : m.admin_invalid()}
        </FieldError>
      )}
    </Field>
  );
}
export function Choice({
  name,
  label,
  options,
  initial,
  error,
  onChange,
}: {
  name: string;
  label: string;
  options: ReadonlyArray<{ id: string | number; name: string }>;
  initial?: string | number | null | undefined;
  error: string | null;
  onChange?: (value: string) => void;
}) {
  const [value, setValue] = useState(String(initial ?? ''));
  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <input type="hidden" name={name} value={value} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button id={name} type="button" variant="outline" className="justify-between truncate">
            {options.find((o) => String(o.id) === value)?.name ?? m.admin_choose()} ▾
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="max-h-60 overflow-y-auto">
          {options.map((o) => (
            <DropdownMenuItem
              key={o.id}
              onSelect={() => {
                setValue(String(o.id));
                onChange?.(String(o.id));
              }}
            >
              {o.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {error === name && <FieldError>{m.admin_invalid()}</FieldError>}
    </Field>
  );
}
