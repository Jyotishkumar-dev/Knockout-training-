/**
 * Dynamically and safely loads the official Razorpay Standard Checkout SDK.
 * Implements singleton promise deduplication to prevent redundant script injections.
 *
 * @returns {Promise<boolean>} Resolves true when SDK is ready on window.Razorpay, false on error
 */

let razorpayScriptPromise = null;

export function loadRazorpayScript() {
  if (typeof window === 'undefined') {
    return Promise.resolve(false);
  }

  // If already loaded and available on window
  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  // If an injection is already in flight, reuse the same promise
  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  // Check if a script tag already exists in DOM
  const existingScript = document.querySelector(
    'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
  );

  if (existingScript) {
    razorpayScriptPromise = new Promise((resolve) => {
      if (window.Razorpay) {
        return resolve(true);
      }
      existingScript.addEventListener('load', () => resolve(true), { once: true });
      existingScript.addEventListener(
        'error',
        () => {
          razorpayScriptPromise = null;
          resolve(false);
        },
        { once: true }
      );
    });
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onload = () => {
      resolve(true);
    };

    script.onerror = () => {
      razorpayScriptPromise = null;
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      resolve(false);
    };

    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

export default {
  loadRazorpayScript,
};
