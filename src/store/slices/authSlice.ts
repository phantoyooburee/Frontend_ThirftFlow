import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';
import { API_PATH } from '../../constant';
import type { AuthResponse, ResultListReply } from '../../types/auth';

export interface UserState {
  id: number;
  username: string;
  email: string;
  name: string;
  role: string;
  isFirstLogin: boolean;
  branchId?: number;
}

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  user: UserState | null;
  loading: boolean;
}

const initialState: AuthState = {
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  user: null,
  loading: false,
};

// Async Thunk ดึงข้อมูล Profile
export const fetchUserProfile = createAsyncThunk(
  'auth/fetchUserProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<ResultListReply<AuthResponse>>(API_PATH.AUTH.PROFILE);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || 'Failed to fetch profile');
    }
  }
);

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ user: any; token: string }>
    ) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      localStorage.setItem('token', action.payload.token);
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload;
        
        state.user = {
          id: payload.id,
          username: payload.username || '',
          email: payload.email || '',
          name: `${payload.firstName || ''} ${payload.lastName || ''}`.trim(),
          role: payload.roleName || 'User',
          isFirstLogin: payload.isFirstLogin || false
        };
        state.isAuthenticated = true;
      })
      .addCase(fetchUserProfile.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        localStorage.removeItem('token');
      });
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
