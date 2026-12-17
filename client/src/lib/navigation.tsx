'use client';

import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from 'next/navigation';
import { AnchorHTMLAttributes, ReactNode, useCallback, useMemo } from 'react';

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> &
  Omit<NextLinkProps, 'href'> & {
    to?: string;
    href?: string;
    children?: ReactNode;
  };

export function Link({ to, href, children, ...rest }: LinkProps) {
  const target = href ?? to ?? '/';
  return (
    <NextLink href={target} {...rest}>
      {children}
    </NextLink>
  );
}

type NavLinkClassName = string | ((state: { isActive: boolean }) => string);

type NavLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'className'
> &
  Omit<NextLinkProps, 'href'> & {
    to: string;
    end?: boolean;
    className?: NavLinkClassName;
    children: ReactNode;
  };

export function NavLink({
  to,
  end = false,
  className,
  children,
  ...rest
}: NavLinkProps) {
  const pathname = usePathname() || '/';
  const normalizedTo = to === '.' ? '/' : to.replace(/\/+$/, '') || '/';
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  const isActive = end
    ? normalizedPath === normalizedTo
    : normalizedTo === '/'
      ? normalizedPath === '/'
      : normalizedPath === normalizedTo ||
        normalizedPath.startsWith(`${normalizedTo}/`);

  const resolvedClassName =
    typeof className === 'function' ? className({ isActive }) : className;

  return (
    <NextLink href={normalizedTo} className={resolvedClassName} {...rest}>
      {children}
    </NextLink>
  );
}

type NavigateOptions = {
  replace?: boolean;
  state?: Record<string, unknown>;
};

export function useNavigate() {
  const router = useRouter();

  return useCallback(
    (to: string | number, options?: NavigateOptions) => {
      if (typeof to === 'number') {
        if (to < 0) router.back();
        else router.forward();
        return;
      }

      let target = to;
      if (options?.state && typeof options.state.email === 'string') {
        const sep = target.includes('?') ? '&' : '?';
        target = `${target}${sep}email=${encodeURIComponent(options.state.email)}`;
      }

      if (options?.replace) {
        router.replace(target);
      } else {
        router.push(target);
      }
    },
    [router]
  );
}

export function useLocation() {
  const pathname = usePathname() || '/';
  const searchParams = useNextSearchParams();
  const queryString = searchParams?.toString() || '';

  return useMemo(
    () => ({
      pathname,
      search: queryString ? `?${queryString}` : '',
      hash: '',
      state: null as Record<string, unknown> | null,
      key: pathname,
    }),
    [pathname, queryString]
  );
}

type SetSearchParamsInit =
  | URLSearchParams
  | Record<string, string | string[]>
  | ((prev: URLSearchParams) => URLSearchParams);

export function useSearchParams(): [
  URLSearchParams,
  (next: SetSearchParamsInit, options?: { replace?: boolean }) => void,
] {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const readonlyParams = useNextSearchParams();

  const searchParams = useMemo(
    () => new URLSearchParams(readonlyParams?.toString() || ''),
    [readonlyParams]
  );

  const setSearchParams = useCallback(
    (next: SetSearchParamsInit, options?: { replace?: boolean }) => {
      let resolved: URLSearchParams;
      if (typeof next === 'function') {
        resolved = next(new URLSearchParams(readonlyParams?.toString() || ''));
      } else if (next instanceof URLSearchParams) {
        resolved = next;
      } else {
        resolved = new URLSearchParams();
        for (const [k, v] of Object.entries(next)) {
          if (Array.isArray(v)) {
            v.forEach((item) => resolved.append(k, item));
          } else if (v !== undefined && v !== null) {
            resolved.set(k, v);
          }
        }
      }

      const qs = resolved.toString();
      const target = qs ? `${pathname}?${qs}` : pathname;
      if (options?.replace) {
        router.replace(target);
      } else {
        router.push(target);
      }
    },
    [pathname, readonlyParams, router]
  );

  return [searchParams, setSearchParams];
}

export function useParams<
  T extends Record<string, string | string[] | undefined> = Record<
    string,
    string | undefined
  >,
>() {
  return useNextParams() as T;
}
