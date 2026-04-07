import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Language = 'en' | 'ar';

interface TranslationState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'nav.day': 'Day',
    'nav.work': 'Work',
    'nav.add': 'Add',
    'nav.soul': 'Soul',
    'nav.wealth': 'Wealth',
    'calendar.gregorian': 'GREGORIAN',
    'calendar.hijri': 'HIJRI',
    'calendar.coptic': 'COPTIC',
    'calendar.month': 'MONTH',
    'calendar.week': 'WEEK',
    'calendar.day': 'DAY',
    'settings.language': 'Language',
    'settings.english': 'English',
    'settings.arabic': 'العربية',
    'header.goodMorning': 'Good Morning',
    'header.goodAfternoon': 'Good Afternoon',
    'header.goodEvening': 'Good Evening',
    'header.ready': 'Ready for today?',
    'header.today': 'Today',
    'header.synced': 'Synced',
    'header.focusPlaceholder': 'Set your daily focus...',
    'header.nextEvent': 'Next:',
    'header.noEvents': 'Free schedule',
    'tab.calendar.title': 'Your Day',
    'tab.calendar.subtitle': 'Calendar View',
    'tab.work.title': 'Work Mode',
    'tab.work.subtitle': 'Projects & Tasks',
    'tab.muslim.title': 'Spiritual Path',
    'tab.muslim.subtitle': 'Prayer & Habits',
    'tab.finance.title': 'Wealth Hub',
    'tab.finance.subtitle': 'Finance Tracker',
    'tab.settings.title': 'Settings',
    'tab.settings.subtitle': 'Preferences',
    'tab.default.title': 'Life Companion',
    'tab.default.subtitle': 'Personal OS',
    'week.noEvents': 'No events today',
    'prayer.fajr': 'Fajr',
    'prayer.dhuhr': 'Dhuhr',
    'prayer.asr': 'Asr',
    'prayer.maghrib': 'Maghrib',
    'prayer.isha': 'Isha',
    'prayer.next': 'Next Prayer',
    'quote.daily': 'Keep going, you are doing great.',
    'settings.title': 'Settings',
    'settings.account': 'Account',
    'settings.accountDesc': 'Sign in to sync across devices (Coming soon).',
    'settings.appearance': 'Appearance',
    'settings.appearanceDesc': 'Theme settings (Coming soon).',
    'settings.performance': 'System Performance',
    'settings.performanceDesc': 'Adjust visual effects based on your device\'s capabilities.',
    'settings.data': 'Data',
    'settings.dataDesc': 'Sync & Backup your local database.',
    'settings.export': 'Export JSON',
    'settings.import': 'Import JSON',
    'perf.lite': 'Lite',
    'perf.liteDesc': 'Max battery & speed. No effects.',
    'perf.balanced': 'Balanced',
    'perf.balancedDesc': 'Good visuals & performance.',
    'perf.high': 'High',
    'perf.highDesc': 'Full glassmorphism & animations.',
  },
  ar: {
    'nav.day': 'اليوم',
    'nav.work': 'العمل',
    'nav.add': 'إضافة',
    'nav.soul': 'الروح',
    'nav.wealth': 'المال',
    'calendar.gregorian': 'ميلادي',
    'calendar.hijri': 'هجري',
    'calendar.coptic': 'قبطي',
    'calendar.month': 'شهر',
    'calendar.week': 'أسبوع',
    'calendar.day': 'يوم',
    'settings.language': 'اللغة',
    'settings.english': 'English',
    'settings.arabic': 'العربية',
    'header.goodMorning': 'صباح الخير',
    'header.goodAfternoon': 'مساء الخير',
    'header.goodEvening': 'مساء الخير',
    'header.ready': 'مستعد لليوم؟',
    'header.today': 'اليوم',
    'header.synced': 'متزامن',
    'header.focusPlaceholder': 'حدد هدفك اليومي...',
    'header.nextEvent': 'القادم:',
    'header.noEvents': 'جدول فارغ',
    'tab.calendar.title': 'يومك',
    'tab.calendar.subtitle': 'التقويم',
    'tab.work.title': 'وضع العمل',
    'tab.work.subtitle': 'المشاريع والمهام',
    'tab.muslim.title': 'المسار الروحي',
    'tab.muslim.subtitle': 'الصلاة والعادات',
    'tab.finance.title': 'المركز المالي',
    'tab.finance.subtitle': 'تتبع المصروفات',
    'tab.settings.title': 'الإعدادات',
    'tab.settings.subtitle': 'التفضيلات',
    'tab.default.title': 'رفيق الحياة',
    'tab.default.subtitle': 'نظامك الشخصي',
    'week.noEvents': 'لا توجد أحداث اليوم',
    'prayer.fajr': 'الفجر',
    'prayer.dhuhr': 'الظهر',
    'prayer.asr': 'العصر',
    'prayer.maghrib': 'المغرب',
    'prayer.isha': 'العشاء',
    'prayer.next': 'الصلاة القادمة',
    'quote.daily': 'استمر، أنت تبلي بلاءً حسناً.',
    'settings.title': 'الإعدادات',
    'settings.account': 'الحساب',
    'settings.accountDesc': 'سجل الدخول للمزامنة عبر الأجهزة (قريباً).',
    'settings.appearance': 'المظهر',
    'settings.appearanceDesc': 'إعدادات المظهر (قريباً).',
    'settings.performance': 'أداء النظام',
    'settings.performanceDesc': 'ضبط التأثيرات المرئية بناءً على قدرات جهازك.',
    'settings.data': 'البيانات',
    'settings.dataDesc': 'مزامنة ونسخ احتياطي لقاعدة البيانات المحلية.',
    'settings.export': 'تصدير JSON',
    'settings.import': 'استيراد JSON',
    'perf.lite': 'خفيف',
    'perf.liteDesc': 'أقصى بطارية وسرعة. بدون تأثيرات.',
    'perf.balanced': 'متوازن',
    'perf.balancedDesc': 'مرئيات وأداء جيد.',
    'perf.high': 'عالي',
    'perf.highDesc': 'تأثيرات زجاجية وحركات كاملة.',
  }
};

export const useTranslation = create<TranslationState>()(
  persist(
    (set, get) => ({
      language: 'en',
      setLanguage: (lang) => {
        set({ language: lang });
        document.documentElement.dir = 'ltr'; // Force LTR to prevent layout flipping
        document.documentElement.lang = lang;
      },
      t: (key) => {
        const { language } = get();
        return translations[language][key] || key;
      }
    }),
    {
      name: 'language-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          document.documentElement.dir = 'ltr';
          document.documentElement.lang = state.language;
        }
      },
    }
  )
);
