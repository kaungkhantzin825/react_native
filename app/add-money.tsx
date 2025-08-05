import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppDispatch, RootState } from '@/store';
import { fetchPaymentTypes, submitMoneyInput } from '@/store/slices/walletSlice';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

export default function AddMoneyScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, token } = useSelector((state: RootState) => state.auth);
  const { paymentTypes, isSubmitting, error } = useSelector((state: RootState) => state.wallet);
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();

  // Form state
  const [amount, setAmount] = useState('');
  const [selectedPaymentType, setSelectedPaymentType] = useState<any>(null);
  const [paymentImage, setPaymentImage] = useState<any>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // More robust authentication check
  const userIsLoggedIn = isAuthenticated && token && user;

  useEffect(() => {
    if (userIsLoggedIn) {
      dispatch(fetchPaymentTypes());
    }
  }, [dispatch, userIsLoggedIn]);

  const pickPaymentImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t('permissionRequired'), t('cameraPermissionMessage'));
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const fileUri = asset.uri;
        const filename = fileUri.split('/').pop() || 'payment.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        const file = {
          uri: fileUri,
          name: filename,
          type: type,
        } as any;

        setPaymentImage(file);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert(t('error'), t('galleryError'));
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!amount.trim()) {
      Alert.alert(t('error'), t('pleaseEnterAmount'));
      return;
    }

    const numAmount = parseInt(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert(t('error'), t('pleaseEnterValidAmount'));
      return;
    }

    // Minimum amount validation
    if (numAmount < 1000) {
      Alert.alert(t('error'), 'Minimum amount is 1,000 MMK');
      return;
    }

    if (!selectedPaymentType) {
      Alert.alert(t('error'), t('pleaseSelectPaymentMethod'));
      return;
    }

    if (!paymentImage) {
      Alert.alert(t('error'), t('pleaseUploadPaymentProof'));
      return;
    }

    if (!userIsLoggedIn) {
      Alert.alert(t('loginRequired'), t('pleaseLoginToAddMoney'));
      return;
    }

    try {
      const result = await dispatch(submitMoneyInput({
        money: amount,
        type_id: selectedPaymentType.id.toString(),
        image: paymentImage,
      }));

      if (submitMoneyInput.fulfilled.match(result)) {
        // Reset form
        setAmount('');
        setSelectedPaymentType(null);
        setPaymentImage(null);
        
        Alert.alert(
          t('success'),
          t('moneyInputSubmittedSuccessfully'),
          [
            {
              text: t('ok'),
              onPress: () => router.back(),
            },
          ]
        );
      } else {
        console.log('Money input failed:', result.payload);
      }
    } catch (err) {
      console.error('Money input error:', err);
    }
  };

  const renderPaymentTypeModal = () => (
    <Modal
      visible={showPaymentModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowPaymentModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('selectPaymentMethod')}</Text>
            <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
              <Text style={styles.modalCloseButton}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalList}>
            {paymentTypes.map((paymentType) => (
              <TouchableOpacity
                key={paymentType.id}
                style={styles.modalItem}
                onPress={() => {
                  setSelectedPaymentType(paymentType);
                  setShowPaymentModal(false);
                }}
              >
                <Image source={{ uri: paymentType.photo }} style={styles.paymentTypeImage} />
                <View style={styles.paymentTypeInfo}>
                  <Text style={styles.paymentTypeName}>{paymentType.name}</Text>
                  <Text style={styles.paymentTypeNumber}>{paymentType.number}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  if (!userIsLoggedIn) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('addMoney')}</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loginPrompt}>
          <Text style={styles.loginPromptText}>{t('pleaseLoginToAddMoney')}</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('addMoney')}</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>{t('addMoneyToWallet')}</Text>
          <Text style={styles.formSubtitle}>{t('topUpYourWalletBalance')}</Text>

          {/* Amount Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('amount')} (MMK)</Text>
            <TextInput
              style={styles.amountInput}
              placeholder={t('enterAmount')}
              placeholderTextColor={AppColors.text.light}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
          </View>

          {/* Payment Method Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('paymentMethod')}</Text>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setShowPaymentModal(true)}
            >
              {selectedPaymentType ? (
                <View style={styles.selectedPaymentType}>
                  <Image source={{ uri: selectedPaymentType.photo }} style={styles.selectedPaymentImage} />
                  <View>
                    <Text style={styles.selectedPaymentName}>{selectedPaymentType.name}</Text>
                    <Text style={styles.selectedPaymentNumber}>{selectedPaymentType.number}</Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.dropdownPlaceholder}>{t('selectPaymentMethod')}</Text>
              )}
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
          </View>

          {/* Payment Instructions */}
          {selectedPaymentType && (
            <View style={styles.instructionsCard}>
              <Text style={styles.instructionsTitle}>{t('paymentInstructions')}</Text>
              <Text style={styles.instructionsText}>
                {t('transferAmountTo')} {selectedPaymentType.name}: {selectedPaymentType.number}
              </Text>
              <Text style={styles.instructionsText}>
                {t('uploadPaymentScreenshot')}
              </Text>
            </View>
          )}

          {/* Payment Proof Upload */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('paymentProof')}</Text>
            <TouchableOpacity style={styles.imageUploadButton} onPress={pickPaymentImage}>
              {paymentImage ? (
                <View style={styles.uploadedImageContainer}>
                  <Image source={{ uri: paymentImage.uri }} style={styles.uploadedImage} />
                  <Text style={styles.uploadedImageText}>{t('paymentProofUploaded')}</Text>
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Text style={styles.uploadIcon}>📷</Text>
                  <Text style={styles.uploadText}>{t('uploadPaymentScreenshot')}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity 
            style={[styles.submitButton, isSubmitting && styles.buttonDisabled]} 
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={AppColors.text.white} size="small" />
            ) : (
              <Text style={styles.submitButtonText}>{t('submitRequest')}</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer spacing */}
        <View style={{ height: 100 + insets.bottom }} />
      </ScrollView>

      {/* Payment Type Modal */}
      {renderPaymentTypeModal()}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    flexGrow: 1,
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
  loginPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loginPromptText: {
    color: AppColors.text.secondary,
    fontSize: 16,
    textAlign: 'center',
  },
  formContainer: {
    padding: 24,
  },
  formTitle: {
    color: AppColors.text.primary,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  formSubtitle: {
    color: AppColors.text.secondary,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.text.primary,
    marginBottom: 12,
  },
  amountInput: {
    backgroundColor: AppColors.background,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    color: AppColors.text.primary,
    textAlign: 'center',
    fontWeight: 'bold',
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  dropdownButton: {
    backgroundColor: AppColors.background,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  dropdownPlaceholder: {
    color: AppColors.text.light,
    fontSize: 16,
  },
  dropdownArrow: {
    color: AppColors.text.secondary,
    fontSize: 12,
  },
  selectedPaymentType: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedPaymentImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  selectedPaymentName: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  selectedPaymentNumber: {
    color: AppColors.text.secondary,
    fontSize: 12,
  },
  instructionsCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  instructionsTitle: {
    color: '#1976D2',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  instructionsText: {
    color: '#1976D2',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  imageUploadButton: {
    backgroundColor: AppColors.background,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  uploadPlaceholder: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  uploadIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  uploadText: {
    color: AppColors.text.secondary,
    fontSize: 16,
  },
  uploadedImageContainer: {
    alignItems: 'center',
  },
  uploadedImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginBottom: 8,
  },
  uploadedImageText: {
    color: AppColors.primary,
    fontSize: 14,
    fontWeight: '600',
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
  submitButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: AppColors.text.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: AppColors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  modalTitle: {
    color: AppColors.text.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalCloseButton: {
    color: AppColors.text.secondary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalList: {
    padding: 20,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  paymentTypeImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 16,
  },
  paymentTypeInfo: {
    flex: 1,
  },
  paymentTypeName: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  paymentTypeNumber: {
    color: AppColors.text.secondary,
    fontSize: 12,
    marginTop: 2,
  },
});