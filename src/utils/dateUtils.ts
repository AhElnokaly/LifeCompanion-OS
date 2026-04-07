// +++ أضيف بناءً على طلبك +++
export const getHijriDate = (date: Date): string => {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  } catch (e) {
    return date.toLocaleDateString('ar-SA');
  }
};

export const getCopticDate = (date: Date): string => {
  // Simple Coptic date calculation
  // Coptic Epoch: August 29, 284 AD (Julian)
  const jd = getJulianDay(date);
  const copticEpoch = 1825029.5;
  const daysSinceEpoch = Math.floor(jd - copticEpoch);
  
  const copticYear = Math.floor((4 * daysSinceEpoch + 1463) / 1461);
  const daysInThisYear = daysSinceEpoch - Math.floor((1461 * copticYear - 1463) / 4);
  
  const copticMonth = Math.floor((daysInThisYear - 1) / 30) + 1;
  const copticDay = daysInThisYear - (copticMonth - 1) * 30;

  const copticMonths = [
    "توت", "بابة", "هاتور", "كيهك", "طوبة", "أمشير", 
    "برمهات", "برمودة", "بشنس", "بؤونة", "أبيب", "مسرى", "نسيء"
  ];

  // Adjust for leap years and edge cases
  const monthName = copticMonths[Math.min(copticMonth - 1, 12)] || "توت";
  const day = Math.max(1, Math.min(copticDay, 30));

  return `${day} ${monthName} ${copticYear}`;
};

function getJulianDay(date: Date): number {
  const time = date.getTime();
  const tzoffset = date.getTimezoneOffset();
  return (time / 86400000) - (tzoffset / 1440) + 2440587.5;
}
