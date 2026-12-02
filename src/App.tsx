import { Component, type ErrorInfo, type ReactNode, useEffect, useState } from 'react';
import './firebase';

type DialogState =
  | {
      kind: 'alert' | 'confirm';
      message: string;
      resolve: (value: boolean) => void;
    }
  | null;

declare global {
  interface Window {
    __qxAlert?: (message: string) => Promise<void>;
    __qxConfirm?: (message: string) => Promise<boolean>;
    __qxOpen?: (url: string) => void;
    toast?: (msg: string, type?: string) => void;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[AppErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[2147483646] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-white/10 bg-[#252b3a] p-5 text-[#eaecef] shadow-2xl">
            <div className="mb-2 text-base font-bold text-white">Connection Error</div>
            <div className="mb-4 break-words text-xs text-[#c6ccd8]">{this.state.message}</div>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="w-full rounded-lg bg-[#0ecb81] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0ab36e]"
            >
              Dismiss
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function makeFallbackBadgeSvg(altText: string): string {
  const label = (altText || 'FX')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 3)
    .toUpperCase() || 'FX';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#2a3040"/><circle cx="20" cy="20" r="18" fill="none" stroke="#3d455c" stroke-width="2"/><text x="20" y="24" text-anchor="middle" fill="#eaecef" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="700">${label}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function BridgeOverlay() {
  const [dialog, setDialog] = useState<DialogState>(null);

  useEffect(() => {
    window.__qxAlert = (message: string) =>
      new Promise<void>((resolve) => {
        setDialog({
          kind: 'alert',
          message: String(message ?? ''),
          resolve: () => resolve(),
        });
      });

    window.__qxConfirm = (message: string) =>
      new Promise<boolean>((resolve) => {
        setDialog({
          kind: 'confirm',
          message: String(message ?? ''),
          resolve,
        });
      });

    window.__qxOpen = (url: string) => {
      const targetUrl = String(url ?? '').trim();
      if (!targetUrl || targetUrl === '#') return;
      try {
        const link = document.createElement('a');
        link.href = targetUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
      } catch {
        if (typeof window.toast === 'function') {
          window.toast(`Open link: ${targetUrl}`, 'info');
        }
      }
    };

    const handleImgError = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLImageElement)) return;
      if (target.dataset.qxFallbackApplied === '1') return;
      target.dataset.qxFallbackApplied = '1';
      target.src = makeFallbackBadgeSvg(target.alt || target.getAttribute('aria-label') || 'FX');
    };

    document.addEventListener('error', handleImgError, true);

    return () => {
      document.removeEventListener('error', handleImgError, true);
    };
  }, []);

  if (!dialog) {
    return null;
  }

  const closeWith = (accepted: boolean) => {
    const current = dialog;
    setDialog(null);
    current.resolve(accepted);
  };

  return (
    <div
      id="qx-bridge-overlay"
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[2147483645] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeWith(dialog.kind === 'alert');
        }
      }}
    >
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-[#252b3a] p-5 text-[#eaecef] shadow-2xl">
        <div className="mb-3 text-base font-bold tracking-tight text-white">
          {dialog.kind === 'confirm' ? 'Confirm Action' : 'Notice'}
        </div>
        <div className="mb-5 whitespace-pre-line text-sm leading-relaxed text-[#c6ccd8]">
          {dialog.message}
        </div>
        <div className="flex items-center justify-end gap-2.5">
          {dialog.kind === 'confirm' && (
            <button
              type="button"
              onClick={() => closeWith(false)}
              className="min-h-[40px] rounded-lg border border-white/10 bg-[#32394a] px-4 py-2 text-sm font-semibold text-[#d3d8e3] transition hover:bg-[#3c4458]"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={() => closeWith(true)}
            className="min-h-[40px] rounded-lg bg-[#0ecb81] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0ab36e]"
          >
            {dialog.kind === 'confirm' ? 'Confirm' : 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BridgeOverlay />
    </AppErrorBoundary>
  );
}
