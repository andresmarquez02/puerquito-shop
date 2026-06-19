import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const alertVariants = cva(
  'relative w-full rounded-lg border p-4 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg~*]:pl-7',
  {
    variants: {
      variant: {
        default: 'bg-background text-foreground',
        destructive: 'border-destructive/50 text-destructive [&>svg]:text-destructive',
        warning: 'border-amber-500/50 text-amber-800 bg-amber-50 dark:bg-amber-950 dark:text-amber-200',
        info: 'border-blue-500/50 text-blue-800 bg-blue-50 dark:bg-blue-950 dark:text-blue-200',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(({ className, variant, ...p }, ref) => (
  <div ref={ref} role="alert" className={cn(alertVariants({ variant }), className)} {...p} />
));
Alert.displayName = 'Alert';

export const AlertTitle = ({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h5 className={cn('mb-1 font-medium leading-none tracking-tight', className)} {...p} />
);
export const AlertDescription = ({ className, ...p }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <div className={cn('text-sm [&_p]:leading-relaxed', className)} {...p} />
);
