import { useEffect, useState } from 'react';

const DISMISS_KEY = 'pwa-install-dismissed';

// Is the app already running as an installed PWA?
const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;

const isIos = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

/**
 * "Install App" prompt for mobile users.
 * - Android/Chromium: uses the native `beforeinstallprompt` event.
 * - iOS Safari (no such event): shows manual Add-to-Home-Screen instructions.
 * Hidden once installed or dismissed.
 */
const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [iosHint, setIosHint] = useState(false);

  useEffect(() => {
    if (isStandalone()) return undefined;
    if (localStorage.getItem(DISMISS_KEY) === '1') return undefined;

    // Android / desktop Chromium path.
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    // Hide the banner once the app gets installed.
    const onInstalled = () => {
      setVisible(false);
      setDeferredPrompt(null);
    };
    window.addEventListener('appinstalled', onInstalled);

    // iOS never fires beforeinstallprompt — show manual instructions instead.
    if (isIos()) {
      setIosHint(true);
      setVisible(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem(DISMISS_KEY, '1');
  };

  const install = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-4 sm:left-auto sm:right-4 sm:w-96">
      <div className="card flex items-start gap-3 p-4 shadow-lg">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-gold">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <div className="label">Install</div>
          <p className="text-sm font-semibold text-ink">Add ShiftTracker to your home screen</p>

          {iosHint ? (
            <p className="mt-1 text-xs text-muted">
              Tap the <span className="font-semibold">Share</span> icon, then{' '}
              <span className="font-semibold">“Add to Home Screen”</span>.
            </p>
          ) : (
            <p className="mt-1 text-xs text-muted">
              Install for a full-screen, offline-ready experience.
            </p>
          )}

          <div className="mt-3 flex gap-2">
            {!iosHint && (
              <button onClick={install} className="btn-gold px-4 py-2 text-xs">
                Install App
              </button>
            )}
            <button
              onClick={dismiss}
              className="btn border border-black/10 bg-white px-4 py-2 text-xs text-ink hover:bg-black/5"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstallPrompt;
