import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import hi from './hi.json';

// Start in Hindi if the phone is set to Hindi, otherwise English.
const phoneLanguage = getLocales()[0]?.languageCode === 'hi' ? 'hi' : 'en';

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi } },
  lng: phoneLanguage,
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already protects against unsafe text
});

export default i18n;
