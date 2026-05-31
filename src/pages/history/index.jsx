import React, { useState } from 'react';
import Taro, { useDidShow } from '@tarojs/taro';
import { View, Text, ScrollView, Input, Textarea } from '@tarojs/components';
import { COLORS } from '../../constants/colors';
import { TAG_MAP } from '../../constants/tags';
import { getEntries, getSettings, saveEntry, updateEntry, deleteEntry } from '../../utils/storage';
import { formatWeight, formatDateDisplay, getTodayString, getMonthLabel, lbsToKg } from '../../utils/helpers';
import TagSelector from '../../components/TagSelector';

export default function HistoryPage() {
  const [entries,  setEntries]  = useState([]);
  const [settings, setSettings] = useState({ unit: 'kg' });
  const [panel,    setPanel]    = useState(null); // null | { mode:'edit'|'add', entry? }

  // form
  const [fWeight, setFWeight] = useState('');
  const [fDate,   setFDate]   = useState('');
  const [fNotes,  setFNotes]  = useState('');
  const [fTags,   setFTags]   = useState([]);

  const loadData = () => {
    setEntries(getEntries()); setSettings(getSettings());
  };
  useDidShow(loadData);

  const openEdit = (entry) => {
    setFWeight(settings.unit === 'lbs' ? (entry.weight * 2.20462).toFixed(1) : entry.weight.toFixed(1));
    setFDate(entry.date); setFNotes(entry.notes || ''); setFTags(entry.tags || []);
    setPanel({ mode: 'edit', entry });
  };

  const openAdd = () => {
    setFWeight(''); setFDate(getTodayString()); setFNotes(''); setFTags([]);
    setPanel({ mode: 'add' });
  };

  const handleDelete = (entry) => {
    Taro.showModal({
      title: '删除记录',
      content: `删除 ${formatDateDisplay(entry.date)}？`,
      confirmText: '删除', confirmColor: '#C0666A',
      success: ({ confirm }) => { if (confirm) { deleteEntry(entry.id); loadData(); } },
    });
  };

  const handleSave = () => {
    const raw = parseFloat(fWeight.replace(',', '.'));
    if (isNaN(raw) || raw < 20 || raw > 500) {
      Taro.showToast({ title: '请输入有效体重', icon: 'none' }); return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fDate)) {
      Taro.showToast({ title: '日期格式：YYYY-MM-DD', icon: 'none' }); return;
    }
    const weightKg = settings.unit === 'lbs' ? lbsToKg(raw) : raw;

    if (panel && panel.mode === 'edit') {
      updateEntry({ ...panel.entry, weight: weightKg, notes: fNotes, tags: fTags });
    } else {
      const existing = getEntries().find(e => e.date === fDate);
      if (existing) {
        updateEntry({ ...existing, weight: weightKg, notes: fNotes, tags: fTags });
      } else {
        saveEntry({ date: fDate, weight: weightKg, notes: fNotes, tags: fTags });
      }
    }
    setPanel(null); loadData();
    Taro.showToast({ title: '已保存 ✓', icon: 'success', duration: 1200 });
  };

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const grouped = sorted.reduce((acc, e) => {
    const m = getMonthLabel(e.date);
    (acc[m] = acc[m] || []).push(e); return acc;
  }, {});

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View style={s.topBar}>
        <Text style={s.title}>记录</Text>
        <View style={s.addBtn} onClick={openAdd}>
          <Text style={s.addBtnTxt}>+ 补记</Text>
        </View>
      </View>

      <ScrollView scrollY style={{ flex: 1 }}>
        {entries.length === 0 ? (
          <View style={{ padding: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <Text style={{ fontSize: 48 }}>📋</Text>
            <Text style={{ fontSize: 15, color: COLORS.textSub, textAlign: 'center', lineHeight: '24px' }}>
              暂无记录{'\n'}在首页开始打卡吧！
            </Text>
          </View>
        ) : (
          <View style={{ padding: '0 20px', paddingBottom: 120 }}>
            {Object.entries(grouped).map(([month, items]) => (
              <View key={month}>
                <Text style={s.monthLabel}>{month}</Text>
                {items.map(entry => (
                  <View key={entry.id} style={s.entryCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.entryDate}>{formatDateDisplay(entry.date)}</Text>
                      {entry.tags && entry.tags.length > 0 && (
                        <View style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                          {entry.tags.slice(0, 3).map(tid => {
                            const t = TAG_MAP[tid]; if (!t) return null;
                            return (
                              <View key={tid} style={{ backgroundColor: t.bg, paddingLeft: 8, paddingRight: 8, paddingTop: 3, paddingBottom: 3, borderRadius: 12 }}>
                                <Text style={{ fontSize: 11 }}>{t.label}</Text>
                              </View>
                            );
                          })}
                        </View>
                      )}
                      {!!entry.notes && <Text style={{ fontSize: 12, color: COLORS.textSub, marginTop: 2 }} numberOfLines={1}>{entry.notes}</Text>}
                    </View>
                    <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, marginLeft: 12 }}>
                      <Text style={s.entryWeight}>{formatWeight(entry.weight, settings.unit)}</Text>
                      <View style={{ display: 'flex', flexDirection: 'row', gap: 10 }}>
                        <View onClick={() => openEdit(entry)}>
                          <Text style={{ fontSize: 13, color: COLORS.primaryDeep }}>编辑</Text>
                        </View>
                        <View onClick={() => handleDelete(entry)}>
                          <Text style={{ fontSize: 13, color: '#C0666A' }}>删除</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Edit / Add panel */}
      {panel && (
        <View style={s.overlay} onClick={() => setPanel(null)}>
          <View style={s.sheet} onClick={e => e.stopPropagation()}>
            <Text style={s.sheetTitle}>{panel.mode === 'edit' ? '编辑记录' : '补记体重'}</Text>

            <Text style={s.fieldLabel}>日期 (YYYY-MM-DD)</Text>
            {panel.mode === 'add' ? (
              <Input style={s.fieldInput} value={fDate} onInput={e => setFDate(e.detail.value)} placeholder="2025-01-15" placeholderStyle={`color:${COLORS.textMuted}`} />
            ) : (
              <Text style={{ fontSize: 15, color: COLORS.text, fontWeight: '600', marginBottom: 14 }}>{formatDateDisplay(fDate)}</Text>
            )}

            <Text style={s.fieldLabel}>体重 ({settings.unit})</Text>
            <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bgSoft, borderRadius: 14, paddingLeft: 16, paddingRight: 16, paddingTop: 6, paddingBottom: 6, marginBottom: 14 }}>
              <Input style={{ flex: 1, fontSize: 36, fontWeight: '800', color: COLORS.text }} value={fWeight} onInput={e => setFWeight(e.detail.value)} type="digit" focus placeholder="0.0" placeholderStyle={`color:${COLORS.textMuted}`} />
              <Text style={{ fontSize: 16, color: COLORS.textSub }}>{settings.unit}</Text>
            </View>

            <Text style={s.fieldLabel}>备注标签</Text>
            <TagSelector selected={fTags} onChange={setFTags} />

            <Text style={[s.fieldLabel, { marginTop: 12 }]}>备注</Text>
            <Textarea style={s.notesInput} value={fNotes} onInput={e => setFNotes(e.detail.value)} placeholder="备注（可选）" placeholderStyle={`color:${COLORS.textMuted}`} />

            <View style={{ display: 'flex', flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <View style={s.cancelBtn} onClick={() => setPanel(null)}>
                <Text style={{ color: COLORS.textSub, fontSize: 15 }}>取消</Text>
              </View>
              <View style={s.saveBtn} onClick={handleSave}>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>保存 ✓</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const s = {
  topBar:     { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '20px 20px 8px' },
  title:      { fontSize: 24, fontWeight: '900', color: COLORS.text },
  addBtn:     { backgroundColor: COLORS.primaryLight, paddingLeft: 14, paddingRight: 14, paddingTop: 8, paddingBottom: 8, borderRadius: 20 },
  addBtnTxt:  { fontSize: 13, color: COLORS.primaryDeep, fontWeight: '700' },
  monthLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textSub, letterSpacing: '0.5px', textTransform: 'uppercase', marginTop: 20, marginBottom: 8 },
  entryCard:  { backgroundColor: COLORS.bgCard, borderRadius: 16, padding: 14, marginBottom: 8, display: 'flex', flexDirection: 'row', alignItems: 'center', boxShadow: `0 2px 8px ${COLORS.shadow}` },
  entryDate:  { fontSize: 14, fontWeight: '700', color: COLORS.text },
  entryWeight:{ fontSize: 18, fontWeight: '800', color: COLORS.text },
  overlay:    { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(74,63,68,0.3)', display: 'flex', alignItems: 'flex-end', zIndex: 100 },
  sheet:      { backgroundColor: COLORS.bgCard, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, width: '100%', maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box' },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 20, textAlign: 'center' },
  fieldLabel: { fontSize: 13, color: COLORS.textSub, marginBottom: 6 },
  fieldInput: { backgroundColor: COLORS.bgSoft, borderRadius: 12, padding: 12, fontSize: 16, color: COLORS.text, marginBottom: 14 },
  notesInput: { backgroundColor: COLORS.bgSoft, borderRadius: 12, padding: 12, fontSize: 14, color: COLORS.text, minHeight: 56, width: '100%', boxSizing: 'border-box' },
  saveBtn:    { flex: 2, backgroundColor: COLORS.primaryDeep, borderRadius: 14, paddingTop: 14, paddingBottom: 14, display: 'flex', justifyContent: 'center', alignItems: 'center' },
  cancelBtn:  { flex: 1, backgroundColor: COLORS.bgSoft, borderRadius: 14, paddingTop: 14, paddingBottom: 14, display: 'flex', justifyContent: 'center', alignItems: 'center' },
};
