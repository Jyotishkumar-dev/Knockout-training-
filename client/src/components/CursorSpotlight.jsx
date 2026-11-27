import React, { useEffect, useRef } from 'react';

/**
 * Knockout Training — Cursor Spotlight Visual Effect
 *
 * Provides a subtle, ambient championship crimson radial glow following the pointer.
 * Implements high-performance direct style manipulation via requestAnimationFrame
 * with zero React state re-renders.
 * Automatically disabled on touch screens and when prefers-reduced-motion is enabled.
 */
export default function CursorSpotlight() {
  const spotlightRef = useRef(null);

  useEffect(() => {
    // Check if device supports hover and fine pointer (mouse / trackpad)
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!hasFinePointer || prefersReducedMotion) {
      return;
    }

    const spotlight = spotlightRef.current;
    if (!spotlight) return;

    let mouseX = -1000;
    let mouseY = -1000;
    let currentX = -1000;
    let currentY = -1000;
    let animationFrameId = null;
    let isVisible = false;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) {
        isVisible = true;
        spotlight.style.opacity = '1';
      }
    };

    const handleMouseLeave = () => {
      isVisible = false;
      spotlight.style.opacity = '0';
    };

    const render = () => {
      // Smooth lerp interpolation for weightless, liquid glow movement
      currentX += (mouseX - currentX) * 0.15;
      currentY += (mouseY - currentY) * 0.15;

      if (spotlight) {
        spotlight.style.background = `radial-gradient(550px circle at ${currentX}px ${currentY}px, rgba(227, 27, 35, 0.08), rgba(227, 27, 35, 0.02) 40%, transparent 80%)`;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return (
    <div
      ref={spotlightRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-500 opacity-0"
      style={{
        willChange: 'background',
      }}
    />
  );
}
