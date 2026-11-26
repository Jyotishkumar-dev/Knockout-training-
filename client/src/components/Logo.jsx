import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ showTagline = true, className = '' }) {
  return (
    <Link to="/" className={`flex items-center gap-space-md group ${className}`}>
      <img
        src="/images/gym/brand/logo.png"
        alt="KNOCKOUT TRAINING Logo"
        className="h-8 w-auto object-contain group-hover:scale-105 transition-transform"
      />
      <div className="flex flex-col">
        <span className="font-heading text-lg md:text-xl font-bold uppercase tracking-wider text-on-surface leading-none group-hover:text-white transition-colors">
          KNOCKOUT TRAINING
        </span>
        {showTagline && (
          <span className="font-heading text-[10px] uppercase tracking-widest text-on-surface-variant opacity-80 mt-1 hidden sm:block">
            Train Hard. Stay Strong. Never Back Down.
          </span>
        )}
      </div>
    </Link>
  );
}
