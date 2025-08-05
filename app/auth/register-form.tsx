import { Logo } from '@/components/Logo';
import { AppColors } from '@/constants/AppColors';
import { AppDispatch, RootState } from '@/store';
import { clearError, registerUser } from '@/store/slices/authSlice';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function RegisterFormScreen() {
  const [formData, setFormData] = useState({
    name: '',
    password: '',
    confirmPassword: '',
    dob: '',
  });
  
  const params = useLocalSearchParams();
  const { phone, otp } = params;
  
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);
  const { t } = useLanguage();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    const { name, password, confirmPassword, dob } = formData;

    if (!name || !password || !confirmPassword || !dob) {
      Alert.alert(t('error'), t('pleaseFillAllFields'));
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(t('error'), t('passwordsDoNotMatch'));
      return;
    }

    if (password.length < 8) {
      Alert.alert(t('error'), t('passwordTooShort'));
      return;
    }

    try {
      console.log('Registering user with data:', {
        name,
        phone: phone as string,
        password: '***',
        role: 'customer',
        otp: otp as string,
        dob,
      });

      const registerResult = await dispatch(registerUser({
        name,
        phone: phone as string,
        password,
        role: 'customer', // Default role
        otp: otp as string, // From previous OTP step
        dob,
      }));
      
      if (registerUser.fulfilled.match(registerResult)) {
        console.log('Registration successful:', registerResult.payload);
        Alert.alert(
          t('registrationSuccessful'), 
          t('accountCreatedSuccessfully'), 
          [
            { text: t('continue'), onPress: () => router.replace('/(tabs)') }
          ]
        );
      } else if (registerUser.rejected.match(registerResult)) {
        console.log('Registration failed:', registerResult.payload);
        // Error is already handled by Redux and shown in UI
      }
    } catch (err) {
      console.error('Registration error:', err);
    }
  };

  const navigateToLogin = () => {
    dispatch(clearError());
    router.push('/auth/login');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Logo size="medium" showText={true} />
        </View>

        <View style={styles.formContainer}>
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeTitle}>{t('completeRegistration')}</Text>
            <Text style={styles.welcomeSubtitle}>
              {t('phoneNumber')}: {phone} ✓ {t('verified')}
            </Text>
            <Text style={styles.roleInfo}>
              {t('accountType')}
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('fullName')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('enterFullName')}
                placeholderTextColor={AppColors.text.light}
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('dateOfBirth')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('enterDateOfBirth')}
                placeholderTextColor={AppColors.text.light}
                value={formData.dob}
                onChangeText={(value) => handleInputChange('dob', value)}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('password')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('createStrongPassword')}
                placeholderTextColor={AppColors.text.light}
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('confirmPassword')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('confirmYourPassword')}
                placeholderTextColor={AppColors.text.light}
                value={formData.confirmPassword}
                onChangeText={(value) => handleInputChange('confirmPassword', value)}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity 
              style={[styles.registerButton, isLoading && styles.buttonDisabled]} 
              onPress={handleRegister}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={AppColors.text.white} size="small" />
              ) : (
                <Text style={styles.registerButtonText}>{t('createAccount')}</Text>
              )}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity style={styles.loginButton} onPress={navigateToLogin}>
              <Text style={styles.loginButtonText}>{t('alreadyHaveAccount')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 16,
    alignItems: 'center',
    backgroundColor: AppColors.surface,
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  welcomeSection: {
    marginBottom: 24,
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: AppColors.success,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '600',
  },
  roleInfo: {
    fontSize: 14,
    color: AppColors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  form: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.text.primary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: AppColors.background,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: AppColors.text.primary,
    shadowColor: AppColors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  errorContainer: {
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FEB2B2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  errorText: {
    color: AppColors.error,
    fontSize: 14,
    textAlign: 'center',
  },
  registerButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: AppColors.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
    color: AppColors.text.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: AppColors.border,
  },
  dividerText: {
    marginHorizontal: 16,
    color: AppColors.text.light,
    fontSize: 14,
  },
  loginButton: {
    borderWidth: 1.5,
    borderColor: AppColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  loginButtonText: {
    color: AppColors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});