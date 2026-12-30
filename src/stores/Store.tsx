import { combineReducers, configureStore } from '@reduxjs/toolkit';
import authReducer from '../screens/Onboarding/Services/Auth.slices';
import societyRegisterReducer from '../screens/Onboarding/Register/Services/SocietyRegister.slices';
import homeScreenReducer from '../screens/HomeScreen/Services/HomeScreenSlices';
import complaintsReducer from '../screens/Complaints/Services/ComplaintsSlices';
import moneyReducer from '../screens/Money/Services/MoneySlices';
import noticesReducer from '../screens/Notices/Services/NoticesSlices';
import emergencyBroadcastReducer from '../screens/EmergencyBroadcast/Services/EmergencyBroadcastSlices';
import pollsReducer from '../screens/Polls/Services/PollsSlices';
import guardsReducer from '../screens/Guards/Services/GuardsSlices';
import promotionBannerReducer from '../screens/PromotionBanner/Services/PromotionBannerSlices';
import residentsReducer from '../screens/Residents/Services/ResidentsSlices';
import sosReducer from '../screens/SosMonitor/Services/SosSlices';
import eventsReducer from '../screens/Events/Services/EventsSlices';
import approvalsReducer from '../screens/Approvals/Services/ApprovalsSlices';
import dailyHelpReducer from '../screens/DailyHelp/Services/DailyHelpSlices';
import incidentsReducer from '../screens/Incidents/Services/IncidentsSlices';
import visitorsReducer from '../screens/Visitors/Services/VisitorsSlices';
import notificationsReducer from '../screens/Notifications/Services/NotificationsSlices';

const appReducer = combineReducers({
  auth: authReducer,
  societyRegister: societyRegisterReducer,
  homeScreen: homeScreenReducer,
  complaints: complaintsReducer,
  money: moneyReducer,
  notices: noticesReducer,
  emergencyBroadcast: emergencyBroadcastReducer,
  polls: pollsReducer,
  guards: guardsReducer,
  promotionBanner: promotionBannerReducer,
  residents: residentsReducer,
  sos: sosReducer,
  events: eventsReducer,
  approvals: approvalsReducer,
  dailyHelp: dailyHelpReducer,
  incidents: incidentsReducer,
  visitors: visitorsReducer,
  notifications: notificationsReducer,
});

const rootReducer: typeof appReducer = (state, action) => {
  if (action.type === 'auth/logout') {
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
};

const Store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof Store.getState>;
export type AppDispatch = typeof Store.dispatch;

export default Store;
