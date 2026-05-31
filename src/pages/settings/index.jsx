import React, { useState } from 'react';
import Taro, { useDidShow } from '@tarojs/taro';
import { View, Text, ScrollView, Switch } from '@tarojs/components';
import { COLORS } from '../../constants/colors';
import { getEntries, getSettings, saveSettings, clearAllData } from '../../utils/storage';
import { entriesToCSV } from '../../utils/helpers';

export default function SettingsPage() {
  const [settings,    setSettings]    = useState({ unit: 'kg' });
  const [entryCount,  setEntryCount]  = useState(0);

  const loadData = () => {
    setSettings(getSettings());
    setEntryCount(getEntries().length);
  };
  useDidShow(loadData);

  const toggleUnit = () => {
    const updated = saveSettings({ unit: settings.unit === 'kg' ? 'lbs' : 'kg' });
    setSettings(updated);
  };

  const exportCSV = () => {
    const entries = getEntries();
    if (!entries.length) { Taro.showToast({ title: '暂无数据', icon: 'none' }); return; }
    const csv = entriesToCSV(entries, settings.unit);
    Taro.setClipboardData({
      data: csv,
      success: () => Taro.showToast({ title: '已复制到剪贴板', icon: 'success', duration: 2000 }),
    });
  };

  const confirmClear = () => {
    Taro.showModal({
      title: '清空所有数据',
      content: '将永久删除所有体重记录和设置，无法恢复。',
      confirmText: '确认清空', confirmColor: '#C0666A',
      success: ({ confirm }) => {
        if (confirm) {
          clearAllData(); loadData();
          Taro.showToast({ title: '已清空', icon: 'success' });
        }
      },
    });
  };

  return (
    <ScrollView scrollY style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <Text style={{ fontSize: 24, fontWeight: '900', color: COLORS.text, padding: '20px 20px 12px' }}>设置 ⚙️</Text>

      <Section title="偏好设置">
        <Row label="单位" sub={settings.unit === 'kg' ? '千克 (kg)' : '磅 (lbs)'}>
          <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 14, color: settings.unit === 'kg' ? COLORS.primaryDeep : COLORS.textMuted, fontWeight: settings.unit === 'kg' ? '700' : '400' }}>kg</Text>
            <Switch checked={settings.unit === 'lbs'} onChange={toggleUnit}
              color={COLORS.primaryDeep} style={{ transform: 'scale(0.85)' }} />
            <Text style={{ fontSize: 14, color: settings.unit === 'lbs' ? COLORS.primaryDeep : COLORS.textMuted, fontWeight: settings.unit === 'lbs' ? '700' : '400' }}>lbs</Text>
          </View>
        </Row>
      </Section>

      <Section title="数据管理">
        <Row label="已记录" sub={`${entryCount} 条体重记录`} />
        <ActionRow icon="📋" label="导出 CSV" sub="复制到剪贴板（可粘贴到 Excel）" color={COLORS.primaryDeep} onTap={exportCSV} />
        <ActionRow icon="🗑️" label="清空所有数据" sub="删除所有记录和设置" color="#C0666A" onTap={confirmClear} last />
      </Section>

      <Section title="关于">
        <Row label="应用" sub="MochiWeight" />
        <Row label="版本" sub="1.0.0" />
        <Row label="理念" sub="Track the trend, not the noise." last />
      </Section>

      <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 20px 40px', gap: 6 }}>
        <Text style={{ fontSize: 16, color: COLORS.textSub }}>🍡 用心打造</Text>
        <Text style={{ fontSize: 12, color: COLORS.textMuted, textAlign: 'center', lineHeight: '18px' }}>
          数据仅存储在你的设备上，完全私密。
        </Text>
      </View>

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

function Section({ title, children }) {
  return (
    <View style={{ backgroundColor: COLORS.bgCard, borderRadius: 20, paddingLeft: 20, paddingRight: 20, paddingTop: 16, paddingBottom: 4, margin: '0 20px 14px', boxShadow: `0 4px 12px ${COLORS.shadow}` }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.textSub, letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 12 }}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, sub, children, last }) {
  return (
    <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', paddingTop: 12, paddingBottom: 12, borderBottom: last ? 'none' : `1px solid ${COLORS.border}`, gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, color: COLORS.text, fontWeight: '600' }}>{label}</Text>
        {sub && <Text style={{ fontSize: 13, color: COLORS.textSub, marginTop: 2 }}>{sub}</Text>}
      </View>
      {children}
    </View>
  );
}

function ActionRow({ icon, label, sub, color, onTap, last }) {
  return (
    <View onClick={onTap} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', paddingTop: 12, paddingBottom: 12, borderBottom: last ? 'none' : `1px solid ${COLORS.border}`, gap: 12 }}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, color: color || COLORS.text, fontWeight: '600' }}>{label}</Text>
        {sub && <Text style={{ fontSize: 13, color: COLORS.textSub, marginTop: 2 }}>{sub}</Text>}
      </View>
    </View>
  );
}
