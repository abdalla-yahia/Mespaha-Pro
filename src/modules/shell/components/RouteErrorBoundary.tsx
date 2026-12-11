import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ErrorBoundary } from './ErrorBoundary';

export type RouteErrorBoundaryProps = {
  children: ReactNode;
  /** Designed fallback shown when this route crashes. */
  fallback: ReactNode;
};

/**
 * Per-route error boundary (rule 03 §10). Keyed by the current pathname,
 * so navigating away and back resets the boundary — a crash on one route
 * never blanks the app, and never sticks after the user leaves the route.
 */
export function RouteErrorBoundary({ children, fallback }: RouteErrorBoundaryProps) {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary key={pathname} fallback={fallback}>
      {children}
    </ErrorBoundary>
  );
}
