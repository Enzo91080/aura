/**
 * @file LoginModal.tsx
 * @description
 * Premium login modal component for Aura.
 *
 * This modal provides an elegant login experience that overlays
 * the current page without navigating away, maintaining context.
 *
 * Features:
 * - Dark overlay with blur effect
 * - Centered modal card
 * - Smooth open/close animations
 * - Demo account display
 * - Responsive design
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Form, Grid, Input, Typography } from 'antd';
import { LockOutlined, MailOutlined, CloseOutlined } from '@ant-design/icons';
import { useAuth } from '../utils/auth';
import { useTheme } from '../contexts/ThemeContext';

const { useBreakpoint } = Grid;

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

export default function LoginModal({ open, onClose }: LoginModalProps) {
  const nav = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [form] = Form.useForm();
  const { colors, isDark } = useTheme();

  // Reset form and error when modal opens
  useEffect(() => {
    if (open) {
      setError(null);
      form.setFieldsValue({ email: 'manager@demo.com', password: 'manager123' });
    }
  }, [open, form]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const onFinish = async (values: { email: string; password: string }) => {
    setError(null);
    setLoading(true);
    try {
      await login(values.email, values.password);
      onClose();
      nav('/admin/menu');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div
      onClick={handleOverlayClick}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        padding: isMobile ? 0 : 24,
        animation: 'fadeIn 0.2s ease'
      }}
    >
      {/* Modal */}
      <div
        style={{
          width: '100%',
          maxWidth: isMobile ? '100%' : 460,
          maxHeight: isMobile ? '100%' : '90vh',
          background: isDark ? colors.backgroundWarm : '#FFFFFF',
          borderRadius: isMobile ? 0 : 24,
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideUp 0.3s ease'
        }}
      >
        {/* Modal header */}
        <div 
          style={{ 
            padding: isMobile ? '20px 20px 0' : '28px 32px 0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexShrink: 0
          }}
        >
          <div>
            <Typography.Text
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: colors.primary,
                marginBottom: 8
              }}
            >
              Espace personnel
            </Typography.Text>
            <Typography.Title 
              level={isMobile ? 4 : 3}
              style={{ 
                margin: 0,
                fontWeight: 300,
                color: colors.text
              }}
            >
              Connexion
            </Typography.Title>
          </div>
          
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={onClose}
            style={{ 
              color: colors.textSecondary,
              marginTop: -4,
              marginRight: -8
            }}
          />
        </div>

        {/* Modal body */}
        <div 
          style={{ 
            flex: 1,
            padding: isMobile ? '28px 24px 32px' : '32px 36px 40px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {error && (
            <Alert 
              type="error" 
              showIcon 
              message={error} 
              style={{ 
                borderRadius: 12,
                marginBottom: 24,
                border: 'none',
                background: '#FEF2F2'
              }}
            />
          )}

          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            initialValues={{ email: 'manager@demo.com', password: 'manager123' }}
            requiredMark={false}
          >
            <Form.Item
              label={
                <span style={{ color: colors.textSecondary, fontSize: 13 }}>
                  Adresse email
                </span>
              }
              name="email"
              rules={[
                { required: true, message: 'Email requis' }, 
                { type: 'email', message: 'Email invalide' }
              ]}
              style={{ marginBottom: 20 }}
            >
              <Input 
                prefix={<MailOutlined style={{ color: colors.textLight }} />}
                placeholder="votre@email.com" 
                autoComplete="email"
                size="large"
                style={{ 
                  borderRadius: 12,
                  borderColor: colors.border,
                  height: 52
                }}
              />
            </Form.Item>

            <Form.Item
              label={
                <span style={{ color: colors.textSecondary, fontSize: 13 }}>
                  Mot de passe
                </span>
              }
              name="password"
              rules={[{ required: true, message: 'Mot de passe requis' }]}
              style={{ marginBottom: isMobile ? 28 : 52 }}
            >
              <Input.Password 
                prefix={<LockOutlined style={{ color: colors.textLight }} />}
                placeholder="••••••••" 
                autoComplete="current-password"
                size="large"
                style={{ 
                  borderRadius: 12,
                  borderColor: colors.border,
                  height: 52
                }}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button 
                type="primary" 
                htmlType="submit" 
                block 
                loading={loading}
                style={{ 
                  height: 56,
                  borderRadius: 14,
                  fontSize: 16,
                  fontWeight: 600,
                  background: isDark ? colors.primary : colors.text,
                  color: isDark ? '#1A1A1A' : '#FFFFFF',
                  border: 'none',
                  boxShadow: 'none'
                }}
              >
                Se connecter
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
