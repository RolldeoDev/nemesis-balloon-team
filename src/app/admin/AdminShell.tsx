'use client';

// ========================================
// Salt Lake Soaring - Admin Shell
// ========================================

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';

interface User {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: string;
}

const navItems = [
  { label: 'Dashboard', href: '/admin', adminOnly: false },
  { label: 'FAQs', href: '/admin/faqs', adminOnly: false },
  { label: 'Pilots', href: '/admin/pilots', adminOnly: false },
  { label: 'Services', href: '/admin/services', adminOnly: false },
  { label: 'Fleet', href: '/admin/fleet', adminOnly: false },
  { label: 'Gallery', href: '/admin/gallery', adminOnly: false },
  { label: 'Testimonials', href: '/admin/testimonials', adminOnly: false },
  { label: 'Locations', href: '/admin/locations', adminOnly: false },
  { label: 'Blurbs', href: '/admin/blurbs', adminOnly: false },
  { label: 'Settings', href: '/admin/settings', adminOnly: false },
  { label: 'Users', href: '/admin/users', adminOnly: true },
];

export default function AdminShell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);

  async function handleLogout() {
    setLoggingOut(true);
    await signOut({ callbackUrl: '/admin/login' });
  }

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [isSidebarOpen]);

  // Handle escape key to close mobile sidebar
  useEffect(() => {
    if (!isSidebarOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSidebarOpen(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isSidebarOpen]);

  // Focus trap for mobile sidebar accessibility
  useEffect(() => {
    if (!isSidebarOpen) return;

    const sidebar = sidebarRef.current;
    if (!sidebar) return;

    const focusableElements = sidebar.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    // Focus the close button when sidebar opens
    firstElement?.focus();

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement?.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement?.focus();
      }
    };

    sidebar.addEventListener('keydown', handleTab);
    return () => sidebar.removeEventListener('keydown', handleTab);
  }, [isSidebarOpen]);

  return (
    <div className="min-h-screen bg-earth-100">
      {/* Mobile Header - visible only on mobile */}
      <header className="md:hidden sticky top-0 z-40 bg-earth-900 text-white border-b border-earth-700">
        <div className="flex items-center justify-between h-14 px-4">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-earth-800 transition-colors -ml-2"
            aria-label="Open navigation menu"
            aria-expanded={isSidebarOpen}
            aria-controls="admin-sidebar"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-sm font-heading font-bold">Salt Lake Soaring</h1>
          <div className="w-10" />
        </div>
        <div className="h-0.5 bg-gradient-to-r from-sunrise-400 via-sunrise-500 to-coral-400" />
      </header>

      {/* Mobile Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-earth-900/60 backdrop-blur-sm z-50 transition-opacity duration-300 md:hidden',
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden="true"
      />

      <div className="flex">
        {/* Sidebar - fixed on desktop, slide-out drawer on mobile */}
        <aside
          id="admin-sidebar"
          ref={sidebarRef}
          role={isSidebarOpen ? 'dialog' : undefined}
          aria-modal={isSidebarOpen ? 'true' : undefined}
          aria-label="Navigation menu"
          className={cn(
            'fixed md:static top-0 left-0 bottom-0 w-64 bg-earth-900 text-white flex flex-col z-50',
            'transition-transform duration-500 ease-out md:translate-x-0',
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {/* Close button - mobile only */}
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full hover:bg-earth-800 transition-colors z-10"
            aria-label="Close navigation"
          >
            <svg className="w-5 h-5 text-earth-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="p-6 border-b border-earth-700">
            <h1 className="text-xl font-heading font-bold">Salt Lake Soaring</h1>
            <p className="text-earth-400 text-sm mt-1">Admin Panel</p>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems
              .filter((item) => !item.adminOnly || user.role === 'admin')
              .map((item) => {
                const isActive = pathname === item.href ||
                  (item.href !== '/admin' && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={cn(
                      'block px-4 py-2.5 rounded-lg transition-colors',
                      isActive
                        ? 'bg-sunrise-600 text-white'
                        : 'text-earth-300 hover:bg-earth-800 hover:text-white'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
          </nav>

          <div className="p-4 border-t border-earth-700">
            <div className="px-4 py-2 mb-2">
              <p className="text-sm font-medium text-white">{user.name || 'Admin'}</p>
              <p className="text-xs text-earth-400">{user.email}</p>
              <p className="text-xs text-earth-500 capitalize">{user.role || 'admin'}</p>
            </div>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full px-4 py-2 text-left text-earth-300 hover:bg-earth-800 hover:text-white rounded-lg transition-colors disabled:opacity-50"
            >
              {loggingOut ? 'Signing out...' : 'Sign Out'}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto min-h-screen">
          <div className="p-4 md:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
