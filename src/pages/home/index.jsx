import React, { useState } from 'react';
import Taro, { useDidShow } from '@tarojs/taro';
import { View, Text, ScrollView, Input, Textarea } from '@tarojs/components';
import { COLORS } from '../../constants/colors';
import { getDailyMotivation } from '../../constants/motivations';
import { TAG_MAP } from '../../constants/tags';
import { getEntries, getSettings, saveEntry, updateEntry } from '../../utils/storage';
import {
  formatWeight, getProgressPercent, getTodayString,
  formatDateDisplay, lbsToKg,
} from '../../utils/helpers';
import StatsCard    from '../../components/StatsCard';
import ProgressBar  from '../../components/ProgressBar';
import TagSelector  from '../../components/TagSelector';
import WeightChart  from '../../components/WeightChart';

export default function HomePage() {
  const [entries,  setEntries]  = useState([]);
  const [settings, setSettings] = useState({ unit: 'kg' });
  const [todayEntry, setTodayEntry] = useState(null);
  const [inputWeight, setInputWeight] = useState('');
  const [inputNotes,  setInputNotes]  = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  const motivation = getDailyMotivation();

  const loadData = () => {
    const e = getEntries();
    const s = getSettings();
    setEntries(e);
    setSettings(s);
    const today = getTodayString();
    setTodayEntry(e.find(x => x.date === today) || null);
  };

  useDidShow(loadData);

  const handleSave = () => {
    const raw = parseFloat(inputWeight.replace(',', '.'));
    if (isNaN(raw) || raw < 20 || raw > 500) {
      Taro.showToast({ title: '请输入有效体重（20-500）', icon: 'none' }); return;
    }
    const weightKg = settings.unit === 'lbs' ? lbsToKg(raw) : raw;
    const today = getTodayString();
    if (todayEntry && isEditing) {
      updateEntry({ ...todayEntry, weight: weightKg, notes: inputNotes, tags: selectedTags });
    } else {
      saveEntry({ date: today, weight: weightKg, notes: inputNotes, tags: selectedTags });
    }
    setIsEditing(false); setInputWeight(''); setInputNotes(''); setSelectedTags([]);
    loadData();
    Taro.showToast({ title: '已记录 ✨', icon: 'success', duration: 1500 });
  };

  const startEdit = () => {
    if (!todayEntry) return;
    setInputWeight(settings.unit === 'lbs'
      ? (todayEntry.weight * 2.20462).toFixed(1)
      : todayEntry.weight.toFixed(1));
    setInputNotes(todayEntry.notes || '');
    setSelectedTags(todayEntry.tags || []);
    setIsEditing(true);
  };

  // ── derived stats ───────────────────────────────────────
  const sorted   = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const currentKg = todayEntry ? todayEntry.weight : (sorted.length > 0 ? sorted[sorted.length - 1].weight : null);
  const goalKg    = settings.goalWeight;
  const startKg   = settings.startWeight != null ? settings.startWeight : (sorted.length > 0 ? sorted[0].weight : null);
  const last7     = sorted.slice(-7);
  const avg7Kg    = last7.length ? last7.reduce((s, e) => s + e.weight, 0) / last7.length : null;
  const weekChange = sorted.length >= 7 ? sorted[sorted.length - 1].weight - sorted[sorted.length - 7].weight : null;
  const progress  = getProgressPercent(startKg, currentKg, goalKg);
  const lostKg    = startKg != null && currentKg != null ? startKg - currentKg : null;
  const remainKg  = goalKg  != null && currentKg != null ? currentKg - goalKg  : null;
  const showForm  = !todayEntry || isEditing;
  const today     = getTodayString();

  return (
    <ScrollView scrollY style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.appName}>🍡 MochiWeight</Text>
        <Text style={s.motivation}>{motivation}</Text>
      </View>

      {/* Today card */}
      <View style={s.card}>
        <View style={s.cardHeader}>
          <Text style={s.cardTitle}>今日体重</Text>
          <Text style={s.dateTxt}>{formatDateDisplay(today)}</Text>
        </View>

        {showForm ? (
          <View style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <View style={s.weightRow}>
              <Input
                style={s.weightInput}
                value={inputWeight}
                onInput={e => setInputWeight(e.detail.value)}
                placeholder="0.0"
                placeholderStyle={`color:${COLORS.textMuted}`}
                type="digit"
                focus={isEditing}
              />
              <Text style={s.unitBadge}>{settings.unit}</Text>
            </View>
            <Text style={s.sectionLabel}>添加标签</Text>
            <TagSelector selected={selectedTags} onChange={setSelectedTags} />
            <Textarea
              style={s.notesInput}
              value={inputNotes}
              onInput={e => setInputNotes(e.detail.value)}
              placeholder="备注（可选）"
              placeholderStyle={`color:${COLORS.textMuted}`}
            />
            <View style={{ display: 'flex', flexDirection: 'row', gap: 10, marginTop: 4 }}>
              {isEditing && (
                <View style={s.cancelBtn} onClick={() => { setIsEditing(false); setInputWeight(''); }}>
                  <Text style={s.cancelBtnTxt}>取消</Text>
                </View>
              )}
              <View style={{ backgroundColor: COLORS.primaryDeep, borderRadius: 14, paddingTop: 14, paddingBottom: 14, flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }} onClick={handleSave}>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{isEditing ? '更新 ✓' : '记录体重 ✨'}</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <Text style={s.bigWeight}>{formatWeight(todayEntry.weight, settings.unit)}</Text>
            {todayEntry.tags && todayEntry.tags.length > 0 && (
              <View style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                {todayEntry.tags.map(tid => {
                  const t = TAG_MAP[tid]; if (!t) return null;
                  return (
                    <View key={tid} style={{ backgroundColor: t.bg, paddingLeft: 10, paddingRight: 10, paddingTop: 5, paddingBottom: 5, borderRadius: 16 }}>
                      <Text style={{ fontSize: 13 }}>{t.label}</Text>
                    </View>
                  );
                })}
              </View>
            )}
            {!!todayEntry.notes && <Text style={{ fontSize: 13, color: COLORS.textSub }}>📝 {todayEntry.notes}</Text>}
            <View onClick={startEdit} style={{ padding: '8px 20px' }}>
              <Text style={{ fontSize: 14, color: COLORS.primaryDeep, fontWeight: '700' }}>编辑今日记录</Text>
            </View>
          </View>
        )}
      </View>

      {/* Stats */}
      {currentKg != null && (
        <>
          <View style={s.statsRow}>
            <StatsCard icon="⚖️" label="当前" value={formatWeight(currentKg, settings.unit)} />
            <View style={{ width: 12 }} />
            <StatsCard icon="🎯" label="目标" value={goalKg ? formatWeight(goalKg, settings.unit) : '去设置 →'} />
          </View>
          <View style={s.statsRow}>
            <StatsCard icon="📉" label="已减"
              value={lostKg != null ? (lostKg >= 0 ? `-${formatWeight(Math.abs(lostKg), settings.unit)}` : `+${formatWeight(Math.abs(lostKg), settings.unit)}`) : '—'} />
            <View style={{ width: 12 }} />
            <StatsCard icon="🏁" label="距目标"
              value={remainKg != null ? (remainKg <= 0 ? '🎉 已达标！' : `-${formatWeight(remainKg, settings.unit)}`) : '—'} />
          </View>
        </>
      )}

      {/* Progress */}
      {goalKg != null && currentKg != null && (
        <View style={s.card}>
          <View style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={s.cardTitle}>目标进度</Text>
            <Text style={{ fontSize: 15, fontWeight: '800', color: COLORS.primaryDeep }}>{Math.round(progress)}%</Text>
          </View>
          <ProgressBar percent={progress} />
          {startKg != null && (
            <Text style={{ fontSize: 12, color: COLORS.textMuted, textAlign: 'right', marginTop: 4 }}>
              {formatWeight(startKg, settings.unit)} → {formatWeight(goalKg, settings.unit)}
            </Text>
          )}
        </View>
      )}

      {/* 7-day avg */}
      {avg7Kg != null && (
        <View style={s.card}>
          <Text style={{ ...s.cardTitle, display: 'block', marginBottom: 6 }}>7日均值</Text>
          <Text style={{ fontSize: 32, fontWeight: '800', color: COLORS.text, display: 'block', marginTop: 2 }}>
            {formatWeight(avg7Kg, settings.unit)}
          </Text>
          {weekChange != null && (
            <Text style={{ fontSize: 13, marginTop: 6, color: weekChange < 0 ? COLORS.success : COLORS.textSub, display: 'block' }}>
              {weekChange < 0 ? '↓ ' : '↑ '}{formatWeight(Math.abs(weekChange), settings.unit)} 较7天前
            </Text>
          )}
        </View>
      )}

      {/* Chart */}
      {sorted.length >= 2 && (
        <View style={s.card}>
          <Text style={s.cardTitle}>趋势</Text>
          <WeightChart entries={sorted} unit={settings.unit} />
        </View>
      )}

      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const s = {
  root:       { flex: 1, backgroundColor: COLORS.bg },
  header:     { padding: '28px 20px 12px', display: 'flex', flexDirection: 'column' },
  appName:    { fontSize: 26, fontWeight: '900', color: COLORS.text, display: 'block' },
  motivation: { fontSize: 14, color: COLORS.textSub, marginTop: 6, lineHeight: '22px', display: 'block' },
  card: {
    backgroundColor: COLORS.bgCard, borderRadius: 20, padding: 20, margin: '0 20px 14px',
    boxShadow: `0 4px 12px ${COLORS.shadow}`,
  },
  cardHeader: { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardTitle:  { fontSize: 15, fontWeight: '700', color: COLORS.text, display: 'block' },
  dateTxt:    { fontSize: 13, color: COLORS.textSub },
  weightRow:  { display: 'flex', flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bgSoft, borderRadius: 14, paddingLeft: 16, paddingRight: 16, paddingTop: 10, paddingBottom: 10 },
  weightInput:{ flex: 1, fontSize: 28, fontWeight: '800', color: COLORS.text, lineHeight: '36px' },
  unitBadge:  { fontSize: 16, color: COLORS.textSub, fontWeight: '600', marginLeft: 8 },
  sectionLabel: { fontSize: 13, color: COLORS.textSub },
  notesInput: { backgroundColor: COLORS.bgSoft, borderRadius: 12, padding: 12, fontSize: 14, color: COLORS.text, minHeight: 56, width: '100%', boxSizing: 'border-box' },
  saveBtn:    { backgroundColor: COLORS.primaryDeep, borderRadius: 14, paddingTop: 14, paddingBottom: 14, display: 'flex', justifyContent: 'center', alignItems: 'center' },
  saveBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
  cancelBtn:  { backgroundColor: COLORS.bgSoft, borderRadius: 14, paddingTop: 14, paddingBottom: 14, paddingLeft: 18, paddingRight: 18, display: 'flex', justifyContent: 'center', alignItems: 'center' },
  cancelBtnTxt: { color: COLORS.textSub, fontSize: 15 },
  bigWeight:  { fontSize: 40, fontWeight: '900', color: COLORS.text, letterSpacing: '1px' },
  statsRow:   { display: 'flex', flexDirection: 'row', margin: '0 20px 14px' },
};
