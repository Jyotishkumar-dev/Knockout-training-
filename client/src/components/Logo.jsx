import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ showTagline = true, className = '' }) {
  return (
    <Link to="/" className={`flex items-center gap-3 group ${className}`}>
      {/* Brand Emblem Icon */}
      <div className="relative flex items-center justify-center w-10 h-10 rounded-lg overflow-hidden bg-surface-container border border-surface-container-high/80 group-hover:border-primary-container/80 shadow-[0_0_12px_rgba(227,27,35,0.25)] group-hover:shadow-[0_0_20px_rgba(227,27,35,0.6)] transition-all shrink-0">
        <img
          src="/images/gym/brand/logo.png"
          alt="KNOCKOUT TRAINING Emblem"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          onError={(e) => {
            // Fallback to vector SVG if raster is not loaded
            e.currentTarget.src = '/images/gym/brand/knockout-logo.svg';
          }}
        />
      </div>

      {/* Brand Wordmark & Tagline */}
      <div className="flex flex-col">
        <span className="font-heading text-lg md:text-xl font-bold uppercase tracking-wider text-on-surface leading-none group-hover:text-white transition-colors">
          KNOCKOUT <span className="text-primary-container">TRAINING</span>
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
