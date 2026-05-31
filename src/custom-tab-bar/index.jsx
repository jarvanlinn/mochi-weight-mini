import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Image } from '@tarojs/components';
import { COLORS } from '../constants/colors';

// Paths are relative to the compiled WXML file at dist/custom-tab-bar/index.wxml
// SVG files are copied to dist/assets/icons/ via the copy config
const ICON_PATH = (name) => `../assets/icons/${name}.svg`;

const TABS = [
  { path: '/pages/home/index',     label: '首页', icon: 'home' },
  { path: '/pages/history/index',  label: '记录', icon: 'history' },
  { path: '/pages/goal/index',     label: '目标', icon: 'goal' },
  { path: '/pages/settings/index', label: '设置', icon: 'settings' },
];

export default function CustomTabBar() {
  const [selected, setSelected] = useState(0);

  // Sync once on mount so the correct tab is highlighted on cold start
  useEffect(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 0) {
      const route = '/' + pages[pages.length - 1].route;
      const idx = TABS.findIndex(t => t.path === route);
      if (idx >= 0) setSelected(idx);
    }
  }, []);

  return (
    <View style={s.bar}>
      {TABS.map((tab, i) => {
        const active = i === selected;
        const iconSrc = active ? ICON_PATH(`${tab.icon}-active`) : ICON_PATH(tab.icon);
        return (
          <View
            key={tab.path}
            style={s.item}
            onClick={() => {
              setSelected(i);
              Taro.switchTab({ url: tab.path });
            }}
          >
            <Image
              src={iconSrc}
              style={s.iconImg}
              mode="aspectFit"
            />
            <Text style={{ ...s.label, color: active ? COLORS.primaryDeep : COLORS.textMuted, fontWeight: active ? '700' : '400' }}>
              {tab.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const s = {
  bar: {
    display: 'flex',
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    borderTop: `1px solid ${COLORS.border}`,
    paddingBottom: 'env(safe-area-inset-bottom)',
  },
  item: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 10,
    gap: 3,
  },
  iconImg: {
    width: 24,
    height: 24,
  },
  label: {
    fontSize: 11,
    letterSpacing: '0.3px',
  },
};
