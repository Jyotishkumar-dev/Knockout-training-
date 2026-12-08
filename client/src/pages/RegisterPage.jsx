import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import Logo from '../components/Logo';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register(formData);
      if (res.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setErrorMessage(res.error || 'Registration failed. Please review your details.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred during registration.');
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
            ATHLETE REGISTRATION
          </h1>
          <p className="font-sans text-xs text-on-surface-variant mt-1">
            Create your account to unlock memberships &amp; arena facilities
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
              Full Name *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Marcus Vance"
                className="w-full h-12 pl-10 pr-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block font-heading text-xs uppercase tracking-wider text-on-surface mb-1">
              Email Address *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="athlete@knockout.com"
                className="w-full h-12 pl-10 pr-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block font-heading text-xs uppercase tracking-wider text-on-surface mb-1">
              Phone Number
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                <Phone className="w-4 h-4" />
              </div>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="+91 98765 43210"
                className="w-full h-12 pl-10 pr-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block font-heading text-xs uppercase tracking-wider text-on-surface mb-1">
              Password *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                minLength={6}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder="Minimum 6 characters"
                className="w-full h-12 pl-10 pr-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
              />
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Enrolling Athlete...</span>
                </>
              ) : (
                <>
                  <span>Create Athlete Account</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
          </div>
        </form>

        <div className="mt-6 pt-6 border-t border-surface-container-high text-center">
          <p className="font-sans text-xs text-on-surface-variant">
            Already registered with Knockout Training?{' '}
            <Link
              to="/login"
              className="font-heading text-sm uppercase tracking-wider text-primary font-bold hover:underline ml-1"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
