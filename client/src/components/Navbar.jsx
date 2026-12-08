import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, LogIn, LogOut, User, Shield } from 'lucide-react';
import Logo from './Logo';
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

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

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
    <>
      <header className="fixed top-0 inset-x-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.4)] border-b border-surface-container-high/40">
        <div className="h-20 w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin flex items-center justify-between gap-2 sm:gap-gutter">
          {/* Brand Logo */}
          <Logo />

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-space-lg shrink-0"
            aria-label="Main Navigation"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `font-heading text-sm uppercase tracking-wider transition-colors whitespace-nowrap ${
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
          <div className="flex items-center gap-2 sm:gap-space-md shrink-0">
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-2.5 lg:px-3 py-1.5 rounded bg-surface-container border border-surface-container-high text-xs hover:border-primary-container transition-colors max-w-[180px] xl:max-w-none"
                  title="Open Athlete Dashboard"
                >
                  <div className="w-6 h-6 rounded-full bg-primary-container/20 flex items-center justify-center text-primary-fixed overflow-hidden border border-surface-container-highest shrink-0">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                    ) : user.role === 'admin' ? (
                      <Shield className="w-3.5 h-3.5 text-primary-container" />
                    ) : (
                      <User className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <span className="font-heading font-semibold uppercase tracking-wider text-on-surface truncate max-w-[96px] xl:max-w-[140px]">
                    {user.name}
                  </span>
                  {user.role === 'admin' && (
                    <span className="px-1.5 py-0.5 rounded bg-primary-container text-on-primary-container text-[9px] font-heading font-bold uppercase tracking-wider shrink-0">
                      Admin
                    </span>
                  )}
                </Link>

                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="px-2.5 py-1.5 rounded bg-surface-container-high text-primary-container hover:bg-primary-container hover:text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold transition-all border border-surface-container-highest whitespace-nowrap"
                  >
                    Console
                  </Link>
                )}

                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded font-heading text-xs uppercase tracking-wider text-on-surface-variant hover:text-error hover:bg-surface-container transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex px-space-md py-space-sm rounded font-heading text-sm uppercase tracking-wider text-on-surface hover:text-primary-container transition-colors font-medium whitespace-nowrap"
                >
                  Login
                </Link>
                <Link
                  to="/membership"
                  className="hidden sm:inline-flex px-space-md py-space-sm rounded font-heading text-sm uppercase tracking-wider bg-primary-container text-on-primary-container hover:bg-[#c00015] transition-colors items-center justify-center font-semibold shadow-[0_0_15px_rgba(227,27,35,0.3)] hover:shadow-[0_0_20px_rgba(227,27,35,0.6)] whitespace-nowrap"
                >
                  Join Now
                </Link>
              </>
            )}

            {/* Mobile hamburger button */}
            <button
              type="button"
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-on-surface hover:text-primary-container focus:outline-none rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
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
      </header>

      {/* Mobile Navigation Drawer (rendered outside header backdrop-filter containing block) */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-x-0 top-20 h-[calc(100dvh-5rem)] z-40 bg-background/95 backdrop-blur-2xl border-t border-surface-container-high flex flex-col justify-between p-5 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <nav className="flex flex-col gap-1 pt-2">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `font-heading text-xl sm:text-2xl uppercase tracking-wider py-3.5 min-h-[48px] border-b border-surface-container-high/40 flex items-center justify-between transition-colors ${
                    isActive
                      ? 'text-primary-container font-bold'
                      : 'text-on-surface hover:text-primary-container'
                  }`
                }
              >
                <span>{item.name}</span>
                <ArrowRight className="w-5 h-5 opacity-40 shrink-0" />
              </NavLink>
            ))}
          </nav>

          {/* Mobile Drawer User / CTA actions */}
          <div className="flex flex-col gap-3 pt-6 border-t border-surface-container-high mt-6">
            {user ? (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 p-3 rounded bg-surface-container border border-surface-container-high">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center text-primary-fixed overflow-hidden border border-surface-container-highest shrink-0">
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4 text-primary-container" />
                      )}
                    </div>
                    <span className="font-heading uppercase tracking-wider text-sm font-semibold truncate">
                      {user.name}
                    </span>
                  </div>
                  {user.role === 'admin' && (
                    <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary-container text-[10px] font-heading font-bold uppercase shrink-0">
                      Admin
                    </span>
                  )}
                </div>

                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded bg-surface-container font-heading text-xs uppercase tracking-wider text-on-surface hover:text-primary-container transition-colors font-semibold"
                >
                  <span>My Athlete Dashboard</span>
                </Link>

                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded bg-primary-container/20 text-primary-container border border-primary-container/40 font-heading text-xs uppercase tracking-wider font-bold"
                  >
                    <Shield className="w-4 h-4 shrink-0" />
                    <span>Admin Command Console</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded bg-surface-container font-heading text-xs uppercase tracking-wider text-error hover:bg-surface-container-high transition-colors"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Logout from Session</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/membership"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3.5 rounded bg-primary-container font-heading text-base font-bold uppercase tracking-wider text-on-primary-container hover:bg-[#c00015] shadow-[0_0_20px_rgba(227,27,35,0.4)] transition-all"
                >
                  <span>Join The Camp Now</span>
                  <ArrowRight className="w-5 h-5 shrink-0" />
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3.5 rounded bg-surface-container border border-surface-container-high font-heading text-base uppercase tracking-wider text-on-surface hover:text-primary-container transition-colors"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>Login to Account</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
