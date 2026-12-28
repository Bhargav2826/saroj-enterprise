import { useEffect, useRef } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Subscribe to real-time backend product updates (SSE) and tab-focus refresh.
 */
export const useProductSync = (onSync) => {
  const callbackRef = useRef(onSync);
  callbackRef.current = onSync;

  useEffect(() => {
    let eventSource;
    try {
      eventSource = new EventSource(`${API_BASE_URL}/products/events`);
      eventSource.addEventListener('products-updated', () => {
        callbackRef.current?.();
      });
    } catch {
      // Fallback to visibilitychange if EventSource is unavailable
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        callbackRef.current?.();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (eventSource) {
        eventSource.close();
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);
};
