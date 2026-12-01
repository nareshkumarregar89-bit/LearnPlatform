import { useState, useEffect, useCallback } from 'react';

let deferredPromptEvent = null;
const listeners = new Set();

const notifyListeners = () => {
  listeners.forEach((cb) => cb(deferredPromptEvent));
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPromptEvent = e;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPromptEvent = null;
    notifyListeners();
  });
}

const checkIsStandalone = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
    window.navigator?.standalone === true
  );
};

const checkIsIosSafari = () => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIosDevice = /iphone|ipad|ipod/i.test(ua) && !window.MSStream;
  const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
  return isIosDevice && isSafari;
};

/**
 * React hook for triggering and observing PWA App installation.
 */
export const usePwaInstall = () => {
  const [promptEvent, setPromptEvent] = useState(deferredPromptEvent);
  const [isInstalled, setIsInstalled] = useState(checkIsStandalone);
  const isIos = checkIsIosSafari();

  useEffect(() => {
    const syncPrompt = (evt) => setPromptEvent(evt);
    listeners.add(syncPrompt);
    setPromptEvent(deferredPromptEvent);

    const media = window.matchMedia?.('(display-mode: standalone)');
    const onModeChange = () => setIsInstalled(checkIsStandalone());
    media?.addEventListener?.('change', onModeChange);

    const onAppInstalled = () => {
      setIsInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      listeners.delete(syncPrompt);
      media?.removeEventListener?.('change', onModeChange);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPromptEvent) return false;
    deferredPromptEvent.prompt();
    const choice = await deferredPromptEvent.userChoice.catch(() => null);
    if (choice?.outcome === 'accepted') {
      deferredPromptEvent = null;
      notifyListeners();
      return true;
    }
    return false;
  }, []);

  return {
    canInstall: Boolean(promptEvent) && !isInstalled,
    isInstalled,
    isIos: isIos && !isInstalled,
    promptInstall,
  };
};

export default usePwaInstall;
