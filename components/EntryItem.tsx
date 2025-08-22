import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // updated
import { WaterEntry } from '@/types/water';
import { useWater } from '@/hooks/water-context';

interface EntryItemProps {
  entry: WaterEntry;
  onRemove: (id: string) => void;
}

export default function EntryItem({ entry, onRemove }: EntryItemProps) {
  const { currentColors } = useWater();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const styles = createStyles(currentColors);

  const handleRemove = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onRemove(entry.id);
    });
  };

  const getIcon = () => {
    switch (entry.type) {
      case 'glass':
        return <Ionicons name="wine-outline" size={20} color={currentColors.primary} />;
      case 'bottle':
        return <Ionicons name="water-outline" size={20} color={currentColors.primary} />;
      case 'cup':
        return <Ionicons name="cafe-outline" size={20} color={currentColors.primary} />;
      default:
        return <Ionicons name="water-outline" size={20} color={currentColors.primary} />;
    }
  };

  const formatTime = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.iconContainer}>{getIcon()}</View>
      <View style={styles.content}>
        <Text style={styles.amount}>{entry.amount} ml</Text>
        <Text style={styles.time}>{formatTime(entry.timestamp)}</Text>
      </View>
      <TouchableOpacity onPress={handleRemove} style={styles.removeButton}>
        <Ionicons name="close" size={20} color={currentColors.textLight} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  content: { flex: 1 },
  amount: { fontSize: 16, fontWeight: '600', color: colors.text },
  time: { fontSize: 14, color: colors.textLight, marginTop: 2 },
  removeButton: { padding: 8 },
});
