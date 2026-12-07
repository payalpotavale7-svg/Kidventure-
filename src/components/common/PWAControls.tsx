import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, CheckCircle2, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'button' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'button' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showDesktopTip, setShowDesktopTip] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-semibold">App Installed</p>
            <p className="text-xs text-emerald-700">
              Kidventure is running in standalone app mode on this device.
            </p>
          </div>
        </div>
      );
    }
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowDesktopTip(true);
    }
  };

  const buttonLabel = isInstallable
    ? 'Install App'
    : isIOS
      ? 'Install on iPhone / iPad'
      : 'How to Install App';

  return (
    <>
      {variant === 'card' ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold text-slate-900">
                Install Kidventure
              </h4>
              <p className="mt-0.5 text-sm text-slate-600">
                Add the app icon to your phone, tablet, or computer for quick full-screen learning.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAction}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            {buttonLabel}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleAction}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          {isInstallable ? 'Install App' : 'Install'}
        </button>
      )}

      {(showIOSGuide || showDesktopTip) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-4">
              <h3 id="pwa-guide-title" className="font-display text-xl font-bold text-slate-900">
                {isIOS ? 'Install on iPhone or iPad' : 'Install on Your Device'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowIOSGuide(false);
                  setShowDesktopTip(false);
                }}
                aria-label="Close installation guide"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-600 list-decimal pl-5">
                <li>
                  Tap the <strong className="text-slate-900">Share</strong> button in the Safari toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-slate-900">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-slate-900">Add</strong> to place the Kidventure icon on your screen.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-600 list-decimal pl-5">
                <li>
                  Open this app in Chrome, Edge, or a supported mobile browser.
                </li>
                <li>
                  Use the browser menu or address bar <strong className="text-slate-900">Install App</strong> icon to add Kidventure to your home screen or desktop.
                </li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => {
                setShowIOSGuide(false);
                setShowDesktopTip(false);
              }}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg md:bottom-5"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>Offline Mode — Cached learning screens are active.</span>
    </div>
  );
};

export const OfflinePackCard: React.FC = () => {
  const [status, setStatus] = useState<{
    supported: boolean;
    cachedCount: number;
    totalCount: number;
    ready: boolean;
  } | null>(null);
  const [preparing, setPreparing] = useState(false);

  React.useEffect(() => {
    let active = true;
    import('../../utils/offlineCache')
      .then((mod) => mod.getOfflinePackStatus())
      .then((res) => {
        if (active) setStatus(res);
      })
      .catch(() => {
        // Ignore silently if Cache API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePrepare = async () => {
    setPreparing(true);
    try {
      const mod = await import('../../utils/offlineCache');
      const res = await mod.prepareOfflineLearningPack();
      setStatus(res);
    } finally {
      setPreparing(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <div>
          <h4 className="font-display text-base font-bold text-slate-900">
            Offline Learning Pack
          </h4>
          <p className="mt-0.5 text-sm text-slate-600">
            {status?.ready
              ? `Ready for offline travel (${status.cachedCount}/${status.totalCount} visual assets cached on this device).`
              : 'Save all brand illustrations and icons on this device so kids can learn smoothly without Wi-Fi.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={preparing}
        onClick={handlePrepare}
        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 whitespace-nowrap"
      >
        <Download className="h-4 w-4" />
        {preparing ? 'Saving...' : status?.ready ? 'Refresh Offline Pack' : 'Prepare Offline Pack'}
      </button>
    </div>
  );
};

interface PWAUpdateToastProps {
  visible: boolean;
  onReload: () => void;
  onDismiss: () => void;
}

export const PWAUpdateToast: React.FC<PWAUpdateToastProps> = ({
  visible,
  onReload,
  onDismiss,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 right-4 z-50 flex items-center gap-3 rounded-2xl border border-blue-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800 shadow-xl md:bottom-5"
    >
      <span>A fresh version of Kidventure is ready!</span>
      <button
        type="button"
        onClick={onReload}
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
      >
        Update
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss update notification"
        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

