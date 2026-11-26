import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Phone, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import Button from '../components/Button';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // UI placeholder for Phase 2 (Authentication implementation happens in Phase 5)
    alert('User registration API will be integrated in Phase 5. Layout & Navigation verified!');
  };

  return (
    <div className="w-full min-h-[calc(100vh-10rem)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-surface-container-low rounded-2xl p-8 border border-surface-container-high shadow-2xl relative">
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-primary-container/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col items-center text-center mb-8">
          <Logo showTagline={false} />
          <h1 className="font-heading text-3xl uppercase font-bold text-on-surface mt-6">
            ATHLETE REGISTRATION
          </h1>
          <p className="font-sans text-xs text-on-surface-variant mt-1">
            Create your account to unlock memberships &amp; arena facilities
          </p>
        </div>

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
              className="w-full flex items-center justify-center gap-2"
            >
              <span>Create Athlete Account</span>
              <ArrowRight className="w-5 h-5" />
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
