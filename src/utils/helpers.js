// ── Unit conversion ───────────────────────────────────────

export const kgToLbs = (kg) => kg * 2.20462;
export const lbsToKg = (lbs) => lbs / 2.20462;

export const toDisplayWeight = (kg, unit) => {
  if (unit === 'lbs') return parseFloat(kgToLbs(kg).toFixed(1));
  return parseFloat(kg.toFixed(1));
};

export const formatWeight = (kg, unit) => {
  if (kg == null) return '—';
  const val = toDisplayWeight(kg, unit);
  return `${val} ${unit}`;
};

// ── Date helpers ──────────────────────────────────────────

export const getTodayString = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const formatDateDisplay = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[parseInt(m, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
};

export const formatShortDate = (dateStr) => {
  if (!dateStr) return '';
  const [, m, d] = dateStr.split('-');
  return `${parseInt(m, 10)}/${parseInt(d, 10)}`;
};

export const getMonthLabel = (dateStr) => {
  if (!dateStr) return '';
  const [y, m] = dateStr.split('-');
  const months = ['January','February','March','April','May','June',
    'July','August','September','October','November','December'];
  return `${months[parseInt(m, 10) - 1]} ${y}`;
};

// ── 7-day moving average ──────────────────────────────────
// entries must be sorted by date ascending; values stored in kg

export const calculate7DayMA = (entries) =>
  entries.map((_, idx) => {
    const start = Math.max(0, idx - 6);
    const window = entries.slice(start, idx + 1);
    return window.reduce((s, e) => s + e.weight, 0) / window.length;
  });

// ── Progress ──────────────────────────────────────────────

export const getProgressPercent = (startKg, currentKg, goalKg) => {
  if (startKg == null || currentKg == null || goalKg == null) return 0;
  if (startKg === goalKg) return 100;
  const pct = ((startKg - currentKg) / (startKg - goalKg)) * 100;
  return Math.min(100, Math.max(0, pct));
};

// ── BMI ───────────────────────────────────────────────────

export const calcBMI = (weightKg, heightCm) => {
  if (!weightKg || !heightCm) return null;
  const hm = heightCm / 100;
  return (weightKg / (hm * hm)).toFixed(1);
};

export const bmiCategory = (bmi) => {
  if (bmi == null) return '';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Healthy';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

// ── CSV export ────────────────────────────────────────────

export const entriesToCSV = (entries, unit) => {
  const header = `Date,Weight (${unit}),Notes,Tags`;
  const rows = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => {
      const w = unit === 'lbs' ? kgToLbs(e.weight).toFixed(1) : e.weight.toFixed(1);
      const notes = `"${(e.notes || '').replace(/"/g, '""')}"`;
      const tags = `"${(e.tags || []).join(', ')}"`;
      return `${e.date},${w},${notes},${tags}`;
    });
  return [header, ...rows].join('\n');
};
