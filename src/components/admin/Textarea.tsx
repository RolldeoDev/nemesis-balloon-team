// ========================================
// Salt Lake Soaring - Admin Textarea Component
// ========================================

import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <textarea
          ref={ref}
          className={cn(
            'w-full px-4 py-2.5 border rounded-lg transition-colors resize-y min-h-[100px]',
            'focus:outline-none focus:ring-2 focus:ring-sunrise-500 focus:border-transparent',
            error
              ? 'border-red-500 focus:ring-red-500'
              : 'border-earth-300 hover:border-earth-400',
            className
          )}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
export default Textarea;
