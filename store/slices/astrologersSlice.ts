import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { makeApiRequest } from '../../utils/api';

export interface Astrologer {
  id: number;
  name: string;
  dob: string;
  description: string;
  type: 'vipp' | 'normal';
  status: 'active' | 'inactive';
  profile_image: string;
  created_at: string;
  updated_at: string;
  user: any;
  tasks: any[];
}

export interface AstrologersState {
  astrologers: Astrologer[];
  isLoading: boolean;
  error: string | null;
}

const initialState: AstrologersState = {
  astrologers: [],
  isLoading: false,
  error: null,
};

// Fetch astrologers async thunk
export const fetchAstrologers = createAsyncThunk(
  'astrologers/fetchAstrologers',
  async (_, { rejectWithValue }) => {
    try {
      console.log('Fetching astrologers from API...');
      const data = await makeApiRequest('/astrologers', {
        method: 'GET',
      });

      console.log('Astrologers API response:', data);
      
      if (data.status === 'success' && data.data) {
        return data.data;
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Astrologers fetch error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch astrologers';
      return rejectWithValue(errorMessage);
    }
  }
);

const astrologersSlice = createSlice({
  name: 'astrologers',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAstrologers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAstrologers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.astrologers = action.payload;
        state.error = null;
      })
      .addCase(fetchAstrologers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = astrologersSlice.actions;
export default astrologersSlice.reducer;