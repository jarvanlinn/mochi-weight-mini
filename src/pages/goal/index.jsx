import React, { useState } from 'react';
import Taro, { useDidShow } from '@tarojs/taro';
import { View, Text, ScrollView, Input } from '@tarojs/components';
import { COLORS } from '../../constants/colors';
import { getEntries, getSettings, saveSettings } from '../../utils/storage';
import { formatWeight, formatDateDisplay, calcBMI, bmiCategory, getProgressPercent, lbsToKg } from '../../utils/helpers';

export default function GoalPage() {
  const [settings, setSettings] = useState({ unit: 'kg' });
  const [entries,  setEntries]  = useState([]);
  const [goalInput,   setGoalInput]   = useState('');
  const [dateInput,   setDateInput]   = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [startInput,  setStartInput]  = useState('');
  const [saved, setSaved] = useState(false);

  const loadData = () => {
    const s = getSettings();
    const e = getEntries();
    setSettings(s); setEntries(e);
    const unit = s.unit;
    if (s.goalWeight)  setGoalInput(unit === 'lbs' ? (s.goalWeight * 2.20462).toFixed(1) : s.goalWeight.toFixed(1));
    if (s.goalDate)    setDateInput(s.goalDate);
    if (s.height)      setHeightInput(s.height.toString());
    if (s.startWeight) {
      setStartInput(unit === 'lbs' ? (s.startWeight * 2.20462).toFixed(1) : s.startWeight.toFixed(1));
    } else {
      const sorted = [...e].sort((a, b) => a.date.localeCompare(b.date));
      if (sorted.length) setStartInput(unit === 'lbs' ? (sorted[0].weight * 2.20462).toFixed(1) : sorted[0].weight.toFixed(1));
    }
  };
  useDidShow(loadData);

  const handleSave = () => {
    const rawGoal = parseFloat(goalInput.replace(',', '.'));
    if (goalInput && (isNaN(rawGoal) || rawGoal < 20 || rawGoal > 500)) {
      Taro.showToast({ title: '请输入有效目标体重', icon: 'none' }); return;
    }
    if (dateInput && !/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
      Taro.showToast({ title: '日期格式：YYYY-MM-DD', icon: 'none' }); return;
    }
    const unit = settings.unit;
    const goalKg  = goalInput ? (unit === 'lbs' ? lbsToKg(rawGoal) : rawGoal) : null;
    const rawStart = parseFloat(startInput.replace(',', '.'));
    const startKg = startInput && !isNaN(rawStart) ? (unit === 'lbs' ? lbsToKg(rawStart) : rawStart) : null;
    const rawH = parseFloat(heightInput);
    saveSettings({ goalWeight: goalKg, goalDate: dateInput || null, startWeight: startKg, height: !isNaN(rawH) ? rawH : null });
    setSaved(true); setTimeout(() => setSaved(false), 2000);
    loadData();
    Taro.showToast({ title: '已保存 ✓', icon: 'success', duration: 1200 });
  };

  const sorted   = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const currentKg = sorted.length > 0 ? sorted[sorted.length - 1].weight : null;
  const goalKg    = settings.goalWeight;
  const startKg   = settings.startWeight != null ? settings.startWeight : (sorted.length > 0 ? sorted[0].weight : null);
  const progress  = getProgressPercent(startKg, currentKg, goalKg);
  const bmi       = calcBMI(currentKg, settings.height);
  const bmiCat    = bmiCategory(parseFloat(bmi));
  const daysLeft  = goalKg && dateInput ? Math.ceil((new Date(dateInput) - new Date()) / 86400000) : null;
  const unit      = settings.unit;

  return (
    <ScrollView scrollY style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <Text style={{ fontSize: 24, fontWeight: '900', color: COLORS.text, padding: '20px 20px 12px' }}>目标 🎯</Text>

      {/* Snapshot */}
      {(currentKg != null || goalKg != null) && (
        <View style={{ ...card, display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Text style={{ fontSize: 26, fontWeight: '900', color: COLORS.text }}>{currentKg ? formatWeight(currentKg, unit) : '—'}</Text>
            <Text style={{ fontSize: 12, color: COLORS.textSub, marginTop: 4 }}>当前</Text>
          </View>
          <Text style={{ fontSize: 20, color: COLORS.textMuted, paddingBottom: 14 }}>→</Text>
          <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Text style={{ fontSize: 26, fontWeight: '900', color: COLORS.primaryDeep }}>{goalKg ? formatWeight(goalKg, unit) : '—'}</Text>
            <Text style={{ fontSize: 12, color: COLORS.textSub, marginTop: 4 }}>目标</Text>
          </View>
        </View>
      )}

      {goalKg != null && currentKg != null && (
        <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 10, margin: '0 20px 14px' }}>
          <View style={{ flex: 1, height: 10, backgroundColor: COLORS.primaryLight, borderRadius: 10, overflow: 'hidden' }}>
            <View style={{ height: '100%', width: `${Math.min(100, progress)}%`, backgroundColor: COLORS.primaryDeep, borderRadius: 10 }} />
          </View>
          <Text style={{ fontSize: 13, fontWeight: '800', color: COLORS.primaryDeep, width: 36 }}>{Math.round(progress)}%</Text>
        </View>
      )}

      {/* Form */}
      <View style={card}>
        <Text style={{ fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 16 }}>设置目标</Text>

        {[
          { label: `目标体重 (${unit})`, val: goalInput, set: setGoalInput, type: 'digit', placeholder: unit === 'kg' ? '例如 58' : '例如 128' },
          { label: '目标日期 (YYYY-MM-DD)', val: dateInput, set: setDateInput, type: 'text', placeholder: '例如 2025-09-01' },
          { label: `起始体重 (${unit})`, val: startInput, set: setStartInput, type: 'digit', placeholder: '自动读取首次记录' },
          { label: '身高 (cm)', val: heightInput, set: setHeightInput, type: 'digit', placeholder: '例如 163' },
        ].map(({ label, val, set, type, placeholder }) => (
          <View key={label} style={{ marginBottom: 14 }}>
            <Text style={{ fontSize: 13, color: COLORS.textSub, marginBottom: 6 }}>{label}</Text>
            <Input style={{ backgroundColor: COLORS.bgSoft, borderRadius: 12, padding: 12, fontSize: 16, color: COLORS.text }}
              value={val} onInput={e => set(e.detail.value)} type={type} placeholder={placeholder}
              placeholderStyle={`color:${COLORS.textMuted}`} />
          </View>
        ))}

        <View style={{ backgroundColor: COLORS.primaryDeep, borderRadius: 14, paddingTop: 14, paddingBottom: 14, display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 6 }} onClick={handleSave}>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{saved ? '已保存 ✓' : '保存目标'}</Text>
        </View>
      </View>

      {/* Info cards */}
      {daysLeft != null && (
        <View style={{ ...card, display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Text style={{ fontSize: 28 }}>📅</Text>
          <View>
            <Text style={{ fontSize: 17, fontWeight: '800', color: COLORS.text }}>{daysLeft > 0 ? `${daysLeft} 天` : '已过目标日期'}</Text>
            <Text style={{ fontSize: 12, color: COLORS.textSub, marginTop: 2 }}>{daysLeft > 0 ? `距 ${formatDateDisplay(dateInput)}` : '可以更新目标日期'}</Text>
          </View>
        </View>
      )}

      {bmi != null && (
        <View style={{ ...card, display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Text style={{ fontSize: 28 }}>📊</Text>
          <View>
            <Text style={{ fontSize: 17, fontWeight: '800', color: COLORS.text }}>BMI {bmi}</Text>
            <Text style={{ fontSize: 12, color: COLORS.textSub, marginTop: 2 }}>{bmiCat}</Text>
          </View>
        </View>
      )}

      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const card = { backgroundColor: COLORS.bgCard, borderRadius: 20, padding: 20, margin: '0 20px 14px', boxShadow: `0 4px 12px ${COLORS.shadow}` };
