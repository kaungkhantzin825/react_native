import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const wheelSize = width * 0.8;

// Demo astrology results data
const astrologyResults = [
  {
    id: 1,
    title: 'Lucky Day Ahead',
    description: 'Today brings new opportunities and positive energy. Your hard work will be recognized.',
    icon: '🍀',
    color: '#4CAF50',
    advice: 'Take bold steps today. The universe is aligned in your favor.',
  },
  {
    id: 2,
    title: 'Love & Romance',
    description: 'Venus is shining bright on you. Expect romantic surprises and deep connections.',
    icon: '💕',
    color: '#E91E63',
    advice: 'Open your heart to new possibilities. Love is in the air.',
  },
  {
    id: 3,
    title: 'Career Success',
    description: 'Professional growth and recognition await you. Your talents will shine.',
    icon: '🌟',
    color: '#FF9800',
    advice: 'Network and showcase your skills. Success is within reach.',
  },
  {
    id: 4,
    title: 'Financial Prosperity',
    description: 'Money flows towards you like a river. Wise investments will pay off.',
    icon: '💰',
    color: '#FFD700',
    advice: 'Be smart with your finances. Opportunities for wealth are coming.',
  },
  {
    id: 5,
    title: 'Health & Wellness',
    description: 'Your body and mind are in perfect harmony. Energy levels are high.',
    icon: '🌿',
    color: '#8BC34A',
    advice: 'Maintain your healthy habits. Your vitality is your strength.',
  },
  {
    id: 6,
    title: 'Spiritual Growth',
    description: 'Your spiritual journey takes a meaningful turn. Inner wisdom awakens.',
    icon: '🔮',
    color: '#9C27B0',
    advice: 'Meditate and trust your intuition. The answers lie within.',
  },
  {
    id: 7,
    title: 'Family Harmony',
    description: 'Bonds with loved ones strengthen. Peace and joy fill your home.',
    icon: '🏠',
    color: '#795548',
    advice: 'Spend quality time with family. Cherish these precious moments.',
  },
  {
    id: 8,
    title: 'Creative Inspiration',
    description: 'Your artistic talents are awakening. Express yourself freely.',
    icon: '🎨',
    color: '#607D8B',
    advice: 'Let your creativity flow. The world needs your unique gifts.',
  },
];

type AstrologyResult = typeof astrologyResults[0];

export default function AstrologyWheelScreen() {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<AstrologyResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;

  const spinWheel = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    setResult(null);
    setShowResult(false);

    // Random number of rotations (3-6 full rotations plus random angle)
    const randomRotations = Math.random() * 3 + 3;
    const randomAngle = Math.random() * 360;
    const totalRotation = randomRotations * 360 + randomAngle;

    // Reset spin value
    spinValue.setValue(0);

    Animated.timing(spinValue, {
      toValue: totalRotation,
      duration: 3000,
      useNativeDriver: true,
    }).start(() => {
      // Calculate which section the wheel landed on
      const normalizedAngle = (totalRotation % 360);
      const sectionAngle = 360 / astrologyResults.length;
      const resultIndex = Math.floor(normalizedAngle / sectionAngle);
      const selectedResult = astrologyResults[resultIndex];

      setResult(selectedResult);
      setIsSpinning(false);

      // Show result after a short delay
      setTimeout(() => {
        setShowResult(true);
      }, 500);
    });
  };

  const renderWheelSection = (item: AstrologyResult, index: number) => {
    const sectionAngle = 360 / astrologyResults.length;
    const rotation = index * sectionAngle;

    return (
      <View
        key={item.id}
        style={[
          styles.wheelSection,
          {
            transform: [{ rotate: `${rotation}deg` }],
            backgroundColor: item.color,
          },
        ]}
      >
        <View style={styles.sectionContent}>
          <Text style={styles.sectionIcon}>{item.icon}</Text>
        </View>
      </View>
    );
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>{t('astrologyWheel')}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>{t('howToPlay')}</Text>
          <Text style={styles.instructionsText}>
            {t('spinWheelInstructions')}
          </Text>
        </View>

        {/* Spinning Wheel */}
        <View style={styles.wheelContainer}>
          <View style={styles.wheelBackground}>
            <Animated.View
              style={[
                styles.wheel,
                {
                  transform: [{ rotate: spin }],
                },
              ]}
            >
              {astrologyResults.map((item, index) => renderWheelSection(item, index))}
            </Animated.View>

            {/* Center button */}
            <TouchableOpacity
              style={[styles.centerButton, isSpinning && styles.centerButtonSpinning]}
              onPress={spinWheel}
              disabled={isSpinning}
            >
              <Text style={styles.centerButtonText}>
                {isSpinning ? '🌀' : '🎯'}
              </Text>
              <Text style={styles.centerButtonLabel}>
                {isSpinning ? t('spinning') : t('spin')}
              </Text>
            </TouchableOpacity>

            {/* Pointer */}
            <View style={styles.pointer}>
              <View style={styles.pointerTriangle} />
            </View>
          </View>
        </View>

        {/* Result Display */}
        {result && !showResult && (
          <View style={styles.resultPreview}>
            <Text style={styles.resultPreviewText}>{t('revealingResult')}</Text>
          </View>
        )}

        {/* Previous Results */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('allPossibleResults')}</Text>
          <View style={styles.resultsGrid}>
            {astrologyResults.map((item) => (
              <View key={item.id} style={[styles.resultCard, { borderLeftColor: item.color }]}>
                <Text style={styles.resultIcon}>{item.icon}</Text>
                <View style={styles.resultContent}>
                  <Text style={styles.resultTitle}>{item.title}</Text>
                  <Text style={styles.resultDescription} numberOfLines={2}>
                    {item.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Footer spacing for tab bar */}
        <View style={{ height: 80 + insets.bottom }} />
      </ScrollView>

      {/* Result Overlay */}
      {showResult && (
        <View style={styles.resultOverlay}>
          <View style={styles.resultCard}>
            <View style={[styles.resultHeader, { backgroundColor: result?.color }]}>
              <Text style={styles.resultIcon}>{result?.icon}</Text>
              <Text style={styles.resultTitle}>{result?.title}</Text>
            </View>

            <View style={styles.resultBody}>
              <Text style={styles.resultDescription}>{result?.description}</Text>
              <View style={styles.adviceContainer}>
                <Text style={styles.adviceLabel}>{t('advice')}:</Text>
                <Text style={styles.adviceText}>{result?.advice}</Text>
              </View>
            </View>

            <View style={styles.resultActions}>
              <TouchableOpacity
                style={styles.spinAgainButton}
                onPress={() => {
                  setShowResult(false);
                  setTimeout(() => spinWheel(), 300);
                }}
              >
                <Text style={styles.spinAgainButtonText}>{t('spinAgain')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowResult(false)}
              >
                <Text style={styles.closeButtonText}>{t('close')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  headerBar: {
    backgroundColor: 'white',
    paddingBottom: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: AppColors.text.primary,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  instructionsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 14,
    color: AppColors.text.secondary,
    lineHeight: 20,
  },
  wheelContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  wheelBackground: {
    width: wheelSize,
    height: wheelSize,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wheel: {
    width: wheelSize,
    height: wheelSize,
    borderRadius: wheelSize / 2,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  wheelSection: {
    position: 'absolute',
    width: wheelSize / 2,
    height: wheelSize / 2,
    top: 0,
    left: wheelSize / 2,
    transformOrigin: '0 100%',
    borderWidth: 2,
    borderColor: 'white',
  },
  sectionContent: {
    position: 'absolute',
    top: 20,
    left: -15,
    alignItems: 'center',
  },
  sectionIcon: {
    fontSize: 24,
  },
  centerButton: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 3,
    borderColor: AppColors.primary,
  },
  centerButtonSpinning: {
    backgroundColor: '#F0F0F0',
  },
  centerButtonText: {
    fontSize: 24,
    marginBottom: 2,
  },
  centerButtonLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: AppColors.primary,
  },
  pointer: {
    position: 'absolute',
    top: -10,
    alignItems: 'center',
  },
  pointerTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 15,
    borderRightWidth: 15,
    borderBottomWidth: 30,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: AppColors.primary,
  },
  resultPreview: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  resultPreviewText: {
    fontSize: 16,
    color: AppColors.text.secondary,
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 16,
  },
  resultsGrid: {
    gap: 12,
  },
  resultCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  resultIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  resultContent: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 4,
  },
  resultDescription: {
    fontSize: 14,
    color: AppColors.text.secondary,
    lineHeight: 18,
  },
  resultOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 1000,
  },
  resultCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  resultHeader: {
    padding: 24,
    alignItems: 'center',
  },
  resultIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  resultBody: {
    padding: 24,
  },
  resultDescription: {
    fontSize: 16,
    color: AppColors.text.primary,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 20,
  },
  adviceContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  adviceLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: AppColors.primary,
    marginBottom: 8,
  },
  adviceText: {
    fontSize: 14,
    color: AppColors.text.secondary,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  resultActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  spinAgainButton: {
    flex: 1,
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  spinAgainButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  closeButtonText: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
});