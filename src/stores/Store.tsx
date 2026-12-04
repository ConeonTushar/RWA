import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../screens/Onboarding/Services/Auth.slices';
import societyRegisterReducer from '../screens/Onboarding/Register/Services/SocietyRegister.slices';
import homeScreenReducer from '../screens/HomeScreen/Services/HomeScreenSlices';
import approvalsReducer from '../screens/Approvals/Services/Approvals.slices';

const Store = configureStore({
  reducer: {
    auth: authReducer,
    societyRegister: societyRegisterReducer,
    homeScreen: homeScreenReducer,
    approvals: approvalsReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof Store.getState>;
export type AppDispatch = typeof Store.dispatch;

export default Store;
