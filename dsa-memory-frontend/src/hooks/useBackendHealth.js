import { useCallback, useEffect, useState } from 'react';
import { checkHealth } from '../services/api';

export function useBackendHealth() {
  const [backendStatus, setBackendStatus] = useState('checking');

  const checkBackend = useCallback(async () => {
    setBackendStatus('checking');
    try {
      await checkHealth();
      setBackendStatus('online');
      return true;
    } catch {
      setBackendStatus('offline');
      return false;
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    checkHealth()
      .then(() => {
        if (isActive) {
          setBackendStatus('online');
        }
      })
      .catch(() => {
        if (isActive) {
          setBackendStatus('offline');
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  return { backendStatus, setBackendStatus, checkBackend };
}
