import { Logo } from '@/components/Logo';
import { AppColors } from '@/constants/AppColors';
import { AppDispatch, RootState } from '@/store';
import { sendOTP, verifyOTP } from '@/store/slices/authSlice';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function OTPVerificationScreen() {
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  
  const params = useLocalSearchParams();
  const { phone, name, password, dob, isRegistration } = params;
  
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);
  const { t } = useLanguage();

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert(t('error'), t('pleaseEnterValidOTP'));
      return;
    }

    // For testing, accept the test OTP 277954
    if (otp === '277954') {
      if (isRegistration === 'true') {
        // Navigate to registration form
        router.push({
          pathname: '/auth/register-form',
          params: { 
            phone: phone as string,
            otp
          }
        });
      } else {
        router.replace('/(tabs)');
      }
      return;
    }

    try {
      const verifyResult = await dispatch(verifyOTP({ 
        phone: phone as string, 
        otp 
      }));
      
      if (verifyOTP.fulfilled.match(verifyResult)) {
        if (isRegistration === 'true') {
          // Navigate to registration form
          router.push({
            pathname: '/auth/register-form',
            params: { 
              phone: phone as string,
              otp
            }
          });
        } else {
          router.replace('/(tabs)');
        }
      }
    } catch (err) {
      console.error('OTP verification error:', err);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend) return;
    
    try {
      const result = await dispatch(sendOTP(phone as string));
      if (sendOTP.fulfilled.match(result)) {
        setCountdown(60);
        setCanResend(false);
        Alert.alert(t('success'), t('otpSentSuccessfully'));
      }
    } catch (err) {
      console.error('Resend OTP error:', err);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Logo size="medium" showText={false} />
      </View>

      <View style={styles.content}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>{t('verifyPhone')}</Text>
          <Text style={styles.subtitle}>
            {t('enterSixDigitCode')}
          </Text>
          <Text style={styles.phoneNumber}>{phone}</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.otpContainer}>
            <Text style={styles.inputLabel}>{t('enterVerificationCode')}</Text>
            <TextInput
              style={styles.otpInput}
              placeholder="277954"
              placeholderTextColor={AppColors.text.light}
              value={otp}
              onChangeText={setOtp}
              keyboardType="numeric"
              maxLength={6}
              textAlign="center"
            />
            <Text style={styles.testOtpHint}>{t('testOtp')}</Text>
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity 
            style={[styles.verifyButton, isLoading && styles.buttonDisabled]} 
            onPress={handleVerifyOTP}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={AppColors.text.white} size="small" />
            ) : (
              <Text style={styles.verifyButtonText}>{t('verifyCode')}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.resendSection}>
            {canResend ? (
              <TouchableOpacity onPress={handleResendOTP} style={styles.resendButton}>
                <Text style={styles.resendText}>{t('resendCode')}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.countdownText}>
                {t('resendCodeIn')} {countdown}s
              </Text>
            )}
          </View>

          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 20,
    alignItems: 'center',
    backgroundColor: AppColors.surface,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: AppColors.text.secondary,
    textAlign: 'center',
    marginBottom: 8,
  },
  phoneNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.primary,
  },
  form: {
    flex: 1,
  },
  otpContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.text.primary,
    marginBottom: 12,
    textAlign: 'center',
  },
  otpInput: {
    backgroundColor: AppColors.background,
    borderWidth: 2,
    borderColor: AppColors.primary,
    borderRadius: 16,
    padding: 20,
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 8,
    color: AppColors.text.primary,
    shadowColor: AppColors.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  errorContainer: {
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FEB2B2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
  },
  errorText: {
    color: AppColors.error,
    fontSize: 14,
    textAlign: 'center',
  },
  verifyButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 32,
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
  verifyButtonText: {
    color: AppColors.text.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  resendButton: {
    padding: 8,
  },
  resendText: {
    color: AppColors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  countdownText: {
    color: AppColors.text.secondary,
    fontSize: 16,
  },
  backButton: {
    alignItems: 'center',
    padding: 12,
  },
  backButtonText: {
    color: AppColors.text.secondary,
    fontSize: 16,
    fontWeight: '500',
  },
  testOtpHint: {
    color: AppColors.success,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
});