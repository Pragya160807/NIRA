import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register Service Worker for offline static asset, rainfall profile, and guide caching
registerSW({
  immediate: true,
  onRegisteredSW() {
    // Ready for offline caching in supporting browsers
  },
  onRegisterError() {
    // App continues operating gracefully if service worker registration is blocked
  },
});

// Detect Google Maps quota / authorization failures and notify the app shell
declare global {
  interface Window {
    gm_authFailure?: () => void;
    __gmpQuotaHandlerInstalled?: boolean;
  }
}

if (typeof window !== 'undefined' && !window.__gmpQuotaHandlerInstalled) {
  window.__gmpQuotaHandlerInstalled = true;
  const emitQuotaExceeded = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };
  const previousAuthFailure = window.gm_authFailure;
  window.gm_authFailure = () => {
    emitQuotaExceeded();
    if (typeof previousAuthFailure === 'function') {
      previousAuthFailure();
    }
  };
  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const text = args.map((a) => (typeof a === 'string' ? a : String(a ?? ''))).join(' ');
    if (/OverQuotaMapError|QuotaExceededError|ApiTargetBlockedMapError/i.test(text)) {
      emitQuotaExceeded();
    }
    originalConsoleError(...args);
  };
}

createRoot(document.getElementById('root')!).render(<App />);
