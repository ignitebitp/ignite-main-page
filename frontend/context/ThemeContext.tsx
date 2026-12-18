'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type Theme = 'dark' | 'light';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (next: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = 'ignite-theme';

interface GridTile {
  id: number;
  delay: number;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('dark');
  const [gridState, setGridState] = useState<{
    active: boolean;
    cols: number;
    rows: number;
    fromTheme: Theme;
    tiles: GridTile[];
  } | null>(null);
  const cleanupTimerRef = useRef<number | null>(null);

  // Sync initial theme from DOM attribute set by inline pre-paint script
  useEffect(() => {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') {
      setThemeState(attr);
      return;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        setThemeState(saved);
        applyThemeToDom(saved);
      } else {
        applyThemeToDom('dark');
      }
    } catch {
      applyThemeToDom('dark');
    }
  }, []);

  useEffect(() => {
    return () => {
      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
      }
    };
  }, []);

  const applyThemeToDom = (next: Theme) => {
    const root = document.documentElement;
    root.setAttribute('data-theme', next);
    if (next === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  const triggerTransition = useCallback((next: Theme, current: Theme) => {
    if (next === current) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof window === 'undefined') {
      applyThemeToDom(next);
      setThemeState(next);
      return;
    }

    if (cleanupTimerRef.current !== null) {
      window.clearTimeout(cleanupTimerRef.current);
    }

    const tileSize = window.innerWidth < 768 ? 32 : 40;
    const cols = Math.min(36, Math.max(12, Math.ceil(window.innerWidth / tileSize)));
    const rows = Math.min(26, Math.max(10, Math.ceil(window.innerHeight / tileSize)));
    const maxDist = Math.max(1, cols - 1 + (rows - 1));
    const maxStaggerMs = 280;

    const tiles: GridTile[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Dark -> Light: peel diagonally from top-left (0,0) to bottom-right
        // Light -> Dark: peel diagonally from top-right (0, cols-1) to bottom-left
        const dist = current === 'dark' ? r + c : r + (cols - 1 - c);
        const delay = Math.round((dist / maxDist) * maxStaggerMs);
        tiles.push({ id: r * cols + c, delay });
      }
    }

    setGridState({
      active: true,
      cols,
      rows,
      fromTheme: current,
      tiles,
    });

    // Apply the new theme underneath immediately on next frame while tiles peel away
    requestAnimationFrame(() => {
      applyThemeToDom(next);
      setThemeState(next);
    });

    cleanupTimerRef.current = window.setTimeout(() => {
      setGridState(null);
      cleanupTimerRef.current = null;
    }, 560);
  }, []);

  const setTheme = useCallback(
    (next: Theme) => {
      triggerTransition(next, theme);
    },
    [theme, triggerTransition]
  );

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    triggerTransition(next, theme);
  }, [theme, triggerTransition]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
      {gridState?.active && (
        <div
          aria-hidden="true"
          className="hs-theme-grid-overlay"
          style={{
            gridTemplateColumns: `repeat(${gridState.cols}, 1fr)`,
            gridTemplateRows: `repeat(${gridState.rows}, 1fr)`,
          }}
        >
          {gridState.tiles.map((tile) => (
            <span
              key={tile.id}
              className={`hs-theme-grid-tile ${
                gridState.fromTheme === 'dark' ? 'hs-tile-dark' : 'hs-tile-light'
              }`}
              style={{ animationDelay: `${tile.delay}ms` }}
            />
          ))}
        </div>
      )}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
