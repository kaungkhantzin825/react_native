import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppDispatch, RootState } from '@/store';
import { fetchMoneyInputHistory, fetchWalletBalance } from '@/store/slices/walletSlice';
import { formatTransactionDate, getStatusColor, getStatusText } from '@/utils/walletUtils';
import { useFocusEffect as useNavigationFocus } from '@react-navigation/native';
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

export default function WalletScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, token } = useSelector((state: RootState) => state.auth);
  const { balance, moneyInputHistory, isLoading, error } = useSelector((state: RootState) => state.wallet);
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  // More robust authentication check
  const userIsLoggedIn = isAuthenticated && token && user;

  useEffect(() => {
    if (userIsLoggedIn) {
      console.log('Fetching wallet data...');
      dispatch(fetchWalletBalance());
      dispatch(fetchMoneyInputHistory());
    }
  }, [dispatch, userIsLoggedIn]);

  // Auto-refresh when screen is focused
  useNavigationFocus(
    useCallback(() => {
      if (userIsLoggedIn) {
        console.log('Wallet screen focused - refreshing data...');
        dispatch(fetchWalletBalance());
        dispatch(fetchMoneyInputHistory());
      }
    }, [dispatch, userIsLoggedIn])
  );

  const onRefresh = async () => {
    if (!userIsLoggedIn) return;
    
    setRefreshing(true);
    try {
      console.log('Pull to refresh - fetching wallet data...');
      await Promise.all([
        dispatch(fetchWalletBalance()).unwrap(),
        dispatch(fetchMoneyInputHistory()).unwrap()
      ]);
      console.log('Pull to refresh - wallet data refreshed successfully');
    } catch (error) {
      console.error('Pull to refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLoginPrompt = () => {
    Alert.alert(
      t('loginRequired'),
      t('pleaseLoginToViewWallet'),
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

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US').format(amount);
  };

  const handleRefreshBalance = async () => {
    if (!userIsLoggedIn) return;
    
    try {
      await dispatch(fetchWalletBalance()).unwrap();
    } catch (error) {
      console.error('Failed to refresh balance:', error);
    }
  };

  const renderHistoryItem = ({ item }: { item: any }) => (
    <View style={styles.historyCard}>
      <View style={styles.cardHeader}>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionType}>{item.type}</Text>
          <Text style={styles.transactionDate}>{formatTransactionDate(item.created_at)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusText(item.status, t)}
          </Text>
        </View>
      </View>

      <View style={styles.amountContainer}>
        <Text style={styles.amountText}>+{formatMoney(item.money)} MMK</Text>
      </View>

      {item.image_url && (
        <View style={styles.proofContainer}>
          <Image source={{ uri: item.image_url }} style={styles.proofImage} />
          <Text style={styles.proofLabel}>{t('paymentProof')}</Text>
        </View>
      )}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>💰</Text>
      <Text style={styles.emptyStateTitle}>{t('noTransactionsYet')}</Text>
      <Text style={styles.emptyStateSubtitle}>{t('startAddingMoney')}</Text>
      <TouchableOpacity 
        style={styles.addMoneyButton}
        onPress={() => router.push('/add-money')}
      >
        <Text style={styles.addMoneyButtonText}>{t('addMoneyNow')}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderLoginPrompt = () => (
    <View style={styles.loginPrompt}>
      <Text style={styles.loginPromptIcon}>🔒</Text>
      <Text style={styles.loginPromptTitle}>{t('loginToViewWallet')}</Text>
      <Text style={styles.loginPromptSubtitle}>{t('manageYourWalletBalance')}</Text>
      <TouchableOpacity style={styles.loginButton} onPress={handleLoginPrompt}>
        <Text style={styles.loginButtonText}>{t('loginNow')}</Text>
      </TouchableOpacity>
    </View>
  );

  if (!userIsLoggedIn) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('wallet')}</Text>
          <View style={styles.placeholder} />
        </View>
        {renderLoginPrompt()}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('wallet')}</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/add-money')}
        >
          <Text style={styles.addButtonText}>+ {t('add')}</Text>
        </TouchableOpacity>
      </View>

      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>{t('currentBalance')}</Text>
        <TouchableOpacity onPress={handleRefreshBalance}>
          <Text style={styles.balanceAmount}>{formatMoney(balance)} MMK</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.addMoneyButton}
          onPress={() => router.push('/add-money')}
        >
          <Text style={styles.addMoneyButtonText}>{t('addMoney')}</Text>
        </TouchableOpacity>
      </View>

      {/* Transaction History */}
      <View style={styles.historySection}>
        <Text style={styles.historyTitle}>{t('transactionHistory')}</Text>
        
        {isLoading && moneyInputHistory.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={AppColors.primary} size="large" />
            <Text style={styles.loadingText}>{t('loadingTransactions')}</Text>
          </View>
        ) : (
          <FlatList
            data={moneyInputHistory}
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
      </View>

      {/* Footer spacing */}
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
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: AppColors.text.white,
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: AppColors.text.primary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  addButton: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: AppColors.text.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  balanceCard: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 24,
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  balanceLabel: {
    color: AppColors.text.secondary,
    fontSize: 16,
    marginBottom: 8,
  },
  balanceAmount: {
    color: AppColors.primary,
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  addMoneyButton: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 25,
  },
  addMoneyButtonText: {
    color: AppColors.text.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  historySection: {
    flex: 1,
    paddingHorizontal: 20,
  },
  historyTitle: {
    color: AppColors.text.primary,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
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
  transactionInfo: {
    flex: 1,
  },
  transactionType: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionDate: {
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
  amountContainer: {
    marginBottom: 12,
  },
  amountText: {
    color: AppColors.primary,
    fontSize: 24,
    fontWeight: 'bold',
  },
  proofContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  proofImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 8,
  },
  proofLabel: {
    color: AppColors.text.secondary,
    fontSize: 12,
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