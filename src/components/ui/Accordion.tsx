'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface AccordionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export default function Accordion({ title, children, defaultOpen = false }: AccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-earth-200 last:border-b-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-5 text-left group"
        aria-expanded={isOpen}
      >
        <span className="font-medium text-earth-900 pr-4 group-hover:text-sunrise-700 transition-colors">
          {title}
        </span>
        <span
          className={cn(
            'w-8 h-8 flex items-center justify-center rounded-full bg-earth-100 text-earth-600 flex-shrink-0 transition-all',
            'group-hover:bg-sunrise-100 group-hover:text-sunrise-600',
            isOpen && 'bg-sunrise-500 text-white group-hover:bg-sunrise-600 group-hover:text-white'
          )}
        >
          <svg
            className={cn(
              'w-4 h-4 transition-transform duration-300',
              isOpen && 'rotate-180'
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </span>
      </button>

      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-in-out',
          isOpen ? 'max-h-[1000px] opacity-100 pb-5' : 'max-h-0 opacity-0'
        )}
      >
        <div className="text-earth-600 pr-12">{children}</div>
      </div>
    </div>
  );
}
