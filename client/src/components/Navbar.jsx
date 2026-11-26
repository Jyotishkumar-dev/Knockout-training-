import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, LogIn, LogOut, User, Shield } from 'lucide-react';
import Logo from './Logo';
import Button from './Button';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Programs', path: '/programs' },
  { name: 'Membership', path: '/membership' },
  { name: 'Contact', path: '/contact' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  // Close mobile menu whenever location changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.4)] border-b border-surface-container-high/40">
      <div className="h-20 w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin flex items-center justify-between gap-gutter">
        {/* Brand Logo */}
        <Logo />

        {/* Desktop Navigation */}
        <nav
          className="hidden lg:flex items-center gap-space-lg"
          aria-label="Main Navigation"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `font-heading text-sm uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'text-primary-container font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Actions & User State */}
        <div className="flex items-center gap-space-md">
          {user ? (
            <div className="hidden sm:flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-surface-container border border-surface-container-high text-xs">
                <div className="w-6 h-6 rounded-full bg-primary-container/20 flex items-center justify-center text-primary-fixed">
                  {user.role === 'admin' ? (
                    <Shield className="w-3.5 h-3.5 text-primary-container" />
                  ) : (
                    <User className="w-3.5 h-3.5" />
                  )}
                </div>
                <span className="font-heading font-semibold uppercase tracking-wider text-on-surface">
                  {user.name}
                </span>
                {user.role === 'admin' && (
                  <span className="px-1.5 py-0.5 rounded bg-primary-container text-on-primary-container text-[9px] font-heading font-bold uppercase tracking-wider">
                    Admin
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-error"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </Button>
            </div>
          ) : (
            <>
              <Button
                to="/login"
                variant="secondary"
                size="md"
                className="hidden sm:inline-flex"
              >
                Login
              </Button>

              <Button
                to="/membership"
                variant="primary"
                size="md"
                className="hidden sm:inline-flex"
              >
                Join Now
              </Button>
            </>
          )}

          {/* Mobile hamburger button */}
          <button
            type="button"
            className="lg:hidden p-2 text-on-surface hover:text-primary-container focus:outline-none focus:ring-1 focus:ring-primary-container rounded transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-7 h-7" />
            ) : (
              <Menu className="w-7 h-7" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-20 bottom-0 bg-background/95 backdrop-blur-2xl border-t border-surface-container-high flex flex-col justify-between p-6 overflow-y-auto">
          <nav className="flex flex-col gap-4 pt-4">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `font-heading text-2xl uppercase tracking-wider py-3 border-b border-surface-container-high/50 flex items-center justify-between transition-colors ${
                    isActive
                      ? 'text-primary-container font-bold'
                      : 'text-on-surface hover:text-primary-container'
                  }`
                }
              >
                <span>{item.name}</span>
                <ArrowRight className="w-5 h-5 opacity-50" />
              </NavLink>
            ))}
          </nav>

          {/* Mobile Drawer User / CTA actions */}
          <div className="flex flex-col gap-3 pt-6 border-t border-surface-container-high">
            {user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between p-3 rounded bg-surface-container border border-surface-container-high">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-primary-container" />
                    <span className="font-heading uppercase tracking-wider text-sm font-semibold">
                      {user.name}
                    </span>
                  </div>
                  {user.role === 'admin' && (
                    <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary-container text-[10px] font-heading font-bold uppercase">
                      Admin
                    </span>
                  )}
                </div>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-2 text-error hover:text-error"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout from Session</span>
                </Button>
              </div>
            ) : (
              <>
                <Button
                  to="/membership"
                  variant="primary"
                  size="lg"
                  className="w-full flex items-center justify-center gap-2"
                >
                  <span>Join The Camp Now</span>
                  <ArrowRight className="w-5 h-5" />
                </Button>
                <Button
                  to="/login"
                  variant="secondary"
                  size="lg"
                  className="w-full flex items-center justify-center gap-2"
                >
                  <LogIn className="w-5 h-5" />
                  <span>Login to Account</span>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
