import React from 'react';
import { View, Text } from '@tarojs/components';
import { COLORS } from '../../constants/colors';

export default function StatsCard({ icon, label, value }) {
  return (
    <View style={s.card}>
      <Text style={s.icon}>{icon}</Text>
      <Text style={s.value}>{value}</Text>
      <Text style={s.label}>{label}</Text>
    </View>
  );
}

const s = {
  card: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxShadow: `0 4px 12px ${COLORS.shadow}`,
  },
  icon:  { fontSize: 22, marginBottom: 6 },
  value: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  label: { fontSize: 12, color: COLORS.textSub, marginTop: 4 },
};
