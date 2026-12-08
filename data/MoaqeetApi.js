// مواقيت الصلاة من Aladhan API — تقويم شهري حسب المدينة.
// calendarByCity لا يحتاج Geocoding إطلاقًا، فهو أثبت من calendarByAddress
// الذي كان يفشل بالحالة 503 ("Geocoding is temporarily unavailable")
// بسبب مسافة زائدة في اسم المدينة ('Cairo ' -> 'Cairo ,Egypt').
const CITY = "Cairo";
const COUNTRY = "Egypt";
const METHOD = 5; // الهيئة المصرية العامة للمساحة

const Api = async () => {
    const now = new Date();
    // قصّ أي مسافات زائدة من اسم المدينة/البلد قبل بناء الرابط
    const city = CITY.trim();
    const country = COUNTRY.trim();
    const url =
        `https://api.aladhan.com/v1/calendarByCity/${now.getFullYear()}/${now.getMonth() + 1}` +
        `?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${METHOD}`;

<<<<<<< HEAD
    let city= 'Cairo'
    let method = 5
    let api = `https://api.aladhan.com/v1/calendarByAddress/${date.getFullYear()}/${Month}?address=${city},Egypt&method=${method}`
    
    return (fetch( api).then((res)=>res.json()))
}
=======
    let res;
    try {
        res = await fetch(url);
    } catch (err) {
        throw new Error(`تعذّر الاتصال بخدمة مواقيت الصلاة: ${err.message}`);
    }
    // فحص حالة HTTP قبل قراءة الجسم: جسم الخطأ (503) بلا مصفوفة data
    if (!res.ok) {
        throw new Error(`خدمة مواقيت الصلاة ردّت بالحالة ${res.status}`);
    }
    const json = await res.json();
    // فحص كود Aladhan نفسه وبنية البيانات قبل إرجاعها
    if (json?.code !== 200 || !Array.isArray(json?.data) || json.data.length === 0) {
        throw new Error(`خدمة مواقيت الصلاة ردّت ببيانات غير صالحة (code=${json?.code})`);
    }
    return json;
};
>>>>>>> e4db938 (Update Whole Site And Fix UI/UX Issues)

export default Api;
