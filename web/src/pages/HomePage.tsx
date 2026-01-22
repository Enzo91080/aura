/**
 * @file HomePage.tsx
 * @description
 * Public landing page of the Aura application.
 *
 * This page serves as the main entry point for users and provides:
 * - A branded presentation of the café experience
 * - Access to the order flow (client-side)
 * - Access to order tracking
 * - A shortcut to the staff/admin login area
 *
 * The layout is fully responsive and adapts its UI
 * based on the current screen size.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Typography, Grid } from 'antd';
import {
  CoffeeOutlined
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { fetchPinnedProducts } from '../api/endpoints';
import { useTheme } from '../contexts/ThemeContext';
import auraImage from '../assets/smartcafe.png';
import PublicNavbar from '../components/PublicNavbar';

const { useBreakpoint } = Grid;
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function HomePage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { colors, isDark } = useTheme();

  // Fetch les produits épinglés pour la vitrine (max 3)
  const pinnedProductsQ = useQuery({ 
    queryKey: ['products-pinned'], 
    queryFn: fetchPinnedProducts
  });
  
  const showcaseProducts = pinnedProductsQ.data || [];

  // Footer background adapts to theme
  const footerBg = isDark ? colors.background : colors.text;
  const footerText = isDark ? colors.textSecondary : 'rgba(255,255,255,0.5)';

  return (
    <div style={{ background: isDark ? colors.background : colors.white }}>
      {/* ═══════════════════════════════════════════════════════════════
          HERO SECTION - Full viewport with image
      ═══════════════════════════════════════════════════════════════ */}
      <section
        style={{
          height: isMobile ? '85dvh' : '90dvh',
          display: 'flex',
          flexDirection: 'column',
          backgroundImage: `url(${auraImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative'
        }}
      >
        {/* Navbar */}
        <PublicNavbar variant="transparent" />

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Bottom gradient overlay with scroll invitation */}
        <div
          style={{
            position: 'relative',
            background: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.82) 100%)',
            padding: isMobile ? '80px 24px 40px' : '120px 40px 56px',
            textAlign: 'center'
          }}
        >
          <Typography.Title
            level={2}
            style={{
              color: '#FFFFFF',
              fontSize: isMobile ? 24 : 32,
              fontWeight: 300,
              margin: 0,
              marginBottom: 12,
              letterSpacing: '-0.01em'
            }}
          >
            Bienvenue chez Aura
          </Typography.Title>
          <Typography.Text
            style={{
              color: 'rgba(255,255,255,0.8)',
              fontSize: isMobile ? 14 : 16,
              display: 'block',
              marginBottom: isMobile ? 20 : 28
            }}
          >
            Découvrez une nouvelle façon de savourer votre pause
          </Typography.Text>
          <Typography.Text
            style={{
              color: 'rgba(255,255,255,0.5)',
              fontSize: 12,
              letterSpacing: '0.15em',
              textTransform: 'uppercase'
            }}
          >
            Défiler pour explorer
          </Typography.Text>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          DISCOVER SECTION - Brand introduction
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="discover"
        style={{
          padding: isMobile ? '40px 24px' : '56px 40px',
          background: isDark ? colors.background : colors.white,
          textAlign: 'center'
        }}
      >
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Typography.Text
            style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: colors.primary,
              marginBottom: 20
            }}
          >
            L'expérience Aura
          </Typography.Text>
          
          <Typography.Title
            style={{
              fontSize: isMobile ? 32 : 48,
              fontWeight: 300,
              color: colors.text,
              marginBottom: 32,
              lineHeight: 1.2
            }}
          >
            L'art du café,{' '}
            <span style={{ fontWeight: 600 }}>réinventé</span>
          </Typography.Title>
          
          <Typography.Paragraph
            style={{
              fontSize: isMobile ? 16 : 18,
              color: colors.textSecondary,
              lineHeight: 1.8,
              marginBottom: 0
            }}
          >
            Aura redéfinit l'expérience de la pause café. Commandez depuis votre table, 
            suivez la préparation en temps réel, et savourez chaque instant sans attendre au comptoir. 
            L'excellence au bout des doigts.
          </Typography.Paragraph>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          ABOUT SECTION - Brand story with image
      ═══════════════════════════════════════════════════════════════ */}
      <section
        style={{
          background: isDark ? colors.backgroundWarm : colors.background
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr',
            minHeight: isMobile ? 'auto' : 500
          }}
        >
          {/* Text content - 2/3 */}
          <div
            style={{
              padding: isMobile ? '40px 24px' : '56px 80px 56px 60px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}
          >
            <Typography.Text
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: colors.primary,
                marginBottom: 20
              }}
            >
              Notre vision
            </Typography.Text>
            
            <Typography.Title
              style={{
                fontSize: isMobile ? 28 : 38,
                fontWeight: 300,
                color: colors.text,
                marginBottom: 28,
                lineHeight: 1.25
              }}
            >
              Quand le luxe rencontre{' '}
              <span style={{ fontWeight: 600 }}>l'innovation</span>
            </Typography.Title>
            
            <Typography.Paragraph
              style={{
                fontSize: isMobile ? 15 : 17,
                color: colors.textSecondary,
                lineHeight: 1.9,
                marginBottom: 20
              }}
            >
              Aura est née d'une ambition : réinventer l'expérience de la restauration haut de gamme 
              à l'ère du numérique. Inspirée par les grandes maisons françaises qui étendent leur univers 
              au-delà de la mode, notre établissement propose une immersion où gastronomie, élégance et 
              technologie se rencontrent dans un lieu unique.
            </Typography.Paragraph>

            <Typography.Paragraph
              style={{
                fontSize: isMobile ? 15 : 17,
                color: colors.textSecondary,
                lineHeight: 1.9,
                marginBottom: 0
              }}
            >
              Dans un secteur encore en retard sur la transformation digitale, nous avons fait le choix 
              de l'excellence technologique : une expérience 100% connectée, fluide et personnalisée, 
              conçue pour une clientèle exigeante et habituée aux services d'exception. Commandez depuis 
              votre table, suivez la préparation en temps réel, et savourez chaque instant.
            </Typography.Paragraph>
          </div>

          {/* Image placeholder - 1/3 */}
          <div
            style={{
              background: colors.primary,
              minHeight: isMobile ? 280 : '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <CoffeeOutlined 
              style={{ 
                fontSize: isMobile ? 64 : 80, 
                color: 'rgba(255,255,255,0.2)' 
              }} 
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          PRODUCTS SHOWCASE - Featured items
      ═══════════════════════════════════════════════════════════════ */}
      {showcaseProducts.length > 0 && (
        <section
          style={{
            padding: isMobile ? '40px 24px' : '56px 40px',
            background: isDark ? colors.background : colors.white
          }}
        >
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: isMobile ? 32 : 40 }}>
              <Typography.Text
                style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: colors.primary,
                  marginBottom: 16
                }}
              >
                Notre sélection
              </Typography.Text>
              <Typography.Title
                level={2}
                style={{
                  fontSize: isMobile ? 28 : 40,
                  fontWeight: 300,
                  color: colors.text,
                  margin: 0
                }}
              >
                À découvrir
              </Typography.Title>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: isMobile ? 32 : 48
              }}
            >
              {showcaseProducts.slice(0, 3).map((product) => (
                <div
                  key={product._id}
                  style={{
                    textAlign: 'center',
                    width: isMobile ? '100%' : 320,
                    maxWidth: isMobile ? 320 : 'none'
                  }}
                >
                  {/* Product image */}
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '1',
                      maxWidth: isMobile ? 280 : 320,
                      margin: '0 auto 24px',
                      borderRadius: 20,
                      backgroundImage: `url(${product.imageUrl?.startsWith('http') ? product.imageUrl : `${API_BASE_URL}${product.imageUrl}`})`,
                      backgroundSize: 'contain',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat',
                      backgroundColor: colors.background,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                    }}
                  />
                  
                  {/* Product info */}
                  <Typography.Title
                    level={4}
                    style={{
                      margin: 0,
                      marginBottom: 8,
                      fontWeight: 600,
                      color: colors.text,
                      fontSize: isMobile ? 18 : 20
                    }}
                  >
                    {product.name}
                  </Typography.Title>
                  
                  {product.description && (
                    <Typography.Paragraph
                      style={{
                        color: colors.textSecondary,
                        fontSize: 14,
                        marginBottom: 0,
                        lineHeight: 1.6,
                        maxWidth: 280,
                        margin: '0 auto'
                      }}
                      ellipsis={{ rows: 2 }}
                    >
                      {product.description}
                    </Typography.Paragraph>
                  )}
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: isMobile ? 40 : 56 }}>
              <Link to="/order">
                <Button
                  size="large"
                  className="btn-carte"
                  style={{
                    height: 52,
                    paddingInline: 40,
                    fontSize: 15,
                    fontWeight: 600,
                    borderRadius: 10,
                    background: 'transparent',
                    color: colors.text,
                    borderColor: colors.text
                  }}
                >
                  Voir la carte complète
                </Button>
                <style>{`
                  .btn-carte:hover {
                    background: ${colors.primary} !important;
                    color: ${colors.white} !important;
                    border-color: ${colors.primary} !important;
                  }
                `}</style>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════════ */}
      <footer
        style={{
          padding: isMobile ? '24px 24px' : '32px 40px',
          background: footerBg,
          textAlign: 'center',
          borderTop: isDark ? `1px solid ${colors.border}` : 'none'
        }}
      >
        <Typography.Text style={{ color: footerText, fontSize: 13 }}>
          Aura © {new Date().getFullYear()} — L'excellence au bout des doigts
        </Typography.Text>
      </footer>
    </div>
  );
}
