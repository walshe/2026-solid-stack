// Clerk Expo needs a persistent token cache to avoid re-prompting sign-in on
// every app launch — SecureStore is the platform-recommended storage for this.
import * as SecureStore from "expo-secure-store";

export const tokenCache = {
  getToken: (key: string) => SecureStore.getItemAsync(key),
  saveToken: (key: string, value: string) => SecureStore.setItemAsync(key, value),
};
