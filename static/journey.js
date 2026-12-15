'use strict';
(function(D){
D.coin='<i class="coin" aria-hidden="true"></i>';
D.outfits=[
 [0,'دانای کتاب‌خوان',''],
 [3,'پاپیون آلبالویی','<path fill="#ed3661" d="M146 164Q90 119 97 164t52 8q51 37 48-5t-51-3Z"/><circle fill="#ffdc67" cx="146" cy="167" r="13"/>'],
 [10,'کلاه کاپیتان','<path fill="#fffdf5" d="M74 34Q48 2 89-11q63-29 121 4 35 17 2 45Z"/><path fill="#224076" d="M72 28q65-22 143 1l-1 16Q134 70 74 42Z"/><path fill="#ffc638" d="M146-10l10 10 14 2-10 10 2 13-16-7-15 7 3-13-10-10 14-2Z"/>'],
 [25,'عینک آفتابی','<path fill="#1e3e68" d="M53 84h81l-4 23q-7 32-49 14-19-9-18-27Zm188 0h-81l4 23q7 32 49 14 19-9 18-27Z"/><path d="M134 92q13-9 26 0" fill="none"/><path d="m81 111 15-19m-1 22 17-22m68 19 15-19m-1 22 17-22" stroke="#7ee9ff"/>'],
 [45,'کلاه جادوگر','<path fill="#8866ef" d="M77 36q38-27 53-89 58 2 84 89Z"/><path fill="#5638ac" d="M48 43q13-27 191-17 18 2 18 15Q154 68 48 43Z"/><path fill="#ffcc47" stroke="none" d="m150-28 7 13 14 2-11 11 2 13-12-7-13 7 3-14-11-9 14-3Z"/>'],
 [75,'کاوشگر جنگل','<path fill="#e7ae54" d="M65 36Q77-25 112-17q38 8 69 0 29-8 43 49Z"/><path fill="#39bd9e" d="M70 12Q161 24 217 9l8 25H66Z"/><path fill="#ffdb7c" d="M18 18Q155 54 273 18q-8 37-123 33T18 18Z"/><path fill="#55dfc2" d="M213 21q-8-43 45-52-13 54-45 52Z"/>'],
 [100,'تاج ستاره‌ها','<path fill="#ffcc33" d="M82 43 60-20l54 24 32-39 33 39 55-24-20 62Z"/><path fill="#ff9d1c" d="M78 26Q144 15 218 26l-4 21q-65-9-131 0Z"/><path fill="#27c4c6" d="m146-8 16 21-16 20-16-20Z"/><g fill="#fa607f"><circle cx="60" cy="-19" r="9"/><circle cx="234" cy="-19" r="9"/><circle cx="146" cy="-35" r="10"/></g>'],
 [180,'فضانورد نقره‌ای','<ellipse cx="145" cy="86" rx="151" ry="116" fill="#70ddff" fill-opacity=".12" stroke="#37689d" stroke-width="14"/><path d="M41 25Q105-38 196-9" fill="none" stroke="#fff" stroke-width="13"/><path d="M264-5v72"/><circle cx="264" cy="-8" r="14" fill="#fa6488"/><rect x="-12" y="58" width="31" height="62" rx="12" fill="#91dffc"/><rect x="272" y="58" width="31" height="62" rx="12" fill="#91dffc"/>'],
 [5,'گل آفتابی','<g transform="translate(207 44) rotate(18)" stroke="#ab4b24"><path d="M-10 5Q-48 24-38 4Q-34-10-10 5" fill="#66db89"/><path d="M-12-10C-43-42 2-52 4-23C26-50 47-11 20-5C51 13 14 42 9 18C-7 54-41 19-17 10C-49 14-41-22-12-10Z" fill="#ff827a"/><circle r="14" cy="-2" fill="#ffda40"/><path d="M-5-6l4-2" stroke="white"/></g>'],
 [12,'هدفون موج','<path d="M46 96C33-47 251-47 246 96" stroke="#303268" stroke-width="19"/><path d="M46 90C33-53 251-53 246 90" stroke="#44dfed" stroke-width="10"/><g stroke="#303268" fill="#916cff"><rect x="26" y="71" width="38" height="62" rx="18"/><rect x="229" y="71" width="38" height="62" rx="18"/></g><path d="M40 89v24m207-24v24" stroke="white" stroke-width="7"/>'],
 [20,'کلاه رنگین‌کمان','<path fill="#fa6571" d="M66 49C61-42 218-42 219 47Z"/><path fill="#ffda51" d="M104 46Q111-7 145-15Q184-6 183 47Z"/><circle cx="145" cy="-16" r="9" fill="#82ebcd"/><path d="M66 43Q135 20 219 40L257 55Q247 75 172 55Q117 48 66 58Z" fill="#2fe0c8"/><path d="M94 15L86 29" stroke="#fff" stroke-width="7"/>']
];
D.fox=(cl,hat)=>'<span class="fox '+cl+'" aria-hidden="true"><img src="./art/dana.svg" draggable="false" alt="">'+(hat?'<svg class="hat" viewBox="0 0 292 258" fill="none" stroke="#642e2d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+D.outfits[hat][2]+'</svg>':'')+'</span>';
const rock='<svg class="atoll" viewBox="0 0 172 114" aria-hidden="true"><ellipse cx="86" cy="92" rx="71" ry="17" fill="#298eaa" opacity=".27"/><ellipse cx="86" cy="90" rx="82" ry="22" fill="none" stroke="#fff" stroke-width="2.4" opacity=".78" stroke-dasharray="86 8 18 17"/><path fill="#965a48" d="M13 44 31 82 66 99 104 99 142 84 159 44Z"/><path fill="#d28758" d="M13 44 31 82 66 99 58 60Z"/><path fill="#af6749" d="M104 99 118 54 159 44 142 84Z"/><path fill="#ffbc70" d="M19 54 45 63 56 85 34 79Z"/><ellipse cx="86" cy="49" rx="75" ry="28" fill="var(--rim)"/><ellipse cx="86" cy="40" rx="77" ry="30" fill="var(--grass)" stroke="var(--leaf)" stroke-width="4"/><path d="M30 33q14-12 44-14M106 61q22-3 32-11" fill="none" stroke="#fff" stroke-width="4" opacity=".65" stroke-linecap="round"/><g fill="var(--rim)"><path d="M35 42 23 30 36 36 40 22 46 41ZM128 43 132 26 136 37 146 29 142 43Z"/></g><circle cx="34" cy="45" r="4" fill="#fff"/><circle cx="43" cy="51" r="3" fill="#fff47d"/><circle cx="133" cy="45" r="3" fill="#fff"/></svg>';
const coords=[[[875,115],[686,155],[500,105],[314,155],[125,115],[125,334],[314,300],[500,345],[686,300],[875,334]],[[277,100],[93,127],[93,288],[277,260],[277,420],[93,448],[93,610],[277,582],[277,742],[93,770]]];
function track(m,finish){
 const points=coords[m],lines=points.slice(1).map(([x,y],i)=>{
 const [a,b]=points[i],d='M'+a+' '+b+(a===x?' Q'+(a+(a<150?-80:80))+' '+(b+y)/2+' ':' C'+(a+x)/2+' '+b+' '+(a+x)/2+' '+y+' ')+x+' '+y;
 return '<path d="'+d+'" stroke="#2d9abb" stroke-width="13" opacity=".22"/><path d="'+d+'" stroke="'+(i<finish?'#ffcd48':'#fffffe')+'" stroke-dasharray="3 12" stroke-width="7"/>';
 }).join('');
 return '<svg class="ocean-path p'+m+'" preserveAspectRatio="none" viewBox="0 0 '+(m?'370 870':'1000 455')+'" fill="none" stroke-linecap="round" aria-hidden="true">'+lines+'</svg>';
}
const orbit=(i)=>{
 const colours=[['#ffb8a2','#f4676c','#c33c6a'],['#7cfff1','#18c6c7','#4161ba'],['#fbe98e','#ff995e','#d95664'],['#e7c4ff','#ad7aff','#644bd2'],['#cefa80','#4bd9a8','#21869e']][i%5];
 const [light,mid,dark]=colours;
 const ring=i%2?-13:12;
 return '<svg class="atoll planet" viewBox="0 0 172 114" aria-hidden="true">'+
 '<defs><radialGradient id="orb'+i+'" cx=".29" cy=".2" r=".82"><stop stop-color="'+light+'"/><stop offset=".58" stop-color="'+mid+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient></defs>'+
 '<g transform="rotate('+ring+' 86 55)" fill="none" stroke="#fef2be" stroke-width="7"><ellipse cx="86" cy="55" rx="76" ry="17"/></g>'+
 '<circle cx="86" cy="53" r="51" fill="url(#orb'+i+')" stroke="#fffcff" stroke-width="2"/>'+
 '<g fill="'+dark+'" opacity=".65"><ellipse cx="57" cy="29" rx="8" ry="6"/><ellipse cx="118" cy="47" rx="11" ry="8"/><circle cx="109" cy="24" r="4"/><ellipse cx="66" cy="82" rx="9" ry="5"/></g>'+
 '<path d="M47 48Q41 35 63 17" stroke="white" opacity=".6" stroke-width="5" stroke-linecap="round" fill="none"/>'+
 '<g transform="rotate('+ring+' 86 55)" fill="none" stroke-linecap="round"><path d="M10 55a76 17 0 0 0 152 0" stroke="#fef2be" stroke-width="7"/><path d="M10 57a76 17 0 0 0 152 0" stroke="#ffd374" stroke-width="3"/></g>'+
 '<path d="M143 7q1 10 10 11q-9 1-10 11q-1-10-10-11q9-1 10-11" fill="#ffffbf"/></svg>';
};
D.map=(nodes,avatar,space=false)=>{
 const done=nodes.filter(n=>n.won).length;
 return '<div class="ocean"><div class="surf"></div>'+(space?D.starShip:'<img class="seagull" src="./art/flight.svg" alt="">')+'<i class="north" aria-hidden="true">✧</i>'+track(0,done)+track(1,done)+nodes.map((o,i)=>{
 let [x,y]=coords[0][i],[a,b]=coords[1][i],n=D.fa(i+1);
 return '<button class="stop '+(o.here?'here ':'')+(o.won?'cleared ':'')+(o.lock?'sleeping':'')+'" style="--x:'+x/10+'%;--y:'+y/4.55+'%;--a:'+a/3.7+'%;--b:'+b/8.7+'%;" data-act="step:'+(i+1)+'" aria-label="مرحلهٔ '+n+'، '+o.label+'" '+(o.lock?'disabled':o.here?'aria-current="step"':'')+'>'+(space?orbit(i):rock)+'<span class="stopno">'+n+'</span>'+(o.here?avatar:i===9?'<span class="flag">'+D.icon('cup',21)+'</span>':'')+'<span class="stopname">'+(o.lock?'<svg width="12" height="14" viewBox="0 0 14 16"><rect x="1" y="7" width="12" height="9" rx="2" fill="currentColor"/><path d="M4 8V5a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>':o.won?D.icon('check',15):'')+o.label+'</span></button>';
 }).join('')+'</div>';
};
})(Dana);
