'use strict';
(function(D){
const P=(d,c='none',s='',w=3.4)=>'<path d="'+d+'" fill="'+c+'" '+(s?'stroke="'+s+'"':'')+' stroke-width="'+w+'"/>';
const C=(x,y,r,c,s='',w=3.4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+(s?'stroke="'+s+'"':'')+' stroke-width="'+w+'"/>';
const B=(x,y,w,h,r,c,s='',sw=3.4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+(s?'stroke="'+s+'"':'')+' stroke-width="'+sw+'"/>';
const T=(x,y,t,sz=18,c='#213d57')=>'<text stroke="none" x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+c+'" text-anchor="middle" font-weight="900" direction="ltr">'+D.fa(t)+'</text>';
const G=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const R='#ff715d',Y='#ffd154',W='#fffbec',L='#8bcf4d',M='#37d4ae',A='#62bbff',V='#af87f9',N='#233e58',O='#ff9f3c';
const dot=(x,y,r=3.2)=>C(x,y,r,'white','none');
const leaf=P('M14 66Q0 24 68 10Q73 68 14 66Z',L)+P('M8 73 54 26M30 50l1-17m9 7 15 1');
const pics={
 abacus:B(9,8,62,64,7,O)+B(16,15,48,50,2,W)+[R,M,V].map((c,i)=>P('M17 '+(25+15*i)+'h46')+repeat(i+2,k=>B(19+k*10,19+i*15,8,12,4,c,'',2.4))).join(''),
 sum:G('rotate(-10 28 30)',B(6,10,42,42,10,M)+P('M16 31h22M27 20v22','none',N,9)+P('M16 31h22M27 20v22','none',W,5))+G('rotate(10 54 52)',B(36,35,38,37,10,R)+P('M46 54h18','none',N,9)+P('M46 54h18','none',W,5)),
 shape:P('M40 6 69 57H11Z',Y)+B(34,34,37,37,4,V)+C(23,54,18,M)+dot(17,48,4)+P('M44 41h18','none',W,3),
 blocks:G('rotate(-8 38 25)',B(24,5,32,32,5,Y)+T(40,29,1,25))+B(6,38,34,34,5,M)+T(23,63,2,25)+B(40,38,34,34,5,R)+T(57,63,3,25),
 ruler:G('rotate(-42 40 40)',B(3,24,74,32,5,Y)+P('M9 49h62','none','#f8a627',6)+repeat(9,i=>P('M'+(12+7*i)+' 25v'+(i%2?7:13),'none',N,2.6))+dot(12,46,3)),
 calc:G('rotate(9 40 40)',B(14,5,52,70,10,V)+B(21,13,38,17,4,W)+P('M46 21h6')+repeat(8,i=>B(21+(i%3)*13.5,36+Math.floor(i/3)*11,9,7,2.2,i>5?Y:W,'',2))+B(48,47,10,18,3,R,'',2.3)),
 pizza:P('M38 40V8A32 32 0 1 0 70 40Z',O)+P('M38 40V15A25 25 0 1 0 63 40Z',Y)+P('M45 33V4A29 29 0 0 1 74 33Z',Y)+C(24,34,5,R,'',2)+C(36,55,6,R,'',2)+C(56,22,4,R,'',2)+P('M18 45l3 4m30-2 2-1','none','#268962',4),
 chart:B(9,42,15,25,3,R)+B(32,27,15,40,3,Y)+B(55,10,15,57,3,M)+P('M5 68h70')+P('M14 48h5m18-15h5m18-17h5','none',W,2.6),
 percent:G('rotate(-8 40 40)',C(40,40,33,M)+C(28,26,8,W)+C(52,54,8,W)+P('M24 55 56 24','none',N,9)+P('M24 55 56 24','none',W,4)),
 flask:P('M29 12v18L10 62q-4 9 8 9h44q12 0 8-9L51 30V12Z','#f4ffff')+P('M23 45q10-8 22-2t13 1l10 19q3 6-5 6H16q-7 0-4-6Z',M,'none')+B(23,6,34,10,5,A)+dot(27,56,4)+dot(43,62)+C(36,35,3.8,A,'none'),
 glass:G('rotate(-12 40 40)',B(46,45,13,31,5,R)+C(36,32,24,M)+C(36,32,18,'#c9f5ff','',2)+P('M23 32q1-10 11-12','none','#fff',5)+P('M50 53l8-5')),
 water:P('M40 6Q14 36 14 49a26 24 0 1 0 52 0Q66 36 40 6Z',A)+P('M23 46q1-7 9-16','none',W,6)+C(34,50,2,N)+C(49,50,2,N)+P('M38 56q4 5 8 0'),
 sun:repeat(8,i=>G('rotate('+45*i+' 40 40)',P('M40 5v7','none','#ec8b20',5)))+C(40,40,22,Y)+C(32,39,2,N)+C(48,39,2,N)+P('M35 46q5 7 10 0'),
 tree:B(33,34,14,39,4,O)+P('M21 52Q1 45 14 29Q11 15 27 16Q37-3 54 13Q71 11 67 31Q81 51 58 54Q40 64 21 52Z',L)+P('M40 62V34M40 47l-11-8m12 2 10-10')+dot(27,24,4),
 bell:G('rotate(14 40 40)',C(40,12,6,R)+C(40,62,9,O)+P('M12 61Q8 56 19 48L21 33a19 19 0 1 1 38 0l2 15Q72 56 68 61Z',Y)+P('M17 53h46M28 34q0-9 7-11','none',W,4)),
 bulb:P('M28 57C28 49 14 45 14 29a26 24 0 0 1 52 0c0 16-14 20-14 28Z',Y)+P('M40 56V37l-9-7m9 7 9-7')+B(27,55,26,10,5,A)+B(31,65,18,8,4,V)+P('M24 29q0-9 9-13','none',W,5),
 wind:P('M36 72 39 34l5 1 4 37Z',A)+repeat(3,i=>G('rotate('+120*i+' 40 35)',P('M40 36Q21 27 38 4q10-3 2 32Z',W)))+C(40,35,7,R)+P('M18 72h46'),
 gear:G('translate(40 40)',repeat(8,i=>G('rotate('+45*i+')',B(-7,-35,14,19,3,O)))+C(0,0,26,Y)+C(0,0,12,W)),
 plant:P('M40 52V26M40 42Q37 24 19 30M40 35Q41 18 58 20')+P('M38 40Q8 45 8 16Q37 14 38 40Z',M)+P('M40 29Q37 5 72 6Q70 33 40 29Z',L)+P('M20 50h40l-6 22H26Z',R)+B(15,45,50,10,3,O),
 nest:P('M17 51C8 23 38 8 42 46M37 46C38 4 74 23 61 51',W)+P('M6 38Q38 50 74 38Q71 70 40 70T6 38Z',O)+P('M9 53q31 9 62-4M24 44l22 24m4-22L32 68','none','#8d572d'),
 cake:B(9,38,62,31,6,R)+P('M8 51Q2 33 17 33h45q14 0 10 17-8 13-15-1-8 15-17 1-10 12-17-1-10 12-15 2Z',W)+B(35,20,10,13,2,M)+P('M40 3q14 14 0 16-12-2 0-16Z',Y)+P('M6 70h68'),
 recycle:B(15,23,50,50,7,M)+B(10,18,60,10,4,L)+B(28,8,24,10,4,M)+G('translate(19 31) scale(.5)',leaf),
 bread:G('rotate(-32 40 40)',B(3,18,74,44,22,O)+P('M19 21l8 13m7-15 8 14m8-14 8 14','none','#a2592d',5)+P('M17 47q3 8 15 7','none','#ffdd8d',4)),
 rainbow:[R,Y,M,A,V].map((c,i)=>P('M'+(7+i*6)+' 56a'+(33-i*6)+' '+(34-i*6)+' 0 0 1 '+(66-i*12)+' 0','none',c,7)).join('')+B(1,51,30,15,8,W)+B(49,51,30,15,8,W),
 shell:P('M32 68C-14 41 22-8 56 11c37 21 12 70-18 50C19 49 29 25 46 30c19 7 5 26-4 14',O)+P('m12 29 13 3M26 11l6 12m14-13-1 12m18-4-6 9m15 6-11 5m8 13-10-4m-9 17 1-9M35 58l5-6'),
 bone:G('rotate(41 40 40)',P('M31 25C10 22 21-4 40 11c18-15 30 9 10 14v30c19 2 11 29-10 14-17 14-30-10-9-14Z',W)),
 eye:P('M4 40Q38-7 76 40Q40 87 4 40Z',W)+C(40,40,19,M)+C(40,40,9,N)+dot(44,34,4),
 apple:P('M39 21Q39 9 32 6M41 19Q48 3 62 8Q57 22 41 19Z',L)+P('M40 24C10 6 0 42 21 66Q30 76 40 70Q55 78 65 58C80 23 59 12 40 24Z',R)+P('M22 43q-1-8 6-11','none',W,5),
 lever:P('M24 70 40 42 56 70Z',M)+G('rotate(18 40 42)',B(4,36,72,9,4,Y)+B(9,13,23,23,4,R)+C(63,23,12,A)),
 leaf
};
D.pic=(key)=>'<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="'+N+'" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">'+(pics[key]||pics.sun)+'</svg>';
D.icon=(name,size=24)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 star:'<path d="m12 2.2 3.2 6.4 7 1-5.1 5 1.2 7L12 18.3l-6.3 3.3 1.2-7-5.1-5 7-1Z" fill="currentColor" stroke-width="1.5"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 check:'<path d="m5 12 4 4 10-10"/>',
 on:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
 off:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',
 home:'<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3z"/>',
 cup:'<path d="M6 3h12v5q0 8-6 8T6 8ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 16v5m-4 0h8"/>',
 light:'<path d="M9 17C9 14 5 13 5 9a7 7 0 1 1 14 0c0 4-4 5-4 8ZM10 21h4"/>',
 book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'
}[name]||'')+'</svg>';
const svg=(w,h,s)=>'<svg class="diagram" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="'+N+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6">'+s+'</svg>';
function polygon(k,rad=42){
 const pts=Array.from({length:k},(_,i)=>{let angle=(i*2+(k%2?0:1))*Math.PI/k;return [80+rad*Math.sin(angle),51-rad*Math.cos(angle)].join(' ')});
 return P('M'+pts.join('L')+'Z',M);
}
D.pretty=s=>String(s).replace(/([۰-۹٠-٩0-9]+|___|[؟?□])[\s\u200e\u200f]*[\/⁄∕／][\s\u200e\u200f]*([۰-۹٠-٩0-9]+|___|[؟?□])/g,(_,n,d)=>{
 const read=x=>/^\d|^[۰-۹٠-٩]/.test(x)?x:'جای خالی';
 return '<span class="fraction" dir="ltr" role="math" aria-label="'+read(n)+' روی '+read(d)+'"><span>'+n+'</span><span>'+d+'</span></span>';
});
D.fig=function(fig){
 if(!fig)return '';
 const [type,a,b,c]=fig;
 switch(type){
 case 'formula': return '<div class="formula" dir="ltr">'+D.pretty(D.fa(a)).replace(/___/g,'<span class="slotblank">؟</span>')+'</div>';
 case 'shape':return svg(300,104,G('translate(70 0) rotate('+((b||0)*6)+' 80 51)',polygon(a)));
 case 'pattern':return svg(300,78,[a,b,a].map((n,i)=>G('translate('+(i*75-15)+' 6) scale(.64)',polygon(n))).join('')+T(261,47,'؟',28));
 case 'doubleSet':return svg(300,70,repeat(b,i=>G('translate('+(104+(i-(b-1)/2)*58)+' 5) scale(.58)',polygon(a))));
 case 'cells':return svg(300,110,repeat(32,i=>B(46+i%8*26,3+Math.floor(i/8)*26,26,26,1,i%8<4&&((Math.floor(i/8)*4+i%4)*5+b)%16<a?M:'#fff','#9bbacf',1.2))+P('M150 0v110','none','#755cdb',3));
 case 'double':return svg(300,104,polygon(a)+G('translate(140 0)',polygon(b||a)));
 case 'rect':return svg(300,110,B(70,22,160,80,2,'#9bdefb')+(a?T(150,17,b)+T(253,69,c):''));
 case 'grid': return svg(300,120,G('translate(96 5) scale('+(9/a)+')',repeat(a*a,i=>B(i%a*12,Math.floor(i/a)*12,12,12,0,'#83dec7',N,1))));
 case 'cube':return svg(300,125,B(100,33,81,81,0,'#ffa567')+P('M100 33l30-26h81l-30 26Z',Y)+P('M181 33l30-26v81l-30 26Z',R)+T(232,55,a));
 case 'mirror':return svg(300,100,repeat(25,i=>P('M'+(6+i*12)+' 8v84','none','#b8c2d4',1))+repeat(8,i=>P('M6 '+(8+i*12)+'h288','none','#b8c2d4',1))+P('M150 3v94','none','#7350ba')+C(150-a*12,44,4,R));
 case 'dots':return svg(298,76,repeat(a,i=>G('translate('+(149+(i-(a-1)/2)*33)+' 36)',P('M0-15 5-5 15-4 8 4 9 14 0 9-9 14-8 4-15-4-5-5Z',Y,N,1.8))));
 case 'balls':return svg(300,74,repeat(a+b,i=>C(150+(i-(a+b-1)/2)*26,36,11,i<a?'#207bff':Y,N,1.5)));
 case 'fraction':return svg(300,78,repeat(b,i=>B(12+i*276/b,12,276/b,54,1,i<a?'#32c6a9':'#fff',N,2)));
 case 'tens':return svg(300,99,repeat(a,i=>repeat(10,j=>B(37+i*26,4+j*9,19,9,1,'#48ceac','#106656',1)))+repeat(b,i=>B(246+i%2*17,12+Math.floor(i/2)*19,13,13,2,Y,N,1.5)));
 case 'ruler':return svg(312,108,B(5,44,302,59,5,'#ffde81')+repeat(11,i=>P('M'+(16+i*28)+' 44v20','none',N,1.5)+T(16+i*28,89,i,16))+repeat(10,i=>P('M'+(30+i*28)+' 44v10','none',N,1))+G('translate('+(16+a*28)+' 0)',B(0,14,b*28-15,19,2,R)+P('M'+(b*28-15)+' 14l15 9.5-15 9.5Z',W)));
 case 'place':return svg(304,85,['صدگان','دهگان','یکان'].map((n,i)=>B(3+i*100,4,94,76,8,['#ffe8ca','#d8faeb','#e4e6ff'][i],N,1.3)+T(50+i*100,31,n,15)+T(50+i*100,67,[a,b,c][i],27)).join(''));
 case 'chart':{
  let h=114/Math.max(...a);
  return svg(296,162,repeat(Math.max(...a)+1,i=>T(19,136-i*h,i,11)+P('M32 '+(132-i*h)+'h252','none','#ccdce3',1))+a.map((v,i)=>B(55+i*83,132-v*h,43,v*h,4,[M,R,Y][i],N,1.6)+T(76+i*83,154,b[i],15)).join('')+P('M32 10v122h252','none',N,1.5));
 }
 default:return '';
 }
};
D.eyePins=[[42,40],[138,21],[296,34],[28,180],[39,115],[312,201]];
D.eyeDiagram=()=>svg(350,240,
 P('M241 129Q270 131 315 171L309 184Q276 159 226 153Z','#ffd68b',N,2)+
 P('M91 68A93 93 0 1 1 92 166Q54 118 91 68Z','#fff8e9',N,3)+
 P('M100 72A84 84 0 1 1 100 163L122 115Z','#ffd1bd','#bb573f',7)+
 P('M111 73A78 78 0 1 1 111 161Q145 117 111 73Z','#ecf9ff','#e89d3e',5)+
 P('M100 64Q42 117 100 172L109 157Q68 117 109 77Z','#94def6',N,2)+
 P('M103 76Q58 119 103 159L125 159V76Z','#e7faff','none')+
 P('M104 79Q111 86 110 106H102L95 77ZM103 127H111Q112 148 100 157H95Z','#0a9787',N,1.6)+
 P('M131 76Q95 115 131 159Q167 117 131 76Z','#8cdce9','#147e95',2)+
 P('M239 111Q216 106 207 88m29 23-19 6-14 17m25-21-19-9M238 139l-14 12-25 7m25-7-8 14','none','#ee8f72',2)+
 [[76,101],[133,102],[247,89],[105,143],[104,117],[279,158]].map(([x,y],i)=>P('M'+D.eyePins[i].join(' ')+'L'+x+' '+y,'none','#344961',1.8)+C(x,y,3,'#334961','none')).join('')
);
})(Dana);
