import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppDispatch, RootState } from '@/store';
import { updateProfile } from '@/store/slices/authSlice';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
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

export default function ProfileEditScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isLoading, error } = useSelector((state: RootState) => state.auth);
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();

  // Form state
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    dob: user?.dob || '',
    address: user?.address || '',
    hour: user?.hour || '',
    minute: user?.minute || '',
    password: '',
    confirmPassword: '',
  });

  // Image state
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<any>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        t('permissionRequired'),
        t('cameraPermissionMessage'),
        [{ text: t('ok') }]
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    Alert.alert(
      t('selectImage'),
      t('chooseImageSource'),
      [
        { text: t('cancel'), style: 'cancel' },
        { text: t('camera'), onPress: openCamera },
        { text: t('gallery'), onPress: openGallery },
      ]
    );
  };

  const openCamera = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setSelectedImage(asset.uri);
        
        // Create file object for upload
        const fileUri = asset.uri;
        const filename = fileUri.split('/').pop() || 'profile.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        const file = {
          uri: fileUri,
          name: filename,
          type: type,
        } as any;

        setImageFile(file);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert(t('error'), t('cameraError'));
    }
  };

  const openGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setSelectedImage(asset.uri);
        
        // Create file object for upload
        const fileUri = asset.uri;
        const filename = fileUri.split('/').pop() || 'profile.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        const file = {
          uri: fileUri,
          name: filename,
          type: type,
        } as any;

        setImageFile(file);
      }
    } catch (error) {
      console.error('Gallery error:', error);
      Alert.alert(t('error'), t('galleryError'));
    }
  };

  const handleSave = async () => {
    // Validation
    if (!formData.name.trim()) {
      Alert.alert(t('error'), t('pleaseEnterName'));
      return;
    }

    if (!formData.email.trim()) {
      Alert.alert(t('error'), t('pleaseEnterEmail'));
      return;
    }

    if (!formData.phone.trim()) {
      Alert.alert(t('error'), t('pleaseEnterPhone'));
      return;
    }

    if (formData.password && formData.password !== formData.confirmPassword) {
      Alert.alert(t('error'), t('passwordsDoNotMatch'));
      return;
    }

    if (formData.password && formData.password.length < 8) {
      Alert.alert(t('error'), t('passwordTooShort'));
      return;
    }

    try {
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        dob: formData.dob,
        address: formData.address,
        hour: formData.hour,
        minute: formData.minute,
      };

      // Only include password if it's provided
      if (formData.password) {
        updateData.password = formData.password;
      }

      // Include profile image if selected
      if (imageFile) {
        updateData.profile = imageFile;
      }

      console.log('Sending profile update data:', updateData);
      const result = await dispatch(updateProfile(updateData));
      
      if (updateProfile.fulfilled.match(result)) {
        Alert.alert(
          t('success'),
          t('profileUpdatedSuccessfully'),
          [
            {
              text: t('ok'),
              onPress: () => router.back(),
            },
          ]
        );
      } else {
        console.log('Profile update failed:', result.payload);
      }
    } catch (err) {
      console.error('Profile update error:', err);
    }
  };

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
          <Text style={styles.headerTitle}>{t('editProfile')}</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Profile Image Section */}
        <View style={styles.profileImageSection}>
          <TouchableOpacity 
            style={styles.profileImageContainer}
            onPress={pickImage}
          >
            {selectedImage ? (
              <Image source={{ uri: selectedImage }} style={styles.profileImage} />
            ) : user?.profile ? (
              <Image source={{ uri: user.profile }} style={styles.profileImage} />
            ) : (
              <View style={styles.profilePlaceholder}>
                <Text style={styles.profileInitial}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
            )}
            <View style={styles.editImageButton}>
              <Text style={styles.editImageText}>📷</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={pickImage}>
            <Text style={styles.changePhotoText}>{t('changePhoto')}</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('fullName')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterFullName')}
              placeholderTextColor={AppColors.text.light}
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('email')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterEmail')}
              placeholderTextColor={AppColors.text.light}
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('phoneNumber')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterPhoneNumber')}
              placeholderTextColor={AppColors.text.light}
              value={formData.phone}
              onChangeText={(value) => handleInputChange('phone', value)}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('dateOfBirth')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterDateOfBirth')}
              placeholderTextColor={AppColors.text.light}
              value={formData.dob}
              onChangeText={(value) => handleInputChange('dob', value)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('address')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterAddress')}
              placeholderTextColor={AppColors.text.light}
              value={formData.address}
              onChangeText={(value) => handleInputChange('address', value)}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.timeRow}>
            <View style={styles.timeInput}>
              <Text style={styles.inputLabel}>{t('birthHour')}</Text>
              <TextInput
                style={styles.input}
                placeholder="10"
                placeholderTextColor={AppColors.text.light}
                value={formData.hour}
                onChangeText={(value) => handleInputChange('hour', value)}
                keyboardType="numeric"
                maxLength={2}
              />
            </View>
            <View style={styles.timeInput}>
              <Text style={styles.inputLabel}>{t('birthMinute')}</Text>
              <TextInput
                style={styles.input}
                placeholder="30"
                placeholderTextColor={AppColors.text.light}
                value={formData.minute}
                onChangeText={(value) => handleInputChange('minute', value)}
                keyboardType="numeric"
                maxLength={2}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('newPassword')} ({t('optional')})</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterNewPassword')}
              placeholderTextColor={AppColors.text.light}
              value={formData.password}
              onChangeText={(value) => handleInputChange('password', value)}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('confirmNewPassword')}</Text>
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
            style={[styles.saveButton, isLoading && styles.buttonDisabled]} 
            onPress={handleSave}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={AppColors.text.white} size="small" />
            ) : (
              <Text style={styles.saveButtonText}>{t('saveChanges')}</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer spacing */}
        <View style={{ height: 100 + insets.bottom }} />
      </ScrollView>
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
  profileImageSection: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: AppColors.surface,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: AppColors.primary,
  },
  profilePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: AppColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: AppColors.primary,
  },
  profileInitial: {
    fontSize: 48,
    fontWeight: 'bold',
    color: AppColors.text.white,
  },
  editImageButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: AppColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: AppColors.surface,
  },
  editImageText: {
    fontSize: 16,
  },
  changePhotoText: {
    color: AppColors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  formContainer: {
    padding: 24,
  },
  inputGroup: {
    marginBottom: 20,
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
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  timeInput: {
    width: '48%',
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
  saveButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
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
  saveButtonText: {
    color: AppColors.text.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});