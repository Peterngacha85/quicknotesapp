import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { notesApi, CreateNoteInput } from '../../../services/api';
import { isOnline } from '../../../utils/network';

const CATEGORIES: { key: string; color: string }[] = [
  { key: 'general', color: '#6b7280' },
  { key: 'work', color: '#6030b0' },
  { key: 'personal', color: '#8b5cf6' },
  { key: 'ideas', color: '#f59e0b' },
];

export default function CreateNoteScreen() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');

  const queryClient = useQueryClient();

  const createNoteMutation = useMutation({
    mutationFn: (note: CreateNoteInput) => notesApi.create(note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      Alert.alert('Success', 'Note created!');
      router.back();
    },
    onError: (error: Error) => {
      Alert.alert('Save Failed', 'Could not save your note. Please check your connection and try again.');
    },
  });

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Missing Title', 'Please enter a title for your note');
      return;
    }

    const online = await isOnline();
    if (!online) {
      Alert.alert(
        'You are offline',
        'Your note cannot be saved right now. Please connect to the internet and try again.',
      );
      return;
    }

    createNoteMutation.mutate({ title, content, category });
  };

  const isSaveDisabled = !title.trim() || createNoteMutation.isPending;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable
              style={[styles.saveButton, isSaveDisabled && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={isSaveDisabled}
            >
              <Text style={styles.saveButtonText}>
                {createNoteMutation.isPending ? 'Saving...' : 'Save'}
              </Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.form}
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.categoryRow}>
              {CATEGORIES.map(({ key, color }) => {
                const selected = category === key;
                return (
                  <Pressable
                    key={key}
                    style={[
                      styles.categoryButton,
                      { backgroundColor: selected ? color : '#f1f5f9' },
                    ]}
                    onPress={() => setCategory(key)}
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
              value={title}
              onChangeText={setTitle}
              maxLength={100}
            />

            <TextInput
              style={styles.contentInput}
              placeholder="Start writing..."
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  saveButton: {
    backgroundColor: '#6030b0',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  form: {
    flex: 1,
  },
  formContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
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
});
