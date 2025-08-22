export interface WaterEntry {
  id: string;
  amount: number;
  timestamp: Date;
  type: 'glass' | 'bottle' | 'cup' | 'custom';
}

export interface DailyRecord {
  date: string;
  entries: WaterEntry[];
  totalAmount: number;
  goalAmount: number;
}

export interface UserSettings {
  dailyGoal: number;
  reminderEnabled: boolean;
  reminderInterval: number;
  reminderStartTime: string;
  reminderEndTime: string;
  preferredUnit: 'ml' | 'oz';
  darkMode: boolean;
}

export interface Statistics {
  weeklyAverage: number;
  monthlyAverage: number;
  currentStreak: number;
  bestStreak: number;
  totalDaysTracked: number;
}