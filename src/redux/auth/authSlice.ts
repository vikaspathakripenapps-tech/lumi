import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AdminUser {
  name: string;
  email: string;
  phone?: string;
  role?: string;
  avatar?: string; // base64 data URL
}

interface AuthState {
  isAuthenticated: boolean;
  user: AdminUser | null;
  token: string | null;
}

const readStoredUser = (): AdminUser | null => {
  try {
    const raw = localStorage.getItem('admin_user');
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch {
    return null;
  }
};

const storedToken = localStorage.getItem('token');

const initialState: AuthState = {
  isAuthenticated: Boolean(storedToken),
  user: readStoredUser(),
  token: storedToken,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: AdminUser; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('admin_user', JSON.stringify(action.payload.user));
    },
    updateProfile: (state, action: PayloadAction<Partial<AdminUser>>) => {
      state.user = { ...(state.user ?? { name: 'Admin', email: '' }), ...action.payload };
      localStorage.setItem('admin_user', JSON.stringify(state.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('admin_user');
    },
  },
});

export const { setCredentials, updateProfile, logout } = authSlice.actions;
export default authSlice.reducer;
