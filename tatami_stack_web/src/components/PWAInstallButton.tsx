import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'sidebar' }) => {
  const { isInstallable, isInstalled, isIOS, isMobile, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showGuide]);

  // Suppress completely once running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  // On desktop browsers where beforeinstallprompt isn't available yet, only show in sidebar if iOS/installable
  const canShowGuide = isIOS || (variant === 'compact' && isMobile);

  if (!isInstallable && !canShowGuide) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowGuide(true);
    }
  };

  const modal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="phone-install-title"
            data-testid="pwa-install-modal"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-3xl bg-[#131417] border border-[#2A2B31] p-5 sm:p-6 shadow-2xl text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/apple-touch-icon.png"
                    alt="Tatami Stack app icon"
                    className="w-12 h-12 rounded-2xl border border-[#2A2B31] shadow-md shrink-0"
                  />
                  <div>
                    <h3
                      id="phone-install-title"
                      className="text-base font-extrabold text-[#E2DFD8] leading-tight"
                    >
                      Install Tatami Stack
                    </h3>
                    <p className="text-xs text-[#9A948F] mt-0.5">
                      Full-screen home icon · Offline study
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close install instructions"
                  className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <ol className="mt-4 space-y-2.5 text-sm text-[#9A948F]">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#212438] text-[#6482FF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Tap the{' '}
                      <strong className="text-[#E2DFD8] inline-flex items-center gap-1 align-middle">
                        <Share className="w-3.5 h-3.5 text-[#6482FF]" />
                        Share
                      </strong>{' '}
                      button in Safari&apos;s toolbar.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#212438] text-[#6482FF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Scroll down and tap{' '}
                      <strong className="text-[#E2DFD8] inline-flex items-center gap-1 align-middle">
                        <PlusSquare className="w-3.5 h-3.5 text-[#FF6B91]" />
                        Add to Home Screen
                      </strong>
                      .
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#212438] text-[#6482FF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Tap <strong className="text-[#E2DFD8]">Add</strong> to launch Tatami Stack
                      like a native app anytime.
                    </span>
                  </li>
                </ol>
              ) : (
                <ol className="mt-4 space-y-2.5 text-sm text-[#9A948F]">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#212438] text-[#6482FF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Open your browser menu{' '}
                      <strong className="text-[#E2DFD8] inline-flex items-center gap-0.5 align-middle">
                        <MoreVertical className="w-3.5 h-3.5 text-[#6482FF]" />
                      </strong>{' '}
                      in Chrome, Edge, or Samsung Internet.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#212438] text-[#6482FF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Tap <strong className="text-[#E2DFD8]">Install app</strong> or{' '}
                      <strong className="text-[#E2DFD8]">Add to Home screen</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#212438] text-[#6482FF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Confirm <strong className="text-[#E2DFD8]">Install</strong> to add the
                      Tatami Stack icon to your home screen with offline access.
                    </span>
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#1A1C21] border border-[#2A2B31] py-2.5 text-sm font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
              >
                Got it
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  if (variant === 'compact') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          data-testid="mobile-pwa-install-btn"
          aria-label="Install Tatami Stack on your phone"
          title="Install App"
          className={`md:hidden inline-flex items-center justify-center gap-1 w-8 sm:w-auto h-8 sm:px-2.5 rounded-xl border text-[11px] font-bold transition-colors shrink-0 whitespace-nowrap ${
            isInstallable
              ? 'bg-[#FF3366] border-[#FF6B91] text-white hover:bg-[#E02857]'
              : 'bg-[#2B1620] border-[#FF3366]/60 text-[#FF6B91] hover:border-[#FF3366]'
          }`}
        >
          {isInstallable ? (
            <Download className="w-3.5 h-3.5" />
          ) : (
            <Smartphone className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">Install</span>
        </button>
        {modal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        data-testid="sidebar-pwa-install-btn"
        className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${
          isInstallable
            ? 'bg-[#2B1620] border-[#FF3366]/60 text-[#E2DFD8] hover:border-[#FF3366]'
            : 'bg-[#1A1C21] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]'
        }`}
      >
        {isInstallable ? (
          <>
            <Download className="w-3.5 h-3.5 text-[#FF6B91]" />
            <span>Install App</span>
          </>
        ) : (
          <>
            <Smartphone className="w-3.5 h-3.5 text-[#6482FF]" />
            <span>Install on iOS</span>
          </>
        )}
      </button>
      {modal}
    </>
  );
};
