import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppDispatch, RootState } from '@/store';
import { fetchHistory } from '@/store/slices/historySlice';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

export default function HistoryScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, token } = useSelector((state: RootState) => state.auth);
  const { history, isLoading, error } = useSelector((state: RootState) => state.history);
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  // More robust authentication check
  const userIsLoggedIn = isAuthenticated && token && user;

  // Debug logging
  console.log('History screen - history length:', history.length);
  console.log('History items:', history.map(item => ({ id: item.id, description: item.description.substring(0, 30) })));

  useEffect(() => {
    if (userIsLoggedIn) {
      console.log('Fetching history...');
      dispatch(fetchHistory());
    }
  }, [dispatch, userIsLoggedIn]);

  // Auto-refresh when tab is focused
  useFocusEffect(
    useCallback(() => {
      if (userIsLoggedIn) {
        console.log('History tab focused - refreshing data...');
        dispatch(fetchHistory());
      }
    }, [dispatch, userIsLoggedIn])
  );

  const onRefresh = async () => {
    if (!userIsLoggedIn) return;
    
    setRefreshing(true);
    try {
      console.log('Pull to refresh - fetching history...');
      await dispatch(fetchHistory()).unwrap();
      console.log('Pull to refresh - history refreshed successfully');
    } catch (error) {
      console.error('Pull to refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLoginPrompt = () => {
    Alert.alert(
      t('loginRequired'),
      t('pleaseLoginToViewHistory'),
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FF9800';
      case 'answered':
        return '#4CAF50';
      case 'completed':
        return '#4CAF50';
      case 'cancelled':
        return '#F44336';
      default:
        return AppColors.text.secondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return t('pending');
      case 'answered':
        return t('answered');
      case 'completed':
        return t('completed');
      case 'cancelled':
        return t('cancelled');
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderHistoryItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.historyCard}>
      <View style={styles.cardHeader}>
        <View style={styles.categoryInfo}>
          {item.category?.image ? (
            <Image source={{ uri: item.category.image }} style={styles.categoryImage} />
          ) : (
            <View style={[styles.categoryImage, styles.placeholderImage]}>
              <Text style={styles.placeholderText}>📝</Text>
            </View>
          )}
          <View style={styles.categoryDetails}>
            <Text style={styles.categoryName}>{item.category?.name || 'General Question'}</Text>
            <Text style={styles.questionDate}>{formatDate(item.created_at)}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>

      <Text style={styles.questionText} numberOfLines={3}>
        {item.description || 'No description available'}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.questionId}>#{item.id}</Text>
        <TouchableOpacity 
          style={styles.viewButton}
          onPress={() => router.push({
            pathname: '/history-detail',
            params: { id: item.id.toString() }
          })}
        >
          <Text style={styles.viewButtonText}>{t('viewDetails')}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>📝</Text>
      <Text style={styles.emptyStateTitle}>{t('noQuestionsYet')}</Text>
      <Text style={styles.emptyStateSubtitle}>{t('startAskingQuestions')}</Text>
      <TouchableOpacity 
        style={styles.askButton}
        onPress={() => router.push('/ask-astrology')}
      >
        <Text style={styles.askButtonText}>{t('askFirstQuestion')}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderLoginPrompt = () => (
    <View style={styles.loginPrompt}>
      <Text style={styles.loginPromptIcon}>🔒</Text>
      <Text style={styles.loginPromptTitle}>{t('loginToViewHistory')}</Text>
      <Text style={styles.loginPromptSubtitle}>{t('trackYourQuestions')}</Text>
      <TouchableOpacity style={styles.loginButton} onPress={handleLoginPrompt}>
        <Text style={styles.loginButtonText}>{t('loginNow')}</Text>
      </TouchableOpacity>
    </View>
  );

  if (!userIsLoggedIn) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <Text style={styles.headerTitle}>{t('questionHistory')}</Text>
        </View>
        {renderLoginPrompt()}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>{t('questionHistory')}</Text>
        <TouchableOpacity 
          style={styles.askNewButton}
          onPress={() => router.push('/ask-astrology')}
        >
          <Text style={styles.askNewButtonText}>+ {t('askNew')}</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {isLoading && history.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={AppColors.primary} size="large" />
          <Text style={styles.loadingText}>{t('loadingHistory')}</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderHistoryItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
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
          ListEmptyComponent={renderEmptyState}
        />
      )}

      {/* Footer spacing for tab bar */}
      <View style={{ height: 80 + insets.bottom }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: AppColors.surface,
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    color: AppColors.text.primary,
    fontSize: 24,
    fontWeight: 'bold',
  },
  askNewButton: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  askNewButtonText: {
    color: AppColors.text.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: AppColors.text.secondary,
    fontSize: 16,
    marginTop: 16,
  },
  listContainer: {
    padding: 20,
    flexGrow: 1,
  },
  historyCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  placeholderImage: {
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 16,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryName: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  questionDate: {
    color: AppColors.text.secondary,
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  questionText: {
    color: AppColors.text.primary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionId: {
    color: AppColors.text.light,
    fontSize: 12,
    fontWeight: '500',
  },
  viewButton: {
    backgroundColor: AppColors.primary + '10',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  viewButtonText: {
    color: AppColors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyStateTitle: {
    color: AppColors.text.primary,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    color: AppColors.text.secondary,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  askButton: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  askButtonText: {
    color: AppColors.text.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loginPromptIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  loginPromptTitle: {
    color: AppColors.text.primary,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  loginPromptSubtitle: {
    color: AppColors.text.secondary,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  loginButton: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  loginButtonText: {
    color: AppColors.text.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});