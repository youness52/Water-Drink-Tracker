import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useWater } from '@/hooks/water-context';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CircularProgressProps {
  percentage: number;
  current: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
}

export default function CircularProgress({
  percentage,
  current,
  goal,
  size = 250,
  strokeWidth = 20,
}: CircularProgressProps) {
  const { currentColors } = useWater();
  const animatedValue = useRef(new Animated.Value(0)).current;
  const circleRef = useRef<any>(null);
  
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: percentage,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, [percentage, animatedValue]);

  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          <Circle
            stroke={currentColors.light}
            fill="none"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          {Platform.OS !== 'web' ? (
            <AnimatedCircle
              ref={circleRef}
              stroke={percentage >= 100 ? currentColors.success : currentColors.primary}
              fill="none"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          ) : (
            <Circle
              stroke={percentage >= 100 ? currentColors.success : currentColors.primary}
              fill="none"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference - (circumference * percentage) / 100}
              strokeLinecap="round"
            />
          )}
        </G>
      </Svg>
      <View style={styles.textContainer}>
        <Text style={styles.percentage}>{percentage}%</Text>
        <Text style={styles.amount}>{current} ml</Text>
        <Text style={styles.goal}>of {goal} ml</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  textContainer: {
    alignItems: 'center',
  },
  percentage: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#60A5FA',
  },
  amount: {
    fontSize: 24,
    fontWeight: '600',
    color: '#F1F5F9',
    marginTop: 4,
  },
  goal: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 4,
  },
});