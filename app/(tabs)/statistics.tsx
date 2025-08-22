import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons'; // updated
import StatCard from '@/components/StatCard';
import { useWater } from '@/hooks/water-context';
import { WATER_COLORS } from '@/constants/water';
import { DailyRecord } from '@/types/water';

export default function StatisticsScreen() {
  const { allRecords, getStatistics } = useWater();
  const stats = getStatistics();

  const getWeekData = (): { day: string; amount: number; goal: number }[] => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weekData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const record = allRecords.find(r => r.date === dateStr);
      
      weekData.push({
        day: days[date.getDay()],
        amount: record?.totalAmount || 0,
        goal: record?.goalAmount || 2000,
      });
    }

    return weekData;
  };

  const weekData = getWeekData();
  const maxAmount = Math.max(...weekData.map(d => Math.max(d.amount, d.goal)));

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.statsGrid}>
          <StatCard
            title="Weekly Average"
            value={stats.weeklyAverage}
            unit="ml"
            icon={<Ionicons name="trending-up-outline" size={20} color={WATER_COLORS.primary} />}
            color={WATER_COLORS.primary}
          />
          <StatCard
            title="Current Streak"
            value={stats.currentStreak}
            unit="days"
            icon={<Ionicons name="trophy-outline" size={20} color={WATER_COLORS.success} />}
            color={WATER_COLORS.success}
          />
        </View>

        <View style={styles.statsGrid}>
          <StatCard
            title="Monthly Average"
            value={stats.monthlyAverage}
            unit="ml"
            icon={<Ionicons name="calendar-outline" size={20} color={WATER_COLORS.secondary} />}
            color={WATER_COLORS.secondary}
          />
          <StatCard
            title="Best Streak"
            value={stats.bestStreak}
            unit="days"
            icon={<Ionicons name="bar-chart-outline" size={20} color={WATER_COLORS.warning} />}
            color={WATER_COLORS.warning}
          />
        </View>

        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.chart}>
            {weekData.map((data, index) => (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.barGoal,
                      {
                        height: maxAmount > 0 ? (data.goal / maxAmount) * 150 : 0,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.bar,
                      {
                        height: maxAmount > 0 ? (data.amount / maxAmount) * 150 : 0,
                        backgroundColor: data.amount >= data.goal ? WATER_COLORS.success : WATER_COLORS.primary,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{data.day}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Recent History</Text>
          {allRecords.slice(0, 7).map((record: DailyRecord) => {
            const date = new Date(record.date);
            const percentage = Math.round((record.totalAmount / record.goalAmount) * 100);
            
            return (
              <View key={record.date} style={styles.historyItem}>
                <View>
                  <Text style={styles.historyDate}>
                    {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </Text>
                  <Text style={styles.historyAmount}>
                    {record.totalAmount} / {record.goalAmount} ml
                  </Text>
                </View>
                <View style={[styles.historyBadge, { 
                  backgroundColor: percentage >= 100 ? WATER_COLORS.success : WATER_COLORS.light 
                }]}>
                  <Text style={[styles.historyPercentage, {
                    color: percentage >= 100 ? '#fff' : WATER_COLORS.text
                  }]}>
                    {percentage}%
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: WATER_COLORS.background, paddingHorizontal: 20 },
  statsGrid: { flexDirection: 'row', gap: 12, marginTop: 20 },
  chartSection: { marginTop: 30 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: WATER_COLORS.text, marginBottom: 16 },
  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', backgroundColor: WATER_COLORS.cardBg, borderRadius: 16, padding: 20, height: 200, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 3 },
  barContainer: { flex: 1, alignItems: 'center' },
  barWrapper: { width: 30, height: 150, justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: 20, borderRadius: 10, position: 'absolute', bottom: 0 },
  barGoal: { width: 30, backgroundColor: WATER_COLORS.light, borderRadius: 15, position: 'absolute', bottom: 0 },
  barLabel: { fontSize: 12, color: WATER_COLORS.textLight, marginTop: 8 },
  recentSection: { marginTop: 30, marginBottom: 30 },
  historyItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: WATER_COLORS.cardBg, borderRadius: 12, padding: 16, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
  historyDate: { fontSize: 14, fontWeight: '600', color: WATER_COLORS.text },
  historyAmount: { fontSize: 12, color: WATER_COLORS.textLight, marginTop: 4 },
  historyBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  historyPercentage: { fontSize: 14, fontWeight: 'bold' },
});
