import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Lock, Mail, AlertCircle, Loader2 } from 'lucide-react';
import Logo from '../components/Logo';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        // Priority 1: Administrator accounts route to requested /admin page or default /admin console
        // Priority 2: Regular athletes route to requested athlete page (excluding admin routes) or default /dashboard
        const previousPath = location.state?.from?.pathname;
        let destination;
        if (res.user?.role === 'admin') {
          destination = previousPath && previousPath.startsWith('/admin') ? previousPath : '/admin';
        } else {
          if (previousPath && !previousPath.startsWith('/admin') && previousPath !== '/login' && previousPath !== '/register') {
            destination = previousPath;
          } else {
            destination = '/dashboard';
          }
        }
        navigate(destination, { replace: true });
      } else {
        setErrorMessage(res.error || 'Failed to sign in. Please verify your credentials.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-10rem)] flex items-center justify-center py-8 sm:py-12 px-margin-mobile sm:px-4">
      <div className="w-full max-w-md bg-surface-container-low rounded-2xl p-5 sm:p-8 border border-surface-container-high shadow-2xl relative">
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-primary-container/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
          <Logo showTagline={false} />
          <h1 className="font-heading text-2xl sm:text-3xl uppercase font-bold text-on-surface mt-5 sm:mt-6">
            ATHLETE LOGIN
          </h1>
          <p className="font-sans text-xs text-on-surface-variant mt-1">
            Access your membership status, training passes &amp; records
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-lg bg-error-container/20 border border-error/40 flex items-start gap-3 text-error">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-xs font-sans leading-relaxed">{errorMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-heading text-xs uppercase tracking-wider text-on-surface mb-1">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="athlete@knockout.com"
                className="w-full h-12 pl-10 pr-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block font-heading text-xs uppercase tracking-wider text-on-surface">
                Password
              </label>
              <a
                href="#forgot"
                className="text-xs text-primary font-sans hover:underline"
              >
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-12 pl-10 pr-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="remember"
              className="rounded bg-surface-container border-surface-container-high text-primary-container focus:ring-0 w-4 h-4"
            />
            <label htmlFor="remember" className="text-xs text-on-surface-variant font-sans cursor-pointer">
              Remember my session
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 mt-4"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                <span>Enter The Arena</span>
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-surface-container-high text-center">
          <p className="font-sans text-xs text-on-surface-variant">
            Don't have an athlete account?{' '}
            <Link
              to="/register"
              className="font-heading text-sm uppercase tracking-wider text-primary font-bold hover:underline ml-1"
            >
              Register Now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
