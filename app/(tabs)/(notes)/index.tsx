import React from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { notesApi, Note } from '../../../services/api';
import { useSettingsStore } from '../../../stores/useSettingsStore';

const CATEGORY_COLORS: Record<Note['category'], string> = {
  work: '#6030b0',
  personal: '#8b5cf6',
  ideas: '#f59e0b',
  general: '#6b7280',
};

function NoteCard({ note, compactView }: { note: Note; compactView: boolean }) {
  return (
    <Pressable
      style={[styles.card, compactView && styles.cardCompact]}
      onPress={() => router.push({ pathname: '/[id]', params: { id: note._id } })}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, compactView && styles.cardTitleCompact]} numberOfLines={1}>
          {note.title}
        </Text>
        {note.isPinned && <Ionicons name="pin" size={16} color="#f59e0b" />}
      </View>
      {!compactView && (
        <Text style={styles.cardContent} numberOfLines={2}>
          {note.content}
        </Text>
      )}
      <View style={styles.cardFooter}>
        <View style={[styles.badge, { backgroundColor: CATEGORY_COLORS[note.category] }]}>
          <Text style={styles.badgeText}>{note.category}</Text>
        </View>
        <Text style={styles.cardDate}>{new Date(note.createdAt).toLocaleDateString()}</Text>
      </View>
    </Pressable>
  );
}

export default function NotesScreen() {
  const compactView = useSettingsStore((state) => state.compactView);

  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['notes'],
    queryFn: () => notesApi.getAll(),
  });

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6030b0" />
      </View>
    );
  }

  if (isError && !data) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Something went wrong loading your notes.</Text>
        <Pressable
          style={styles.retryButton}
          onPress={() => {
            refetch().catch(() => Alert.alert('Error', 'Unable to refresh notes.'));
          }}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (!data || data.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.centered}>
          <Ionicons name="document-text-outline" size={64} color="#94a3b8" />
          <Text style={styles.emptyTitle}>No notes yet</Text>
          <Text style={styles.emptySubtitle}>Tap + to create your first note</Text>
        </View>
        <Fab />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <NoteCard note={item} compactView={compactView} />}
        contentContainerStyle={styles.listContent}
        onRefresh={refetch}
        refreshing={isFetching}
      />
      <Fab />
    </View>
  );
}

function Fab() {
  return (
    <Pressable style={styles.fab} onPress={() => router.push('/create')}>
      <Ionicons name="add" size={28} color="#fff" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 24,
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardCompact: {
    padding: 12,
    marginBottom: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#0f172a',
    flex: 1,
    marginRight: 8,
  },
  cardTitleCompact: {
    fontSize: 15,
  },
  cardContent: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
    textTransform: 'capitalize',
  },
  cardDate: {
    fontSize: 12,
    color: '#94a3b8',
  },
  errorText: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#6030b0',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6030b0',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
