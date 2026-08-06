const BASE_URL = 'https://quicknotes-n6gs.onrender.com/api';

export interface Note {
  _id: string;
  title: string;
  content: string;
  category: 'general' | 'work' | 'personal' | 'ideas';
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteInput {
  title: string;
  content: string;
  category?: string;
  isPinned?: boolean;
}

export type UpdateNoteInput = Partial<CreateNoteInput>;

export type NotesResponse = Note[];

async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, options);

  if (!response.ok) {
    let message = response.statusText;
    try {
      const errorBody = await response.json();
      message = errorBody?.message ?? message;
    } catch {
      // response body was not JSON; fall back to statusText
    }
    throw new Error(`API request failed (${response.status}): ${message}`);
  }

  return response.json() as Promise<T>;
}

export const notesApi = {
  getAll: (category?: string, search?: string): Promise<NotesResponse> => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    const queryString = params.toString();
    return apiRequest<NotesResponse>(`/notes${queryString ? `?${queryString}` : ''}`);
  },

  getById: (id: string): Promise<Note> => apiRequest<Note>(`/notes/${id}`),

  create: (note: CreateNoteInput): Promise<Note> =>
    apiRequest<Note>('/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note),
    }),

  update: (id: string, note: UpdateNoteInput): Promise<Note> =>
    apiRequest<Note>(`/notes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note),
    }),

  delete: (id: string): Promise<void> =>
    apiRequest<void>(`/notes/${id}`, {
      method: 'DELETE',
    }),

  togglePin: (id: string): Promise<Note> =>
    apiRequest<Note>(`/notes/${id}/pin`, {
      method: 'PATCH',
    }),
};
