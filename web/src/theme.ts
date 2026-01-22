/**
 * @file theme.ts
 * @description
 * Aura design system and theme configuration.
 *
 * This file defines the color palette, gradients, typography, and
 * component styles for the Aura application.
 *
 * Features:
 * - Warm coffee-inspired color palette (primary, accent, semantic)
 * - Background and text colors for light and elevated surfaces
 * - Gradients for primary and accent usage
 * - Ant Design theme token overrides (font, border radius, colors)
 * - Component-specific style overrides (Button, Card, Tag, Input, Modal, Drawer)
 *
 * Usage:
 * Import `colors` to use individual color tokens in components.
 * Import `auraTheme` to apply the theme to the Ant Design provider.
 *
 * Example:
 * ```ts
 * import { ConfigProvider } from 'antd';
 * import { auraTheme } from './theme';
 *
 * <ConfigProvider theme={auraTheme}>
 *   <App />
 * </ConfigProvider>
 * ```
 */

import type { ThemeConfig } from 'antd';

export const colors = {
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

export const auraTheme: ThemeConfig = {
  token: {
    colorPrimary: colors.primary,
    colorSuccess: colors.success,
    colorWarning: colors.warning,
    colorError: colors.error,
    colorInfo: colors.info,

    fontFamily: "'Sora', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: 14,
    borderRadius: 12,
    borderRadiusLG: 16,
    borderRadiusSM: 8,
    
    colorBgContainer: colors.white,
    colorBgLayout: colors.background,
    colorBgElevated: colors.white,
    
    colorText: colors.text,
    colorTextSecondary: colors.textSecondary,
    colorTextTertiary: colors.textLight,
    
    colorBorder: colors.border,
    colorBorderSecondary: colors.borderLight,
    
    colorLink: colors.primary,
    colorLinkHover: colors.primaryHover,
    colorLinkActive: colors.primaryDark,
  },
  components: {
    Button: {
      primaryColor: colors.white,
      borderRadiusLG: 12,
      controlHeightLG: 48,
      fontWeight: 600,
    },
    Card: {
      borderRadiusLG: 16,
      boxShadowTertiary: '0 2px 8px rgba(45, 42, 38, 0.06)',
    },
    Tag: {
      borderRadiusSM: 20,
    },
    Input: {
      borderRadius: 10,
    },
    Modal: {
      borderRadiusLG: 20,
    },
    Drawer: {
      borderRadiusLG: 20,
    },
  },
};

export default auraTheme;
