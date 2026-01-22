/**
 * @file ContactPage.tsx
 * @description
 * Contact page for Aura.
 *
 * This page allows users to get in touch with the café team,
 * view location and opening hours, and submit inquiries.
 *
 * Features:
 * - Hero section with background image overlay
 * - Contact information with direct links (mailto, tel)
 * - Opening hours
 * - Social media links
 * - Responsive layout for mobile and desktop
 *
 * Access rules:
 * - PUBLIC: accessible to all visitors
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Typography, Grid, Button } from 'antd';
import { 
  PhoneOutlined, 
  MailOutlined, 
  EnvironmentOutlined,
  FacebookOutlined,
  InstagramOutlined,
  TwitterOutlined
} from '@ant-design/icons';
import { useTheme } from '../contexts/ThemeContext';
import auraImage from '../assets/smartcafe.png';
import PublicNavbar from '../components/PublicNavbar';

const { useBreakpoint } = Grid;

export default function ContactPage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { colors, isDark } = useTheme();

  const contactInfo = [
    {
      icon: <PhoneOutlined style={{ fontSize: 28, color: colors.primary }} />,
      title: 'Téléphone',
      content: '+33 1 23 45 67 89',
      link: 'tel:+33123456789'
    },
    {
      icon: <MailOutlined style={{ fontSize: 28, color: colors.primary }} />,
      title: 'Email',
      content: 'contact@aura-cafe.fr',
      link: 'mailto:contact@aura-cafe.fr'
    },
    {
      icon: <EnvironmentOutlined style={{ fontSize: 28, color: colors.primary }} />,
      title: 'Adresse',
      content: '42 Rue du Café, 31000 Toulouse',
      link: 'https://maps.google.com/?q=42+Rue+du+Café+Toulouse'
    }
  ];

  const openingHours = [
    { day: 'Lundi - Vendredi', hours: '7h00 - 19h00' },
    { day: 'Samedi', hours: '8h00 - 20h00' },
    { day: 'Dimanche', hours: '9h00 - 18h00' }
  ];

  const socialLinks = [
    { icon: <FacebookOutlined />, link: '#', label: 'Facebook' },
    { icon: <InstagramOutlined />, link: '#', label: 'Instagram' },
    { icon: <TwitterOutlined />, link: '#', label: 'Twitter' }
  ];

  return (
    <div style={{ background: isDark ? colors.background : colors.white }}>
      {/* ═══════════════════════════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section
        style={{
          minHeight: isMobile ? '60dvh' : '70dvh',
          display: 'flex',
          flexDirection: 'column',
          backgroundImage: `url(${auraImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative'
        }}
      >
        {/* Dark overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.6)',
            pointerEvents: 'none'
          }}
        />

        {/* Navbar */}
        <PublicNavbar variant="transparent" />

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Bottom content with gradient overlay */}
        <div
          style={{
            position: 'relative',
            background: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.75) 100%)',
            padding: isMobile ? '80px 24px 40px' : '120px 40px 56px',
            textAlign: 'center'
          }}
        >
          <Typography.Text
            style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.7)',
              marginBottom: 20
            }}
          >
            Contactez-nous
          </Typography.Text>

          <Typography.Title
            level={2}
            style={{
              color: '#FFFFFF',
              fontSize: isMobile ? 32 : 48,
              fontWeight: 300,
              margin: 0,
              marginBottom: 12,
              letterSpacing: '-0.01em'
            }}
          >
            Restons en{' '}
            <span style={{ fontWeight: 600 }}>contact</span>
          </Typography.Title>

          <Typography.Text
            style={{
              color: 'rgba(255,255,255,0.85)',
              fontSize: isMobile ? 15 : 17,
              display: 'block',
              maxWidth: 600,
              margin: '0 auto',
              lineHeight: 1.7
            }}
          >
            Une question, une suggestion ou envie de nous rendre visite ? 
            Nous sommes là pour vous répondre.
          </Typography.Text>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CONTACT INFO SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section
        style={{
          padding: isMobile ? '48px 24px' : '64px 40px',
          background: isDark ? colors.background : colors.backgroundDark
        }}
      >
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
              gap: isMobile ? 24 : 32
            }}
          >
            {contactInfo.map((info, index) => (
              <a
                key={index}
                href={info.link}
                style={{
                  textDecoration: 'none',
                  textAlign: 'center',
                  padding: isMobile ? '32px 20px' : '40px 24px',
                  background: isDark ? colors.backgroundWarm : colors.white,
                  borderRadius: 16,
                  transition: 'all 0.3s ease',
                  display: 'block',
                  border: `1px solid ${colors.border}`,
                  cursor: 'pointer'
                }}
                className="contact-card"
              >
                <div style={{ marginBottom: 20 }}>
                  {info.icon}
                </div>
                <Typography.Text
                  strong
                  style={{
                    display: 'block',
                    marginBottom: 12,
                    color: colors.text,
                    fontSize: 13,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase'
                  }}
                >
                  {info.title}
                </Typography.Text>
                <Typography.Text
                  style={{
                    color: colors.textSecondary,
                    fontSize: isMobile ? 15 : 16,
                    lineHeight: 1.6
                  }}
                >
                  {info.content}
                </Typography.Text>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          MAP & HOURS SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section
        style={{
          background: isDark ? colors.backgroundWarm : colors.white
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            minHeight: isMobile ? 'auto' : 600
          }}
        >
          {/* Map */}
          <div
            style={{
              width: '100%',
              height: isMobile ? 400 : '100%',
              minHeight: isMobile ? 400 : 600
            }}
          >
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2889.2158935857844!2d1.4437!3d43.6047!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDPCsDM2JzE3LjAiTiAxwrAyNiczNy4zIkU!5e0!3m2!1sfr!2sfr!4v1234567890"
              width="100%"
              height="100%"
              style={{ border: 0, display: 'block', filter: isDark ? 'invert(90%) hue-rotate(180deg)' : 'none' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Aura - Localisation"
            />
          </div>

          {/* Info & Hours */}
          <div
            style={{
              padding: isMobile ? '40px 24px' : '56px 80px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              background: isDark ? colors.backgroundWarm : colors.white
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
                marginBottom: 24
              }}
            >
              Informations pratiques
            </Typography.Text>
            
            <Typography.Title
              style={{
                fontSize: isMobile ? 28 : 38,
                fontWeight: 300,
                color: colors.text,
                marginBottom: 32,
                lineHeight: 1.25
              }}
            >
              Horaires{' '}
              <span style={{ fontWeight: 600 }}>d'ouverture</span>
            </Typography.Title>

            {/* Hours list */}
            <div style={{ marginBottom: 40 }}>
              {openingHours.map((schedule, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px 0',
                    borderBottom: index < openingHours.length - 1 ? `1px solid ${colors.border}` : 'none'
                  }}
                >
                  <Typography.Text
                    style={{
                      color: colors.textSecondary,
                      fontSize: 15
                    }}
                  >
                    {schedule.day}
                  </Typography.Text>
                  <Typography.Text
                    strong
                    style={{
                      color: colors.text,
                      fontSize: 15
                    }}
                  >
                    {schedule.hours}
                  </Typography.Text>
                </div>
              ))}
            </div>

            {/* Social Media */}
            <div>
              <Typography.Text
                strong
                style={{
                  display: 'block',
                  marginBottom: 20,
                  color: colors.text,
                  fontSize: 13,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase'
                }}
              >
                Suivez-nous
              </Typography.Text>
              <div style={{ display: 'flex', gap: 16 }}>
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.link}
                    aria-label={social.label}
                    className="social-link"
                    style={{
                      width: 48,
                      height: 48,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: `1px solid ${colors.border}`,
                      borderRadius: 12,
                      color: colors.text,
                      fontSize: 20,
                      transition: 'all 0.3s ease',
                      textDecoration: 'none',
                      background: isDark ? colors.background : colors.backgroundDark
                    }}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CTA SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section
        style={{
          padding: isMobile ? '48px 24px' : '64px 40px',
          background: isDark ? colors.background : colors.backgroundDark,
          textAlign: 'center'
        }}
      >
        <Typography.Title
          level={3}
          style={{
            color: colors.text,
            fontSize: isMobile ? 24 : 32,
            fontWeight: 300,
            margin: 0,
            marginBottom: 24
          }}
        >
          Vivez l'expérience{' '}
          <span style={{ fontWeight: 600 }}>Aura</span>
        </Typography.Title>
        
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/order">
            <Button
              size="large"
              className="btn-primary"
              style={{
                height: 52,
                paddingInline: 40,
                fontSize: 15,
                fontWeight: 600,
                borderRadius: 12,
                background: colors.primary,
                color: '#FFFFFF',
                border: 'none'
              }}
            >
              Commander
            </Button>
          </Link>
          
          <Link to="/reservation">
            <Button
              size="large"
              className="btn-secondary"
              style={{
                height: 52,
                paddingInline: 40,
                fontSize: 15,
                fontWeight: 600,
                borderRadius: 12,
                background: 'transparent',
                color: colors.text,
                borderColor: colors.border
              }}
            >
              Réserver
            </Button>
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════════ */}
      <footer
        style={{
          padding: isMobile ? '24px 24px' : '32px 40px',
          background: isDark ? colors.text : colors.text,
          textAlign: 'center'
        }}
      >
        <Typography.Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>
          Aura © {new Date().getFullYear()} — L'excellence au bout des doigts
        </Typography.Text>
      </footer>

      {/* ═══════════════════════════════════════════════════════════════
          STYLES
      ═══════════════════════════════════════════════════════════════ */}
      <style>{`
        .contact-card:hover {
          border-color: ${colors.primary} !important;
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
        }

        .social-link:hover {
          background: ${colors.primary} !important;
          color: #FFFFFF !important;
          border-color: ${colors.primary} !important;
        }

        .btn-primary:hover {
          opacity: 0.9;
        }

        .btn-secondary:hover {
          background: ${isDark ? colors.backgroundWarm : colors.background} !important;
          border-color: ${colors.primary} !important;
          color: ${colors.primary} !important;
        }
      `}</style>
    </div>
  );
}
