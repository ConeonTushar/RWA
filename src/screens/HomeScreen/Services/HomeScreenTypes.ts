export interface DashboardAction {
  type: string;
  screen: string;
}

export interface DashboardTheme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  cardBackgroundColor: string;
  textColor: string;
  secondaryTextColor: string;
  borderColor: string;
  successColor: string;
  warningColor: string;
  dangerColor: string;
}

export interface DashboardHeader {
  greeting: string;
  greetingColor: string;
  title: string;
  titleColor: string;
  subtitle: string;
  subtitleColor: string;
  profileImage: string | null;
  backgroundColor: string;
}

export interface DashboardEmergencySection {
  visible: boolean;
  title: string;
  description: string;
  icon: string;
  iconColor: string;
  iconBgColor?: string;
  textColor: string;
  backgroundColor: string;
  borderColor?: string;
  gradientColors?: string[];
  action: DashboardAction;
}

export interface DashboardStatistic {
  id: string;
  title: string;
  value: number | string | null;
  formattedValue?: string;
  totalValue?: number | string | null;
  formattedTotalValue?: string;
  subtitle?: string;
  icon: string;
  iconColor: string;
  iconBgColor?: string;
  textColor: string;
  backgroundColor: string;
  borderColor?: string;
  gradientColors?: string[];
  action: DashboardAction;
}

export interface DashboardSocietyOverview {
  visible?: boolean;
  title: string;
  subtitle?: string;
  count?: number;
  formattedCount?: string;
  icon?: string;
  iconColor?: string;
  iconBackgroundColor?: string;
  textColor?: string;
  subtitleColor?: string;
  backgroundColor?: string;
  action?: DashboardAction;
}

export interface DashboardQuickAction {
  id: string;
  title: string;
  icon: string;
  iconColor: string;
  textColor: string;
  backgroundColor: string;
  visible: boolean;
  action: DashboardAction;
}

export interface DashboardBottomNavItem {
  id: string;
  title: string;
  icon: string;
  iconColor: string;
  textColor: string;
  backgroundColor: string;
  selected: boolean;
  action: DashboardAction;
}

export interface DashboardData {
  theme: DashboardTheme;
  header: DashboardHeader;
  emergencySection: DashboardEmergencySection;
  statistics: DashboardStatistic[];
  societyOverview: DashboardSocietyOverview;
  quickActions: DashboardQuickAction[];
  bottomNavigation: DashboardBottomNavItem[];
}

export interface RecentActivityApiItem {
  id?: number | string;
  entityId?: number | string;
  referenceId?: number | string;
  targetId?: number | string;
  flatId?: number | string;
  screen?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  message?: string;
  type?: string;
  category?: string;
  time?: string;
  formattedTime?: string;
  createdAt?: string;
  timestamp?: string;
  actor?: string;
  userName?: string;
  flatNumber?: string;
  icon?: string;
  iconName?: string;
  action?: DashboardAction & { params?: Record<string, any> };
}

export interface FetchRecentActivityParams {
  page?: number;
  limit?: number;
  type?: string;
}

export interface HomeScreenState {
  loading: boolean;
  error: string | null;
  dashboard: DashboardData | null;
  recentActivity: RecentActivityApiItem[];
  recentActivityLoading: boolean;
  recentActivityError: string | null;
}
