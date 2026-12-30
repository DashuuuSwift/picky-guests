// Девять блюд, подробная рисовка. Вид под углом, каждую порцию можно убрать.
// Линия тёмно-коричневая, внутри цветные линии, объём переходами цвета, свет слева сверху.
(function(root){
const K='#2b1512';let n0=0,DF='';
const f1=v=>(+v).toFixed(1),st0=a=>a.map(([o,c,p])=>`<stop offset="${o}" stop-color="${c}"${p!==undefined?` stop-opacity="${p}"`:''}/>`).join('');
const lin=(x1,y1,x2,y2,...s)=>{const i='dq'+(++n0);DF+=`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}">${st0(s)}</linearGradient>`;return `url(#${i})`};
const rad=(x,y,r,...s)=>{const i='dq'+(++n0);DF+=`<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}">${st0(s)}</radialGradient>`;return `url(#${i})`};
const F=(d,f,o)=>`<path d="${d}" fill="${f}"${o?` opacity="${o}"`:''}/>`;
const N=(d,w,c=K,o)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o?` opacity="${o}"`:''}/>`;
const P=(d,f,w=3.4,c=K)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const el=(x,y,a,b)=>`M${f1(x-a)} ${f1(y)}A${a} ${b} 0 1 1 ${f1(x+a)} ${f1(y)}A${a} ${b} 0 1 1 ${f1(x-a)} ${f1(y)}Z`;
const El=(x,y,a,b,f,r=0,o)=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${a}" ry="${b}" fill="${f}"${r?` transform="rotate(${r} ${f1(x)} ${f1(y)})"`:''}${o?` opacity="${o}"`:''}/>`;
const G=(x,y,s,k=1,r=0)=>`<g transform="translate(${f1(x)} ${f1(y)})${r?` rotate(${r})`:''}${k!==1?` scale(${k})`:''}">${s}</g>`;
const clip=(d,s)=>{const i='dq'+(++n0);DF+=`<clipPath id="${i}"><path d="${d}"/></clipPath>`;return `<g clip-path="url(#${i})">${s}</g>`};
// фигура с объёмом: цвет, тень справа снизу, светлый край слева сверху, контур
const S=(d,f,sh,li,x='',w=3.4,q=6)=>clip(d,F(d,sh)+`<path d="${d}" transform="translate(${-q} ${-q*.75})" fill="${f}"/>`+x+(li?`<path d="${d}" transform="translate(2.6 2.8)" fill="none" stroke="${li}" stroke-width="2.6" opacity=".75"/>`:''))+N(d,w);
const rnd=s=>{let a=s*7919+13;return()=>{a=(a*16807)%2147483647;return a/2147483647}};
/* ---- украшения ---- */
const leaf=(x,y,r,k=1)=>G(x,y,S('M0 0C-15 -5 -15 -23 0 -32C15 -23 15 -5 0 0Z',lin(-10,-28,10,-4,[0,'#8ed36a'],[1,'#3f9a45']),'#2f7f3c','#c9f2a6',N('M0 -2V-26M0 -9L-7 -14M0 -9L7 -14M0 -16L-6 -21M0 -16L6 -21',1.5,'#2c7038',.8),2.8,3),k,r);
const swirl=(x,y,k=1,a='#fffdf8',b='#e2d2c0')=>G(x,y,S('M-16 5C-22 -5 -15 -12 -11 -12C-12 -19 -5 -21 -1 -29C4 -23 11 -19 10 -12C16 -11 22 -4 16 5Q0 12 -16 5Z',a,b,'#ffffff',N('M-14 -3C-4 4 8 2 17 -5M-10 -12C-3 -6 6 -8 10 -13M-5 -19C0 -16 4 -17 7 -19',2,b),2.8,4),k);
const berry=(x,y,k=1,r=0)=>G(x,y,S('M-15 -12C-15 -25 15 -25 15 -12C13 0 5 9 0 11C-5 9 -13 0 -15 -12Z',rad(-5,-14,24,[0,'#ff7a70'],[.45,'#ee2f3c'],[1,'#c2182c']),'#a51226','#ffb3a8',[[-7,-10],[1,-13],[8,-9],[-3,-3],[5,-2],[0,5]].map(([a,b])=>El(a,b,1.3,1.9,'#ffe08a')).join('')+El(-8,-16,3.6,2,'#fff',-30,.8),2.8,4)+P('M-13 -18L-5 -20L-3 -27L1 -21L9 -25L7 -19L14 -16L5 -14L1 -10L-3 -15Z','#5fb54b',2.4),k,r);
const cherry=(x,y,k=1)=>G(x,y,N('M1 -10C3 -20 9 -25 16 -27',2.8,'#5b7a2c')+S(el(0,0,11,10.5),rad(-4,-4,16,[0,'#ff7a72'],[.5,'#dc2233'],[1,'#a3122a']),'#8c0f24','#ffb0a8',El(-4.5,-5,3,2,'#fff',-30,.9),2.8,3),k);
/* ---- тарелка ---- */
const plate=(k=1)=>G(0,24,El(5,17,138,72,'#3a2418',0,.16)+P(el(0,9,136,73),lin(-130,0,130,20,[0,'#dfe6ee'],[1,'#a9b6c6']))+P(el(0,0,136,74),lin(-110,-50,110,60,[0,'#ffffff'],[.6,'#f7f9fc'],[1,'#dbe3ec']))+N(el(0,0,126,67),3,'#7fb0e6',.75)+N(el(0,0,120.5,63.5),1.4,'#7fb0e6',.6)+F(el(0,1,106,54),lin(-70,-40,70,50,[0,'#e1e7ef'],[.4,'#f1f4f9'],[1,'#ffffff']))+N('M-122 -14C-108 -44 -62 -62 -14 -65',3.4,'#fff'),k);
/* ---- круглые блюда ---- */
const R={
 pizza:{rx:112,ry:62,h:15,wall:['#f0b660','#d88f3a','#a75f22'],cut:[['#ffd766',.3],['#d8402c',.16],['#f0c581',.54]]},
 pie:{rx:104,ry:57,h:42,wall:['#f6c477','#e0994a','#a9642a'],cut:[['#eeb163',.13],['#c21f36',.2],['#a0142c',.42],['#e2a354',.25]]},
 cake:{rx:94,ry:50,h:64,wall:['#8f5836','#74422a','#4b2517'],cut:[['#4a2415',.1],['#8a5434',.2],['#fff3e0',.12],['#8a5434',.2],['#fff3e0',.12],['#7a4529',.26]]},
 berry:{rx:94,ry:50,h:60,wall:['#fffdf7','#fdf0e2','#e3c5ae'],cut:[['#ff8fa6',.1],['#f6cd84',.22],['#fff8ee',.1],['#f0526b',.1],['#f6cd84',.22],['#fff8ee',.1],['#f0c275',.16]]},
 melon:{rx:106,ry:58,h:42,wall:['#6cc05a','#3f9a48','#21672f'],cut:[['#ff5a62',.34],['#ff7276',.22],['#ffc3b4',.12],['#e9f6cf',.13],['#3f9a48',.19]]},
 cheese:{rx:100,ry:54,h:48,wall:['#ffb94a','#f29a2c','#c06a16'],cut:[['#ffe27a',.5],['#ffd658',.5]]}};
const SPOT=[[-.45,-.32],[-.06,-.6],[.36,-.44],[.62,-.04],[-.68,.12],[-.2,.02],[.2,.02],[-.38,.52],[.04,.5],[.48,.44]];
function round(f,left,n,o){
 const c=R[f],{rx,ry,h}=c,y0=24-h+(h<20?4:0),A0=Math.PI*.64,st=2*Math.PI/n,whole=left>=n,a1=A0+st*left,q=(a,k=1,dy=0)=>[Math.cos(a)*rx*k,y0+Math.sin(a)*ry*k+dy],s=p=>p.map(f1).join(' '),at=(x,y)=>[x*rx,y0+y*ry];
 const top=whole?el(0,y0,rx,ry):`M0 ${y0}L${s(q(A0))}A${rx} ${ry} 0 ${st*left>Math.PI?1:0} 1 ${s(q(a1))}Z`;
 let out=o.plate===false?'':plate(o.pk);if(left<=0)return out;
 out+=clip(el(0,24,130,70),(whole?El(8,y0+h+5,rx+4,ry+2,'#5a4632',0,.22):`<path d="${top}" transform="translate(9 ${h+7})" fill="#5a4632" opacity=".22"/>`));
 // передняя стенка
 const fr=[];for(let i=0;i<96;i++){const u=i/96*2*Math.PI,v=u+Math.PI/48,m=(u+v)/2;if(Math.sin(m)<=0)continue;let r=(m-A0)%(2*Math.PI);if(r<-1e-6)r+=2*Math.PI;if(whole||r<st*left-1e-6){const l=fr[fr.length-1];l&&Math.abs(l[1]-u)<1e-6?l[1]=v:fr.push([u,v])}}
 // срез: слои, крошка, свет
 const face=(a,dark)=>{const [x,y]=q(a),pt=(t,v)=>`${f1(x*t)} ${f1(y0+(y-y0)*t+h*v)}`,D=`M${pt(0,0)}L${pt(1,0)}L${pt(1,1)}L${pt(0,1)}Z`,r=rnd(Math.round(a*50)+7);let v=0,g='';
  c.cut.forEach(([col,t])=>{g+=F(`M${pt(0,v)}L${pt(1,v)}L${pt(1,v+t)}L${pt(0,v+t)}Z`,col);if(/f6cd84|8a5434|7a4529|f0c275|f0c581|e2a354|eeb163/.test(col))for(let i=0;i<9;i++){const p=pt(.06+r()*.88,v+t*(.2+r()*.6)).split(' ');g+=El(p[0],p[1],f1(1.6+r()*1.6),f1(1+r()),'#5a2a10',0,.28)}
   if(/fff3e0|fff8ee/.test(col))g+=N(`M${pt(.03,v+t*.35)}L${pt(.97,v+t*.35)}`,2,'#ffffff');v+=t});
  if(f==='pie')for(let i=0;i<5;i++){const p=pt(.14+i*.18,.42+(i%2)*.16).split(' ');g+=El(p[0],p[1],8,7,'#d6283f')+El(p[0]-2.5,p[1]-2.5,2.4,1.7,'#ff9d9a')}
  if(f==='melon')for(let i=0;i<4;i++){const p=pt(.2+i*.2,.2+(i%2)*.18).split(' ');g+=El(p[0],p[1],2.4,4,'#3a1512',12)}
  if(f==='cheese')[[.25,.32,8],[.55,.62,11],[.8,.28,7],[.38,.78,5]].forEach(([t,w,z])=>{const p=pt(t,w).split(' ');g+=El(p[0],p[1],z*.75,z*.8,'#d9971f')+El(p[0]-(-1.5),+p[1]+1.6,z*.6,z*.62,'#f0b93a')});
  return clip(D,g+F(D,dark?'#3a1208':'#fff4d6',dark?.2:.1)+N(`M${pt(0,0)}L${pt(1,0)}`,5,'#fff',.35))+N(D,3.2)};
 if(!whole){if(Math.cos(a1)>0)out+=face(a1,1);out+=face(A0,0)}
 fr.forEach(([u,v])=>{const a=q(u),b=q(v),D=`M${s(a)}A${rx} ${ry} 0 0 1 ${s(b)}V${f1(b[1]+h)}A${rx} ${ry} 0 0 0 ${f1(a[0])} ${f1(a[1]+h)}Z`,band=(t0,t1,cl,op)=>F(`M${s(q(u,1,h*t0))}A${rx} ${ry} 0 0 1 ${s(q(v,1,h*t0))}V${f1(b[1]+h*t1)}A${rx} ${ry} 0 0 0 ${f1(a[0])} ${f1(a[1]+h*t1)}Z`,cl,op),each=(step,fn)=>{for(let g=step/2;g<Math.PI;g+=step)if(g>u-.02&&g<v+.02)fn(g,Math.round(g/step))};let x='';const W=lin(rx,0,-rx,0,[0,c.wall[2]],[.45,c.wall[1]],[1,c.wall[0]]);
  if(f==='pizza')each(.2,(g,i)=>{const p=q(g,1,h*.45);x+=El(p[0],p[1],6+i%3*2,3,'#8d4a16',0,.4)});
  if(f==='pie')each(.13,g=>{const p=q(g,1,3);x+=N(`M${s(p)}l${f1(-p[0]*.07)} ${h-4}`,3,'#8f4a1c',.45)+N(`M${f1(p[0]-4)} ${f1(p[1]+3)}l${f1(-p[0]*.07)} ${h-12}`,2.6,'#ffe0a4',.55)});
  if(f==='cake'){x+=band(.36,.47,'#fff3e0')+band(.47,.5,'#d9bfa2')+band(.72,.83,'#fff3e0')+band(.83,.86,'#d9bfa2');each(.17,(g,i)=>{const p=q(g,1,h*(.58+(i%3)*.05));x+=El(p[0],p[1],3,2,'#3a1a10',0,.35)})}
  if(f==='berry')each(.23,g=>{const p=q(g,1,h*.55);x+=N(`M${f1(p[0]-9)} ${f1(p[1])}q9 6 18 0`,2.2,'#e9cdb8',.8)});
  if(f==='melon')each(.27,g=>{const p=q(g);x+=F(`M${f1(p[0]-6)} ${f1(p[1])}l5 9l-7 8l8 9l-6 8l5 ${h-34}h10l-3 -${h-32}l7 -9l-8 -9l7 -8l-5 -9Z`,'#1f6a30',.9)+N(`M${f1(p[0]+13)} ${f1(p[1]+4)}q-4 12 1 ${h-12}`,2.4,'#a5dd84',.8)});
  if(f==='cheese'){x+=band(0,.12,'#ffe08a',.7);[[2.4,.55,9],[1.9,.4,6],[1.25,.62,10],[.7,.45,6]].forEach(([g,t,z])=>{if(g>u&&g<v){const p=q(g,1,h*t);x+=El(p[0],p[1],z,z*.8,'#a85a10')+El(p[0]+1.5,p[1]+2,z*.8,z*.6,'#d77f20')}})}
  out+=clip(D,F(D,W)+x+band(.8,1,'#2b0f06',.16)+N(`M${s(q(u,1,3))}A${rx} ${ry} 0 0 1 ${s(q(v,1,3))}`,2.6,'#fff',.35))+N(D,3.2);
  // глазурь стекает по стенке
  if(f==='cake'||f==='berry'){const cl=f==='cake'?['#6b3721','#3f1c10','#b98062']:['#ff9db2','#e2607e','#ffe0e6'],m=Math.max(1,Math.round((v-u)/.27));let e=`M${s(q(u,1,-2))}`;for(let j=0;j<m;j++){const g0=u+(v-u)*j/m,g1=u+(v-u)*(j+1)/m,ln=[25,13,31,17,22,11][Math.round(g0/.27)%6];const p=q(g0+(g1-g0)*.12),w=q(g0+(g1-g0)*.62),z=q(g1);e+=`L${s([p[0],p[1]+6])}C${s([p[0],p[1]+ln+7])} ${s([w[0],w[1]+ln+7])} ${s([w[0],w[1]+7])}Q${s([(w[0]+z[0])/2,(w[1]+z[1])/2+3])} ${s([z[0],z[1]+5])}`}
   e+=`V${f1(b[1]-2)}A${rx} ${ry} 0 0 0 ${s(q(u,1,-2))}Z`;out+=S(e,cl[0],cl[1],cl[2],'',2.8,4)}
 });
 // верх
 let d='';const r=rnd(5);
 if(f==='pizza'){
  d+=F(el(0,y0,rx,ry),lin(-rx,y0-ry,rx,y0+ry,[0,'#ffd089'],[.45,'#e9a24a'],[1,'#b8681f']));for(let i=0;i<26;i++){const g=i/26*6.283,p=q(g,.945);d+=El(p[0],p[1],f1(5+r()*6),f1(2.5+r()*2),i%3?'#a8581a':'#ffe2ad',0,i%3?.42:.7)}
  d+=F(el(0,y0+1,rx*.87,ry*.85),'#a93a1c')+F(el(0,y0+1.5,rx*.85,ry*.825),'#d8432c')+F(el(0,y0+1.5,rx*.815,ry*.785),rad(-25,y0-14,120,[0,'#ffe58a'],[.55,'#ffcd4c'],[1,'#f0a62c']));
  for(let i=0;i<24;i++){const g=r()*6.28,k=Math.sqrt(r())*.72,p=q(g,k);d+=El(p[0],p[1],f1(7+r()*10),f1(3+r()*4),i%2?'#fff0b0':'#e99a2a',0,i%2?.65:.38)}
  SPOT.forEach(([x,y],i)=>{const p=at(x*1.02,y*1.02);if(i%5===3)d+=S(el(p[0],p[1],8,5.4),'#4a4650','#2a2630','#8d8894',El(p[0],p[1]+.5,3.4,2.1,'#ffcf52'),2.4,2);else if(i%5===1)d+=G(p[0],p[1]+6,leaf(0,0,60,.62)+leaf(0,0,-50,.52));else d+=S(el(p[0],p[1],15.5,10.4),rad(p[0]-4,p[1]-3,18,[0,'#f0604a'],[.6,'#d63a2a'],[1,'#a82318']),'#8f1c14','#ff9d84',[[-6,-2],[3,-4],[6,3],[-2,4],[-8,3]].map(([a,b])=>El(p[0]+a,p[1]+b,1.7,1.2,'#ffc0a0',0,.9)).join('')+El(p[0]-5,p[1]-5,4.4,1.7,'#fff',-14,.55),2.6,3)})}
 if(f==='pie'){
  d+=F(el(0,y0,rx,ry),'#e2a354')+F(el(0,y0,rx*.88,ry*.86),rad(-20,y0-14,110,[0,'#e2324a'],[.6,'#b5162f'],[1,'#7d0b20']));
  for(let i=0;i<34;i++){const g=i*2.4,k=.1+Math.sqrt(i/34)*.72,p=q(g,k);d+=El(p[0],p[1],9.5,7.4,'#8d0f26')+El(p[0]-.8,p[1]-1,8.4,6.3,'#cf2039')+El(p[0]-3,p[1]-3.4,2.8,1.6,'#ff9ba0',-20)}
  const cap=x=>x.replace(/round" stroke-linejoin/,'butt" stroke-linejoin'),strip=(x1,y1,x2,y2)=>{const a=at(x1,y1),b=at(x2,y2),L=`M${s(a)}L${s(b)}`,L2=`M${f1(a[0]-1.5)} ${f1(a[1]-3)}L${f1(b[0]-1.5)} ${f1(b[1]-3)}`;return cap(N(L,14.5,'#7a3d14'))+cap(N(L,10.8,'#e6a551'))+cap(N(L2,3.2,'#ffdf9f',.9))};
  const A=[-.66,-.33,0,.33,.66],ln=t=>Math.sqrt(1-t*t)*.9,dA=t=>[t*.8-ln(t)*.6,t*.6+ln(t)*.8,t*.8+ln(t)*.6,t*.6-ln(t)*.8],dB=t=>[t*.8-ln(t)*.6,-t*.6-ln(t)*.8,t*.8+ln(t)*.6,-t*.6+ln(t)*.8];
  A.forEach(t=>d+=strip(...dA(t)));A.forEach(t=>d+=strip(...dB(t)));
  // переплёт: через один верхняя полоска уходит под нижнюю
  A.forEach((t,i)=>A.forEach((u,j)=>{if((i+j)%2)return;const a=dA(t),b=dB(u),X=[(a[0]+a[2])/2,(a[1]+a[3])/2],Vx=a[2]-a[0],Vy=a[3]-a[1],wx=b[2]-b[0],wy=b[3]-b[1],bx=(b[0]+b[2])/2,by=(b[1]+b[3])/2,D=Vx*wy-Vy*wx;if(Math.abs(D)<1e-6)return;const m=((bx-X[0])*wy-(by-X[1])*wx)/D,z=.095/ln(t);d+=strip(X[0]+Vx*(m-z),X[1]+Vy*(m-z),X[0]+Vx*(m+z),X[1]+Vy*(m+z))}));}
 if(f==='cake'||f==='berry'){const ch=f==='cake';
  d+=F(el(0,y0,rx,ry),ch?rad(-30,y0-20,130,[0,'#8f5434'],[.5,'#643420'],[1,'#3f1c10']):rad(-30,y0-20,130,[0,'#ffc6d2'],[.5,'#ff9ab0'],[1,'#ee6f8d']))+F(`M${-rx*.78} ${y0-6}C${-rx*.6} ${y0-ry*.75} ${-rx*.1} ${y0-ry*.86} ${rx*.24} ${y0-ry*.8}C${-rx*.1} ${y0-ry*.6} ${-rx*.46} ${y0-ry*.4} ${-rx*.78} ${y0-6}Z`,ch?'#c99a7c':'#fff',ch?.5:.6);
  if(ch)for(let i=0;i<22;i++){const p=q(r()*6.28,Math.sqrt(r())*.42),z=r()*180;d+=G(p[0],p[1],P('M-7 -1Q0 -5 7 -1L6 2Q0 -1 -6 2Z',i%3?'#8a5230':'#f3e2c8',1.4,'#2f130a'),.9,f1(z*.5-45))}
  else for(let i=0;i<16;i++){const p=q(r()*6.28,Math.sqrt(r())*.5);d+=El(p[0],p[1],2.4,2,['#fff','#ffe08a','#ff5a7a'][i%3])}}
 if(f==='melon'){
  d+=F(el(0,y0,rx,ry),'#2f8a40')+F(el(0,y0,rx*.965,ry*.95),'#9ad67c')+F(el(0,y0,rx*.93,ry*.905),'#f2fadd')+F(el(0,y0,rx*.885,ry*.85),rad(-10,y0-6,100,[0,'#ff3f4e'],[.55,'#ff5a63'],[.88,'#ff8480'],[1,'#ffc4b4']));
  for(let i=0;i<20;i++){const g=r()*6.28,p=q(g,.12),e=q(g,.4+r()*.36);d+=N(`M${s(p)}L${s(e)}`,2.2,i%2?'#ff8d8c':'#e0303f',.45)}
  for(let i=0;i<22;i++){const g=i*2.399,k=.26+(i%3)*.2,p=q(g,k),ang=Math.atan2(Math.sin(g)*ry,Math.cos(g)*rx)*57.3;d+=G(p[0],p[1],F('M7 0C2 -4 -4 -3.4 -5 0C-4 3.4 2 4 7 0Z','#3a1512')+El(-2,-1.2,1.6,.8,'#b98a78'),1,f1(ang+180))}
  d+=F(`M${-rx*.7} ${y0-8}C${-rx*.5} ${y0-ry*.66} ${-rx*.1} ${y0-ry*.74} ${rx*.16} ${y0-ry*.7}C${-rx*.12} ${y0-ry*.54} ${-rx*.44} ${y0-ry*.4} ${-rx*.7} ${y0-8}Z`,'#fff',.32)}
 if(f==='cheese'){
  d+=F(el(0,y0,rx,ry),lin(-rx,y0-ry,rx,y0+ry,[0,'#fff0a6'],[.5,'#ffdc62'],[1,'#f6b936']))+N(el(0,y0,rx*.965,ry*.95),3,'#fff6c4',.8);
  SPOT.concat([[.76,.24],[-.12,-.28],[.02,.8]]).forEach(([x,y],i)=>{const p=at(x,y),z=[15,8,17,9,10,16,7,10,14,8,6,5,6][i];d+=clip(el(p[0],p[1],z,z*.62),F(el(p[0],p[1],z,z*.62),'#b8720f')+F(el(p[0]+z*.12,p[1]+z*.24,z,z*.62),'#e9a92c')+F(el(p[0]+z*.2,p[1]+z*.5,z*.9,z*.5),'#ffd45a'))+N(`M${f1(p[0]-z)} ${f1(p[1])}A${z} ${z*.62} 0 0 0 ${f1(p[0]+z)} ${f1(p[1])}`,2.2,'#fff3b0',.95)})}
 out+=clip(top,d);
 // разрезы: тёмная щель и светлая грань, по стенке тоже
 if(n>1){for(let i=whole?0:1;i<(whole?n:left);i++){const g=A0+st*i,p=q(g,.995),nx=-Math.sin(g)*2.4,ny=Math.cos(g)*1.6;out+=N(`M0 ${f1(y0)}L${s(p)}`,5.4,K)+N(`M${f1(nx)} ${f1(y0+ny)}L${f1(p[0]+nx)} ${f1(p[1]+ny)}`,2.2,'#fff4d8',.9);if(Math.sin(g)>.05&&!/cake|berry/.test(f))out+=N(`M${s(p)}v${h}`,3.6,K)}}
 out+=N(top,3.2);
 // по краю, только у оставшихся порций
 const bits=[],rim=(m,k,fn)=>{for(let i=0;i<m;i++){const z=(i+.5)/m*2*Math.PI;if(whole||z<st*left-.08){const a=A0+z;fn(Math.cos(a)*rx*k,y0+Math.sin(a)*ry*k,i,a)}}};
 if(f==='pie')rim(20,.93,(x,y)=>bits.push([y,G(x,y,S('M-15 2C-17 -9 -7 -12 0 -12C8 -12 17 -8 15 3C10 9 -10 9 -15 2Z',lin(-10,-10,10,8,[0,'#ffd48a'],[.6,'#e5a24d'],[1,'#c07a2c']),'#a8621f','#fff0c4',El(4,-4,5,2.4,'#b8651f',10,.4)+N('M-9 3Q0 6 9 2',1.8,'#9c5519',.7),2.8,4),.95)]));
 if(f==='cake')rim(12,.76,(x,y,i)=>bits.push([y,swirl(x,y+3,.92)+(i%2?'':cherry(x,y-19,.78))]));
 if(f==='berry')rim(12,.76,(x,y,i)=>bits.push([y,i%2?swirl(x,y+3,.82):berry(x,y+1,.98,i%4?8:-8)]));
 return out+bits.sort((a,b)=>a[0]-b[0]).map(b=>b[1]).join('')}
/* ---- блюда порциями: каждая порция отдельная, съеденные исчезают ---- */
const PC={
 sushi:i=>{const rice=(x0,y0,w,h,m,sd)=>{const r=rnd(sd);let g='';for(let j=0;j<m;j++)g+=G(x0+r()*w,y0+r()*h,El(0,0,4.2,2.1,j%2?'#ffffff':'#e2ddd0'),1,f1(r()*180));return g};
  if(i%2){const sal=i%4===1;return S('M-47 -18C-48 -30 48 -30 47 -18V-2C47 14 -47 14 -47 -2Z','#fbf8f0','#cfc8b8','#ffffff',rice(-44,-18,88,26,34,i+3),3.2,6)+S('M-54 -20C-58 -46 -20 -56 6 -52C38 -53 59 -38 54 -20C42 -7 32 -23 11 -23C-13 -25 -36 -5 -54 -20Z',sal?lin(-40,-50,40,-14,[0,'#ffb27e'],[.5,'#ff8a4c'],[1,'#e85f28']):lin(-40,-50,40,-14,[0,'#ff9a96'],[.5,'#f25a62'],[1,'#c4303f']),sal?'#c94c1c':'#a32234',sal?'#ffe0c4':'#ffd0cc',N('M-38 -46C-46 -36 -48 -26 -47 -18M-22 -51C-30 -40 -33 -30 -33 -20M-4 -53C-12 -42 -16 -32 -17 -24M14 -53C6 -42 2 -32 0 -24M30 -50C24 -40 19 -32 18 -24M45 -42C40 -34 36 -26 35 -20',3,sal?'#ffe2c8':'#ffc9c4',.95)+El(-14,-46,20,3.4,'#fff',-6,.55),3.4,5)+S('M-10 -53H10V7Q0 11 -10 7Z',lin(-10,0,10,0,[0,'#3f7364'],[.4,'#1f4a40'],[1,'#0f2a25']),'#0b201c','#7fb3a0',N('M-4 -48V6M3 -48V6',1.6,'#5d9482',.6),3,3)}
  const roe=i%4===2;return S('M-41 -34V-3C-41 20 41 20 41 -3V-34Z',lin(-41,0,41,0,[0,'#3f7364'],[.35,'#1d463c'],[1,'#0d2621']),'#0a1d19','#6fa593',N('M-30 -16V8M-18 -12V13M-4 -10V15M10 -11V14M24 -14V11',1.8,'#4f8674',.55),3.4,5)+clip(el(0,-34,41,22),F(el(0,-34,41,22),'#1d463c')+F(el(0,-34,37.5,19.5),lin(-30,-50,30,-18,[0,'#ffffff'],[1,'#e6e0d2']))+rice(-36,-52,72,36,46,i+9))+N(el(0,-34,41,22),3.2)+(roe?Array.from({length:16},(_,j)=>{const a=j*2.4,k=Math.sqrt(j/16)*17;return El(Math.cos(a)*k,-35+Math.sin(a)*k*.55,5.2,4.6,'#c93f14')+El(Math.cos(a)*k-.6,-36+Math.sin(a)*k*.55,4.2,3.6,'#ff8a3c')+El(Math.cos(a)*k-1.8,-37.5+Math.sin(a)*k*.55,1.4,1,'#fff')}).join(''):S('M-22 -36C-22 -48 -2 -47 3 -40C6 -32 -4 -25 -12 -27C-18 -28 -22 -31 -22 -36Z',lin(-20,-46,4,-28,[0,'#ffb27e'],[1,'#f2713a']),'#c94c1c','#ffe0c4',N('M-16 -42Q-10 -36 -12 -29M-6 -44Q-1 -38 -4 -30',2,'#ffe2c8'),2.6,3)+S(el(13,-37,9.5,6.4),'#a8de7c','#5fa84c','#e2f9c4',El(13,-36.5,4.4,2.6,'#e4f7c8'),2.6,2)+S('M-2 -26C4 -31 18 -30 21 -26C16 -21 2 -20 -2 -26Z','#ffe07a','#e2a52c','#fff6cc','',2.4,2))},
 burger:i=>{const r=rnd(i+2);let ses='';for(let j=0;j<15;j++){const g=-2.75+j*.17,y=-60-Math.sin(-g)*20*(.5+r()*.5)+((j%3)-1)*5;ses+=G(-40+j*5.7,y,F('M-4 0C-2 -3.4 3 -3 4.6 0C3 3 -2 3.4 -4 0Z','#9c5a1c')+F('M-4 -.8C-2 -4 3 -3.6 4.6 -.8C3 2 -2 2.4 -4 -.8Z','#fff6dc'),1,f1(r()*120-60))}
  return S('M-48 -10H48V0C48 15 35 18 0 18C-35 18 -48 15 -48 0Z',lin(-48,0,48,8,[0,'#ffd596'],[.5,'#eeae58'],[1,'#b8702a']),'#a05c1e','#fff0cc',N('M-44 -6H44',3,'#fff2d2',.8),3.4,5)+S('M-54 -22C-56 -31 56 -31 54 -22V-15C56 -4 -56 -4 -54 -15Z',lin(-54,-20,54,-8,[0,'#a5623a'],[.5,'#7a4022'],[1,'#4a2210']),'#3c1a0c','#d39a6c',Array.from({length:18},(_,j)=>El(-48+j*5.7,-15+(j%3-1)*4,2.6,1.7,j%2?'#3c1a0c':'#b9784a',0,.65)).join(''),3.2,4)+S('M-52 -29H52L42 -20L30 -28L15 -8C12 -5 9 -6 7 -10L-3 -28H-20L-31 -14C-33 -12 -36 -13 -37 -16L-42 -26Z',lin(0,-30,0,-6,[0,'#ffd84f'],[1,'#f5a81e']),'#e08a10','#fff3b0','',2.8,2)+S('M-46 -39H46C50 -39 50 -29 46 -29H-46C-50 -29 -50 -39 -46 -39Z',lin(0,-40,0,-28,[0,'#ff7a5e'],[1,'#d42f28']),'#a82020','#ffc0ac',[-28,-8,14,32].map(x=>El(x,-34,3.2,2,'#ffc79a')).join(''),2.8,2)+S('M-57 -38C-62 -49 -43 -49 -38 -43C-32 -52 -18 -51 -13 -43C-6 -52 8 -51 13 -43C19 -52 33 -51 38 -43C44 -50 62 -48 57 -38C50 -29 40 -39 33 -34C23 -27 14 -38 8 -33C-2 -26 -11 -38 -17 -33C-27 -27 -35 -38 -42 -33C-50 -29 -55 -32 -57 -38Z',lin(0,-50,0,-28,[0,'#a6e06c'],[1,'#4fa83c']),'#3a8a30','#dcf7ae',N('M-48 -40Q-44 -36 -38 -40M-22 -42Q-14 -36 -8 -41M6 -42Q14 -36 20 -41M34 -41Q42 -37 48 -41',1.8,'#3a8a30',.8),2.8,3)+S('M-52 -50C-55 -84 -28 -97 0 -97C28 -97 55 -84 52 -50C36 -43 -36 -43 -52 -50Z',rad(-18,-80,78,[0,'#ffdf9f'],[.42,'#f2b25a'],[.8,'#d4842f'],[1,'#a85c1c']),'#94501a','#fff0cc',ses+N('M-40 -66C-36 -79 -25 -87 -12 -89',6,'#fff',.6),3.4,5)},
 chicken:i=>`<g transform="scale(${i%2?-1:1} 1)">`+S('M28 -24L48 -45C43 -56 56 -64 62 -55C72 -56 72 -42 61 -40L40 -14Z',lin(40,-50,62,-34,[0,'#ffffff'],[1,'#e3d8c4']),'#c9bba2','#ffffff',N('M42 -30L54 -43',2,'#cdbfa6'),3.2,3)+S('M37 -15C46 -26 37 -40 24 -42C4 -62 -42 -59 -52 -29C-61 -1 -35 18 -10 14C11 12 19 -3 37 -15Z',rad(-22,-34,72,[0,'#ffc46e'],[.4,'#e8953a'],[.75,'#bd6422'],[1,'#873c12']),'#74320e','#ffe2ac',N('M-30 -44L-20 -28M-12 -50L-2 -33M6 -48L14 -34M-42 -26L-32 -10M-24 -20L-14 -4M-4 -24L5 -10',4.4,'#7a340e',.55)+Array.from({length:14},(_,j)=>{const g=j*2.4,k=Math.sqrt(j/14)*30;return El(-14+Math.cos(g)*k*1.1,-20+Math.sin(g)*k*.8,1.9,1.4,j%2?'#5d9a3c':'#ffe6b4',0,.9)}).join('')+N('M-43 -28C-39 -42 -26 -49 -10 -49',7,'#fff',.72)+El(0,-48,3.6,2.4,'#fff',10,.7),3.4,5)+'</g>'+leaf(i%2?22:-22,17,i%2?70:-70,.74)+leaf(i%2?12:-12,18,i%2?35:-35,.56)};
const SP={1:[1.42,[[0,14]]],2:[1.12,[[-56,12],[56,12]]],3:[.98,[[0,-22],[-64,28],[64,28]]],4:[.86,[[-52,-20],[52,-20],[-60,36],[60,36]]],5:[.8,[[-56,-22],[56,-22],[-80,28],[80,28],[0,42]]],6:[.76,[[0,-34],[-78,-14],[78,-14],[-72,38],[72,38],[0,46]]]},KF={sushi:1.1,burger:.86,chicken:1.14};
function pieces(f,left,n,o){const [k,at]=SP[Math.min(6,Math.max(1,n))];return(o.plate===false?'':plate(o.pk||1.06))+at.map((p,i)=>[p,i]).slice(0,left).sort((a,b)=>a[0][1]-b[0][1]).map(([[x,y],i])=>El(x+6,y+18+5*k,f1(54*k*KF[f]),f1(15*k),'#5a4632',0,.26)+G(x,y+14,PC[f](i),k*KF[f])).join('')}
function dish(f,left,n,o={}){DF='';const s=PC[f]?pieces(f,left,n,o):round(f,left,n,o);return `<defs>${DF}</defs>`+s}
// foods — порядок, в котором блюда идут по кругу, если у вечера нет своего списка
root.Dishes={foods:['pie','pizza','berry','burger','melon','sushi','cake','chicken','cheese'],dish:(f,left,n)=>G(0,-6,dish(f,left,n),.56)};
})(typeof window==='object'?window:globalThis);
