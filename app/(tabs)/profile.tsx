import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppDispatch, RootState } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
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

export default function ProfileScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      console.log('Pull to refresh - refreshing profile...');
      // Add any profile refresh logic here if needed
      // For now, just simulate a refresh delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Pull to refresh - profile refreshed');
    } catch (error) {
      console.error('Pull to refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogin = () => {
    console.log('Profile login button pressed');
    try {
      router.navigate('/auth/login');
      console.log('Navigation to login attempted from profile');
    } catch (error) {
      console.error('Profile navigation error:', error);
      // Fallback navigation
      router.push('/auth/login');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      t('signOut'),
      t('areYouSureSignOut'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('signOut'),
          style: 'destructive',
          onPress: () => {
            dispatch(logout());
            router.replace('/auth/login');
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getZodiacSign = (dob: string) => {
    const date = new Date(dob);
    const month = date.getMonth() + 1;
    const day = date.getDate();

    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Aries ♈';
    if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taurus ♉';
    if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gemini ♊';
    if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Cancer ♋';
    if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Leo ♌';
    if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Virgo ♍';
    if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Libra ♎';
    if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Scorpio ♏';
    if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagittarius ♐';
    if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorn ♑';
    if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Aquarius ♒';
    if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'Pisces ♓';

    return 'Unknown';
  };

  // Show login prompt if not authenticated
  if (!isAuthenticated || !user) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.headerBar, { paddingTop: insets.top + 16 }]}>
          <Text style={styles.headerTitle}>{t('profile')}</Text>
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
          <View style={styles.profileHeader}>
            <View style={styles.profileSection}>
              <View style={styles.profilePlaceholder}>
                <Text style={styles.profileInitial}>👤</Text>
              </View>
              <Text style={styles.userName}>{t('guestUser')}</Text>
              <Text style={styles.userPhone}>{t('pleaseLoginToAccess')}</Text>
            </View>
          </View>

          <View style={styles.content}>
            <View style={styles.section}>
              <TouchableOpacity style={styles.loginPromptButton} onPress={handleLogin}>
                <Text style={styles.loginPromptText}>{t('loginRegister')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>{t('profile')}</Text>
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
        <View style={styles.profileHeader}>
          <View style={styles.profileSection}>
            {user?.profile ? (
              <Image source={{ uri: user.profile }} style={styles.profileImage} />
            ) : (
              <View style={styles.profilePlaceholder}>
                <Text style={styles.profileInitial}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
            )}
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userPhone}>{user?.phone || 'No phone'}</Text>
            {user?.is_verified && (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓ Verified Account</Text>
              </View>
            )}
          </View>
        </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('personalInformation')}</Text>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => router.push('/profile-edit')}
            >
              <Text style={styles.editButtonText}>{t('edit')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Text style={styles.iconText}>📧</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email Address</Text>
                <Text style={styles.infoValue}>{user?.email || 'Not provided'}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Text style={styles.iconText}>🎂</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Date of Birth</Text>
                <Text style={styles.infoValue}>
                  {user?.dob ? formatDate(user.dob) : 'Not provided'}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Text style={styles.iconText}>⭐</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Zodiac Sign</Text>
                <Text style={styles.infoValue}>
                  {user?.dob ? getZodiacSign(user.dob) : 'Unknown'}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Text style={styles.iconText}>🕐</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Birth Time</Text>
                <Text style={styles.infoValue}>
                  {user?.hour && user?.minute ? `${user.hour}:${user.minute}` : 'Not provided'}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Text style={styles.iconText}>📍</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>{user?.address || 'Not provided'}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('wallet')}</Text>

          <TouchableOpacity 
            style={styles.walletCard}
            onPress={() => router.push('/wallet')}
          >
            <View style={styles.walletIcon}>
              <Text style={styles.walletIconText}>💰</Text>
            </View>
            <View style={styles.walletContent}>
              <Text style={styles.walletTitle}>{t('wallet')}</Text>
              <Text style={styles.walletSubtext}>{t('manageYourWalletBalance')}</Text>
            </View>
            <View style={styles.walletAction}>
              <Text style={styles.walletActionText}>{t('viewWallet')}</Text>
              <Text style={styles.menuArrow}>›</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.addMoneyCard}
            onPress={() => router.push('/add-money')}
          >
            <View style={styles.addMoneyIcon}>
              <Text style={styles.addMoneyIconText}>💳</Text>
            </View>
            <View style={styles.addMoneyContent}>
              <Text style={styles.addMoneyTitle}>{t('addMoney')}</Text>
              <Text style={styles.addMoneySubtext}>{t('topUpYourWalletBalance')}</Text>
            </View>
            <View style={styles.addMoneyAction}>
              <Text style={styles.addMoneyActionText}>{t('addNow')}</Text>
              <Text style={styles.menuArrow}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('appSettings')}</Text>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>🔔</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuText}>Notifications</Text>
              <Text style={styles.menuSubtext}>Manage your notification preferences</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>🌙</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuText}>Daily Reminders</Text>
              <Text style={styles.menuSubtext}>Set up your horoscope reminders</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>🔒</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuText}>Privacy & Security</Text>
              <Text style={styles.menuSubtext}>Manage your privacy settings</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>❓</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuText}>Help & Support</Text>
              <Text style={styles.menuSubtext}>Get help and contact support</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>{t('signOut')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Shwe Bay Din v1.0.0</Text>
          <Text style={styles.footerText}>
            Member since {user?.created_at ? formatDate(user.created_at) : 'Unknown'}
          </Text>
        </View>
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
  profileHeader: {
    backgroundColor: AppColors.surface,
    paddingBottom: 32,
    alignItems: 'center',
  },
  profileSection: {
    alignItems: 'center',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: AppColors.primary,
    marginBottom: 16,
  },
  profilePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: AppColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileInitial: {
    fontSize: 40,
    fontWeight: 'bold',
    color: AppColors.text.white,
  },
  userName: {
    color: AppColors.text.primary,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userPhone: {
    color: AppColors.text.secondary,
    fontSize: 16,
    marginBottom: 12,
  },
  verifiedBadge: {
    backgroundColor: AppColors.success,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  verifiedText: {
    color: AppColors.text.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    padding: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: AppColors.text.primary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  editButton: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editButtonText: {
    color: AppColors.text.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: AppColors.background,
    borderRadius: 16,
    padding: 20,
    shadowColor: AppColors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconText: {
    fontSize: 18,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    color: AppColors.text.secondary,
    fontSize: 14,
    marginBottom: 2,
  },
  infoValue: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  menuItem: {
    backgroundColor: AppColors.background,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: AppColors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuIconText: {
    fontSize: 18,
  },
  menuContent: {
    flex: 1,
  },
  menuText: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  menuSubtext: {
    color: AppColors.text.secondary,
    fontSize: 12,
  },
  menuArrow: {
    color: AppColors.text.light,
    fontSize: 20,
  },
  logoutButton: {
    backgroundColor: AppColors.error,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: AppColors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  logoutText: {
    color: AppColors.text.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
  },
  footerText: {
    color: AppColors.text.light,
    fontSize: 12,
    marginBottom: 4,
  },
  loginPromptButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: AppColors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  loginPromptText: {
    color: AppColors.text.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  walletCard: {
    backgroundColor: '#E8F5E8',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  walletIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  walletIconText: {
    fontSize: 24,
  },
  walletContent: {
    flex: 1,
  },
  walletTitle: {
    color: '#2E7D32',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  walletSubtext: {
    color: '#4CAF50',
    fontSize: 14,
  },
  walletAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  walletActionText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 4,
  },
  addMoneyCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#FF9800',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  addMoneyIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FF9800',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  addMoneyIconText: {
    fontSize: 24,
  },
  addMoneyContent: {
    flex: 1,
  },
  addMoneyTitle: {
    color: '#E65100',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  addMoneySubtext: {
    color: '#FF9800',
    fontSize: 14,
  },
  addMoneyAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addMoneyActionText: {
    color: '#E65100',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 4,
  },
});