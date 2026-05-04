/**
 * Redux Toolkit slice for the employee onboarding application.
 * Fetches the current application and submits multipart form data with text fields and uploaded files.
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api.js';

export const fetchMyApplication = createAsyncThunk('onboarding/fetchMine', async () => {
  const { data } = await api.get('/onboarding/me');
  return data;
});

export const submitOnboarding = createAsyncThunk('onboarding/submit', async (formData) => {
  const { data } = await api.post('/onboarding', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
});

// createSlice generates action creators and the reducer from this configuration.
const slice = createSlice({
  name: 'onboarding',
  initialState: { application: null, loading: false, error: '', success: '' },
  reducers: {
    clearOnboardingMessages(state) {
      state.error = '';
      state.success = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyApplication.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyApplication.fulfilled, (state, action) => {
        state.loading = false;
        state.application = action.payload;
      })
      .addCase(fetchMyApplication.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(submitOnboarding.pending, (state) => {
        state.loading = true;
        state.error = '';
        state.success = '';
      })
      .addCase(submitOnboarding.fulfilled, (state, action) => {
        state.loading = false;
        state.application = action.payload;
        state.success = 'Application submitted. Please wait for HR review.';
      })
      .addCase(submitOnboarding.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { clearOnboardingMessages } = slice.actions;
// Export the reducer so store.js can add it to the global Redux store.
export default slice.reducer;
