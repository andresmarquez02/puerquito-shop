import { formatBsd, formatUsd } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

interface Props {
  priceUsd: number;
  effectiveRate: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function PriceDisplay({ priceUsd, effectiveRate, className, size = 'md' }: Props) {
  const bs = priceUsd * effectiveRate;
  return (
    <div className={cn('flex flex-col leading-tight', className)}>
      <span
        className={cn(
          'font-bold text-primary',
          size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-lg',
        )}
      >
        {formatUsd(priceUsd)}
      </span>
      <span className={cn('text-muted-foreground', size === 'lg' ? 'text-base' : 'text-xs')}>
        {formatBsd(bs)}
      </span>
    </div>
  );
}
