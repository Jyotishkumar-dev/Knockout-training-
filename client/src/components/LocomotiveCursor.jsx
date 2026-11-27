import React, { useEffect, useRef } from 'react';

/**
 * Knockout Training — Locomotive Interactive Cursor Effect
 *
 * Implements a high-performance, spring/lerp-interpolated custom magnetic cursor
 * characteristic of Locomotive and Awwwards-caliber editorial interfaces.
 * Features an inner precision target dot and an outer fluid aura ring that dynamically
 * expands upon hovering interactive triggers (links, buttons, inputs).
 *
 * Built with direct RAF transform mutations for 60+ FPS zero-render execution.
 * Automatically disabled on touchscreens and when prefers-reduced-motion is active.
 */
export default function LocomotiveCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    // Only enable on devices with a mouse/pointer and no motion reduction
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!hasFinePointer || prefersReducedMotion) {
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isHovering = false;
    let isVisible = false;
    let animationFrameId = null;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }

      // Check if current target or ancestor is interactive
      const target = e.target;
      const interactiveEl = target.closest(
        'a, button, input, textarea, select, [role="button"], label, .interactive-hover'
      );

      if (interactiveEl && !isHovering) {
        isHovering = true;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) scale(2.2)`;
        ring.style.borderColor = 'rgba(227, 27, 35, 0.9)';
        ring.style.backgroundColor = 'rgba(227, 27, 35, 0.15)';
      } else if (!interactiveEl && isHovering) {
        isHovering = false;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) scale(1)`;
        ring.style.borderColor = 'rgba(227, 27, 35, 0.5)';
        ring.style.backgroundColor = 'rgba(227, 27, 35, 0.05)';
      }
    };

    const handleMouseLeave = () => {
      isVisible = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    const render = () => {
      // Inner dot tracks cursor immediately
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      // Outer ring lerps with fluid lag
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      const scale = isHovering ? 'scale(2.2)' : 'scale(1)';
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) ${scale}`;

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
    <>
      {/* Precision Target Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 -mt-1 -ml-1 w-2 h-2 rounded-full bg-primary-container pointer-events-none z-50 opacity-0 transition-opacity duration-300"
        style={{ willChange: 'transform' }}
      />

      {/* Fluid Trailing Aura Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 -mt-4 -ml-4 w-8 h-8 rounded-full border border-primary-container/50 bg-primary-container/5 pointer-events-none z-50 opacity-0 transition-[transform,background-color,border-color] duration-150 ease-out"
        style={{ willChange: 'transform' }}
      />
    </>
  );
}
