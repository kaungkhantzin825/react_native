import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Logo } from '@/components/Logo';
import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppDispatch, RootState } from '@/store';
import { fetchAstrologers } from '@/store/slices/astrologersSlice';
import { fetchCategories } from '@/store/slices/categoriesSlice';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    Image,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

const { width } = Dimensions.get('window');

// Beautiful zodiac signs with animal illustrations
const zodiacSigns = [
  {
    id: 1,
    name: 'Leo',
    nameMyanmar: 'ခြင်္သေ့ရာသီ',
    emoji: '🦁',
    color: '#FF8C00',
    gradient: ['#FF8C00', '#FFA500'],
    dates: 'Jul 23 - Aug 22',
  },
  {
    id: 2,
    name: 'Cancer',
    nameMyanmar: 'ကဏ္ဍရာသီ',
    emoji: '🦀',
    color: '#DC143C',
    gradient: ['#DC143C', '#FF6B6B'],
    dates: 'Jun 21 - Jul 22',
  },
  {
    id: 3,
    name: 'Aries',
    nameMyanmar: 'မိဿရာသီ',
    emoji: '🐏',
    color: '#FF4500',
    gradient: ['#FF4500', '#FF6347'],
    dates: 'Mar 21 - Apr 19',
  },
  {
    id: 4,
    name: 'Scorpio',
    nameMyanmar: 'ကျိတ်ရာသီ',
    emoji: '🦂',
    color: '#8B0000',
    gradient: ['#8B0000', '#DC143C'],
    dates: 'Oct 23 - Nov 21',
  },
  {
    id: 5,
    name: 'Taurus',
    nameMyanmar: 'နွားရာသီ',
    emoji: '🐂',
    color: '#228B22',
    gradient: ['#228B22', '#32CD32'],
    dates: 'Apr 20 - May 20',
  },
  {
    id: 6,
    name: 'Pisces',
    nameMyanmar: 'ငါးရာသီ',
    emoji: '🐟',
    color: '#4169E1',
    gradient: ['#4169E1', '#6495ED'],
    dates: 'Feb 19 - Mar 20',
  },
];

// Services data - will be translated in render
const getAstroServices = (t: any) => [
  {
    id: 1,
    name: t('voiceCall'),
    icon: '📞',
    color: '#4CAF50',
    description: t('voiceConsultation'),
  },
  {
    id: 2,
    name: t('chat'),
    icon: '💬',
    color: '#2196F3',
    description: t('textConsultation'),
  },
  {
    id: 3,
    name: t('videoCall'),
    icon: '📹',
    color: '#FF9800',
    description: t('videoConsultation'),
  },
  {
    id: 4,
    name: t('luckyWheel'),
    icon: '🎡',
    color: '#FF6B35',
    description: t('luckyWheelSpin'),
    route: '/(tabs)/wheel',
  },
  {
    id: 5,
    name: t('tarotGame'),
    icon: '🃏',
    color: '#8E24AA',
    description: t('tarotCardReading'),
    route: '/(tabs)/tarot',
  },
  {
    id: 6,
    name: t('feedback'),
    icon: '📋',
    color: '#9C27B0',
    description: t('reviewsRatings'),
  },
];

const todayHighlights = [
  {
    id: 1,
    title: 'Lucky Day for Aries',
    description: 'Today brings new opportunities',
    time: '2 hours ago',
    icon: '♈',
  },
  {
    id: 2,
    title: 'Full Moon Tonight',
    description: 'Perfect time for manifestation',
    time: '4 hours ago',
    icon: '🌕',
  },
  {
    id: 3,
    title: 'Mercury Retrograde Ends',
    description: 'Communication improves',
    time: '6 hours ago',
    icon: '☿',
  },
];

const sliderData = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=500',
    title: 'Discover Your Destiny',
    subtitle: 'Get personalized readings from expert astrologers',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1606766125245-6fdb97148c60?w=500',
    title: 'Unlock Your Future',
    subtitle: 'Professional astrology guidance for your life journey',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500',
    title: 'Connect with Experts',
    subtitle: 'Chat, call, or video with top astrologers',
  },
];

export default function HomeScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, token } = useSelector((state: RootState) => state.auth);
  const { categories, isLoading: categoriesLoading } = useSelector((state: RootState) => state.categories);
  const { astrologers, isLoading: astrologersLoading } = useSelector((state: RootState) => state.astrologers);
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedAstrologer, setSelectedAstrologer] = useState<any>(null);
  const [showAstrologerDetails, setShowAstrologerDetails] = useState(false);

  // More robust authentication check
  const userIsLoggedIn = isAuthenticated && token && user;

  useEffect(() => {
    console.log('Fetching categories and astrologers...');
    dispatch(fetchCategories()).then((result) => {
      console.log('Categories fetch result:', result);
    }).catch((error) => {
      console.error('Categories fetch error:', error);
    });

    dispatch(fetchAstrologers()).then((result) => {
      console.log('Astrologers fetch result:', result);
    }).catch((error) => {
      console.error('Astrologers fetch error:', error);
    });
  }, [dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      console.log('Pull to refresh - fetching categories and astrologers...');
      await Promise.all([
        dispatch(fetchCategories()).unwrap(),
        dispatch(fetchAstrologers()).unwrap()
      ]);
      console.log('Pull to refresh - data refreshed successfully');
    } catch (error) {
      console.error('Pull to refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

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
              router.push('/auth/login');
            } catch (error) {
              console.error('Alert navigation error:', error);
              router.push('/auth/login');
            }
          }
        }
      ]
    );
  };

  const handleItemClick = () => {
    console.log('Item clicked, userIsLoggedIn:', userIsLoggedIn);
    if (!userIsLoggedIn) {
      handleLoginPrompt();
    } else {
      // Navigate to Ask Astrology screen
      router.push('/ask-astrology');
    }
  };

  const handleCategoryClick = (categoryId: number) => {
    console.log('Category clicked:', categoryId, 'userIsLoggedIn:', userIsLoggedIn);
    if (!userIsLoggedIn) {
      handleLoginPrompt();
    } else {
      // Navigate to Ask Astrology screen with pre-selected category
      console.log('Navigating to ask-astrology with categoryId:', categoryId);
      router.push(`/ask-astrology?categoryId=${categoryId}`);
    }
  };

  const handleAstrologerClick = (astrologerId: number) => {
    console.log('Astrologer clicked:', astrologerId, 'userIsLoggedIn:', userIsLoggedIn);
    // Navigate to astrologer detail page
    router.push({
      pathname: '/astrologer-detail',
      params: { astrologerId: astrologerId.toString() }
    });
  };

  const handleServiceClick = (service: any) => {
    console.log('Service clicked:', service.name);
    if (service.route) {
      // Navigate to specific service route (Tarot or Wheel)
      router.push(service.route);
    } else {
      // Default behavior for other services
      handleItemClick();
    }
  };



  const renderSliderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.sliderItem}
      onPress={handleItemClick}
    >
      <Image source={{ uri: item.image }} style={styles.sliderImage} />
      <View style={styles.sliderOverlay}>
        <Text style={styles.sliderTitle}>{item.title}</Text>
        <Text style={styles.sliderSubtitle}>{item.subtitle}</Text>
      </View>
    </TouchableOpacity>
  );



  const renderAstrologerItem = ({ item }: { item: any }) => {
    // Calculate experience from DOB
    const calculateExperience = (dob: string) => {
      const birthYear = new Date(dob).getFullYear();
      const currentYear = new Date().getFullYear();
      const experience = currentYear - birthYear - 18; // Assuming they started at 18
      return Math.max(experience, 1); // At least 1 year
    };

    const imageUrl = item.profile_image
      ? `https://baydin.pnpmyanmar.com/storage/${item.profile_image}`
      : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150';

    return (
      <View style={styles.astrologerCard}>
        <TouchableOpacity
          style={styles.astrologerMainContent}
          onPress={() => handleAstrologerClick(item.id)}
        >
          <Image source={{ uri: imageUrl }} style={styles.astrologerImage} />
          <View style={styles.astrologerInfo}>
            <Text style={styles.astrologerName}>{item.name}</Text>
            <Text style={styles.astrologerSpecialty}>
              {item.type === 'vipp' ? '⭐ VIP Astrologer' : 'Professional Astrologer'}
            </Text>
            <View style={styles.astrologerMeta}>
              <Text style={styles.astrologerRating}>
                {item.type === 'vipp' ? '⭐ 4.9' : '⭐ 4.7'}
              </Text>
              <Text style={styles.astrologerExperience}>
                {calculateExperience(item.dob)} years
              </Text>
            </View>
            <Text style={styles.astrologerPrice}>
              {item.type === 'vipp' ? '7000 MMK' : '5000 MMK'}
            </Text>
            <Text style={styles.astrologerDescription} numberOfLines={2}>
              {item.description}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Details Button */}
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() => router.push({
            pathname: '/astrologer-detail',
            params: { astrologerId: item.id.toString() }
          })}
        >
          <Text style={styles.detailsButtonText}>{t('viewDetails')}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderAstroServiceItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.serviceCard}
      onPress={handleItemClick}
    >
      <View style={[styles.serviceIcon, { backgroundColor: item.color + '20' }]}>
        <Text style={styles.serviceIconText}>{item.icon}</Text>
      </View>
      <Text style={styles.serviceName}>{item.name}</Text>
      <Text style={styles.serviceDescription}>{item.description}</Text>
    </TouchableOpacity>
  );

  const renderTodayItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.todayItem}
      onPress={handleItemClick}
    >
      <View style={styles.todayIcon}>
        <Text style={styles.todayIconText}>{item.icon}</Text>
      </View>
      <View style={styles.todayContent}>
        <Text style={styles.todayTitle}>{item.title}</Text>
        <Text style={styles.todayDescription}>{item.description}</Text>
        <Text style={styles.todayTime}>{item.time}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Fixed Header */}
      <View style={[styles.fixedHeader, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerContent}>
          <Logo size="small" showText={false} />
          <View style={styles.headerText}>
            <Text style={styles.appName}>{t('appName')}</Text>
            <Text style={styles.tagline}>{t('tagline')}</Text>
          </View>
          <LanguageSwitcher showLabel={false} />
          {userIsLoggedIn && (
            <TouchableOpacity
              style={styles.walletButton}
              onPress={() => router.push('/wallet')}
            >
              <Text style={styles.walletButtonText}>💰</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => {
              if (userIsLoggedIn) {
                console.log('Account button pressed - navigating to profile');
                router.push('/(tabs)/profile');
              } else {
                console.log('Login button pressed');
                try {
                  router.push('/auth/login');
                  console.log('Navigation to login attempted');
                } catch (error) {
                  console.error('Navigation error:', error);
                  // Fallback navigation
                  router.push('/auth/login');
                }
              }
            }}
          >
            <Text style={styles.loginButtonText}>
              {userIsLoggedIn ? t('account') : t('login')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollableContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[AppColors.primary]} // Android
            tintColor={AppColors.primary} // iOS
            title={t('pullToRefresh')} // iOS
            titleColor={AppColors.text.secondary} // iOS
          />
        }
      >

        {/* Beautiful Slider */}
        <View style={styles.sliderContainer}>
          <FlatList
            data={sliderData}
            renderItem={renderSliderItem}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
          />
        </View>

        {/* Beautiful Categories Grid (API Data) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('categories')}</Text>
            <TouchableOpacity onPress={handleItemClick}>
              <Text style={styles.seeAllButton}>{t('seeAll')} ›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.categoriesGrid}>
            {(categories || []).map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.categoryCard}
                onPress={() => handleCategoryClick(category.id)}
              >
                <View style={styles.categoryIconContainer}>
                  <Image source={{ uri: category.image }} style={styles.categoryImage} />
                </View>
                <Text style={styles.categoryName}>
                  {category.name}
                </Text>
                <Text style={styles.categoryPrice}>{category.price} MMK</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Astrologers */}
        <View style={styles.section}>
          <TouchableOpacity onPress={handleItemClick}>
            <Text style={styles.sectionTitle}>{t('topAstrologers')}</Text>
          </TouchableOpacity>
          {astrologersLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={AppColors.primary} size="small" />
              <Text style={styles.loadingText}>{t('loadingAstrologers')}</Text>
            </View>
          ) : (
            <FlatList
              data={astrologers}
              renderItem={renderAstrologerItem}
              keyExtractor={(item) => item.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.astrologersContainer}
            />
          )}
        </View>

        {/* Astrology Spinning Wheel */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('luckyWheel')}</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/wheel')}>
              <Text style={styles.seeAllButton}>{t('tryNow')} ›</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.wheelCard}
            onPress={() => router.navigate('/(tabs)/wheel')}
          >
            <View style={styles.wheelIcon}>
              <Text style={styles.wheelIconText}>🎯</Text>
            </View>
            <View style={styles.wheelContent}>
              <Text style={styles.wheelTitle}>{t('spinForFortune')}</Text>
              <Text style={styles.wheelDescription}>{t('discoverYourLuck')}</Text>
            </View>
            <View style={styles.wheelArrow}>
              <Text style={styles.wheelArrowText}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Astro Services */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TouchableOpacity onPress={handleItemClick}>
              <Text style={styles.sectionTitle}>{t('astroServices')}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleItemClick}>
              <Text style={styles.seeAllText}>›</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.servicesGrid}>
            {getAstroServices(t).map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.serviceCard}
                onPress={() => handleServiceClick(item)}
              >
                <View style={[styles.serviceIcon, { backgroundColor: item.color + '20' }]}>
                  <Text style={styles.serviceIconText}>{item.icon}</Text>
                </View>
                <Text style={styles.serviceName}>{item.name}</Text>
                <Text style={styles.serviceDescription}>{item.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Today's Highlights */}
        <View style={styles.section}>
          <TouchableOpacity onPress={handleItemClick}>
            <Text style={styles.sectionTitle}>{t('todaysHighlights')}</Text>
          </TouchableOpacity>
          <FlatList
            data={todayHighlights}
            renderItem={renderTodayItem}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
          />
        </View>

        {/* Footer spacing for tab bar */}
        <View style={[styles.footerSpacing, { height: 80 + insets.bottom }]} />
      </ScrollView>

      {/* Astrologer Details Modal */}
      {/* Modal removed - using dedicated page instead */}
      {false && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedAstrologer && (
              <>
                <View style={styles.modalHeader}>
                  <Image
                    source={{
                      uri: selectedAstrologer.profile_image
                        ? `https://baydin.pnpmyanmar.com/storage/${selectedAstrologer.profile_image}`
                        : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
                    }}
                    style={styles.modalAstrologerImage}
                  />
                  <View style={styles.modalAstrologerInfo}>
                    <Text style={styles.modalAstrologerName}>{selectedAstrologer.name}</Text>
                    <Text style={styles.modalAstrologerType}>
                      {selectedAstrologer.type === 'vipp' ? '⭐ VIP Astrologer' : 'Professional Astrologer'}
                    </Text>
                    <Text style={styles.modalAstrologerExperience}>
                      {Math.max(new Date().getFullYear() - new Date(selectedAstrologer.dob).getFullYear() - 18, 1)} years experience
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setShowAstrologerDetails(false)}
                  >
                    <Text style={styles.closeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalBody}>
                  <Text style={styles.bioTitle}>{t('biography')}</Text>
                  <Text style={styles.bioText}>{selectedAstrologer.description}</Text>

                  <View style={styles.astrologerStats}>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>{t('rating')}</Text>
                      <Text style={styles.statValue}>
                        {selectedAstrologer.type === 'vipp' ? '⭐ 4.9' : '⭐ 4.7'}
                      </Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>{t('price')}</Text>
                      <Text style={styles.statValue}>
                        {selectedAstrologer.type === 'vipp' ? '7000 MMK' : '5000 MMK'}
                      </Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>{t('status')}</Text>
                      <Text style={[styles.statValue, { color: '#4CAF50' }]}>
                        {selectedAstrologer.status === 'active' ? t('available') : t('unavailable')}
                      </Text>
                    </View>
                  </View>
                </ScrollView>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.consultButton}
                    onPress={() => {
                      setShowAstrologerDetails(false);
                      handleAstrologerClick(selectedAstrologer.id);
                    }}
                  >
                    <Text style={styles.consultButtonText}>{t('consultNow')}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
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
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: AppColors.surface,
    paddingBottom: 16,
    paddingHorizontal: 20,
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
    zIndex: 1000,
  },
  scrollableContent: {
    flex: 1,
    marginTop: 80, // Adjust based on header height
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerText: {
    flex: 1,
    marginLeft: 12,
  },
  appName: {
    color: AppColors.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  tagline: {
    color: AppColors.text.secondary,
    fontSize: 12,
  },
  walletButton: {
    backgroundColor: '#FFD700',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  walletButtonText: {
    fontSize: 16,
  },
  loginButton: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  loginButtonText: {
    color: AppColors.text.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  // Beautiful Slider Styles
  sliderContainer: {
    height: 200,
    marginTop: 20,
    marginBottom: 24,
  },
  sliderItem: {
    width: width,
    height: 200,
    position: 'relative',
  },
  sliderImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  sliderOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 24,
  },
  sliderTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 30,
  },
  sliderSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    lineHeight: 22,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    color: AppColors.text.primary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAllButton: {
    color: '#00BCD4',
    fontSize: 16,
    fontWeight: '600',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  categoryIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#F8F9FA',
  },
  categoryImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  categoryName: {
    color: AppColors.text.primary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
  categoryPrice: {
    color: AppColors.primary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 2,
  },
  categoryGridItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: AppColors.background,
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryGridImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginBottom: 8,
  },
  categoryGridName: {
    color: AppColors.text.primary,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  astrologersContainer: {
    paddingRight: 20,
  },
  astrologerCard: {
    width: 180,
    backgroundColor: AppColors.background,
    borderRadius: 12,
    marginRight: 16,
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  astrologerMainContent: {
    padding: 12,
  },
  astrologerImage: {
    width: '100%',
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
  },
  astrologerInfo: {
    alignItems: 'center',
  },
  astrologerName: {
    color: AppColors.text.primary,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  astrologerSpecialty: {
    color: AppColors.text.secondary,
    fontSize: 11,
    marginBottom: 4,
    textAlign: 'center',
  },
  astrologerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 4,
  },
  astrologerRating: {
    color: AppColors.text.secondary,
    fontSize: 10,
  },
  astrologerExperience: {
    color: AppColors.text.secondary,
    fontSize: 10,
  },
  astrologerPrice: {
    color: AppColors.primary,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  astrologerDescription: {
    color: AppColors.text.secondary,
    fontSize: 10,
    lineHeight: 14,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    color: AppColors.text.secondary,
    fontSize: 14,
    marginLeft: 8,
  },
  todayItem: {
    flexDirection: 'row',
    backgroundColor: AppColors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  todayIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  todayIconText: {
    fontSize: 18,
  },
  todayContent: {
    flex: 1,
  },
  todayTitle: {
    color: AppColors.text.primary,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  todayDescription: {
    color: AppColors.text.secondary,
    fontSize: 12,
    marginBottom: 4,
  },
  todayTime: {
    color: AppColors.text.light,
    fontSize: 10,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceCard: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: AppColors.background,
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  serviceIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceIconText: {
    fontSize: 24,
  },
  serviceName: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  serviceDescription: {
    color: AppColors.text.secondary,
    fontSize: 12,
    textAlign: 'center',
  },
  seeAllText: {
    color: AppColors.primary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  wheelCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  wheelIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  wheelIconText: {
    fontSize: 28,
  },
  wheelContent: {
    flex: 1,
  },
  wheelTitle: {
    color: AppColors.text.primary,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  wheelDescription: {
    color: AppColors.text.secondary,
    fontSize: 14,
  },
  wheelArrow: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wheelArrowText: {
    color: AppColors.primary,
    fontSize: 24,
    fontWeight: 'bold',
  },
  detailsButton: {
    backgroundColor: AppColors.primary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    alignItems: 'center',
  },
  detailsButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    alignItems: 'center',
  },
  modalAstrologerImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 15,
  },
  modalAstrologerInfo: {
    flex: 1,
  },
  modalAstrologerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 4,
  },
  modalAstrologerType: {
    fontSize: 14,
    color: AppColors.primary,
    marginBottom: 2,
  },
  modalAstrologerExperience: {
    fontSize: 12,
    color: AppColors.text.secondary,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: AppColors.text.primary,
  },
  modalBody: {
    flex: 1,
    padding: 20,
  },
  bioTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 12,
  },
  bioText: {
    fontSize: 14,
    color: AppColors.text.secondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  astrologerStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: AppColors.text.secondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: AppColors.text.primary,
  },
  modalActions: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  consultButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  consultButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footerSpacing: {
    // Dynamic height will be set inline
  },
});