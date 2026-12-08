import data    from "../data/data.js";
import Api     from '../data/MoaqeetApi.js'
import weather from "../data/WeatherApi.js";
import Radios from "../data/Radios.js";
import archiveAudio from "../data/archiveAudio.js";


let btn =              document.querySelectorAll(".btn");
let times_span =       document.querySelectorAll(".times-span");
let pray =             document.querySelectorAll(".pray");
let pra_time_houres =  document.querySelectorAll(".pra-time-houres");
let pra_time_minutes = document.querySelectorAll(".pra-time-minutes");
let ampm_span =          document.querySelectorAll(".AM");
let net_time_pray =    document.querySelectorAll(".net-time-pray");
let w_span =           document.querySelectorAll(".w-span");
let tasbeh =           document.querySelectorAll(".tasbeh");
let bg =               document.querySelectorAll(".bg");
let volume_span =      document.querySelectorAll(".volume_span");
let counter =          document.querySelector(".counter");
let container =        document.querySelector(".container");
let span =             document.querySelector(".sp");
let co =               document.querySelector(".co");
let cover =            document.querySelector(".cover");
let notifaction =      document.querySelector(".notifaction");
let reset_span =       document.querySelector(".reset-span");
let yes_span =         document.querySelector(".yes-span");
let time_pm =          document.querySelector(".time-pm");
let hadith =           document.querySelector(".hadith");
let rawy =             document.querySelector(".rawy");
let num =              document.querySelector(".num");
let net_pray_name =    document.querySelector(".net-pray-name");
let azan =             document.querySelector(".azan");
let audio =            document.querySelector(".audio");
let audio2 =           document.querySelector(".audio2");
let audio3 =           document.querySelector(".audio3");
let wornning =         document.querySelector('.wornning-div');
let wornning_div_time =document.querySelector('.wornning-div-time');
const btn_radio = document.querySelector('.btn-radio');
const Radio_audio = document.querySelector('.Radio_audio');
const play_pause = document.querySelector('.play_pause');
const play_pause_text = document.querySelector('.play_pause_text');
const spans = document.querySelectorAll('.spans>span');
const mute = document.querySelector('.fa-solid');
const volume = document.querySelector('.volume');
const Makatea_Dawea  = document.querySelector('.videos_ifram>audio');
const Button_Random_Menshawy  = document.querySelector('.videos_ifram>.menshawy');
const Button_Random_Abdelbaset  = document.querySelector('.videos_ifram>.abdelbaset');
const Button_Random_Altablawy  = document.querySelector('.videos_ifram>.altablawy');
const plus_new_link  = document.querySelector('.plus-new-link');
const new_site_form_container  = document.querySelector('.new_site_form_container');
const done_add_site  = document.querySelector('.done_add_site');
const Site_name  = document.querySelector('#Site_name');
const Site_link  = document.querySelector('#Site_link');
const sites  = document.querySelector('.sites');
const sites_child  = document.querySelectorAll('.sites-child');

//Focus Google Search Input Field (may not exist if the CSE script is blocked)
window.addEventListener('load',()=>{
  document.querySelector('input.gsc-input')?.focus();
})
  //Add New Sites (a corrupt stored value must not kill the whole module)
  try {
    const savedSites = localStorage.getItem('Sitees_added');
    if (savedSites) sites.innerHTML = JSON.parse(savedSites);
  } catch (err) {
    console.error('تعذّر استرجاع المواقع المحفوظة:', err);
    localStorage.removeItem('Sitees_added');
  }
  plus_new_link.addEventListener("click",()=>{
    new_site_form_container.style.display="block";
    
  })
  plus_new_link.addEventListener("keydown",(e)=>{
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); plus_new_link.click(); }
  })
  done_add_site.addEventListener("click",()=>{
    if(Site_name.value !== '' && Site_link.value !== ''){
      // User text must never be used as a class name (spaces throw) and
      // a link without a scheme would resolve relative to this page.
      let url = Site_link.value.trim();
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      let site_name = document.createElement("div");
      site_name.classList.add('sites-child');
      let link = document.createElement("a");
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      let img = document.createElement("img");
      img.src = url.replace(/\/+$/, '') + '/favicon.ico';
      img.alt = Site_name.value.trim();
      link.appendChild(img);
      site_name.appendChild(link);
      sites.appendChild(site_name);
      let storage =JSON.stringify(sites.innerHTML);
      localStorage.setItem("Sitees_added",storage);
      new_site_form_container.style.display="none";
    }
  })
// Resetting the dhikr counter must not wipe unrelated saved data
// (radio volume, user-added sites) — remove only dhikr count keys.
function clearDhikrCounts() {
  const keep = new Set(['volume_audio', 'Sitees_added']);
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (key && !keep.has(key)) localStorage.removeItem(key);
  }
}
localStorage.getItem('volume_audio')?Radio_audio.volume = +localStorage.getItem('volume_audio'):Radio_audio.volume=1
// Makatea_Dawea.play() ? Makatea_Dawea.style.visibility="visible" : Makatea_Dawea.style.visibility="hidden"

// القارئ الحالي للمشغّل المشترك (الافتراضي منشاوي لأن آخر استدعاء تحميل عند
// الفتح هو getMenshawyAudio) — به تعيد محاولات الخطأ والتشغيل التلقائي
// التلاوة من نفس القارئ بدل القفز للمنشاوي دائمًا.
let currentReciter = 'menshawy';
const menshawyBtnDefaultText = Button_Random_Menshawy.innerText;

function getAbdellbasetAudio(){
  // نختار من قائمة الأرقام الموجودة فعلًا على archive.org (data/archiveAudio.js)
  // لأن التوليد العشوائي 223..764 كان يصيب أرقامًا غير موجودة أغلب الوقت (مثلاً 434..764).
  const nums = archiveAudio.abdelbaset;
  const n = nums[Math.floor(Math.random() * nums.length)];
  Makatea_Dawea.src = `https://archive.org/download/abdelbasit_486/${n}.mp3`;
  }
  getAbdellbasetAudio()
  Button_Random_Abdelbaset.onclick=()=>{
    currentReciter = 'abdelbaset';
    consecutiveAudioFailures = 0;
    Button_Random_Menshawy.innerText = menshawyBtnDefaultText;
    getAbdellbasetAudio()
    Makatea_Dawea.play();
    
  }


  // Quran for El Tablawy
  function getAlTablawyAudio(){
    // نختار اسم ملف موجود فعلًا من القائمة المتحقَّق منها (data/archiveAudio.js)،
    // لأن التسمية على archive.org غير منتظمة (مثلاً 042-1_up_by_muslem.mp3)
    // والنمط القديم NNN-_up_by_muslem.mp3 كان يرد 404 دائمًا فيُعطّل المشغّل.
    const files = archiveAudio.tablawy;
    const name = files[Math.floor(Math.random() * files.length)];
    Makatea_Dawea.src = `https://archive.org/download/Mohamad_Mahmoud_Tablaoui_uP_bY_mUSLEm/${name}`;
    }
    getAlTablawyAudio()
    Button_Random_Altablawy.onclick=()=>{
      currentReciter = 'tablawy';
      consecutiveAudioFailures = 0;
      Button_Random_Menshawy.innerText = menshawyBtnDefaultText;
      getAlTablawyAudio()
      Makatea_Dawea.play();

    }
    // Quran For ElMenshawy
    function getMenshawyAudio(){
      
      let randCity =Math.floor(Math.random() * 5) 
      let country= ['Egypt','Syria','Kuwait','Libia','Variable'];
      let city =country[randCity]
      // عدد الملفات الفعلي لكل بلد على archive.org، والترقيم يبدأ من 1 لا من 0
      // (التوليد القديم من 0 كان يطلب ملفات غير موجودة مثل Egypt000.mp3 فيرد 404).
      let maxNum =
      city==='Egypt'? 44:
      city==='Syria'? 14:
      city==='Kuwait'? 7:
      city==='Libia'? 37:
      87;
      let RandomNum;
      do {
        RandomNum = 1 + Math.floor(Math.random() * maxNum);
      } while ((city==='Variable' && RandomNum===62) || (city==='Egypt' && RandomNum===1)); // الملفان 62 في Variable و001 في Egypt غير موجودين على archive.org (مصر تبدأ من 002)
      let subSrc = RandomNum <=9?'00'+ RandomNum : RandomNum <=99 ?'0'+RandomNum:RandomNum;
      Makatea_Dawea.src = `https://ia600708.us.archive.org/10/items/Menshawy-1/${city}/${city}${subSrc}.mp3`;
      Button_Random_Menshawy.innerText = city === 'Egypt'? 'تلاوات نادرة للمنشاوي من مصر' :
      city === 'Syria'?' تلاوات نادرة للمنشاوي من سوريا':city === 'Kuwait'?' تلاوات نادرة للمنشاوي من الكويت':
      city === 'Libia'?' تلاوات نادرة للمنشاوي من ليبيا':' تلاوات نادرة للمنشاوي متنوعة';
      }
      getMenshawyAudio()
      Makatea_Dawea.addEventListener('ended',()=>{
        // التشغيل التلقائي بعد انتهاء المقطع يكون من نفس القارئ الحالي
        (reciterGetters[currentReciter] || getMenshawyAudio)()
        Makatea_Dawea.play();

      });
      // شبكة أمان: إن فشل تحميل تلاوة اختر تلاوة أخرى من نفس القارئ تلقائيًا
      // بدل أن يبقى المشغّل على "Unable to play media" وأزراره معطلة.
      // العدّاد عام على مستوى الجلسة ولا يُصفَّر بتغيّر المصدر: التصفير عند كل
      // ملف جديد كان يحوّل أي فشل مستمر (مثل تعطل archive.org) إلى حلقة
      // طلبات لا نهائية (~158 خطأ/ثانية) لأن كل محاولة كانت تختار ملفًا جديدًا.
      let consecutiveAudioFailures = 0;
      const reciterGetters = { abdelbaset: getAbdellbasetAudio, tablawy: getAlTablawyAudio, menshawy: getMenshawyAudio };
      Makatea_Dawea.addEventListener('playing', () => { consecutiveAudioFailures = 0; });
      Makatea_Dawea.addEventListener('error',()=>{
        if (consecutiveAudioFailures < 5) {
          consecutiveAudioFailures++;
          (reciterGetters[currentReciter] || getMenshawyAudio)();
          Makatea_Dawea.play().catch(()=>{});
        } else {
          // بعد 5 محاولات متتالية: توقف ورسالة ظاهرة بدل فيض الطلبات وسبام الكونسول
          Button_Random_Menshawy.innerText = 'تعذّر تحميل التلاوة — تحقّق من الاتصال ثم أعد المحاولة';
        }
      });
      Button_Random_Menshawy.onclick=()=>{
        currentReciter = 'menshawy';
        consecutiveAudioFailures = 0;
        getMenshawyAudio()
        Makatea_Dawea.play();
      }

//#############################################################################

let date = new Date()
let dd   = date.getDate() - 1
    
<<<<<<< HEAD
  //Get Fajr Time
  let FAJ1      = await Api()?.then(res=>(res?.data[dd]?.timings?.Fajr)?.slice(0,2)   )
  let FAJ2      = await Api()?.then(res=>(res?.data[dd]?.timings?.Fajr)?.slice(3,5)   )
  //Get SunRice Time
  let SUN1      = await Api()?.then(res=>(res?.data[dd]?.timings?.Sunrise)?.slice(0,2))
  let SUN2      = await Api()?.then(res=>(res?.data[dd]?.timings?.Sunrise)?.slice(3,5))
  //Get Dohr Time
  let D1        = await Api()?.then(res=>(res?.data[dd]?.timings?.Dhuhr)?.slice(0,2)  )
  let D2        = await Api()?.then(res=>(res?.data[dd]?.timings?.Dhuhr)?.slice(3,5)  )
  //Get Asr Time
  let AS1       = await Api()?.then(res=>(res?.data[dd]?.timings?.Asr)?.slice(0,2)    )
  let AS2       = await Api()?.then(res=>(res?.data[dd]?.timings?.Asr)?.slice(3,5)    )
  //Get Maghrib Time
  let M1        = await Api()?.then(res=>(res?.data[dd]?.timings?.Maghrib)?.slice(0,2))
  let M2        = await Api()?.then(res=>(res?.data[dd]?.timings?.Maghrib)?.slice(3,5))
  //Get Isha Time
  let ISH1      = await Api()?.then(res=>(res?.data[dd]?.timings?.Isha)?.slice(0,2)   )
  let ISH2      = await Api()?.then(res=>(res?.data[dd]?.timings?.Isha)?.slice(3,5)   )
  //Set Date Time Values 
  let getDay    = await Api()?.then(res=>res.data[dd].date?.hijri?.weekday.ar       )
  let getDayEn  = await Api()?.then(res=>res.data[dd].date?.hijri?.weekday.en       )
  let getDate   = await Api()?.then(res=>res.data[dd].date?.hijri?.day              )
  let getMonths = await Api()?.then(res=>res.data[dd].date?.hijri?.month.ar         )
  let getYers   = await Api()?.then(res=>res.data[dd].date?.hijri?.year             )
=======
// ===== مواقيت الصلاة: طلب واحد للشهر كله، مع معالجة أخطاء حقيقية =====
// كان الكود يستدعي Api()‎ 17 مرة (طلب شبكة لكل وقت وكل حقل!) وبلا أي فحص
// للخطأ، فأي فشل في الخدمة كان يتحوّل بصمت إلى NaN/undefined على الشاشة.
// الآن: طلب واحد داخل try/catch، وأي فشل يرفع prayerLoaded=false بدل NaN.
let prayerData = null;
try {
  prayerData = await Api();
} catch (err) {
  console.error("تعذّر تحميل مواقيت الصلاة:", err);
}
const todayEntry = prayerData?.data?.[dd] ?? null;
const timings = todayEntry?.timings ?? null;
const hijri = todayEntry?.date?.hijri ?? null;
>>>>>>> e4db938 (Update Whole Site And Fix UI/UX Issues)

// "05:06 (EET)" -> [5, 6]، وأي قيمة غير صالحة -> [null, null] (لا NaN أبدًا)
function timeParts(name) {
  const raw = timings?.[name];
  if (typeof raw !== "string") return [null, null];
  const m = raw.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return [null, null];
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h >= 0 && h < 24 && min >= 0 && min < 60 ? [h, min] : [null, null];
}

// Set Times of the Prayers
let moaqeet = {
  fajr:     timeParts("Fajr"),
  sun:      timeParts("Sunrise"),
  zohr:     timeParts("Dhuhr"),
  asr:      timeParts("Asr"),
  maqgreeb: timeParts("Maghrib"),
  isha:     timeParts("Isha"),
};
// سليمة فقط إذا تحلّلت المواقيت الستة كلها إلى ساعات/دقائق صحيحة
const prayerLoaded = Object.values(moaqeet).every(
  ([h, m]) => Number.isInteger(h) && Number.isInteger(m)
);

// Set Date Time Values
let getDay    = hijri?.weekday?.ar ?? null;
let getDayEn  = hijri?.weekday?.en ?? null;
let getDate   = hijri?.day ?? null;
let getMonths = hijri?.month?.ar ?? null;
let getYers   = hijri?.year ?? null;
const hijriLoaded = Boolean(getDay && getDate && getMonths && getYers);

//Get Radios — a failed radios request must not kill the rest of the module
// (prayer display, hadith, clock, countdown and weather all run after this
// line; without this guard one down dependency left the page blank).
let radiosData = { radios: [] };
try {
  radiosData = await Radios();
} catch (err) {
  console.error('تعذّر تحميل قائمة الإذاعات:', err);
}
//Add Radio Quran Kareem Radio Of Alqahera
let Quran = document.createElement('option')
Quran.value = 'https://n13.radiojar.com/8s5u5tpdtwzuv?rj-ttl=5&rj-tok=AAABkuMe2cEAhYFssZqylTL-ew';
Quran.innerText = 'إذاعة القرأن الكريم من القاهرة'
btn_radio.appendChild(Quran)
//Add Multibale of Radio Quran
radiosData.radios && radiosData.radios.map(e=>{
  let option = document.createElement('option')
  option.value = e.url
  option.innerText = e.name
btn_radio.appendChild(option)
})
 //Set Aspecific Radio
btn_radio.onchange =async (e)=>{
  let val=e.target.value;
  try {
    await fetch(`${val}`).then(res=>Radio_audio.src = res.url);
    Radio_audio.play()
    Radio_audio.muted = false;
  } catch (error) {
    throw new Error(error.message)
  }
  Radio_audio.classList.add('play');
  play_pause.style.backgroundColor = '#1dc26a';
  play_pause_text.innerText= 'توقف';
  spans.forEach(e=>{
    e.classList.add('active')
  })
  mute.classList.remove('fa-volume-xmark');
  mute.classList.add('fa-volume-high');
  //Set Active Spans
  for(let j = 0 ; j < (Radio_audio.volume*10) ; j++){
    volume_span[j].classList.add('active')
  }
  
}
  //Play And Pause Radio
  play_pause.onclick = ()=>{
    if(btn_radio.value === '0'){
      return ;
    }
    if(Radio_audio.classList.contains('play')){
      Radio_audio.classList.toggle('play')
      play_pause.style.backgroundColor='#2196f3'
      Radio_audio.pause()
      play_pause_text.innerText = 'تشغيل'
      spans.forEach(e=>{
        e.classList.remove('active')
      })
      mute.classList.remove('fa-volume-high');
      mute.classList.add('fa-volume-xmark');
      Radio_audio.muted = true;
      volume_span.forEach(e=>{
        e.classList.remove('active')
      })
    }else {
      Radio_audio.classList.toggle('play')
      play_pause.style.backgroundColor = '#1dc26a';
      Radio_audio.play()
      play_pause_text.innerText= 'توقف';
      spans.forEach(e=>{
        e.classList.add('active')
      })
      mute.classList.remove('fa-volume-xmark');
      mute.classList.add('fa-volume-high');
      Radio_audio.muted = false;
      for(let j = 0 ; j < (Radio_audio.volume*10) ; j++){
          volume_span[j].classList.add('active')
      }
    }

  }

  //Volume change 
  volume_span.forEach((e,i)=>{
    e.addEventListener('mouseenter',()=>{
      localStorage.setItem('volume_audio',`${(i+1)/10}`)
      volume_span.forEach((e,i)=>{
        e.classList.remove('active')
      })
      e.classList.toggle('active')
      Radio_audio.volume=`${(i+1)/10}`
      for(let j = 0 ; j <= i ; j++){
        if(e.classList.contains('active')){
          volume_span[j].classList.add('active')
        }else{
          
          volume_span[j].classList.remove('active')
        }
      }
    })

  })
  // Mute Button Events
  mute.onclick = ()=>{
    if(mute.classList.contains('fa-volume-high')){
      mute.classList.remove('fa-volume-high');
      mute.classList.add('fa-volume-xmark');
      Radio_audio.muted = true;
      volume_span.forEach(e=>{
        e.classList.remove('active')
      })
    }else{
      mute.classList.remove('fa-volume-xmark');
      mute.classList.add('fa-volume-high');
      Radio_audio.muted = false;
      for(let j = 0 ; j < (Radio_audio.volume*10) ; j++){
        volume_span[j].classList.add('active')
    }
    }

  }
  //Set Default Background Images
let arrImage = [
  "./Images/1.jpg",
  "./Images/2.jpg",
  "./Images/3.jpg",
  "./Images/4.jpg",
  "./Images/5.jpg",
  "./Images/6.jpg",
];

container.style.backgroundImage = `url(${
  arrImage[Math.floor(Math.random() * arrImage.length)]
})`;

// عرض المواقيت — عند الفشل تظهر شرطات ورسالة واضحة بدل NaN/undefined
if (prayerLoaded) {
  pra_time_houres[0].innerText = moaqeet.fajr[0];
  pra_time_houres[1].innerText = moaqeet.sun[0];
  pra_time_houres[2].innerText = moaqeet.zohr[0];
  pra_time_houres[3].innerText = moaqeet.asr[0];
  pra_time_houres[4].innerText = moaqeet.maqgreeb[0];
  pra_time_houres[5].innerText = moaqeet.isha[0];

  pra_time_minutes[0].innerText = moaqeet.fajr[1];
  pra_time_minutes[1].innerText = moaqeet.sun[1];
  pra_time_minutes[2].innerText = moaqeet.zohr[1];
  pra_time_minutes[3].innerText = moaqeet.asr[1];
  pra_time_minutes[4].innerText = moaqeet.maqgreeb[1];
  pra_time_minutes[5].innerText = moaqeet.isha[1];

  // AM/PM تُحسب من الساعة الفعلية (24 ساعة) لكل صلاة — الظهر 11:47 صباحًا
  // فيكون AM في الشتاء وقد يصير PM إن بلغ 12:0x في الصيف؛ لا تعتمد على
  // التسمية المكتوبة يدويًا في HTML.
  ["fajr", "sun", "zohr", "asr", "maqgreeb", "isha"].forEach((key, i) => {
    if (ampm_span[i]) ampm_span[i].innerText = moaqeet[key][0] >= 12 ? "PM" : "AM";
  });

  pra_time_houres.forEach((e) => {
    +e.innerText > 12 ? (e.innerText -= 12) : +e.innerText;
  });
  pra_time_houres.forEach((e) => {
    +e.innerText <= 9 ? (e.innerText = "0" + +e.innerText) : +e.innerText;
  });
  pra_time_minutes.forEach((e) => {
    +e.innerText <= 9 ? (e.innerText = "0" + +e.innerText) : +e.innerText;
  });
} else {
  pra_time_houres.forEach((e) => (e.innerText = "—"));
  pra_time_minutes.forEach((e) => (e.innerText = "—"));
  ampm_span.forEach((e) => (e.innerText = ""));
  net_pray_name.innerText = "—";
  net_time_pray.forEach((e) => (e.innerText = "—"));
  wornning.style.display = "none";
  const prayerError = document.querySelector(".prayer-error");
  if (prayerError) prayerError.style.display = "block";
}

// Show Default Hadith From Database and Colorize 'Rawy Of Hadith' and 'Counter Of Hadith'
let random = Math.floor(Math.random() * data.length);
let str = data[random].match(/(\d)/gi).join("");
hadith.innerText = data[random].substring(3, data[random].indexOf("رواه"));
rawy.innerHTML = data[random].slice(data[random].indexOf("رواه"));
num.innerText = data[random].substring(0, 3);


setInterval(() => {
  let random = Math.floor(Math.random() * data.length);
  let str = data[random].match(/(\d)/gi).join("");
  hadith.innerText = data[random].substring(3, data[random].indexOf("رواه"))
  rawy.innerHTML = data[random].slice(data[random].indexOf("رواه"));
  num.innerText = data[random].substring(0, 3);
}, 10 * 1000);

const speech = new SpeechSynthesisUtterance()

//Set Time  Of Notifacation Audio Of 'Saly Ala Mohamed'
 setInterval(() => {
  audio.play();
  audio.volume = .5;
  notifaction.style.display = "block";
  setTimeout(() => {
    notifaction.style.display = "none";
  }, 7 * 1000);
}, 20 * 60 * 1000);

window.localStorage.getItem("الذكر")
  ? (span.innerHTML = window.localStorage.getItem("الذكر"))
  : (span.innerHTML = 0);
counter.onclick = (e) => {
  counter.innerHTML++;
  setTimeout(() => {
    audio3.play()
    counter.style.transform = "scale(1)";
  });
  counter.style.transform = "scale(.9)";
};
// Keyboard access for the counter and tasbeh buttons (role="button" in HTML)
counter.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); counter.click(); }
});
tasbeh.forEach((el) => {
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
  });
});

// الذكر الحالي المختار (مفتاح localStorage): الافتراضي "الذكر" العام،
// ويتغيّر عند الضغط على أي عبارة تسبيح — به يسترجع زر "استرجاع" العدد
// المحفوظ للذكر الصحيح.
let currentDhikr = "الذكر";

// تحديث تسمية العداد "الاسم = العدد" مع الحفاظ على بنية الـ span الداخلية
// (تعيين innerText كان يدمّر الـ span فيزول من الصفحة فتتوقف تحديثاته اللاحقة).
function setDhikrLabel(name, value) {
  co.innerHTML = `${name} = <span class="sp">${value}</span>`;
  span = document.querySelector(".sp");
}

// استرجاع: يعيد العدد المحفوظ للذكر الحالي إلى العداد مباشرة دون إعادة
// تحميل الصفحة (إعادة التحميل كانت توقف الراديو والصوت).
btn[1].onclick = () => {
  const saved = window.localStorage.getItem(currentDhikr);
  if (saved !== null && saved !== "" && !Number.isNaN(Number(saved))) {
    counter.innerHTML = Number(saved);
    setDhikrLabel(currentDhikr, Number(saved));
  } else {
    // لا يوجد محفوظ: يبقى العداد كما هو، وتظهر رسالة مؤقتة دون تدمير بنية
    // التسمية (الكتابة المباشرة في co.innerText كانت تحذف <span class="sp">
    // فيتوقف تحديث التسمية بعدها لأن span يشير لعقدة منفصلة).
    const current = Number(counter.innerHTML) || 0;
    co.innerHTML = `لا يوجد عدد محفوظ — ${currentDhikr} = <span class="sp">${current}</span>`;
    span = document.querySelector(".sp");
  }
};

// الذكر: بدء عدّ جديد للذكر العام — يصفّر العداد المعروض فقط دون مساس
// بالمحفوظ (مسح المحفوظ من اختصاص "تصفير العداد" مع التأكيد).
btn[2].onclick = () => {
  currentDhikr = "الذكر";
  counter.innerHTML = 0;
  setDhikrLabel("الذكر", 0);
};

tasbeh.forEach((e, ind) => {
  e.addEventListener("click", (es) => {
    speech.lang= 'ar-Ar';
    speech.text =e.innerText
    window.speechSynthesis.speak(speech)
    e.style.transform = 'scale(.9)';
    setTimeout(()=>{
      e.style.transform = 'scale(1)';

    },100)
    container.style.backgroundImage = `url(${
      arrImage[Math.floor(Math.random() * arrImage.length)]
    })`;
    
    cover.innerText = e.innerText;
    currentDhikr = e.innerText;
    window.localStorage.getItem(e.innerText)
    ? (span.innerHTML = window.localStorage.getItem(e.innerText))
      : (span.innerHTML = 0);
      setDhikrLabel(e.innerText, Number(span.innerText) || 0);

      btn[3].onclick = () => {
      reset_span.classList.toggle("disappear");
      yes_span.onclick = () => {
        clearDhikrCounts();
        counter.innerHTML = 0;
        setDhikrLabel(e.innerText, 0);
      };
      setTimeout(() => {
        reset_span.classList.toggle("disappear");
      }, 5000);
    };
    btn[0].onclick = () => {
      if (window.localStorage.getItem(e.innerText)) {
        let x = +window.localStorage.getItem(e.innerText);
        let y = +counter.innerText;
        window.localStorage.setItem(e.innerText, Number(x + y));
      } else {
        let x = +window.localStorage.getItem(e.innerText);
        let y = +counter.innerHTML;
        window.localStorage.setItem(e.innerText, Number(x + y));
      }
      setDhikrLabel(e.innerText, Number(window.localStorage.getItem(e.innerText)) || 0);
      counter.innerHTML = 0;
    };

    document.documentElement.style.backgroundColor = e.getAttribute("data-tas");
  });
});

btn[0].onclick = () => {
  if (window.localStorage.getItem("الذكر")) {
    let x = +window.localStorage.getItem("الذكر");
    let y = +counter.innerText;
    span.innerText = Number(x + y);
    window.localStorage.setItem("الذكر", Number(x + y));
    setDhikrLabel("الذكر", Number(span.innerText) || 0);
  } else {
    window.localStorage.setItem("الذكر", +counter.innerHTML);
    setDhikrLabel("الذكر", +counter.innerHTML || 0);
  }
  counter.innerHTML = 0;
};

btn[3].onclick = () => {
  reset_span.classList.toggle("disappear");
  yes_span.onclick = () => {
    clearDhikrCounts();
    counter.innerHTML = 0;
    setDhikrLabel("الذكر", 0);
  };
  setTimeout(() => {
    reset_span.classList.toggle("disappear");
  }, 5000);
};


if (hijriLoaded) {
  times_span[0].innerHTML = `<div style="height:350px;"><span class="getDay" style=" text-shadow: 10px 10px 10px rgba(0, 0, 0, 0.2),
    10px 10px 10px rgba(0, 0, 0, 0.2),
    10px 10px 10px rgba(0, 0, 0, 0.2);border-radius:15px
;font-family: 'Amiri', serif;color:red;display:flex;justify-content:center;align-items:center;flex-direction: column;gap:2px;background:#ddd;height:250px;text-align:center;font-size:80px;position: relative">${getDay} <span style="font-size:25px;color:green;letter-spacing:10px">${getDayEn}</span></span><span style=" text-shadow: 5px 5px 10px rgba(0, 0, 0, 0.2),
    2px 2px 5px rgba(0, 0, 0, 0.2),
    2px 2px 5px rgba(0, 0, 0, 0.2);color:red;">${getDate}</span><span style="font-family: 'Amiri', serif;"> ${getMonths}</span> <span style="color:green;font-family: 'Amiri', serif;">${getYers}</span>  <span style="color:red">هـ</span></div>`;
} else {
  // بلا بيانات هجرية سليمة: رسالة واضحة بدل "undefined" و"NaN undefined undefined هـ"
  times_span[0].innerHTML = `<div style="height:350px;display:flex;justify-content:center;align-items:center;text-align:center;font-family:'Amiri',serif;font-size:28px;color:red;">التاريخ الهجري غير متاح حاليًا</div>`;
}

setInterval(() => {
  let date = new Date();
  let houres_2 = date.getHours();
  if (houres_2 > 12) {
    houres_2 -= 12;
    time_pm.innerText = "PM";
  } else {
    time_pm.innerText = "AM";
  }
  if (houres_2 < 9) {
    houres_2 = "0" + houres_2;
  }

  let minutes_2 = date.getMinutes();
  if (minutes_2 < 9) {
    minutes_2 = "0" + minutes_2;
  }
  let seconds_2 = date.getSeconds();
  if (seconds_2 <= 9) {
    seconds_2 = "0" + seconds_2;
  }
  times_span[1].innerHTML = houres_2;
  times_span[2].innerText = minutes_2;
  times_span[3].innerText = seconds_2;
}, 1000);

setInterval(() => {
  // بلا مواقيت سليمة لا يوجد عدّ تنازلي: لا تحسب من NaN ولا تُظهر التحذير الأحمر
  // (كان Number("NaN") يعطي NaN، وNaN >= 10 خطأ دائمًا، فيظهر شريط "متبقي أقل
  // من 0 دقيقة" بصفة دائمة)
  if (!prayerLoaded) {
    net_pray_name.innerText = "—";
    net_time_pray.forEach((e) => (e.innerText = "—"));
    wornning.style.display = "none";
    bg.forEach((e) => (e.style.display = "none"));
    return;
  }

  let dateTime = new Date();
  let TimeNowHoures         = dateTime.getHours();
  let TimeNowMinutes        = dateTime.getMinutes();
  let TimeNowSeconds        = dateTime.getSeconds();
  let TimeNowHouresByMinues = TimeNowHoures * 60 + TimeNowMinutes;

  let x = TimeNowHoures * 60 + TimeNowMinutes;
  let y = 0;
  
  let Fajr     = moaqeet.fajr[0]     * 60 + moaqeet.fajr[1];
  let SunRice  = moaqeet.sun[0]      * 60 + moaqeet.sun[1];
  let Zohr     = moaqeet.zohr[0]     * 60 + moaqeet.zohr[1];
  let Asr      = moaqeet.asr[0]      * 60 + moaqeet.asr[1];
  let Maqhreeb = moaqeet.maqgreeb[0] * 60 + moaqeet.maqgreeb[1];
  let Ishaa    = moaqeet.isha[0]     * 60 + moaqeet.isha[1];
  
  bg.forEach((e) => {
    e.style.display = "none";
    
  }); 
  
  net_time_pray[2].innerText = 59 - TimeNowSeconds;

  if (net_time_pray[2].innerText <= 0) {
    net_time_pray[2].innerText = "0" + +net_time_pray[2].innerText;
  }
  let name = "";
  if (TimeNowHouresByMinues <= Fajr || TimeNowHouresByMinues > Ishaa) {
    name = "الفجر";
    // pray[0].style.backgroundColor = '#16c27a'

    bg[5].style.display = "block";

    let hTm = moaqeet.fajr[0] * 60 + moaqeet.fajr[1];
    let tt = TimeNowHoures * 60 + TimeNowMinutes;
    y = hTm;
    if (tt > hTm) {
      let fullHoures = 24 * 60 - tt;
      let NetHoures = fullHoures + hTm;
      let Houres = Math.trunc(NetHoures / 60);

      let NetMinutes = NetHoures / 60 - Math.trunc(NetHoures / 60);
      let Minutes = Math.trunc(NetMinutes * 60);
      let netIshaa = 24 * 60 - Ishaa;
      bg[5].style.height = `${
        ((Fajr + Ishaa + netIshaa - tt) / (Fajr + Ishaa + netIshaa - Ishaa)) *
        100
      }%`;
      let heig = bg[5].style.height
    let hh = heig.match(/[\d,.]/ig)
    bg[5].title =`${Math.floor(hh.join(''))}% متبقي حتى خروج وقت صلاة العشاء`
      net_time_pray[0].innerText = Houres;
      net_time_pray[1].innerText = Minutes;
      net_time_pray[2].innerText = 59 - TimeNowSeconds;
    } else {
      let NetHoures = (TimeNowHoures * 60 + TimeNowMinutes - hTm) * -1;
      let Houres = Math.trunc(NetHoures / 60);
      let netIshaa = 24 * 60 - Ishaa;
      bg[5].style.height = `${
        ((Fajr - tt) / (Fajr + Ishaa + netIshaa - Ishaa)) * 100
      }%`;
      
      let NetMinutes = NetHoures / 60 - Math.trunc(NetHoures / 60);
      let Minutes = Math.trunc(NetMinutes * 60);
      let heig = bg[5].style.height
      let hh = heig.match(/[\d,.]/ig)
      
    bg[5].title =`${Math.floor(hh.join(''))}% متبقي حتى خروج وقت صلاة العشاء `
      net_time_pray[0].innerText = Houres;
      net_time_pray[1].innerText = Minutes;
      net_time_pray[2].innerText = 59 - TimeNowSeconds;
    }
  }
  if (TimeNowHouresByMinues <= SunRice && TimeNowHouresByMinues > Fajr) {
    name = "الشروق";
    // pray[1].style.backgroundColor = '#16c27a'
    bg[0].style.display = "block";
    bg[0].style.height = `${
      ((SunRice - (TimeNowHoures * 60 + TimeNowMinutes)) / (SunRice - Fajr)) * 100
    }%`;
    let hTm = moaqeet.sun[0] * 60 + moaqeet.sun[1];
    y = hTm;
    let NetHoures = (TimeNowHoures * 60 + TimeNowMinutes - hTm) * -1;
    
    let Houres = Math.trunc(NetHoures / 60);
    
    let NetMinutes = NetHoures / 60 - Math.trunc(NetHoures / 60);
    let Minutes = Math.trunc(NetMinutes * 60);
    let heig = bg[0].style.height
    let hh = heig.match(/[\d,.]/ig)
    bg[0].title =`${Math.floor(hh.join(''))}% متبقي حتى خروج وقت صلاة الفجر`
    net_time_pray[0].innerText = Houres;
    net_time_pray[1].innerText = Minutes;
    net_time_pray[2].innerText = 59 - TimeNowSeconds;
  }
  if (TimeNowHouresByMinues <= Zohr && TimeNowHouresByMinues > SunRice) {
    name = "الظهر";
    // pray[2].style.backgroundColor = '#16c27a'
    bg[1].style.display = "block";
    bg[1].style.height = `${
      (((Zohr-20) - (TimeNowHoures * 60 + TimeNowMinutes)) / ((Zohr-20) - (SunRice+20))) * 100
    }%`;
    let hTm = moaqeet.zohr[0] * 60 + moaqeet.zohr[1];
    y = hTm;
    let NetHoures = (TimeNowHoures * 60 + TimeNowMinutes - hTm) * -1;

    let Houres = Math.trunc(NetHoures / 60);

    let NetMinutes = NetHoures / 60 - Math.trunc(NetHoures / 60);
    let Minutes = Math.trunc(NetMinutes * 60);
    let heig = bg[1].style.height
    if(heig !== ''){
    let hh = heig.match(/[\d,.]/ig)
    bg[1].title =`${Math.floor(hh.join(''))}% متبقي حتى خروج وقت صلاة الضحى `
    }
    if(((Houres*60) + Minutes)<=20){
      pray[1].style.backgroundColor = '#F44336';
      pray[1].title=' إنتبه أنت الأن في وقت تكره فيه الصلاة إلا صلاة قضاء'
    }else{
      pray[1].style.backgroundColor='#ddd'
      pray[1].title=''
    }
    net_time_pray[0].innerText = Houres;
    net_time_pray[1].innerText = Minutes;
    net_time_pray[2].innerText = 59 - TimeNowSeconds;
  }
  if (TimeNowHouresByMinues <= Asr && TimeNowHouresByMinues > Zohr) {
    name = "العصر";
    // pray[3].style.backgroundColor = '#16c27a'

    let hTm = moaqeet.asr[0] * 60 + moaqeet.asr[1];
    y = hTm;
    let NetHoures = (TimeNowHoures * 60 + TimeNowMinutes - hTm) * -1;
    let Houres = Math.trunc(NetHoures / 60);

    let NetMinutes = NetHoures / 60 - Math.trunc(NetHoures / 60);
    let Minutes = Math.trunc(NetMinutes * 60);

    
    bg[2].style.display = "block";
    bg[2].style.height = `${
      ((Asr - (TimeNowHoures * 60 + TimeNowMinutes)) / (Asr - Zohr)) * 100
    }%`;
    let heig = bg[2].style.height
    let hh = heig.match(/[\d,.]/ig)
    bg[2].title =`${Math.floor(hh.join(''))}%  متبقي حتى خروج وقت صلاة الظهر`
    net_time_pray[0].innerText = Houres;
    net_time_pray[1].innerText = Minutes;
    net_time_pray[2].innerText = 59 - TimeNowSeconds;
  }
  if (TimeNowHouresByMinues <= Maqhreeb && TimeNowHouresByMinues > Asr) {
    name = "المغرب";
    // pray[4].style.backgroundColor = '#16c27a'
    
    bg[3].style.display = "block";
    bg[3].style.height = `${
      (((Maqhreeb-25) - (TimeNowHoures * 60 + TimeNowMinutes)) / ((Maqhreeb-25) - Asr)) *
      100
    }%`;
    
    let hTm = moaqeet.maqgreeb[0] * 60 + moaqeet.maqgreeb[1];
    y = hTm;
    let NetHoures = (TimeNowHoures * 60 + TimeNowMinutes - hTm) * -1;
    let Houres = Math.trunc(NetHoures / 60);
    
    let NetMinutes = NetHoures / 60 - Math.trunc(NetHoures / 60);
    let Minutes = Math.trunc(NetMinutes * 60);
    let heig = bg[3].style.height
    if(heig !== ''){

      let hh = heig.match(/[\d,.]/ig)
      bg[3].title =`${Math.floor(hh.join(''))}% متبقي حتى خروج وقت صلاة العصر`
    }
    if(((Houres*60) + Minutes) <= 20){
      pray[3].style.backgroundColor = '#F44336'
      pray[3].title=' إنتبه أنت الأن في وقت تكره فيه الصلاة إلا صلاة قضاء'
    }else{
      pray[3].style.backgroundColor='#ddd'
      pray[3].title=''
    }
    net_time_pray[0].innerText = Houres;
    net_time_pray[1].innerText = Minutes;
    net_time_pray[2].innerText = 59 - TimeNowSeconds;
  }
  if (TimeNowHouresByMinues <= Ishaa && TimeNowHouresByMinues > Maqhreeb) {
    name = "العشاء";
    // pray[5].style.backgroundColor = '#16c27a'
   
    bg[4].style.display = "block";
    bg[4].style.height = `${
      ((Ishaa - (TimeNowHoures * 60 + TimeNowMinutes)) / (Ishaa - Maqhreeb)) *
      100
    }%`;
    let hTm = moaqeet.isha[0] * 60 + moaqeet.isha[1];
    y = hTm;
    let NetHoures = (TimeNowHoures * 60 + TimeNowMinutes - hTm) * -1;
    let Houres = Math.trunc(NetHoures / 60);
    
    let NetMinutes = NetHoures / 60 - Math.trunc(NetHoures / 60);
    let Minutes = Math.trunc(NetMinutes * 60);
    let heig = bg[4].style.height
    let hh = heig.match(/[\d,.]/ig)
    bg[4].title =`${Math.floor(hh.join(''))}% متبقي حتى خروج وقت صلاة المغرب  `
    net_time_pray[0].innerText = Houres;
    net_time_pray[1].innerText = Minutes;
    net_time_pray[2].innerText = 59 - TimeNowSeconds;
  }
  net_pray_name.innerText = name;

  if (net_time_pray[0].innerText <= 9) {
    net_time_pray[0].innerText = "0" + +net_time_pray[0].innerText;
  }
  if (net_time_pray[1].innerText <= 9) {
    net_time_pray[1].innerText = "0" + +net_time_pray[1].innerText;
  }
  if (net_time_pray[2].innerText <= 9) {
    net_time_pray[2].innerText = "0" + +net_time_pray[2].innerText;
  }

  if (x == y && name !== "الشروق") {
    azan.style.display = "block";
    audio2.play();
    setTimeout(() => {
      azan.style.display = "none";
    }, 3.36 * 60 * 1000);
  }
  
  
  // التحذير يظهر فقط عند بقاء 1..9 دقائق؛ عند 0 (حانت الصلاة ويُرفع الأذان)
  // لا يظهر "أقل من 0 دقيقة"، وعند 10+ يُخفى كالسابق.
  wornning_div_time.innerText=((Number(net_time_pray[0].innerText) * 60) + Number(net_time_pray[1].innerText))

    if(((Number(net_time_pray[0].innerText) * 60) + Number(net_time_pray[1].innerText)) >= 10 || ((Number(net_time_pray[0].innerText) * 60) + Number(net_time_pray[1].innerText)) <= 0 ){
      wornning.style.display= "none"

    }else {
      wornning.style.display= "block"
    }
   
    
  
}, 1 * 1000);

setInterval(() => {
  azan.style.backgroundImage = `url(${
    arrImage[Math.floor(Math.random() * arrImage.length)]
  })`;
},  1* 60 * 1000);

  //Set the Temperature — Open-Meteo (مجانية وبدون مفتاح).
  // عند فشل الطلب أو غياب القيمة يُخفى ويدجت الطقس بدل عرض undefined.
  try {
    const weatherRes = await weather();
    const temp = weatherRes?.temperature;
    if (typeof temp === 'number' && Number.isFinite(temp)) {
      w_span[0].innerHTML = `${Math.round(temp)}°`;
    } else {
      document.querySelector('.weather').style.display = 'none';
    }
  } catch (e) {
    document.querySelector('.weather').style.display = 'none';
  }
