/* FoxSpeak: fox.js. Подключается ПОСЛЕ app.js. Не меняет app.js, только дополняет его.
   1) Реплики Лиса по состоянию (A повтор, B занимался сегодня, C нет, D давно не заходил, E после спринта).
   2) Lo-Fi из локальных mp3 (music/lofi_1..5.mp3), цикл, тихо, выключатель сверху, выбор трека в профиле.
   3) Флаги на фоне убраны. */
(function(){
'use strict';

/* ---------- реплики Лиса ---------- */
var FOXD={
"fox_a1":{"ru":"У нас {n} слов для повтора, начнём","uz":"Bizda takrorlash uchun {n} so'z bor, boshlaymiz","tr":"Tekrar için {n} kelimemiz var, başlayalım","tt":"Бездә кабатларга {n} сүз бар, башлыйбыз","tg":"Мо {n} калима барои такрор дорем, оғоз мекунем","kk":"Бізде қайталауға {n} сөз бар, бастаймыз","ky":"Бизде кайталоого {n} сөз бар, баштайбыз","tk":"Biziň gaýtalamaga {n} sözümiz bar, başlaýarys"},
"fox_a2":{"ru":"Есть {n} слов на повтор — разомнёмся","uz":"Takrorlashga {n} so'z bor — qizib olamiz","tr":"Tekrara {n} kelime var — ısınalım","tt":"Кабатларга {n} сүз бар — җылынып алабыз","tg":"Барои такрор {n} калима ҳаст — гарм мешавем","kk":"Қайталауға {n} сөз бар — қызып алайық","ky":"Кайталоого {n} сөз бар — ысынып алабыз","tk":"Gaýtalamaga {n} söz bar — gyzyp alarys"},
"fox_a3":{"ru":"Сегодня {n} слов ждут повтора, пойдём","uz":"Bugun {n} so'z takrorni kutmoqda, ketdik","tr":"Bugün {n} kelime tekrar bekliyor, gidelim","tt":"Бүген {n} сүз кабатлау көтә, киттек","tg":"Имрӯз {n} калима такрорро интизоранд, рафтем","kk":"Бүгін {n} сөз қайталауды күтіп тұр, кеттік","ky":"Бүгүн {n} сөз кайталоону күтүп турат, кеттик","tk":"Şu gün {n} söz gaýtalamaga garaşýar, gideli"},
"fox_a4":{"ru":"Повторим {n} слов спокойно, без спешки","uz":"Xotirjam {n} so'zni takrorlaymiz, shoshilmasdan","tr":"Sakin sakin {n} kelime tekrar edelim","tt":"Тыныч кына {n} сүзне кабатлыйбыз","tg":"Бе шитоб {n} калимаро такрор мекунем","kk":"Тыныш {n} сөзді қайталаймыз, асықпай","ky":"Тынч {n} сөздү кайталайбыз, ашыкпай","tk":"Arkaýyn {n} sözi gaýtalarys, howlukman"},
"fox_b1":{"ru":"Сегодня уже позанимались — отличная работа","uz":"Bugun allaqachon mashq qildik — ajoyib ish","tr":"Bugün çalıştık bile — harika iş","tt":"Бүген инде шөгыльләндек — бик яхшы","tg":"Имрӯз аллакай машқ кардем — кори аъло","kk":"Бүгін әлдеқашан жаттықтық — керемет жұмыс","ky":"Бүгүн машыгып койдук — сонун иш","tk":"Şu gün eýýäm türgenleşdik — ajaýyp iş"},
"fox_b2":{"ru":"Ты сегодня молодец, так держать","uz":"Bugun zo'r ekansan, shunday davom et","tr":"Bugün harikasın, böyle devam et","tt":"Бүген син бик яхшы, шулай дәвам ит","tg":"Имрӯз ту олиҷаноб ҳастӣ, ҳамин тавр идома деҳ","kk":"Бүгін сен кереметсің, осылай жалғастыр","ky":"Бүгүн сен мыктысың, ушундай улант","tk":"Şu gün sen ajaýypsyň, şeýle dowam et"},
"fox_b3":{"ru":"Хороший день, ты уже сделал свой шаг","uz":"Yaxshi kun, sen allaqachon o'z qadamingni qo'yding","tr":"Güzel gün, sen adımını çoktan attın","tt":"Яхшы көн, син инде үз адымыңны ясадың","tg":"Рӯзи хуб, ту аллакай қадами худро гузоштӣ","kk":"Жақсы күн, сен қадамыңды әлдеқашан жасадың","ky":"Жакшы күн, сен кадамыңды жасап койдуң","tk":"Gowy gün, sen eýýäm ädimini ätdiň"},
"fox_c1":{"ru":"Давай короткий спринт — разомнёмся","uz":"Qisqa sprint qilamiz — qizib olamiz","tr":"Kısa bir sprint yapalım — ısınalım","tt":"Кыска спринт ясыйбыз — җылынып алабыз","tg":"Спринти кӯтоҳ мекунем — гарм мешавем","kk":"Қысқа спринт жасайық — қызып алайық","ky":"Кыска спринт жасайбыз — ысынып алабыз","tk":"Gysga sprint edeliň — gyzyp alarys"},
"fox_c2":{"ru":"Есть минутка? Сделаем небольшой спринт","uz":"Bir daqiqa bormi? Kichik sprint qilamiz","tr":"Bir dakikan var mı? Küçük bir sprint yapalım","tt":"Бер минут бармы? Кечкенә спринт ясыйбыз","tg":"Як дақиқа ҳаст? Спринти хурд мекунем","kk":"Бір минут бар ма? Кішкентай спринт жасайық","ky":"Бир мүнөт барбы? Кичине спринт жасайбыз","tk":"Bir minudyň bar my? Kiçi sprint edeliň"},
"fox_c3":{"ru":"Начнём лёгкий спринт, без давления","uz":"Yengil sprintni boshlaymiz, bosimsiz","tr":"Hafif bir sprint başlayalım, baskısız","tt":"Җиңел спринт башлыйбыз, басымсыз","tg":"Спринти сабук оғоз мекунем, бефишор","kk":"Жеңіл спринт бастайық, қысымсыз","ky":"Жеңил спринт баштайбыз, басымсыз","tk":"Ýeňil sprint başlalyň, basyşsyz"},
"fox_d1":{"ru":"Рад тебя видеть, начнём спокойно","uz":"Seni ko'rganimdan xursandman, xotirjam boshlaymiz","tr":"Seni gördüğüme sevindim, sakin başlayalım","tt":"Сине күрүемә шатмын, тыныч башлыйбыз","tg":"Аз диданат хушҳолам, оромона оғоз мекунем","kk":"Сені көргеніме қуаныштымын, тыныш бастайық","ky":"Сени көргөнүмө кубанычтамын, тынч баштайбыз","tk":"Seni görenime begenýärin, arkaýyn başlalyň"},
"fox_d2":{"ru":"С возвращением, я тебе рад","uz":"Qaytganing bilan, seni ko'rganimga xursandman","tr":"Tekrar hoş geldin, seni gördüğüme sevindim","tt":"Кайтуың белән, мин сиңа шат","tg":"Бозгашт хуш омадӣ, аз ту шодам","kk":"Қайта оралуыңмен, мен саған қуаныштымын","ky":"Кайра келүүң менен, мен сага кубанычтамын","tk":"Gaýdyp gelşiň bilen, men saňa begenýärin"},
"fox_d3":{"ru":"Давно не виделись, но всё хорошо","uz":"Ancha ko'rishmadik, lekin hammasi yaxshi","tr":"Uzun zamandır görüşmedik, ama her şey iyi","tt":"Күптән күрешмәдек, ләкин барысы да яхшы","tg":"Дер боз дидем, аммо ҳама чиз хуб","kk":"Көптен көріспедик, бірақ бәрі жақсы","ky":"Көптөн көрүшпөдүк, бирок баары жакшы","tk":"Köplen görüşmedik, ýöne hemme zat gowy"},
"fox_e1":{"ru":"Отличный спринт, ты справился здорово","uz":"Ajoyib sprint, sen zo'r bajarding","tr":"Harika sprint, çok iyi başardın","tt":"Бик яхшы спринт, син җиңел үтәдең","tg":"Спринти олӣ, ту хеле хуб баромадӣ","kk":"Керемет спринт, сен тамаша орындадың","ky":"Сонун спринт, сен абдан жакшы аткардың","tk":"Ajaýyp sprint, sen gaty gowy ýerine ýetirdiň"},
"fox_e2":{"ru":"Класс, спринт закончен, ты молодец","uz":"Zo'r, sprint tugadi, sen barakalla","tr":"Harika, sprint bitti, sen harikasın","tt":"Бик яхшы, спринт тәмам, син мактаулы","tg":"Олӣ, спринт тамом шуд, ту офарин","kk":"Керемет, спринт бітті, сен жарайсың","ky":"Сонун, спринт бүттү, сен мыктысың","tk":"Ajaýyp, sprint gutardy, sen ajaýypsyň"},
"fox_e3":{"ru":"Рад за тебя, отличная работа","uz":"Sen uchun xursandman, ajoyib ish","tr":"Senin adına sevindim, harika iş","tt":"Синең өчен шатмын, бик яхшы эш","tg":"Барои ту шодам, кори аъло","kk":"Сен үшін қуаныштымын, керемет жұмыс","ky":"Сен үчүн кубанычтамын, сонун иш","tk":"Seniň üçin begenýärin, ajaýyp iş"}
};
/* Ключи fox_a1..a9, b, c, d, e (до 9 штук в группе) подхватываются автоматически. */
var LANGV={ru:'ru-RU',tt:'tt-RU',uz:'uz-UZ',tg:'tg-TJ',kk:'kk-KZ',ky:'ky-KG',tr:'tr-TR',tk:'tk-TM'};
Object.keys(FOXD).forEach(function(k){D[k]=LK.map(function(l){return FOXD[k][l]||FOXD[k].ru}).join('|')});

var st={away:false,e:false,init:false},lastKey='';
function keysOf(p){var r=[];for(var i=1;i<=9;i++){var k='fox_'+p+i;if(D[k])r.push(k)}return r}
function rnd(a){var b=a.filter(function(k){return k!==lastKey});if(!b.length)b=a;return b[Math.random()*b.length|0]}
/* состояние: E после успешного спринта (один раз), D после долгого отсутствия (один раз), дальше A / B / C */
function state(){
 if(st.e){st.e=false;return 'e'}
 if(st.away){st.away=false;return 'd'}
 if(dueWords()>0)return 'a';
 if(S.days&&S.days[today()])return 'b';
 return 'c'}
function lineFor(x){var ks=keysOf(x);if(!ks.length)return '';var k=rnd(ks);lastKey=k;return t(k).split('{n}').join(dueWords())}
var unlocked=!!(navigator.userActivation&&navigator.userActivation.hasBeenActive),pend=null,lastAuto=0,nagN=0,lastTouch=Date.now();
function onHome(){return !!$('#fx')}
function showSay(txt,force){
 var q=$('#fq');if(q)q.textContent=txt;
 if(unlocked||force){pend=null;try{say(txt,LANGV[S.lang]||'ru-RU')}catch(e){}}else pend=txt}
function fxTap(){
 foxHop();
 showSay(lineFor(state())||t('fq0'),true)}
/* лис сам заговаривает при показе главной: сколько слов осталось повторить */
function autoHome(){
 if(!onHome())return;
 var now=Date.now();
 if(!st.e&&now-lastAuto<40000)return;
 var s=state(),txt=lineFor(s)||t('fq0');
 if(s==='e'&&dueWords()>0){var a=lineFor('a');if(a)txt+=' '+a}
 lastAuto=now;showSay(txt)}
/* если человек молчит и слова ждут, лис напоминает сам (до 3 раз) */
setInterval(function(){
 if(!unlocked||document.hidden||!onHome()||nagN>=3||dueWords()<=0)return;
 var now=Date.now();if(now-lastTouch<60000||now-lastAuto<60000)return;
 nagN++;lastAuto=now;showSay(lineFor('a'))},20000);
function sessInit(){
 if(st.init)return;st.init=true;
 var now=Date.now(),l=S.fxLast;st.away=!!l&&now-l>3*864e5;S.fxLast=now;if(!S.fxMus){S.fxMus=1;S.lofi=true}save();syncBtn()}
function fxHome(){
 var fx=$('#fx');if(fx)fx.onclick=fxTap;
 if(dueWords()>0){
  var im=$('#fimg');if(im&&!/fox_call/.test(im.getAttribute('src')||''))im.src='fox_call.webp';
  var r=$('#rpt');
  if(r){r.classList.remove('fxp');void r.offsetWidth;r.classList.add('fxp');
   var f=function(){r.classList.remove('fxp');r.removeEventListener('animationend',f)};r.addEventListener('animationend',f)}}}
var _home=home;home=function(){_home.apply(this,arguments);sessInit();fxHome();autoHome()};
var _cs=closeSprint;closeSprint=function(done){var ok=sess>0&&fres==='ok';var r=_cs.apply(this,arguments);if(ok)st.e=true;return r};

/* ---------- флаги на фоне: убраны ---------- */
setFlag=function(){document.documentElement.lang=S.lang};

/* ---------- Lo-Fi из mp3 ---------- */
var au=null,btn=null;
function trackSrc(){return 'lofi_'+(S.lofiTrack||1)+'.mp3'}
function play(){
 if(!au){au=new Audio();au.loop=true;au.preload='auto'}
 var s=trackSrc();if(au.getAttribute('data-s')!==s){au.src=s;au.setAttribute('data-s',s)}
 au.volume=.15;var p=au.play();if(p&&p.catch)p.catch(function(){})}
function stop(){if(au)au.pause()}
function syncBtn(){if(!btn)return;btn.textContent=S.lofi?'🔊':'🔇';btn.setAttribute('aria-pressed',S.lofi?'true':'false')}
lofi=function(on){if(on)play();else stop();syncBtn()};
function fxTracks(){
 var lf=$('#lf');if(!lf||$('#fxtr'))return;var row=lf.parentNode;if(!row||!row.parentNode)return;
 var d=document.createElement('div');d.id='fxtr';d.className='fxt';var cur=S.lofiTrack||1;
 for(var i=1;i<=5;i++){(function(i){var b=document.createElement('button');b.type='button';b.className='pill'+(i===cur?' sel':'');b.textContent='♪ '+i;
  b.onclick=function(){S.lofiTrack=i;save();if(S.lofi)play();prof()};d.appendChild(b)})(i)}
 row.parentNode.insertBefore(d,row.nextSibling)}
var _prof=prof;prof=function(){_prof.apply(this,arguments);fxTracks()};

/* ---------- стили и кнопка звука ---------- */
var css=document.createElement('style');
css.textContent='#flag{display:none!important}'
+'#fxsnd{position:fixed;top:calc(env(safe-area-inset-top) + 2px);right:12px;z-index:8;width:42px;height:34px;padding:0;line-height:1;font-size:18px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.1);color:var(--tx)}'
+'#app{padding-top:46px}.stage,.hmenu{top:calc(env(safe-area-inset-top) + 40px)}'
+'.fxp{animation:fxp 1.2s ease-out 1}@keyframes fxp{0%{box-shadow:0 0 0 0 rgba(255,122,41,.75)}100%{box-shadow:0 0 0 20px rgba(255,122,41,0)}}'
+'.fxt{display:flex;gap:8px;justify-content:center;margin-top:10px}.fxt .pill{flex:1;padding:10px 0}';
document.head.appendChild(css);
btn=document.createElement('button');btn.id='fxsnd';btn.type='button';btn.setAttribute('aria-label','Lo-Fi');
btn.onclick=function(){S.lofi=!S.lofi;lofi(S.lofi);save();if(view==='prof')prof()};
document.body.appendChild(btn);syncBtn();
/* браузер разрешает звук только после касания: первое касание запускает музыку, если она включена */
function gest(e){
 lastTouch=Date.now();
 if(!unlocked){unlocked=true;
  if(pend&&onHome()&&!(e&&e.target&&e.target.closest&&e.target.closest('#fx'))){var q=pend;pend=null;try{say(q,LANGV[S.lang]||'ru-RU')}catch(x){}}
  pend=null}
 if(S.lofi&&(!au||au.paused))play();syncBtn()}
['touchend','click'].forEach(function(n){addEventListener(n,gest,{passive:true,capture:true})});
document.addEventListener('visibilitychange',function(){if(document.hidden)stop();else if(S.lofi)play()});

/* если app.js уже успел отрисоваться раньше, чем загрузился этот файл: перерисовать с нашими правками */
var nv=$('#nav');if(nv&&nv.firstChild)render();
})();
