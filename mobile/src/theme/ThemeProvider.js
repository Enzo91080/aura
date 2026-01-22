/**
 * @file ThemeProvider.js
 * @description Theme provider and hook for managing light/dark mode in the Smart Café application.
 * Utilizes React Context to supply theme information and user preferences throughout the app.
 * @module theme/ThemeProvider
 */
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme } from './themes';

const STORAGE_KEY = 'theme.preference'; // 'light' | 'dark' | 'system'

const ThemeModeContext = createContext(null);

/**
 * Fournit le thème global à l'application et gère la persistance de la préférence utilisateur.
 *
 * Comportement :
 * - Charge la préférence sauvegardée dans AsyncStorage.
 * - Par défaut, suit le mode système (`useColorScheme`).
 * - Permet de basculer entre `light` et `dark`, ou de revenir au mode système.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Contenu enveloppé par le provider.
 * @returns {JSX.Element} Provider de thème avec contexte.
 *
 * @example
 * <ThemeProvider>
 *   <App />
 * </ThemeProvider>
 */
export function ThemeProvider({ children }) {
  const system = useColorScheme();
  // Par défaut, utiliser le thème système
  const [preference, setPreference] = useState('system');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        // On charge la préférence sauvegardée si elle existe
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          setPreference(saved);
        }
        // Sinon on garde 'system' par défaut (thème basé sur le système)
      } catch {
        // ignore - on garde 'system' par défaut
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  const theme = useMemo(() => {
    // Si preference est 'system', on utilise le thème système
    const mode = preference === 'system' ? system : preference;
    return mode === 'dark' ? darkTheme : lightTheme;
  }, [preference, system]);

  const value = useMemo(() => {
    // Change le thème manuellement (pour une future page de paramètres)
    const setTheme = async (newPreference) => {
      if (newPreference !== 'light' && newPreference !== 'dark' && newPreference !== 'system') return;
      setPreference(newPreference);
      try {
        await AsyncStorage.setItem(STORAGE_KEY, newPreference);
      } catch {
        // ignore
      }
    };

    // Toggle simple entre light/dark (ignore system)
    const toggle = async () => {
      const currentMode = preference === 'system' ? system : preference;
      const next = currentMode === 'dark' ? 'light' : 'dark';
      await setTheme(next);
    };

    // Réinitialiser vers le thème système
    const setSystem = async () => {
      await setTheme('system');
    };

    return {
      theme,
      preference,
      isDark: theme === darkTheme,
      toggle,
      setTheme,
      setSystem,
      isReady
    };
  }, [theme, preference, system, isReady]);

  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>;
}

/**
 * Hook pour accéder au thème et aux méthodes de gestion du mode clair/sombre.
 *
 * Doit être utilisé **à l'intérieur** d'un `ThemeProvider`.
 *
 * @returns {ThemeModeContextValue} Objet contenant `theme`, `preference`, `toggle`, `setSystem` et `isReady`.
 *
 * @example
 * const { theme, toggle, setSystem } = useThemeMode();
 */
export function useThemeMode() {
  const ctx = useContext(ThemeModeContext);
  if (!ctx) throw new Error('useThemeMode must be used within ThemeProvider');
  return ctx;
}
