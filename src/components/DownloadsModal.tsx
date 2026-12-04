import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, Laptop, Share, Smartphone, X } from 'lucide-react';
import { useAppBridge } from '../context/AppBridgeContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getCopy } from '../utils/i18n';
import { MiqyasLogo } from './MiqyasLogo';

interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

interface GithubRelease {
  tag_name: string;
  html_url: string;
  assets?: ReleaseAsset[];
}

const RELEASES_PAGE = 'https://github.com/Ahmed313paper/project/releases/download/v1.2.0/Miqyas.apk';
const RELEASES_API = 'https://api.github.com/repos/Ahmed313paper/mivra-releases/releases';

export const DownloadsModal: React.FC = () => {
  const { settings, downloadsOpen, setDownloadsOpen } = useAppBridge();
  const { isInstallable, detectedOS, install } = usePWAInstall();
  const t = getCopy(settings.language);

  const [apkUrl, setApkUrl] = useState<string>(RELEASES_PAGE);
  const [releaseTag, setReleaseTag] = useState<string | null>(null);
  const [loadingRelease, setLoadingRelease] = useState<boolean>(false);

  useEffect(() => {
    if (!downloadsOpen) return;
    let active = true;
    setLoadingRelease(true);

    fetch(RELEASES_API)
      .then((res) => (res.ok ? res.json() : []))
      .then((releases: GithubRelease[]) => {
        if (!active || !Array.isArray(releases)) return;
        const miqyasRel =
          releases.find(
            (r) =>
              r.tag_name?.toLowerCase().includes('miqyas') ||
              r.assets?.some((a) => a.name.toLowerCase().includes('miqyas'))
          ) || releases[0];

        if (miqyasRel) {
          setReleaseTag(miqyasRel.tag_name);
          const apkAsset =
            miqyasRel.assets?.find(
              (a) =>
                a.name.toLowerCase().includes('miqyas') && a.name.toLowerCase().endsWith('.apk')
            ) || miqyasRel.assets?.find((a) => a.name.toLowerCase().endsWith('.apk'));

          setApkUrl(apkAsset?.browser_download_url || miqyasRel.html_url || RELEASES_PAGE);
        }
      })
      .catch(() => {
        if (active) setApkUrl(RELEASES_PAGE);
      })
      .finally(() => {
        if (active) setLoadingRelease(false);
      });

    return () => {
      active = false;
    };
  }, [downloadsOpen]);

  if (!downloadsOpen) return null;

  const osLabel =
    detectedOS === 'android'
      ? 'Android / HarmonyOS'
      : detectedOS === 'ios'
      ? 'iOS / iPadOS'
      : 'Windows / macOS / Linux';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.downloads.title}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto scroll-region rounded-t-3xl sm:rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <MiqyasLogo size={42} />
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">{t.downloads.title}</h2>
              <p className="text-xs text-[var(--text-secondary)]">{t.downloads.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDownloadsOpen(false)}
            aria-label={t.downloads.close}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Detected OS Indicator */}
        <div className="flex items-center justify-between rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-2.5 text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">{t.downloads.detectedOs}</span>
          <span dir="ltr" className="math-ltr font-bold text-[#A78BFA]">
            {osLabel}
          </span>
        </div>

        {/* Android / HarmonyOS Card */}
        <div
          className={`rounded-2xl border p-4 space-y-2.5 ${
            detectedOS === 'android'
              ? 'border-[#7C3AED] bg-[#7C3AED]/10'
              : 'border-[var(--border-subtle)] bg-[var(--bg-input)]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#A78BFA]" />
              <span className="text-sm font-bold text-[var(--text-primary)]">
                {t.downloads.androidTitle}
              </span>
            </div>
            {releaseTag && (
              <span dir="ltr" className="math-ltr text-[11px] font-bold text-[#A78BFA]">
                {releaseTag}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{t.downloads.androidDesc}</p>
          <a
            href={apkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] transition"
          >
            <Download className="h-4 w-4" />
            <span>
              {loadingRelease ? t.downloads.checkingRelease : t.downloads.downloadApk}
            </span>
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </a>
        </div>

        {/* iOS / iPadOS Guide */}
        <div
          className={`rounded-2xl border p-4 space-y-2 ${
            detectedOS === 'ios'
              ? 'border-[#7C3AED] bg-[#7C3AED]/10'
              : 'border-[var(--border-subtle)] bg-[var(--bg-input)]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Share className="h-4 w-4 text-[#A78BFA]" />
            <span className="text-sm font-bold text-[var(--text-primary)]">
              {t.downloads.iosTitle}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{t.downloads.iosDesc}</p>
          <div className="space-y-1 text-xs text-[var(--text-primary)] bg-[var(--bg-surface)] rounded-xl p-3 border border-[var(--border-subtle)]">
            <p>{t.downloads.iosStep1}</p>
            <p>{t.downloads.iosStep2}</p>
            <p>{t.downloads.iosStep3}</p>
          </div>
        </div>

        {/* Desktop PWA Card */}
        <div
          className={`rounded-2xl border p-4 space-y-2.5 ${
            detectedOS === 'desktop'
              ? 'border-[#7C3AED] bg-[#7C3AED]/10'
              : 'border-[var(--border-subtle)] bg-[var(--bg-input)]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Laptop className="h-4 w-4 text-[#A78BFA]" />
            <span className="text-sm font-bold text-[var(--text-primary)]">
              {t.downloads.desktopTitle}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{t.downloads.desktopDesc}</p>
          {isInstallable ? (
            <button
              type="button"
              onClick={() => void install()}
              className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9]"
            >
              <Download className="h-4 w-4" />
              <span>{t.downloads.installNow}</span>
            </button>
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
              {t.downloads.manualInstallHint}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
