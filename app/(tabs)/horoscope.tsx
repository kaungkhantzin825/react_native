import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppDispatch, RootState } from '@/store';
import { fetchCategories } from '@/store/slices/categoriesSlice';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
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

export default function HoroscopeScreen() {
  const dispatch = useDispatch<AppDispatch>();

  const [refreshing, setRefreshing] = useState(false);
  const { isAuthenticated, token, user } = useSelector((state: RootState) => state.auth);
  const { categories, isLoading: categoriesLoading } = useSelector((state: RootState) => state.categories);
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  
  // More robust authentication check
  const userIsLoggedIn = isAuthenticated && token && user;

  useEffect(() => {
    console.log('Fetching categories for horoscope...');
    dispatch(fetchCategories()).then((result) => {
      console.log('Categories fetch result for horoscope:', result);
    }).catch((error) => {
      console.error('Categories fetch error for horoscope:', error);
    });
  }, [dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      console.log('Pull to refresh - refreshing horoscope categories...');
      await dispatch(fetchCategories()).unwrap();
      console.log('Pull to refresh - horoscope categories refreshed');
    } catch (error) {
      console.error('Pull to refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLoginPrompt = () => {
    Alert.alert(
      t('loginRequired'),
      t('pleaseLoginToViewHoroscope'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('login'), 
          onPress: () => {
            try {
              router.navigate('/auth/login');
            } catch (error) {
              console.error('Horoscope navigation error:', error);
              router.push('/auth/login');
            }
          }
        }
      ]
    );
  };

  const handleCategorySelection = (categoryId: number) => {
    if (userIsLoggedIn) {
      // Navigate to Ask Astrology page with pre-selected category
      router.push({
        pathname: '/ask-astrology',
        params: { categoryId: categoryId.toString() }
      });
    } else {
      handleLoginPrompt();
    }
  };

  const handleItemClick = () => {
    if (!userIsLoggedIn) {
      handleLoginPrompt();
    }
  };



  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>{t('dailyHoroscope')}</Text>
      </View>

      <ScrollView 
        style={styles.scrollContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[AppColors.primary]}
            tintColor={AppColors.primary}
            title={t('pullToRefresh')}
            titleColor={AppColors.text.secondary}
          />
        }
      >
        <View style={styles.headerContent}>
          <Text style={styles.subtitle}>{t('selectCategoryForGuidance')}</Text>
        </View>

      <View style={styles.content}>
        <TouchableOpacity onPress={handleItemClick}>
          <Text style={styles.sectionTitle}>{t('categories')}</Text>
        </TouchableOpacity>
        
        {categoriesLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={AppColors.primary} size="large" />
            <Text style={styles.loadingText}>Loading categories...</Text>
          </View>
        ) : (
          <View style={styles.categoriesGrid}>
            {(categories || []).map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.categoryCard}
                onPress={() => handleCategorySelection(category.id)}
              >
                <View style={styles.categoryImageContainer}>
                  <Image source={{ uri: category.image }} style={styles.categoryImage} />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
                <Text style={styles.categoryPrice}>{category.price} MMK</Text>
                <Text style={styles.categoryDescription} numberOfLines={2}>
                  {category.description || 'Discover insights and guidance'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}


      </View>
      
        {/* Footer spacing for tab bar */}
        <View style={{ height: 80 + insets.bottom }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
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
  scrollContainer: {
    flex: 1,
  },
  headerContent: {
    backgroundColor: AppColors.surface,
    paddingVertical: 24,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  subtitle: {
    color: AppColors.text.secondary,
    fontSize: 16,
    textAlign: 'center',
  },
  content: {
    padding: 24,
  },
  sectionTitle: {
    color: AppColors.text.primary,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  loadingContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: AppColors.text.secondary,
    fontSize: 16,
    marginTop: 12,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    backgroundColor: AppColors.background,
    borderRadius: 16,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: AppColors.border,
    shadowColor: AppColors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  selectedCard: {
    borderColor: AppColors.primary,
    backgroundColor: AppColors.surface,
    shadowOpacity: 0.2,
    elevation: 4,
  },
  categoryImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 12,
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  categoryName: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  categoryPrice: {
    color: AppColors.primary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  categoryDescription: {
    color: AppColors.text.secondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },

});