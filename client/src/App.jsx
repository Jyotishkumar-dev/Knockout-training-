import React from 'react';
import { Dumbbell, ShieldCheck, ArrowRight } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col justify-between">
      {/* Navigation placeholder */}
      <header className="border-b border-surface-container-high px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary-container p-2 rounded">
            <Dumbbell className="w-6 h-6 text-on-primary-container" />
          </div>
          <span className="font-heading text-xl font-bold tracking-wider text-white">
            KNOCKOUT <span className="text-primary-container">TRAINING</span>
          </span>
        </div>
        <div className="text-sm text-neutral-400 font-medium">
          Status: <span className="text-emerald-400 font-semibold">Workspace Initialized</span>
        </div>
      </header>

      {/* Hero Welcome banner */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-3xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-surface-container-high border border-outline-variant text-xs font-semibold tracking-wider text-primary">
            <ShieldCheck className="w-4 h-4" /> READY FOR CORE DEVELOPMENT
          </div>
          <h1 className="text-4xl md:text-6xl font-heading font-bold text-white tracking-wide">
            TRAIN HARD. STAY STRONG. <br />
            <span className="text-primary-container">NEVER BACK DOWN.</span>
          </h1>
          <p className="text-neutral-400 text-base md:text-lg max-w-xl mx-auto leading-relaxed">
            Knockout Training project workspace is configured with React, Vite, Tailwind CSS, and Google Stitch design tokens.
          </p>
          <div className="pt-4 flex items-center justify-center gap-4">
            <a
              href="#ready"
              className="inline-flex items-center gap-2 bg-primary-container text-on-primary-container font-heading px-6 py-3 rounded text-sm uppercase tracking-wider font-semibold hover:brightness-110 transition-all"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </main>

      {/* Footer info */}
      <footer className="border-t border-surface-container-high px-6 py-4 text-center text-xs text-neutral-500">
        Knockout Training &copy; {new Date().getFullYear()} — Built with React & Node.js
      </footer>
    </div>
  );
}

export default App;
