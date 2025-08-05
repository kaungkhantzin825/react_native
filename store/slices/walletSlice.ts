import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { makeApiRequest } from '../../utils/api';

export interface PaymentType {
  id: number;
  name: string;
  number: string;
  photo: string;
  status: boolean;
}

export interface MoneyInputHistory {
  id: number;
  money: number;
  status: 'pending' | 'approved' | 'rejected';
  type: string;
  type_id: number | null;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface WalletState {
  balance: number;
  paymentTypes: PaymentType[];
  moneyInputHistory: MoneyInputHistory[];
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
}

const initialState: WalletState = {
  balance: 0,
  paymentTypes: [],
  moneyInputHistory: [],
  isLoading: false,
  isSubmitting: false,
  error: null,
};

// Fetch payment types
export const fetchPaymentTypes = createAsyncThunk(
  'wallet/fetchPaymentTypes',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;
      
      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      console.log('Fetching payment types...');
      const data = await makeApiRequest('/user/banktyle', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('Payment types response:', data);
      
      if (data.status && data.data) {
        return data.data;
      } else {
        throw new Error(data.message || 'Invalid response format');
      }
    } catch (error) {
      console.error('Payment types fetch error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch payment types';
      return rejectWithValue(errorMessage);
    }
  }
);


// Fetch wallet balance
export const fetchWalletBalance = createAsyncThunk(
  'wallet/fetchWalletBalance',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;
      
      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      console.log('Fetching wallet balance...');
      const data = await makeApiRequest('/user/user_money_list', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('Wallet balance response:', data);
      
      if (data.status && typeof data.current_balance === 'number') {
        return data.current_balance;
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Wallet balance fetch error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch wallet balance';
      return rejectWithValue(errorMessage);
    }
  }
);

// Fetch money input history
export const fetchMoneyInputHistory = createAsyncThunk(
  'wallet/fetchMoneyInputHistory',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;
      
      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      console.log('Fetching money input history...');
      const data = await makeApiRequest('/user/moneyinput_list', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('Money input history response:', data);
      
      if (data.status && data.data && data.data.data) {
        return data.data.data;
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Money input history fetch error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch money input history';
      return rejectWithValue(errorMessage);
    }
  }
);

// Submit money input request
export const submitMoneyInput = createAsyncThunk(
  'wallet/submitMoneyInput',
  async (inputData: {
    money: string;
    type_id: string;
    image: any;
  }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;
      
      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      const formData = new FormData();
      formData.append('money', inputData.money);
      formData.append('type_id', inputData.type_id);
      formData.append('image', inputData.image);

      console.log('Submitting money input request...');
      console.log('Form data:', { money: inputData.money, type_id: inputData.type_id });
      
      const response = await fetch('https://baydin.pnpmyanmar.com/api/money/input', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: formData,
      });

      console.log('Money input response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Money input error:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText || 'Failed to submit money input'}`);
      }

      const data = await response.json();
      console.log('Money input success:', data);

      if (data.status && data.data) {
        return data.data;
      } else {
        throw new Error(data.message || 'Invalid response format');
      }
    } catch (error) {
      console.error('Submit money input error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit money input';
      return rejectWithValue(errorMessage);
    }
  }
);

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch payment types
      .addCase(fetchPaymentTypes.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPaymentTypes.fulfilled, (state, action) => {
        state.isLoading = false;
        state.paymentTypes = action.payload;
        state.error = null;
      })
      .addCase(fetchPaymentTypes.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch wallet balance
      .addCase(fetchWalletBalance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchWalletBalance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.balance = action.payload;
        state.error = null;
      })
      .addCase(fetchWalletBalance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch money input history
      .addCase(fetchMoneyInputHistory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMoneyInputHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.moneyInputHistory = action.payload;
        state.error = null;
      })
      .addCase(fetchMoneyInputHistory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Submit money input
      .addCase(submitMoneyInput.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(submitMoneyInput.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.error = null;
        // Add the new transaction to history
        const newTransaction: MoneyInputHistory = {
          id: action.payload.id,
          money: parseInt(action.payload.money),
          status: action.payload.status,
          type: action.payload.type,
          type_id: action.payload.type_id || null,
          image_url: action.payload.image && action.payload.image.startsWith('http') 
            ? action.payload.image 
            : `https://baydin.pnpmyanmar.com/storage/${action.payload.image}`,
          created_at: action.payload.created_at,
          updated_at: action.payload.updated_at,
        };
        state.moneyInputHistory.unshift(newTransaction);
      })
      .addCase(submitMoneyInput.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = walletSlice.actions;
export default walletSlice.reducer;