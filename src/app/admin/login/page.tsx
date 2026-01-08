// ========================================
// Salt Lake Soaring - Admin Login Page
// ========================================

import LoginForm from './LoginForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-earth-900 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-heading font-bold text-earth-900">
              Salt Lake Soaring
            </h1>
            <p className="text-earth-600 mt-2">Admin Login</p>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
