import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CursorSpotlight from '../components/CursorSpotlight';
import LocomotiveCursor from '../components/LocomotiveCursor';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-background font-sans text-on-surface antialiased selection:bg-primary-container selection:text-on-primary-container relative">
      {/* Subtle Ambient Red Glow Spotlight Effect */}
      <CursorSpotlight />

      {/* Interactive Locomotive Cursor Follower */}
      <LocomotiveCursor />

      {/* Sticky/Fixed Navigation */}
      <Navbar />

      {/* Main Page Body (padded top for fixed 80px / 5rem header) */}
      <main className="w-full min-w-0 pt-20 flex-1 flex flex-col bg-background">
        {children ? children : <Outlet />}
      </main>

      {/* Global Brand Footer */}
      <Footer />
    </div>
  );
}
