/**
 * Redux Toolkit slice for employee personal information.
 * Fetches and updates the current user profile after HR approves onboarding.
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api.js';

export const fetchMyProfile = createAsyncThunk('profile/fetchMine', async () => {
  const { data } = await api.get('/profile/me');
  return data;
});

export const updateMyProfile = createAsyncThunk('profile/updateMine', async (payload) => {
  const { data } = await api.put('/profile/me', payload);
  return data;
});

// createSlice generates action creators and the reducer from this configuration.
const slice = createSlice({
  name: 'profile',
  initialState: { profileUser: null, loading: false, error: '', success: '' },
  reducers: {
    clearProfileMessages(state) {
      state.error = '';
      state.success = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profileUser = action.payload;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(updateMyProfile.fulfilled, (state, action) => {
        state.profileUser = action.payload;
        state.success = 'Profile updated.';
      })
      .addCase(updateMyProfile.rejected, (state, action) => {
        state.error = action.error.message;
      });
  },
});

export const { clearProfileMessages } = slice.actions;
// Export the reducer so store.js can add it to the global Redux store.
export default slice.reducer;
