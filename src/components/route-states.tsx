import { type ErrorComponentProps, Link, useRouter } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import { m } from '@/paraglide/messages';

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Empty className="min-h-[60svh]">
      <EmptyHeader>
        <EmptyTitle>{m.error_title()}</EmptyTitle>
        <EmptyDescription>{m.error_description()}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          onClick={() => {
            reset();
            void router.invalidate();
          }}
        >
          {m.error_retry()}
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function RouteNotFound() {
  return (
    <Empty className="min-h-[60svh]">
      <EmptyHeader>
        <EmptyTitle>{m.not_found_title()}</EmptyTitle>
        <EmptyDescription>{m.not_found_description()}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link to="/">{m.not_found_back()}</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
