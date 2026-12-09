export type TimeGreeting = 'Selamat pagi' | 'Selamat siang' | 'Selamat sore' | 'Selamat malam';

export function getTimeGreeting(hour: number): TimeGreeting {
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}
