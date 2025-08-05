import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { makeApiRequest } from '../../utils/api';

export interface User {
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
  image: Array<{ [key: string]: string }>;
  profile: string;
  expires_at: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,
};

// Login async thunk
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: { phone: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await makeApiRequest('/login', {
        method: 'POST',
        body: JSON.stringify({
          ...credentials,
          device_name: 'mobile',
        }),
      });

      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      return rejectWithValue(errorMessage);
    }
  }
);

// Send OTP async thunk
export const sendOTP = createAsyncThunk(
  'auth/sendOTP',
  async (phone: string, { rejectWithValue }) => {
    try {
      const data = await makeApiRequest('/send-otp', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      });

      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send OTP';
      return rejectWithValue(errorMessage);
    }
  }
);

// Verify OTP async thunk
export const verifyOTP = createAsyncThunk(
  'auth/verifyOTP',
  async (otpData: { phone: string; otp: string }, { rejectWithValue }) => {
    try {
      const data = await makeApiRequest('/verify-otp', {
        method: 'POST',
        body: JSON.stringify(otpData),
      });

      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'OTP verification failed';
      return rejectWithValue(errorMessage);
    }
  }
);

// Register async thunk
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData: {
    name: string;
    phone: string;
    password: string;
    role: string;
    otp: string;
    dob: string;
  }, { rejectWithValue }) => {
    try {
      const data = await makeApiRequest('/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });

      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      return rejectWithValue(errorMessage);
    }
  }
);

// Update Profile async thunk
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData: {
    name?: string;
    email?: string;
    phone?: string;
    dob?: string;
    address?: string;
    hour?: string;
    minute?: string;
    password?: string;
    profile?: any;
    images?: any[];
  }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: AuthState };
      const token = state.auth.token;
      
      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      const formData = new FormData();
      
      // Add text fields
      if (profileData.name) formData.append('name', profileData.name);
      if (profileData.email) formData.append('email', profileData.email);
      if (profileData.phone) formData.append('phone', profileData.phone);
      if (profileData.dob) formData.append('dob', profileData.dob);
      if (profileData.address) formData.append('address', profileData.address);
      if (profileData.hour) formData.append('hour', profileData.hour);
      if (profileData.minute) formData.append('minute', profileData.minute);
      if (profileData.password) formData.append('password', profileData.password);
      
      // Add profile image if provided
      if (profileData.profile) {
        formData.append('profile', profileData.profile);
      }
      
      // Add additional images if provided
      if (profileData.images && profileData.images.length > 0) {
        profileData.images.forEach((image) => {
          formData.append('image[]', image);
        });
      }

      // Debug: Log FormData contents
      console.log('FormData contents:');
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      const data = await makeApiRequest('/user/edit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      return data;
    } catch (error) {
      console.error('Profile update error in thunk:', error);
      const errorMessage = error instanceof Error ? error.message : 'Profile update failed';
      return rejectWithValue(errorMessage);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login cases
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })
      // Send OTP cases
      .addCase(sendOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendOTP.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(sendOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Verify OTP cases
      .addCase(verifyOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Register cases
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
        // Auto-login after successful registration
        console.log('Registration response:', action.payload);
        if (action.payload.token && action.payload.user) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
          console.log('User auto-logged in after registration');
        }
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update Profile cases
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
        // Update user data with the response
        if (action.payload.user) {
          state.user = action.payload.user;
        }
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;