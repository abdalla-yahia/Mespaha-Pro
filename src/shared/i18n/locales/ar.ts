export const ar = {
  translation: {
    app: {
      name: 'المسبحة',
      tagline: 'من الذاكرين الله كثيرًا والذاكرات',
    },
    nav: {
      home: 'الرئيسية',
      moshaf: 'المصحف',
      films: 'الأفلام',
    },
    home: {
      title: 'المسبحة',
      subtitle: 'مواقيت الصلاة • مسبحة • مصحف • إذاعات • أفلام',
    },
    common: {
      loading: 'جارٍ التحميل…',
      retry: 'إعادة المحاولة',
      error: 'حدث خطأ، حاول مجددًا.',
      dismiss: 'إغلاق التنبيه',
      underConstruction: 'هذه الصفحة قيد البناء.',
      language: {
        label: 'اللغة',
        switchToEnglish: 'التبديل إلى الإنجليزية',
        switchToArabic: 'التبديل إلى العربية',
      },
    },
    notFound: {
      title: 'الصفحة غير موجودة',
      body: 'الرابط الذي فتحته غير موجود، جرّب العودة للرئيسية.',
      backHome: 'العودة للرئيسية',
    },
  },
} as const;

export type ArResources = typeof ar;
