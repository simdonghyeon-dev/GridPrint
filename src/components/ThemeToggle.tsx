import { useEffect } from 'react';

const STORAGE_KEY = 'color-scheme';

function getMetaElement(): HTMLMetaElement | null {
  if (typeof document === 'undefined') return null;
  return document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
}

function getSystemScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredOverride(): 'light' | 'dark' | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export default function ThemeToggle() {
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const meta = getMetaElement();
      if (!meta) return;
      const next = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : 'light dark';
      meta.content = next;
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleToggle = () => {
    const meta = getMetaElement();
    const systemScheme = getSystemScheme();
    const stored = readStoredOverride();
    const currentMeta = meta?.content;
    const currentlyRendered: 'light' | 'dark' =
      stored ?? (currentMeta === 'light' || currentMeta === 'dark' ? currentMeta : systemScheme);

    const target: 'light' | 'dark' = currentlyRendered === 'dark' ? 'light' : 'dark';

    if (target === systemScheme) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore blocked storage; still update document meta below
      }
      if (meta) meta.content = 'light dark';
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch {
        // Ignore blocked storage; still update document meta below
      }
      if (meta) meta.content = target;
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="inline-flex items-center rounded-md border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-blue-400 hover:bg-slate-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
    >
      <span className="theme-toggle-to-dark items-center gap-1.5">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-3.5 w-3.5 text-amber-300"
        >
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
        <span>다크 모드</span>
        <span className="sr-only">로 전환</span>
      </span>

      <span className="theme-toggle-to-light items-center gap-1.5">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-3.5 w-3.5 text-amber-300"
        >
          <path
            fillRule="evenodd"
            d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
            clipRule="evenodd"
          />
        </svg>
        <span>라이트 모드</span>
        <span className="sr-only">로 전환</span>
      </span>
    </button>
  );
}
