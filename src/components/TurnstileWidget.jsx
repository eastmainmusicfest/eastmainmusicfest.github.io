import React, { useEffect, useRef, useState } from 'react';

const TURNSTILE_SITE_KEY = (import.meta.env?.VITE_TURNSTILE_SITE_KEY || '').trim();
const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let scriptLoadPromise = null;

/**
 * Returns true when Cloudflare Turnstile is enabled for this build.
 */
export function isTurnstileEnabled() {
  return Boolean(TURNSTILE_SITE_KEY);
}

/**
 * Loads the Cloudflare Turnstile script once and resolves when `window.turnstile` is ready.
 */
function loadTurnstileScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is not available.'));
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${TURNSTILE_SCRIPT_SRC}"]`);
    if (existing) {
      const poll = window.setInterval(() => {
        if (window.turnstile) {
          window.clearInterval(poll);
          resolve(window.turnstile);
        }
      }, 50);
      window.setTimeout(() => {
        window.clearInterval(poll);
        if (!window.turnstile) {
          scriptLoadPromise = null;
          reject(new Error('Timed out loading security verification.'));
        }
      }, 10000);
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        scriptLoadPromise = null;
        reject(new Error('Security verification loaded without Turnstile API.'));
      }
    };
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error('Could not load security verification. Please check your connection.'));
    };
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

/**
 * Low-friction Cloudflare Turnstile widget.
 * Renders nothing when `VITE_TURNSTILE_SITE_KEY` is not configured.
 */
export function TurnstileWidget({ onTokenChange, resetKey = 0, error }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return undefined;
    let cancelled = false;

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;
        setLoadError('');

        if (widgetIdRef.current !== null) {
          try {
            turnstile.remove(widgetIdRef.current);
          } catch {
            // Ignore cleanup errors
          }
          widgetIdRef.current = null;
        }

        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'light',
          size: 'flexible',
          callback: (token) => {
            setLoadError('');
            onTokenChangeRef.current?.(token || '');
          },
          'expired-callback': () => {
            onTokenChangeRef.current?.('');
          },
          'error-callback': () => {
            onTokenChangeRef.current?.('');
            setLoadError('Security check could not complete. Please retry.');
          },
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err.message || 'Could not load security check.');
        }
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, []);

  // Reset the single-use token whenever the parent increments resetKey (e.g. after submit error)
  useEffect(() => {
    if (!resetKey || widgetIdRef.current === null || !window.turnstile) return;
    try {
      onTokenChangeRef.current?.('');
      window.turnstile.reset(widgetIdRef.current);
    } catch {
      // Ignore reset errors
    }
  }, [resetKey]);

  if (!TURNSTILE_SITE_KEY) return null;

  return (
    <div className="space-y-1.5">
      <div ref={containerRef} className="min-h-[65px]" />
      {(error || loadError) && (
        <p className="text-xs font-medium text-red-600">{error || loadError}</p>
      )}
    </div>
  );
}
