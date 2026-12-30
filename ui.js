// Окна и карта вечеров: лента, звёзды, таблички и кнопки из версии 2 (стиль 13)
(function(root){const {K,W,P,E,N,G,R,T}=Draw;
const C={blue:['#68a4f4','#3a6cb0'],green:['#8ec641','#5f8f24'],white:['#ffffff','#c3d3e6'],yellow:['#ffd257','#d29a1e'],red:['#ef6a5a','#b23d33'],grey:['#c9d2dc','#98a5b4']};
const gear=(c=W)=>{let d='';for(let i=0;i<8;i++)for(const[o,r]of[[-.24,15],[-.15,22],[.15,22],[.24,15]]){const t=i*Math.PI/4+o;d+=(d?'L':'M')+(Math.cos(t)*r).toFixed(1)+' '+(Math.sin(t)*r).toFixed(1)}return P(d+'Z',c,4.5)+E(0,0,6.5,6.5,'#3a6cb0',4)};
const star=(on=true,k=1)=>G(0,0,P('M0 -40L12 -14L40 -11L19 8L25 36L0 22L-25 36L-19 8L-40 -11L-12 -14Z',on?'#ffd257':'#9fb2c8',6)+(on?P('M-4 -24L4 -8L20 -6','none',5,'#fff2c2'):''),k);
const ribbon=(s,w=640,c=['#ef6a5a','#b23d33'],z=Math.min(56,(w-90)/(s.length||1)/.66))=>[-1,1].map(g=>P(`M${g*(w/2-60)} -30H${g*(w/2+40)}L${g*(w/2+6)} 14L${g*(w/2+40)} 58H${g*(w/2-60)}Z`,c[1],5)).join('')+R(-w/2+20,-56,w-40,100,16,c[0],5)+(s?T(0,z*.27,s,z,W,{sw:z/5}):'');
const logo=(a,b)=>G(0,0,[[a,0,-20,'#ffd257'],[b,14,82,W]].map(([s,x,y,c])=>T(x,y+9,s,104,K,{sw:30})+T(x,y,s,104,c,{sw:22})).join(''),1,-4);
const confetti=()=>{const c=['#ef6a5a','#ffd257','#8ec641','#68a4f4','#9a7fc0'];return Array.from({length:32},(_,i)=>{const x=(i%8)*66-231+((i*37)%41)-20,y=Math.floor(i/8)*104-156+((i*53)%71)-35;return G(x,y,i%3?R(-9,-6,18,12,3,c[i%5],3):E(0,0,8,8,c[i%5],3),1,i*47%180)}).join('')};
// табличка гостя: имя и привычка, у сытого зелёная
const FC={f:"'Fira Sans Condensed'",w:700};
const plaque=(n,h,done,rest)=>{const w=258,H=80,f=done?'#e3f4c8':rest?'#fff2cc':W,e=done?'#b5dc82':rest?'#f3d27c':'#d5e0ee';return R(-w/2+2,5,w-4,H+2,17,'#1d1418',0,K,'opacity=".16"')+R(-w/2,0,w,H,17,e,0)+R(-w/2,0,w,H-5,17,f,0,K,`class="plq${done?' done':''}"`)+R(-w/2,0,w,H,17,'none',3)+T(0,33,n,27,K)+T(0,63,h,done?28:h.length>17?26.5:28,done?'#3f7d10':K,{f:"'Fira Sans Condensed'",w:500})};
const cup=on=>{const a=on?'#ffd257':'#d9cdb8',b=on?'#d29a1e':'#b5a78f',k=on?K:'#8d7f69';return P('M-52 -52H-84C-84 -10 -62 6 -40 8M52 -52H84C84 -10 62 6 40 8','none',22,k)+P('M-52 -52H-84C-84 -10 -62 6 -40 8M52 -52H84C84 -10 62 6 40 8','none',11,a)+P('M-14 30H14V62H-14Z',b,5,k)+P('M-46 60H46V84H-46Z',a,5,k)+P('M-56 -72H56C58 -8 38 36 0 38C-38 36 -58 -8 -56 -72Z',a,5,k)+(on?P('M-38 -56C-38 -20 -30 0 -18 14','none',7,'#fff2c2'):'')};
// вечер на карте: s = done | now | open | lock
const node=(s,col,n,stars,hard)=>{const off=s==='lock',[c,d]=off?['#e9dfcb','#c4b699']:s==='now'?C.yellow:col,k=off?'#8d7f69':K;
 return E(0,13,74,74,d,5,0,k)+E(0,0,74,74,c,5,0,k)+(hard?E(0,0,66,66,'none',7,0,off?'#d8b75a':'#ffd257'):'')+
 T(0,off?19:22,n,off?52:64,off?'#a39479':W,off?{}:{sw:11})};
const say=(s,c=W,tc='#24405e',w=s.length*21+60)=>P('M-18 24L0 56L18 24Z',c,5)+R(-w/2,-40,w,70,22,c,5)+P('M-15 22L0 46L15 22Z',c,0)+T(.5,9,s,32,tc,{ls:1});
const tag=(s,w=s.length*15+34)=>R(-w/2,-17,w,38,14,'#d29a1e',4)+R(-w/2,-21,w,38,14,'#ffd257',4)+T(0,8,s,26,'#24405e',FC);
// облачко над гостем: сколько кусков хочет, галочка у сытого; g — в какую сторону от головы
const want=(n,g=1)=>{const ok=n===0,f=ok?'#8ec641':W;return P(`M${-g*14} 34L${-g*44} 62L${g*12} 38Z`,f)+E(0,0,46,40,f)+P(`M${-g*13} 31L${-g*34} 53L${g*9} 33Z`,f,0)+(ok?N('M-17 0L-5 13L18 -13',17)+N('M-17 0L-5 13L18 -13',9,W):n===''?'':T(0,18,n,54,'#2f6fd0',{sw:7}))};
// фраза гостя во время хода
const talk=(s,w,c=W,g=0)=>{w=w||s.length*15.5+52;return P(`M${g-16} 24L${g-4} 60L${g+16} 24Z`,c)+R(-w/2,-34,w,64,28,c,4)+P(`M${g-14} 22L${g-4} 50L${g+14} 22Z`,c,0)+(s?T(0,10,s,c===W?32:42,c===W?K:W,c===W?FC:{sw:8}):'')};
// нижняя панель и кнопки из дизайна
const I={home:'M-20 0L0 -19L20 0M-13 -5V17H13V-5',redo:'M15 -11A19 19 0 1 0 19 5M19 -23V-9H5',snd:'M-19 -7H-10L2 -17V17L-10 7H-19ZM11 -8Q17 0 11 8M18 -15Q28 0 18 15',mute:'M-19 -7H-10L2 -17V17L-10 7H-19ZM11 -7L25 7M25 -7L11 7',pause:'M-10 -15V15M10 -15V15',swap:'M-20 -8H18L8 -18M20 8H-18L-8 18',cancel:'M-14 -14L14 14M14 -14L-14 14',undo:'M-19 -5H8A12 12 0 0 1 8 19H-4M-19 -5L-7 -17M-19 -5L-7 7',hint:'M-7 9C-7 1 -15 -1 -15 -9A15 15 0 0 1 15 -9C15 -1 7 1 7 9ZM-6 18H6',play:'M-10 -16L16 0L-10 16Z',check:'M-17 0L-5 13L18 -13',grid:'M-14 -14h2M0 -14h2M14 -14h2M-14 0h2M0 0h2M14 0h2M-14 14h2M0 14h2M14 14h2',lock:'M-13 -2H13V17H-13ZM-8 -2V-9A8 8 0 0 1 8 -9V-2'};
const icon=(i,k=1,c=W)=>i==='gear'?G(0,0,gear(c),k):G(0,0,N(I[i],17)+N(I[i],8,c),k);
const box=(w,h,c,r=20,sw=5,d=9)=>R(-w/2,-h/2+d,w,h,r,C[c][1],sw)+R(-w/2,-h/2,w,h,r,C[c][0],sw)+(c==='grey'?'':P(`M${-w/2+r*.8} ${-h/2+9}H${w/2-r*.8}`,'none',5,W,'opacity=".45"'));
const tool=(i,on=true)=>box(92,90,on?'blue':'grey')+icon(i,1.08,on?W:'#eef2f6');
const badge=(n,c='#ef6a5a',r=23)=>E(0,0,r,r,c,4.5)+(n===''?'':T(0,r*.46,n,r*1.3,W,{sw:6}));
const slot=(st='ready',w=176)=>R(-w/2,-80+8,w,164,28,st==='sel'?'#d29a1e':'#2c5cc0',5)+R(-w/2,-80,w,164,28,st==='empty'?'#4a86ea':st==='sel'?'#ffe9a8':'#a8ccfa',5,K,st==='empty'?'':'')+(st==='empty'?R(-w/2+14,-66,w-28,136,18,'none',4,'#a8ccfa','stroke-dasharray="12 12"'):'');
const label=(s,c='green')=>R(-70,-19,140,42,16,C[c][1],4)+R(-70,-23,140,42,16,C[c][0],4)+T(0,8,s,29,W,{...FC,sw:7});
const order=(n,next,food)=>P('M-27 -34H27V30L18 23L9 30L0 23L-9 30L-18 23L-27 30Z',next?W:'#d5dfea',4)+(food?G(0,-15,food,.29):'')+T(0,food?19:12,n,food?27:36,next?'#2f6fd0':'#6d8199',next?{sw:0}:{});
const kitchen=(q=[],warn=0,foods=[])=>{const l=q.length;return R(-137,-80+8,274,164,28,'#2c5cc0',5)+R(-137,-80,274,164,28,W,5)+P('M-137 -40V-52A28 28 0 0 1 -109 -80H109A28 28 0 0 1 137 -52V-40Z',warn?'#ef6a5a':'#68a4f4',5)+T(0,-49,root.tr(l?'Готовится':'Кухня пуста'),32,W,{...FC,sw:7})+q.map((n,i)=>G((i-(l-1)/2)*62,8,order(n,!i,foods[i]))).join('')+T(0,68,root.tr(l?'по блюду за ход':'больше блюд не будет'),27,'#3a5a80',FC)};
const tray=()=>P('M-140 1357.5L1040 1306.5V1900H-140Z','#58a0f4',0)+P('M-140 1530.3L1040 1425.7V1900H-140Z','#3a6fe0',0)+N('M-140 1357.5L1040 1306.5',18,W)+N('M-140 1345.5L1040 1294.5M-140 1369.5L1040 1318.5',4);
// шапка из дизайна
const btn=(i,c='blue')=>box(86,84,c)+icon(i);
const header=()=>P('M-140 -500H1040V152H-140Z','#7fb0dc',0)+N('M-140 152H1040',5,'#4a7fb4');
const pill=(w,c=W)=>R(-w/2,-30,w,60,30,c,c===W?0:4);
// карта во время паузы: облачко с часами и временем; чашка чая для окна «Кухня отдыхает»
const clock=s=>{const w=s.length*22+104;return P('M-18 24L0 56L18 24Z',W,5)+R(-w/2,-40,w,70,22,W,5)+P('M-15 22L0 46L15 22Z',W,0)+E(-w/2+40,-5,17,17,W,5)+N('M'+(-w/2+40)+' -14V-5L'+(-w/2+46)+' 0',4.5)+`<text id="mclock" x="24" y="9" font-size="36" fill="#24405e" text-anchor="middle" font-family="Rubik,'Arial Black',Arial,sans-serif" font-weight="900">${s}</text>`};
const tea=()=>['M-10 -62Q-20 -74 -10 -86T-10 -108','M14 -62Q4 -74 14 -86T14 -108'].map(d=>N(d,5,'#a9bfdc')).join('')+N('M34 -26C60 -34 60 6 28 2',13)+N('M34 -26C60 -34 60 6 28 2',6,W)+P('M-40 -44H38C38 -6 24 22 -2 22C-28 22 -40 -6 -40 -44Z',W,4)+E(-1,-44,39,9,'#b5652a',4)+E(-14,-14,5,5,'#ef6a5a',0)+E(4,-6,5,5,'#ef6a5a',0)+P('M-50 24H48L42 38H-44Z','#d5e0ee',4);
root.UI={clock,tea,btn,header,pill,tool,badge,slot,label,kitchen,tray,want,talk,C,gear,star,ribbon,logo,confetti,plaque,cup,node,say,tag};
})(typeof window==='object'?window:globalThis);
