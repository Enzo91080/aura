import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, Typography, Space, Grid, Drawer, Avatar, Tooltip } from 'antd';
import { 
  AppstoreOutlined, 
  OrderedListOutlined, 
  HistoryOutlined,
  LogoutOutlined, 
  MenuOutlined,
  UserOutlined,
  CoffeeOutlined,
  TableOutlined,
  SunOutlined,
  MoonOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { useAuth } from '../utils/auth';
import { useTheme } from '../contexts/ThemeContext';

const { Header, Sider, Content } = Layout;
const { useBreakpoint } = Grid;

const drawerWidth = 260;

/**
 * @file AppShell.tsx
 * @description
 * Main layout wrapper for the back-office (admin) interface.
 *
 * This component provides:
 * - Responsive navigation (sidebar on desktop, drawer on mobile)
 * - Application header with user info and logout
 * - Route-aware menu highlighting
 * - Consistent layout and spacing for admin pages
 *
 * Used as a layout wrapper around admin routes.
 *
 * @example
 * <AppShell>
 *   <OrdersPage />
 * </AppShell>
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const loc = useLocation();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { colors, isDark, toggleTheme } = useTheme();

  const selectedKey = useMemo(() => {
    if (loc.pathname.startsWith('/admin/reservations')) return '/admin/reservations';
    if (loc.pathname.startsWith('/admin/order-history')) return '/admin/order-history';
    if (loc.pathname.startsWith('/admin/orders')) return '/admin/orders';
    if (loc.pathname.startsWith('/admin/tables')) return '/admin/tables';
    if (loc.pathname.startsWith('/admin/menu')) return '/admin/menu';
    return '/admin/menu';
  }, [loc.pathname]);

  const menuItems = [
    {
      key: '/admin/menu',
      icon: <AppstoreOutlined />,
      label: <Link to="/admin/menu" onClick={() => setDrawerOpen(false)}>Menu</Link>
    },
    {
      key: '/admin/tables',
      icon: <TableOutlined />,
      label: <Link to="/admin/tables" onClick={() => setDrawerOpen(false)}>Tables</Link>
    },
    {
      key: '/admin/reservations',
      icon: <CalendarOutlined />,
      label: <Link to="/admin/reservations" onClick={() => setDrawerOpen(false)}>Réservations</Link>
    },
    {
      key: '/admin/orders',
      icon: <OrderedListOutlined />,
      label: <Link to="/admin/orders" onClick={() => setDrawerOpen(false)}>Commandes</Link>
    },
    {
      key: '/admin/order-history',
      icon: <HistoryOutlined />,
      label: <Link to="/admin/order-history" onClick={() => setDrawerOpen(false)}>Historique</Link>
    }
  ];

  const sidebarContent = (
    <>
      {/* Logo section - links to home */}
      <Link 
        to="/"
        onClick={() => setDrawerOpen(false)}
        style={{ 
          height: 68,
          padding: '0 20px',
          borderBottom: `1px solid ${colors.border}`,
          background: isDark ? colors.backgroundWarm : colors.gradientWarm,
          display: 'flex',
          alignItems: 'center',
          textDecoration: 'none',
          transition: 'opacity 0.2s ease'
        }}
      >
        <Space align="center" size={10}>
          <CoffeeOutlined style={{ fontSize: 26, color: colors.primary }} />
          <Typography.Title level={5} style={{ margin: 0, color: colors.text, fontWeight: 700 }}>
            Aura
          </Typography.Title>
        </Space>
      </Link>

      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        items={menuItems}
        style={{ 
          border: 'none',
          background: 'transparent',
          padding: '12px 8px'
        }}
      />

    </>
  );

  return (
    <Layout style={{ minHeight: '100dvh' }}>
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sider 
          width={drawerWidth} 
          theme="light" 
          style={{ 
            borderRight: `1px solid ${colors.border}`,
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            zIndex: 100,
            background: isDark ? colors.background : '#FFFFFF',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {sidebarContent}
        </Sider>
      )}

      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          width={300}
          styles={{ 
            body: { padding: 0, display: 'flex', flexDirection: 'column', background: isDark ? colors.background : '#FFFFFF' },
            header: { display: 'none' },
            content: { background: isDark ? colors.background : '#FFFFFF' }
          }}
        >
          {sidebarContent}
          
          {/* User info in drawer for mobile */}
          <div style={{ 
            padding: 18, 
            borderTop: `1px solid ${colors.border}`,
            marginTop: 'auto',
            background: isDark ? colors.backgroundWarm : colors.backgroundDark
          }}>
            <Space direction="vertical" style={{ width: '100%' }} size={14}>
              <Space>
                <Avatar 
                  icon={<UserOutlined />} 
                  style={{ backgroundColor: colors.primary }}
                />
                <div>
                  <Typography.Text strong style={{ display: 'block', fontSize: 14, color: colors.text }}>
                    {user?.email}
                  </Typography.Text>
                  <Typography.Text style={{ fontSize: 12, color: colors.textSecondary }}>
                    {user?.role}
                  </Typography.Text>
                </div>
              </Space>
              <Space style={{ width: '100%' }}>
                <Tooltip title={isDark ? 'Mode clair' : 'Mode sombre'}>
                  <Button
                    icon={isDark ? <SunOutlined /> : <MoonOutlined />}
                    onClick={toggleTheme}
                    style={{ 
                      borderColor: colors.border,
                      color: colors.textSecondary
                    }}
                  />
                </Tooltip>
                <Button 
                  icon={<LogoutOutlined />} 
                  onClick={() => {
                    setDrawerOpen(false);
                    logout();
                  }}
                  danger
                  style={{ flex: 1 }}
                >
                  Déconnexion
                </Button>
              </Space>
            </Space>
          </div>
        </Drawer>
      )}

      <Layout style={{ marginLeft: isMobile ? 0 : drawerWidth, background: isDark ? colors.background : colors.backgroundDark }}>
        <Header
          style={{
            background: isDark ? colors.background : '#FFFFFF',
            borderBottom: `1px solid ${colors.border}`,
            padding: isMobile ? '0 14px' : '0 20px',
            position: 'sticky',
            top: 0,
            zIndex: 99,
            height: isMobile ? 60 : 68,
            lineHeight: isMobile ? '60px' : '68px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: isDark ? 'none' : '0 2px 8px rgba(45, 42, 38, 0.04)'
          }}
        >
          {isMobile ? (
            <>
              <Button 
                type="text" 
                icon={<MenuOutlined />} 
                onClick={() => setDrawerOpen(true)}
                style={{ marginLeft: -8, color: colors.textSecondary }}
              />
              <Typography.Text strong style={{ color: colors.text, fontSize: 16 }}>
                {loc.pathname.includes('order-history') ? 'Historique' : loc.pathname.includes('orders') ? 'Commandes' : loc.pathname.includes('tables') ? 'Tables' : 'Menu'}
              </Typography.Text>
              <Avatar 
                icon={<UserOutlined />} 
                size="small"
                style={{ backgroundColor: colors.primary }}
              />
            </>
          ) : (
            <>
              <Typography.Text strong style={{ color: colors.text, fontSize: 15 }}>
                Gestion
              </Typography.Text>
              <Space align="center" size={12}>
                <Space size={8}>
                  <Avatar 
                    icon={<UserOutlined />} 
                    size="small"
                    style={{ backgroundColor: colors.primary }}
                  />
                  <Typography.Text style={{ color: colors.textSecondary }}>
                    {user?.email} <span style={{ color: colors.textLight }}>({user?.role})</span>
                  </Typography.Text>
                </Space>
                <Tooltip title={isDark ? 'Mode clair' : 'Mode sombre'}>
                  <Button
                    type="text"
                    icon={isDark ? <SunOutlined /> : <MoonOutlined />}
                    onClick={toggleTheme}
                    style={{ 
                      color: colors.textSecondary,
                      width: 36,
                      height: 36
                    }}
                  />
                </Tooltip>
                <Button 
                  icon={<LogoutOutlined />} 
                  onClick={logout}
                  style={{ borderColor: colors.border, color: colors.textSecondary }}
                >
                  Déconnexion
                </Button>
              </Space>
            </>
          )}
        </Header>

        <Content 
          style={{ 
            padding: isMobile ? 14 : 24, 
            background: isDark ? colors.backgroundWarm : colors.background, 
            minHeight: 'calc(100dvh - 68px)' 
          }}
        >
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>{children}</div>
        </Content>
      </Layout>

      {/* Global admin styles for dark mode */}
      <style>{`
        .ant-menu-light .ant-menu-item-selected {
          background: ${isDark ? colors.backgroundWarm : colors.primaryLight} !important;
          color: ${colors.primary} !important;
        }
        .ant-menu-light .ant-menu-item:hover {
          background: ${isDark ? colors.backgroundWarm : colors.backgroundDark} !important;
        }
        .ant-menu-light .ant-menu-item {
          color: ${colors.textSecondary} !important;
        }
        .ant-table {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
        }
        .ant-table-thead > tr > th {
          background: ${isDark ? colors.backgroundWarm : colors.backgroundDark} !important;
          color: ${colors.text} !important;
          border-bottom: 1px solid ${colors.border} !important;
        }
        .ant-table-tbody > tr > td {
          border-bottom: 1px solid ${colors.border} !important;
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
          color: ${colors.text} !important;
        }
        .ant-table-tbody > tr:hover > td {
          background: ${isDark ? colors.backgroundWarm : colors.backgroundDark} !important;
        }
        .ant-card {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
        }
        .ant-modal-content {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
        }
        .ant-modal-header {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
          border-bottom: 1px solid ${colors.border} !important;
        }
        .ant-modal-title {
          color: ${colors.text} !important;
        }
        .ant-input, .ant-input-number, .ant-input-number-input, .ant-select-selector, .ant-picker {
          background: ${isDark ? colors.backgroundWarm : '#FFFFFF'} !important;
          border-color: ${colors.border} !important;
          color: ${colors.text} !important;
        }
        .ant-input::placeholder, .ant-input-number-input::placeholder {
          color: ${isDark ? 'rgba(245, 240, 235, 0.5)' : colors.textLight} !important;
        }
        .ant-select-selection-placeholder, .ant-picker-input > input::placeholder {
          color: ${isDark ? 'rgba(245, 240, 235, 0.5)' : colors.textLight} !important;
        }
        .ant-picker-input > input {
          color: ${colors.text} !important;
        }
        .ant-picker-suffix, .ant-picker-separator {
          color: ${colors.textSecondary} !important;
        }
        .ant-picker-clear {
          background: ${isDark ? colors.backgroundWarm : '#FFFFFF'} !important;
          color: ${colors.textSecondary} !important;
        }
        .ant-select-selection-item {
          color: ${colors.text} !important;
        }
        .ant-select-arrow {
          color: ${colors.textSecondary} !important;
        }
        .ant-form-item-label > label {
          color: ${colors.text} !important;
        }
        .ant-segmented {
          background: ${isDark ? colors.backgroundWarm : colors.backgroundDark} !important;
        }
        .ant-segmented-item {
          color: ${isDark ? 'rgba(245, 240, 235, 0.7)' : colors.textSecondary} !important;
        }
        .ant-segmented-item-selected {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
          color: ${colors.text} !important;
        }
        .ant-segmented-item:hover {
          color: ${colors.text} !important;
        }
        .ant-segmented-thumb {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
        }
        .ant-segmented .ant-segmented-item-label {
          min-height: auto !important;
        }
        .ant-empty-description {
          color: ${colors.textSecondary} !important;
        }
        .ant-pagination-item {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
          border-color: ${colors.border} !important;
        }
        .ant-pagination-item a {
          color: ${colors.text} !important;
        }
        .ant-pagination-item-active {
          border-color: ${colors.primary} !important;
        }
        .ant-pagination-item-active a {
          color: ${colors.primary} !important;
        }
        .ant-pagination-prev .ant-pagination-item-link,
        .ant-pagination-next .ant-pagination-item-link {
          color: ${colors.textSecondary} !important;
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
          border-color: ${colors.border} !important;
        }
        .ant-pagination-disabled .ant-pagination-item-link {
          color: ${colors.textLight} !important;
        }
        .ant-select-dropdown {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
        }
        .ant-select-item {
          color: ${colors.text} !important;
        }
        .ant-select-item-option-active {
          background: ${isDark ? colors.backgroundWarm : colors.backgroundDark} !important;
        }
        .ant-select-item-option-selected {
          background: ${isDark ? colors.backgroundWarm : colors.primaryLight} !important;
        }
        .ant-picker-panel-container {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
        }
        .ant-picker-header, .ant-picker-header button {
          color: ${colors.text} !important;
        }
        .ant-picker-content th, .ant-picker-content td {
          color: ${colors.text} !important;
        }
        .ant-picker-cell-in-view {
          color: ${colors.text} !important;
        }
        .ant-picker-cell:hover .ant-picker-cell-inner {
          background: ${isDark ? colors.backgroundWarm : colors.backgroundDark} !important;
        }
        .ant-picker-cell-selected .ant-picker-cell-inner {
          background: ${colors.primary} !important;
        }
        .ant-input-textarea textarea {
          background: ${isDark ? colors.backgroundWarm : '#FFFFFF'} !important;
          color: ${colors.text} !important;
        }
        .ant-input-textarea textarea::placeholder {
          color: ${isDark ? 'rgba(245, 240, 235, 0.5)' : colors.textLight} !important;
        }
        .ant-tag {
          color: ${colors.text} !important;
        }
        .ant-popover-inner {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
        }
        .ant-popover-title, .ant-popconfirm-title, .ant-popconfirm-description {
          color: ${colors.text} !important;
        }
        .ant-tooltip-inner {
          background: ${isDark ? colors.backgroundWarm : 'rgba(0, 0, 0, 0.85)'} !important;
          color: ${isDark ? colors.text : '#FFFFFF'} !important;
        }
        .ant-btn-text {
          color: ${colors.textSecondary} !important;
        }
        .ant-btn-text:hover {
          color: ${colors.text} !important;
          background: ${isDark ? colors.backgroundWarm : colors.backgroundDark} !important;
        }
        .ant-btn-default {
          background: ${isDark ? colors.background : '#FFFFFF'} !important;
          border-color: ${colors.border} !important;
          color: ${colors.textSecondary} !important;
        }
        .ant-btn-default:hover {
          border-color: ${colors.primary} !important;
          color: ${colors.primary} !important;
        }
        .ant-btn-default .anticon {
          color: inherit !important;
        }
      `}</style>
    </Layout>
  );
}
