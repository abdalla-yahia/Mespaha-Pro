// Arabic / English UI strings, copied from the modules' own i18n files
// (src/modules/*/i18n/ar.json + en.json). Tests match by regex across
// both languages so the same spec runs in the ar and en projects.
// NOTE: since the 2026-12-08 integration round the app has a runtime
// language switch (Header switcher + `?lang=` + localStorage `mespaha:lang`,
// see src/shared/i18n), so the en strings are live, not a contract.

export const STR = {
  home: {
    title: /المسبحة|Mespaha/i,
  },
  notFound: {
    title: /الصفحة غير موجودة|Page not found/i,
  },
  tasbih: {
    save: /حفظ|Save/i,
    restore: /استرجاع|Restore/i,
    newDhikr: /^الذكر$|^Dhikr$/i,
    reset: /تصفير العداد|Reset counter/i,
    confirmResetYes: /نعم|Yes/i,
    confirmResetNo: /خروج|Cancel/i,
    noSaved: /لا يوجد عدد محفوظ|No saved count/i,
    counterLabel: /عدّاد الذكر|Dhikr counter/i,
  },
  prayer: {
    title: /مواقيت الصلاة|Prayer Times/i,
    fajr: /الفجر|Fajr/i,
    sunrise: /الشروق|Sunrise/i,
    dhuhr: /الظهر|Dhuhr/i,
    asr: /العصر|Asr/i,
    maghrib: /المغرب|Maghrib/i,
    isha: /العشاء|Isha/i,
    loadError: /تعذّر تحميل مواقيت الصلاة|Could not load prayer times/i,
    retry: /إعادة المحاولة|Try again/i,
    hijriUnavailable: /التاريخ الهجري غير متاح|Hijri date is unavailable/i,
    nextPrayer: /الصلاة القادمة|Next prayer/i,
  },
  weather: {
    label: /الطقس في القاهرة|Weather in Cairo/i,
  },
  clock: {
    label: /الساعة الآن بتوقيت القاهرة|Current time in Cairo/i,
  },
  radio: {
    title: /الإذاعات|Radio Stations/i,
    chooseStation: /اختر إذاعة للاستماع|Choose a station to listen/i,
    cairoQuran: /إذاعة القرآن الكريم من القاهرة|Cairo Quran Radio/i,
    listFailed: /تعذّر تحميل قائمة الإذاعات|Couldn't load the station list/i,
    playFailed: /تعذّر تشغيل هذه الإذاعة|Couldn't play this station/i,
    play: /تشغيل|Play/i,
    pause: /إيقاف مؤقت|Pause/i,
  },
  audio: {
    loadError: /تعذّر تحميل التلاوة|Couldn't load the recitation|Unable to play media/i,
    menshawy: /للمنشاوي|Menshawy/i,
    abdulbaset: /عبدالباسط|Abdulbaset/i,
    tablawy: /الطبلاوي|Tablawy/i,
  },
  sites: {
    drawerOpen: /فتح درج المواقع|Open sites drawer/i,
    drawerClose: /إغلاق درج المواقع|Close sites drawer/i,
    addSite: /إضافة موقع|Add site/i,
    siteName: /اسم الموقع|Site name/i,
    siteLink: /رابط الموقع|Site URL/i,
    add: /^إضافة$|^Add$/i,
  },
  moshaf: {
    title: /المصحف|Mushaf/i,
    nextPage: /الصفحة التالية|Next page/i,
    prevPage: /الصفحة السابقة|Previous page/i,
    jumpLabel: /اذهب إلى صفحة|Go to page/i,
    jumpGo: /^اذهب$|^Go$/i,
    pageOf: /صفحة \d+ من 604|Page \d+ of 604/i,
  },
  films: {
    title: /قصص القرآن|Quran Stories/i,
    selectLabel: /اختر القصة|Choose a story/i,
    videoError: /تعذّر تحميل هذه القصة|Could not load this story/i,
  },
  nav: {
    home: /الرئيسية|Home/i,
    moshaf: /المصحف|Mushaf/i,
    films: /الأفلام|Films|Stories/i,
  },
  shell: {
    skipLink: /تخطَّ إلى المحتوى|Skip to main content/i,
  },
} as const;
