import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { notesApi, Note, UpdateNoteInput } from '../../../services/api';
import { isOnline } from '../../../utils/network';

const CATEGORY_COLORS: Record<Note['category'], string> = {
  work: '#6030b0',
  personal: '#8b5cf6',
  ideas: '#f59e0b',
  general: '#6b7280',
};

const CATEGORIES: Note['category'][] = ['general', 'work', 'personal', 'ideas'];

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<string>('general');

  const {
    data: note,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['notes', id],
    queryFn: () => notesApi.getById(id),
  });

  useEffect(() => {
    if (note) {
      setEditTitle(note.title);
      setEditContent(note.content);
      setEditCategory(note.category);
    }
  }, [note]);

  const updateMutation = useMutation({
    mutationFn: (updatedFields: UpdateNoteInput) => notesApi.update(id, updatedFields),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['notes', id] });
      setIsEditing(false);
      Alert.alert('Updated', 'Note updated successfully');
    },
    onError: (error: Error) => {
      Alert.alert('Save Failed', 'Could not save your changes. Please check your connection and try again.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => notesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      router.back();
      Alert.alert('Deleted', 'Note deleted');
    },
    onError: (error: Error) => {
      Alert.alert('Delete Failed', 'Could not delete your note. Please check your connection and try again.');
    },
  });

  const togglePinMutation = useMutation({
    mutationFn: () => notesApi.togglePin(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['notes', id] });
    },
    onError: (error: Error) => {
      Alert.alert('Error', error.message);
    },
  });

  const handleSave = async () => {
    if (!editTitle.trim()) {
      Alert.alert('Missing Title', 'Please enter a title for your note');
      return;
    }

    const online = await isOnline();
    if (!online) {
      Alert.alert(
        'You are offline',
        'Changes cannot be saved right now. Please connect to the internet and try again.',
      );
      return;
    }

    updateMutation.mutate({ title: editTitle, content: editContent, category: editCategory });
  };

  const handleCancel = () => {
    if (note) {
      setEditTitle(note.title);
      setEditContent(note.content);
      setEditCategory(note.category);
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    Alert.alert('Delete Note', 'Are you sure? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const online = await isOnline();
          if (!online) {
            Alert.alert(
              'You are offline',
              'Cannot delete while offline. Please connect to the internet and try again.',
            );
            return;
          }
          deleteMutation.mutate();
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6030b0" />
      </View>
    );
  }

  if (isError && !note) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Something went wrong loading this note.</Text>
        <Pressable style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (!note) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: isEditing ? 'Edit Note' : note.title,
          headerRight: () =>
            isEditing ? (
              <View style={styles.headerRow}>
                <Pressable onPress={handleCancel}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.headerRow}>
                <Pressable onPress={() => setIsEditing(true)}>
                  <Ionicons name="create-outline" size={22} color="#ffffff" />
                </Pressable>
                <Pressable onPress={handleDelete}>
                  <Ionicons name="trash-outline" size={22} color="#ef4444" />
                </Pressable>
              </View>
            ),
        }}
      />

      {isEditing ? (
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView
              style={styles.form}
              contentContainerStyle={styles.formContent}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.categoryRow}>
                {CATEGORIES.map((key) => {
                  const selected = editCategory === key;
                  const color = CATEGORY_COLORS[key];
                  return (
                    <Pressable
                      key={key}
                      style={[
                        styles.categoryButton,
                        { backgroundColor: selected ? color : '#f1f5f9' },
                      ]}
                      onPress={() => setEditCategory(key)}
                    >
                      <Text
                        style={[
                          styles.categoryButtonText,
                          { color: selected ? '#ffffff' : '#0f172a' },
                        ]}
                      >
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <TextInput
                style={styles.titleInput}
                placeholder="Note title"
                value={editTitle}
                onChangeText={setEditTitle}
                maxLength={100}
              />

              <TextInput
                style={styles.contentInput}
                placeholder="Start writing..."
                value={editContent}
                onChangeText={setEditContent}
                multiline
                textAlignVertical="top"
              />

              <Pressable
                style={[
                  styles.saveButton,
                  (!editTitle.trim() || updateMutation.isPending) && styles.saveButtonDisabled,
                ]}
                onPress={handleSave}
                disabled={!editTitle.trim() || updateMutation.isPending}
              >
                <Text style={styles.saveButtonText}>
                  {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Text>
              </Pressable>

              <Pressable style={styles.cancelButton} onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      ) : (
        <ScrollView style={styles.form} contentContainerStyle={styles.formContent}>
          <View style={[styles.badge, { backgroundColor: CATEGORY_COLORS[note.category] }]}>
            <Text style={styles.badgeText}>{note.category}</Text>
          </View>

          <Pressable style={styles.pinRow} onPress={() => togglePinMutation.mutate()}>
            <Ionicons
              name={note.isPinned ? 'pin' : 'pin-outline'}
              size={18}
              color={note.isPinned ? '#f59e0b' : '#94a3b8'}
            />
            <Text style={styles.pinText}>{note.isPinned ? 'Pinned' : 'Pin this note'}</Text>
          </Pressable>

          <Text style={styles.title}>{note.title}</Text>
          <Text style={styles.date}>{new Date(note.createdAt).toLocaleDateString()}</Text>
          <Text style={styles.content}>{note.content}</Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  cancelText: {
    color: '#ffffff',
    fontSize: 15,
  },
  saveText: {
    color: '#6030b0',
    fontWeight: '700',
    fontSize: 15,
  },
  form: {
    flex: 1,
  },
  formContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flexGrow: 1,
  },
  categoryRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  titleInput: {
    fontSize: 18,
    fontWeight: '600',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 12,
  },
  contentInput: {
    fontSize: 16,
    flex: 1,
    textAlignVertical: 'top',
    paddingVertical: 12,
    minHeight: 200,
    lineHeight: 24,
  },
  saveButton: {
    marginHorizontal: 16,
    marginVertical: 20,
    backgroundColor: '#6030b0',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: '#f1f5f9',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
    textTransform: 'capitalize',
  },
  pinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  pinText: {
    fontSize: 14,
    color: '#64748b',
    marginLeft: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  date: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 20,
  },
  content: {
    fontSize: 16,
    color: '#334155',
    lineHeight: 26,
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
});
