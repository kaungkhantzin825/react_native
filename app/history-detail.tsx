import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { RootState } from '@/store';
import { Audio } from 'expo-av';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

export default function HistoryDetailScreen() {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { history } = useSelector((state: RootState) => state.history);
  
  const [historyItem, setHistoryItem] = useState<any>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (params.id && history.length > 0) {
      const item = history.find(h => h.id.toString() === params.id);
      setHistoryItem(item);
    }
  }, [params.id, history]);

  // Set audio mode and cleanup
  useEffect(() => {
    const setupAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          staysActiveInBackground: false,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
      } catch (error) {
        console.log('Audio setup error:', error);
      }
    };

    setupAudio();

    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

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
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const playVoice = async () => {
    if (!historyItem?.voice) return;

    try {
      setIsLoading(true);

      // Stop current sound if playing
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
        setIsPlaying(false);
      }

      // Construct the full voice URL
      const voiceUrl = `https://baydin.pnpmyanmar.com/storage/${historyItem.voice}`;
      console.log('Playing voice from:', voiceUrl);

      // Create and load the sound
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: voiceUrl },
        { shouldPlay: true, isLooping: false }
      );

      setSound(newSound);
      setIsPlaying(true);
      setIsLoading(false);

      // Set up playback status listener
      newSound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
          setSound(null);
        }
        if (status.error) {
          console.error('Playback error:', status.error);
          setIsPlaying(false);
          setIsLoading(false);
          Alert.alert('Error', 'Could not play voice message');
        }
      });

    } catch (error) {
      console.error('Error playing voice:', error);
      setIsLoading(false);
      setIsPlaying(false);
      Alert.alert('Error', 'Could not load voice message. Please check your internet connection.');
    }
  };

  const stopVoice = async () => {
    if (sound) {
      try {
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(null);
        setIsPlaying(false);
      } catch (error) {
        console.error('Error stopping voice:', error);
      }
    }
  };

  if (!historyItem) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('questionDetails')}</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>{t('questionNotFound')}</Text>
        </View>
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
        <Text style={styles.headerTitle}>{t('questionDetails')}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Question Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <View style={styles.categoryInfo}>
              {historyItem.category?.image ? (
                <Image source={{ uri: historyItem.category.image }} style={styles.categoryImage} />
              ) : (
                <View style={[styles.categoryImage, styles.placeholderImage]}>
                  <Text style={styles.placeholderText}>📝</Text>
                </View>
              )}
              <View style={styles.categoryDetails}>
                <Text style={styles.categoryName}>{historyItem.category?.name || 'General Question'}</Text>
                <Text style={styles.questionDate}>{formatDate(historyItem.created_at)}</Text>
              </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(historyItem.status) + '20' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(historyItem.status) }]}>
                {getStatusText(historyItem.status)}
              </Text>
            </View>
          </View>

          <View style={styles.questionIdContainer}>
            <Text style={styles.questionIdLabel}>{t('questionId')}</Text>
            <Text style={styles.questionId}>#{historyItem.id}</Text>
          </View>
        </View>

        {/* Question Content */}
        <View style={styles.contentCard}>
          <Text style={styles.sectionTitle}>{t('yourQuestion')}</Text>
          <Text style={styles.questionText}>{historyItem.description || 'No description available'}</Text>
        </View>

        {/* Attached Photos */}
        {historyItem.photos && (
          <View style={styles.contentCard}>
            <Text style={styles.sectionTitle}>{t('attachedPhotos')}</Text>
            <View style={styles.photoContainer}>
              <Image 
                source={{ uri: `https://baydin.pnpmyanmar.com/storage/${historyItem.photos}` }} 
                style={styles.attachedPhoto} 
              />
            </View>
          </View>
        )}

        {/* Voice Message */}
        {historyItem.voice && (
          <View style={styles.contentCard}>
            <Text style={styles.sectionTitle}>🎵 Voice Message</Text>
            <View style={styles.voicePlayerContainer}>
              <TouchableOpacity 
                style={[styles.voicePlayButton, isPlaying && styles.voicePlayButtonActive]}
                onPress={isPlaying ? stopVoice : playVoice}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Text style={styles.voiceButtonText}>⏳</Text>
                ) : isPlaying ? (
                  <Text style={styles.voiceButtonText}>⏸️</Text>
                ) : (
                  <Text style={styles.voiceButtonText}>▶️</Text>
                )}
              </TouchableOpacity>
              <View style={styles.voiceInfo}>
                <Text style={styles.voiceTitle}>
                  {isLoading ? 'Loading voice...' : isPlaying ? 'Playing voice message' : 'Tap to play voice message'}
                </Text>
                <Text style={styles.voiceSubtitle}>Voice consultation response</Text>
              </View>
            </View>
          </View>
        )}

        {/* Answer Section */}
        {(historyItem.status === 'answered' || historyItem.status === 'completed') ? (
          <View style={styles.contentCard}>
            <Text style={styles.sectionTitle}>{t('astrologerAnswer')}</Text>
            <View style={styles.answerContainer}>
              <Text style={styles.answerText}>
                {t('answerWillBeShownHere')}
              </Text>
            </View>
          </View>
        ) : historyItem.status === 'pending' ? (
          <View style={styles.contentCard}>
            <Text style={styles.sectionTitle}>{t('status')}</Text>
            <View style={styles.pendingContainer}>
              <Text style={styles.pendingIcon}>⏳</Text>
              <Text style={styles.pendingText}>{t('waitingForAnswer')}</Text>
              <Text style={styles.pendingSubtext}>{t('astrologerWillRespondSoon')}</Text>
            </View>
          </View>
        ) : null}

        {/* Actions */}
        {historyItem.status === 'pending' && (
          <View style={styles.actionsCard}>
            <TouchableOpacity style={styles.askAnotherButton} onPress={() => router.push('/ask-astrology')}>
              <Text style={styles.askAnotherButtonText}>{t('askAnotherQuestion')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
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
  content: {
    flex: 1,
    padding: 20,
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    color: AppColors.text.secondary,
    fontSize: 16,
  },
  infoCard: {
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
  contentCard: {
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
  actionsCard: {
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
    marginBottom: 16,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 16,
  },
  placeholderImage: {
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 20,
  },
  voicePlayerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  voicePlayButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: AppColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  voicePlayButtonActive: {
    backgroundColor: '#FF6B35',
  },
  voiceButtonText: {
    fontSize: 20,
    color: 'white',
  },
  voiceInfo: {
    flex: 1,
  },
  voiceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.text.primary,
    marginBottom: 4,
  },
  voiceSubtitle: {
    fontSize: 14,
    color: AppColors.text.secondary,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryName: {
    color: AppColors.text.primary,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  questionDate: {
    color: AppColors.text.secondary,
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  questionIdContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionIdLabel: {
    color: AppColors.text.secondary,
    fontSize: 14,
  },
  questionId: {
    color: AppColors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    color: AppColors.text.primary,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  questionText: {
    color: AppColors.text.primary,
    fontSize: 16,
    lineHeight: 24,
  },
  photoContainer: {
    alignItems: 'center',
  },
  attachedPhoto: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  answerContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  answerText: {
    color: AppColors.text.primary,
    fontSize: 16,
    lineHeight: 24,
  },
  pendingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  pendingIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  pendingText: {
    color: AppColors.text.primary,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  pendingSubtext: {
    color: AppColors.text.secondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },

  askAnotherButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  askAnotherButtonText: {
    color: AppColors.text.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});