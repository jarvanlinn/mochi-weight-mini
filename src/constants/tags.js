export const TAGS = [
  { id: 'period',    label: '🩸 Period',     bg: '#FFE4ED' },
  { id: 'salty',     label: '🧂 Salty food', bg: '#FFF5DC' },
  { id: 'bad_sleep', label: '😴 Bad sleep',  bg: '#EDE8FF' },
  { id: 'workout',   label: '💪 Workout',    bg: '#E8F5ED' },
  { id: 'dehydrated',label: '💧 Dehydrated', bg: '#E0F0FF' },
  { id: 'cheat_day', label: '🍰 Cheat day',  bg: '#FFE8F0' },
];

export const TAG_MAP = Object.fromEntries(TAGS.map((t) => [t.id, t]));
