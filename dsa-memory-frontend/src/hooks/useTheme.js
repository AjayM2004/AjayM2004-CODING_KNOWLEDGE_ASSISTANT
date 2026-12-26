import { useEffect, useState } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState(() =>
    window.localStorage.getItem('dsa-memory-theme') === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => {
    window.localStorage.setItem('dsa-memory-theme', theme);
  }, [theme]);

  return [theme, setTheme];
}
