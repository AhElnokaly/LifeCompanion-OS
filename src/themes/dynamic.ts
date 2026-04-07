// src/themes/dynamic.ts
// +++ أضيف بناءً على طلبك +++

export type TPhaseKey = 'predawn' | 'fajr' | 'sunrise' | 'morning' | 'noon' | 'afternoon' | 'sunset' | 'dusk' | 'night';

export interface ISkyPhase {
  key: TPhaseKey;
  gradient: string;
  textColor: string;
  accentColor: string;
  sunPosition?: number; // degrees
  moonOpacity?: number;
  starCount: number;
  starOpacity: number;
}

export const SKY_PHASES: Record<TPhaseKey, ISkyPhase> = {
  predawn: {
    key: 'predawn',
    gradient: 'linear-gradient(to bottom, #0A0015, #1A0040)',
    textColor: '#FFFFFF',
    accentColor: '#38BDF8',
    moonOpacity: 0.8,
    starCount: 140,
    starOpacity: 1,
  },
  fajr: {
    key: 'fajr',
    gradient: 'linear-gradient(to bottom, #1A0A2E, #C06080)',
    textColor: '#FFFFFF',
    accentColor: '#F472B6',
    moonOpacity: 0.4,
    starCount: 140,
    starOpacity: 0.4,
  },
  sunrise: {
    key: 'sunrise',
    gradient: 'linear-gradient(to bottom, #FF4500, #87CEEB)',
    textColor: '#FFFFFF',
    accentColor: '#FBBF24',
    sunPosition: 5,
    starCount: 0,
    starOpacity: 0,
  },
  morning: {
    key: 'morning',
    gradient: 'linear-gradient(to bottom, #1E90FF, #B0E2FF)',
    textColor: '#FFFFFF',
    accentColor: '#FBBF24',
    sunPosition: 30,
    starCount: 0,
    starOpacity: 0,
  },
  noon: {
    key: 'noon',
    gradient: 'linear-gradient(to bottom, #0066CC, #87CEEB)',
    textColor: '#FFFFFF',
    accentColor: '#FBBF24',
    sunPosition: 90,
    starCount: 0,
    starOpacity: 0,
  },
  afternoon: {
    key: 'afternoon',
    gradient: 'linear-gradient(to bottom, #1565C0, #BBDEFB)',
    textColor: '#FFFFFF',
    accentColor: '#FBBF24',
    sunPosition: 60,
    starCount: 0,
    starOpacity: 0,
  },
  sunset: {
    key: 'sunset',
    gradient: 'linear-gradient(to bottom, #8B0000, #9C27B0)',
    textColor: '#FFFFFF',
    accentColor: '#FBBF24',
    sunPosition: 5,
    starCount: 0,
    starOpacity: 0,
  },
  dusk: {
    key: 'dusk',
    gradient: 'linear-gradient(to bottom, #1A0040, #CC5500)',
    textColor: '#FFFFFF',
    accentColor: '#38BDF8',
    moonOpacity: 0.3,
    starCount: 60,
    starOpacity: 0.6,
  },
  night: {
    key: 'night',
    gradient: 'linear-gradient(to bottom, #030010, #0D0050)',
    textColor: '#FFFFFF',
    accentColor: '#38BDF8',
    moonOpacity: 1,
    starCount: 140,
    starOpacity: 1,
  },
};

export const getSkyPhase = (date: Date): TPhaseKey => {
  const hour = date.getHours();
  const minute = date.getMinutes();
  const time = hour + minute / 60;

  if (time >= 3 && time < 5) return 'predawn';
  if (time >= 5 && time < 6) return 'fajr';
  if (time >= 6 && time < 7) return 'sunrise';
  if (time >= 7 && time < 12) return 'morning';
  if (time >= 12 && time < 15) return 'noon';
  if (time >= 15 && time < 18) return 'afternoon';
  if (time >= 18 && time < 19.5) return 'sunset';
  if (time >= 19.5 && time < 21) return 'dusk';
  return 'night';
};
