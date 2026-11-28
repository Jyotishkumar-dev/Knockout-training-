import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Knockout Training — Scroll Restoration Controller
 *
 * Requirements:
 * - New route navigation (PUSH/REPLACE) starts at the top (0, 0).
 * - Hash-based anchor navigation (e.g. #facilities, #pricing) scrolls smoothly to the target element.
 * - Browser Back/Forward navigation (POP) preserves natural scroll position.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType(); // 'POP' | 'PUSH' | 'REPLACE'
  const isFirstRender = useRef(true);

  useEffect(() => {
    // If navigating to a specific hash anchor, scroll to that element
    if (hash) {
      const elementId = hash.replace('#', '');
      const element = document.getElementById(elementId) || document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    // On POP navigation (browser back/forward button), let browser restore position unless first render
    if (navType === 'POP' && !isFirstRender.current) {
      return;
    }

    // On new route navigation (PUSH / REPLACE), scroll to top immediately
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    isFirstRender.current = false;
  }, [pathname, hash, navType]);

  return null;
}
