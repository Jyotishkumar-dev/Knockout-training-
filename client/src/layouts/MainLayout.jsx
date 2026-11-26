import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-background font-sans text-on-surface antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Sticky/Fixed Navigation */}
      <Navbar />

      {/* Main Page Body (padded top for fixed 80px / 5rem header) */}
      <main className="w-full pt-20 flex-1 flex flex-col bg-background">
        {children ? children : <Outlet />}
      </main>

      {/* Global Brand Footer */}
      <Footer />
    </div>
  );
}
