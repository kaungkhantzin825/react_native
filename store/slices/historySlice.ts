import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { makeApiRequest } from '../../utils/api';

export interface HistoryItem {
  id: number;
  astrologers_id: number;
  user_id: number;
  categories_id: number;
  description: string;
  photos: string | null;
  voice: string | null;
  video: string | null;
  status: 'pending' | 'answered' | 'cancelled';
  created_at: string;
  updated_at: string;
  user: {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
    otp: string | null;
    address: string;
    hour: string;
    minute: string;
    dob: string;
    image: any;
    profile: string | null;
    expires_at: string | null;
    is_verified: boolean;
    created_at: string;
    updated_at: string;
  };
  astrologer: any;
  category: {
    id: number;
    name: string;
    image: string;
    status: number;
    created_at: string | null;
    updated_at: string | null;
  };
}

export interface HistoryState {
  history: HistoryItem[];
  isLoading: boolean;
  error: string | null;
}

const initialState: HistoryState = {
  history: [],
  isLoading: false,
  error: null,
};

// Fetch history async thunk
export const fetchHistory = createAsyncThunk(
  'history/fetchHistory',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;
      
      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      console.log('Fetching history from API...');
      const data = await makeApiRequest('/toasks', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('History API response:', data);
      
      if (data.status === 'success' && data.data) {
        return data.data;
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('History fetch error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch history';
      return rejectWithValue(errorMessage);
    }
  }
);

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearHistory: (state) => {
      state.history = [];
    },
    addNewQuestion: (state, action) => {
      // Check if question already exists to prevent duplicates
      const existingIndex = state.history.findIndex(item => item.id === action.payload.id);
      console.log('Adding new question to history:', action.payload.id);
      console.log('Current history length before add:', state.history.length);
      console.log('Question already exists at index:', existingIndex);
      
      if (existingIndex === -1) {
        // Add new question to the beginning of the history array
        state.history.unshift(action.payload);
        console.log('Question added. New history length:', state.history.length);
      } else {
        // Update existing question
        state.history[existingIndex] = action.payload;
        console.log('Question updated at index:', existingIndex);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHistory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        console.log('History fetch fulfilled - received items:', action.payload.length);
        console.log('History items:', action.payload.map(item => ({ id: item.id, description: item.description.substring(0, 50) })));
        state.history = action.payload;
        state.error = null;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearHistory, addNewQuestion } = historySlice.actions;
export default historySlice.reducer;