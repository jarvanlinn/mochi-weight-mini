import React, { useEffect } from 'react';
import Taro, { useReady } from '@tarojs/taro';
import { Canvas, View, Text } from '@tarojs/components';
import { COLORS } from '../../constants/colors';
import { calculate7DayMA, toDisplayWeight, formatShortDate } from '../../utils/helpers';

const CANVAS_ID = 'mochiChart';

export default function WeightChart({ entries, unit }) {
  const draw = () => {
    if (!entries || entries.length < 2) return;

    const sys = Taro.getSystemInfoSync();
    const W = sys.windowWidth - 64;
    const H = 180;

    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    const visible = sorted.slice(-14);
    const maAll = calculate7DayMA(sorted);
    const maVisible = maAll.slice(-14);

    const actual = visible.map(e => toDisplayWeight(e.weight, unit));
    const ma     = maVisible.map(v => toDisplayWeight(v, unit));

    const all = [...actual, ...ma];
    const minV = Math.min(...all) - 0.5;
    const maxV = Math.max(...all) + 0.5;
    const range = maxV - minV || 1;

    const pL = 8, pR = 8, pT = 10, pB = 10;
    const cW = W - pL - pR;
    const cH = H - pT - pB;
    const n  = visible.length;

    const toX = i => pL + (n > 1 ? (i / (n - 1)) * cW : cW / 2);
    const toY = v => pT + cH - ((v - minV) / range) * cH;

    const ctx = Taro.createCanvasContext(CANVAS_ID);

    // Background
    ctx.setFillStyle('#FFFFFF');
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.setStrokeStyle('#F5E6EA');
    ctx.setLineWidth(0.5);
    for (let i = 0; i <= 3; i++) {
      const y = pT + (i / 3) * cH;
      ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(pL + cW, y); ctx.stroke();
    }

    // MA line
    ctx.setStrokeStyle('#D97B96');
    ctx.setLineWidth(1.5);
    ctx.beginPath();
    ma.forEach((v, i) => i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v)));
    ctx.stroke();

    // Actual line
    ctx.setStrokeStyle('#F2A0B8');
    ctx.setLineWidth(2.5);
    ctx.beginPath();
    actual.forEach((v, i) => i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v)));
    ctx.stroke();

    // Dots
    actual.forEach((v, i) => {
      ctx.setFillStyle('#F2A0B8');
      ctx.beginPath(); ctx.arc(toX(i), toY(v), 3.5, 0, Math.PI * 2); ctx.fill();
    });

    // X-axis labels (every 2nd)
    ctx.setFillStyle('#9B8A91');
    ctx.setFontSize(10);
    visible.forEach((e, i) => {
      if (i % 2 === 0 || i === n - 1) {
        ctx.fillText(formatShortDate(e.date), toX(i) - 8, H - 1);
      }
    });

    ctx.draw();
  };

  useReady(() => setTimeout(draw, 80));
  useEffect(() => { setTimeout(draw, 80); }, [entries, unit]);

  if (!entries || entries.length < 2) {
    return (
      <View style={{ padding: 20, textAlign: 'center', backgroundColor: COLORS.bgSoft, borderRadius: 12 }}>
        <Text style={{ color: COLORS.textSub, fontSize: 14 }}>Log at least 2 days to see your trend ✨</Text>
      </View>
    );
  }

  const sys = Taro.getSystemInfoSync();
  const W = sys.windowWidth - 64;

  return (
    <View>
      <Canvas canvasId={CANVAS_ID} style={{ width: `${W}px`, height: '180px' }} />
      <View style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 8 }}>
        {[['#F2A0B8','Daily'], ['#D97B96','7-day avg']].map(([color, label]) => (
          <View key={label} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: color }} />
            <Text style={{ fontSize: 12, color: COLORS.textSub }}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
