/**
 * Redux store configuration.
 * Combines each feature slice into one global state tree: auth, onboarding, profile, HR and visa.
 */
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import onboardingReducer from './slices/onboardingSlice.js';
import profileReducer from './slices/profileSlice.js';
import hrReducer from './slices/hrSlice.js';
import visaReducer from './slices/visaSlice.js';

// configureStore enables Redux DevTools and includes good defaults like thunk middleware.
const store = configureStore({
  reducer: {
    auth: authReducer,
    onboarding: onboardingReducer,
    profile: profileReducer,
    hr: hrReducer,
    visa: visaReducer,
  },
});

export default store;
