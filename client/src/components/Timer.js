import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Timer({ seconds, isActive, color }) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  const isLow = seconds <= 30;
  const isCritical = seconds <= 10;

  return (
    <View style={[
      s.container,
      isActive && s.active,
      isLow && s.low,
      isCritical && s.critical,
    ]}>
      <Text style={s.label}>{color === 'white' ? '♔' : '♚'}</Text>
      <Text style={[s.time, isCritical && s.timeRed]}>
        {mins}:{secs}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 8,
  },
  active: {
    borderColor: '#4CAF50',
    backgroundColor: '#1a2e1a',
  },
  low: {
    borderColor: '#FF9800',
    backgroundColor: '#2e1e0a',
  },
  critical: {
    borderColor: '#FF5252',
    backgroundColor: '#2e0a0a',
  },
  label: { fontSize: 20 },
  time: { fontSize: 28, fontWeight: 'bold', color: '#fff', fontVariant: ['tabular-nums'] },
  timeRed: { color: '#FF5252' },
});