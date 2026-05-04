/**
 * Redux Toolkit slice for HR features.
 * Handles registration token history, employee profiles, onboarding review, visa cases, document review and notification actions.
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api.js';

export const fetchRegistrationTokens = createAsyncThunk('hr/fetchTokens', async () => {
  const { data } = await api.get('/hr/registration-tokens');
  return data;
});

export const generateRegistrationToken = createAsyncThunk('hr/generateToken', async (payload) => {
  const { data } = await api.post('/hr/registration-tokens', payload);
  return data;
});

export const fetchApplications = createAsyncThunk('hr/fetchApplications', async () => {
  const { data } = await api.get('/hr/onboarding');
  return data;
});

// Loads one complete onboarding application for the HR "View Application" page.
// The list page only shows a summary; this thunk powers the full read-only form view.
export const fetchApplicationById = createAsyncThunk('hr/fetchApplicationById', async (id) => {
  const { data } = await api.get(`/hr/onboarding/${id}`);
  return data;
});

export const reviewApplication = createAsyncThunk('hr/reviewApplication', async ({ id, status, feedback }) => {
  const { data } = await api.put(`/hr/onboarding/${id}/review`, { status, feedback });
  return data;
});

export const fetchEmployees = createAsyncThunk('hr/fetchEmployees', async () => {
  const { data } = await api.get('/hr/employees');
  return data;
});

export const fetchVisaCases = createAsyncThunk('hr/fetchVisaCases', async () => {
  const { data } = await api.get('/hr/visa-cases');
  return data;
});

export const reviewVisaStep = createAsyncThunk('hr/reviewVisaStep', async ({ caseId, docType, status, feedback }) => {
  const { data } = await api.put(`/hr/visa-cases/${caseId}/steps/${docType}/review`, { status, feedback });
  return data;
});

export const notifyVisaEmployee = createAsyncThunk('hr/notifyVisaEmployee', async (caseId) => {
  const { data } = await api.post(`/hr/visa-cases/${caseId}/notify`);
  return data;
});

// createSlice generates action creators and the reducer from this configuration.
const slice = createSlice({
  name: 'hr',
  initialState: { tokens: [], applications: [], selectedApplication: null, employees: [], visaCases: [], loading: false, error: '', success: '' },
  reducers: {
    clearHrMessages(state) {
      state.error = '';
      state.success = '';
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = '';
      state.success = '';
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.error.message;
    };
    builder
      .addCase(fetchRegistrationTokens.pending, pending)
      .addCase(fetchRegistrationTokens.fulfilled, (state, action) => {
        state.loading = false;
        state.tokens = action.payload;
      })
      .addCase(fetchRegistrationTokens.rejected, rejected)
      .addCase(generateRegistrationToken.pending, pending)
      .addCase(generateRegistrationToken.fulfilled, (state, action) => {
        state.loading = false;
        state.tokens = [action.payload, ...state.tokens];
        state.success = 'Registration link generated. Email sent or mocked.';
      })
      .addCase(generateRegistrationToken.rejected, rejected)
      .addCase(fetchApplications.pending, pending)
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.applications = action.payload;
      })
      .addCase(fetchApplications.rejected, rejected)
      .addCase(fetchApplicationById.pending, pending)
      .addCase(fetchApplicationById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedApplication = action.payload;
      })
      .addCase(fetchApplicationById.rejected, rejected)
      .addCase(reviewApplication.fulfilled, (state, action) => {
        state.applications = state.applications.map((app) => (app._id === action.payload._id ? action.payload : app));
        if (state.selectedApplication?._id === action.payload._id) state.selectedApplication = action.payload;
        state.success = `Application ${action.payload.status}.`;
      })
      .addCase(reviewApplication.rejected, rejected)
      .addCase(fetchEmployees.pending, pending)
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload;
      })
      .addCase(fetchEmployees.rejected, rejected)
      .addCase(fetchVisaCases.pending, pending)
      .addCase(fetchVisaCases.fulfilled, (state, action) => {
        state.loading = false;
        state.visaCases = action.payload;
      })
      .addCase(fetchVisaCases.rejected, rejected)
      .addCase(reviewVisaStep.fulfilled, (state, action) => {
        state.visaCases = state.visaCases.map((c) => (c._id === action.payload._id ? action.payload : c));
        state.success = 'Visa document reviewed.';
      })
      .addCase(reviewVisaStep.rejected, rejected)
      .addCase(notifyVisaEmployee.fulfilled, (state) => {
        state.success = 'Notification sent or mocked.';
      })
      .addCase(notifyVisaEmployee.rejected, rejected);
  },
});

export const { clearHrMessages } = slice.actions;
// Export the reducer so store.js can add it to the global Redux store.
export default slice.reducer;
