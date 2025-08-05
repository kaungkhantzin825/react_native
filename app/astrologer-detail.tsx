import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { RootState } from '@/store';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

export default function AstrologerDetailScreen() {
  const { astrologerId } = useLocalSearchParams();
  const { astrologers } = useSelector((state: RootState) => state.astrologers);
  const { isAuthenticated, token, user } = useSelector((state: RootState) => state.auth);
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [astrologer, setAstrologer] = useState<any>(null);

  // More robust authentication check
  const userIsLoggedIn = isAuthenticated && token && user;

  useEffect(() => {
    if (astrologerId && astrologers.length > 0) {
      const foundAstrologer = astrologers.find(a => a.id.toString() === astrologerId);
      setAstrologer(foundAstrologer);
    }
  }, [astrologerId, astrologers]);

  const handleLoginPrompt = () => {
    Alert.alert(
      t('loginRequired'),
      t('pleaseLoginToAccess'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('login'),
          onPress: () => {
            try {
              router.navigate('/auth/login');
            } catch (error) {
              console.error('Navigation error:', error);
              router.push('/auth/login');
            }
          }
        }
      ]
    );
  };

  const handleConsultClick = () => {
    if (!userIsLoggedIn) {
      handleLoginPrompt();
    } else {
      // Navigate to Ask Astrology screen with pre-selected astrologer
      router.push({
        pathname: '/ask-astrology',
        params: { astrologerId: astrologer.id.toString() }
      });
    }
  };

  const calculateExperience = (dob: string) => {
    const birthYear = new Date(dob).getFullYear();
    const currentYear = new Date().getFullYear();
    const experience = currentYear - birthYear - 18; // Assuming they started at 18
    return Math.max(experience, 1); // At least 1 year
  };

  const getImageUrl = (profileImage: string) => {
    return profileImage
      ? `https://baydin.pnpmyanmar.com/storage/${profileImage}`
      : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300';
  };

  if (!astrologer) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('astrologerDetail')}</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>{t('astrologerNotFound')}</Text>
          <TouchableOpacity
            style={styles.backHomeButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backHomeButtonText}>{t('goBack')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <Image
            source={{ uri: getImageUrl(astrologer.profile_image) }}
            style={styles.profileImage}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.astrologerName}>{astrologer.name}</Text>
            <Text style={styles.astrologerType}>
              {astrologer.type === 'vipp' ? t('vipAstrologer') : t('professionalAstrologer')}
            </Text>
            <Text style={styles.astrologerExperience}>
              {calculateExperience(astrologer.dob)} {t('yearsExperience')}
            </Text>
            <View style={styles.ratingContainer}>
              <Text style={styles.rating}>
                {astrologer.type === 'vipp' ? '⭐ 4.9' : '⭐ 4.7'}
              </Text>
              <Text style={styles.price}>
                {astrologer.type === 'vipp' ? '7000 MMK' : '5000 MMK'}
              </Text>
            </View>
          </View>
        </View>

        {/* Bio Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('biography')}</Text>
          <Text style={styles.bioText}>{astrologer.description}</Text>
        </View>

        {/* Specialties Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('specialties')}</Text>
          <View style={styles.specialtiesContainer}>
            <View style={styles.specialtyTag}>
              <Text style={styles.specialtyText}>{t('loveRelationships')}</Text>
            </View>
            <View style={styles.specialtyTag}>
              <Text style={styles.specialtyText}>{t('careerGuidance')}</Text>
            </View>
            <View style={styles.specialtyTag}>
              <Text style={styles.specialtyText}>{t('lifePath')}</Text>
            </View>
            {astrologer.type === 'vipp' && (
              <View style={[styles.specialtyTag, styles.vipSpecialty]}>
                <Text style={[styles.specialtyText, styles.vipSpecialtyText]}>{t('vipConsultation')}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Services Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('availableServices')}</Text>
          <View style={styles.servicesContainer}>
            <View style={styles.serviceItem}>
              <Text style={styles.serviceIcon}>📞</Text>
              <Text style={styles.serviceText}>{t('voiceCall')}</Text>
            </View>
            <View style={styles.serviceItem}>
              <Text style={styles.serviceIcon}>💬</Text>
              <Text style={styles.serviceText}>{t('chat')}</Text>
            </View>
            <View style={styles.serviceItem}>
              <Text style={styles.serviceIcon}>📹</Text>
              <Text style={styles.serviceText}>{t('videoCall')}</Text>
            </View>
          </View>
        </View>

        {/* Reviews Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('recentReviews')}</Text>
          <View style={styles.reviewItem}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewerName}>{t('anonymousUser')}</Text>
              <Text style={styles.reviewRating}>⭐⭐⭐⭐⭐</Text>
            </View>
            <Text style={styles.reviewText}>
              "{t('excellentGuidance')}"
            </Text>
          </View>
          <View style={styles.reviewItem}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewerName}>{t('happyClient')}</Text>
              <Text style={styles.reviewRating}>⭐⭐⭐⭐⭐</Text>
            </View>
            <Text style={styles.reviewText}>
              "{t('veryInsightful')}"
            </Text>
          </View>
        </View>

        {/* Footer spacing */}
        <View style={{ height: 100 + insets.bottom }} />
      </ScrollView>

      {/* Consult Button */}
      <View style={[styles.consultContainer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity
          style={styles.consultButton}
          onPress={handleConsultClick}
        >
          <Text style={styles.consultButtonText}>{t('consultNow')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: 'white',
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 20,
    color: AppColors.text.primary,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: AppColors.text.primary,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  profileSection: {
    backgroundColor: 'white',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: AppColors.primary,
  },
  profileInfo: {
    alignItems: 'center',
  },
  astrologerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 4,
  },
  astrologerType: {
    fontSize: 16,
    color: AppColors.primary,
    marginBottom: 4,
  },
  astrologerExperience: {
    fontSize: 14,
    color: AppColors.text.secondary,
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  rating: {
    fontSize: 16,
    color: AppColors.text.primary,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: AppColors.primary,
  },
  section: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 12,
  },
  bioText: {
    fontSize: 16,
    color: AppColors.text.primary,
    lineHeight: 24,
  },
  specialtiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  specialtyTag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  vipSpecialty: {
    backgroundColor: AppColors.primary,
  },
  specialtyText: {
    fontSize: 14,
    color: AppColors.text.primary,
  },
  vipSpecialtyText: {
    color: 'white',
  },
  servicesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  serviceItem: {
    alignItems: 'center',
    flex: 1,
  },
  serviceIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  serviceText: {
    fontSize: 14,
    color: AppColors.text.primary,
    textAlign: 'center',
  },
  reviewItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: AppColors.text.primary,
  },
  reviewRating: {
    fontSize: 14,
  },
  reviewText: {
    fontSize: 14,
    color: AppColors.text.secondary,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  consultContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  consultButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  consultButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  notFoundText: {
    fontSize: 18,
    color: AppColors.text.secondary,
    marginBottom: 20,
  },
  backHomeButton: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backHomeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});