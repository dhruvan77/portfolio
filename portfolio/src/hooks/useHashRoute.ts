import { useCallback, useEffect, useState } from 'react';
import { ChamberId, ProjectSlug } from '../data/types';
import { buildHashRoute, parseHashRoute, ParsedRoute } from '../utils/routing';

export function useHashRoute() {
  const [route, setRoute] = useState<ParsedRoute>(() => {
    if (typeof window === 'undefined') {
      return { chamber: 'hub', projectSlug: null };
    }
    return parseHashRoute(window.location.hash);
  });

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const pushRoute = useCallback((chamber: ChamberId, projectSlug?: ProjectSlug | null) => {
    const targetHash = buildHashRoute(chamber, projectSlug ?? null);
    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    setRoute({ chamber, projectSlug: projectSlug ?? null });
  }, []);

  return { route, pushRoute };
}
