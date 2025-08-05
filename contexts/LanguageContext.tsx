import { TRANSLATIONS } from '@/constants/Languages';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

type LanguageCode = 'en' | 'my';

interface LanguageContextType {
  currentLanguage: LanguageCode;
  translations: typeof TRANSLATIONS.en;
  changeLanguage: (language: LanguageCode) => void;
  t: (key: keyof typeof TRANSLATIONS.en) => string;
}

// Create context with default values
const defaultContextValue: LanguageContextType = {
  currentLanguage: 'en',
  translations: TRANSLATIONS.en,
  changeLanguage: () => {},
  t: (key: keyof typeof TRANSLATIONS.en) => TRANSLATIONS.en[key] || key,
};

const LanguageContext = createContext<LanguageContextType>(defaultContextValue);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    console.warn('useLanguage must be used within a LanguageProvider');
    return defaultContextValue;
  }
  return context;
};

interface LanguageProviderProps {
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>('en');
  const [translations, setTranslations] = useState(TRANSLATIONS.en);
  const [isInitialized, setIsInitialized] = useState(false);

  console.log('LanguageProvider initialized with language:', currentLanguage);

  useEffect(() => {
    loadSavedLanguage();
  }, []);

  const loadSavedLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('selectedLanguage');
      if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'my')) {
        setCurrentLanguage(savedLanguage);
        setTranslations(TRANSLATIONS[savedLanguage]);
      }
    } catch (error) {
      console.error('Error loading saved language:', error);
    } finally {
      setIsInitialized(true);
    }
  };

  const changeLanguage = async (language: LanguageCode) => {
    try {
      setCurrentLanguage(language);
      setTranslations(TRANSLATIONS[language]);
      await AsyncStorage.setItem('selectedLanguage', language);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  const t = (key: keyof typeof TRANSLATIONS.en): string => {
    return translations[key] || TRANSLATIONS.en[key] || key;
  };

  const value: LanguageContextType = {
    currentLanguage,
    translations,
    changeLanguage,
    t,
  };

  // Don't render children until context is initialized
  if (!isInitialized) {
    return null;
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};