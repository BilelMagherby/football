import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/utils/cn';

export function Switch({
  checked,
  onCheckedChange,
  disabled,
  className,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <SwitchPrimitive.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      className={cn(
        'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-white/10 transition-colors data-[state=checked]:bg-primary data-[state=unchecked]:bg-surface-3 disabled:opacity-50',
        className,
      )}
    >
      <SwitchPrimitive.Thumb className="pointer-events-none block h-4 w-4 rounded-full bg-white data-[state=checked]:bg-primary-foreground shadow-sm transition-transform ltr:data-[state=checked]:translate-x-5 ltr:data-[state=unchecked]:translate-x-1 rtl:data-[state=checked]:-translate-x-5 rtl:data-[state=unchecked]:-translate-x-1" />
    </SwitchPrimitive.Root>
  );
}
