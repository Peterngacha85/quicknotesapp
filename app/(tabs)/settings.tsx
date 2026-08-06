import React from 'react';
import { View, Text, Switch, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettingsStore } from '../../stores/useSettingsStore';

export default function SettingsScreen() {
  const darkMode = useSettingsStore((state) => state.darkMode);
  const notifications = useSettingsStore((state) => state.notifications);
  const compactView = useSettingsStore((state) => state.compactView);
  const toggleDarkMode = useSettingsStore((state) => state.toggleDarkMode);
  const toggleNotifications = useSettingsStore((state) => state.toggleNotifications);
  const toggleCompactView = useSettingsStore((state) => state.toggleCompactView);

  const handleClearAllNotes = () => {
    Alert.alert(
      'Clear All Notes',
      'This will delete ALL notes permanently. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            Alert.alert('Cleared', 'All notes have been deleted.');
          },
        },
      ],
    );
  };

  const handleExportNotes = () => {
    Alert.alert('Export Notes', 'Coming in Phase 5');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionHeader}>Preferences</Text>

        <View style={styles.row}>
          <View>
            <Text style={styles.rowLabel}>Dark Mode</Text>
            <Text style={styles.rowSubtitle}>Switch to dark theme</Text>
          </View>
          <Switch
            value={darkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: '#d1d5db', true: '#c4b5fd' }}
            thumbColor={darkMode ? '#6030b0' : undefined}
          />
        </View>

        <View style={styles.row}>
          <View>
            <Text style={styles.rowLabel}>Notifications</Text>
            <Text style={styles.rowSubtitle}>Receive push reminders</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={toggleNotifications}
            trackColor={{ false: '#d1d5db', true: '#c4b5fd' }}
            thumbColor={notifications ? '#6030b0' : undefined}
          />
        </View>

        <View style={styles.row}>
          <View>
            <Text style={styles.rowLabel}>Compact View</Text>
            <Text style={styles.rowSubtitle}>Show smaller note cards</Text>
          </View>
          <Switch
            value={compactView}
            onValueChange={toggleCompactView}
            trackColor={{ false: '#d1d5db', true: '#c4b5fd' }}
            thumbColor={compactView ? '#6030b0' : undefined}
          />
        </View>

        <Text style={styles.sectionHeader}>Data</Text>

        <Pressable style={styles.actionRow} onPress={handleClearAllNotes}>
          <Ionicons name="trash-outline" size={20} color="#ef4444" />
          <Text style={styles.rowLabel}>Clear All Notes</Text>
        </Pressable>

        <Pressable style={styles.actionRow} onPress={handleExportNotes}>
          <Ionicons name="download-outline" size={20} color="#6030b0" />
          <Text style={styles.rowLabel}>Export Notes</Text>
        </Pressable>

        <Text style={styles.sectionHeader}>About</Text>

        <View style={styles.aboutRow}>
          <Text style={styles.rowLabel}>App Name</Text>
          <Text style={styles.rowValue}>QuickNotes</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={styles.rowLabel}>Version</Text>
          <Text style={styles.rowValue}>1.0.0</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={styles.rowLabel}>Phase</Text>
          <Text style={styles.rowValue}>Phase 4 Project</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={styles.rowLabel}>Developer</Text>
          <Text style={styles.rowValue}>Peter</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#6030b0',
  },
  header: {
    backgroundColor: '#6030b0',
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 8,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 20,
    marginHorizontal: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  rowSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  rowValue: {
    fontSize: 15,
    color: '#64748b',
  },
});
