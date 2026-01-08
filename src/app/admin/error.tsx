'use client';

// ========================================
// Salt Lake Soaring - Admin Error Boundary
// ========================================

import { useEffect } from 'react';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error for debugging
    console.error('Admin error:', error);
  }, [error]);

  // Check if this is a database configuration error
  // Only expose database-specific details in development to avoid information disclosure
  const isDev = process.env.NODE_ENV === 'development';
  const isDatabaseError =
    isDev &&
    (error.message?.includes('Database is not configured') ||
      error.message?.includes('DATABASE_URL') ||
      error.message?.includes('prisma'));

  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <h2 className="text-xl font-heading font-bold text-earth-900 mb-2">
          {isDatabaseError ? 'Database Unavailable' : 'Something went wrong'}
        </h2>

        <p className="text-earth-600 mb-6">
          {isDatabaseError
            ? 'The database connection could not be established. Please check that the DATABASE_URL environment variable is configured correctly.'
            : 'An unexpected error occurred. Please try again or contact support if the problem persists.'}
        </p>

        <div className="space-y-3">
          <button
            onClick={reset}
            className="w-full bg-sunrise-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-sunrise-700 focus:ring-2 focus:ring-sunrise-500 focus:ring-offset-2 transition-colors"
          >
            Try again
          </button>

          <a
            href="/admin"
            className="block w-full bg-earth-100 text-earth-700 py-3 px-4 rounded-lg font-medium hover:bg-earth-200 transition-colors"
          >
            Return to Dashboard
          </a>
        </div>

        {process.env.NODE_ENV === 'development' && (
          <details className="mt-6 text-left">
            <summary className="text-sm text-earth-500 cursor-pointer hover:text-earth-700">
              Error details (development only)
            </summary>
            <pre className="mt-2 p-3 bg-earth-100 rounded-lg text-xs text-earth-700 overflow-auto">
              {error.message}
              {error.stack && `\n\n${error.stack}`}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}
