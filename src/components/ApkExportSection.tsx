import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  FolderArchive,
  Check,
  Copy,
  WifiOff,
  Loader2,
  PackageCheck,
} from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Offline Mode — Cached editor active</span>
    </div>
  );
};

interface PWAInstallButtonProps {
  compact?: boolean;
  onNotify?: (msg: string) => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  onNotify,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={async () => {
          const accepted = await install();
          if (accepted && onNotify) {
            onNotify('App installed to your home screen.');
          }
        }}
        className={
          compact
            ? 'px-2.5 py-1 rounded-lg bg-[#2e1065] hover:bg-[#4c1d95] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer'
            : 'w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#2e1065] hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer'
        }
      >
        <Smartphone className="w-3.5 h-3.5" />
        <span>Install Android App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          compact
            ? 'px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer'
            : 'w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer'
        }
      >
        <Smartphone className="w-3.5 h-3.5" />
        <span>{isIOS ? 'Install on iOS' : 'Install on Phone (PWA)'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl text-slate-900 space-y-3">
            <h3 className="text-sm font-extrabold font-display">
              {isIOS ? 'Install on iPhone / iPad' : 'Install Zoro Motion on Android'}
            </h3>
            {isIOS ? (
              <p className="text-xs text-slate-600 leading-relaxed">
                1. Open the app URL directly in Safari.<br />
                2. Tap the <strong>Share</strong> button in the toolbar.<br />
                3. Tap <strong>Add to Home Screen</strong>.
              </p>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed">
                1. Open your live app URL directly in <strong>Android Chrome</strong> (outside preview frame).<br />
                2. Tap Chrome menu (⋮) and choose <strong>Install app</strong> / <strong>Add to Home screen</strong>.<br />
                3. Chrome packages and installs it directly onto your Android phone as a standalone app.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

interface ApkExportSectionProps {
  onNotify: (msg: string) => void;
}

export const ApkExportSection: React.FC<ApkExportSectionProps> = ({ onNotify }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const liveUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleDownloadSourceZip = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const res = await fetch('/api/download-source-zip');
      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'zoro-motion-android-apk-src.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setDownloaded(true);
      onNotify('Source + Android APK builder ZIP downloaded.');
    } catch {
      onNotify('Failed to download source package. Try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!liveUrl) return;
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopiedUrl(true);
      onNotify('Live app URL copied for PWABuilder / mobile Chrome.');
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      onNotify('Copy failed — copy the URL from the box manually.');
    }
  };

  return (
    <section
      aria-labelledby="apk-export-heading"
      className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5 shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div>
          <h2
            id="apk-export-heading"
            className="text-sm font-extrabold text-slate-900 font-display"
          >
            Android App &amp; APK Export
          </h2>
          <p className="text-[11px] text-slate-500">
            Package src files for Android APK or install directly as PWA
          </p>
        </div>
        <span className="text-[10px] font-bold text-purple-800 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
          APK Ready
        </span>
      </div>

      {/* Download complete src + Capacitor + GitHub Actions APK Builder ZIP */}
      <div className="rounded-xl bg-gradient-to-br from-[#7c3aed]/10 via-[#2e1065]/5 to-slate-100 border border-purple-200/80 p-3 space-y-2.5">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#2e1065] text-white flex items-center justify-center shrink-0">
            <FolderArchive className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-900">
              Download Source + APK Builder (.zip)
            </div>
            <p className="text-[11px] text-slate-600 leading-snug">
              Includes full <code className="font-mono-tabular">src/</code>, Capacitor Android config, and GitHub Actions workflow to compile <code className="font-mono-tabular">app-debug.apk</code>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadSourceZip}
          disabled={downloading}
          className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-br from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          {downloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Packaging src files...</span>
            </>
          ) : downloaded ? (
            <>
              <PackageCheck className="w-4 h-4 text-emerald-300" />
              <span>Download src + APK Builder (.zip) Again</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Download src + APK Builder (.zip)</span>
            </>
          )}
        </button>
      </div>

      {/* Direct Phone Install (PWA / WebAPK) */}
      <div className="space-y-2 pt-1 border-t border-slate-100">
        <div className="text-[11px] font-bold text-slate-700">
          Direct Android Install (No APK sideload needed)
        </div>
        <PWAInstallButton onNotify={onNotify} />
      </div>

      {/* Live URL copy for PWABuilder.com */}
      {liveUrl && (
        <div className="space-y-1.5 pt-1 border-t border-slate-100">
          <div className="text-[11px] font-bold text-slate-700">
            Build Signed APK Online (via PWABuilder.com)
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              readOnly
              value={liveUrl}
              aria-label="Live app URL for APK builder"
              className="flex-1 min-w-0 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] font-mono-tabular text-slate-700"
            />
            <button
              type="button"
              onClick={handleCopyUrl}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
