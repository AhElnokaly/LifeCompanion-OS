// src/utils/copticConverter.ts
// +++ أضيف بناءً على طلبك +++

export interface ICopticDate {
  day: number;
  month: number;
  year: number;
  monthName: string;
  monthNameAr: string;
}

const COPTIC_MONTHS = [
  { en: "Thout", ar: "توت" },
  { en: "Paopi", ar: "بابة" },
  { en: "Hathor", ar: "هاتور" },
  { en: "Koiak", ar: "كيهك" },
  { en: "Tobi", ar: "طوبة" },
  { en: "Meshir", ar: "أمشير" },
  { en: "Paremhat", ar: "برمهات" },
  { en: "Parmouti", ar: "برمودة" },
  { en: "Pashons", ar: "بشنس" },
  { en: "Paoni", ar: "بؤونة" },
  { en: "Epip", ar: "أبيب" },
  { en: "Mesori", ar: "مسرى" },
  { en: "Nasie", ar: "نسيء" }
];

export function toCoptic(date: Date): ICopticDate {
  // Simple Coptic date calculation (Julian Day based)
  const jd = Math.floor(date.getTime() / 86400000) + 2440588;
  const copticEpoch = 1825029.5;
  const daysSinceEpoch = Math.floor(jd - copticEpoch);
  
  const copticYear = Math.floor((4 * daysSinceEpoch + 1463) / 1461);
  const daysInThisYear = daysSinceEpoch - Math.floor((1461 * copticYear - 1463) / 4);
  
  const copticMonth = Math.floor((daysInThisYear - 1) / 30) + 1;
  const copticDay = daysInThisYear - (copticMonth - 1) * 30;

  return {
    day: copticDay,
    month: copticMonth,
    year: copticYear,
    monthName: COPTIC_MONTHS[copticMonth - 1].en,
    monthNameAr: COPTIC_MONTHS[copticMonth - 1].ar
  };
}
