import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons'; // updated
import CircularProgress from '@/components/CircularProgress';
import WaterButton from '@/components/WaterButton';
import EntryItem from '@/components/EntryItem';
import { useWater } from '@/hooks/water-context';
import { WATER_AMOUNTS, ACHIEVEMENT_LEVELS } from '@/constants/water';

export default function HydrationScreen() {
  const { todayRecord, percentage, addWater, removeEntry, isLoading, currentColors } = useWater();
  const [customModalVisible, setCustomModalVisible] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const styles = createStyles(currentColors);

  const handleAddCustom = () => {
    const amount = parseInt(customAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount in ml');
      return;
    }
    addWater(amount, 'custom');
    setCustomAmount('');
    setCustomModalVisible(false);
  };

  const getAchievementLevel = () => {
    return ACHIEVEMENT_LEVELS.find(level => percentage >= level.min && percentage < level.max) || ACHIEVEMENT_LEVELS[0];
  };

  const achievementLevel = getAchievementLevel();

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={currentColors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={currentColors.primary} />
        }
      >
        <View style={styles.progressSection} collapsable={false}>
          <CircularProgress
            percentage={percentage}
            current={todayRecord.totalAmount}
            goal={todayRecord.goalAmount}
          />
          <View style={[styles.achievementBadge, { backgroundColor: achievementLevel.color }]} collapsable={false}>
            <Text style={styles.achievementText}>{achievementLevel.label}</Text>
          </View>
        </View>

        <View style={styles.quickAddSection} collapsable={false}>
          <Text style={styles.sectionTitle}>Quick Add</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.buttonsRow}>
            <WaterButton
              amount={WATER_AMOUNTS.glass}
              label="Glass"
              onPress={() => addWater(WATER_AMOUNTS.glass, 'glass')}
              icon={<Ionicons name="wine-outline" size={28} color={currentColors.primary} />}
              testID="glass-button"
            />
            <View style={styles.buttonSpacer} collapsable={false} />
            <WaterButton
              amount={WATER_AMOUNTS.bottle}
              label="Bottle"
              onPress={() => addWater(WATER_AMOUNTS.bottle, 'bottle')}
              icon={<Ionicons name="water-outline" size={28} color={currentColors.primary} />}
              testID="bottle-button"
            />
           
            <View style={styles.buttonSpacer} collapsable={false} />
            <TouchableOpacity
              style={styles.customButton}
              onPress={() => setCustomModalVisible(true)}
              testID="custom-button"
            >
              <View style={styles.customButtonInner} collapsable={false}>
                <View style={styles.customIconContainer} collapsable={false}>
                  <Ionicons name="add-outline" size={28} color={currentColors.primary} />
                </View>
                <Text style={styles.customButtonText}>Custom</Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <View style={styles.todaySection} collapsable={false}>
          <Text style={styles.sectionTitle}>Today's Intake</Text>
          {todayRecord.entries.length === 0 ? (
            <View style={styles.emptyState} collapsable={false}>
              <Ionicons name="water-outline" size={48} color={currentColors.light} />
              <Text style={styles.emptyText}>No water logged yet</Text>
              <Text style={styles.emptySubtext}>Tap a button above to add water</Text>
            </View>
          ) : (
            <View collapsable={false}>
              {todayRecord.entries.slice().reverse().map((entry) => (
                <EntryItem key={entry.id} entry={entry} onRemove={removeEntry} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={customModalVisible}
        onRequestClose={() => setCustomModalVisible(false)}
      >
        <View style={styles.modalOverlay} collapsable={false}>
          <View style={styles.modalContent} collapsable={false}>
            <Text style={styles.modalTitle}>Add Custom Amount</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter amount in ml"
              placeholderTextColor={currentColors.textLight}
              keyboardType="numeric"
              value={customAmount}
              onChangeText={setCustomAmount}
              autoFocus
            />
            <View style={styles.modalButtons} collapsable={false}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setCustomModalVisible(false);
                  setCustomAmount('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.addButton]}
                onPress={handleAddCustom}
              >
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// --- styles remain unchanged ---
const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  scrollContent: { paddingBottom: 20 },
  progressSection: { alignItems: 'center', paddingVertical: 30 },
  achievementBadge: { marginTop: 20, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20 },
  achievementText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  quickAddSection: { paddingHorizontal: 20, marginBottom: 30 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 16 },
  buttonsRow: { flexDirection: 'row' },
  buttonSpacer: { width: 12 },
  customButton: { marginLeft: 12 },
  customButtonInner: { backgroundColor: colors.cardBg, borderRadius: 20, padding: 16, alignItems: 'center', width: 100, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3.84, elevation: 5 },
  customIconContainer: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.light, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  customButtonText: { fontSize: 12, color: colors.textLight },
  todaySection: { paddingHorizontal: 20 },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 16, color: colors.text, marginTop: 16 },
  emptySubtext: { fontSize: 14, color: colors.textLight, marginTop: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: colors.cardBg, borderRadius: 20, padding: 24, width: '80%', maxWidth: 300 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: colors.light, borderRadius: 12, padding: 12, fontSize: 16, color: colors.text, marginBottom: 20 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  modalButton: { flex: 1, padding: 12, borderRadius: 12, alignItems: 'center' },
  cancelButton: { backgroundColor: colors.light, marginRight: 8 },
  cancelButtonText: { color: colors.text, fontWeight: '600' },
  addButton: { backgroundColor: colors.primary, marginLeft: 8 },
  addButtonText: { color: '#fff', fontWeight: '600' },
});
