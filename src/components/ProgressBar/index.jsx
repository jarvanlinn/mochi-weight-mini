import React from 'react';
import { View } from '@tarojs/components';
import { COLORS } from '../../constants/colors';

export default function ProgressBar({ percent }) {
  const pct = Math.min(100, Math.max(0, percent || 0));
  return (
    <View style={s.track}>
      <View style={{ ...s.fill, width: `${pct}%` }} />
    </View>
  );
}

const s = {
  track: {
    height: 10,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 4,
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.primaryDeep,
    borderRadius: 10,
    transition: 'width 0.6s ease',
  },
};
