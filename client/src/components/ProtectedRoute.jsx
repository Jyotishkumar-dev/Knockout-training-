import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, ShieldAlert } from 'lucide-react';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-primary-container animate-spin" />
        <span className="font-heading text-xs uppercase tracking-wider text-on-surface-variant">
          Authenticating Arena Session...
        </span>
      </div>
    );
  }

  // Not logged in -> Redirect to login with return path
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Admin route required but user is not admin
  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full bg-error-container/20 border border-error/40 flex items-center justify-center text-error mb-4 shadow-[0_0_20px_rgba(227,27,35,0.3)]">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="font-heading text-2xl uppercase font-bold text-on-surface mb-2">
          Restricted Arena Command
        </h1>
        <p className="font-sans text-xs text-on-surface-variant leading-relaxed mb-6">
          Access to this terminal requires verified administrative privileges. Your authenticated account (<strong>{user.email}</strong>) does not have authorization to view this resource.
        </p>
        <div className="flex gap-4">
          <Link
            to="/dashboard"
            className="px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-colors"
          >
            My Athlete Dashboard
          </Link>
          <Link
            to="/"
            className="px-5 py-2.5 rounded bg-surface-container font-heading text-xs uppercase tracking-wider text-on-surface hover:text-primary-container transition-colors font-semibold"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
