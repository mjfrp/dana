'use strict';
(function(D){
const root=document.getElementById('app'),status=document.getElementById('status'),fx=document.getElementById('effects');
const {icon,pic,fa,books}=D, isVps=!!document.querySelector('meta[name="dana-vps"]');
const clean=x=>String(x??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const f=x=>D.pretty(clean(fa(x)));
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
let warn=false;
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{if(!warn){warn=true;toast('مرورگر اجازهٔ ذخیره نمی‌دهد. تا وقتی صفحه باز است بازی کن.')}}};
let recs={};
const grades={2:'دوم',5:'پنجم'},subjects={m:'ریاضی',s:'علوم'},names={m:'فصل',s:'درس'};
const all=Object.keys(books).flatMap(book=>books[book].map((x,i)=>book+'-'+(i+1)));
let book='m2',arrival=false;
let id='',set=[],page='gate',current='',selected='',mode='normal',seq=0,toastTimer,focusRow=-1;
let sound=false,motion=get('dana-gate-motion')!=='0',ctx=null;
const grade=()=>player?.grade||book[1],subject=()=>book[0],term=()=>names[subject()],topic=()=>subjects[subject()],title=()=>topic()+' '+grades[grade()]+' دبستان';
const ids=(b=book)=>books[b].map((row,i)=>b+'-'+(i+1));
const myList=()=>all.filter(i=>i[1]===grade());
const chapter=k=>k.split('.')[0],stage=k=>Number(k.split('.')[1]||0);
const item=k=>books[k.slice(0,2)][+chapter(k).slice(3)-1];
const isRoute=k=>k[0]==='m'&&!stage(k);
const parts=k=>isRoute(k)?Array.from({length:10},(_,i)=>k+'.'+(i+1)):[k];
const stars=(x,max=6)=>x===max?3:x>=max*.65?2:x>=1?1:0;
const won=k=>recs[k]?.best>=0;
const done=k=>parts(k).every(won);
const best=k=>parts(k).reduce((s,t)=>s+Math.max(0,recs[t]?.best||0),0);
const maxFor=k=>isRoute(k)?100:stage(k)?10:6;
const opened=k=>!!recs[k]&&!recs[k].done;
const active=k=>parts(k).filter(opened).sort((a,b)=>recs[b].at-recs[a].at)[0];
const recent=k=>Math.max(0,...parts(k).map(s=>recs[s]?.at||0));
const lap=k=>recs[chapter(k)+'.1']?.lap||1;
const cleared=k=>won(k)&&(recs[k]?.lap||1)>=lap(k)&&(!stage(k)||recs[k].done||!!recs[k].passed);
const inProgress=k=>!!active(k)||(isRoute(k)&&parts(k).some(cleared)&&!parts(k).every(cleared));
const count=k=>parts(k).filter(cleared).length;
const nextStop=k=>active(k)||parts(k).find(t=>!cleared(t))||'';
const wallet=()=>D.wallet(player.state,player.grade);
const cash=()=>player?D.balance(player.state,player.grade):0;
const guide=()=>D.guides[grade()];
const hasGuide=()=>D.canPick(player.state,player.grade,guide().id);
const friendName=i=>D.buddies[i]?.[0]||guide().name;
const costume=()=>pref().hat;
const fox=(cl='')=>D.avatar(pref().hero,cl,costume());
const purse=()=>btn('wardrobe',D.coin+'<b>'+fa(cash())+'</b><span>کیف '+guide().currency+'</span>','prize','aria-label="کیف '+clean(player.name)+'، کلاس '+grades[grade()]+'، '+fa(cash())+' سکهٔ '+guide().currency+'، جایزه‌ها"');
const stamp=k=>Math.max(...parts(k).map(t=>recs[t]?.topAt||recs[t]?.at||0));
let awardId='',returnPage='home',returnBook=book,wardBack='home';
const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
function questions(k,r){return D.questions(k,r,grade())}
function target(){
 let list=ids(),progress=list.filter(inProgress).sort((a,b)=>recent(b)-recent(a));
 return progress[0]||list.find(i=>!done(i))||list.find(i=>best(i)<maxFor(i))||list[0];
}
const correct=(q,a)=>a!=null&&D.isRight(q,a);
const starBar=(v=0,size=19)=>'<span class="stars" aria-label="'+fa(v)+' ستاره">'+[1,2,3].map(n=>'<i class="'+(n<=v?'gold':'')+'">'+icon('star',size)+'</i>').join('')+'</span>';
const total=list=>list.reduce((s,k)=>s+stars(best(k),maxFor(k)),0);
const btn=(a,t,cl='',attrs='')=>'<button type="button" class="'+cl+'" data-act="'+a+'" '+attrs+'>'+t+'</button>';
const sprite=(name,cl='')=>'<span class="picture '+cl+'">'+pic(name)+'</span>';
const soundBtn=()=>btn('sound',icon(sound?'on':'off',22),'icon-btn sound','aria-label="'+(sound?'قطع':'پخش')+' صدا" aria-pressed="'+sound+'"');
function toast(text){status.textContent=text;status.className='shown';clearTimeout(toastTimer);toastTimer=setTimeout(()=>status.className='',3600)}
function tune(kind){
 if(!sound)return;
 try{
  ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended')ctx.resume();
  const notes=({star:[932],gem:[784,1175,1568],shield:[587,349],crash:[440,330,247,165],zone:[523,784,1046,1318],beat:[147],yes:[523,659,784],no:[330,294],step:[587],win:[523,659,784,1046,1318],select:[690]})[kind]||[587];
  notes.forEach((v,i)=>{const a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.088;
   a.type='sine';a.frequency.value=v;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==='beat'?.028:.065,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.21);a.connect(g).connect(ctx.destination);a.start(t);a.stop(t+.23)});
 }catch{}
}
function rain(n=36){
 if(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 fx.innerHTML=Array.from({length:n},(_,i)=>'<i style="left:'+Math.random()*100+'%;background:'+['#ffb32f','#ff8061','#74d9b3','#9a8bff','#51bafc'][i%5]+';animation-delay:'+Math.random()*.38+'s;--drift:'+(Math.random()*170-85)+'px;--spin:'+(Math.random()*950+150)+'deg"></i>').join('');
 const a=++seq;setTimeout(()=>{if(seq===a)fx.replaceChildren()},2400);
}
let session=null,player=null,joining=false,creating=false,certificateName='',labelState='',locking=false;
const worlds={'2':'خلیج آفتاب','5':'رصدخانهٔ ماه'};
const dirty=()=>!!session&&session.pending>0;
const pref=()=>player.state.prefs;
const isDaily=()=>D.practice(id);
const dailyId=s=>'d'+s;
function oldRecords(g){
 if(get('dana-old-claimed-'+g))return {};
 try{return Object.fromEntries(Object.entries(JSON.parse(get('dana-v1')||'{}')).filter(([k,v])=>!D.practice(k)&&D.validRecord(k,v,g)))}catch{return {}}
}
function save(k){
 if(!session)return;
 if(k)recs[k].at=Math.max(recs[k].at+1,Date.now());
 Object.assign(pref(),{sound,motion,book});
 session.change(k);
}
function persistBook(){if(pref().book!==book)save()}
function syncLabel(){
 const el=document.getElementById('cloudStatus');if(el)el.textContent=labelState;
}
function updates(event,note){
 if(!session)return;
 if(event==='refresh'){
  initGame();toast(note);return;
 }
 if(event==='expired'){signOut(true);toast('برای ادامه دوباره وارد شو.');return}
 if(event==='saved')labelState='ذخیره شد';
 if(event==='cache')labelState='ذخیرهٔ آفلاین در دسترس نیست';
 if(event==='offline')labelState=session.cached?'ذخیره روی دستگاه':'در انتظار اینترنت';
 if(event==='saving')labelState='در حال ذخیره…';
 syncLabel();
}
function resetUI(){
 leaveSurf();
 set=[];id='';mode='normal';selected='';current='';focusRow=-1;memory=null;wardBack='home';awardId='';returnPage='home';fx.replaceChildren();
}
function initGame(){
 resetUI();player=session.record;const s=player.state;
 book=s.prefs.book;recs=s.records;certificateName=player.name;
 sound=s.prefs.sound;motion=s.prefs.motion;labelState=session.offline?'ذخیره روی دستگاه':'ذخیره شد';
 page='home';paint();
}
async function authenticate(form){
 if(joining)return;
 const name=form.elements.nickname.value.trim(),password=form.elements.password.value;
 const importOld=creating&&!!form.elements.importOld?.checked;
 const data={name,grade:grade(),password};
 if(creating&&isVps)data.family=form.elements.family.value.trim();
 if(importOld){data.importOld=true;data.legacy=oldRecords(grade())}
 joining=true;
 const out=form.querySelector('[role=alert]'),submitBtn=form.querySelector('button[type=submit]'),was=submitBtn.textContent;
 submitBtn.disabled=true;submitBtn.textContent='کمی صبر کن…';out.textContent='';
 try{
  session=await D.enterAccount(data,creating,updates);
  if(importOld)put('dana-old-claimed-'+grade(),'yes');
  form.reset();initGame();tune('win');
  if(creating)rain(20);
  if(session.warning)toast(session.warning);
  if(session.pending)session.sync();
 }catch(e){out.textContent=D.accountMessage(e.reason);submitBtn.disabled=false;submitBtn.textContent=was}
 finally{joining=false}
}
async function signOut(force=false){
 if(!session||locking)return;locking=true;
 if(!await session.leave(force)){locking=false;page='confirmExit';paint();return}
 session=null;player=null;recs={};book='m2';motion=get('dana-gate-motion')!=='0';sound=false;
 resetUI();creating=false;certificateName='';status.textContent='';status.className='';page='gate';locking=false;paint();
}
function gate(){
 return '<main class="entry">'+D.sky()+'<div class="gameLogo"><div class="sparkline"><span>✦</span> <b>✦</b> <span>✦</span></div><h1>جزیرهٔ <span>دانا</span></h1><p>کلاس خودت رو انتخاب کن</p></div><div class="portals">'+['2','5'].map(g=>btn('choose:'+g,D.world(g)+'<span class="worldTitle"><strong>کلاس '+grades[g]+'</strong><span>'+worlds[g]+'</span></span><i class="fab">'+icon('play',22)+'</i>','portal region'+g,'aria-label="کلاس '+grades[g]+'، '+worlds[g]+'"')).join('')+'</div><div class="gatefoot">'+btn('moveGate',motion?'توقف انیمیشن':'پخش انیمیشن','gatePref','aria-pressed="'+motion+'"')+'</div></main>';
}
function login(){
 const g=grade(),has=Object.keys(oldRecords(g)).length>0,companion=guide();
 return '<main class="entry auth'+(arrival?' arriving':'')+'">'+D.sky()+'<div class="signin region'+g+'"><section class="signinScene">'+D.world(g)+'<div class="worldTitle"><strong>کلاس '+grades[g]+'</strong><span>'+worlds[g]+'</span></div><div class="meetGuide">'+D.avatar(companion.id,'visit')+'<span><b>'+companion.name+'</b>، '+companion.title+'</span>'+D.coin+'</div></section><section class="signinBody">'+btn('gate',icon('grid',17)+'انتخاب کلاس','toGate')+'<h1>'+(creating?'بازیکن تازه':'خوش اومدی!')+'</h1><div class="switcher">'+btn('loginMode','ورود',creating?'':'on')+btn('createMode','ساخت حساب',creating?'on':'')+'</div>'+
 '<form id="accountForm"><label>نام بازیکن<input name="nickname" minlength="2" maxlength="30" autocomplete="username" autocorrect="off" autocapitalize="off" placeholder="اسم یا نام مستعار" required></label>'+
 '<label>رمز بازی<input type="password" dir="auto" name="password" autocomplete="'+(creating?'new-password':'current-password')+'" required minlength="6" maxlength="96" placeholder="حداقل ۶ کاراکتر"></label>'+
 (creating&&isVps?'<label>کد خانواده<input name="family" type="password" required autocomplete="off" maxlength="128" dir="ltr"></label>':'')+
 (creating&&(has||isVps)?'<label class="legacyOpt"><input type="checkbox" name="importOld">تمرین‌های قبلی این کلاس رو به این حساب بیار</label>':'')+
 '<div role="alert"></div><button type="submit" class="go">'+(creating?'ساخت حساب و شروع':'ورود به بازی')+'</button></form></section></div></main>';
}
function confirmExit(){
 return '<main class="play"><section class="quiz exitBox"><h1>چند پاسخ هنوز ذخیره نشده</h1><p>برای حفظ این پاسخ‌ها به بازی برگرد و اینترنت رو بررسی کن.</p>'+btn('home','برگشت به بازی','go')+btn('leaveNow','خروج بدون ذخیرهٔ این پاسخ‌ها','quiet')+'</section></main>';
}
function header(){
 return '<header class="playerTop wrap"><div class="profileFace">'+fox('mini')+'<div><b>'+clean(player.name)+'</b><small>کلاس '+grades[grade()]+' · '+worlds[grade()]+'</small></div></div><div class="tools">'+purse()+soundBtn()+btn('signout','خروج','soft signout')+'</div></header>';
}
const taken=r=>r?r.answers.filter(x=>x!==null).length:0;
const todayCount=()=>taken(recs.dm)+taken(recs.ds);
const todayCoins=()=>{const w=wallet();return w.mathToday+w.scienceToday};
function dock(){
 const coins=wallet().total,next=D.buddies.find(h=>h[2]>coins),special=guide();
 const companion=next?D.buddies.indexOf(next):hasGuide()?pref().hero:special.id;
 const unfinished=['dm','ds'].some(k=>opened(k));
 const practiceLabel=unfinished?'ادامهٔ تمرین':todayCount()===10?'نتیجهٔ امروز':'تمرین روزانه';
 return '<nav class="playerDock">'+btn('daily',D.avatar(special.id,'minibuddy')+'<span><b>'+practiceLabel+'</b><small>'+fa(todayCount())+' از ۱۰ سؤال</small></span>','dockItem train')+
 btn('wardrobe',D.avatar(companion,'minibuddy')+'<span><b>بازار دانا</b><small>'+(next?fa(next[2]-coins)+' سکه تا '+next[0]:hasGuide()?'همه باز شدن!':'مأموریت '+special.name)+'</small></span>','dockItem friends')+
 btn('album',icon('cup',32)+'<span><b>کارنامهٔ من</b><small>نشان‌ها و گواهی‌ها</small></span>','dockItem medals')+'</nav>';
}
function mission(showAction=false){
 const pal=guide(),w=wallet(),earned=hasGuide(),wearing=pref().hero===pal.id;
 const goals=[['ریاضی',w.mathToday,recs.dm],['علوم',w.scienceToday,recs.ds]];
 const blocked=goals.some(([,n,r])=>5-taken(r)+n<3);
 const meters=goals.map(([title,n])=>'<span class="meterPill" aria-label="'+title+'، '+fa(Math.min(n,3))+' از ۳">'+title+'<i aria-hidden="true">'+[1,2,3].map(i=>'<b class="'+(n>=i?'lit':'')+'"></b>').join('')+'</i></span>').join('');
 const message=earned?(wearing?'همراهت در '+worlds[grade()]:'حالا می‌تونی باهاش بازی کنی!'):blocked?'فردا دوباره برای باز کردن '+pal.name+' تلاش کن.':'امروز ۳ جواب درست ریاضی و ۳ جواب درست علوم بده.';
 const action=earned?(wearing?'':btn('buddy:'+pal.id,'انتخاب '+pal.name,'miniAction')):showAction?btn('daily','تمرین روزانه','miniAction'):'';
 return '<section class="mission'+(earned?' earnedGuide':'')+'">'+D.avatar(pal.id,'guidePic')+'<div class="missionText"><small>'+(earned?'دوست ویژهٔ کلاس '+grades[grade()]:'مأموریت کلاس '+grades[grade()])+'</small><h2>'+pal.name+'، '+pal.title+'</h2><p>'+message+'</p>'+(earned?'':'<div class="goalRow">'+meters+'</div>')+'</div>'+action+'</section>';
}
function ledger(){
 const w=wallet();
 return '<section class="ledger"><h2>کیف سکهٔ '+clean(player.name)+' <small>کلاس '+grades[grade()]+'</small></h2><div class="receipts">'+[['ریاضی',w.math],['علوم',w.science],['تمرین روزانه',w.practice]].map(([label,n])=>'<div><span>'+label+'</span><strong>'+D.coin+fa(n)+'</strong></div>').join('')+'</div></section>';
}
function logline(){
 return '<div class="syncLine"><span id="cloudStatus">'+labelState+'</span>'+btn('sync','به‌روزرسانی','quiet')+'</div>';
}
function everyday(){
 return '<main class="wrap daily"><div class="backline">'+btn('home',icon('home',18)+'خانه','soft')+'<b>کلاس '+grades[grade()]+'</b>'+purse()+'</div><div class="dailyIntro">'+fox('model')+'<div><h1>تمرین روزانه</h1><p>۵ سؤال ریاضی و ۵ سؤال علوم'+(grade()==='2'?' · ریاضی از چیزهایی که یاد گرفتی':' از فصل‌های مختلف')+'</p><div class="daycoins">'+D.coin+fa(todayCoins())+' از ۱۰ سکهٔ امروز</div></div></div><section class="lessonChoice">'+['m','s'].map(s=>{
 const t=dailyId(s),r=recs[t],a=taken(r);
 return btn('practice:'+s,sprite(s==='s'?'flask':'abacus','sticker')+'<strong>'+subjects[s]+'</strong><span>'+fa(a)+' از ۵ سؤال</span><em>'+(r?.done?'دیدن نتیجه':r?'ادامهٔ تمرین':'شروع تمرین')+'</em>','dayRound '+(s==='s'?'sci':''));
 }).join('')+'</section>'+mission()+'<p class="collection-note">هر سؤال یک بار جایزه داره. تمرین‌ها نیمه‌شب به وقت ایران عوض می‌شن. امتیازِ فصل‌هات هم سر جاش می‌مونه.</p>'+logline()+'</main>';
}
async function startPractice(s){
 if(!session||!['m','s'].includes(s))return;
 const liveSession=session;
 if(player.state.date!==D.dayKey()){
  if(session.offline||!navigator.onLine){toast('برای گرفتن سؤال‌های روز تازه دوباره با اینترنت وارد شو.');return}
  await session.sync();
  if(session!==liveSession)return;
  if(!session||player.state.date!==D.dayKey()){toast('ساعت دستگاه و اتصال رو بررسی کن.');return}
 }
 id=dailyId(s);current='';selected='';focusRow=-1;mode='normal';
 if(!recs[id]){recs[id]={...(id==='dm'&&grade()==='2'?{scope:D.mathScope(player.state)}:{}),...(id==='dm'&&grade()==='5'&&D.beforeDecimals(player.state)?{preDecimal:true}:{}),seed:player.state.seed,pos:0,coins:0,best:-1,done:false,answers:Array(5).fill(null),at:Date.now()};save(id)}
 set=questions(id,recs[id]);page=recs[id].done?'result':'play';tune('step');paint();
}
function dayResult(){
 const sc=recs[id].coins||0;
 return '<main class="play">'+backBar('تمرین '+subjects[id[1]])+'<div class="resultbox tone2">'+fox('model')+'<h1>تمرین '+subjects[id[1]]+' امروز تموم شد!</h1>'+starBar(stars(sc,5),37)+'<p>'+fa(sc)+' پاسخ درست از ۵ سؤال</p><div class="daycoins">'+D.coin+fa(todayCoins())+' سکه از تمرین‌های امروز</div>'+mission()+'<div class="result-actions">'+surfTicket()+btn('daily','تمرین‌های امروز','go')+btn('wardrobe','بازار و دوست‌ها','soft')+btn('home','برگشت به '+worlds[grade()],'quiet')+'</div></div></main>';
}
function friends(){
 const coins=wallet().total,active=pref().hero;
 return mission(true)+'<h2 class="friendTitle">همراهت رو انتخاب کن</h2><section class="closetgrid">'+D.buddies.map(([name,desc,price],i)=>
 btn('buddy:'+i,D.avatar(i,'fitting')+'<b>'+name+'</b><span>'+desc+'</span><span class="gear-benefit">'+D.Surf.pilots[i].label+'</span><small>'+(active===i?icon('check',16)+'همراه من':coins>=price?'انتخاب':D.coin+fa(price)+' سکه')+'</small>','costume '+(active===i?'worn':coins<price?'sealed':''),'aria-pressed="'+(active===i)+'"'+(coins<price?' disabled':''))).join('')+'</section>';
}

const palette=[0,1,2,3,4,5,6,7,3,6,2,0,1,4];
function card(i,n){
 const [label,art]=item(i),finished=done(i),math=isRoute(i),resume=inProgress(i);
 const mark=math?'<span class="routeprogress"><span>'+(resume?'ادامه · ':'')+fa(count(i))+' از ۱۰ مرحله</span><i><em style="width:'+count(i)*10+'%"></em></i></span>':opened(i)?'<span class="resume">ادامهٔ بازی</span>':starBar(stars(recs[i]?.best),17);
 return btn('open:'+i,'<span class="cap">'+term()+' '+fa(n+1)+'</span>'+sprite(art,'sticker')+'<strong>'+label+'</strong>'+mark+(finished?'<span class="tick">'+icon('check',15)+'</span>':''),'chapter tone'+palette[n]+(finished?' gained':''),'aria-label="'+term()+' '+fa(n+1)+'، '+label+'، '+(resume?'ادامه':finished?'تمام شده':'شروع')+'"');
}
function home(){
 const list=ids(),k=target(),count=list.filter(done).length,idx=+k.slice(3),ongoing=inProgress(k);
 const intro=ongoing?'ادامهٔ '+term()+' '+fa(idx):done(k)?'تمرین دوباره':term()+' '+fa(idx);
 return header()+'<main class="wrap home"><section class="banner '+(subject()==='s'?'sci':'')+'">'+(grade()==='5'?D.observatory(fox('reader')):'<div class="sky"><img src="./art/island.svg" class="isle" alt="">'+fox('reader')+'<i class="tw a1">✦</i><i class="tw a2">✦</i><i class="tw a3">✧</i></div><img class="flight" alt="" src="./art/flight.svg">')+'<div class="hello"><div class="pre">'+icon('book',19)+title()+'<i></i>'+intro+'</div><h1>'+item(k)[0]+'</h1>'+btn(active(k)?'resume:'+active(k):'open:'+k,icon('play',18)+(ongoing?'ادامهٔ بازی':done(k)?'دوباره بازی کن':'شروع بازی'),'cta')+'</div></section>'+
 dock()+(maySurf(player.state.wave?.key)?'<div class="wave-return">'+btn('resume:'+player.state.wave.key,icon('play',18)+(player.state.wave.left===1?'آخرین فرصت موج‌سواری':'موج‌سواری آماده‌ست')+' · '+item(player.state.wave.key)[0],'soft')+'</div>':'')+'<div class="subline"><div class="subjects" role="group" aria-label="انتخاب کتاب">'+['m','s'].map(s=>btn('subject:'+s,sprite(s==='m'?'abacus':'flask')+subjects[s],subject()===s?'chosen':'','aria-pressed="'+(subject()===s)+'"')).join('')+'</div>'+
 '<div class="meter"><div><b>'+fa(count)+' از '+fa(list.length)+' '+term()+'</b><span>تمام شده</span></div><div class="track"><i style="width:'+(count/list.length*100)+'%"></i></div></div></div>'+
 '<section class="chapters" aria-label="انتخاب '+term()+'">'+list.map(card).join('')+'</section><footer>'+btn('album',icon('cup',20)+'کارنامه و گواهی‌ها','quiet')+btn('motion',motion?'حرکت‌ها روشن':'حرکت‌ها خاموش','quiet','aria-pressed="'+motion+'"')+'</footer>'+logline()+'</main>';
}
function album(){
 const list=myList(),num=list.filter(done).length,nt=total(list);
 return '<main class="wrap album"><div class="backline">'+btn('home',icon('home',20)+'خانه','soft')+'<b>کلاس '+grades[grade()]+'</b>'+soundBtn()+'</div><section class="albumhead">'+fox()+'<div><h1>کارنامه و گواهی‌های من</h1><p>'+fa(num)+' نشان از '+fa(list.length)+' نشان · '+fa(nt)+' ستاره</p></div></section><div class="albumTools">'+purse()+'</div>'+
 ['m','s'].map(s=>{
 const ks=ids(s+grade());
 return '<h2>'+subjects[s]+'<small>'+fa(ks.filter(done).length)+' از '+fa(ks.length)+'</small></h2><section class="awards">'+ks.map((k,i)=>btn((done(k)?'award:':'open:')+k,sprite(item(k)[1],done(k)?'sticker':'locked')+'<b>'+item(k)[0]+'</b>'+(done(k)?'<span>گواهی · '+fa(best(k))+' از '+fa(maxFor(k))+'</span>':'<span>'+names[s]+' '+fa(i+1)+'</span>')+starBar(stars(best(k),maxFor(k)),16),'badge tone'+palette[i]+(done(k)?' won':''))).join('')+'</section>';
 }).join('')+'<section class="prefs"><h2>حساب '+clean(player.name)+'</h2><p>کلاس '+grades[grade()]+' · '+fa(cash())+' سکه</p>'+logline()+btn('signout','خروج و انتخاب کلاس','soft')+
 btn('motion',motion?'خاموش کردن حرکت‌ها':'روشن کردن حرکت‌ها','quiet')+'</section></main>';
}
function openMap(k){
 if(k[1]!==player.grade)return;
 id=chapter(k);book=id.slice(0,2);persistBook();page='map';paint();
}
function launch(k,again=false,newTrip=false,legacy=false){
 if(!all.includes(chapter(k))||k[1]!==player.grade)return;
 if(isRoute(k)&&!legacy){tune('step');openMap(k);return}
 const ch=chapter(k),i=stage(k);
 if(i&&(i<1||i>10||(!cleared(k)&&!opened(k)&&i>1&&!cleared(ch+'.'+(i-1)))))return;
 book=ch.slice(0,2);persistBook();id=k;
 let prev=recs[k];
 if(!prev||(prev.done&&(again||(i&&!cleared(k))))){
  let seed=randomSeed();
  let r={seed,answers:Array(i?10:6).fill(null),pos:0,done:false,best:prev?.best??-1,at:Date.now(),coins:prev?.coins||0};
  if(prev&&prev.best>=0)r.topAt=prev.topAt||prev.at;
  if(i){
   if(grade()==='2')r.course=2;
   r.base=recs[ch+'.1']?.base??prev?.base??seed;
   r.lap=lap(ch)+(newTrip?1:0);
   if(!newTrip&&cleared(k))r.passed=true;
   if(!prev)r.seed=r.base;
   else{
    const original=D.bank(ch,r.base);
    r.avoid=parts(ch).flatMap((t,n)=>{
      const other=recs[t];
      return (other?.avoid?questions(t,other):other&&(other.seed!==r.base||other.course!==r.course)?questions(t,other):original[n]).map(D.code);
    });
   }
  }
  recs[k]=r;save(k);
 }
 const r=recs[k];
 set=questions(k,r);current='';selected='';focusRow=-1;page=r.done?'result':'play';
 mode=r.answers.slice(r.pos+1).some(x=>x!==null)?'review':'normal';tune('step');paint();
}
function route(){
 const ch=chapter(id),keys=parts(ch),number=fa(ch.slice(3)),focus=nextStop(ch),finish=done(ch),n=count(ch);
 const lead=focus?(opened(focus)?'ادامهٔ مرحلهٔ ':'شروع مرحلهٔ ')+fa(stage(focus)):'سفر تازه با عددهای جدید';
 const desc=focus?'هر مرحله ۱۰ سؤال داره. هر وقت خواستی توقف کن.':grade()==='5'?'هر ۱۰ سیاره رو کشف کردی! رکوردت توی سفر تازه می‌مونه.':'هر ۱۰ جزیره رو فتح کردی! رکوردت توی سفر تازه می‌مونه.';
 const nodes=keys.map((t,index)=>{
  const clearedNow=cleared(t),here=focus===t,lock=!!(index&&!cleared(keys[index-1])&&!clearedNow&&!opened(t));
  let label=opened(t)?'ادامه · '+fa(recs[t].answers.filter(a=>a!==null).length)+' از ۱۰':clearedNow?fa(recs[t].best)+' از ۱۰':D.levelLabels[D.level(index+1)];
  return {here,won:clearedNow,lock,label};
 });
 return '<main class="wrap journey"><div class="backline">'+btn('home',icon('grid',19)+'فصل‌ها','soft')+'<b>'+title()+'</b>'+purse()+'</div><section class="questhead">'+sprite(item(ch)[1],'sticker')+'<div class="trailtitle"><small>فصل '+number+' · '+fa(n)+' از ۱۰ مرحله'+(lap(ch)>1?' · دور '+fa(lap(ch)):'')+'</small><h1>'+item(ch)[0]+'</h1><p>'+desc+'</p></div><div class="routeact">'+btn(focus?'step:'+stage(focus):'newtrip',icon('play',18)+lead,'cta')+(finish?btn('award:'+ch,icon('cup',18)+'گواهی فصل · '+fa(best(ch))+' از ۱۰۰','soft'):'')+'</div></section>'+
 D.map(nodes,fox('traveller'),grade()==='5')+
 '<div class="mapfoot"><span>۳ آسان · ۴ متوسط · ۳ دشوار</span>'+btn('album',icon('cup',20)+'کارنامه و گواهی‌ها','quiet')+'</div>'+
 (recs[ch]?'<div class="legacy">'+btn('legacy',opened(ch)?'ادامهٔ تمرین ۶ سؤالی قبلی':'نتیجهٔ تمرین قبلی · '+fa(recs[ch].best)+' از ۶','soft')+'</div>':'')+'</main>';
}
let stall='goods',trying=0;
function wardrobe(){
 const s=player.state,h=pref().hero,gold=cash(),name=friendName(h),bill=s.shop.purchases;
 const tabs={goods:'بازار',mine:'کمد من',friends:'دوست‌ها',money:'کیف سکه'};
 const menu='<nav class="stalls" aria-label="بازار">'+Object.keys(tabs).map(t=>btn('stall:'+t,tabs[t],'','aria-pressed="'+(t===stall)+'"')).join('')+'</nav>';
 const pals=[0,1,2,3,guide().id].filter(i=>D.canPick(s,grade(),i)).map(i=>btn('buddy:'+i,D.avatar(i,'',D.look(s,i))+friendName(i),'','aria-pressed="'+(i===h)+'"')).join('');
 const shelf=stall==='mine',owned=i=>D.owns(s,h,i);
 const items=D.outfits.map((v,i)=>i).filter(i=>owned(i)===shelf).sort((a,b)=>D.hatCost[a]-D.hatCost[b]);
 const cards=items.map(i=>{
  const [price,label]=D.outfits[i],worn=i===costume();
  return btn((shelf?'dress:':'preview:')+i,D.avatar(h,'sample',i)+'<b>'+(i?label:'بدون وسیله')+'</b><span class="gear-benefit">'+(i?D.Surf.gear[i].label:'توانایی همراه')+'</span><small>'+(shelf?(worn?icon('check',16)+' پوشیده‌ام':'بپوش'):(D.coin+fa(price)+' سکه'))+'</small>','merch m'+i%4+(worn?' equipped':''),shelf?'aria-pressed="'+worn+'"':'aria-haspopup="dialog"');
 }).join('');
 const showcase='<section class="shopstage"><div class="shoplight"></div><div class="podium">'+fox('showstar')+'</div><div><h1>'+(shelf?'کمد '+name:'بازار '+guide().currency)+'</h1><p>'+(shelf?'لباس‌های '+name+' همین‌جاست.':'برای '+name+' چی بخریم؟')+'</p><strong>'+D.coin+fa(gold)+' سکهٔ '+guide().currency+'</strong></div></section><div class="palrail">'+pals+'</div>';
 let content=showcase+'<p class="surf-benefit"><b>موج‌سواری با '+name+'</b> · '+D.Surf.pilots[h].label+(s.surf?.[h]?' · رکورد '+fa(s.surf[h].score):'')+'</p>'+(cards?'<div class="shelf">'+cards+'</div>':'<p class="collection-note">همهٔ وسایل '+name+' رو خریدی!</p>')+
  '<footer>'+btn(shelf?'stall:goods':'stall:mine',shelf?'رفتن به بازار':'کمد '+name,'soft')+'</footer>';
 if(stall==='friends')content='<p class="collection-note">تا حالا '+fa(wallet().total)+' سکه گرفتی. خرج کردن سکه‌ها دوست‌هات رو قفل نمی‌کنه.</p>'+friends();
 if(stall==='money')content=ledger()+'<section class="history"><h2>رسیدهای خرید</h2>'+(bill.length?bill.slice().reverse().map(b=>'<div>'+D.avatar(b.hero,'',b.item)+'<span>'+D.outfits[b.item][1]+' برای '+friendName(b.hero)+'<small>'+new Date(b.at).toLocaleDateString('fa-IR')+'</small></span><b>'+fa(b.price)+' سکه</b></div>').join(''):'<p>اولین خریدت اینجا ثبت می‌شه.</p>')+'<div><span>خرج‌شده</span><b>'+fa(D.spent(s))+' سکه</b></div><div><strong>موجودی</strong><strong>'+D.coin+fa(gold)+' سکهٔ '+guide().currency+'</strong></div></section>';
 let dialog='';
 if(trying){
  const [price,label]=D.outfits[trying],left=gold-price;
  dialog='<div class="shopmask"><section class="tryon" role="dialog" aria-modal="true" aria-labelledby="what"><div class="podium">'+D.avatar(h,'showstar',trying)+'</div><h2 id="what">'+label+' برای '+name+'</h2><p class="surf-benefit">موج‌سواری · '+D.Surf.gear[trying].label+'</p><strong>'+D.coin+fa(price)+' سکه</strong><p>'+(left<0?fa(-left)+' سکهٔ دیگه لازم داری.':session.offline?'برای خرید، آنلاین وارد شو.':'بعد از خرید '+fa(left)+' سکه برات می‌مونه.')+'</p>'+
   (left>=0&&!session.offline?btn('buy:'+trying,locking?'در حال خرید…':'بخر و بپوش','go',locking?'disabled':''):'')+btn('cancelTry','برگشت به بازار','quiet',locking?'disabled':'')+'</section></div>';
 }
 return '<main class="wrap wardrobe market"><div class="backline">'+btn('closetBack',icon('grid',18)+'برگشت','soft')+'<b>بازار دانا</b>'+soundBtn()+'</div><div '+(trying?'inert':'')+'>'+menu+content+logline()+'</div>'+dialog+'</main>';
}
async function purchase(i){
 const h=pref().hero;
 if(!i||trying!==i||page!=='wardrobe'||session.offline||D.owns(player.state,h,i)||D.hatCost[i]>cash())return;
 locking=true;paint(false);
 let problem;
 try{await session.buy(h,i);recs=player.state.records;stall='mine'}
 catch(e){problem=e.reason||'offline'}
 finally{trying=0;locking=false}
 if(problem==='expired'){await signOut(true);toast(D.accountMessage(problem));return}
 if(problem){paint(false);toast(D.accountMessage(problem));await session.sync();return}
 paint();tune('win');rain(28);toast(D.outfits[i][1]+' برای '+friendName(h)+' خریدی!');
}
function backBar(label){
 const inGame=page==='play',math=subject()==='m';
 return '<div class="backline">'+btn(inGame?'pause':isDaily()?'daily':math?'map':'home',icon(inGame?'home':'grid',19)+(inGame?'توقف':isDaily()?'تمرین':math?'مسیر':'درس‌ها'),'soft')+'<b>'+label+'</b>'+soundBtn()+'</div>';
}
let memory=null;
let surf=null,ride=null;
const maySurf=k=>D.Surf.allowed(player.state,k);
function surfTicket(){
 const h=pref().hero,w=player.state.wave;
 if(!maySurf(id)){
  const guide=isDaily()?'تمرین امروز سکه می‌ده. برای موج‌سواری یک مرحلهٔ تازهٔ ریاضی یا علوم رو حل کن.':
    recs[id]?.best===0&&w?.used[id]===undefined?'سؤال‌های اشتباه رو مرور کن و یک پاسخ درست بگیر تا موج‌سواری باز بشه.':
    w?.key===id&&w.won?'به خط پایان رسیدی! برای مسابقهٔ بعدی یک مرحلهٔ تازه حل کن.':
    w?.key===id?'هر دو فرصت رو بازی کردی. برای موج‌سواری یک مرحلهٔ تازهٔ ریاضی یا علوم رو حل کن.':
    'برای موج‌سواری یک مرحلهٔ تازهٔ ریاضی یا علوم رو حل کن.';
  return '<p class="wave-closed">'+icon('star',18)+guide+'</p>';
 }
 return D.surfTicket(grade(),h,costume(),friendName(h),player.state.surf?.[h],w.left);
}
function leaveSurf(){
 if(ride)ride.dispose();
 ride=null;surf=null;
}
function startSurf(){
 if(!maySurf(id)||!['result','surf'].includes(page))return;
 leaveSurf();
 const w=player.state.wave;
 surf=D.Surf.make(grade(),pref().hero,costume(),w.seed,w.nonce??0);
 page='surf';fx.replaceChildren();paint();
}
function surfView(){
 return D.surfScreen(surf,friendName(surf.hero),surf.hat,fox('wavepilot'),btn('surfExit',icon('grid',19)+'نتیجه','surf-exit'),soundBtn());
}
function nextLesson(){
 const ch=chapter(id),n=stage(id),keys=ids();
 leaveSurf();
 if(n){
  const next=nextStop(ch);
  if(next){launch(next);return}
 }
 const at=keys.indexOf(ch),remaining=keys.slice(at+1).concat(keys.slice(0,at)).find(k=>!done(k));
 if(remaining){launch(isRoute(remaining)?nextStop(remaining):remaining);return}
 if(n&&done(ch)){launch(ch+'.1',true,true);return}
 launch(keys[(at+1)%keys.length],true);
}
function runSurf(){
 const s=surf,live=session,source=id;
 const resultPage=()=>{leaveSurf();page='result';paint()};
 ride=D.mountSurf({host:root,state:s,name:friendName(s.hero),old:player.state.surf?.[s.hero],
  left:player.state.wave.left,motion:motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches,tune,
  onBack:resultPage,onReplay:startSurf,onNext:nextLesson,onShop(){
   leaveSurf();stall='goods';trying=0;wardBack='result';page='wardrobe';paint();
  },
  async onStart(){
   if(live!==session||surf!==s||page!=='surf')return false;
   try{
    const w=await live.launchWave(source,s.hero,s.hat);
    if(live!==session||surf!==s||page!=='surf')return false;
    Object.assign(s,D.Surf.make(grade(),s.hero,s.hat,w.seed,w.nonce),{runId:w.run.id});
    return true;
   }catch(e){
    if(live!==session||surf!==s)return false;
    resultPage();toast(D.accountMessage(e.reason));
    await live.sync();return false;
   }
  },
  onDone(){
   if(live!==session||surf!==s||page!=='surf'||!D.Surf.ended(s)||player.state.wave.run?.id!==s.runId)return false;
   const better=D.Surf.finish(player.state,s);
   session.change(null,{id:s.runId,key:source,seed:s.seed,nonce:s.nonce,hero:s.hero,hat:s.hat,trace:s.trace});
   if(!s.crashed)rain(28);
   return better;
  }
 });
}
const pictureNames={rainbow:'رنگین‌کمان',shell:'صدف',cake:'کیک',leaf:'برگ',bulb:'لامپ',apple:'سیب',plant:'جوانه',sun:'خورشید',abacus:'چرتکه',nest:'آشیانه',flask:'بالن آزمایشگاه',wind:'آسیاب بادی'};
function startMemory(){
 const R=D.Rng(randomSeed()),art=R.shuffle(Object.keys(pictureNames)).slice(0,grade()==='2'?3:4);
 memory={deck:R.shuffle([...art,...art]),matched:new Set(),up:[],moves:0};
 page='memory';paint();tune('step');
}
function memoryView(){
 const m=memory,n=m.deck.length,finished=m.matched.size===n;
 return '<main class="play"><div class="backline">'+btn('returnScore',icon('grid',19)+'نتیجه','soft')+'<b>گنجِ دوتایی</b>'+soundBtn()+'</div><section class="memoryBox"><h1>'+(finished?'همهٔ جفت‌ها رو پیدا کردی!':'کارت‌های هم‌شکل رو پیدا کن')+'</h1><p id="pairCount" aria-live="polite">'+fa(m.matched.size/2)+' از '+fa(n/2)+' جفت · '+fa(m.moves)+' بار امتحان کردی</p><div class="flipgrid cols'+(n/2)+'">'+
  m.deck.map((art,i)=>btn('turn:'+i,'<span class="inner"><span class="face cover"><b>؟</b></span><span class="face reveal">'+sprite(art,'sticker')+'</span></span>','flip'+(finished?' up matched':''),'aria-label="کارت '+fa(i+1)+(finished?'، '+pictureNames[art]:'')+'"'+(finished?' disabled':''))).join('')+'</div>'+
 (finished?btn('returnScore','برگشت به نتیجه','go')+btn('bonus','یک دست دیگه','quiet'):'<p>هر بار دو کارت رو برگردون. عجله نکن، زمان آزاده!</p>')+'</section></main>';
}
function turnCard(i){
 const m=memory;
 if(!m||page!=='memory'||m.up.length===2||m.up.includes(i)||m.matched.has(i)||!m.deck[i])return;
 const cells=root.querySelectorAll('.flip');
 const show=(j,up)=>{
  cells[j].classList.toggle('up',up);
  cells[j].setAttribute('aria-label','کارت '+fa(j+1)+(up?'، '+pictureNames[m.deck[j]]:''));
 };
 show(i,true);m.up.push(i);tune('select');
 if(m.up.length!==2)return;
 const [a,b]=m.up;m.moves++;
 if(m.deck[a]===m.deck[b]){
  [a,b].forEach(j=>{m.matched.add(j);cells[j].classList.add('matched');cells[j].disabled=true});
  m.up=[];tune('yes');
  if(m.matched.size===m.deck.length){paint();rain();tune('win');return}
 }else{
  setTimeout(()=>{if(memory!==m||page!=='memory')return;show(a,false);show(b,false);m.up=[]},1100);
 }
 root.querySelector('#pairCount').textContent=fa(m.matched.size/2)+' از '+fa(m.deck.length/2)+' جفت · '+fa(m.moves)+' بار امتحان کردی';
}

function result(){
 if(isDaily())return dayResult();
 const r=recs[id],ch=chapter(id),idx=+ch.slice(3),i=stage(id),limit=set.length,score=set.filter((q,j)=>correct(q,r.answers[j])).length;
 const math=subject()==='m',legacy=math&&!i,final=math&&done(ch),next=i?nextStop(ch):ids()[idx]||ids().find(k=>!done(k));
 const caption=i?'مرحلهٔ '+fa(i)+' · '+item(ch)[0]:item(ch)[0];
 const nextBtn=i?(next?btn('step:'+stage(next),icon('play',16)+(opened(next)?'ادامهٔ':'بریم به')+' مرحلهٔ '+fa(stage(next)),'go'):btn('newtrip',icon('play',16)+'سفر تازه در این فصل','go')):legacy?btn('map','مسیر تازهٔ فصل','go'):next?btn('open:'+next,'درس بعدی · '+item(next)[0],'go'):btn('album',icon('cup')+'دیدن کارنامه','go');
 return '<div class="horizon"></div><main class="play">'+backBar(title())+'<div class="resultbox tone'+palette[idx-1]+'">'+sprite(item(id)[1],'sticker huge')+'<h1>'+(score===limit?'همه رو درست حل کردی!':score>=limit*.6?'آفرین، خوب پیش رفتی!':'این مرحله تموم شد!')+'</h1><p>'+caption+'</p>'+starBar(stars(score,limit),38)+'<div class="results">'+set.map((q,j)=>'<span class="'+(correct(q,r.answers[j])?'r-ok':'r-no')+'">'+fa(j+1)+'</span>').join('')+'</div><p>'+fa(score)+' پاسخ درست از '+fa(limit)+' سؤال · بهترین امتیاز '+fa(r.best)+'</p>'+
 '<div class="result-actions">'+surfTicket()+(final?btn('award:'+ch,icon('cup',20)+'گواهی فصل · '+fa(best(ch))+' از ۱۰۰','go golden'):'')+
 (score<limit?btn('review','مرور '+fa(limit-score)+' سؤال اشتباه','soft'):'')+nextBtn+
 (!legacy?btn('award:'+id,icon('cup',20)+'دریافت گواهی '+(i?'مرحله':'درس'),'soft'):'')+
 (r.best>0?btn('bonus','<span class="mini-cards" aria-hidden="true">✦</span>بازی حافظه · گنج دوتایی','soft playgift'):'')+
 btn('repeat',i?'همین مرحله با عددهای تازه':'بازی دوباره','quiet')+purse()+'</div></div></main>';
}
function certificatePage(){
 return '<main class="awardPage wrap"><div class="backline">'+btn('awardBack',icon('grid',18)+'برگشت','soft')+'<b>گواهی من</b>'+soundBtn()+'</div><div class="award-tools"><label>نام روی گواهی <input id="pupil" maxlength="35" placeholder="اختیاری" autocomplete="off" value="'+clean(certificateName)+'"></label><div>'+btn('pdf','دانلود PDF','go','disabled')+btn('png','ذخیرهٔ عکس','soft','disabled')+'</div></div><canvas id="certificate" aria-label="گواهی با امتیاز '+fa(best(awardId))+' از '+fa(maxFor(awardId))+'"></canvas><p class="collection-note">تغییر نام روی گواهی، نام حسابت رو عوض نمی‌کنه. امتیاز گواهی از بهترین نتیجه‌ات حساب می‌شه.</p></main>';
}
async function drawAward(){
 const canvas=document.getElementById('certificate'),k=awardId,ch=chapter(k),i=stage(k);
 if(!canvas)return;
 try{
  const when=new Date(stamp(k)),date=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'long',year:'numeric'}).format(when);
  await D.certificate(canvas,{name:document.getElementById('pupil').value.trim(),score:best(k),measure:maxFor(k),date,title:title()+'  ·  '+term()+' '+fa(ch.slice(3))+(i?'  ·  مرحلهٔ '+fa(i):''),chapter:item(ch)[0],stage:i});
  if(page==='award')root.querySelectorAll('.award-tools button').forEach(el=>el.disabled=false);
 }catch{toast('گواهی آماده نشد. صفحه را دوباره باز کن.')}
}
function download(format){
 try{
  const canvas=document.getElementById('certificate'),a=document.createElement('a');
  a.download='Dana-'+awardId.replace('.','-stage-')+'.'+format;
  const url=format==='pdf'?URL.createObjectURL(D.awardPDF(canvas)):canvas.toDataURL('image/png');
  a.href=url;document.body.appendChild(a);a.click();a.remove();
  if(format==='pdf')setTimeout(()=>URL.revokeObjectURL(url),90000);
 }catch{toast('مرورگر اجازهٔ ذخیره نداد. از منوی اشتراک‌گذاری کمک بگیر.')}
}
const formats={mc:'چهارگزینه‌ای',case:'حل مسئله',gap:'جای خالی',num:'جای خالی',match:'جفت‌ها را پیدا کن',story:'حل مسئله',eye:'بازی تصویری'};
const letters=['الف','ب','پ','ت'];
function val(x){return '<bdi dir="auto">'+f(x)+'</bdi>'}
function answerOptions(q,answered,raw){
 return '<div class="choices '+(q.kind==='gap'?'bank':'')+'">'+q.choices.map((x,i)=>{
  let state=answered?(correct(q,x)?'right':raw===x?'wrong':''):current===x?'picked':'';
  return btn('pick:'+i,(q.kind==='gap'?'':'<span class="letter">'+letters[i]+'</span>')+val(x)+(state==='right'?icon('check',20):state==='wrong'?icon('close',20):''),'option '+(q.choices.some(s=>s.length>13)?'long ':'')+state,(answered?'disabled ':'')+'aria-pressed="'+(raw===x)+'"');
 }).join('')+'</div>';
}
function matching(q,answered,raw){
 let vals=raw?raw.split('|'):[],eye=q.kind==='eye';
 let diagram=eye?'<div class="eyeboard">'+D.eyeDiagram()+D.eyePins.map(([x,y],i)=>btn('row:'+i,fa(i+1),'pin '+(i===focusRow?'picked ':'')+(vals[i]?answered?vals[i]===q.pairs[i][1]?'right':'wrong':'set':''),'style="left:'+x/3.5+'%;top:'+y/2.4+'%" '+(answered?'disabled':''))).join('')+'</div>':'';
 let chosen=q.choices.map((x,i)=>btn('token:'+i,val(x),'chip '+(selected===x?'picked ':'')+(vals.includes(x)?'used':''),'aria-pressed="'+(selected===x)+'"')).join('');
 const rows=q.pairs.map(([left,right],i)=>{
  let x=vals[i]||'',state=answered?(x===right?'right':'wrong'):(i===focusRow?'picked':x?'set':'');
  return btn('row:'+i,'<span>'+val(left)+'</span><b>'+val(x||'؟')+'</b>'+(answered&&x!==right?'<small>درست '+val(right)+'</small>':''),'matchrow '+state,answered?'disabled':'');
 }).join('');
 return '<div class="matching '+(eye?'eye':'')+'">'+diagram+(!answered?'<p class="tip">'+(focusRow>=0?'حالا یک واژه را لمس کن.':selected?'حالا '+(eye?'شمارهٔ روی شکل':'جای مناسب')+' را لمس کن.':'یک واژه را لمس کن و بعد '+(eye?'شمارهٔ روی شکل':'جای آن')+' را بزن.')+'</p><div class="tokens">'+chosen+'</div>':'')+'<div class="pairs">'+rows+'</div></div>';
}
function numeric(q,answered,raw,ok){
 const fraction=String(q.a).includes('/');
 if(fraction){
  const both=String(raw).split('/'),field=(i,label)=>'<input autocomplete="off" dir="ltr" maxlength="12" type="text" inputmode="numeric" id="'+(i?'denominator':'response')+'" aria-label="'+label+'" placeholder="'+label+'" value="'+clean(fa(both[i]||''))+'" '+(answered?'readonly':'')+'>';
  return '<div class="numeric"><div class="numline fractionEntry '+(answered?ok?'right':'wrong':'')+'">'+field(0,'صورت')+field(1,'مخرج')+'</div>'+(q.unit?'<span>'+q.unit+'</span>':'')+'</div>';
 }
 const mark=q.decimal;
 return '<div class="numeric"><label class="numline '+(answered?ok?'right':'wrong':'')+'"><input autocomplete="off" dir="ltr" maxlength="18" aria-label="پاسخ عددی" type="text" inputmode="'+(q.decimal?'decimal':'numeric')+'" id="response" placeholder="؟" value="'+clean(raw)+'" '+(answered?'readonly':'')+'>'+(q.unit?'<span>'+q.unit+'</span>':'')+'</label>'+(!answered&&mark?btn('mark','ممیز ٫','sep'):'')+'</div>';
}
function helpBox(q){
 if(!q.hint)return '';
 const b=q.bridge;
 const hops=b?'<div class="count-bridge" dir="ltr"><b>'+fa(b[0])+'</b><i><span>+'+fa(b[3])+'</span>⟶</i><b>'+fa(b[1])+'</b><i><span>+؟</span>⟶</i><b>'+fa(b[2])+'</b></div>':'';
 return '<details class="learning-tip"'+(q.guided?' open':'')+'><summary>'+icon('light',18)+'راهنمایی</summary><p>'+f(q.hint)+'</p>'+hops+'</details>';
}
function game(){
 const r=recs[id],n=r.pos,q=set[n],prev=r.answers[n],answered=prev!==null,raw=answered?prev:current,ok=correct(q,raw);
 const remaining=r.answers.filter(x=>x===null).length;
 const feedback=answered?'<div class="feedback '+(ok?'good':'oops')+'" role="status">'+fox('helper')+'<div><b>'+(ok?['آفرین، درست بود!','عالی حلش کردی!','آفرین، همین بود!'][n%3]+' <span class="mint">'+D.coin+'۱ سکهٔ '+guide().currency+'</span>':q.pairs?'جفت‌های درست را ببین.':'پاسخ درست '+val(q.a)+(q.unit?' '+q.unit:''))+'</b><p>'+f(q.why)+'</p></div></div>':'';
 const steps=set.map((x,i)=>'<i class="'+(n===i?'now ':'')+(r.answers[i]!==null?(correct(x,r.answers[i])?'ok':'bad'):'')+'"></i>').join('');
 let label=mode==='review'?'مرور پاسخ‌ها':'سؤال '+fa(n+1)+' از '+fa(set.length);
 let prompt=f(q.text).replace('___','<span class="gapword">'+(raw?val(raw):'؟')+'</span>');
 return '<div class="horizon"></div><main class="play">'+backBar(isDaily()?'تمرین '+subjects[id[1]]+' · '+item(q.source)[0]:(stage(id)?'مرحلهٔ '+fa(stage(id))+' · ':'')+item(id)[0])+'<div class="gamebar"><span>'+label+'</span><div class="steps">'+steps+'</div><span class="earned" aria-label="تعداد پاسخ‌های درست">'+icon('check',18)+fa(set.filter((qq,i)=>correct(qq,r.answers[i])).length)+'</span></div>'+
 '<form class="quiz" id="quiz"><header><span>'+formats[q.kind]+'</span>'+sprite(item(q.source||id)[1])+'</header><h1>'+prompt+'</h1>'+
 D.fig(q.fig)+(!answered?helpBox(q):'')+
 (q.choices&&!q.pairs?answerOptions(q,answered,raw):q.pairs?matching(q,answered,raw):numeric(q,answered,raw,ok))+
 feedback+'<div class="actionbar"><button type="submit" class="go" '+(!answered&&!ready(q)?'disabled':'')+'>'+(answered?remaining?'سؤال بعدی':'دیدن نتیجه':'بررسی پاسخ')+'</button></div></form><div class="rest">'+btn('pause',icon('home',18)+(answered&&n===4&&stage(id)?'نصف راه رو اومدی! استراحت کن':'توقف و ادامه در فرصتی دیگر'),'quiet')+'</div></main>';
}
function ready(q){
 if(q.pairs)return current.split('|').filter(Boolean).length===q.pairs.length;
 if(!q.choices&&String(q.a).includes('/'))return /^\d+\/\d+$/.test(D.norm(current));
 if(!q.choices)return D.norm(current).length>0;
 return current!=='';
}
function paint(up=true){
 document.body.classList.toggle('surfing',page==='surf');
 document.body.classList.toggle('still',!motion);
 document.body.classList.toggle('welcome',page==='gate'||page==='login');
 document.body.classList.toggle('starlit',grade()==='5'&&page!=='gate');
 const y=window.scrollY;
 root.innerHTML=({home,gate,login,daily:everyday,confirmExit,album,play:game,map:route,result,surf:surfView,memory:memoryView,wardrobe,award:certificatePage})[page]();
 if(page==='award')drawAward();
 if(page==='surf')runSurf();
 if(up)window.scrollTo(0,0);else window.scrollTo(0,y);
}
function submit(){
 const r=recs[id],n=r.pos,q=set[n];
 if(r.answers[n]!==null){
   let j=r.answers.findIndex(x=>x===null);
   current='';selected='';focusRow=-1;
   if(j===-1){
    const sc=set.filter((qq,i)=>correct(qq,r.answers[i])).length;
    r.done=true;if(stage(id))r.passed=true;if(sc>r.best)r.topAt=Date.now();r.best=Math.max(sc,r.best);D.Surf.grant(player.state,id,r,sc);page='result';save(id);paint();rain();tune('win');return;
   }
   r.pos=j;save(id);paint();tune('step');return;
 }
 if(!ready(q))return;
 if(!q.choices&&!Number.isFinite(D.parseNum(current,q.decimal))){toast('عدد را دوباره بررسی کن. مخرج کسر هم نباید صفر باشد.');return}
 const hadGuide=hasGuide();
 r.answers[n]=current;const hit=correct(q,current);if(hit)r.coins=(r.coins||0)+1;
 const specialWin=hit&&isDaily()&&!hadGuide&&D.missionWon(player.state,grade());
 if(specialWin)player.state.guide=guide().id;
 save(id);paint(false);tune(hit?'yes':'no');
 if(hit){
  const unlock=D.outfits.find((h,i)=>h[0]===cash()&&!D.owns(player.state,pref().hero,i)),pal=D.buddies.find(h=>h[2]===wallet().total);
  if(specialWin){toast(guide().name+'، دوست ویژهٔ کلاس '+grades[grade()]+'، به گروهت پیوست!');rain(35);tune('win')}
  else if(pal){toast(pal[0]+' به گروهت پیوست! توی بازار انتخابش کن.');rain(28)}
  else 
  if(unlock){toast('حالا می‌تونی «'+unlock[1]+'» بخری!');rain(23)}
  else if(n===set.length-1)rain(14);
 }
 requestAnimationFrame(()=>{const el=root.querySelector('.actionbar');if(el&&el.getBoundingClientRect().bottom>innerHeight-8)el.scrollIntoView({block:'end',behavior:motion?'smooth':'auto'})});
}
function pairAction(q,act,num){
 let parts=current?current.split('|'):q.pairs.map(()=>'');
 function assign(i,s){const old=parts.indexOf(s);if(old>=0)parts[old]='';parts[i]=s;selected='';focusRow=-1}
 if(act==='token'){
  let s=q.choices[num];if(focusRow>=0)assign(focusRow,s);else selected=selected===s?'':s;
 }else if(selected)assign(num,selected);
 else if(parts[num]){parts[num]='';focusRow=-1}
 else focusRow=focusRow===num?-1:num;
 current=parts.join('|');tune('select');paint(false);
}
root.addEventListener('submit',ev=>{
 ev.preventDefault();
 if(ev.target.id==='quiz')submit();
 if(ev.target.id==='accountForm')authenticate(ev.target);
});
root.addEventListener('input',ev=>{
 if(ev.target.id==='pupil'){certificateName=ev.target.value;drawAward();return}
 if(!['response','denominator'].includes(ev.target.id))return;
 const q=set[recs[id].pos];
 if(!q.choices&&String(q.a).includes('/')){
  const parts=current.split('/'),x=ev.target.id==='denominator'?1:0,value=D.norm(ev.target.value);
  if(/^\d+\/\d+$/.test(value)){
   current=value;
   const [n,d]=value.split('/');
   root.querySelector('#response').value=fa(n);root.querySelector('#denominator').value=fa(d);
  }else{
   parts[x]=ev.target.value;
   current=(parts[0]||'')+'/'+(parts[1]||'');
  }
 }else current=ev.target.value;
 root.querySelector('.go').disabled=!ready(set[recs[id].pos]);
});
root.addEventListener('click',ev=>{
 const el=ev.target.closest('button[data-act]');if(!el||el.disabled)return;
 const [act,v]=el.dataset.act.split(':'),r=recs[id],q=r?set[r.pos]:null;
 if(joining||locking||page==='wardrobe'&&trying&&act!=='buy'&&act!=='cancelTry')return;
 if(act==='moveGate'){motion=!motion;put('dana-gate-motion',motion?'1':'0');paint(false);return}
 if(act==='choose'&&!session&&['2','5'].includes(v)){arrival=true;book='m'+v;creating=false;page='login';paint();arrival=false;return}
 if(act==='gate'&&!session){page='gate';book='m2';creating=false;paint();return}
 if(!session&&(act==='loginMode'||act==='createMode')){creating=act==='createMode';paint(false);return}
 if(!session)return;
 if(act==='signout'||act==='leaveNow'){signOut(act==='leaveNow');return}
 if(page==='surf'&&ride?.busy)return;
 if(act==='sound'){sound=!sound;save();tune('yes');el.outerHTML=soundBtn();return}
 if(page==='surf'){ride?.handle(act);return}
 if(act==='surf'&&page==='result'){startSurf();return}
 if(act==='motion'){motion=!motion;save();paint(false);return}
 if(act==='subject'&&['s','m'].includes(v)){book=v+grade();persistBook();tune('step');paint(false);return}
 if(act==='daily'){page='daily';paint();session.sync();return}
 if(act==='practice'){startPractice(v);return}
 if(act==='resume'){launch(v);return}
 if(act==='buddy'&&D.canPick(player.state,player.grade,+v)){pref().hero=+v;pref().hat=D.look(player.state,+v);save();tune('win');paint(false);rain(20);toast(friendName(+v)+' حالا همراهته!');return}
 if(act==='bonus'&&r&&r.best>0){startMemory();return}
 if(act==='turn'){turnCard(+v);return}
 if(act==='returnScore'){memory=null;page='result';paint();return}
 if(act==='pause'||act==='map'){if(isDaily()){page='daily';paint()}else if(subject()==='m')openMap(id);else{page='home';paint()}if(act==='pause'&&!warn)toast('می‌تونی از همین‌جا ادامه بدی.');return}
 if(act==='legacy'){launch(chapter(id),false,false,true);return}
 if(act==='step'){launch(chapter(id)+'.'+v);return}
 if(act==='newtrip'){if(done(chapter(id))&&!nextStop(chapter(id)))launch(chapter(id)+'.1',true,true);return}
 if(act==='wardrobe'){stall='goods';trying=0;wardBack=page;page='wardrobe';paint();return}
 if(act==='closetBack'){page=wardBack;paint();return}
 if(page==='wardrobe'&&act==='stall'&&['goods','mine','money','friends'].includes(v)){trying=0;stall=v;paint();return}
 if(page==='wardrobe'&&act==='preview'&&+v>0&&D.outfits[v]&&!D.owns(player.state,pref().hero,+v)){trying=+v;paint(false);root.querySelector('.tryon button')?.focus?.({preventScroll:true});return}
 if(act==='cancelTry'){trying=0;paint(false);return}
 if(act==='buy')return purchase(+v);
 if(act==='dress'&&D.owns(player.state,pref().hero,+v)){pref().hat=+v;player.state.shop.looks[pref().hero]=+v;save();tune('yes');paint(false);rain(14);return}
 if(act==='award'&&done(v)){
  awardId=v;returnPage=page;returnBook=book;book=v.slice(0,2);page='award';paint();return;
 }
 if(act==='awardBack'){page=returnPage;book=returnBook;paint();return}
 if(act==='pdf'||act==='png'){download(act);return}
 if(act==='open'){launch(v);return}
 if(act==='album'||act==='home'){page=act;paint();return}
 if(act==='repeat'){launch(id,true,false,isRoute(id));return}
 if(act==='review'){
  if(stage(id))r.passed=true;
  r.answers=r.answers.map((x,i)=>correct(set[i],x)?x:null);r.pos=r.answers.indexOf(null);r.done=false;
  mode='review';current='';selected='';focusRow=-1;page='play';save(id);paint();return;
 }
 if(act==='sync'){if(session.offline){toast('برای همگام‌سازی آنلاین، خارج شو و دوباره وارد شو.')}else session.sync();return}
 if(page!=='play'||r.answers[r.pos]!==null)return;
 if(act==='token'||act==='row'){pairAction(q,act,+v);return}
 if(act==='pick'){current=q.choices[+v];tune('select');paint(false);return}
 if(act==='mark'){
   const elem=root.querySelector('input');elem.focus();elem.setRangeText(q.decimal?'٫':'/',elem.selectionStart,elem.selectionEnd,'end');elem.dispatchEvent(new Event('input',{bubbles:true}));
 }
});
window.addEventListener('online',()=>{if(session){if(session.offline)toast('برای به‌روزرسانی با سرور دوباره وارد شو.');else session.sync()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session&&!session.offline)session.sync()});
window.addEventListener('pageshow',ev=>{if(ev.persisted&&session)signOut(true)});
window.addEventListener('beforeunload',ev=>{if(dirty()&&!session.cached){ev.preventDefault();ev.returnValue=''}});
paint();
if('serviceWorker' in navigator&&isVps&&location.protocol==='https:')navigator.serviceWorker.register('./worker.js').catch(()=>{});
})(Dana);
