/**
 * @file PublicNavbar.tsx
 * @description
 * Public navigation bar component for Aura.
 *
 * This navbar is used on all public-facing pages and provides:
 * - Logo with link to homepage
 * - Centered navigation items (La Carte, Ma Commande, Contact)
 * - Theme toggle button (light/dark)
 * - Login button that opens a modal overlay
 * - Support for transparent variant on pages with image backgrounds
 * - Responsive design for mobile and desktop
 */

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button, Typography, Grid, Tooltip } from 'antd';
import {
  CoffeeOutlined,
  BookOutlined,
  ClockCircleOutlined,
  LoginOutlined,
  PhoneOutlined,
  SunOutlined,
  MoonOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { useTheme } from '../contexts/ThemeContext';
import LoginModal from './LoginModal';

const { useBreakpoint } = Grid;

// Navigation items centrés (actions principales)
const navItems = [
  { key: '/order', label: 'La Carte', icon: <BookOutlined /> },
  { key: '/reservation', label: 'Réserver', icon: <CalendarOutlined /> },
  { key: '/my-tracking', label: 'Mes Suivis', icon: <ClockCircleOutlined /> },
  { key: '/contact', label: 'Contact', icon: <PhoneOutlined /> },
];

interface PublicNavbarProps {
  /** Use transparent variant for pages with image backgrounds */
  variant?: 'default' | 'transparent';
}

export default function PublicNavbar({ variant = 'default' }: PublicNavbarProps) {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const location = useLocation();
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const { colors, toggleTheme, isDark } = useTheme();

  const isTransparent = variant === 'transparent';

  const buttonBg = isTransparent ? 'transparent' : 'transparent';
  const buttonActiveBg = isTransparent ? 'rgba(255,255,255,0.25)' : colors.primaryLight;
  const buttonBorder = isTransparent ? 'transparent' : 'transparent';
  const buttonActiveBorder = isTransparent ? 'rgba(255,255,255,0.5)' : colors.primary;
  const buttonColor = isTransparent ? '#FFFFFF' : colors.textSecondary;
  const buttonActiveColor = isTransparent ? '#FFFFFF' : colors.primary;
  const textColor = isTransparent ? '#FFFFFF' : colors.text;
  const iconColor = isTransparent ? '#FFFFFF' : colors.primary;
  const navbarBg = isTransparent 
    ? 'rgba(0,0,0,0.12)' 
    : (isDark ? colors.backgroundWarm : colors.white);

  return (
    <>
      {/* Header/Navbar */}
      <div
        style={{
          padding: isMobile ? '14px 16px' : '18px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: navbarBg,
          backdropFilter: isTransparent ? 'blur(10px)' : undefined,
          borderBottom: isTransparent ? 'none' : `1px solid ${colors.border}`,
          position: 'relative',
          zIndex: 1
        }}
      >
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <CoffeeOutlined style={{ fontSize: isMobile ? 22 : 26, color: iconColor }} />
          <Typography.Title 
            level={isMobile ? 5 : 4} 
            style={{ margin: 0, color: textColor, fontWeight: 700 }}
          >
            Aura
          </Typography.Title>
        </Link>

        {/* Navigation centrale - Desktop */}
        {!isMobile && (
          <nav
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 8
            }}
          >
            {navItems.map((item) => {
              const isActive = location.pathname === item.key;
              return (
                <Link key={item.key} to={item.key} style={{ textDecoration: 'none' }}>
                  <Button
                    icon={item.icon}
                    style={{
                      background: isActive ? buttonActiveBg : buttonBg,
                      borderColor: isActive ? buttonActiveBorder : buttonBorder,
                      color: isActive ? buttonActiveColor : buttonColor,
                      fontWeight: isActive ? 600 : 500,
                      borderRadius: 10,
                      transition: 'all 0.2s ease',
                      boxShadow: isActive ? (isTransparent ? '0 2px 8px rgba(0,0,0,0.15)' : `0 2px 8px ${isDark ? 'rgba(196, 149, 106, 0.15)' : 'rgba(139, 69, 19, 0.12)'}`) : 'none',
                    }}
                    className={isTransparent ? 'nav-button-transparent' : (isDark ? 'nav-button-dark' : 'nav-button-default')}
                  >
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right side: Theme toggle + Login */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Theme toggle */}
          <Tooltip title={isDark ? 'Mode clair' : 'Mode sombre'}>
            <Button
              type="text"
              icon={isDark ? <SunOutlined /> : <MoonOutlined />}
              onClick={toggleTheme}
              style={{
                color: isTransparent ? '#FFFFFF' : colors.textSecondary,
                width: 36,
                height: 36,
                minWidth: 36,
                padding: 0,
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isTransparent ? 'rgba(255,255,255,0.1)' : (isDark ? colors.background : 'transparent'),
                border: isTransparent ? '1px solid rgba(255,255,255,0.2)' : `1px solid ${colors.border}`,
                transition: 'all 0.2s ease'
              }}
              className={isTransparent ? 'nav-button-transparent' : (isDark ? 'nav-button-dark' : 'nav-button-default')}
            />
          </Tooltip>

          {/* Bouton Espace Personnel - ouvre la modal */}
          <Button
            icon={<LoginOutlined />}
            onClick={() => setLoginModalOpen(true)}
            style={{
              height: 36,
              background: isTransparent ? 'rgba(255,255,255,0.15)' : (isDark ? colors.background : 'transparent'),
              borderColor: isTransparent ? 'rgba(255,255,255,0.3)' : colors.border,
              color: buttonColor,
              fontWeight: 500,
              borderRadius: 10,
              transition: 'all 0.2s ease'
            }}
            className={isTransparent ? 'nav-button-transparent' : (isDark ? 'nav-button-dark' : 'nav-button-default')}
          >
            {isMobile ? '' : 'Espace Personnel'}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation (items centrés uniquement) */}
      {isMobile && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 6,
            padding: '12px 16px',
            background: isTransparent ? 'rgba(0,0,0,0.2)' : (isDark ? colors.background : colors.backgroundDark),
            backdropFilter: isTransparent ? 'blur(10px)' : undefined,
            position: 'relative',
            zIndex: 1,
            flexWrap: 'wrap'
          }}
        >
          {navItems.map((item) => {
            const isActive = location.pathname === item.key;
            return (
              <Link key={item.key} to={item.key} style={{ textDecoration: 'none' }}>
                <Button
                  icon={item.icon}
                  size="small"
                  style={{
                    background: isActive ? buttonActiveBg : buttonBg,
                    borderColor: isActive ? buttonActiveBorder : buttonBorder,
                    color: isActive ? buttonActiveColor : buttonColor,
                    fontWeight: isActive ? 600 : 500,
                    borderRadius: 8,
                    fontSize: 12,
                    boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                  }}
                  className={isTransparent ? 'nav-button-transparent' : (isDark ? 'nav-button-dark' : 'nav-button-default')}
                >
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </div>
      )}

      {/* Login Modal */}
      <LoginModal 
        open={loginModalOpen} 
        onClose={() => setLoginModalOpen(false)} 
      />

      {/* CSS for hover effects */}
      <style>{`
        .nav-button-transparent:hover {
          background: rgba(255,255,255,0.2) !important;
          border-color: rgba(255,255,255,0.4) !important;
          color: white !important;
          transform: translateY(-1px);
        }
        .nav-button-default:hover {
          background: ${colors.primaryLight} !important;
          border-color: ${colors.primary} !important;
          color: ${colors.primary} !important;
          transform: translateY(-1px);
        }
        .nav-button-dark:hover {
          background: ${colors.primaryLight} !important;
          border-color: ${colors.primary} !important;
          color: ${colors.primary} !important;
          transform: translateY(-1px);
        }
      `}</style>
    </>
  );
}
