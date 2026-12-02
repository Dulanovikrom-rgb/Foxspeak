/* FoxSpeak: логика приложения (вынесено из index.html). Порядок подключения: data.js → games.js → app.js */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* ---------- данные ---------- */
const N={ru:["Главная","Материалы","Профиль","Голосовой Спринт"],tt:["Баш бит","Материаллар","Профиль","Тавыш спринты"],uz:["Bosh sahifa","Materiallar","Profil","Ovozli Sprint"],tg:["Асосӣ","Маводҳо","Профил","Спринти овозӣ"],kk:["Басты бет","Материалдар","Профиль","Дауыстық спринт"],ky:["Башкы бет","Материалдар","Профиль","Үн спринти"],tr:["Ana sayfa","Materyaller","Profil","Sesli Sprint"],tk:["Baş sahypa","Materiallar","Profil","Ses sprinti"]};
const LN={ru:'Русский',tt:'Татарча',uz:'O‘zbekcha',tg:'Тоҷикӣ',kk:'Қазақша',ky:'Кыргызча',tr:'Türkçe',tk:'Türkmençe'};
const P=PHRASES.map(p=>[p.e.join(' '),p.ru,p.tr,p.uz]);
const AS={}; /* TODO: подсказки из SH/CH2 по p.h — соответствие h→шпаргалка не определено, до решения пусто (работает запасной текст) */
const EM=PHRASES.map(p=>p.em);
const GOAL=60; /* слов в день. База: PHRASES.length фраз, в среднем ~4 слова на фразу (402 слова на 100 фраз); 60 слов ≈ 15 верных ответов ≈ 7 новых фраз + ~8 повторов по интервалам, около 3 минут. Цель — минимум дня, не наказание */
let fres=null; /* последний ответ в спринте: 'ok' | 'err' | null — от него зависит реплика Лиса на главной */
const ALPHA="A [æ] Apple,B [b] Boy,C [k] Cat,D [d] Dog,E [e] Egg,F [f] Fox,G [g] Girl,H [h] Hat,I [ɪ] Ink,J [dʒ] Jam,K [k] King,L [l] Lion,M [m] Moon,N [n] Nose,O [ɒ] Orange,P [p] Pen,Q [kw] Queen,R [r] Red,S [s] Sun,T [t] Tea,U [ʌ] Up,V [v] Van,W [w] Water,X [ks] Box,Y [j] Yes,Z [z] Zoo".split(',');
const DIG=[["th","[θ]","think"],["sh","[ʃ]","ship"],["ch","[tʃ]","chair"],["ph","[f]","phone"],["oo","[uː]","moon"],["ee","[iː]","tree"]];
const PR=["I","You","We","They","He","She"],CO=["can","want to","need to","going to"],QS=["Do you","Does he","Will you"];
const cf=(p,c)=>{const t3=p==='He'||p==='She';if(c==='want to'||c==='need to')return p+' '+c.replace(/^(\w+)/,(m)=>t3?m+'s':m);if(c==='going to'){const be={I:"I'm",You:"You're",We:"We're",They:"They're",He:"He's",She:"She's"}[p];return be+' going to'}return p+' '+c};
/* ---------- методики ---------- */
const METH=[['🧘','Комфортный темп','Без гонки и стыда','Таймер от 12 секунд до ∞ ты выбираешь сам. Мозг запоминает лучше, когда ему не страшно: начни спокойно и ускоряйся, когда рука сама тянется к нужному слову.'],['⚡','Скорость речи','Слов в спринте — твой счётчик','Спидометр считает, сколько слов ты собрал за спринт. Цель — говорить без паузы на мысленный перевод. Растёт скорость — растёт ранг: от Лисёнка до Альфа-Лиса.'],['📚','Живая база','Фразы, которые реально говорят','Только живые реплики, а не списки слов. Каждая фраза — готовый кирпичик, который ты потом переставляешь под себя.'],['🌺','Ассоциации','Созвучие вместо зубрёжки','Лис находит русское созвучие и рисует сцену: в телефоне улыбается СМАЙЛик — SMILE. Смешная картинка запоминается с первого раза.'],['♾️','Максимум 2 повтора','Без зубрёжки','Ошибся или попросил подсказку — фраза вернётся сразу, но не больше 2 раз подряд; дальше она придёт позже.'],['🏋️','Мощная практика','Собери, услышь, скажи','Ты собираешь фразу по словам, слышишь голос носителя и повторяешь вслух. Глаз, ухо и рот работают вместе — запоминание быстрее.']];
function meth(i){const m=METH[i];$('#mb').innerHTML=`<div style="font-size:56px">${m[0]}</div><h2 style="margin:6px 0">${mth(i,0)}</h2><p class="mut">${shK('METH['+i+'].sub',m[2])}</p><p>${mth(i,1)}</p><button class="btn" id="mx">${t('ok')}</button>`;$('#md').classList.add('on');$('#mx').onclick=()=>$('#md').classList.remove('on')}
$('#md').onclick=e=>{if(e.target.id==='md')$('#md').classList.remove('on')};
const FOXSRC='fox_hero.png',FOXFULL='fox_full.webp';
const D={"wph": "слов в спринте|сүз спринтта|sprintda so‘z|калима дар спринт|спринттегі сөз|спринттеги сөз|sprintte kelime|sprintde söz", "wd": "слов|сүз|so‘z|калима|сөз|сөз|kelime|söz", "bell": "🔔 Включить|🔔 Белдерүне кабызу|🔔 Bildirishnomani yoqish|🔔 Огоҳиро фаъол кардан|🔔 Хабарламаны қосу|🔔 Билдирүүнү күйгүзүү|🔔 Bildirimleri aç|🔔 Duýduryşy aç", "all": "Все слова усвоены|Барлык сүзләр истә|Barcha so‘zlar o‘zlashtirildi|Ҳамаи калимаҳо азхуд шуданд|Барлық сөз меңгерілді|Бардык сөз өздөштүрүлдү|Tüm kelimeler öğrenildi|Ähli sözler öwrenildi", "rep": "Повторить: {n} слов|Кабатларга: {n} сүз|Takrorlash: {n} ta so‘z|Такрор: {n} калима|Қайталау: {n} сөз|Кайталоо: {n} сөз|Tekrar: {n} kelime|Gaýtala: {n} söz", "trn": "Тренажёры|Күнегүләр|Trenajyorlar|Машқҳо|Жаттығулар|Көнүгүүлөр|Egzersizler|Maşklar", "lv": "Уровни CEFR|CEFR дәрәҗәләре|CEFR darajalari|Сатҳҳои CEFR|CEFR деңгейлері|CEFR деңгээлдери|CEFR seviyeleri|CEFR derejeleri", "k1": "Конструктор|Конструктор|Konstruktor|Конструктор|Конструктор|Конструктор|Kurucu|Gurujy", "k2": "Алфавит|Әлифба|Alifbo|Алифбо|Әліпби|Алиппе|Alfabe|Elipbiý", "k3": "Шпаргалки|Шпаргалкалар|Yordamchi jadvallar|Варақаҳои ёрирасон|Шпаргалкалар|Шпаргалкалар|Kopya kâğıtları|Şpargalkalar", "pv": "Настройки голоса и Лиса|Тавыш һәм Төлке көйләүләре|Ovoz va Tulki sozlamalari|Танзимоти овоз ва Рӯбоҳ|Дауыс және Түлкі баптаулары|Үн жана Түлкү жөндөөлөрү|Ses ve Tilki ayarları|Ses we Tilki sazlamalary", "sp": "Скорость|Тизлек|Tezlik|Суръат|Жылдамдық|Ылдамдык|Hız|Tizlik", "pt": "Высота|Биеклек|Balandlik|Баландӣ|Биіктік|Бийиктик|Ton|Belentlik", "vl": "Громкость Лиса|Төлке тавышы|Tulki ovozi|Овози Рӯбоҳ|Түлкі дауысы|Түлкү үнү|Tilki sesi|Tilkiniň sesi", "chk": "🗣️ Проверить|🗣️ Тикшерү|🗣️ Tekshirish|🗣️ Санҷидан|🗣️ Тексеру|🗣️ Текшерүү|🗣️ Dene|🗣️ Barla", "dt": "Сложность и Таймер|Кыенлык һәм таймер|Qiyinlik va taymer|Душворӣ ва таймер|Қиындық және таймер|Кыйынчылык жана таймер|Zorluk ve Zamanlayıcı|Kynlyk we taýmer", "d1": "Низкая|Түбән|Past|Паст|Төмен|Төмөн|Düşük|Pes", "d2": "Средняя|Уртача|O‘rta|Миёна|Орташа|Орточо|Orta|Orta", "d3": "Высокая|Югары|Yuqori|Баланд|Жоғары|Жогору|Yüksek|Ýokary", "d4": "Авто|Авто|Avto|Авто|Авто|Авто|Otomatik|Awto", "lf": "Lo-Fi музыка|Lo-Fi музыка|Lo-Fi musiqa|Lo-Fi мусиқӣ|Lo-Fi музыка|Lo-Fi музыка|Lo-Fi müzik|Lo-Fi aýdym-saz", "von": "Вкл|Кабызылган|Yoniq|Фаъол|Қосулы|Күйүк|Açık|Açyk", "voff": "Выкл|Сүндерелгән|O‘chiq|Хомӯш|Өшірулі|Өчүк|Kapalı|Öçük", "mh": "Методики Лиса|Төлке методикалары|Tulki metodikalari|Методикаҳои Рӯбоҳ|Түлкі әдістері|Түлкү методикалары|Tilki yöntemleri|Tilki usullary", "hint": "💡 Подсказка (Ассоциация)|💡 Ишарә (ассоциация)|💡 Maslahat (assotsiatsiya)|💡 Маслиҳат (ассотсиатсия)|💡 Кеңес (ассоциация)|💡 Кеңеш (ассоциация)|💡 İpucu (çağrışım)|💡 Maslahat (assosiasiýa)", "ok": "Понятно|Аңлашылды|Tushunarli|Фаҳмо шуд|Түсінікті|Түшүнүктүү|Anladım|Düşnükli", "rt": "Правильно:|Дөрес:|To‘g‘ri:|Дуруст:|Дұрыс:|Туура:|Doğrusu:|Dogrusy:", "rp2": "Повторим — максимум 2 раза|Кабатлыйбыз — иң күбе 2 тапкыр|Takrorlaymiz — ko‘pi bilan 2 marta|Такрор мекунем — ҳадди аксар 2 бор|Қайталаймыз — ең көбі 2 рет|Кайталайбыз — эң көп 2 жолу|Tekrar — en fazla 2 kez|Gaýtalaýarys — iň köp 2 gezek"};const LK=Object.keys(LN);
Object.assign(D,DA);Object.assign(D,{fbk:'Обратная связь: нашли ошибку в переводе?|Фикер: тәрҗемәдә хата тапкансызмы?|Fikr-mulohaza: tarjimada xato topdingizmi?|Бозгӯи: дар тарҷума хато ёфтед?|Кері байланыс: аудармада қате таптыңыз ба?|Пикир: котормодо ката таптыңызбы?|Geri bildirim: çeviride hata mı buldun?|Seslenme: terjimede ýalňyşlyk tapdyňyzmy?',tapme:'Тапни меня!|Миңа бас!|Meni bos!|Маро пахш кун!|Мені бас!|Мени бас!|Bana dokun!|Maňa bas!',wod:'Слово дня|Көннең сүзе|Kun so‘zi|Калимаи рӯз|Күн сөзі|Күндүн сөзү|Günün kelimesi|Günüň sözi',k2:'Произношение|Әйтелеш|Talaffuz|Талаффуз|Айтылым|Айтылыш|Telaffuz|Aýdylyş',menu:'Меню|Меню|Menyu|Меню|Мәзір|Меню|Menü|Menýu',spr:'Спринт|Спринт|Sprint|Спринт|Спринт|Спринт|Sprint|Sprint',rptn:'К повторению|Кабатлау|Takrorlash|Такрор|Қайталау|Кайталоо|Tekrar|Gaýtalaw',sgt:'Предложить свой перевод|Үз тәрҗемәңне тәкъдим итү|O‘z tarjimangizni taklif qiling|Тарҷумаи худро пешниҳод кунед|Өз аудармаңызды ұсыну|Өз котормоңузду сунуштоо|Kendi çevirini öner|Öz terjimäňi teklip et'});Object.assign(D,{repn:'К повторению сейчас: {n} слов|Хәзер кабатларга: {n} сүз|Hozir takrorlash kerak: {n} ta so‘z|Ҳоло такрор кардан лозим: {n} калима|Қазір қайталау керек: {n} сөз|Азыр кайталоо керек: {n} сөз|Şimdi tekrar edilecek: {n} kelime|Indi gaýtalamaly: {n} söz',repz:'Повторять нечего, всё свежо|Кабатларга бернәрсә юк, барысы да яңа|Takrorlaydigan narsa yo‘q, hammasi yangi|Такрор кардан чизе нест, ҳама тару тоза аст|Қайталайтын ештеңе жоқ, бәрі жаңа|Кайталай турган эч нерсе жок, баары жаңы|Tekrar edilecek bir şey yok, hepsi taze|Gaýtalamaly zat ýok, hemmesi täze',ownmk:'⚠ Ваш перевод — на этот язык не переведён|⚠ Сезнең тәрҗемә — бу телгә тәрҗемә ителмәгән|⚠ Sizning tarjimangiz — bu tilga tarjima qilinmagan|⚠ Тарҷумаи шумо — ба ин забон тарҷума нашудааст|⚠ Сіздің аударманыз — бұл тілге аударылмаған|⚠ Сиздин котормоңуз — бул тилге которулган эмес|⚠ Sizin çevirinizdir — bu dile çevrilmedi|⚠ Siziň terjimäňiz — bu dile terjime edilmedi'});
const t=k=>{const v=(D[k]||k).split('|');return v[LK.indexOf(S.lang)]||v[0]};
const SHOFF={}, SHDRAFT={kk:1}; /* SHOFF: колонки, отключённые из-за копии чужого языка (сейчас нет; kk был копией ky, перевод внесён 29.11). SHDRAFT: показывать метку «черновик» до вычитки носителем */
const shT=(i,f,ru)=>{if(SHOFF[S.lang])return ru;const e=SHT['SH['+(i+1)+'].'+f],v=e&&e[S.lang];return v||ru};
const shK=(k,ru)=>{if(SHOFF[S.lang])return ru;const e=SHT[k],v=e&&e[S.lang];return v||ru};
const FL={"ru": "<rect width=\"30\" height=\"20\" fill=\"#fff\"/><rect y=\"6.67\" width=\"30\" height=\"6.67\" fill=\"#0039a6\"/><rect y=\"13.33\" width=\"30\" height=\"6.67\" fill=\"#d52b1e\"/>", "tt": "<rect width=\"30\" height=\"20\" fill=\"#00a550\"/><rect y=\"13.4\" width=\"30\" height=\"6.6\" fill=\"#e4002b\"/><rect y=\"12.4\" width=\"30\" height=\"1\" fill=\"#fff\"/>", "uz": "<rect width=\"30\" height=\"20\" fill=\"#fff\"/><rect width=\"30\" height=\"6.5\" fill=\"#0099b5\"/><rect y=\"13.5\" width=\"30\" height=\"6.5\" fill=\"#1eb53a\"/><rect y=\"6.5\" width=\"30\" height=\".6\" fill=\"#ce1126\"/><rect y=\"12.9\" width=\"30\" height=\".6\" fill=\"#ce1126\"/><circle cx=\"5\" cy=\"3.2\" r=\"2\" fill=\"#fff\"/><circle cx=\"5.8\" cy=\"3.2\" r=\"1.7\" fill=\"#0099b5\"/>", "tg": "<rect width=\"30\" height=\"20\" fill=\"#fff\"/><rect width=\"30\" height=\"5.7\" fill=\"#c00\"/><rect y=\"14.3\" width=\"30\" height=\"5.7\" fill=\"#060\"/><circle cx=\"15\" cy=\"10\" r=\"2.2\" fill=\"#f8c300\"/>", "kk": "<rect width=\"30\" height=\"20\" fill=\"#00afca\"/><circle cx=\"15\" cy=\"10\" r=\"4\" fill=\"#fec50c\"/>", "ky": "<rect width=\"30\" height=\"20\" fill=\"#e8112d\"/><circle cx=\"15\" cy=\"10\" r=\"4.5\" fill=\"#ffef00\"/><circle cx=\"15\" cy=\"10\" r=\"2.2\" fill=\"#e8112d\"/>", "tr": "<rect width=\"30\" height=\"20\" fill=\"#e30a17\"/><circle cx=\"11\" cy=\"10\" r=\"5\" fill=\"#fff\"/><circle cx=\"12.4\" cy=\"10\" r=\"4\" fill=\"#e30a17\"/><circle cx=\"16\" cy=\"10\" r=\"1.4\" fill=\"#fff\"/>", "tk": "<rect width=\"30\" height=\"20\" fill=\"#00843d\"/><rect x=\"4\" width=\"4.5\" height=\"20\" fill=\"#d22630\"/><circle cx=\"14\" cy=\"5\" r=\"2.2\" fill=\"#fff\"/><circle cx=\"14.8\" cy=\"5\" r=\"1.8\" fill=\"#00843d\"/>"};
let fl0;function setFlag(){document.documentElement.lang=S.lang;const f=$('#flag');if(fl0===S.lang)return;const first=!fl0;fl0=S.lang;const set=()=>{f.innerHTML='<svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">'+FL[S.lang]+'</svg>';f.style.opacity=.16};if(first)set();else{f.style.opacity=0;setTimeout(set,450)}}
function applyStatic(){$('#hb').textContent=t('hint');$('#shx').textContent=t('ok');FoxAns.seg()}
const av=(z=46)=>FOXSRC?`<img class="av" style="width:${z}px;height:${z}px" src="${FOXSRC}" alt="" onerror="avFb(this)">`:`<div style="width:${z}px">${fox()}</div>`;
function foxFallback(i){const d=document.createElement('div');d.style.cssText='width:160px;height:150px;margin:0 auto';d.innerHTML=fox();i.replaceWith(d)}
function avFb(i){const d=document.createElement('div');d.style.width=i.style.width;d.innerHTML=fox();i.replaceWith(d)}
function foxHop(){const f=$('#fx');if(!f)return;f.classList.remove('hop');void f.offsetWidth;f.classList.add('hop','talk');setTimeout(()=>f.classList.remove('talk'),1500)}
/* ---------- состояние + IndexedDB ---------- */
const DB={db:null,open(){return new Promise(r=>{try{const q=indexedDB.open('foxspeak',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>{this.db=q.result;r()};q.onerror=()=>r()}catch(e){r()}})},get(k){return new Promise(r=>{try{const q=this.db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()}catch(e){r()}})},set(k,v){try{this.db.transaction('kv','readwrite').objectStore('kv').put(v,k)}catch(e){}}};
let S={lang:'ru',acc:'en-US',rate:1,pitch:1,vol:1,learned:{},cyc:{},today:0,day:'',days:{},words:0,secs:0,seen:0,lofi:false,amode:'w',sr:{},timer:12,diff:'auto',tele:[],hist:[]};
const save=()=>DB.set('S',S);
const L=()=>S.lang;
const tr=i=>PHRASES[i][L()]||P[i][1]; /* перевод фразы на язык интерфейса; нет перевода → русский (честная пометка — Ф3.2) */
const today=()=>new Date().toISOString().slice(0,10);
function toast(t,ms){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),ms||2200)}
function confetti(){for(let i=0;i<28;i++){const e=document.createElement('span');e.className='cf';e.textContent=['🎉','✨','🦊','⭐'][i%4];e.style.left=Math.random()*100+'vw';e.style.animationDelay=Math.random()*.6+'s';document.body.append(e);setTimeout(()=>e.remove(),2800)}}
/* ---------- звук ---------- */
function say(t,l){if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang=l||S.acc;u.rate=S.rate;u.pitch=S.pitch;u.volume=S.vol;const fx=$("#fx");if(fx){fx.classList.add("talk");u.onend=u.onerror=()=>fx.classList.remove("talk")}speechSynthesis.cancel();speechSynthesis.speak(u)}
let ac,lo;const AC=()=>ac=ac||new(window.AudioContext||window.webkitAudioContext)();
function lofi(on){clearInterval(lo);lo=0;if(!on)return;AC();const ch=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,196,246.9]];let i=0;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=900;const g=ac.createGain();g.gain.value=.05*S.vol;f.connect(g);g.connect(ac.destination);const bar=()=>{ch[i++%4].forEach(fr=>{const o=ac.createOscillator(),e=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.value=fr;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.5,t+.4);e.gain.linearRampToValueAtTime(0,t+3.4);o.connect(e);e.connect(f);o.start();o.stop(t+3.5)})};bar();lo=setInterval(bar,3500)}
/* ---------- лиса ---------- */
const fox=()=>`<svg class="fox" viewBox="0 0 120 110" aria-hidden="true"><path d="M8 8 L46 30 L74 30 L112 8 L108 62 Q60 114 12 62Z" fill="#ff7a29"/><path d="M8 8 L36 28 L14 44Z M112 8 L84 28 L106 44Z" fill="#6b2a0c"/><path d="M12 62 Q60 114 108 62 Q84 76 60 72 Q36 76 12 62Z" fill="#fff4e6"/><g class="eye"><ellipse cx="42" cy="52" rx="6" ry="8" fill="#2a1200"/><ellipse cx="78" cy="52" rx="6" ry="8" fill="#2a1200"/></g><circle cx="60" cy="80" r="6" fill="#2a1200"/></svg>`;
function drop(t,sy){toast(t,3800);if(sy)say(sy)}
/* ---------- рендер ---------- */
let view='home';
function rank(w){return w>=3000?t('r4'):w>=1500?t('r3'):w>=800?t('r2'):t('r1')}
const wph=()=>S.secs>5?Math.round(S.words/S.secs*3600):0;
function setNav(){const V=[['home','🏠',N[L()][0]],['mat','📚',N[L()][1]],['trn','🎮',t('trn')],['prof','🦊',N[L()][2]]];$('#nav').innerHTML=V.map(v=>`<button class="${v[0]===view?'on':''}" data-v="${v[0]}">${v[1]}<br>${v[2]}</button>`).join('');$$('#nav button').forEach(b=>b.onclick=()=>{view=b.dataset.v;render()})}
function render(){setNav();setFlag();applyStatic();({home,mat,voc,prof,trn}[view]||home)();$('#app').scrollTop=0;navH()}
function navH(){const n=$('#nav');if(n)document.documentElement.style.setProperty('--navh',n.offsetHeight+'px')}
addEventListener('resize',navH);addEventListener('keydown',e=>{if(e.key==='Escape'){const m=$('#hm');if(m&&m.classList.contains('on'))m.classList.remove('on')}});
/* фраза дня: индекс = номер дня в году (1 января = 1, локальная дата) % число фраз; одна и та же весь день */
const dayNo=d=>Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5);
const podIdx=(d=new Date())=>dayNo(d)%PHRASES.length;
/* «Повторить: N слов» = слова во фразах, у которых по интервалам (S.sr, поле d) срок возврата уже наступил, плюс фразы, ждущие немедленного повтора (S.cyc). Учёт ведётся в FoxSR; нет данных → 0 */
function dueWords(){const n=Date.now(),ids=new Set(Object.keys(S.sr||{}).filter(i=>S.sr[i].d<=n&&P[i]).map(Number));Object.keys(S.cyc||{}).forEach(i=>{if(P[i])ids.add(+i)});let w=0;ids.forEach(i=>w+=P[i][0].split(' ').length);return w}
function home(){
 const pk=podIdx(),rw=dueWords(),g=Math.min(S.today/GOAL,1)*214,lgOpts=Object.keys(LN).map(k=>'<option value="'+k+'"'+(k===L()?' selected':'')+'>'+k.toUpperCase()+' '+LN[k]+'</option>').join('');
 $('#app').innerHTML=`<div class="stage" id="stg"><div class="fox-full" id="fx" role="button" aria-label="Fox"><img id="fimg" alt="" src="${FOXFULL}" onerror="foxFallback(this)"></div>
  <div class="stg-top row sp"><h1 style="font-size:26px">FoxSpeak</h1><select id="lg" aria-label="${t('ulang')}">${lgOpts}</select></div>
  <div class="note stg-q" id="fq" style="white-space:pre-line">${fres==='ok'?t('fqok'):fres==='err'?t('fqerr'):''}</div>
  ${giftN?'':`<div class="note tapme" id="tapme">👆 ${t('tapme')}</div>`}
  <div class="hbar"><button class="btn hgo" id="go" type="button">⚡ ${t('spr').toUpperCase()}</button>
   <div class="hrow"><button class="btn g" id="rpt" type="button" aria-label="${rw?t('repn').replace('{n}',rw):t('repz')}"${rw?'':' disabled style="opacity:.55"'}>🔁 ${t('rptn')}${rw?' · '+rw:''}</button>
   <button class="btn g hprog" id="hp" type="button" aria-label="${S.today}/${GOAL}"><svg viewBox="0 0 80 80" width="30" height="30" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="none" stroke="#fff2" stroke-width="10"/><circle cx="40" cy="40" r="34" fill="none" stroke="#6ef0c2" stroke-width="10" stroke-linecap="round" stroke-dasharray="${g} 214" transform="rotate(-90 40 40)"/></svg><b>${S.today}/${GOAL}</b></button></div></div></div>`;
 $('#lg').onchange=e=>{S.lang=e.target.value;save();render()};
 $('#go').onclick=()=>{hap(25);openSprint(false)};$('#rpt').onclick=()=>{if(dueWords()>0){hap(15);openSprint(true)}};$('#hp').onclick=()=>{hap(10);view='prof';render()};
 $('#fx').onclick=()=>{AC();ac.resume&&ac.resume();hap(20);foxHop();foxGift(pk)};
 foxNudge();
}
/* подарок Лиса по тапу: фраза дня → слово дня → фраза дня… (диалог и тема дня — после появления базы) */
let giftN=0,fqT=0;
function foxType(txt,en){const q=$('#fq');if(!q)return;clearInterval(fqT);clearTimeout(q._h);q.style.transition='none';q.style.opacity=1;q.textContent='';let i=0;fqT=setInterval(()=>{if(!$('#fq')){clearInterval(fqT);return}i++;q.textContent=txt.slice(0,i);if(i>=txt.length){clearInterval(fqT);if(en)say(en);q._h=setTimeout(()=>{q.style.transition='opacity .8s';q.style.opacity=0},7000)}},28)}
function foxGift(pk){const tp=$('#tapme');if(tp)tp.remove();const k=giftN++%2;if(k===0){foxType('✨ '+t('pod')+'\n'+P[pk][0]+' — '+tr(pk),P[pk][0]);return}
 const v=(S.vocab||[]).filter(e=>e.st==='learn'),e=v.length?v[(Math.random()*v.length)|0]:null;if(!e){foxType('✨ '+t('pod')+'\n'+P[pk][0]+' — '+tr(pk),P[pk][0]);return}foxType('📖 '+t('wod')+'\n'+e.en+' — '+nat(e),e.en)}
/* отклик на нажатие: вибрация (Android) и тихий «тик» (iPhone в Safari вибрацию не отдаёт) */
function hap(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
function tick(){try{if(!S.vol)return;AC();const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=620;g.gain.value=.05*S.vol;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.07);o.stop(ac.currentTime+.08)}catch(e){}}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.btn,.pill,#nav button'))tick()},true);
/* тренажёры: отдельная вкладка */
function trn(){const C=['linear-gradient(135deg,#ff7a29,#d94a4a)','linear-gradient(135deg,#6a4cff,#b24cff)','linear-gradient(135deg,#1fb98a,#2f7fd9)','linear-gradient(135deg,#ffb02e,#ff7a29)'];
 $('#app').innerHTML=`<h2 style="margin-top:4px">🎮 ${t('trn')}</h2><div class="trgrid">${['🎬','🎵','🗣️','🐾'].map((e,i)=>`<button class="tr trc" data-i="${i}" type="button" style="background:${C[i]}"><span class="tre">${e}</span><b>${t('n'+(i+1))}</b></button>`).join('')}</div>`;
 $$('.tr').forEach(b=>b.onclick=()=>{hap(20);FoxGames.open(+b.dataset.i)})}
/* «Предложить свой перевод»: ссылка наружу (Google Form), своего сервера и почты нет. Если SUGGEST.form пуст — кнопок нет нигде. Заполнить: form = ссылка вида https://docs.google.com/forms/d/e/…/viewform, entry = номера полей {id:'entry.N',lang:'entry.N',en:'entry.N',cur:'entry.N'} (пустое поле не подставляется) */
const SUGGEST={form:'https://docs.google.com/forms/d/e/1FAIpQLScJz3Vaj9oF4bVEVk8V6kWBa33b3chLFjCPrFuzCsgphCSnhA/viewform',entry:{id:'entry.559079827',lang:'entry.805235011',en:'entry.1865426698',cur:'entry.131562226',own:'entry.921468941'}};
const sgtOn=()=>!!SUGGEST.form;
const sgtBtn=(k,i,cls,st)=>sgtOn()?'<button class="'+cls+'" data-k="'+k+'" data-i="'+String(i).replace(/"/g,'&quot;')+'" type="button"'+(st?' style="'+st+'"':'')+'>✎ '+t('sgt')+'</button>':'';
function suggestUrl(d){if(!SUGGEST.form)return '';const q=['usp=pp_url'];Object.keys(SUGGEST.entry).forEach(k=>{if(SUGGEST.entry[k]&&d[k]!=null)q.push(SUGGEST.entry[k]+'='+encodeURIComponent(d[k]))});return SUGGEST.form+(SUGGEST.form.indexOf('?')<0?'?':'&')+q.join('&')}
function suggest(k,x){let d;
 if(k==='p'){const i=+x;if(!PHRASES[i])return;d={id:'phrase '+PHRASES[i].id,lang:S.lang.toUpperCase(),en:P[i][0],cur:tr(i)}}
 else{const e=(S.vocab||[]).find(v=>v.en===x);if(!e)return;d={id:'word '+e.en,lang:S.lang.toUpperCase(),en:e.en,cur:nat(e)}}
 const u=suggestUrl(d);if(u)window.open(u,'_blank','noopener')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.sgt');if(!b)return;e.stopPropagation();e.preventDefault();suggest(b.dataset.k,b.dataset.i)},true);
/* список фраз уровня CEFR (только просмотр; тап по строке — озвучка) */
function lvList(x){const ix=PHRASES.map((p,i)=>p.lvl===x?i:-1).filter(i=>i>=0);
 fxModal(`<h2>${x}</h2><div style="max-height:62vh;overflow:auto;text-align:left;margin:8px 0">${ix.map(i=>`<div class="lvr" data-i="${i}" style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.1)"><b>${P[i][0]}</b><div class="mut">${tr(i)}</div>${sgtBtn('p',i,'sgt sgt-s')}</div>`).join('')}</div><button class="btn big" id="lvx">${t('ok')}</button>`);
 $$('.lvr').forEach(r=>r.onclick=()=>say(P[+r.dataset.i][0]));$('#lvx').onclick=()=>$('#md').classList.remove('on')}
function fxModal(h){$('#mb').innerHTML=h;$('#md').classList.add('on')}
function reminder(){fxModal(`<h2>${t('bell')}</h2><input id="rt" type="time" value="19:00" style="font-size:30px;text-align:center;margin:10px 0"><button class="btn big" id="rk">${t('ok')}</button>`);$('#rk').onclick=()=>{const v=$('#rt').value;$('#md').classList.remove('on');if(/^\d\d:\d\d$/.test(v))mkIcs(v)}}
function mkIcs(t){const [h,m]=t.split(':'),d=new Date().toISOString().slice(0,10).replace(/-/g,'');
 const ics=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:fox-${Date.now()}\r\nDTSTAMP:${d}T000000Z\r\nDTSTART:${d}T${h}${m}00\r\nRRULE:FREQ=DAILY\r\nSUMMARY:FoxSpeak — ${GOAL} ${t('wd')} 🦊\r\nBEGIN:VALARM\r\nTRIGGER:PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:${t('ucal')}\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR`;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='foxspeak.ics';a.click()}
/* материалы */
let mt='s';
function mat(){
 const tabs=[['s',t('k3')],['c',t('k1')],['a',t('k2')],['l',t('lv')]];
 let h=`<h2 style="margin-top:4px">${N[L()][1]}</h2><div class="tabs">${tabs.map(t=>`<button class="pill ${t[0]===mt?'sel':''}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>`;
 if(mt==='c'){h+=`<div class="glass" style="padding:14px"><div class="mut">${t('utap')}</div><div class="grid" style="margin-top:8px">${CO.flatMap(c=>PR.map(p=>`<button class="pill sp1" data-s="${cf(p,c)}">${cf(p,c)}</button>`)).join('')}</div></div><h2>${t('uq')}</h2><div class="grid">${QS.map(q=>`<button class="pill sp1" data-s="${q}...?">${q}...?</button>`).join('')}</div>`}
 if(mt==='a'){h+=`<div class="kb">${ALPHA.map(x=>{const p=x.split(' ');return`<button class="pill sp1" style="padding:10px 0" data-s="${p[0]}. ${p[2]}">${p[0]}</button>`}).join('')}</div><h2>${t('usnd')}</h2><div class="grid">${DIG.map(d=>`<button class="pill sp1" data-s="${d[0]}. ${d[2]}">${d[0]} ${d[1]} ${d[2]}</button>`).join('')}</div>`}
 if(mt==='l'){h+=`<div class="mut" style="margin:6px 0 10px">${t('pbase')}: <b>${PHRASES.length}</b></div><div class="lvgrid">${['Pre-A1','A1','A2','B1','B2'].map(x=>`<button class="glass lvc lv" data-l="${x}" type="button"><b>${x}</b><span class="mut">${PHRASES.filter(p=>p.lvl===x).length}</span></button>`).join('')}</div>`}
 if(mt==='s'){h+=`<p class="mut">${t('ush27')}</p>${SHDRAFT[S.lang]?'<p class="mut">⚠ Черновик: перевод шпаргалок на этом языке ещё вычитывает носитель.</p>':''}`+CH2.map((c,i)=>`<details class="glass" style="padding:14px;margin-bottom:12px"><summary style="font-weight:800">${i+1}. ${shT(i,'title',c.ti)}${shT(i,'rule',c.ru)?': '+shT(i,'rule',c.ru):''}</summary><table>${c.r.map((r,j)=>`<tr><td>${shT(i,'ex'+(j+1),r[0])}</td><td class="sp1 en" data-s="${r[1].replace(/[^\w' ]/g,'')}"><b>${r[1]}</b> 🔊</td></tr>`).join('')}</table><p class="mut">${shT(i,'quiz',c.q[0])}</p><div class="row">${c.q[1].map((o,j)=>`<button class="pill chk" data-ok="${j===c.q[2]?1:0}">${o}</button>`).join('')}</div></details>`).join('')}
 $('#app').innerHTML=h;
 $$('[data-t]').forEach(b=>b.onclick=()=>{mt=b.dataset.t;mat()});
 $$('.sp1').forEach(b=>b.onclick=()=>say(b.dataset.s));$$('.lv').forEach(b=>b.onclick=()=>{hap(15);lvList(b.dataset.l)});$$('.lv').forEach(b=>b.onclick=()=>lvList(b.dataset.l));
 $$('.chk').forEach(b=>b.onclick=()=>{const ok=b.dataset.ok==='1';b.style.background=ok?'#2fbf8e':'#d94a4a';if(ok)confetti()})}
/* профиль */
function prof(){
 const ac=[[t('uv1'),'en-US'],[t('uv2'),'en-GB'],[t('uv3'),'en-CA'],[t('uv4'),'en-AU']];
 const w=wph(),fl=(.38+.62*Math.min(w/3000,1)).toFixed(3),g=Math.min(S.today/GOAL,1)*214,wk=[1,2,3,4,5,6,7].map(i=>{try{return new Intl.DateTimeFormat(S.lang,{weekday:'short'}).format(new Date(2024,0,i))}catch(e){return['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i-1]}}),d0=new Date(),mon=new Date(d0);mon.setDate(d0.getDate()-((d0.getDay()+6)%7));
 $('#app').innerHTML=`<h2 style="margin-top:4px">${N[L()][2]}</h2>
 <div class="glass" style="padding:14px;text-align:center"><div class="flame" role="img" aria-label="${S.sw||0} ${t('wph')}" style="--fs:${fl}"><svg viewBox="0 0 64 80" class="fl-o" aria-hidden="true"><path d="M32 4C36 18 54 30 54 52C54 68 44 78 32 78C20 78 10 68 10 52C10 40 17 33 21 24C23 31 27 34 30 33C27 24 28 13 32 4Z" fill="#ff7a29"/></svg><svg viewBox="0 0 64 80" class="fl-i" aria-hidden="true"><path d="M32 34C35 42 44 48 44 60C44 70 38 76 32 76C26 76 20 70 20 60C20 53 26 50 28 44C30 47 31 48 33 47C31 43 31 38 32 34Z" fill="#ffd166"/></svg></div><div><b style="font-size:22px">${S.sw||0}</b> <span class="mut">${t('wph')}</span></div><div class="note" style="font-size:19px">${rank(w)}</div><div class="row" style="justify-content:center;gap:8px;margin-top:4px"><svg viewBox="0 0 80 80" width="38"><circle cx="40" cy="40" r="34" fill="none" stroke="#fff2" stroke-width="10"/><circle cx="40" cy="40" r="34" fill="none" stroke="#6ef0c2" stroke-width="10" stroke-linecap="round" stroke-dasharray="${g} 214" transform="rotate(-90 40 40)"/></svg><span style="text-align:left;line-height:1.3;font-size:13px"><span class="mut">${t('tdy')}</span> <b>${S.today}/${GOAL}</b> <span class="mut">${t('wd')}</span><br><span class="mut">${t('pbase')}</span> <b>${PHRASES.length}</b></span></div></div>
 <div class="glass row sp" style="padding:12px;margin-top:12px">${wk.map((x,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);const kk=d.toISOString().slice(0,10);return`<div style="text-align:center"><div class="mut">${x}</div><div style="font-size:20px">${S.days[kk]?'🔥':'○'}</div></div>`}).join('')}</div>
 <button class="btn g" id="gv" type="button" style="width:100%;margin-top:12px">📖 ${t('vk')} · ${(S.vocab||[]).length}</button>

 <div class="glass" style="padding:16px"><h3>${t('pv')}</h3><div class="g2">${ac.map(a=>`<button class="pill ac ${a[1]===S.acc?'sel':''}" data-a="${a[1]}">${a[0]}</button>`).join('')}</div>
 <label>${t('sp')} <b id="v1">${S.rate}x</b><input type="range" id="r1" min=".6" max="1.4" step=".1" value="${S.rate}"></label>
 <label>${t('pt')} <b id="v2">${S.pitch}</b><input type="range" id="r2" min=".7" max="1.3" step=".1" value="${S.pitch}"></label>
 <label>${t('vl')} <b id="v3">${Math.round(S.vol*100)}%</b><input type="range" id="r3" min="0" max="1" step=".05" value="${S.vol}"></label>
 <div class="row" style="margin-top:10px"><button class="btn g" id="tv">${t('chk')}</button></div></div>
 <div class="glass" style="padding:16px;margin-top:12px"><h3>${t('dt')}</h3><div class="mut" style="margin:4px 0 8px;font-size:13px">${t('dtx')}</div><div class="g2">${[['🍃 '+t('d1'),'low'],['📊 '+t('d2'),'mid'],['🔥 '+t('d3'),'high'],['✨ '+t('d4'),'auto']].map(d=>`<button class="pill df ${d[1]===S.diff?'sel':''}" data-d="${d[1]}">${d[0]}</button>`).join('')}</div><div class="tabs">${[12,14,16,18,20,0].map(t=>`<button class="pill tm ${t===S.timer?'sel':''}" data-t="${t}">${t||'∞'}</button>`).join('')}</div></div>
 <div class="glass row sp" style="padding:16px;margin-top:12px"><b>🎧 ${t('lf')}</b><button class="pill ${S.lofi?'sel':''}" id="lf">${S.lofi?t('von'):t('voff')}</button></div>
  <button class="btn g" id="bell" type="button" style="width:100%;margin-top:12px">${t('bell')}</button>${sgtOn()?`<button class="btn g" id="fb" type="button" style="width:100%;margin-top:12px">✎ ${t('fbk')}</button>`:''}
 <h2>${t('mh')}</h2><div class="row" style="gap:6px"><button class="btn g" id="cl" aria-label="${t('uback')}" style="padding:12px 14px">‹</button><div class="sl mc" id="mc" style="flex:1;min-width:0">${METH.map((m,i)=>`<div><button class="glass mcard" data-m="${i}"><div style="font-size:44px">${m[0]}</div><b>${mth(i,0)}</b></button></div>`).join('')}</div><button class="btn g" id="cr" aria-label="${t('ufwd')}" style="padding:12px 14px">›</button></div>`;
 $('#gv').onclick=()=>{view='voc';render()};
 $$('.ac').forEach(b=>b.onclick=()=>{S.acc=b.dataset.a;save();say('Hello! Nice to meet you');prof()});
 [['r1','rate','v1','x'],['r2','pitch','v2',''],['r3','vol','v3','%']].forEach(([i,k,v,u])=>$('#'+i).oninput=e=>{S[k]=+e.target.value;$('#'+v).textContent=u==='%'?Math.round(S[k]*100)+'%':S[k]+u;save()});
 $('#tv').onclick=()=>say('Wow, oh my God! Let\'s hit the road!');
  $$('.df').forEach(b=>b.onclick=()=>{S.diff=b.dataset.d;save();prof()});
 $$('.tm').forEach(b=>b.onclick=()=>{S.timer=+b.dataset.t;save();prof()});
 $('#lf').onclick=()=>{S.lofi=!S.lofi;lofi(S.lofi);save();prof()};$('#bell').onclick=reminder;if($('#fb'))$('#fb').onclick=()=>window.open(suggestUrl({lang:S.lang}),'_blank','noopener');
 $$('.mcard').forEach(b=>b.onclick=()=>meth(+b.dataset.m));
 $('#cl').onclick=()=>$('#mc').scrollBy({left:-$('#mc').clientWidth,behavior:'smooth'});$('#cr').onclick=()=>$('#mc').scrollBy({left:$('#mc').clientWidth,behavior:'smooth'})}
/* ---------- спринт ---------- */
/* сложность: сколько ЛИШНИХ слов в наборе. low 2, mid 3, high 5; auto — по последним 10 ответам (верно без подсказки = 1): меньше 10 ответов → 3; ≥9 верных → 5; ≤6 → 2; иначе 3 */
function hist(v){S.hist=(S.hist||[]).concat(v?1:0).slice(-10)}
function nExtra(){const d=S.diff;if(d==='low')return 2;if(d==='high')return 5;if(d==='auto'){const h=S.hist||[];if(h.length<10)return 3;const k=h.reduce((a,b)=>a+b,0);return k>=9?5:k<=6?2:3}return 3}
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function bankX(p){const n=nExtra();let x=shuf(p.d);
 if(n<=x.length)x=x.slice(0,n);
 else{const have=new Set(p.e.concat(p.d).map(w=>w.toLowerCase())),pool=[];
  const add=f=>PHRASES.forEach(q=>{if(q!==p&&f(q))q.d.forEach(w=>{const k=w.toLowerCase();if(!have.has(k)){have.add(k);pool.push(w)}})});
  add(q=>q.h===p.h);const near=shuf(pool).slice(0,n-x.length);if(near.length<n-x.length){pool.length=0;near.forEach(w=>have.add(w.toLowerCase()));add(()=>true)}
  x=x.concat(near,near.length<n-x.length?shuf(pool).slice(0,n-x.length-near.length):[])}
 return shuf(p.e.concat(x))}
let cur=-1,pos=0,built=[],bank=[],used=[],tmr,tleft,lastI=-1,sess=0,run=0,busy=false,hinted=false,srk='new',errs=0;
const clean=w=>w.replace(/[.,!?]/g,'').toLowerCase();
let dueMode=false; /* true = спринт только по просроченным фразам (кнопка «К повторению сейчас») */
function openSprint(due){dueMode=!!due;speechSynthesis&&speechSynthesis.cancel();$('#sp').classList.add('on');sess=0;S.sw=0;run=0;if(!S.seen){tour();return}nextP()}
function tour(){const T=[t('ut1'),t('atour'),t('ut3'),t('ut4')];let i=0;$('#tour').classList.add('on');const s=()=>{$('#tn').textContent=t('ustep')+' '+(i+1);$('#tp').textContent=T[i];$('#tb2').textContent=i<3?t('unext'):t('ugo')};s();$('#tb2').onclick=()=>{if(++i<4)s();else{$('#tour').classList.remove('on');S.seen=1;save();nextP()}}}
function nextP(){
 clearInterval(tmr);busy=false;hinted=false;errs=0;FoxAns.reset();
 Object.keys(S.cyc).forEach(k=>{if(S.cyc[k]>=2)delete S.cyc[k]});
 const pk=FoxSR.pick(lastI,dueMode);
 if(!pk){if(dueMode){if(dueWords()===0)drop(t('repz'))}else if(Object.keys(S.learned).length>=P.length){confetti();drop(t('udone'))}else drop(t('afrz'));save();closeSprint(true);return}
 cur=pk.i;srk=pk.k;lastI=cur;pos=0;built=[];bank=bankX(PHRASES[cur]);used=[];if(cur in S.cyc)S.cyc[cur]++;
 $('#cal').textContent=cur in S.cyc?t('rcnt').replace('%n',S.cyc[cur]):'';
 FoxAns.render();
 $('#cd').classList.remove('f');$('#cd').onclick=null;drawBack();hud();
 tleft=S.timer;timerStart()}
function flip(){$('#cd').classList.add('f');$('#cd').onclick=null}
function hud(){$('#hud').textContent=`${S.sw||0} ${t('wph')} · ${rank(wph())}`;$('#tt').textContent=t('tdy')+' '+S.today+'/'+GOAL}
function timerStart(){const T=S.timer;if(!T){$('#tb').style.width='100%';tmr=setInterval(()=>{S.secs+=.1},100);return}$('#tb').style.width='100%';tmr=setInterval(()=>{tleft-=.1;S.secs+=.1;$('#tb').style.width=Math.max(0,tleft/T*100)+'%';if(tleft<=0)miss(true)},100)}
function drawBack(){
 $('#bk').innerHTML=`<div class="mut">${tr(cur)}</div><h2 style="min-height:36px;margin:0">${built.join(' ')||'…'}</h2>${errs?`<div class="mut">✖ ${errs}/3</div>`:''}<div class="pills">${bank.map((w,i)=>`<button class="pill wd" data-i="${i}"${used.includes(i)?' disabled style="opacity:.25"':''}>${w}</button>`).join('')}</div>`;
 $$('.wd').forEach(b=>b.onclick=e=>{e.stopPropagation();pick(b)})}
function pick(b){if(busy)return;const p=PHRASES[cur],i=+b.dataset.i,w=bank[i];
 if(w===p.e[pos]){built.push(w);used.push(i);pos++;if(pos>=p.e.length){if(isCorrect(p,built))win();else miss(false)}else drawBack()}
 else{errs++;run=0;if(errs>=3)miss(false);else{drawBack();const nb=$(`#bk .wd[data-i="${i}"]`);if(nb){nb.style.background='#d94a4a';setTimeout(()=>{nb.style.background=''},600)}}}}
function win(){fres='ok';hist(!hinted&&!errs);busy=true;clearInterval(tmr);const wc=P[cur][0].split(' ').length;S.words+=wc;S.sw=(S.sw||0)+wc;S.today+=wc;S.days[today()]=1;sess++;run++;
 FoxSR.ok(cur,srk,hinted||errs>0);
 say(P[cur][0]);if(S.today>=GOAL&&S.today-wc<GOAL){confetti();drop(t('ugoal'))}
 else if(run===4)drop("Wow! Oh my God, you're flying!","Wow! Oh my God, you're flying!");
 else if(run===3)drop(t('urec').replace('{n}',Math.max(1,Math.ceil((wph()+1)/200))));
 save();hud();setTimeout(nextP,900)}
function miss(timeout){if(busy)return;fres='err';hist(0);busy=true;clearInterval(tmr);FoxAns.reset();FoxSR.bad(cur);run=0;
 S.tele.push({t:Date.now(),i:cur,type:timeout?'timeout':'wrong'});S.tele=S.tele.slice(-200);save();
 $('#bk').innerHTML=`<div class="mut">${t('rt')}</div><h2>${P[cur][0]}</h2><div class="note">${t('rp2')}</div>`;$('#cd').classList.add('f');say(P[cur][0]);setTimeout(nextP,1800)}
function closeSprint(done){clearInterval(tmr);FoxAns.reset();$('#sp').classList.remove('on');$('#sh').classList.remove('on');
 if(!done&&sess>0){S.tele.push({t:Date.now(),type:'exit'});save();setTimeout(()=>drop(t('usaved')),300)}
 save();render()}
$('#spx').onclick=()=>closeSprint(false);
$('#vb').onclick=()=>{if(cur<0)return;if(!S.voiceAsked){fxModal(`<div style="font-size:40px">🗣️</div><div class="g2">${[[t('uv1'),'en-US'],[t('uv2'),'en-GB'],[t('uv3'),'en-CA'],[t('uv4'),'en-AU']].map(a=>`<button class="pill vc" data-a="${a[1]}">${a[0]}</button>`).join('')}</div>`);$$('.vc').forEach(b=>b.onclick=()=>{S.voiceAsked=1;S.acc=b.dataset.a;save();$('#md').classList.remove('on');say(P[cur][0])});return}say(P[cur][0])};

$('#hb').onclick=()=>{if(cur<0||busy)return;hinted=true;if(!(cur in S.cyc))S.cyc[cur]=0;run=0;save();const a=AS[cur]||[t('uscene').replace('{фраза}',tr(cur)),`${t('usay')} <b>${P[cur][0]}</b>`];
 const sl=[`${av(64)}<div style="font-size:64px">${EM[cur]}</div><div class="note" style="font-size:26px">${a[0]}</div>`,`<div style="font-size:64px">🧩</div><p style="font-size:20px">${a[1]}</p>`,`<p class="mut">${tr(cur)}</p><h2>${P[cur][0]}</h2><button class="btn" id="sv" style="font-size:28px">🗣️</button><div class="note">${t('uhear')}</div>`];
 $('#sl').innerHTML=sl.map(x=>`<div>${x}</div>`).join('');$('#dt').innerHTML=sl.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('');$('#sl').scrollLeft=0;$('#sh').classList.add('on');
 $('#sv').onclick=()=>say(P[cur][0]);say(a[0].replace(/<[^>]+>/g,''),'ru-RU')};
$('#sl').onscroll=e=>{const i=Math.round(e.target.scrollLeft/e.target.clientWidth);$$('#dt i').forEach((d,j)=>d.classList.toggle('on',j===i))};
$('#shx').onclick=()=>$('#sh').classList.remove('on');

Object.assign(D,{
n1:'Кино-дублёр|Кино-дублёр|Kino-dublyor|Кино-дублёр|Кино-дублёр|Кино-дублёр|Film Dublörü|Kino-dublýor',
n2:'Ритм-караоке|Ритм-караоке|Ritm-karaoke|Ритм-караоке|Ритм-караоке|Ритм-караоке|Ritim Karaoke|Ritm-karaoke',
n3:'Shadowing (Эхо)|Shadowing (Яңгыраш)|Shadowing (Aks-sado)|Shadowing (Акси садо)|Shadowing (Жаңғырық)|Shadowing (Жаңырык)|Shadowing (Yankı)|Shadowing (Ýaň)',
n4:'Лисий След|Төлке эзе|Tulki izi|Пайраҳаи Рӯбоҳ|Түлкі ізі|Түлкү изи|Tilki İzi|Tilki yzy',
vk:'Словарь|Сүзлек|Lug‘at|Луғат|Сөздік|Сөздүк|Sözlük|Sözlük',
v1:'Учим|Өйрәнәбез|O‘rganamiz|Меомӯзем|Үйренеміз|Үйрөнөбүз|Öğreniyoruz|Öwrenýäris',
v2:'Выучено|Өйрәнелде|O‘rganildi|Омӯхта шуд|Үйренілді|Үйрөнүлдү|Öğrenildi|Öwrenildi',
v3:'Моя база|Минем база|Mening bazam|Захираи ман|Менің қорым|Менин базам|Kayıtlarım|Meniň gaznam',
va:'+ Добавить слова|+ Сүз өстәргә|+ So‘z qo‘shish|+ Илова кардани калима|+ Сөз қосу|+ Сөз кошуу|+ Kelime ekle|+ Söz goş',
a1:'⚡ Усилить повтор|⚡ Кабатлауны көчәйтү|⚡ Takrorni kuchaytirish|⚡ Такрорро қавӣ кардан|⚡ Қайталауды күшейту|⚡ Кайталоону күчөтүү|⚡ Tekrarı güçlendir|⚡ Gaýtalamagy güýçlendir',
a2:'🎓 Перенести в «Выучено»|🎓 «Өйрәнелде»гә күчерү|🎓 «O‘rganildi»ga o‘tkazish|🎓 Ба «Омӯхта шуд» гузарондан|🎓 «Үйренілді» бөліміне көшіру|🎓 «Үйрөнүлдү» бөлүмүнө өткөрүү|🎓 «Öğrenildi»ye taşı|🎓 «Öwrenildi» geçir',
a3:'🔖 Перенести в «Мою базу»|🔖 «Минем база»га күчерү|🔖 «Mening bazam»ga o‘tkazish|🔖 Ба «Пойгоҳи ман» гузарондан|🔖 «Менің қорыма» көшіру|🔖 «Менин базама» өткөрүү|🔖 «Kayıtlarım»a taşı|🔖 «Meniň gaznama» geçir',
a4:'🗑️ Удалить|🗑️ Бетерү|🗑️ O‘chirish|🗑️ Нест кардан|🗑️ Жою|🗑️ Өчүрүү|🗑️ Sil|🗑️ Poz',
r1:'Лисёнок|Төлке баласы|Tulkicha|Рӯбоҳбача|Түлкіш|Түлкү баласы|Tilki Yavrusu|Tilki çagasy',
r2:'Рыжий хвост|Кызыл койрык|Qizil dum|Думи сурх|Қызыл құйрық|Кызыл куйрук|Kızıl Kuyruk|Gyzyl guýruk',
r3:'Хитрый лис|Хәйләкәр төлке|Ayyor tulki|Рӯбоҳи маккор|Айлакер түлкі|Куу түлкү|Kurnaz Tilki|Mekir tilki',
r4:'Альфа-Лис|Альфа-төлке|Alfa-tulki|Рӯбоҳи алфа|Альфа-түлкі|Альфа-түлкү|Alfa Tilki|Alfa tilki'});
Object.assign(D,{
ulang:'Язык|Тел|Til|Забон|Тіл|Тил|Dil|Dil',
usaved:'Прогресс сохранён, продолжай когда удобно|Прогресс сакланды, уңайлы булганда дәвам ит|Jarayon saqlandi, qulay bo‘lganda davom ettir|Пешрафт захира шуд, ҳар вақт мехоҳӣ идома деҳ|Прогресс сақталды, ыңғайлы кезде жалғастыр|Прогресс сакталды, ыңгайлуу убакта улант|İlerleme kaydedildi, uygun olduğunda devam et|Ösüş saklandy, amatly wagtyňda dowam et',
ucal:'Пора заниматься|Шөгыльләнергә вакыт|Shug‘ullanish vaqti keldi|Вақти машғулият шуд|Дайындалатын уақыт келді|Машыгууга убакыт келди|Çalışma zamanı|Meşgullanmagyň wagty geldi',
utap:'Нажми — услышишь|Бас — ишетерсең|Bos — eshitasan|Пахш кун — мешунавӣ|Бас — естисің|Бас — угасың|Dokun — duyacaksın|Bas — eşidersiň',
uq:'Вопросы|Сораулар|Savollar|Саволҳо|Сұрақтар|Суроолор|Sorular|Soraglar',
usnd:'Звуки|Авазлар|Tovushlar|Овозҳо|Дыбыстар|Тыбыштар|Sesler|Sesler',
ush27:'27 шпаргалок — нажми на название, чтобы открыть|27 шпаргалка — ачу өчен исеменә бас|27 ta yordamchi jadval — ochish uchun nomini bos|27 варақаи ёрирасон — барои кушодан ба номаш пахш кун|27 шпаргалка — ашу үшін атауын бас|27 шпаргалка — ачуу үчүн аталышын бас|27 kopya kâğıdı — açmak için adına dokun|27 şpargalka — açmak üçin adyna bas',
uv1:'👩 Эмма|👩 Эмма|👩 Emma|👩 Эмма|👩 Эмма|👩 Эмма|👩 Emma|👩 Emma',
uv2:'👨 Лиам|👨 Лиам|👨 Liam|👨 Лиам|👨 Лиам|👨 Лиам|👨 Liam|👨 Liam',
uv3:'👩 Хлоя|👩 Хлоя|👩 Xloya|👩 Хлоя|👩 Хлоя|👩 Хлоя|👩 Chloe|👩 Hloýa',
uv4:'👨 Ноа|👨 Ноа|👨 Noa|👨 Ноа|👨 Ноа|👨 Ноа|👨 Noah|👨 Noa',
uback:'Назад|Артка|Orqaga|Ба қафо|Артқа|Артка|Geri|Yza',
ufwd:'Вперёд|Алга|Oldinga|Ба пеш|Алға|Алга|İleri|Öňe',
ut1:'1/4 · Сверху — спидометр речи и таймер на фразу. Время бежит!|1/4 · Өстә — сөйләм спидометры һәм фразага таймер. Вакыт бара!|1/4 · Yuqorida — nutq spidometri va ibora taymeri. Vaqt ketmoqda!|1/4 · Дар боло — спидометри нутқ ва таймер барои ибора. Вақт мегузарад!|1/4 · Жоғарыда — сөйлеу спидометрі мен фраза таймері. Уақыт зымырап жатыр!|1/4 · Жогоруда — сүйлөө спидометри жана фраза таймери. Убакыт өтүп жатат!|1/4 · Üstte konuşma hız göstergesi ve cümle zamanlayıcısı var. Zaman akıyor!|1/4 · Ýokarda — gürleýiş spidometri we sözlem taýmeri. Wagt geçýär!',
ut3:'3/4 · Лис озвучит ассоциацию вслух — листай точки • • •|3/4 · Төлке ассоциацияне кычкырып әйтер — нокталарны күчер • • •|3/4 · Tulki assotsiatsiyani ovoz chiqarib aytadi — nuqtalarni varaqla • • •|3/4 · Рӯбоҳ ассотсиатсияро бо овози баланд мегӯяд — нуқтаҳоро варақ зан • • •|3/4 · Түлкі ассоциацияны дауыстап айтады — нүктелерді жылжыт • • •|3/4 · Түлкү ассоциацияны үн чыгарып айтат — чекиттерди жылдыр • • •|3/4 · Tilki çağrışımı sesli okur — noktaları kaydır • • •|3/4 · Tilki assosiasiýany sesli okar — nokatlary süýşür • • •',
ut4:'4/4 · Выход сверху ✕. Задание будет повторяться, пока не выучишь.|4/4 · Чыгу өстә ✕. Бирем өйрәнгәнче кабатланачак.|4/4 · Chiqish yuqorida ✕. Topshiriq o‘rganmaguningcha takrorlanadi.|4/4 · Баромад дар боло ✕. Супориш то омӯхтанат такрор мешавад.|4/4 · Шығу жоғарыда ✕. Тапсырма жаттап алғанша қайталанады.|4/4 · Чыгуу жогоруда ✕. Тапшырма үйрөнгөнчө кайталанат.|4/4 · Çıkış üstte ✕. Görev öğrenene kadar tekrarlanır.|4/4 · Çykyş ýokarda ✕. Ýumuş öwrenýänçäň gaýtalanar.',
ustep:'Шаг|Адым|Qadam|Қадам|Қадам|Кадам|Adım|Ädim',
unext:'Дальше|Алга|Keyingi|Баъдӣ|Әрі қарай|Андан ары|İleri|Indiki',
ugo:'Поехали|Киттек|Qani ketdik|Рафтем|Кеттік|Кеттик|Başlayalım|Başladyk',
udone:'Все фразы выучены! 🎉|Барлык фразалар өйрәнелде! 🎉|Barcha iboralar o‘rganildi! 🎉|Ҳамаи ибораҳо омӯхта шуданд! 🎉|Барлық фразалар үйренілді! 🎉|Бардык фразалар үйрөнүлдү! 🎉|Tüm cümleler öğrenildi! 🎉|Ähli sözlemler öwrenildi! 🎉',
ugoal:'Цель дня закрыта!|Көн максаты үтәлде!|Kun maqsadi bajarildi!|Ҳадафи рӯз иҷро шуд!|Күн мақсаты орындалды!|Күндүн максаты аткарылды!|Günlük hedef tamamlandı!|Günüň maksady ýerine ýetirildi!',
urec:'Ещё {n} слов до рекорда темпа?|Темп рекордына кадәр тагын {n} сүзме?|Temp rekordigacha yana {n} ta so‘zmi?|То рекорди суръат боз {n} калима?|Қарқын рекордына дейін тағы {n} сөз бе?|Ылдамдык рекордуна чейин дагы {n} сөзбү?|Tempo rekoruna {n} kelime daha mı?|Temp rekordyna çenli ýene {n} sözmi?',
uscene:'Представь сцену: «{фраза}»|Сәхнәне күз алдына китер: «{фраза}»|Sahnani tasavvur qil: «{фраза}»|Саҳнаро тасаввур кун: «{фраза}»|Көріністі елестет: «{фраза}»|Көрүнүштү элестет: «{фраза}»|Sahneyi hayal et: «{фраза}»|Sahnany göz öňüne getir: «{фраза}»',
usay:'Скажи по-английски:|Инглизчә әйт:|Inglizcha ayt:|Бо забони англисӣ бигӯ:|Ағылшынша айт:|Англисче айт:|İngilizce söyle:|Iňlisçe aýt:',
uhear:'💡 Нажми, чтобы услышать|💡 Ишетү өчен бас|💡 Eshitish uchun bos|💡 Барои шунидан пахш кун|💡 Есту үшін бас|💡 Угуу үчүн бас|💡 Duymak için dokun|💡 Eşitmek üçin bas',
uhi:'Привет! Я Лис. Давай учить английский!|Сәлам! Мин Төлке. Әйдә инглиз телен өйрәник!|Salom! Men Tulkiman. Qani, ingliz tilini o‘rganamiz!|Салом! Ман Рӯбоҳ ҳастам. Биё забони англисиро меомӯзем!|Сәлем! Мен Түлкімін. Ағылшын тілін бірге үйренейік!|Салам! Мен Түлкүмүн. Кел, англис тилин үйрөнөлү!|Merhaba! Ben Tilki. Hadi İngilizce öğrenelim!|Salam! Men Tilki. Geliň, iňlis dilini öwreneliň!',
uupd:'Фразы обновлены: прогресс начат заново|Фразалар яңартылды: прогресс яңадан башланды|Iboralar yangilandi: jarayon boshidan boshlandi|Ибораҳо нав шуданд: пешрафт аз нав оғоз ёфт|Фразалар жаңартылды: прогресс қайта басталды|Фразалар жаңыртылды: прогресс кайра башталды|Cümleler güncellendi: ilerleme sıfırlandı|Sözlemler täzelendi: ösüş täzeden başlandy'
});
Object.assign(D,{dtx:'Лишних слов в наборе: низкая — 2, средняя — 3, высокая — 5. Авто подбирает по последним 10 ответам.|Җыелмадагы артык сүзләр: түбән — 2, уртача — 3, югары — 5. Авто соңгы 10 җавап буенча сайлый.|To‘plamdagi ortiqcha so‘zlar: past — 2, o‘rta — 3, yuqori — 5. Avto oxirgi 10 ta javobga qarab tanlaydi.|Калимаҳои зиёдатӣ дар маҷмӯа: паст — 2, миёна — 3, баланд — 5. Авто аз рӯи 10 ҷавоби охирин интихоб мекунад.|Жинақтағы артық сөздер: төмен — 2, орташа — 3, жоғары — 5. Авто соңғы 10 жауап бойынша таңдайды.|Топтомдогу ашыкча сөздөр: төмөн — 2, орточо — 3, жогору — 5. Авто акыркы 10 жооп боюнча тандайт.|Sette fazladan kelime: düşük — 2, orta — 3, yüksek — 5. Otomatik son 10 cevaba göre seçer.|Toplumdaky artykmaç sözler: pes — 2, orta — 3, ýokary — 5. Awto soňky 10 jogaba görä saýlaýar.',pod:'Фраза дня|Көн фразасы|Kun iborasi|Ибораи рӯз|Күн фразасы|Күндүн фразасы|Günün cümlesi|Günüň sözlemi'});
const MT=['Комфортный темп|Уңайлы тизлек|Qulay tempo|Суръати қулай|Ыңғайлы қарқын|Ыңгайлуу ылдамдык|Rahat tempo|Amatly tizlik','Скорость речи|Сөйләм тизлеге|Nutq tezligi|Суръати нутқ|Сөйлеу жылдамдығы|Сүйлөө ылдамдыгы|Konuşma hızı|Gürlemek tizligi','Живая база|Тере база|Jonli baza|Захираи зинда|Тірі қор|Тирүү база|Canlı havuz|Janly gazna','Ассоциации|Ассоциацияләр|Assotsiatsiyalar|Ассотсиатсияҳо|Ассоциациялар|Ассоциациялар|Çağrışımlar|Assosiasiýalar','Максимум 2 повтора|2 кабатлау чиге|Ko‘pi bilan 2 takror|Ҳадди аксар 2 такрор|Көбі 2 қайталау|Эң көп 2 кайталоо|En fazla 2 tekrar|Iň köp 2 gaýtalama','Мощная практика|Көчле практика|Kuchli amaliyot|Амалияи пурқувват|Қуатты практика|Күчтүү практика|Güçlü pratik|Güýçli tejribe'];
const ME=['Выбирай таймер сам: начни спокойно, ускоряйся, когда рука тянется к слову.|Таймерны үзең сайла: акрын башла, тизләнә бар.|Taymerni o‘zing tanla: sekin boshla, keyin tezlash.|Таймерро худат интихоб кун: оҳиста оғоз кун, баъд тез шав.|Таймерді өзің таңда: баяу баста, кейін жеделде.|Таймерди өзүң танда: жай башта, андан соң ылдамда.|Zamanlayıcıyı sen seç: yavaş başla, sonra hızlan.|Taýmeri özüň saýla: ýuwaş başla, soň çalt ýör.','Спидометр считает слова в спринте: цель — говорить без пауз на перевод.|Спидометр спринттагы сүзләрне саный: максат — тәрҗемә өчен тукталмау.|Spidometr sprintdagi so‘zlarni sanaydi: maqsad — tarjima uchun to‘xtamaslik.|Спидометр калимаҳоро дар спринт мешуморад: ҳадаф — бе таваққуф ба тарҷума гап задан.|Спидометр спринттегі сөздерді санайды: мақсат — аудару үшін тоқтамау.|Спидометр спринттеги сөздөрдү эсептейт: максат — которуу үчүн токтобой сүйлөө.|Hız göstergesi sprintteki kelimeleri sayar: amaç çeviri için durmadan konuşmak.|Spidometr sprintdäki sözleri sanaýar: maksat — terjime üçin durman gürlemek.','Только живые фразы из разговора — готовые кирпичики, которые ты переставляешь под себя.|Сөйләшү фразалары гына — үзеңә җайлаштырырлык әзер кирпечләр.|Faqat jonli suhbat iboralari — o‘zingga moslashtiriladigan tayyor g‘ishtlar.|Танҳо ибораҳои зинда — хиштҳои тайёр, ки онҳоро ба худ мутобиқ мекунӣ.|Тек тірі сөйлеу фразалары — өзіңе бейімдейтін дайын кірпіштер.|Жандуу сүйлөшүү фразалары — өзүңө ылайыктай турган даяр кирпичтер.|Sadece gerçek konuşma kalıpları: kendine uyarlayacağın hazır tuğlalar.|Diňe janly gürrüň sözlemleri — özüňe uýgunlaşdyrjak taýýar kerpiçler.','Лис находит созвучие и рисует сцену — смешная картинка запоминается с первого раза.|Төлке охшаш яңгырашны таба һәм сәхнә сыза — көлке рәсем бер тапкырда истә кала.|Tulki jaranglashuvni topib, sahna chizadi — kulgili rasm bir martada yodda qoladi.|Рӯбоҳ ҳамоҳангиро меёбад ва саҳна мекашад — тасвири хандовар якбора ҳифз мешавад.|Түлкі үндестікті тауып, көрініс салады — күлкілі сурет бірден жатталады.|Түлкү үндөштүктү таап, көрүнүш тартат — күлкүлүү сүрөт бир жолуда эсте калат.|Tilki benzer sesi bulur ve sahne çizer: komik resim ilk seferde akılda kalır.|Tilki sesdeşligi tapýar we sahna çekýär — gülkünç surat ilkinji gezekde ýadda galýar.','Ошибся или взял подсказку — фраза вернётся сразу, но не больше 2 раз подряд; дальше она придёт позже.|Хата ясадың яки ярдәм алдың — фраза тиз кире кайта, ләкин рәттән 2 тапкырдан артык түгел; аннан соң соңрак киләчәк.|Xato qilsang yoki maslahat olsang — ibora darrov qaytadi, lekin ketma-ket 2 martadan ko‘p emas; keyin u keyinroq keladi.|Хато кунӣ ё маслиҳат гирӣ — ибора фавран бармегардад, вале на беш аз 2 бор пай дар пай; баъд он дертар меояд.|Қателессең немесе кеңес алсаң — фраза бірден қайтады, бірақ қатарынан 2 реттен көп емес; кейін ол кейінірек келеді.|Ката кетирсең же кеңеш алсаң — фраза дароо кайтат, бирок удаа 2 жолудан көп эмес; андан кийин кийинчерээк келет.|Hata yaparsan ya da ipucu alırsan cümle hemen geri gelir, ama art arda en fazla 2 kez; sonra daha geç gelir.|Ýalňyşsaň ýa-da maslahat alsaň — sözlem derrew gaýdyp gelýär, emma yzly-yzyna 2 gezekden köp däl; soň ol has soň gelýär.','Собери фразу по словам, услышь голос диктора и повтори вслух: глаз, ухо и рот работают вместе.|Фразаны сүзләрдән җый, диктор тавышын ишет һәм кычкырып кабатла: күз, колак, авыз бергә эшли.|Iborani so‘zlardan yig‘, diktor ovozini eshit va baland takrorla: ko‘z, quloq va og‘iz birga ishlaydi.|Ибораро аз калимаҳо ҷамъ кун, овози гӯяндаро шунав ва баланд такрор кун: чашм, гӯш ва даҳон якҷоя кор мекунанд.|Фразаны сөздерден құра, диктор дауысын тыңда да, дауыстап қайтала: көз, құлақ, ауыз бірге жұмыс істейді.|Фразаны сөздөрдөн түз, диктордун үнүн ук да, катуу кайтала: көз, кулак, ооз бирге иштейт.|Cümleyi kelimelerden kur, spikerin sesini dinle ve yüksek sesle tekrarla: göz, kulak ve ağız birlikte çalışır.|Sözlemi sözlerden düz, diktoryň sesini diňle we ýokary ses bilen gaýtala: göz, gulak we agyz bilelikde işleýär.'];
const mth=(i,k)=>{const v=(k?ME[i]:MT[i]).split('|');return v[LK.indexOf(S.lang)]||v[0]};
/* словарь */
const SEED=['fox|лис|төлке|tulki|рӯбоҳ|түлкі|түлкү|tilki|tilki','smile|улыбка|елмаю|tabassum|табассум|күлкі|жылмаюу|gülümseme|ýylgyryş','water|вода|су|suv|об|су|суу|su|suw','road|дорога|юл|yo‘l|роҳ|жол|жол|yol|ýol','friend|друг|дус|do‘st|дӯст|дос|дос|arkadaş|dost','sleep|сон|йокы|uyqu|хоб|ұйқы|уйку|uyku|uky'];
function vinit(){if(!S.vocab){S.vocab=SEED.map(x=>{const p=x.split('|');return{en:p[0],tr:p.slice(1).join('|'),st:'learn',b:0}});save()}}
/* слова владельца {en,n[,l]}: l = язык интерфейса в момент добавления; у старых записей l нет → считаем, что перевода на текущий язык нет */
const own=e=>!e.tr&&e.l!==S.lang;const ownMk=e=>own(e)?`<div class="mut" style="color:#f0b429;font-size:13px">${t('ownmk')}${e.l?' ['+e.l.toUpperCase()+']':''}</div>`:'';
const nat=e=>e.tr?(e.tr.split('|')[LK.indexOf(S.lang)]||e.tr.split('|')[0]):e.n;
let vt='learn',vdir=0;
function voc(){const l=S.vocab.filter(e=>e.st===vt).sort((a,b)=>(b.b||0)-(a.b||0)),U=S.lang.toUpperCase();
 $('#app').innerHTML=`<h2 style="margin-top:4px">📖 ${t('vk')}</h2><div class="tabs">${[['learn','v1'],['done','v2'],['base','v3']].map(x=>`<button class="pill vt ${x[0]===vt?'sel':''}" data-s="${x[0]}">${t(x[1])} · ${S.vocab.filter(e=>e.st===x[0]).length}</button>`).join('')}</div>
 <button class="btn g" id="vad" style="width:100%;margin-bottom:10px">${t('va')}</button>
 <div id="vf" class="row" style="display:none;margin-bottom:10px"><input id="vi1" placeholder="EN" autocapitalize="none"><input id="vi2" placeholder="${U}"><button class="btn" id="vok" style="padding:12px 16px">✔</button></div>
 ${l.map(e=>{const n=nat(e);return`<div class="glass row sp" style="padding:12px 14px;margin-bottom:8px"><div class="vw" data-w="${e.en}" style="flex:1;min-width:0"><b style="font-size:19px">${vdir?n:e.en}</b>${e.b?' ⚡'+e.b:''}<div class="mut">${vdir?e.en:n}</div>${ownMk(e)}</div><button class="btn g vm" data-w="${e.en}" aria-label="menu" style="padding:8px 16px;font-size:20px">⋮</button></div>`}).join('')}
 <div style="height:76px"></div><button class="btn g" id="vdir" style="position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:calc(76px + env(safe-area-inset-bottom));z-index:6;background:#3a2260">${vdir?U+' → EN':'EN → '+U} ⇄</button>`;
 $$('.vt').forEach(b=>b.onclick=()=>{vt=b.dataset.s;voc()});$('#vad').onclick=()=>{const f=$('#vf');f.style.display=f.style.display==='none'?'flex':'none'};
 $('#vok').onclick=()=>{const en=$('#vi1').value.trim(),n=$('#vi2').value.trim();if(en&&n){S.vocab.push({en,n,l:S.lang,st:'learn',b:0});save();voc()}};
 $('#vdir').onclick=()=>{vdir^=1;voc()};$$('.vw').forEach(b=>b.onclick=()=>say(b.dataset.w));$$('.vm').forEach(b=>b.onclick=()=>vsheet(b.dataset.w))}
function vsheet(w){const e=S.vocab.find(x=>x.en===w);if(!e)return;
 $('#vsh').innerHTML=`<div style="padding:6px 0 18px"><div style="font-size:42px;font-weight:800;color:var(--or);text-shadow:0 0 26px #ff7a29">${e.en}</div><div class="note" style="font-size:28px">${nat(e)}</div>${ownMk(e)}</div>${['a1','a2','a3','a4'].map(k=>`<button class="btn g va" data-k="${k}" style="width:100%;margin-bottom:10px;text-align:left">${t(k)}</button>`).join('')}${sgtBtn('w',e.en,'btn g sgt','width:100%;margin-bottom:10px;text-align:left')}`;
 $('#vm').classList.add('on');$$('.va').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='a1'){e.b=(e.b||0)+1;e.st='learn'}if(k==='a2')e.st='done';if(k==='a3')e.st='base';if(k==='a4')S.vocab=S.vocab.filter(x=>x!==e);save();$('#vm').classList.remove('on');voc()})}
$('#vm').onclick=e=>{if(e.target.id==='vm')$('#vm').classList.remove('on')};
/* напоминание Лиса: не чаще раза в час, только если есть что повторять и открыта главная */
function foxNudge(){if(view!=='home'||document.hidden)return;const q=$('#fq');if(!q)return;const hm=$('#hm');if(hm&&hm.classList.contains('on'))return;const n=dueWords();if(n<1||Date.now()-(S.nudge||0)<36e5)return;S.nudge=Date.now();save();foxType(t('repn').replace('{n}',n));foxHop()}
(function(){const st=document.createElement('style');st.textContent=`
.stage{position:relative}
.stg-q{transition:opacity .8s;max-width:62%;z-index:2}
#fq:empty{display:none}
.tapme{position:absolute;left:14px;top:46%;max-width:34%;z-index:2;font-size:22px;animation:tapb 1.6s ease-in-out infinite;pointer-events:none}
@keyframes tapb{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-8px) rotate(2deg)}}
.hbar{position:absolute;left:12px;right:12px;bottom:10px;z-index:3;display:flex;flex-direction:column;gap:10px}
.hrow{display:flex;gap:10px}.hrow .btn{flex:1 1 0;min-width:0}
.hprog{display:flex;align-items:center;justify-content:center;gap:8px;flex:0 0 auto!important;padding:8px 14px}
.hgo{width:100%;font-size:24px;font-weight:900;letter-spacing:.06em;padding:18px 12px;animation:gop 1.8s ease-in-out infinite}
@keyframes gop{0%,100%{transform:scale(1);box-shadow:0 0 0 0 #ff7a2988,0 6px 0 #a6481a}50%{transform:scale(1.035);box-shadow:0 0 28px 8px #ff7a2955,0 6px 0 #a6481a}}
.btn:active,.pill:active{transform:scale(.95)!important}
.trgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:10px}
.trc{border:0;border-radius:24px;padding:22px 10px;color:#fff;font:inherit;display:flex;flex-direction:column;align-items:center;gap:10px;min-height:150px;justify-content:center;box-shadow:0 6px 0 #0004;text-align:center;font-size:17px}
.trc .tre{font-size:52px}
.lvgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.lvc{padding:18px 10px;text-align:center;color:var(--tx);font:inherit;display:flex;flex-direction:column;gap:4px;font-size:22px;border:0}
`;document.head.append(st)})();
/* ---------- старт ---------- */
(async()=>{let pvr=0;FoxGames.init();await DB.open();const s=await DB.get('S');if(s)Object.assign(S,s);else{const n=(navigator.language||'ru').slice(0,2);S.lang=LN[n]?n:'ru'}if(S.pv!==2){if(s){S.learned={};S.cyc={};S.sr={};S.tele=[];pvr=1}S.pv=2}FoxSR.init();
 vinit();if(S.day!==today()){S.day=today();S.today=0}
 delete S.deadline;
 save();render();
  if(S.lofi)document.body.addEventListener('click',function f(){lofi(true);document.body.removeEventListener('click',f)});
 if(pvr)setTimeout(()=>drop(t('uupd')),600);setInterval(foxNudge,6e4);setTimeout(foxNudge,1500)})();
window.FoxApp={render,save,say,t,get S(){return S}};
