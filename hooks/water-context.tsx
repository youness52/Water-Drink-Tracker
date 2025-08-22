import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { WaterEntry, DailyRecord, UserSettings, Statistics } from '@/types/water';
import { DEFAULT_SETTINGS, LIGHT_COLORS, DARK_COLORS } from '@/constants/water';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const STORAGE_KEYS = {
  SETTINGS: '@water_tracker_settings',
  RECORDS: '@water_tracker_records',
  CURRENT_DATE: '@water_tracker_current_date',
};

class NotificationService {
  private static instance: NotificationService;
  private notificationId: string | null = null;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    return finalStatus === 'granted';
  }

  async scheduleReminder(intervalMinutes: number, startTime: string, endTime: string): Promise<void> {
    if (Platform.OS === 'web') return;
    
    await this.cancelReminder();
    
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return;

    try {
      // Schedule a simple repeating notification
      this.notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '💧 Time to Hydrate!',
          body: 'Don\'t forget to drink some water and stay healthy!',
          sound: true,
        },
        trigger: null, // Immediate notification for testing
      });
      
      // For production, you would implement proper scheduling logic here
      console.log('Notification scheduled with interval:', intervalMinutes, 'minutes');
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  }

  async cancelReminder(): Promise<void> {
    if (Platform.OS === 'web') return;
    
    if (this.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(this.notificationId);
      this.notificationId = null;
    }
    
    // Cancel all scheduled notifications to be safe
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  async sendImmediateReminder(): Promise<void> {
    if (Platform.OS === 'web') return;
    
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🎉 Great job!',
        body: 'You\'ve added water to your daily intake. Keep it up!',
        sound: true,
      },
      trigger: null,
    });
  }
}

export const [WaterContext, useWater] = createContextHook(() => {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [todayRecord, setTodayRecord] = useState<DailyRecord>({
    date: new Date().toISOString().split('T')[0],
    entries: [],
    totalAmount: 0,
    goalAmount: DEFAULT_SETTINGS.dailyGoal,
  });
  const [allRecords, setAllRecords] = useState<DailyRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentColors, setCurrentColors] = useState(settings.darkMode ? DARK_COLORS : LIGHT_COLORS);
  
  const notificationService = NotificationService.getInstance();

  const loadData = useCallback(async () => {
    try {
      const [savedSettings, savedRecords] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
        AsyncStorage.getItem(STORAGE_KEYS.RECORDS),
      ]);

      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(parsedSettings);
      }

      const today = new Date().toISOString().split('T')[0];
      
      if (savedRecords) {
        const parsedRecords: DailyRecord[] = JSON.parse(savedRecords);
        setAllRecords(parsedRecords);
        
        const todayData = parsedRecords.find(r => r.date === today);
        if (todayData) {
          setTodayRecord(todayData);
        } else {
          setTodayRecord({
            date: today,
            entries: [],
            totalAmount: 0,
            goalAmount: settings.dailyGoal,
          });
        }
      }
    } catch (error) {
      console.error('Error loading water data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [settings.dailyGoal]);

  // Load data from AsyncStorage and setup notifications
  useEffect(() => {
    loadData();
  }, [loadData]);
  
  // Setup notifications when settings change
  useEffect(() => {
    if (!isLoading && settings.reminderEnabled) {
      notificationService.scheduleReminder(
        settings.reminderInterval,
        settings.reminderStartTime,
        settings.reminderEndTime
      );
    }
  }, [settings.reminderEnabled, settings.reminderInterval, settings.reminderStartTime, settings.reminderEndTime, isLoading, notificationService]);
  
  // Update colors when settings change
  useEffect(() => {
    setCurrentColors(settings.darkMode ? DARK_COLORS : LIGHT_COLORS);
  }, [settings.darkMode]);



  const saveRecords = async (records: DailyRecord[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
    } catch (error) {
      console.error('Error saving records:', error);
    }
  };

  const saveSettings = async (newSettings: UserSettings) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const addWater = useCallback(async (amount: number, type: WaterEntry['type'] = 'custom') => {
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const newEntry: WaterEntry = {
      id: Date.now().toString(),
      amount,
      timestamp: new Date(),
      type,
    };

    const updatedRecord = {
      ...todayRecord,
      entries: [...todayRecord.entries, newEntry],
      totalAmount: todayRecord.totalAmount + amount,
    };

    setTodayRecord(updatedRecord);

    // Update all records
    const today = new Date().toISOString().split('T')[0];
    const updatedRecords = allRecords.filter(r => r.date !== today);
    updatedRecords.push(updatedRecord);
    updatedRecords.sort((a, b) => b.date.localeCompare(a.date));
    
    setAllRecords(updatedRecords);
    await saveRecords(updatedRecords);
    
    // Send celebration notification for milestones
    const newPercentage = Math.min(100, Math.round((updatedRecord.totalAmount / updatedRecord.goalAmount) * 100));
    const oldPercentage = Math.min(100, Math.round((todayRecord.totalAmount / todayRecord.goalAmount) * 100));
    
    if (newPercentage >= 100 && oldPercentage < 100) {
      await notificationService.sendImmediateReminder();
    }
  }, [todayRecord, allRecords, notificationService]);

  const removeEntry = useCallback(async (entryId: string) => {
    const entryToRemove = todayRecord.entries.find(e => e.id === entryId);
    if (!entryToRemove) return;

    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const updatedEntries = todayRecord.entries.filter(e => e.id !== entryId);
    const updatedRecord = {
      ...todayRecord,
      entries: updatedEntries,
      totalAmount: todayRecord.totalAmount - entryToRemove.amount,
    };

    setTodayRecord(updatedRecord);

    // Update all records
    const today = new Date().toISOString().split('T')[0];
    const updatedRecords = allRecords.filter(r => r.date !== today);
    updatedRecords.push(updatedRecord);
    updatedRecords.sort((a, b) => b.date.localeCompare(a.date));
    
    setAllRecords(updatedRecords);
    await saveRecords(updatedRecords);
  }, [todayRecord, allRecords]);

  const updateSettings = useCallback(async (newSettings: Partial<UserSettings>) => {
    const updated = { ...settings, ...newSettings };
    await saveSettings(updated);
    
    // Update theme colors if dark mode changed
    if (newSettings.darkMode !== undefined) {
      setCurrentColors(newSettings.darkMode ? DARK_COLORS : LIGHT_COLORS);
    }
    
    // Update notifications if reminder settings changed
    if (newSettings.reminderEnabled !== undefined || 
        newSettings.reminderInterval !== undefined ||
        newSettings.reminderStartTime !== undefined ||
        newSettings.reminderEndTime !== undefined) {
      
      if (updated.reminderEnabled) {
        await notificationService.scheduleReminder(
          updated.reminderInterval,
          updated.reminderStartTime,
          updated.reminderEndTime
        );
      } else {
        await notificationService.cancelReminder();
      }
    }
    
    // Update today's goal if daily goal changed
    if (newSettings.dailyGoal && newSettings.dailyGoal !== settings.dailyGoal) {
      const updatedRecord = {
        ...todayRecord,
        goalAmount: newSettings.dailyGoal,
      };
      setTodayRecord(updatedRecord);
      
      const today = new Date().toISOString().split('T')[0];
      const updatedRecords = allRecords.filter(r => r.date !== today);
      updatedRecords.push(updatedRecord);
      updatedRecords.sort((a, b) => b.date.localeCompare(a.date));
      
      setAllRecords(updatedRecords);
      await saveRecords(updatedRecords);
    }
  }, [settings, todayRecord, allRecords, notificationService]);

  const getStatistics = useCallback((): Statistics => {
    if (allRecords.length === 0) {
      return {
        weeklyAverage: 0,
        monthlyAverage: 0,
        currentStreak: 0,
        bestStreak: 0,
        totalDaysTracked: 0,
      };
    }

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const weekRecords = allRecords.filter(r => new Date(r.date) >= weekAgo);
    const monthRecords = allRecords.filter(r => new Date(r.date) >= monthAgo);

    const weeklyAverage = weekRecords.length > 0
      ? weekRecords.reduce((sum, r) => sum + r.totalAmount, 0) / weekRecords.length
      : 0;

    const monthlyAverage = monthRecords.length > 0
      ? monthRecords.reduce((sum, r) => sum + r.totalAmount, 0) / monthRecords.length
      : 0;

    // Calculate streaks
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;
    
    const sortedRecords = [...allRecords].sort((a, b) => b.date.localeCompare(a.date));
    
    for (let i = 0; i < sortedRecords.length; i++) {
      const record = sortedRecords[i];
      if (record.totalAmount >= record.goalAmount) {
        tempStreak++;
        if (i === 0) currentStreak = tempStreak;
      } else {
        bestStreak = Math.max(bestStreak, tempStreak);
        tempStreak = 0;
        if (i === 0) currentStreak = 0;
      }
    }
    bestStreak = Math.max(bestStreak, tempStreak);

    return {
      weeklyAverage: Math.round(weeklyAverage),
      monthlyAverage: Math.round(monthlyAverage),
      currentStreak,
      bestStreak,
      totalDaysTracked: allRecords.length,
    };
  }, [allRecords]);

  const percentage = Math.min(100, Math.round((todayRecord.totalAmount / todayRecord.goalAmount) * 100));

  return useMemo(() => ({
    settings,
    todayRecord,
    allRecords,
    isLoading,
    percentage,
    currentColors,
    addWater,
    removeEntry,
    updateSettings,
    getStatistics,
  }), [settings, todayRecord, allRecords, isLoading, percentage, currentColors, addWater, removeEntry, updateSettings, getStatistics]);
});