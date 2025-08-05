import { AppColors } from '@/constants/AppColors';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'medium', showText = true }) => {
  const logoSize = {
    small: 30,
    medium: 45,
    large: 60,
  };

  const textSize = {
    small: 16,
    medium: 24,
    large: 32,
  };

  return (
    <View style={styles.container}>
      <View style={[styles.logoContainer, { 
        width: logoSize[size], 
        height: logoSize[size],
        borderRadius: logoSize[size] / 2 
      }]}>
        <Text style={[styles.logoText, { fontSize: logoSize[size] * 0.4 }]}>
          ✨
        </Text>
        <View style={styles.starOverlay}>
          <Text style={[styles.miniStar, { fontSize: logoSize[size] * 0.15 }]}>⭐</Text>
          <Text style={[styles.miniStar, { fontSize: logoSize[size] * 0.12 }]}>🌙</Text>
        </View>
      </View>
      {showText && (
        <View style={styles.textContainer}>
          <Text style={[styles.appName, { fontSize: textSize[size] }]}>
            Shwe Bay Din
          </Text>
          <Text style={[styles.tagline, { fontSize: textSize[size] * 0.5 }]}>
            Your Astrology Companion
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  logoContainer: {
    backgroundColor: AppColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: AppColors.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoText: {
    color: AppColors.text.white,
    fontWeight: 'bold',
  },
  starOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingRight: 4,
  },
  miniStar: {
    color: AppColors.text.white,
    opacity: 0.8,
  },
  textContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  appName: {
    color: AppColors.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  tagline: {
    color: AppColors.text.secondary,
    fontStyle: 'italic',
  },
});