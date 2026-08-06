import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersistedClient, Persister } from '@tanstack/react-query-persist-client';

const QUERY_CACHE_KEY = 'QUICKNOTES_QUERY_CACHE';

export const asyncStoragePersister: Persister = {
  persistClient: async (client: PersistedClient) => {
    await AsyncStorage.setItem(QUERY_CACHE_KEY, JSON.stringify(client));
  },
  restoreClient: async () => {
    const cached = await AsyncStorage.getItem(QUERY_CACHE_KEY);
    if (!cached) {
      return undefined;
    }
    return JSON.parse(cached) as PersistedClient;
  },
  removeClient: async () => {
    await AsyncStorage.removeItem(QUERY_CACHE_KEY);
  },
};
