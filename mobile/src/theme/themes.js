
/**
 * Smart Café Graphic Charter (MD3)
 * ---------------------------------
 * Warm tones inspired by coffee and the cozy ambiance of a modern café.
 * Based on the web theme for consistent UI/UX across platforms.
 * 
 * Contains:
 * - Exportable color palette for direct use in components
 * - Light and Dark themes for react-native-paper (MD3)
 */
import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

/**
 * Main Smart Café color palette.
 * Used to build both light and dark themes.
 */
export const colors = {
  // Couleurs principales - Tons café/caramel
  primary: '#8B4513',           // Brun café (Saddle Brown)
  primaryHover: '#7A3B0F',
  primaryDark: '#5D2E0C',
  primaryLight: '#FDF6F0',

  // Accent chaud pour certains éléments
  accent: '#C65D21',            // Orange brûlé/caramel
  accentLight: '#D4845A',

  // Couleurs sémantiques
  success: '#2D6A4F',
  warning: '#B8860B',           // Or foncé
  error: '#A63D40',
  info: '#5C4033',

  // Couleurs de fond
  background: '#FFFAF5',        // Crème très clair
  backgroundDark: '#F5EBE0',    // Beige
  backgroundWarm: '#FFF3E8',

  // Couleurs de texte
  text: '#2D2A26',              // Brun très foncé
  textSecondary: '#5C4033',     // Brun moyen
  textLight: '#8B7355',         // Brun clair

  // Bordures
  border: '#E0D5C8',
  borderLight: '#EDE6DD',

  // Utilitaires
  white: '#FFFFFF',
};


/**
 * Light theme colors for Smart Café (React Native Paper MD3)
 * @type {import('react-native-paper').Theme['colors']}
 */
const smartCafeLightColors = {
  ...MD3LightTheme.colors,

  // Couleurs principales - Brun café
  primary: colors.primary,
  onPrimary: colors.white,
  primaryContainer: colors.primaryLight,
  onPrimaryContainer: colors.primaryDark,

  // Secondaire - Accent caramel/orange brûlé
  secondary: colors.accent,
  onSecondary: colors.white,
  secondaryContainer: '#FFEDD5',
  onSecondaryContainer: colors.primaryDark,

  // Tertiaire - Vert succès (cohérent avec le thème café)
  tertiary: colors.success,
  onTertiary: colors.white,
  tertiaryContainer: '#D8F3E8',
  onTertiaryContainer: '#1B4332',

  // Fonds
  background: colors.background,
  onBackground: colors.text,
  surface: colors.white,
  onSurface: colors.text,
  surfaceVariant: colors.backgroundDark,
  onSurfaceVariant: colors.textSecondary,

  // Bordures
  outline: colors.border,
  outlineVariant: colors.borderLight,

  // Erreur
  error: colors.error,
  onError: colors.white,
  errorContainer: '#FDEAEA',
  onErrorContainer: '#6B2426',

  // Couleurs d'élévation (ombres chaudes)
  elevation: {
    level0: 'transparent',
    level1: colors.white,
    level2: colors.backgroundWarm,
    level3: colors.backgroundDark,
    level4: colors.backgroundDark,
    level5: colors.backgroundDark,
  },
};

/**
 * Dark theme colors for Smart Café (React Native Paper MD3)
 * @type {import('react-native-paper').Theme['colors']}
 */
const smartCafeDarkColors = {
  ...MD3DarkTheme.colors,

  // Couleurs principales - Version claire du brun pour le dark mode
  primary: '#D4A574',           // Brun café clair
  onPrimary: '#2D1A0D',
  primaryContainer: '#5D2E0C',
  onPrimaryContainer: '#FDF6F0',

  // Secondaire - Accent caramel clair
  secondary: '#FDBA74',
  onSecondary: '#2D1A0D',
  secondaryContainer: '#7C2D12',
  onSecondaryContainer: '#FFEDD5',

  // Tertiaire - Vert succès clair
  tertiary: '#6FCF97',
  onTertiary: '#1B4332',
  tertiaryContainer: '#1B4332',
  onTertiaryContainer: '#D8F3E8',

  // Fonds - Tons sombres chaleureux
  background: '#1A1410',        // Brun très foncé
  onBackground: '#F5EBE0',
  surface: '#241C16',           // Brun foncé
  onSurface: '#F5EBE0',
  surfaceVariant: '#3D2E24',    // Brun moyen foncé
  onSurfaceVariant: '#D4C4B5',

  // Bordures
  outline: '#5C4033',
  outlineVariant: '#3D2E24',

  // Erreur
  error: '#F5A5A8',
  onError: '#5C1A1C',
  errorContainer: '#6B2426',
  onErrorContainer: '#FDEAEA',

  // Couleurs d'élévation
  elevation: {
    level0: 'transparent',
    level1: '#241C16',
    level2: '#2D231B',
    level3: '#362A20',
    level4: '#3D2E24',
    level5: '#453529',
  },
};


/**
 * Smart Café Light Theme for React Native Paper
 */

export const lightTheme = {
  ...MD3LightTheme,
  roundness: 12,
  colors: smartCafeLightColors,
};

/**
 * Smart Café Dark Theme for React Native Paper
 */
export const darkTheme = {
  ...MD3DarkTheme,
  roundness: 12,
  colors: smartCafeDarkColors,
};
