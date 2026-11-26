import React from 'react';
import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';

export default function Logo({ showTagline = true, className = '' }) {
  return (
    <Link to="/" className={`flex items-center gap-3 group ${className}`}>
      {/* Athletic Emblem Badge */}
      <div className="relative flex items-center justify-center w-10 h-10 rounded bg-gradient-to-br from-primary-container to-[#93000a] text-white shadow-[0_0_15px_rgba(227,27,35,0.4)] group-hover:shadow-[0_0_20px_rgba(227,27,35,0.7)] transition-all">
        <Flame className="w-6 h-6 fill-current text-white group-hover:scale-110 transition-transform" />
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col">
        <span className="font-heading text-xl md:text-2xl font-bold uppercase tracking-wider text-on-surface leading-none group-hover:text-white transition-colors">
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
