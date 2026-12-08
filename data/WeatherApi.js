// الطقس من Open-Meteo — خدمة مجانية وبدون مفتاح API إطلاقًا.
// القاهرة: latitude=30.0444, longitude=31.2357
// تعيد { temperature: <number> } (درجة مئوية) أو ترمي خطأً عند فشل الطلب،
// وعلى المتصل إخفاء الويدجت عند الخطأ بدل عرض undefined.

const weather = async () => {
    const api = 'https://api.open-meteo.com/v1/forecast?latitude=30.0444&longitude=31.2357&current=temperature_2m';

    const response = await fetch(api);
    if (!response.ok) {
        throw new Error('Weather request failed: ' + response.status);
    }
    const data = await response.json();

    return { temperature: data?.current?.temperature_2m };
};

export default weather;
