import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// On phones: the encrypted Keychain (iPhone) / Keystore (Android).
// In a web browser (only for testing) SecureStore doesn't exist, so we use localStorage.
const isWeb = Platform.OS === 'web';

export const secureStorage = {
  get: (key: string) => (isWeb ? Promise.resolve(localStorage.getItem(key)) : SecureStore.getItemAsync(key)),
  set: (key: string, value: string) =>
    isWeb ? Promise.resolve(localStorage.setItem(key, value)) : SecureStore.setItemAsync(key, value),
  remove: (key: string) =>
    isWeb ? Promise.resolve(localStorage.removeItem(key)) : SecureStore.deleteItemAsync(key),
};
