import { createSlice } from '@reduxjs/toolkit';

const getInitialUser = () => {
  try {
    const storedUser = localStorage.getItem('whiplash_user');
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

const getInitialToken = () => {
  try {
    return localStorage.getItem('whiplash_token') || null;
  } catch {
    return null;
  }
};

const initialState = {
  user: getInitialUser(),
  token: getInitialToken(),
  isAuthenticated: Boolean(getInitialToken()),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      state.isAuthenticated = true;
      try {
        localStorage.setItem('whiplash_user', JSON.stringify(user));
        localStorage.setItem('whiplash_token', token);
      } catch (err) {
        console.error('Failed to save to localStorage', err);
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      try {
        localStorage.removeItem('whiplash_user');
        localStorage.removeItem('whiplash_token');
      } catch (err) {
        console.error('Failed to remove from localStorage', err);
      }
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

