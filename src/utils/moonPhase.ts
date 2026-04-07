// src/utils/moonPhase.ts
// +++ أضيف بناءً على طلبك +++

export interface IMoonPhase {
  name: string;
  nameAr: string;
  icon: string;
  illumination: number;
  angle: number;
}

export function getMoonPhase(date: Date): IMoonPhase {
  const knownNewMoon = new Date("2000-01-06");
  const diffDays = (date.getTime() - knownNewMoon.getTime()) / 86400000;
  const cycle = 29.53059;
  const phase = ((diffDays % cycle) + cycle) % cycle;
  const illumination = Math.abs(Math.sin((phase / cycle) * Math.PI));

  let name = "New Moon";
  let nameAr = "محاق";
  let angle = 0;

  if (phase < 1.84) { name = "New Moon"; nameAr = "محاق"; }
  else if (phase < 5.53) { name = "Waxing Crescent"; nameAr = "هلال متزايد"; angle = 45; }
  else if (phase < 9.22) { name = "First Quarter"; nameAr = "تربيع أول"; angle = 90; }
  else if (phase < 12.91) { name = "Waxing Gibbous"; nameAr = "أحدب متزايد"; angle = 135; }
  else if (phase < 16.61) { name = "Full Moon"; nameAr = "بدر"; angle = 180; }
  else if (phase < 20.30) { name = "Waning Gibbous"; nameAr = "أحدب متناقص"; angle = 225; }
  else if (phase < 23.99) { name = "Last Quarter"; nameAr = "تربيع أخير"; angle = 270; }
  else if (phase < 27.68) { name = "Waning Crescent"; nameAr = "هلال متناقص"; angle = 315; }
  else { name = "New Moon"; nameAr = "محاق"; }

  return { name, nameAr, icon: "🌙", illumination, angle };
}
