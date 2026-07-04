import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="flex flex-col gap-sp-2">
        {label && (
          <label
            htmlFor={inputId}
            className="text-caption font-medium text-text-secondary"
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            'h-9 w-full rounded border bg-bg-inset px-sp-3 text-small text-text-primary',
            'placeholder:text-text-tertiary',
            'border-border-default',
            'transition-all duration-150',
            'focus:outline-none focus:border-accent-primary focus:ring-3 focus:ring-accent-primary/12',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error && 'border-error focus:border-error focus:ring-error/12',
            className
          )}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-hint` : undefined}
          aria-invalid={!!error}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="text-micro text-error">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${inputId}-hint`} className="text-micro text-text-tertiary">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="flex flex-col gap-sp-2">
        {label && (
          <label htmlFor={inputId} className="text-caption font-medium text-text-secondary">
            {label}
          </label>
        )}
        <textarea
          id={inputId}
          ref={ref}
          className={cn(
            'w-full rounded border bg-bg-inset px-sp-3 py-sp-2 text-small text-text-primary',
            'placeholder:text-text-tertiary',
            'border-border-default',
            'transition-all duration-150',
            'focus:outline-none focus:border-accent-primary focus:ring-3 focus:ring-accent-primary/12',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'resize-y min-h-[80px]',
            error && 'border-error focus:border-error focus:ring-error/12',
            className
          )}
          {...props}
        />
        {error && <p className="text-micro text-error">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { Input, Textarea };
