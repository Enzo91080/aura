/**
 * @file SettingsScreen.js
 * @description Settings screen for Aura mobile application.
 * Provides theme selection and contact information.
 */
import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StatusBar,
  View
} from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { useThemeMode } from '../theme';

// ═══════════════════════════════════════════════════════════════
//  CONTACT DATA
// ═══════════════════════════════════════════════════════════════

const CONTACT_INFO = [
  {
    icon: 'phone',
    title: 'Téléphone',
    content: '+33 1 23 45 67 89',
    link: 'tel:+33123456789'
  },
  {
    icon: 'email',
    title: 'Email',
    content: 'contact@aura-cafe.fr',
    link: 'mailto:contact@aura-cafe.fr'
  },
  {
    icon: 'map-marker',
    title: 'Adresse',
    content: '42 Rue du Café, 31000 Toulouse',
    link: 'https://maps.google.com/?q=42+Rue+du+Café+Toulouse'
  }
];

const OPENING_HOURS = [
  { day: 'Lundi - Vendredi', hours: '7h00 - 19h00' },
  { day: 'Samedi', hours: '8h00 - 20h00' },
  { day: 'Dimanche', hours: '9h00 - 18h00' }
];

const SOCIAL_LINKS = [
  { icon: 'facebook', link: 'https://facebook.com', label: 'Facebook' },
  { icon: 'instagram', link: 'https://instagram.com', label: 'Instagram' },
  { icon: 'twitter', link: 'https://twitter.com', label: 'Twitter' }
];

// ═══════════════════════════════════════════════════════════════
//  SECTION HEADER COMPONENT
// ═══════════════════════════════════════════════════════════════

function SectionHeader({ title, icon, theme }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 }}>
      <MaterialCommunityIcons
        name={icon}
        size={20}
        color={theme.colors.primary}
      />
      <Text
        style={{
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 1.5,
          textTransform: 'uppercase',
          color: theme.colors.primary
        }}
      >
        {title}
      </Text>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  THEME OPTION COMPONENT
// ═══════════════════════════════════════════════════════════════

function ThemeOption({ label, value, icon, isSelected, onSelect, theme }) {
  return (
    <Pressable
      onPress={() => {
        onSelect(value);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }}
      style={({ pressed }) => ({
        flex: 1,
        backgroundColor: isSelected ? theme.colors.primaryContainer : theme.colors.surface,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: isSelected ? theme.colors.primary : theme.colors.outlineVariant,
        opacity: pressed ? 0.9 : 1
      })}
    >
      <MaterialCommunityIcons
        name={icon}
        size={28}
        color={isSelected ? theme.colors.primary : theme.colors.onSurfaceVariant}
        style={{ marginBottom: 8 }}
      />
      <Text
        style={{
          fontSize: 13,
          fontWeight: isSelected ? '600' : '400',
          color: isSelected ? theme.colors.primary : theme.colors.onSurface
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// ═══════════════════════════════════════════════════════════════
//  CONTACT CARD COMPONENT
// ═══════════════════════════════════════════════════════════════

function ContactCard({ item, theme }) {
  const handlePress = async () => {
    try {
      await Linking.openURL(item.link);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      console.warn('Could not open link:', e);
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => ({
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: theme.colors.outlineVariant,
        opacity: pressed ? 0.9 : 1
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: theme.colors.primaryContainer,
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <MaterialCommunityIcons
            name={item.icon}
            size={24}
            color={theme.colors.primary}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '600',
              letterSpacing: 0.5,
              textTransform: 'uppercase',
              color: theme.colors.onSurfaceVariant,
              marginBottom: 4
            }}
          >
            {item.title}
          </Text>
          <Text
            style={{
              fontSize: 15,
              color: theme.colors.onSurface
            }}
          >
            {item.content}
          </Text>
        </View>
        <MaterialCommunityIcons
          name="chevron-right"
          size={20}
          color={theme.colors.onSurfaceVariant}
        />
      </View>
    </Pressable>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { preference, setTheme } = useThemeMode();

  const handleThemeChange = async (newTheme) => {
    await setTheme(newTheme);
  };

  const handleSocialPress = async (link) => {
    try {
      await Linking.openURL(link);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      console.warn('Could not open link:', e);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <LinearGradient
        colors={[theme.colors.primaryContainer, theme.colors.background]}
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 20,
          paddingBottom: 24
        }}
      >
        <Text
          style={{
            fontSize: 26,
            fontWeight: '300',
            color: theme.colors.onSurface
          }}
        >
          Paramètres
        </Text>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ═══════════════════════════════════════════════════════════════
            THEME SECTION
        ═══════════════════════════════════════════════════════════════ */}
        <View style={{ marginBottom: 32 }}>
          <SectionHeader title="Thème" icon="palette" theme={theme} />
          
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <ThemeOption
              label="Système"
              value="system"
              icon="cellphone-cog"
              isSelected={preference === 'system'}
              onSelect={handleThemeChange}
              theme={theme}
            />
            <ThemeOption
              label="Clair"
              value="light"
              icon="white-balance-sunny"
              isSelected={preference === 'light'}
              onSelect={handleThemeChange}
              theme={theme}
            />
            <ThemeOption
              label="Sombre"
              value="dark"
              icon="moon-waning-crescent"
              isSelected={preference === 'dark'}
              onSelect={handleThemeChange}
              theme={theme}
            />
          </View>
        </View>

        {/* ═══════════════════════════════════════════════════════════════
            CONTACT SECTION
        ═══════════════════════════════════════════════════════════════ */}
        <View style={{ marginBottom: 32 }}>
          <SectionHeader title="Nous contacter" icon="message-text" theme={theme} />
          
          <View style={{ gap: 12 }}>
            {CONTACT_INFO.map((item, index) => (
              <ContactCard key={index} item={item} theme={theme} />
            ))}
          </View>
        </View>

        {/* ═══════════════════════════════════════════════════════════════
            OPENING HOURS SECTION
        ═══════════════════════════════════════════════════════════════ */}
        <View style={{ marginBottom: 32 }}>
          <SectionHeader title="Horaires d'ouverture" icon="clock-outline" theme={theme} />
          
          <View
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: 16,
              padding: 20,
              borderWidth: 1,
              borderColor: theme.colors.outlineVariant
            }}
          >
            {OPENING_HOURS.map((schedule, index) => (
              <View
                key={index}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingVertical: 12,
                  borderBottomWidth: index < OPENING_HOURS.length - 1 ? 1 : 0,
                  borderBottomColor: theme.colors.outlineVariant
                }}
              >
                <Text style={{ fontSize: 14, color: theme.colors.onSurfaceVariant }}>
                  {schedule.day}
                </Text>
                <Text style={{ fontSize: 14, fontWeight: '600', color: theme.colors.onSurface }}>
                  {schedule.hours}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ═══════════════════════════════════════════════════════════════
            SOCIAL LINKS SECTION
        ═══════════════════════════════════════════════════════════════ */}
        <View style={{ marginBottom: 32 }}>
          <SectionHeader title="Suivez-nous" icon="account-group" theme={theme} />
          
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {SOCIAL_LINKS.map((social, index) => (
              <Pressable
                key={index}
                onPress={() => handleSocialPress(social.link)}
                style={({ pressed }) => ({
                  flex: 1,
                  backgroundColor: theme.colors.surface,
                  borderRadius: 14,
                  padding: 16,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: theme.colors.outlineVariant,
                  opacity: pressed ? 0.9 : 1
                })}
              >
                <MaterialCommunityIcons
                  name={social.icon}
                  size={24}
                  color={theme.colors.onSurface}
                  style={{ marginBottom: 6 }}
                />
                <Text
                  style={{
                    fontSize: 12,
                    color: theme.colors.onSurfaceVariant
                  }}
                >
                  {social.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ═══════════════════════════════════════════════════════════════
            FOOTER
        ═══════════════════════════════════════════════════════════════ */}
        <View style={{ alignItems: 'center', marginTop: 16 }}>
          <Text
            style={{
              fontSize: 12,
              color: theme.colors.onSurfaceVariant,
              textAlign: 'center'
            }}
          >
            Aura © {new Date().getFullYear()}
          </Text>
          <Text
            style={{
              fontSize: 11,
              color: theme.colors.outline,
              marginTop: 4
            }}
          >
            L'excellence au bout des doigts
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
