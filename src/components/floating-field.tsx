import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { type ComponentProps, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { m } from '@/paraglide/messages';

type FloatingFieldProps = Omit<ComponentProps<typeof Input>, 'placeholder' | 'id'> & {
  id: string;
  label: string;
  /** Shown under the field, and announced, when the value was refused. */
  error?: string | undefined;
  hint?: string | undefined;
};

/**
 * A tall field whose label starts as the placeholder and rises once there is focus or a value.
 * A password field gets a show and hide control.
 */
export function FloatingField({
  id,
  label,
  error,
  hint,
  type,
  className,
  ...props
}: FloatingFieldProps) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const note = error ?? hint;

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <Input
          id={id}
          type={isPassword && revealed ? 'text' : type}
          // A blank placeholder is what lets CSS tell an empty field from a filled one.
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={cn(
            'peer h-14 rounded-2xl border-transparent bg-muted/60 px-4 pt-5 pb-1 text-base shadow-none transition-colors hover:bg-muted focus-visible:bg-background md:text-base',
            isPassword && 'pr-12',
            className,
          )}
          {...props}
        />
        <Label
          htmlFor={id}
          className="pointer-events-none absolute top-1/2 left-4 origin-left -translate-y-1/2 font-normal text-base text-muted-foreground transition-all duration-150 peer-focus:top-4 peer-focus:text-xs peer-autofill:top-4 peer-autofill:text-xs peer-[:not(:placeholder-shown)]:top-4 peer-[:not(:placeholder-shown)]:text-xs"
        >
          {label}
        </Label>
        {isPassword && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={revealed ? m.auth_hide_password() : m.auth_show_password()}
            aria-pressed={revealed}
            onClick={() => setRevealed((value) => !value)}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full text-muted-foreground"
          >
            {revealed ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
        )}
      </div>
      {note && (
        <p
          id={`${id}-note`}
          role={error ? 'alert' : undefined}
          className={cn('px-4 text-sm', error ? 'text-destructive' : 'text-muted-foreground')}
        >
          {note}
        </p>
      )}
    </div>
  );
}
