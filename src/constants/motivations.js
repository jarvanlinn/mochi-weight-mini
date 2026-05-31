export const MOTIVATIONS = [
  'Small steps count. ✨',
  'Your trend matters more than today\'s number.',
  'Be kind to your body today.',
  'Progress, not perfection.',
  'Every logged day is a win. 🌸',
  'You\'re doing better than you think.',
  'Consistency is your superpower.',
  'Trust the process, enjoy the journey.',
  'Today\'s effort is tomorrow\'s result.',
  'You deserve to feel good in your body.',
  'The scale is one data point, not your worth.',
  'Gentle and steady wins the race. 🍡',
  'Zoom out — the trend is your truth.',
  'Celebrate every small milestone.',
  'Your body is working hard for you. 💕',
  'Focus on how you feel, not just the number.',
  'One day at a time, one gram at a time.',
  'You are more than a number. Keep going. 🌷',
];

export const getDailyMotivation = () => {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now - new Date(now.getFullYear(), 0, 0)) / 86400000
  );
  return MOTIVATIONS[dayOfYear % MOTIVATIONS.length];
};
