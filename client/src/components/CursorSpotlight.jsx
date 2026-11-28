import React, { useEffect, useRef } from 'react';

/**
 * Helper to identify interactive text typing elements where cursor spotlight
 * should be suppressed to maintain pristine contrast and text cursor visibility.
 */
const isTypingField = (el) => {
  if (!el || !(el instanceof Element)) return false;

  const tagName = el.tagName.toLowerCase();
  if (tagName === 'textarea' || tagName === 'select') return true;

  if (tagName === 'input') {
    const nonTypingTypes = [
      'checkbox',
      'radio',
      'submit',
      'button',
      'reset',
      'range',
      'color',
      'file',
      'image',
    ];
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    return !nonTypingTypes.includes(type);
  }

  if (el.isContentEditable) return true;

  // Check if target is inside an input/textarea/select wrapper
  if (
    el.closest(
      'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="file"]), textarea, select, [contenteditable="true"]'
    )
  ) {
    return true;
  }

  return false;
};

/**
 * Knockout Training — Cursor Spotlight Visual Effect
 *
 * Provides a subtle, ambient championship crimson radial glow following the pointer.
 * Implements high-performance direct style manipulation via requestAnimationFrame
 * with zero React state re-renders.
 *
 * UX Fixes:
 * - Automatically hides when hovering over inputs, password fields, textareas, selects, or contenteditable areas.
 * - Automatically hides while any typing field has keyboard focus.
 * - Automatically restores when pointer or focus leaves typing areas.
 * - Preserved on Login and Register pages outside of typing fields.
 * - Automatically disabled on touch screens and when prefers-reduced-motion is enabled.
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

    let isMouseInsideWindow = false;
    let isHoveringTypingField = false;
    let isTypingFieldFocused = isTypingField(document.activeElement);

    const updateVisibility = () => {
      const shouldBeVisible =
        isMouseInsideWindow && !isHoveringTypingField && !isTypingFieldFocused;

      spotlight.style.opacity = shouldBeVisible ? '1' : '0';
    };

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      isMouseInsideWindow = true;

      isHoveringTypingField = isTypingField(e.target);
      updateVisibility();
    };

    const handleMouseLeave = () => {
      isMouseInsideWindow = false;
      updateVisibility();
    };

    const handleFocusIn = (e) => {
      if (isTypingField(e.target)) {
        isTypingFieldFocused = true;
        updateVisibility();
      }
    };

    const handleFocusOut = () => {
      // Re-evaluate focused element after blur
      setTimeout(() => {
        isTypingFieldFocused = isTypingField(document.activeElement);
        updateVisibility();
      }, 10);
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
    document.addEventListener('focusin', handleFocusIn, { passive: true });
    document.addEventListener('focusout', handleFocusOut, { passive: true });
    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return (
    <div
      ref={spotlightRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-300 opacity-0"
      style={{
        willChange: 'background, opacity',
      }}
    />
  );
}
