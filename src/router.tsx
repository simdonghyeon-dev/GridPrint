import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';

export function normalizePath(rawPath: string): string {
  const withoutQuery = rawPath.split(/[?#]/)[0] || '/';
  const withLeadingSlash = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  if (withLeadingSlash === '/') return '/';
  return withLeadingSlash.replace(/\/+$/, '') || '/';
}

type RouterContextValue = {
  pathname: string;
  navigate: (to: string) => void;
};

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  navigate: () => {},
});

export function RouterProvider({
  initialPath,
  children,
}: {
  initialPath?: string;
  children: ReactNode;
}) {
  const [pathname, setPathname] = useState<string>(() => {
    if (typeof initialPath === 'string') {
      return normalizePath(initialPath);
    }
    if (typeof window !== 'undefined') {
      return normalizePath(window.location.pathname);
    }
    return '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (typeof window === 'undefined') return;
    const nextPath = normalizePath(to);
    if (normalizePath(window.location.pathname) !== nextPath) {
      window.history.pushState({}, '', to);
      setPathname(nextPath);
    }
    window.scrollTo({ top: 0, left: 0 });
  }, []);

  const value = useMemo(() => ({ pathname, navigate }), [pathname, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function usePathname(): string {
  return useContext(RouterContext).pathname;
}

export function useNavigate(): (to: string) => void {
  return useContext(RouterContext).navigate;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
  exact?: boolean;
};

export function Link({ to, exact = false, onClick, children, ...rest }: LinkProps) {
  const { pathname, navigate } = useContext(RouterContext);
  const normalizedTarget = normalizePath(to);
  const isCurrent = exact
    ? pathname === normalizedTarget
    : normalizedTarget === '/'
      ? pathname === '/'
      : pathname === normalizedTarget || pathname.startsWith(`${normalizedTarget}/`);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      (rest.target && rest.target !== '_self') ||
      rest.download !== undefined
    ) {
      return;
    }
    if (/^(https?:|mailto:|tel:)/i.test(to)) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  const isExactCurrent = pathname === normalizedTarget;

  return (
    <a
      href={to}
      aria-current={isExactCurrent ? 'page' : undefined}
      data-section-active={!isExactCurrent && isCurrent ? 'true' : undefined}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </a>
  );
}
