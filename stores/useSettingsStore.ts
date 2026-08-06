import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsStore {
  darkMode: boolean;
  notifications: boolean;
  compactView: boolean;
  toggleDarkMode: () => void;
  toggleNotifications: () => void;
  toggleCompactView: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      darkMode: false,
      notifications: true,
      compactView: false,
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      toggleNotifications: () => set((state) => ({ notifications: !state.notifications })),
      toggleCompactView: () => set((state) => ({ compactView: !state.compactView })),
    }),
    {
      name: 'quicknotes-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
