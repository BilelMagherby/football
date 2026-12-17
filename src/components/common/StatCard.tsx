import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Card } from './Primitives';

export function StatCard({
  label,
  value,
  sub,
  icon,
  accent,
  className,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
  accent?: boolean;
  className?: string;
}) {
  return (
    <Card className={cn('p-5 flex items-start justify-between gap-3', accent && 'border-primary/35 bg-primary/5', className)}>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted truncate">{label}</p>
        <p className="text-2xl font-extrabold text-white mt-1.5 tracking-tight">{value}</p>
        {sub && <p className="text-xs text-primary mt-1 truncate">{sub}</p>}
      </div>
      <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center shrink-0', accent ? 'bg-primary text-primary-foreground' : 'bg-surface-3 text-primary')}>
        {icon}
      </div>
    </Card>
  );
}
