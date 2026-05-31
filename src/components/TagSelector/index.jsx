import React from 'react';
import { ScrollView, View, Text } from '@tarojs/components';
import { TAGS } from '../../constants/tags';
import { COLORS } from '../../constants/colors';

export default function TagSelector({ selected = [], onChange }) {
  const toggle = (id) => {
    onChange(selected.includes(id)
      ? selected.filter(t => t !== id)
      : [...selected, id]);
  };

  return (
    <ScrollView scrollX style={{ marginVertical: 4 }}>
      <View style={{ display: 'flex', flexDirection: 'row', gap: 8, padding: '4px 2px' }}>
        {TAGS.map(tag => {
          const active = selected.includes(tag.id);
          return (
            <View
              key={tag.id}
              onClick={() => toggle(tag.id)}
              style={{
                paddingLeft: 12, paddingRight: 12, paddingTop: 7, paddingBottom: 7,
                borderRadius: 20,
                backgroundColor: active ? COLORS.primary : tag.bg,
                whiteSpace: 'nowrap',
              }}
            >
              <Text style={{ fontSize: 13, color: active ? '#fff' : COLORS.text, fontWeight: active ? '600' : '400' }}>
                {tag.label}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
