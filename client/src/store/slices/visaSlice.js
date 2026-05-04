/**
 * Redux Toolkit slice for employee visa management.
 * Fetches the employee OPT case and uploads visa documents step by step.
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api.js';

export const fetchMyVisaCase = createAsyncThunk('visa/fetchMine', async () => {
  const { data } = await api.get('/visa/me');
  return data;
});

export const uploadVisaDocument = createAsyncThunk('visa/uploadDocument', async ({ docType, file }) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post(`/visa/upload/${docType}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
});

// createSlice generates action creators and the reducer from this configuration.
const slice = createSlice({
  name: 'visa',
  initialState: { visaCase: null, loading: false, error: '', success: '' },
  reducers: {
    clearVisaMessages(state) {
      state.error = '';
      state.success = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyVisaCase.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyVisaCase.fulfilled, (state, action) => {
        state.loading = false;
        state.visaCase = action.payload;
      })
      .addCase(fetchMyVisaCase.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(uploadVisaDocument.pending, (state) => {
        state.loading = true;
        state.error = '';
        state.success = '';
      })
      .addCase(uploadVisaDocument.fulfilled, (state, action) => {
        state.loading = false;
        state.visaCase = action.payload;
        state.success = 'Document uploaded. Please wait for HR review.';
      })
      .addCase(uploadVisaDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { clearVisaMessages } = slice.actions;
// Export the reducer so store.js can add it to the global Redux store.
export default slice.reducer;
