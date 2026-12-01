import React, { useState, useEffect } from 'react';
import { Download, Share, X, Smartphone } from 'lucide-react';
import usePwaInstall from '../../hooks/usePwaInstall';
import { useSiteConfig } from '../../context/SiteConfigContext';
import Button from './Button';

const DISMISS_KEY = 'learnplatform_pwa_dismissed_until';
const DISMISS_DAYS = 7;

export const PwaInstallPrompt = () => {
  const { canInstall, isInstalled, isIos, promptInstall } = usePwaInstall();
  const { siteConfig, themePreset } = useSiteConfig();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      const until = Number(localStorage.getItem(DISMISS_KEY) || 0);
      setDismissed(Date.now() < until);
    } catch {
      setDismissed(false);
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(
        DISMISS_KEY,
        String(Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000)
      );
    } catch {
      // ignore storage errors
    }
  };

  if (isInstalled || dismissed || (!canInstall && !isIos)) {
    return null;
  }

  const brandName = siteConfig?.brand?.name || 'LearnPlatform';

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40">
      <div className="bg-slate-900 text-white rounded-2xl border border-slate-700/80 shadow-2xl p-4 flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${themePreset.logoBg}`}
        >
          <Smartphone className="w-5 h-5 text-white" />
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">
                Install {brandName} App
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                {canInstall
                  ? 'Fast access to your study notes & video courses right from your home screen.'
                  : 'Add to your iPhone/iPad home screen for an app-like experience.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
              aria-label="Dismiss install banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {canInstall ? (
            <div className="flex items-center gap-2 pt-0.5">
              <Button
                size="sm"
                variant="custom"
                onClick={promptInstall}
                className={`font-bold text-xs gap-1.5 ${themePreset.primaryBtn}`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install App</span>
              </Button>
              <button
                type="button"
                onClick={handleDismiss}
                className="text-[11px] text-slate-400 hover:text-white px-2 py-1 cursor-pointer"
              >
                Not now
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[11px] text-amber-300 bg-slate-800/80 border border-slate-700 rounded-lg px-2.5 py-1.5">
              <Share className="w-3.5 h-3.5 shrink-0" />
              <span>
                Tap <strong>Share</strong> then <strong>Add to Home Screen</strong>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PwaInstallPrompt;
