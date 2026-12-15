'use strict';
(function(D){
function loadImage(src){return new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src})}
let resources;
D.certificate=async(canvas,data)=>{
 if(!resources)resources=Promise.all([loadImage('./art/dana.svg'),loadImage('./art/island.svg'),document.fonts?document.fonts.load('900 48px Vazir','فارسی').catch(()=>{}):null]);
 const [fox,island]=await resources;
 const W=1684,H=1190,X=W/2;
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d'),ink='#153353',teal='#087d74',gold='#eba42a';
 function box(x,y,w,h,r,fill,line,lw=3){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=lw;ctx.stroke()}
 }
 function line(x1,y1,x2,y2,t,c){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=t;ctx.stroke()}
 function star(x,y,r,fill,rot=0){
  ctx.beginPath();for(let i=0;i<10;i++){let angle=i*Math.PI/5+rot,d=i%2?r*.49:r;ctx.lineTo(x+Math.sin(angle)*d,y-Math.cos(angle)*d)}ctx.closePath();ctx.fillStyle=fill;ctx.fill();
 }
 function say(str,y,size,col=ink,w=800,limit=1360,x=X){
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';
  ctx.font=w+' '+size+'px Vazir,Tahoma,sans-serif';
  let s=D.fa(str);
  const ratio=limit/Math.max(1,ctx.measureText(s).width);
  if(ratio<1)ctx.font=w+' '+Math.floor(ratio*size)+'px Vazir,Tahoma,sans-serif';
  ctx.fillStyle=col;ctx.fillText(s,x,y,limit);
 }
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#83decd');bg.addColorStop(.42,'#e1fbfc');bg.addColorStop(1,'#c7c3ff');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 box(37,34,W-74,H-68,66,'#fffdf5',ink,6);box(60,58,W-120,H-116,52,null,'#efc477',4);
 for(let j of [-1,1]){
  line(X+j*150,145,X+j*500,145,3,'#e9b05d');star(X+j*539,145,17,gold,.3*j);
  star(X+j*627,257,42,'#79d4c3',.22*j);star(X+j*642,352,17,'#9682f3',-.38*j);star(X+j*533,311,21,'#ffd055');
  star(X+j*490,536,17,'#ffe19a');star(X+j*619,632,13,'#5dc9cf');
 }
 say('جزیرهٔ دانا',149,49,teal,900);
 say('گواهی '+(data.stage?'پایان مرحله':data.measure===100?'پایان فصل':'پایان درس'),276,97,ink,900);
 say('به پاس تلاش و پشتکارِ',393,43,'#506682',600);
 say(data.name||'کاوشگر جزیرهٔ دانا',502,84,'#6643cb',900,1200);
 line(490,562,W-490,562,3,'#ddd4f7');
 say(data.title,645,48,teal,800,1220);
 say(data.chapter,724,55,ink,900,1200);
 box(X-318,795,636,143,54,'#e4f9ef','#83dac1',4);
 say('امتیاز  '+data.score+'  از  '+data.measure,871,64,'#086557',900,594);
 say(data.measure===100?'مجموع بهترین امتیازهای ۱۰ مرحله':'بهترین امتیاز ثبت‌شده',984,32,'#47607e',600,750);
 say(data.date,1060,36,ink,750);
 if(island)ctx.drawImage(island,82,861,453,226);
 if(fox)ctx.drawImage(fox,151,807,260,230);
 ctx.save();ctx.translate(1390,887);ctx.rotate(.1);
 for(let s of [-1,1]){
 ctx.beginPath();ctx.moveTo(15*s,38);ctx.lineTo(82*s,30);ctx.lineTo(119*s,182);ctx.lineTo(71*s,153);ctx.lineTo(29*s,189);ctx.closePath();ctx.fillStyle='#7759dc';ctx.fill()}
 for(const [r,c] of [[129,'#ed9f21'],[120,'#ffde65'],[103,'#b96b16'],[98,'#ffc038'],[85,'#ffe68f']]){
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
 }
 star(0,5,75,'#bd6f11');star(0,-2,75,'#ee9621');star(0,-8,58,'#fffde8');ctx.restore();
 return canvas;
};
// Export a single A4 landscape page with the exact RTL rendering from the certificate canvas.
D.awardPDF=canvas=>{
 const jpg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.955).split(',')[1]),c=>c.charCodeAt(0));
 const chunks=[],offsets=[0];let cursor=0;
 function add(s){let bytes=typeof s==='string'?new TextEncoder().encode(s):s;chunks.push(bytes);cursor+=bytes.length}
 function obj(i,s){offsets[i]=cursor;add(i+' 0 obj\n'+s+'\nendobj\n')}
 add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Award 4 0 R >> >> /Contents 5 0 R >>');
 offsets[4]=cursor;add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');add(jpg);add('\nendstream\nendobj\n');
 let stream='q\n842 0 0 595 0 0 cm\n/Award Do\nQ\n';obj(5,'<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream');
 let xref=cursor;add('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)add(('0000000000'+offsets[i]).slice(-10)+' 00000 n \n');
 add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
};
})(Dana);
