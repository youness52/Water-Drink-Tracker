import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons'; // updated
import { useWater } from '@/hooks/water-context';
import { WATER_COLORS } from '@/constants/water';

export default function SettingsScreen() {
  const { settings, updateSettings } = useWater();
  const [dailyGoal, setDailyGoal] = useState(settings.dailyGoal.toString());
  const [reminderInterval, setReminderInterval] = useState(settings.reminderInterval.toString());

  const handleSaveGoal = () => {
    const goal = parseInt(dailyGoal);
    if (isNaN(goal) || goal <= 0) {
      Alert.alert('Invalid Goal', 'Please enter a valid daily goal in ml');
      return;
    }
    updateSettings({ dailyGoal: goal });
    Alert.alert('Success', 'Daily goal updated successfully');
  };

  const handleSaveReminder = () => {
    const interval = parseInt(reminderInterval);
    if (isNaN(interval) || interval <= 0) {
      Alert.alert('Invalid Interval', 'Please enter a valid reminder interval in minutes');
      return;
    }
    updateSettings({ reminderInterval: interval });
    Alert.alert('Success', 'Reminder interval updated successfully');
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="today-outline" size={24} color={WATER_COLORS.primary} />
            <Text style={styles.sectionTitle}>Daily Goal</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Target Amount (ml)</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={dailyGoal}
                onChangeText={setDailyGoal}
                keyboardType="numeric"
                placeholder="2000"
                placeholderTextColor={WATER_COLORS.textLight}
              />
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveGoal}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.hint}>Recommended: 2000-3000 ml per day</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="notifications-outline" size={24} color={WATER_COLORS.primary} />
            <Text style={styles.sectionTitle}>Reminders</Text>
          </View>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <Text style={styles.label}>Enable Reminders</Text>
              <Switch
                value={settings.reminderEnabled}
                onValueChange={(value) => updateSettings({ reminderEnabled: value })}
                trackColor={{ false: WATER_COLORS.light, true: WATER_COLORS.primary }}
                thumbColor="#fff"
              />
            </View>
            
            {settings.reminderEnabled && (
              <>
                <View style={styles.divider} />
                <Text style={styles.label}>Reminder Interval (minutes)</Text>
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    value={reminderInterval}
                    onChangeText={setReminderInterval}
                    keyboardType="numeric"
                    placeholder="120"
                    placeholderTextColor={WATER_COLORS.textLight}
                  />
                  <TouchableOpacity style={styles.saveButton} onPress={handleSaveReminder}>
                    <Text style={styles.saveButtonText}>Save</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.hint}>Get reminded every {settings.reminderInterval} minutes</Text>
              </>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="time-outline" size={24} color={WATER_COLORS.primary} />
            <Text style={styles.sectionTitle}>Schedule</Text>
          </View>
          <View style={styles.card}>
            <View style={styles.scheduleRow}>
              <Text style={styles.label}>Start Time</Text>
              <Text style={styles.timeText}>{settings.reminderStartTime}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.scheduleRow}>
              <Text style={styles.label}>End Time</Text>
              <Text style={styles.timeText}>{settings.reminderEndTime}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="water-outline" size={24} color={WATER_COLORS.primary} />
            <Text style={styles.sectionTitle}>About</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.aboutText}>
              Stay hydrated and healthy with our water tracking app. Track your daily water intake, set reminders, and achieve your hydration goals!
            </Text>
            <View style={styles.divider} />
            <Text style={styles.versionText}>Version 1.0.0</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: WATER_COLORS.background, paddingHorizontal: 20 },
  section: { marginTop: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: WATER_COLORS.text, marginLeft: 8 },
  card: { backgroundColor: WATER_COLORS.cardBg, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 3 },
  label: { fontSize: 16, color: WATER_COLORS.text, marginBottom: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderColor: WATER_COLORS.light, borderRadius: 12, padding: 12, fontSize: 16, color: WATER_COLORS.text, marginRight: 12 },
  saveButton: { backgroundColor: WATER_COLORS.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
  saveButtonText: { color: '#fff', fontWeight: '600' },
  hint: { fontSize: 12, color: WATER_COLORS.textLight, marginTop: 8 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  divider: { height: 1, backgroundColor: WATER_COLORS.light, marginVertical: 12 },
  scheduleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timeText: { fontSize: 16, color: WATER_COLORS.primary, fontWeight: '600' },
  aboutText: { fontSize: 14, color: WATER_COLORS.text, lineHeight: 20 },
  versionText: { fontSize: 12, color: WATER_COLORS.textLight, textAlign: 'center' },
});
