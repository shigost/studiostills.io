import { useEffect } from 'react';

/**
 * Hook to synchronize application state with URL query parameters.
 * This enables deep linking and browser history navigation.
 * 
 * @param stateMap Object mapping URL parameter values to state setters
 * @param activeState The currently active state value
 */
export function useUrlSync(
  stateMap: Record<string, (value: boolean) => void>,
  activeState: string | null
) {
  // Sync URL to State on load and popstate
  useEffect(() => {
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search);
      const page = params.get('page');
      
      // Reset all states first
      Object.values(stateMap).forEach(setter => setter(false));
      
      // Set active state if page param exists and is valid
      if (page && stateMap[page]) {
        stateMap[page](true);
      }
    };

    // Initial check
    handleUrlChange();

    // Listen for history changes
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  // Sync State to URL
  useEffect(() => {
    if (activeState) {
      const url = new URL(window.location.href);
      url.searchParams.set('page', activeState);
      window.history.pushState({ page: activeState }, '', url.toString());
    } else {
      // If no active state (home), remove page param
      const url = new URL(window.location.href);
      if (url.searchParams.has('page')) {
        url.searchParams.delete('page');
        window.history.pushState({}, '', url.toString());
      }
    }
  }, [activeState]);
}
