import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  // Base: all buttons share these styles
  'inline-flex items-center justify-center gap-sp-2 whitespace-nowrap rounded text-small font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-root disabled:pointer-events-none disabled:opacity-40 select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-accent-primary text-text-inverse hover:bg-accent-primary-hover active:scale-[0.98]',
        secondary:
          'border border-border-default bg-transparent text-text-primary hover:bg-bg-surface-hover active:scale-[0.98]',
        ghost:
          'bg-transparent text-text-secondary hover:bg-bg-surface-hover hover:text-text-primary active:scale-[0.98]',
        destructive:
          'bg-error text-white hover:bg-error/90 active:scale-[0.98]',
        link:
          'text-accent-primary underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-sp-3 text-micro',
        default: 'h-9 px-sp-3',
        lg: 'h-10 px-sp-4 text-body',
        icon: 'h-8 w-8 rounded',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg
            className="h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
