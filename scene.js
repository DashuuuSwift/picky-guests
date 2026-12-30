// Круглый стол из досок (щели, волокна, толстый край)
(function(root){const {K,N,E,clip}=Draw,w=5;
const F=(d,f,o=1)=>`<path d="${d}" fill="${f}"${o<1?` opacity="${o}"`:''}/>`,rect=(x,y,a,b,f)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${f}"/>`;
const circ=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}Z`;
const table=(x,y,r)=>{const H=98,T0=['#e2a65c','#d99a50','#e6ad66','#dda056','#e4a960','#d6974c','#e1a45a','#dba054'],top=y-4*H;let b='',seam='',hi='',grain='';
 for(let i=0;i<9;i++){const Y=top+i*H;b+=rect(x-r,Y,2*r,H,T0[i%8]);if(i){seam+=`M${x-r} ${Y}H${x+r}`;hi+=`M${x-r} ${Y+4.5}H${x+r}`}}
 // волокна: длинные плавные штрихи, у каждой доски свои
 [[0,-120,150],[0,90,90],[1,-250,130],[1,40,190],[2,-330,100],[2,150,150],[3,-300,150],[3,200,120],[4,-340,90],[4,230,110],[5,-320,130],[5,120,190],[6,-240,170],[6,130,120],[7,-190,120],[7,60,150],[8,-60,120]].forEach(([i,dx,L],n)=>{const Y=top+i*H+(n%2?32:60),X=x+dx;grain+=`M${X} ${Y}q${L*.25} -${7+n%3*2} ${L*.5} 0t${L*.5} 1`;if(n%3===0)grain+=`M${X+L*.3} ${Y+13}q${L*.2} -6 ${L*.42} 0`});
 let side='';for(let i=-4;i<=4;i++){const X=x+i*82,dy=Math.sqrt(Math.max(0,r*r-(i*82)**2));side+=`M${X} ${y+dy-6}v44`}
 const ring=(dx,dy,f,o)=>`<path d="M${x-900} ${y-900}h1800v1800h-1800Z${circ(x+dx,y+dy,r)}" fill-rule="evenodd" fill="${f}" opacity="${o}"/>`;
 const edge=clip(circ(x,y+28,r),F(circ(x,y+28,r),'#8a4f26')+F(circ(x-16,y+20,r),'#a4622f')+N(side,2.6,'#6b3a1a',.75))+E(x,y+28,r,r,'none',w);
 const face=clip(circ(x,y,r),b+F(`M${x-r} ${y-r*.35}Q${x-r*.2} ${y+r*.12} ${x+r*.42} ${y-r}H${x-r}Z`,'#ffe6b0',.26)+N(hi,2.4,'#ffdf9f',.5)+N(grain,2.6,'#b87434',.72)+N(seam,4,'#8a4f26',.88)+ring(-9,-8,'#7a4320',.3)+ring(-17,-14,'#7a4320',.18)+ring(5,5,'#fff0c8',.85))+E(x,y,r,r,'none',w);
 return F(circ(x+8,y+50,r+4),'#0f5f66',.18)+F(circ(x+4,y+40,r+2),'#0f5f66',.26)+edge+face};
root.Scene={table};
})(typeof window==='object'?window:globalThis);
