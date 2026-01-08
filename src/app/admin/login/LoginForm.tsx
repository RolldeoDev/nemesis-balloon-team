'use client';

// ========================================
// Salt Lake Soaring - Login Form Component
// ========================================

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';

/**
 * Validates that a callback URL is safe (relative path only, no open redirect)
 * Uses URL parsing for robust validation against various bypass techniques
 */
function getSafeCallbackUrl(url: string | null): string {
  const defaultUrl = '/admin';
  if (!url) return defaultUrl;

  try {
    // Use URL parsing to robustly validate the callback
    // By providing a base URL, we can detect if the input tries to change the host
    const parsed = new URL(url, 'http://localhost');

    // If the host changed, it's an absolute URL (attack attempt)
    if (parsed.host !== 'localhost') {
      return defaultUrl;
    }

    // If the protocol changed (javascript:, data:, etc), reject it
    if (parsed.protocol !== 'http:') {
      return defaultUrl;
    }

    // Only allow paths under /admin for extra safety
    if (!parsed.pathname.startsWith('/admin')) {
      return defaultUrl;
    }

    // Return just the path components (no host/protocol)
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    // If URL parsing fails entirely, reject the input
    return defaultUrl;
  }
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get('callbackUrl'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Invalid email or password');
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-earth-700 mb-2">
          Email
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          className="w-full px-4 py-3 border border-earth-300 rounded-lg focus:ring-2 focus:ring-sunrise-500 focus:border-transparent transition-colors"
          placeholder="admin@saltlakesoaring.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-earth-700 mb-2">
          Password
        </label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          className="w-full px-4 py-3 border border-earth-300 rounded-lg focus:ring-2 focus:ring-sunrise-500 focus:border-transparent transition-colors"
          placeholder="Enter your password"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-sunrise-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-sunrise-700 focus:ring-2 focus:ring-sunrise-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}
