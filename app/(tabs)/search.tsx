import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { notesApi, Note } from '../../services/api';

const CATEGORY_COLORS: Record<Note['category'], string> = {
  work: '#6030b0',
  personal: '#8b5cf6',
  ideas: '#f59e0b',
  general: '#6b7280',
};

function SearchResultCard({ note }: { note: Note }) {
  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push({ pathname: '/(notes)/[id]', params: { id: note._id } })}
    >
      <Text style={styles.cardTitle} numberOfLines={1}>
        {note.title}
      </Text>
      <Text style={styles.cardContent} numberOfLines={2}>
        {note.content}
      </Text>
      <View style={[styles.badge, { backgroundColor: CATEGORY_COLORS[note.category] }]}>
        <Text style={styles.badgeText}>{note.category}</Text>
      </View>
    </Pressable>
  );
}

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      setSearchQuery('');
    }, []),
  );

  const { data, isLoading } = useQuery({
    queryKey: ['notes', 'search', searchQuery],
    queryFn: () => notesApi.getAll(undefined, searchQuery),
    enabled: searchQuery.length > 0,
  });

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }} edges={['top']}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#94a3b8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notes..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#94a3b8" />
            </Pressable>
          )}
        </View>

        {searchQuery.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="search-outline" size={64} color="#94a3b8" />
            <Text style={styles.emptyTitle}>Search your notes</Text>
            <Text style={styles.emptySubtitle}>Type above to find notes by title or content</Text>
          </View>
        ) : isLoading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#6030b0" />
          </View>
        ) : !data || data.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.emptySubtitle}>No results for "{searchQuery}"</Text>
          </View>
        ) : (
          <FlatList
            data={data}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => <SearchResultCard note={item} />}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
          />
        )}
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    margin: 16,
    paddingHorizontal: 14,
    borderRadius: 12,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 10,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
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
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 4,
  },
  cardContent: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 10,
  },
  badge: {
    alignSelf: 'flex-start',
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
});
