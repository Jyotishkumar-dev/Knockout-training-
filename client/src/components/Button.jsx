import React from 'react';
import { Link } from 'react-router-dom';

export default function Button({
  children,
  to,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  onClick,
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center font-heading font-semibold uppercase tracking-wider rounded transition-all duration-200 select-none disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary:
      'bg-primary-container text-on-primary-container shadow-[0_0_24px_rgba(227,27,35,0.45)] hover:bg-[#ff343b] hover:shadow-[0_0_32px_rgba(227,27,35,0.65)] active:scale-[0.98]',
    secondary:
      'bg-surface-container text-on-surface hover:bg-surface-container-high hover:text-white border border-surface-container-high active:scale-[0.98]',
    outline:
      'border border-primary-container text-primary-fixed hover:bg-primary-container hover:text-on-primary-container active:scale-[0.98]',
    ghost:
      'text-on-surface-variant hover:text-white hover:bg-surface-container active:scale-[0.98]',
  };

  const sizes = {
    sm: 'h-9 px-4 text-xs',
    md: 'h-12 px-6 text-sm',
    lg: 'h-14 px-8 text-base',
  };

  const combinedStyles = `${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={combinedStyles} onClick={onClick} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={combinedStyles} onClick={onClick} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={combinedStyles}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}
