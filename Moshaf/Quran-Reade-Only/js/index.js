const select_Moshaf = document.getElementById('select_Moshaf')
const select_jozz = document.getElementById('select_jozz');
const select_Sora = document.getElementById('select_Sora');
const page_number = document.getElementById('page_number')
const book =  document.getElementById('book')
const audio =  document.getElementById('audio')
const Mute = document.querySelector('.fa-solid')

//Get the current Page Number
let pageNum = localStorage.getItem('page_num_reader')||605;
//Get the Page Number Of Jozz
let AjzaaName = [{603:'الأول'}, {583:'الثاني'}, {563:'الثالث'}, {543:'الرابع'}, {523:'الخامس'},{503:'السادس'}
, {484:'السابع'}, {463:'الثامن'}, {443:'التاسع'}, {423:'العاشر'}, {404:'الحادي عشر'}, {383:'الثاني عشر'}, 
{363:'الثالث عشر'}, {343:'الرابع عشر'}, {323:'الخامس عشر'},
{303:'السادس عشر'}, {283:'السابع عشر'}, {263:'الثامن عشر'}, {243:'التاسع عشر'}, {223:'العشرون'}, 
{203:'الحادي والعشرون'}, {183:'الثاني والعشرون'}, {163:'الثالث والعشرون'},
{143:'الرابع والعشرون'}, {123:'الخامس والعشرون'}, {103:'السادس والعشرون'}, {83:'السابع والعشرون'},
{63:'الثامن والعشرون'}, {43:'التاسع والعشرون'}, {23:'الثلاثون'}
];
//Get Names Of Sora (populate when the fetch resolves, not after a fixed
// 3s guess — on a slow connection the list used to stay empty forever)
let data = [];
fetch('./Api/Soras_Name.json')
  .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
  .then(res => {
    data = res;
    for(let i in data){
        let option = document.createElement('option');
        data[i] && (option.innerText = data[i].sura_name_ar);
        data[i] && (option.value = data[i].page);
        select_Sora.appendChild(option)
    }
  })
  .catch(err => console.error('تعذّر تحميل أسماء السور:', err));
//Set Name Of Jozz In Selector Of Jozz
for(let i in AjzaaName){
    select_jozz.innerHTML += `<option value=" الجزء ${Object.values(AjzaaName)[i][Object.keys(Object.values(AjzaaName)[i])[0]]}">الجزء ${Object.values(AjzaaName)[i][Object.keys(Object.values(AjzaaName)[i])[0]]}</option>`
}
//When Select Jozz From Dopdown Selector
select_jozz.onchange = (e)=>{
    let text = (select_jozz.options[e.target.selectedIndex].text)
    let Text = text.slice(text.indexOf('ء')+1,).trim();
    for(let i in AjzaaName){
        Object.values(AjzaaName)[i][Object.keys(Object.values(AjzaaName)[i])[0]] === Text && (pageNum= Object.keys(Object.values(AjzaaName)[i])[0]);
        localStorage.setItem('page_num_reader', pageNum)
    }
    pageFlip.flip( +pageNum,'top')
}
//When Select Sora From Dopdown Selector
select_Sora.onchange = (e)=>{
    pageNum= e.target.value;
    pageFlip.flip( +pageNum,'top')
    localStorage.setItem('page_num_reader', pageNum)
}
//When Change Input Value To Select Page Number 
page_number.onchange = (e)=>{
    pageNum =605 - +e.target.value
    pageFlip.flip( +pageNum,'top')
    localStorage.setItem('page_num_reader', pageNum)
}

// JSON.parse(localStorage.getItem('Moshaf_Type'))
//Create Loop To Set Image Of Page Inside His Div
for(let i = 607; i >= 0; i--) {
    let pagenum = i>99 ?`0${i}` : i<=99&&i>9 ?`00${i}`  : `000${i}`;
    let Src_Two = `${'./Quran/Hafs3/'}${pagenum}.jpg`
    let div = document.createElement('div');
    div.classList.add('my-page');
    let img = document.createElement('img');
    img.src =Src_Two
    div.appendChild(img);
    if(i === 1){
        continue
    }
    book.appendChild(div);
    if(i === 0){
        div.setAttribute('data-density', 'hard');
        img.src = './Images/front.png'
    }
}

//Functions for loading images Of Moshaf
function Get_One(){
//Create Loop To Set Image Of Page Inside His Div
let img = document.getElementsByTagName('img');
    for(let i = 0,j=604; i <= 604; i++,j--) {
        let pagenum = i>99 ?`0${i+2}` : i<=99&&i>9 ?`00${i+2}`  : `000${i+2}`;
        let Src_One = `https://ia801300.us.archive.org/view_archive.php?archive=/0/items/okba_560/%D8%A7%D9%84%D9%85%D8%B5%D8%AD%D9%81%20%D8%A7%D9%84%D8%B4%D8%B1%D9%8A%D9%81_jp2.zip&file=%D8%A7%D9%84%D9%85%D8%B5%D8%AD%D9%81%20%D8%A7%D9%84%D8%B4%D8%B1%D9%8A%D9%81_jp2%2F%D8%A7%D9%84%D9%85%D8%B5%D8%AD%D9%81%20%D8%A7%D9%84%D8%B4%D8%B1%D9%8A%D9%81_${pagenum}.jp2&ext=jpg`;
    img[j] && (img[j].src =Src_One)
    if(pagenum == '0001'){
        continue
    }
        if(pagenum == '0606'){
            img[j].src = './Images/back.png'
        }
        if(i == 605){
            img[i].src = './Images/front.png'
        }
   }
}
function Get_Two(){
    let img = document.getElementsByTagName('img');
    for(let i = 0,j=608; i <= 612; i++,j--) {
        let pagenum = i>99 ?`0${i}` : i<=99&&i>9 ?`00${i}`  : `000${i}`;
        let Src_Two = `${'./Quran/Hafs3/'}${pagenum}.jpg`
    img[j] && (img[j].src =Src_Two)
        if(j === 0){
            img[j].src = './Images/back.png'
        }
        if(i === 607){
            img[i].src = './Images/front.png'
        }
   }
}
function Get_Three(){
    let img = document.getElementsByTagName('img');
    for(let i = 0,j=608; i <= 607; i++,j--) {
    let pagenum = i>99 ?`0${i}` : i<=99&&i>9 ?`00${i}`  : `000${i}`;
    let  Src_Three= `${'./Quran/Hafs4/'}${pagenum}.jpg`
    img[j] && (img[j].src =Src_Three)
        if(i === 0){
            img[i].src = './Images/back.png'
        }
        if(i === 607){
            img[i].src = './Images/front.png'
        }
   }
}
function Get_Four(){
 //Create Loop To Set Image Of Page Inside His Div

let img = document.getElementsByTagName('img');
for(let i = 1,j=604; i <= 604; i++,j--) {
    let pagenum = i>99 ?`0${i}` : i<=99&&i>9 ?`00${i}`  : `000${i}`;
    let Src_Four = `${'./Quran/Hafs2/'}${pagenum}.jpg`
img[j] && (img[j].src =Src_Four)

    if(i <= 0){
        img[j].src = './Images/back.png'
    }
  
}
}
function Get_Five(){   
   //Create Loop To Set Image Of Page Inside His Div
let img = document.getElementsByTagName('img');
for(let i = 1,j=604; i <= 604; i++,j--) {
    let Src_Five = `${'./Quran/Hafs1/'}${i}.gif`
img[j] && (img[j].src =Src_Five)

    if(i <= 0){
        img[j].src = './Images/back.png'
    }
  
}
}
function Get_Six(){
 //Create Loop To Set Image Of Page Inside His Div

let img = document.getElementsByTagName('img');
for(let i = 1,j=604; i <= 604; i++,j--) {
    let pagenum2 = i>99 ?`${i}` : i<=99&&i>9 ?`0${i}`  : `00${i}`;
    let Src_Six = `${'./Quran/Hafs5/'}${pagenum2}.gif`
img[j] && (img[j].src =Src_Six)

    if(i <= 0){
        img[j].src = './Images/back.png'
    }
  
}
}
function Get_Siven(){
    //Create Loop To Set Image Of Page Inside His Div
    let img = document.getElementsByTagName('img');
        for(let i = 0,j=604; i <= 612; i++,j--) {
            let pagenum = i>99 ?`0${i}` : i<=99&&i>9 ?`00${i}`  : `000${i}`;
            
            let Src_Siven = `https://ia601209.us.archive.org/view_archive.php?archive=/10/items/Als7abah__2457247245724525757/als7abah__white__%26__colred_jp2.zip&file=als7abah__white__%26__colred_jp2%2Fals7abah__white__%26__colred_${pagenum}.jp2&ext=jpg`;
        img[j] && (img[j].src =Src_Siven)
    
       }
}
function Get_Eight(){
    //Create Loop To Set Image Of Page Inside His Div
    let img = document.getElementsByTagName('img');
        for(let i = 0,j=604; i <= 612; i++,j--) {
            let pagenum = i>99 ?`0${i}` : i<=99&&i>9 ?`00${i}`  : `000${i}`;
            
            let Src_Eight = `https://ia803007.us.archive.org/view_archive.php?archive=/27/items/alkamel356835685683__14__qeraat/alkamel__14__qeraat_jp2.zip&file=alkamel__14__qeraat_jp2%2Falkamel__14__qeraat_${pagenum}.jp2&ext=jpg`;
        img[j] && (img[j].src =Src_Eight)
       
       }
}

let Moshaf = Get_Two();
//Main Variable To Get instance From PageFlip Class
const pageFlip = new St.PageFlip(book,
    {
        width: 750, // base page width
        height: 650, // base page height
        size: "stretch",
        // set threshold values:
        minWidth: 300,
        maxWidth: 1000,
        minHeight: 550,
        maxHeight: 1350,
        autoSize:true,
        maxShadowOpacity:.7, // Half shadow intensity
        showCover: true,
        mobileScrollSupport: true, // disable content scrolling on mobile devices
    

        startPage: +localStorage.getItem("Current_page") || 612,
    }
    );
//Get All Pages 
const pages =document.querySelectorAll('.my-page')
pageFlip.loadFromHTML(pages);
audio.volume=.5
//On Flip Page Set Current Page Number Into Local Storage And Play Audio
pageFlip.on('flip', (e) => {
    localStorage.setItem("Current_page", e.data);
    audio.play()
})
//Change Status Of Audio Play Or Mute
Mute.onclick = () => {
    if(Mute.classList.contains('fa-volume-high')){
        Mute.classList.remove('fa-volume-high');
        Mute.classList.add('fa-volume-mute');
        audio.volume =0;
        Mute.style.color = 'gray'
    }else {
        Mute.classList.add('fa-volume-high');
        Mute.classList.remove('fa-volume-mute');
        audio.volume =.5;
        Mute.style.color = '#fff'
    }
}
//Change Type Of Moshaf
select_Moshaf.onchange = (e)=>{
    
    if(e.target.value === 'Src_One'){
        Moshaf = Get_One()
    }
    else if(e.target.value === 'Src_Two'){
        Moshaf = Get_Two()
    }
    else if(e.target.value === 'Src_Three'){
        Moshaf = Get_Three()
    }
    else if(e.target.value === 'Src_Four'){
        Get_Four()
    }
    else if(e.target.value === 'Src_Five'){
        Get_Five()
    }
    else if(e.target.value === 'Src_Six'){
        Get_Six()
    }
    else if(e.target.value === 'Src_Siven'){
        Get_Siven()
    }
    else if(e.target.value === 'Src_Eight'){
        Get_Eight()
    }
}

