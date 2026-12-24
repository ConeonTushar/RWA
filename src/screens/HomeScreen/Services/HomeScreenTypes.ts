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
  textColor: string;
  backgroundColor: string;
  action: DashboardAction;
}

export interface DashboardStatistic {
  id: string;
  title: string;
  value: number | string | null;
  icon: string;
  iconColor: string;
  textColor: string;
  backgroundColor: string;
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

export interface HomeScreenState {
  loading: boolean;
  error: string | null;
  dashboard: DashboardData | null;
}
