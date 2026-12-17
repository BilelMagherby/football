import { cn } from '@/utils/cn';

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-[0_0_24px_-4px_rgba(165,240,76,0.6)] shrink-0">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.3">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7l4 3-1.5 5h-5L8 10z" fill="currentColor" stroke="none" />
        </svg>
      </span>
      {!compact && (
        <span className="text-lg font-black tracking-tight text-white">
          Play<span className="text-primary">Match</span>
        </span>
      )}
    </span>
  );
}
