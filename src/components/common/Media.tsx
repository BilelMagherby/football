import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn, initials } from '@/utils/cn';
import { FALLBACK_IMAGE } from '@/data/mock/assets';

export function Avatar({
  src,
  name,
  size = 'md',
  className,
}: {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const sizes = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };
  if (!src || broken) {
    return (
      <div
        className={cn(
          'rounded-full bg-primary/20 border border-primary/35 text-primary font-bold flex items-center justify-center shrink-0 select-none',
          sizes[size],
          className,
        )}
      >
        {initials(name)}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      onError={() => setBroken(true)}
      className={cn('rounded-full object-cover border border-white/15 shrink-0 bg-surface-2', sizes[size], className)}
    />
  );
}

export function SafeImage({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [url, setUrl] = useState(src || FALLBACK_IMAGE);
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setUrl(FALLBACK_IMAGE)}
      className={cn('object-cover bg-surface-2', className)}
    />
  );
}

export function RatingStars({
  value,
  size = 14,
  interactive,
  onChange,
}: {
  value: number;
  size?: number;
  interactive?: boolean;
  onChange?: (n: number) => void;
}) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(n)}
          className={cn('transition-transform', interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default')}
          aria-label={`${n} stars`}
        >
          <Star
            size={size}
            className={cn(n <= Math.round(value) ? 'fill-primary text-primary' : 'text-white/20')}
          />
        </button>
      ))}
    </div>
  );
}
