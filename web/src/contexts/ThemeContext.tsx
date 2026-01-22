/**
 * @file ThemeContext.tsx
 * @description
 * Theme context provider for Aura public pages.
 *
 * Provides dark/light theme switching functionality with:
 * - Persistent theme preference (localStorage)
 * - Dynamic color palette based on theme
 * - System preference detection
 */

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

type ThemeMode = 'light' | 'dark';

// Light theme colors (original)
const lightColors = {
  primary: '#8B4513',
  primaryHover: '#7A3B0F',
  primaryDark: '#5D2E0C',
  primaryLight: '#FDF6F0',
  
  accent: '#C65D21',
  accentLight: '#D4845A',
  
  success: '#2D6A4F',
  warning: '#B8860B',
  error: '#A63D40',
  info: '#5C4033',

  background: '#FFFAF5',
  backgroundDark: '#F5EBE0',
  backgroundWarm: '#FFF3E8',
  
  text: '#2D2A26',
  textSecondary: '#5C4033',
  textLight: '#8B7355',
  
  border: '#E0D5C8',
  borderLight: '#EDE6DD',
  
  white: '#FFFFFF',
  
  gradient: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
  gradientWarm: 'linear-gradient(135deg, #FFFAF5 0%, #FFF3E8 100%)',
  gradientAccent: 'linear-gradient(135deg, #A0522D 0%, #C65D21 100%)',
};

// Dark theme colors (premium dark)
const darkColors = {
  primary: '#C4956A',
  primaryHover: '#D4A574',
  primaryDark: '#A67B4D',
  primaryLight: '#2A2520',
  
  accent: '#D4845A',
  accentLight: '#E09970',
  
  success: '#4CAF7D',
  warning: '#D4A84B',
  error: '#CF6B6B',
  info: '#A68B70',

  background: '#1A1714',
  backgroundDark: '#121010',
  backgroundWarm: '#1E1B18',
  
  text: '#F5F0EB',
  textSecondary: '#B8A99A',
  textLight: '#8B7E72',
  
  border: '#3D352E',
  borderLight: '#2D2721',
  
  white: '#1E1B18',
  
  gradient: 'linear-gradient(135deg, #C4956A 0%, #D4A574 100%)',
  gradientWarm: 'linear-gradient(135deg, #1E1B18 0%, #252220 100%)',
  gradientAccent: 'linear-gradient(135deg, #C4956A 0%, #D4845A 100%)',
};

export type ThemeColors = typeof lightColors;

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = 'aura-theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    // Check localStorage first
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    // Default to light
    return 'light';
  });

  // Persist theme preference
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const value = useMemo<ThemeContextValue>(() => ({
    mode,
    colors: mode === 'dark' ? darkColors : lightColors,
    toggleTheme,
    isDark: mode === 'dark',
  }), [mode]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Export color types for external use
export { lightColors, darkColors };
