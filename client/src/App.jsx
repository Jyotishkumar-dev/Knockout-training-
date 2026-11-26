import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProgramsPage from './pages/ProgramsPage';
import MembershipPage from './pages/MembershipPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Button from './components/Button';

function NotFoundPage() {
  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center text-center p-8 min-h-[60vh]">
      <span className="font-heading text-6xl md:text-8xl font-bold text-primary-container">
        404
      </span>
      <h2 className="font-heading text-2xl md:text-3xl uppercase font-bold text-on-surface mt-2 mb-3">
        OUT OF BOUNDS
      </h2>
      <p className="font-sans text-sm text-on-surface-variant max-w-md mb-6">
        The canvas you are trying to step onto doesn't exist or has moved. Return to the main training floor.
      </p>
      <Button to="/" variant="primary" size="md">
        Back to Arena Home
      </Button>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/programs" element={<ProgramsPage />} />
            <Route path="/membership" element={<MembershipPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
