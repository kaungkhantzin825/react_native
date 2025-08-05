import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppDispatch, RootState } from '@/store';
import { fetchAstrologers } from '@/store/slices/astrologersSlice';
import { fetchCategories } from '@/store/slices/categoriesSlice';
import { addNewQuestion } from '@/store/slices/historySlice';
import { fetchWalletBalance } from '@/store/slices/walletSlice';
import { cutMoney } from '@/utils/api';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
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

export default function AskAstrologyScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, token } = useSelector((state: RootState) => state.auth);
  const { categories } = useSelector((state: RootState) => state.categories);
  const { astrologers } = useSelector((state: RootState) => state.astrologers);
  const { wallet } = useSelector((state: RootState) => state.wallet);
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  // Form state
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [selectedAstrologer, setSelectedAstrologer] = useState<any>(null);
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Modal states
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showAstrologerModal, setShowAstrologerModal] = useState(false);

  useEffect(() => {
    // Fetch data if not already loaded
    if (!categories || categories.length === 0) {
      dispatch(fetchCategories());
    }
    if (!astrologers || astrologers.length === 0) {
      dispatch(fetchAstrologers());
    }
    // Fetch wallet balance
    if (isAuthenticated && token) {
      dispatch(fetchWalletBalance());
    }

    // Pre-select category if passed from navigation
    if (params.categoryId && categories && categories.length > 0) {
      const category = categories.find(cat => cat.id.toString() === params.categoryId);
      if (category) {
        setSelectedCategory(category);
      }
    }

    // Pre-select astrologer if passed from navigation
    if (params.astrologerId && astrologers && astrologers.length > 0) {
      const astrologer = astrologers.find(ast => ast.id.toString() === params.astrologerId);
      if (astrologer) {
        setSelectedAstrologer(astrologer);
      }
    }
  }, [params, categories, astrologers, dispatch]);

  const pickImages = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t('permissionRequired'), t('cameraPermissionMessage'));
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets) {
        const newPhotos = result.assets.map(asset => ({
          uri: asset.uri,
          name: asset.uri.split('/').pop() || 'photo.jpg',
          type: 'image/jpeg',
        }));
        setPhotos(prev => [...prev, ...newPhotos]);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert(t('error'), t('galleryError'));
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    // Validation
    if (!selectedCategory) {
      Alert.alert(t('error'), t('pleaseSelectCategory'));
      return;
    }

    if (!selectedAstrologer) {
      Alert.alert(t('error'), t('pleaseSelectAstrologer'));
      return;
    }

    if (!description.trim()) {
      Alert.alert(t('error'), t('pleaseEnterDescription'));
      return;
    }

    if (!isAuthenticated || !user) {
      Alert.alert(t('loginRequired'), t('pleaseLoginToAsk'));
      return;
    }

    // Check if user has sufficient balance
    const categoryPrice = parseFloat(selectedCategory.price);
    const userBalance = wallet?.balance ? parseFloat(wallet.balance) : 0;

    if (userBalance < categoryPrice) {
      Alert.alert(
        t('insufficientBalance'),
        `${t('categoryPrice')}: ${categoryPrice} MMK\n${t('yourBalance')}: ${userBalance} MMK\n${t('pleaseAddMoney')}`,
        [
          { text: t('cancel'), style: 'cancel' },
          { 
            text: t('addMoney'), 
            onPress: () => router.push('/add-money')
          }
        ]
      );
      return;
    }

    setIsLoading(true);

    try {
      // First, cut money from user's wallet
      await cutMoney(
        selectedCategory.id,
        `Payment for ${selectedCategory.name} consultation`,
        token!
      );

      // Refresh wallet balance after payment
      dispatch(fetchWalletBalance());

      const formData = new FormData();
      formData.append('astrologers_id', selectedAstrologer.id.toString());
      formData.append('user_id', user.id.toString());
      formData.append('categories_id', selectedCategory.id.toString());
      formData.append('description', description);
      formData.append('status', 'pending');

      // Add photos if any
      photos.forEach((photo, index) => {
        formData.append('photos', photo as any);
      });

      // Make API request
      const response = await fetch('https://baydin.pnpmyanmar.com/api/toasks', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: formData,
      });

      console.log('Ask astrology response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Ask astrology error:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText || 'Failed to submit question'}`);
      }

      const data = await response.json();
      console.log('Ask astrology success:', data);

      // Add the new question to history immediately (optimistic update)
      if (data.data) {
        dispatch(addNewQuestion(data.data));
      } else {
        // If API doesn't return the created question, create a mock one
        const newQuestion = {
          id: Date.now(), // Temporary ID
          astrologers_id: selectedAstrologer.id,
          user_id: user.id,
          categories_id: selectedCategory.id,
          description: description,
          photos: photos.length > 0 ? 'temp_photo.jpg' : null,
          voice: null,
          video: null,
          status: 'pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          user: user,
          astrologer: null,
          category: selectedCategory,
        };
        dispatch(addNewQuestion(newQuestion));
      }

      Alert.alert(
        t('success'),
        t('questionSubmittedSuccessfully'),
        [
          {
            text: t('ok'),
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.error('Submit question error:', error);
      Alert.alert(t('error'), t('failedToSubmitQuestion'));
    } finally {
      setIsLoading(false);
    }
  };

  const renderCategoryModal = () => (
    <Modal
      visible={showCategoryModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowCategoryModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('selectCategory')}</Text>
            <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
              <Text style={styles.modalCloseButton}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalList}>
            {(categories || []).map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.modalItem}
                onPress={() => {
                  setSelectedCategory(category);
                  setShowCategoryModal(false);
                }}
              >
                <Image source={{ uri: category.image }} style={styles.modalItemImage} />
                <View style={styles.modalItemInfo}>
                  <Text style={styles.modalItemText}>{category.name}</Text>
                  <Text style={styles.modalItemPrice}>{category.price} MMK</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderAstrologerModal = () => (
    <Modal
      visible={showAstrologerModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowAstrologerModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('selectAstrologer')}</Text>
            <TouchableOpacity onPress={() => setShowAstrologerModal(false)}>
              <Text style={styles.modalCloseButton}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalList}>
            {(astrologers || []).map((astrologer) => (
              <TouchableOpacity
                key={astrologer.id}
                style={styles.modalItem}
                onPress={() => {
                  setSelectedAstrologer(astrologer);
                  setShowAstrologerModal(false);
                }}
              >
                <Image 
                  source={{ 
                    uri: astrologer.profile_image 
                      ? `https://baydin.pnpmyanmar.com/storage/${astrologer.profile_image}`
                      : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
                  }} 
                  style={styles.modalItemImage} 
                />
                <View style={styles.modalItemInfo}>
                  <Text style={styles.modalItemText}>{astrologer.name}</Text>
                  <Text style={styles.modalItemSubtext}>
                    {astrologer.type === 'vipp' ? '⭐ VIP Astrologer' : 'Professional Astrologer'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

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
          <Text style={styles.headerTitle}>{t('askAstrology')}</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>{t('askYourQuestion')}</Text>
          <Text style={styles.formSubtitle}>{t('getPersonalizedAdvice')}</Text>

          {/* Category Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('selectCategory')}</Text>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setShowCategoryModal(true)}
            >
              {selectedCategory ? (
                <View style={styles.selectedItem}>
                  <Image source={{ uri: selectedCategory.image }} style={styles.selectedItemImage} />
                  <View>
                    <Text style={styles.selectedItemText}>{selectedCategory.name}</Text>
                    <Text style={styles.selectedItemPrice}>{selectedCategory.price} MMK</Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.dropdownPlaceholder}>{t('chooseCategory')}</Text>
              )}
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
          </View>

          {/* Astrologer Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('selectAstrologer')}</Text>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setShowAstrologerModal(true)}
            >
              {selectedAstrologer ? (
                <View style={styles.selectedItem}>
                  <Image 
                    source={{ 
                      uri: selectedAstrologer.profile_image 
                        ? `https://baydin.pnpmyanmar.com/storage/${selectedAstrologer.profile_image}`
                        : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
                    }} 
                    style={styles.selectedItemImage} 
                  />
                  <View>
                    <Text style={styles.selectedItemText}>{selectedAstrologer.name}</Text>
                    <Text style={styles.selectedItemSubtext}>
                      {selectedAstrologer.type === 'vipp' ? '⭐ VIP Astrologer' : 'Professional Astrologer'}
                    </Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.dropdownPlaceholder}>{t('chooseAstrologer')}</Text>
              )}
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('yourQuestion')}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('describeYourQuestion')}
              placeholderTextColor={AppColors.text.light}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          {/* Photos */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('attachPhotos')} ({t('optional')})</Text>
            <TouchableOpacity style={styles.photoButton} onPress={pickImages}>
              <Text style={styles.photoButtonIcon}>📷</Text>
              <Text style={styles.photoButtonText}>{t('addPhotos')}</Text>
            </TouchableOpacity>
            
            {photos.length > 0 && (
              <View style={styles.photosContainer}>
                {photos.map((photo, index) => (
                  <View key={index} style={styles.photoItem}>
                    <Image source={{ uri: photo.uri }} style={styles.photoPreview} />
                    <TouchableOpacity
                      style={styles.removePhotoButton}
                      onPress={() => removePhoto(index)}
                    >
                      <Text style={styles.removePhotoText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={[styles.submitButton, isLoading && styles.buttonDisabled]} 
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={AppColors.text.white} size="small" />
            ) : (
              <Text style={styles.submitButtonText}>{t('submitQuestion')}</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer spacing */}
        <View style={{ height: 100 + insets.bottom }} />
      </ScrollView>

      {/* Modals */}
      {renderCategoryModal()}
      {renderAstrologerModal()}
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
  selectedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedItemImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  selectedItemText: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  selectedItemSubtext: {
    color: AppColors.text.secondary,
    fontSize: 12,
  },
  selectedItemPrice: {
    color: AppColors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  textArea: {
    backgroundColor: AppColors.background,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: AppColors.text.primary,
    minHeight: 120,
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  photoButton: {
    backgroundColor: AppColors.background,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: AppColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  photoButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  photoButtonText: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  photosContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  photoItem: {
    position: 'relative',
    marginRight: 12,
    marginBottom: 12,
  },
  photoPreview: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removePhotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: AppColors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePhotoText: {
    color: AppColors.text.white,
    fontSize: 12,
    fontWeight: 'bold',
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
  modalItemImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 16,
  },
  modalItemInfo: {
    flex: 1,
  },
  modalItemText: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  modalItemSubtext: {
    color: AppColors.text.secondary,
    fontSize: 12,
    marginTop: 2,
  },
  modalItemPrice: {
    color: AppColors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
});