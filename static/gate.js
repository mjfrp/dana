'use strict';
(function(D){
const names=['dana','pico','hazel','noora','tila','madar'];
D.avatar=(kind=0,cl='',hat=0)=>D.fox(cl,hat).replace('./art/dana.svg','./art/'+names[kind]+'.svg');
const shine='<path d="M0-15Q3-2 12 0Q2 3 0 15Q-3 3-12 0Q-3-3 0-15" fill="#ffffcd"/>';
const stars=(list)=>list.map(([x,y,s],i)=>'<g class="blink b'+(i%3)+'" transform="translate('+x+' '+y+') scale('+s+')">'+shine+'</g>').join('');
const svg=inner=>'<svg viewBox="0 0 520 310" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+inner+'</svg>';
const gradient=(id,a,b)=>'<linearGradient id="'+id+'" x1="0" x2=".25" y1="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
function palm(x,y,s){
 const fan='<path d="M0 0Q-13-61 83-36 66-31 60-20L41-24 47-16 29-8 19-14 17-5Z" fill="#1eab72" stroke="#068570" stroke-width="2"/><path d="M-1 0Q1-49 83-36 28-36-1 0" fill="#97e454"/>';
 return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-11 110Q8 62-4-1L5-3Q37 58 11 110Z" fill="#a24e35"/><path d="M-3 108Q12 49 0 4Q29 61 6 108Z" fill="#feab5e"/><path d="m3 85 12-4M7 67l9-4M8 46l7-1" stroke="#934c39" stroke-width="3"/>'+[[-36,1,.87],[3,-.89,.92],[-52,-.65,.78],[23,1,1],[49,-1,.88],[72,.75,1]].map(([r,a,b])=>'<g transform="scale('+a+' '+b+') rotate('+r+')">'+fan+'</g>').join('')+'<circle r="10" cx="-7" cy="8" fill="#914432"/><circle r="11" cx="8" cy="10" fill="#c56c3b"/></g>';
}
D.dayScene=()=>svg('<defs>'+gradient('daySky','#56cdfd','#ddfff2')+gradient('oceanBlue','#26d4de','#0086ca')+gradient('goldSand','#fff7a4','#ffc052')+'</defs>'+
 '<rect width="520" height="310" fill="url(#daySky)"/><circle cx="414" cy="74" r="52" fill="#fff5c3" opacity=".48"/><circle cx="414" cy="74" r="39" fill="#fff79e"/>'+
 '<g fill="#fff" opacity=".94" class="passing"><path d="M-15 80q12-32 48-20 1-23 26-23 31-2 32 21 32-9 39 15 33-1 31 9H-15ZM308 114q4-18 25-16 6-35 47-18 10 5 10 14 29-12 44 14l33 7Z"/></g>'+
 '<path d="M0 202V136q36-29 63 23 43-35 72 3 36-32 66 8 45-54 81 0 40-68 75-14 46-17 73 13 47-86 94-38v71Z" fill="#52cbbb"/>'+
 '<path d="M0 201V151q30-42 68 16t60 2q20 16 70 27h148q44-55 79-19 59-42 95-28v52Z" fill="#18ada5"/>'+
 '<path d="M0 193h520v117H0Z" fill="url(#oceanBlue)"/>'+
 '<g fill="none" stroke="#ecfffa" stroke-width="3" stroke-linecap="round" opacity=".88" class="ripple"><path d="M11 211h41m13 0h9m391 0h23M425 246h40m-427 5h65m250 32h47M0 288h32m404-25h72"/></g>'+
 '<ellipse cx="249" cy="257" rx="205" ry="28" fill="#a1faf0"/><ellipse cx="248" cy="248" rx="189" ry="29" fill="#e9a445"/><path fill="url(#goldSand)" d="M60 244Q65 192 219 198q170-13 218 49-28 15-159 17-156 2-218-20Z"/>'+
 '<path d="M58 226q-41-34 2-34-1-36 43-18 35-39 51 9 62-7 54 28l-88 1Z" fill="#0f9f68"/><path d="M50 222q-3-37 34-29 13-34 52 2 47-10 48 15Z" fill="#81d73b"/>'+
 palm(92,105,.93)+palm(378,138,.67)+
 '<g stroke="#137862" stroke-width="3" fill="#52cf71"><path d="M376 242q-23-73 7-36 13-53 24 11 45-10 25 21Z"/><path d="M84 234q-55-39 0-25 16-45 26 9 47-31 9 12Z"/></g>'+
 '<g fill="#ff654c"><circle cx="400" cy="229" r="9"/><circle cx="104" cy="219" r="8"/></g><g stroke="#10667d" stroke-width="3.5" stroke-linecap="round" fill="none" class="passing"><path d="M190 47q10-2 17 9 5-12 17-11m30-13q8-2 14 7 3-9 13-9"/></g>'+
 stars([[345,60,.75],[177,132,1],[472,167,.7],[350,268,.58],[146,219,.58]])+
 '<path d="M-8 317V225q33-7 34 40 66-37 42 13 55 0 63 39Zm527-5V219q-50 17-41 56-23-34-48-13l18 37q-59-31-85 13Z" fill="#067c7a"/><path d="M0 310v-44q31 3 32 29 22-35 62 15Zm521 0v-52q-48 18-51 49-13-21-46-12l-15 15Z" fill="#22ba8e"/>');
D.nightScene=()=>svg('<defs>'+gradient('magicSky','#353aab','#c773ec')+gradient('planet','#ffd274','#f37899')+gradient('lilac','#e1d4ff','#9085f4')+'</defs><rect width="520" height="310" fill="url(#magicSky)"/>'+
 Array.from({length:44},(_,i)=>'<circle cx="'+((i*73+37)%516)+'" cy="'+(5+(i*101)%190)+'" r="'+(i%3*.55+1)+'" fill="white" opacity=".72"/>').join('')+
 stars([[83,49,.7],[72,145,1],[217,39,.63],[308,71,.76],[372,147,.95],[464,68,1],[310,21,.58],[259,118,.5],[497,135,.67]])+
 '<g transform="translate(127 92) rotate(-23)"><circle r="41" fill="url(#planet)"/><path d="M-39-8q42 3 70-18M-20 35q35-2 61-20" stroke="#ffabe7" stroke-width="8" fill="none" opacity=".42"/><path d="M-45-10C-127-8-30 30 55 12Q96-6 44-9" fill="none" stroke="#ffe597" stroke-linecap="round" stroke-width="8"/></g>'+
 '<path d="M0 240v-63l69 60 41-56 37 35 48-69 82 71 59-38 36 31 79-91 74 64v110Z" fill="#7465d7"/><path d="M0 202 63 237l54-21 75 13 74-43 83 21 29 20 85-65 57 42v108H0Z" fill="#4a42ab"/>'+
 '<g fill="#ccb4ff"><path d="M0 308v-67q52-62 91-1 47-21 69 21 35-34 82-2 32-41 68-7 32-58 81-12 54-89 95-26 19-8 34 1v95Z"/></g>'+
 '<path d="M72 249L93 271 181 298H324L422 267 450 227Z" fill="#5b428e"/><path d="M93 261 181 293 119 229Zm266 26 51-62h37l-23 39Z" fill="#9960e0"/><ellipse cx="259" cy="231" rx="190" ry="42" fill="url(#lilac)"/>'+
 '<g transform="translate(363 152)" stroke="#40337a" stroke-width="4"><path d="M-36 67v-71h73v71Z" fill="#f3bd9d"/><path d="M-45 8a45 45 0 0 1 90 0Z" fill="#5bd8ef"/><path d="M-13 5q-5-51 31-42l23 32L4 7Z" fill="#354297"/><rect x="-47" y="6" width="94" height="14" rx="6" fill="#8a6be6"/><path d="M-15 67V43a15 15 0 0 1 30 0v24Z" fill="#5537a5"/><g transform="rotate(-40)"><rect x="4" y="-35" width="66" height="25" rx="7" fill="#ffe5ab"/><rect x="54" y="-40" width="20" height="33" rx="4" fill="#f68480"/></g></g>'+
 '<path d="M0 316v-42q22-25 42-11 44-53 78 1 43-5 72 42l167 8q18-68 84-37 23-45 77-18v51Z" fill="#f2dfff"/>'+
 '<path d="M0 316v-36q32-8 57 9 21-14 43 7l66 20Zm376 0q31-32 77-13 22-32 67-28v41Z" fill="#9379d9"/>'+stars([[105,229,.75],[439,244,.6],[320,254,.8]]));
const rocket='<svg class="rocket" viewBox="0 0 80 114"><g stroke="#382d7b" stroke-width="3.5" stroke-linejoin="round"><path fill="#ff6982" d="M29 56Q2 67 8 97l22-16m21 0 21 16Q78 64 51 56Z"/><path fill="#f9f5ff" d="M23 85Q6 29 40 5q34 24 17 80Z"/><path fill="#fa637a" d="M21 33Q26 15 40 5q14 11 19 28Z"/><circle cx="40" cy="55" r="12" fill="#73e8ff"/><path d="M30 85Q31 104 40 111q12-11 10-26" fill="#ffcc4f"/></g><circle cx="36" cy="51" r="4" fill="#fff"/></svg>';
D.starShip=rocket;
D.observatory=avatar=>'<div class="sky observatory" aria-hidden="true">'+D.nightScene()+rocket+avatar+'</div>';
D.world=g=>'<span class="world '+(g==='2'?'warm':'cosmic')+'" aria-hidden="true">'+(g==='2'?D.dayScene():D.nightScene()+rocket)+D.avatar(g==='2'?0:3,'wGuide')+(g==='2'?D.avatar(1,'wFriend'):'')+'</span>';
D.sky=()=>'<div class="skyspace" aria-hidden="true">'+[1,2,3,4,5].map(i=>'<div class="cloud sky'+i+'"></div>').join('')+
 '<svg class="far" viewBox="0 0 1440 240" preserveAspectRatio="none"><path fill="#42c7ce" d="M0 0Q105 6 190 139Q338 32 419 157Q638 79 721 148Q800 105 932 132Q976 34 1132 119Q1193 38 1325 88Q1377 4 1440 0V240H0Z"/><path fill="#28b4b1" d="M0 36Q80 52 147 139q117-51 223 42l689-23q37-54 148-29 115-72 233-82v194H0Z"/><path fill="#19a9cd" d="M0 119Q517 149 887 125t553-12v127H0Z"/><path fill="#198bcb" d="M0 181Q327 112 717 181t723-3v62H0Z"/><path fill="none" stroke="#bafcff" stroke-width="5" stroke-linecap="round" d="M35 157h90m45 17h120m840-24h32m54 28h55m12-21h118M470 202h52m358 4h83"/></svg>'+
 '<div class="pilot"><svg viewBox="0 0 110 155"><path d="M21 79l20 56m48-56-20 56" fill="none" stroke="#74466a" stroke-width="3"/><path d="M39 130h32l-4 21H43Z" fill="#c87544" stroke="#994e3a" stroke-width="3"/><path d="M38 104C-25 41 16 4 55 4s80 37 17 100Z" fill="#ff7258" stroke="#bc4959" stroke-width="3"/><path d="M45 104C5 43 26 5 55 5 84 5 105 43 65 104Z" fill="#fff7cf"/><path d="M53 104Q32 21 55 5q23 16 2 99Z" fill="#ffb535"/></svg>'+D.avatar(2,'little')+'</div></div>';
})(Dana);
