'use strict';
(function(){
const D=globalThis.Dana={
 books:{
  m2:[['عدد و رقم','abacus'],['جمع و تفریق عددهای دو رقمی','sum'],['شکل‌های هندسی','shape'],['عددهای سه رقمی','blocks'],['اندازه‌گیری','ruler'],['جمع و تفریق عددهای سه رقمی','calc'],['کسر و احتمال','pizza'],['آمار و نمودار','chart']],
  m5:[['عددنویسی و الگوها','blocks'],['کسر','pizza'],['نسبت، تناسب و درصد','percent'],['تقارن و چندضلعی‌ها','shape'],['عددهای اعشاری','calc'],['اندازه‌گیری','ruler'],['آمار و احتمال','chart']],
  s2:[['زنگ علوم، گردش در باغ','glass'],['هوای سالم، آب سالم','water'],['زندگی ما و گردش زمین ۱','sun'],['زندگی ما و گردش زمین ۲','tree'],['پیام رمز را پیدا کن ۱','bell'],['پیام رمز را پیدا کن ۲','bulb'],['اگر تمام شود…','wind'],['بسازیم و لذّت ببریم','gear'],['سرگذشت دانه','plant'],['درون آشیانه‌ها','nest'],['من رشد می‌کنم','ruler'],['برای جشن آماده شویم','cake'],['بعد از جشن','recycle'],['از گذشته تا آینده، نان','bread']],
  s5:[['زنگ علوم','flask'],['مادّه تغییر می‌کند','water'],['رنگین‌کمان','rainbow'],['برگی از تاریخ زمین','shell'],['حرکت بدن','bone'],['چه خبر؟ ۱','eye'],['چه خبر؟ ۲','apple'],['کارها آسان می‌شود ۱','lever'],['کارها آسان می‌شود ۲','gear'],['خاک باارزش','tree'],['بکارید و بخورید','plant'],['از ریشه تا برگ','leaf']]
 },
 fa:x=>String(x).replace(/[0-9]/g,s=>'۰۱۲۳۴۵۶۷۸۹'[s]).replace(/(\d)\.(?=\d)/g,'$1٫').replace(/([۰-۹])\.(?=[۰-۹])/g,'$1٫'),
 norm:x=>String(x).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[\s\u200c\u200e\u200f\u2066-\u2069٬,،]/g,'').replace(/٫/g,'.').replace(/[⁄÷]/g,'/').replace(/ي/g,'ی').replace(/ك/g,'ک'),
};
D.parseNum=function(x,decimal=false){
 let s=D.norm(decimal?String(x).replace(/[,،]/g,'.'):x);
 if(decimal)s=s.replace('/','.');
 if(/^(?:[0-9]+(?:\.\d+)?|\.\d+)$/.test(s))return Number(s);
 if(!decimal && /^\d+\/\d+$/.test(s)){let [a,b]=s.split('/').map(Number);if(b>0)return a/b}
 return NaN;
};
D.isRight=(q,x)=>q.kind==='num'||q.kind==='story'?Math.abs(D.parseNum(x,q.decimal)-D.parseNum(q.a,q.decimal))<1e-8:D.norm(q.a)===D.norm(x);
D.Rng=function(seed){
 let x=seed>>>0;
 const r=(lo,hi)=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return lo+Math.floor(x/4294967296*(hi-lo+1))};
 const shuffle=ar=>{const a=ar.slice();for(let i=a.length-1;i>0;i--){let j=r(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
 return {r,shuffle,pick:a=>a[r(0,a.length-1)]};
};
D.round=(id,seed)=>{
 const [book,cc]=id.split('-'),n=+cc;
 let rand=D.Rng(seed);
 const qs=book[0]==='m'?D.math(book,n,rand):D.science(book,n,rand);
 for (const q of qs) {
  if(q.choices)q.choices=rand.shuffle(q.choices.map(String));
  if(q.pairs){q.choices=rand.shuffle(q.pairs.map(row=>String(row[1])));q.a=q.pairs.map(r=>String(r[1])).join('|')}
 }
 return qs;
};
})();
