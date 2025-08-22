export const WATER_AMOUNTS = {
  glass: 250,
  bottle: 500,
  cup: 200,
  large: 750,
} as const;

export const DEFAULT_SETTINGS = {
  dailyGoal: 2000,
  reminderEnabled: true,
  reminderInterval: 120, // minutes
  reminderStartTime: '08:00',
  reminderEndTime: '22:00',
  preferredUnit: 'ml' as const,
  darkMode: true,
};

export const LIGHT_COLORS = {
  primary: '#4A90E2',
  secondary: '#6BB6FF',
  light: '#E8F4FD',
  dark: '#2C5282',
  success: '#48BB78',
  warning: '#F6AD55',
  background: '#F7FAFC',
  cardBg: '#FFFFFF',
  text: '#2D3748',
  textLight: '#718096',
  border: '#E2E8F0',
};

export const DARK_COLORS = {
  primary: '#60A5FA',
  secondary: '#93C5FD',
  light: '#1E293B',
  dark: '#0F172A',
  success: '#10B981',
  warning: '#F59E0B',
  background: '#0F172A',
  cardBg: '#1E293B',
  text: '#F1F5F9',
  textLight: '#94A3B8',
  border: '#334155',
};

// Default to dark theme
export const WATER_COLORS = DARK_COLORS;

export const ACHIEVEMENT_LEVELS = [
  { min: 0, max: 25, label: 'Just Started', color: '#CBD5E0' },
  { min: 25, max: 50, label: 'Getting There', color: '#90CDF4' },
  { min: 50, max: 75, label: 'Almost There', color: '#63B3ED' },
  { min: 75, max: 100, label: 'Goal Reached!', color: '#4299E1' },
  { min: 100, max: 150, label: 'Overachiever!', color: '#3182CE' },
];