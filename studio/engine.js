const W=270,H=480,FPS=60,cv=document.createElement('canvas');cv.width=W;cv.height=H;let CC=cv.getContext('2d');Object.defineProperty(window,'c',{get:()=>CC});
const F={A:'e11fhhh'};// police 5x7, une ligne = 5 bits
const FT={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,19,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],3:[30,1,1,14,1,1,30],4:[17,17,17,31,1,1,1],5:[31,16,30,1,1,17,14],6:[14,16,30,17,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],'!':[4,4,4,4,4,0,4],'?':[14,17,1,6,4,0,4],'+':[0,4,4,31,4,4,0],' ':[0,0,0,0,0,0,0]};
const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),rnd=s=>{const x=Math.sin(s*127.1+3.7)*43758.54;return x-Math.floor(x)};
const tw=(s,k)=>s.length*6*k-k;
function T(s,cx,y,k,col,sh='#170a33'){let x=Math.round(cx-tw(s,k)/2);for(const[dx,dy,f]of[[-1,0,sh],[1,0,sh],[0,-1,sh],[0,1,sh],[0,k,sh],[1,k,sh],[-1,k,sh],[0,0,col]]){let X=x;for(const ch of s){FT[ch].forEach((r,j)=>{for(let i=0;i<5;i++)if(r>>(4-i)&1)R(X+i*k+dx,y+j*k+dy,k,k,f)});X+=6*k}}}
// rectangle a coins pixelises / ellipse pixel
function B(x,y,w,h,r,f){for(let i=0;i<r;i++){const d=Math.round(r-Math.sqrt(r*r-(r-i-.5)**2));R(x+d,y+i,w-2*d,1,f);R(x+d,y+h-1-i,w-2*d,1,f)}R(x,y+r,w,h-2*r,f)}
function E(cx,cy,a,b,f){for(let j=-Math.floor(b);j<=b;j++){const w=Math.round(a*Math.sqrt(Math.max(0,1-(j/b)**2)));if(w>0)R(cx-w,cy+j,2*w,1,f)}}
const L2=['#ff5d8f','#3de0ff'],L4=['#ff5d8f','#ffc247','#6cf08a','#3de0ff'],INK='#170a33';
const PSET=[['#1b1150','#5a2a8c','#ff7a8a'],['#0b2a52','#2a5fa8','#ffc98a'],['#06263f','#0f6a7c','#7ff0c0'],['#2a0a3c','#8c1f5c','#ff9a3d'],['#10183f','#3f4fa8','#ff9ad0'],['#0a2e2a','#1f7a55','#ffe08a'],['#3a1030','#a83a5a','#ffc27a'],['#14143c','#4a3aa0','#7fe0ff']];const PAL=[0,1,2].map(i=>PSET[(D.n*3+i*2+(D.n>8?1:0))%8]);
function bg(ri,t,bp){const p=PAL[ri],n=17;const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const lerp=(a,b,k)=>{a=h(a);b=h(b);return`rgb(${a.map((v,i)=>v+(b[i]-v)*k|0)})`};
 for(let i=0;i<n;i++){const q=i/(n-1);R(0,i*20,W,20,q<.55?lerp(p[0],p[1],q/.55):lerp(p[1],p[2],(q-.55)/.45))}
 for(let i=0;i<46;i++){const x=rnd(i)*W,y=rnd(i+50)*210,s=Math.sin(t*2+i)>.3;R(x,y,1,1,'#fff');if(s&&i%6==0){R(x-1,y,3,1,'#fff');R(x,y-1,1,3,'#fff')}}
 E(135,318,62+bp*2,62+bp*2,'#ffe08a');for(let i=0;i<6;i++)R(60,300+i*9,150,1+i,lerp(p[1],p[2],.8));
 const sc=(D.n+ri)%3;if(sc==0){for(let i=0;i<20;i++){const w=16,hh=24+rnd(i+ri*30)*62,x=i*14-4;R(x,345-hh,w,hh+20,lerp(p[0],'#170a33',.45));for(let a=0;a<3;a++)for(let b=0;b<hh/8-1;b++)if(rnd(i*31+a*7+b+Math.floor(t*.7+i)*.01)>.55)R(x+2+a*4,345-hh+4+b*8,2,3,p[2])}}else if(sc==1){for(let l=0;l<2;l++)for(let x=0;x<W;x+=2){const h=(l?26:52)+ (l?12:24)*Math.abs(((x+l*31+D.n*17)%(l?46:84))/(l?23:42)-1)+4*rnd(Math.floor(x/6)+l);R(x,345-h,2,h,l?INK:lerp(p[0],p[1],.35));if(!l&&h>66)R(x,345-h,2,h-64,'#fff4dc')}}else{R(0,318,W,30,lerp(p[0],p[1],.5));for(let i=0;i<26;i++){const x=(rnd(i)*W+t*(6+i%5)+0)%W;R(x,320+rnd(i+7)*20,6+rnd(i)*14,1,p[2])}for(const[x,s]of[[14,1],[250,-1]]){for(let y=0;y<62;y++)R(x+s*y*y*.004,345-y,4,1,INK);for(let a=0;a<6;a++)for(let q=0;q<22;q++)R(x+s*15+Math.cos(a*1.05-3.2)*q*1.1,283+Math.sin(a*1.05-3.2)*q*.45+q*q*.035,3,3,INK)}}
 R(0,340,W,140,INK);const g=p[1];for(let i=0;i<9;i++){const q=((i+(t*1.2)%1)/9)**2.2;R(0,340+q*140,W,1,g)}for(let i=-9;i<=9;i++)for(let y=0;y<140;y+=1)R(135+i*(9+y*.36),340+y,1,1,g)}
function star(x,y,f){[[0,-5,1],[-1,-4,3],[-1,-3,3],[-5,-2,11],[-4,-1,9],[-3,0,7],[-3,1,7],[-4,2,9],[-4,3,3],[2,3,3]].forEach(([a,b,w])=>R(x+a,y+b,w,1,f))}
function face(x,y,s,on){return;if(on){for(const q of[-1,1]){R(x+q*7*s-3,y,2,2,INK);R(x+q*7*s-1,y-2,2,2,INK);R(x+q*7*s+1,y,2,2,INK)}R(x-3,y+5,7,4,INK);R(x-1,y+7,3,2,'#ff5d6d')}else{R(x-7*s-1,y-3,3,6,INK);R(x+7*s-1,y-3,3,6,INK);R(x-7*s-1,y-3,1,2,'#fff');R(x+7*s-1,y-3,1,2,'#fff');R(x-3,y+5,1,1,INK);R(x-2,y+6,5,1,INK);R(x+3,y+5,1,1,INK)}R(x-13*s-2,y+3,4,2,'#ff8f8f');R(x+13*s-1,y+3,4,2,'#ff8f8f')}
function hand(cx,by,s,k,flip,col){// k = 0 ouvert, 1 plie
 const sk='#ffc49a',sd='#e8906e',w=46*s,ph=36*s,x=cx-w/2,y=by-ph;const fw=10*s,hs=[25,31,29,22].map(v=>v*s*(1-.72*k));if(flip)hs.reverse();
 const sh=[];hs.forEach((h,i)=>sh.push([x+1+i*(w-2)/4,y-h+7*s,fw,h+10*s,Math.floor(fw/2)]));sh.push([x,y,w,ph,Math.round(9*s)]);const tx=flip?x-9*s:x+w-5*s;sh.push([tx,y+6*s+k*4*s,14*s,20*s-k*4*s,Math.round(6*s)]);sh.push([cx-12*s,by-6*s,24*s,16*s,2]);
 const q=v=>v.map(Math.round);sh.forEach(v=>{v=q(v);B(v[0]-2,v[1]-2,v[2]+4,v[3]+4,v[4]+1,INK)});sh.forEach((v,i)=>{v=q(v);B(...v,i<4&&k>.5?'#ffd3b0':sk);if(i<4){R(v[0]+v[2]-2,v[1]+4,1,Math.max(0,v[3]-8),sd);R(v[0]+2,v[1]+2,Math.max(2,fw-6),2,'#ffe6d0')}});
 R(x+3,by-5*s,w-6,2,sd);B(Math.round(cx-15*s),Math.round(by+6*s),Math.round(30*s),Math.round(9*s),2,INK);B(Math.round(cx-14*s),Math.round(by+7*s),Math.round(28*s),Math.round(7*s),2,col);face(Math.round(cx),Math.round(by-18*s),s,k>.5)}
function eye(cx,cy,s,k,col,t){const a=Math.round(30*s),b=Math.round(24*s);E(cx,cy,a+2,b+2,INK);E(cx,cy,a,b,'#fff');const lx=Math.round(Math.sin(t*1.7)*3);if(k<.95){E(cx+lx,cy+1,14*s,15*s,INK);E(cx+lx,cy+1,12*s,13*s,col);E(cx+lx,cy+1,6*s,7*s,INK);R(cx+lx-6*s,cy-7*s,4*s,4*s,'#fff');R(cx+lx+4*s,cy+5*s,2,2,'#fff')}
 if(k>.6){E(cx,cy,a,b,'#ffc49a');E(cx,cy-b*.45,a*.62,b*.3,'#ffd9b8');const w=Math.round(a*.66),d=Math.round(9*s);for(let i=-w;i<=w;i++){const y=Math.round(d*(1-(i/w)**2));R(cx+i,cy+y-2,1,Math.max(2,3*s),INK)}for(const q of[-.95,-.5,0,.5,.95]){const y=d*(1-q*q);for(let j=0;j<6*s;j++)R(cx+q*w+q*j*.8,cy+y+j,2,1,INK)}R(cx-a*.8,cy+3*s,5*s,3*s,'#ff8f8f');R(cx+a*.8-5*s,cy+3*s,5*s,3*s,'#ff8f8f')}
 else{const lid=Math.round(-b+(.2+k)*b);let w=0;for(let j=-b;j<=lid;j++){w=Math.round(a*Math.sqrt(Math.max(0,1-(j/b)**2)));R(cx-w,cy+j,2*w,1,'#ffc49a')}R(cx-w,cy+lid,2*w,2,INK);for(const q of[-.7,-.35,0,.35,.7]){const e=b*Math.sqrt(1-q*q);for(let j=0;j<6*s;j++)R(cx+q*a+q*j*.8,cy-e-j-1,2,1,INK)}}}

const LT=116,LB=262,HY=251,L5=['#ff5d8f','#ffc247','#6cf08a','#3de0ff','#b58cff'];
const GX={2:[92,[35,143]],3:[64,[23,101,179]],4:[52,[21,78,135,191]],5:[40,[23,67,111,155,199]]};
const CO=n=>n==2?L2:n==4?L4:L5;
// basket vue de cote : levee entre les temps, ecrasee au sol sur la note
function shoe(cx,by,s,k,flip,col,ns){const up=Math.round((1-k)*11*s),q=(x,y,w,h,r,f)=>{x=flip?-x-w:x;B(Math.round(cx+x*s),Math.round(by-up+y*s),Math.round(w*s),Math.round(h*s),Math.max(1,Math.round(r*s)),f)};
 if(!ns){c.globalAlpha=.45;E(cx,by+2,(26+6*k)*s,3*s,'#000');c.globalAlpha=1}
 q(-22,-62,24,40,3,INK);q(-20,-60,20,38,2,'#ffc49a');q(-23,-46,26,16,3,INK);q(-21,-44,22,14,2,'#fff');q(-21,-40,22,3,1,col);
 q(-26,-36,30,32,5,INK);q(-26,-24,58,22,9,INK);q(-24,-34,26,30,4,col);q(-24,-22,54,18,8,col);q(12,-20,16,12,6,'#fff');q(-28,-9,62,11,4,INK);q(-26,-7,58,7,3,'#fff');q(-26,-3,58,2,1,'#c9c4e0');
 for(let i=0;i<3;i++)q(-4+i*5,-29+i*4,8,2,1,'#fff');q(-20,-20,14,3,1,'#fff');
 if(k>.3&&!ns)for(const d of[-1,1])for(let i=0;i<3;i++)R(cx+d*(36+i*5)*s-1,by-2-i*4*s,3,3,'#fff4dc')}
// grande main droite (dos) : pouce a gauche, chaque doigt numerote
function bigHand(cx,by,ks,n,m3){const sk='#ffc49a',sd='#e8906e',fx=[-58,-33,-9,15,38],len=[0,50,58,52,39],w=20,sh=[];const py=by-58;
 for(let i=1;i<5;i++){const h=Math.round(len[i]*(1-.62*(ks[i]||0)));sh.push([cx+fx[i],py-h+12,w,h+14,9,i])}
 const tk=ks[0]||0;sh.push([cx-36,py,95,58,16,-1]);const tx=cx-62+tk*20,ty=py-6+tk*16;sh.push([tx,ty,w,38,9,0]);sh.push([tx+4,ty+18,34,26,10,-2]);sh.push([cx-18,by-8,60,30,4,-1]);
 sh.forEach(v=>B(v[0]-2|0,v[1]-2|0,v[2]+4,v[3]+4,v[4]+1,INK));sh.forEach(v=>B(v[0]|0,v[1]|0,v[2],v[3],v[4],sk));
 for(let i=1;i<5;i++){const v=sh[i-1];R(v[0]+w-2,v[1]+9,1,Math.max(4,v[3]-14),sd);if((ks[i]||0)<.4)R(v[0]+5,v[1]+v[3]*.62,w-10,1,sd)}for(let i=1;i<4;i++)R(cx+fx[i]+w+1,py+4,2,8,INK);
 for(const v of sh)if(v[5]>=0){const i=v[5],on=m3?i>0&&i<4:i<n,k=ks[i]||0,z=m3?i-1:i;if(on){B(v[0]+3|0,v[1]+4|0,14,13,4,INK);B(v[0]+4|0,v[1]+5|0,12,11,3,k>.3?'#fff':L5[z]);const g_=FT[z+1];g_.forEach((r,j)=>{for(let q=0;q<5;q++)if(r>>(4-q)&1)R((v[0]|0)+7+q+(0),(v[1]|0)+7+j,1,1,INK)})}}
 B(cx-22,by+10,68,16,3,INK);B(cx-20,by+12,64,12,2,'#5a6bff')}

const SK='#ffc49a',SD='#e8906e';
const QB=(cx,by,s,flip)=>(x,y,w,h,r,f)=>{x=flip?-x-w:x;B(Math.round(cx+x*s),Math.round(by+y*s),Math.max(2,Math.round(w*s)),Math.max(2,Math.round(h*s)),Math.max(1,Math.round(r*s)),f)};
const OB=(q,l)=>{l.forEach(v=>q(v[0]-2,v[1]-2,v[2]+4,v[3]+4,v[4]+1,INK));l.forEach(v=>q(...v))};
const shd=(cx,by,w)=>{c.globalAlpha=.45;E(cx,by+2,w,3,'#000');c.globalAlpha=1};
function thumb(cx,by,s,k,flip,col){shd(cx,by,24*s);const q=QB(cx,by,s,flip);OB(q,[[-15,-36-28*k,15,30+10*k,7,SK],[-22,-42,44,36,9,SK],[-16,-8,30,10,3,col]]);for(let i=0;i<3;i++)q(-2,-33+i*9,20,1.5,1,SD);if(k<.4)q(-16,-38,26,11,5,'#ffd9b8')}
function arm(cx,by,s,k,flip,col){shd(cx,by,22*s);const q=QB(cx,by,s,flip);if(k>.4){OB(q,[[8,-62,16,44,7,SK],[-24,-34,46,18,8,SK],[-10,-46,24,24,11,SK],[-32,-38,20,28,6,col],[4,-78,24,22,8,SK]]);for(let i=0;i<3;i++)q(7+i*6,-76,1.5,9,1,SD);q(-5,-43,10,3,1,'#ffe6d0')}else{OB(q,[[-8,-56,16,44,7,SK],[-13,-76,26,28,8,col],[-11,-20,22,20,8,SK]]);for(let i=0;i<3;i++)q(-7+i*6,-9,1.5,8,1,SD)}}
function knee(cx,by,s,k,flip,col){shd(cx,by,22*s);const q=QB(cx,by,s,flip);if(k>.4)OB(q,[[8,-52,14,34,5,SK],[-20,-76,42,24,9,col],[-24,-82,22,18,5,col],[6,-22,18,8,3,'#fff'],[4,-16,30,12,5,'#fff']]);else OB(q,[[-7,-44,14,36,5,SK],[-13,-82,26,44,7,col],[-9,-18,18,8,3,'#fff'],[-9,-11,30,12,5,'#fff']]);if(k>.4)for(const d of[-1,0,1])R(cx+(flip?-1:1)*(26+Math.abs(d)*-2)*s,by-(72+d*9)*s,5,2,'#fff4dc')}
const oc=document.createElement('canvas');oc.width=oc.height=200;const octx=oc.getContext('2d');
function off(fn,dst){const m=c.getTransform();const keep=CC;octx.clearRect(0,0,200,200);CC=octx;fn();CC=keep;dst()}
function tapfoot(cx,by,s,k,flip,col,heel){shd(cx,by,26*s);off(()=>shoe(100,150,s,1,flip,col,1),()=>{const h=20*s*(1-k),x0=100-32*s,x1=100+36*s;for(let x=Math.floor(100-40*s);x<100+40*s;x++){let u=(x-x0)/(x1-x0);if(flip)u=1-u;const d=heel?1-u:u;c.drawImage(oc,x,0,1,200,Math.round(cx+x-100),Math.round(by-150-h*cl(d,-.1,1.1)),1,200)}});if(k>.3){const sg=(flip?-1:1)*(heel?-1:1);for(let i=0;i<3;i++)R(cx+sg*(34+i*5)*s,by-2-i*4,3,3,'#fff4dc')}}
function torso(cx,by,s,kl,kr,a,b2){shd(cx,by,34*s);const u=v=>-13*v;const q=QB(cx,by,s,false),l=u(kl),r=u(kr);OB(q,[[-9,-70+Math.max(l,r)*.2,18,20,4,SK],[-46,-44+l,17,40,7,SK],[29,-44+r,17,40,7,SK]]);for(const v of[[-47,-60+l,30,32,11],[17,-60+r,30,32,11],[-31,-58,62,58,6]])q(v[0]-2,v[1]-2,v[2]+4,v[3]+4,v[4]+1,INK);q(-47,-60+l,32,32,11,a);q(15,-60+r,32,32,11,b2);q(-31,-58,31,58,6,a);q(0,-58,31,58,6,b2);q(-10,-60,20,10,4,INK);q(-8,-62,16,10,4,SK);q(-1,-46,2,46,1,INK);[[kl,-34],[kr,34]].forEach(([k,x])=>{if(k>.4)for(let i=0;i<5;i++)R(cx+x*s-i,by-88*s+i,2*i+1,1,'#fff4dc')})}
function brow(cx,by,s,k,flip,col){const q=QB(cx,by,s,flip);OB(q,[[-29,-34,58,34,11,'#fff4dc']]);q(-25,-30,50,26,8,'#2f2266');q(-18,-27,16,4,2,'#8f7dff');q(-21,-21,8,3,1,'#8f7dff');const y=-52-15*k;OB(q,[[-24,y,30,9,4,col],[-4,y-3,28,9,4,col]]);if(k>.4)for(const d of[-1,0,1])R(cx+d*13*s,by+(y-14+Math.abs(d)*3)*s,2,5,'#fff4dc')}
function clapi(cx,by,s,k,flip,col){shd(cx,by,22*s);const d=11*(1-k);for(const f of[true,false]){const q=QB(cx,by,s,f);OB(q,[[1+d,-62,15,40,7,SK],[2+d,-44,20,34,8,SK],[4+d,-14,17,14,3,f?col:'#fff']])}if(k>.4)for(const[x,y]of[[-28,-58],[28,-58],[-33,-40],[33,-40],[0,-76]])R(cx+x*s-1,by+y*s,3,3,'#ffe066')}
function snapi(cx,by,s,k,flip,col){shd(cx,by,20*s);const q=QB(cx,by,s,flip);const h=k>.4;OB(q,[h?[8,-44,12,20,6,SK]:[1,-60,13,34,6,SK],h?[-22,-46,30,14,7,SK]:[-13,-57,13,32,6,SK],[-20,-40,42,32,9,SK],[-15,-10,32,12,3,col]]);for(let i=0;i<2;i++)q(8+i*6,-34,1.5,14,1,SD);if(h){star(cx,by-60*s,INK);star(cx,by-60*s-1,'#ffe066');for(const d of[-1,1])R(cx+d*13*s-2,by-58*s,5,2,'#fff4dc')}}
function headb(cx,by,s,K,n){const L=K[0]||0,Rr=K[n-1]||0,U=n==4?K[1]:0,Dn=n==4?K[2]:0;shd(cx,by,46*s);const q=QB(cx,by,s,false);OB(q,[[-46,-26,92,28,12,'#5a6bff']]);const sl=(Rr-L)*.42,dy=Math.round((-7*U+8*Dn)*s);off(()=>{const z=QB(100,150,s,false);OB(z,[[-10,-44,20,26,4,SK],[-35,-72,10,18,5,SK],[25,-72,10,18,5,SK],[-28,-98,56,62,24,'#3a2240']]);z(-20,-92,24,5,2,'#5a3a62');for(let i=0;i<4;i++)z(-18+i*11,-46,4,8,2,'#2a1630');OB(z,[[-30,-100-3*U,60,24+7*U,14,'#ff5d8f']]);z(-10,-82,20,6,3,INK)},()=>{for(let y=0;y<200;y++){const h=150-y-22*s;const x=h>0?Math.round(sl*h):0;c.drawImage(oc,0,y,200,1,Math.round(cx-100+x),Math.round(by-150+y+(h>0?dy:0)),200,1)}q(-46,-22,92,24,10,'#5a6bff');q(-14,-24,28,6,3,'#fff')})}
function chars(kind,K,by,X,w,t,bob){const n=kind.length,big=n==2;if(kind[0]=='finger')return bigHand(134,by+13+bob,[0,...K,0],n==3?4:5,n==3);if(kind[0]=='head')return headb(135,by+4,.84,K,n);const cols=CO(n);
 for(let l=0;l<n;l++){const kd=kind[l],cx=X[l]+w/2,k=K[l],fl=l<n/2,s=big?1.12:.72,y=by-(big?0:6);
 if(kd=='sh'){if(kind[l+1]=='sh'){torso((cx+X[l+1]+w/2)/2,y+2,big?1.05:.86,K[l],K[l+1],cols[l],cols[l+1]);l++}continue}
 if(kd=='brow'&&kind[l+1]=='brow')R(cx,y-20*s,X[l+1]-X[l],5,'#fff4dc');
 ({sock:()=>sock(cx,y+4,1.1,k,fl,cols[l]),foot:()=>shoe(cx,y,big?1.2:.8,k,l==0&&n>1&&!(kind[0]=='shs'),cols[l]),hand:()=>hand(cx,y-10,.86,k,l==0?false:true,cols[l]),thumb:()=>thumb(cx,y,s*1.05,k,!fl,cols[l]),arm:()=>arm(cx,y+2,s*.94,k,fl,cols[l]),knee:()=>knee(cx,y+2,s*.96,k,fl&&kind[0]!='shs',cols[l]),heel:()=>tapfoot(cx,y,big?1.15:.74,k,fl,cols[l],true),toe:()=>tapfoot(cx,y,big?1.15:.74,k,fl,cols[l],false),brow:()=>brow(cx,y-(big?2:8),big?1.12:.8,k,!fl,cols[l]),clap:()=>clapi(cx,y,s*1.1,k,false,cols[l]),snap:()=>snapi(cx,y,s*1.1,k,false,cols[l]),shs:()=>torso(cx,y,.55,k,k,cols[l],cols[l])})[kd]()}}

const VB={foot:'STOMP!',hand:'TAP!',finger:'TAP!',thumb:'UP!',sh:'UP!',shs:'UP!',arm:'FLEX!',knee:'UP!',heel:'HEEL!',toe:'TOE!',brow:'UP!',clap:'CLAP!',snap:'SNAP!'};
function play(ri,t){const r=D.rounds[ri],b=60/r.bpm,ph=((t-r.start)/b)%1,bp=Math.exp(-ph*5),n=r.kind.length,[w,X]=GX[n],cols=CO(n);bg(ri,t,bp);
 const lc=['#6cf08a','#ffc247','#ff5d6d'][ri];T('TAPONTIME',135,17,1,'#ffe066');T('LEVEL '+(ri+1),r.lv.length>8?56:70,30,2,'#fff');const bw=tw(r.lv,2)+14;B(238-bw,25,bw,24,4,INK);B(240-bw,27,bw-4,20,3,lc);T(r.lv,238-bw/2,30,2,INK,lc);
 T(r.title,130,57,3,'#fff4dc');T(r.sub,130,84,2,lc);
 const pr=cl((t-r.go)/(r.end-r.go));B(20,103,220,9,3,INK);for(let i=0;i<20;i++)R(23+i*10.7,105,9.6,5,i/20<pr?`hsl(${340+i*8},90%,68%)`:'#3a2a66');
 const K=X.map((_,l)=>{let k=0;for(const[a,ls]of r.notes)if(ls.includes(l)){const d=t-a;if(d>=0&&d<.19)k=Math.max(k,d<.11?1:1-(d-.11)/.08)}return k});
 X.forEach((x,l)=>{const co=cols[l],k=K[l];B(x-2,LT-2,w+4,LB-LT+24,5,INK);B(x,LT,w,LB-LT+20,4,co);B(x+2,LT+2,w-4,LB-LT+16,3,'#241650');if(k>0){c.globalAlpha=.28*k;R(x+2,LT+2,w-4,LB-LT,co);c.globalAlpha=1}for(let y=0;y<6;y++)R(x+6,LT+16+y*22,w-12,1,'#3a2a66');
  B(x+4,HY-10,w-8,20,4,INK);B(x+5,HY-9,w-10,18,4,co);B(x+7,HY-7,w-14,14,3,k>.3?'#fff':'#241650');if(r.kind[l]=='finger'&&k<=.3)T(String(l+1),x+w/2,HY-3,1,co);
  const lab=k>.3?(VB[r.kind[l]]||r.lab[l]+'!'):r.lab[l];T(lab,x+w/2,HY+(n==2?14:16),n==2?2:1,k>.3?'#fff':co)});
 const tr=b*3;for(const[a,ls]of r.notes){const q=1-(a-t)/tr;if(q<0||t>a)continue;const y=Math.round(LT+8+q*(HY-LT-8));if(ls.length>1){const xs=ls.map(l=>X[l]+w/2);R(xs[0],y-2,xs.at(-1)-xs[0],4,INK);R(xs[0],y-1,xs.at(-1)-xs[0],2,'#ffe08a')}for(const l of ls){const x=X[l],m=n==5?4:7;B(x+m,y-7,w-2*m,14,5,INK);B(x+m+1,y-6,w-2*m-2,12,5,cols[l]);R(x+m+6,y-5,w-2*m-12,1,'#fff');star(x+w/2,y,INK);star(x+w/2,y-1,'#fff2a8')}}
 let done=0;for(const[a,ls]of r.notes){const d=t-a;if(d>=0)done++;if(d>=0&&d<.45)for(const l of ls)for(let i=0;i<12;i++){const an=i/12*6.28+rnd(i+a),v=(20+rnd(i+a*3)*30)*(1-Math.exp(-d*6));R(X[l]+w/2+Math.cos(an)*v,HY+Math.sin(an)*v*.8+d*d*60,d<.25?3:2,d<.25?3:2,i%2?cols[l]:'#fff2a8')}}
 const bob=Math.round(bp*2);chars(r.kind,K,378,X,w,t,bob);
 if(done>0&&t>=r.go)T('COMBO '+done,r.kind[0]=='finger'?120:110,r.kind[0]=='finger'?424:405,2,'#ffe08a');
 if(t<r.go){const q=Math.floor((t-r.start)/b+1e-6),s=['3','2','1','GO!'][q],z=ph<.12?12:10;c.globalAlpha=.55;R(0,LT-2,W,LB-LT+26,INK);c.globalAlpha=1;T(s,135,185-z*3.5,z,q==3?'#6cf08a':'#fff')}
 const tr2=t-r.start;if(tr2<.22){const w=Math.round((1-tr2/.22)*W);for(let i=0;i<24;i++)R(i%2?W-w:0,i*20,w,20,INK)}}

const fit=(s,m)=>{let k=m;while(k>1&&tw(s,k)>250)k--;return k};
function demo(t,by){const r=D.rounds[0],n=r.kind.length,[w,X]=GX[n],i=Math.floor(t/.3)%n,ph=(t/.3)%1;chars(r.kind,X.map((_,l)=>l==i&&ph<.7?1:0),by,X,w,t,0)}
function intro(t){bg(0,t,Math.exp(-((t/.6)%1)*5));T('TAPONTIME',135,44,2,'#ffe066');T(D.hook[0],135,76,fit(D.hook[0],4),'#fff');T(D.hook[1],135,116,fit(D.hook[1],4),'#ffe08a');T('3 LEVELS',135,164,3,'#6cf08a');T('HOW FAR CAN YOU GO?',135,196,2,'#fff');demo(t,350)}
function outro(t){const u=t-D.out;bg(2,t,Math.exp(-((u/.6)%1)*5));for(let i=0;i<60;i++)R((rnd(i)*W+Math.sin(u*3+i)*8),(rnd(i+9)*H+u*(60+rnd(i+4)*90))%H,3,4,[...L4,'#fff'][i%5]);T('YOU DID IT!',135,60,4,'#ffe08a');T('HOW MANY LEVELS',135,110,2,'#fff');T('DID YOU PASS?',135,130,2,'#fff');if(u>.7)T('COMMENT 1 2 OR 3',135,166,2,'#6cf08a');demo(u,320);T('FOLLOW TAPONTIME',125,366,2,'#ffe066');T('NEW GAME SOON!',125,388,2,'#ff9ab8')}
function frame(n){const t=n/FPS+1e-4;c.globalAlpha=1;if(t<D.rounds[0].start)intro(t);else if(t>=D.out)outro(t);else play(D.rounds.findIndex(r=>t<r.end),t);return cv.toDataURL('image/png').slice(22)}
Object.assign(FT,{"'":[4,4,8,0,0,0,0],'.':[0,0,0,0,0,12,12],',':[0,0,0,0,12,4,8],'/':[1,1,2,4,8,16,16]});
const G4=GX;const LCO=['#6cf08a','#ffc247','#ff4d5e'];
const back=(x)=>{x=cl(x);const s=1.9;return 1+(s+1)*(x-1)**3+s*(x-1)**2};
// texte qui claque : surgit plus grand puis se cale
function punch(s,x,y,k,col,age){if(age<0)return;const kk=age<.05?k+2:age<.09?k+1:k;const w=tw(s,kk);T(s,x,y-(kk-k)*3.5,w>262?k:kk,age<.05?'#fff':col)}
// glitch : bandes decalees (discret)
function glitch(p,seed){for(let i=0;i<9;i++){const y=Math.floor(rnd(seed+i)*H),h=6+Math.floor(rnd(seed+i+20)*34),d=Math.round((rnd(seed+i+40)-.5)*44*p);c.drawImage(cv,0,y,W,h,d,y,W,h);if(i%3==0){c.globalAlpha=.28*p;R(0,y,W,2,i%2?'#ff2f6d':'#2fe6ff');c.globalAlpha=1}}}
function seg(ri,t){for(let i=0;i<3;i++){const x=18+i*75,r=D.rounds[i];B(x,51,72,9,3,INK);R(x+2,53,68,5,'#3a2a66');const p=cl((t-r.start)/(r.end-r.start));if(p>0){R(x+2,53,68*p,5,LCO[i]);R(x+2,53,68*p,1,'#fff')}if(i==ri&&p>0&&p<1)R(x+1+68*p,51,2,9,'#fff')}}
function lvl(ri,t,cd){const r=D.rounds[ri],b=r.b,n=r.kind.length,[w,X]=G4[n],cols=CO(n),ph=(((t-r.start)/b)%1+1)%1,bp=Math.exp(-ph*5),u=t-r.start,hard=ri==2,int=cl(u/11);
 let sh=0;if(hard)for(const[a,ls]of r.notes){const d=t-a;if(d>=0&&d<.12&&ls.length>1)sh=Math.round((1-d/.12)*3)*(Math.floor(t*60)%2?1:-1)}
 c.save();bg(ri,t*(1+ri*.6),bp);if(hard){for(let i=0;i<14;i++){const y=(rnd(i)*H+t*(420+260*rnd(i+3)))%H,x=i%2?rnd(i+9)*15:W-rnd(i+9)*15;c.globalAlpha=.25+.45*int;R(x,y,1,26+30*int,i%3?'#ff7a4a':'#ffe08a');c.globalAlpha=1}}
 c.translate(sh,0);
 // en-tete
 const op=ri==0&&t<HK;if(op){T(D.hook[0],135,20,fit(D.hook[0],5),'#fff');T(D.hook[1],135,63,fit(D.hook[1],5),'#ff4d5e')}else{T('LEVEL '+(ri+1)+'/3',74,29,2,'#fff');const bw=tw(r.lv,2)+14,kx=240-bw;B(kx-2,24,bw+4,24,4,INK);B(kx,26,bw,20,3,LCO[ri]);T(r.lv,kx+bw/2,29,2,INK,LCO[ri]);seg(ri,t)}
 let a1=r.title,a2=ri==0&&t<HK+1.5?'REACH LEVEL 3?':r.sub,age=ri==0?u-HK:u,k1=3,col='#fff4dc';if(ri==1&&u>1.8&&u<4){a1='STILL COMFY?';a2='KEEP GOING!';age=u-1.8;col='#ffc247'}
 if(op);else if(hard&&u<3.1){T('LAST LEVEL!',130,67,2,'#fff');punch(D.sc=='bed'?'DO NOT GET UP':'STAY SEATED!',130,85,3,'#ff4d5e',u-.12)}else{punch(a1,130,67,k1,col,hard?u-3.1:age);T(a2,130,92,2,LCO[ri])}
 const K=X.map((_,l)=>{let k=0;for(const[a,ls]of r.notes)if(ls.includes(l)){const d=t-a;if(d>=0&&d<.17)k=Math.max(k,d<.1?1:1-(d-.1)/.07)}return k});
 X.forEach((x,l)=>{const co=cols[l],k=K[l];if(k>0){c.globalAlpha=.35*k;B(x-5,LT-4,w+10,LB-LT+28,7,co);c.globalAlpha=1}B(x-2,LT-1,w+4,LB-LT+23,5,INK);B(x,LT+1,w,LB-LT+19,4,co);B(x+2,LT+3,w-4,LB-LT+15,3,'#1c1142');if(k>0){c.globalAlpha=.3*k;R(x+2,LT+3,w-4,LB-LT,co);c.globalAlpha=1}for(let y=0;y<6;y++)R(x+7,LT+16+y*22,w-14,1,'#35255f');
  B(x+4,HY-10,w-8,20,4,INK);B(x+5,HY-9,w-10,18,4,co);B(x+7,HY-7,w-14,14,3,k>.3?'#fff':'#1c1142');const lab=k>.3&&!r.labs?D.vb+'!':r.labs?r.labs[l]:n==2?(l?'RIGHT':'LEFT'):String(l+1);T(lab,x+w/2,HY+14,tw(D.vb+'!',2)>w-4&&k>.3?1:2,k>.3?'#fff':co)});
 const tr=b*(hard?2.9:3);for(const[a,ls]of r.notes){const q=1-(a-t)/tr;if(q<0||t>a)continue;const y=Math.round(LT+10+q*(HY-LT-10));if(ls.length>1){const xs=ls.map(l=>X[l]+w/2);R(xs[0],y-2,xs.at(-1)-xs[0],4,INK);R(xs[0],y-1,xs.at(-1)-xs[0],2,'#ffe08a')}
  for(const l of ls){const x=X[l];for(let i=1;i<4;i++){c.globalAlpha=.22-.05*i;R(x+11,y-6-i*5,w-22,5,cols[l])}c.globalAlpha=1;B(x+7,y-7,w-14,14,5,INK);B(x+8,y-6,w-16,12,5,cols[l]);R(x+13,y-5,w-26,1,'#fff');star(x+w/2,y,INK);star(x+w/2,y-1,'#fff2a8')}}
 let done=0;for(const[a,ls]of r.notes){const d=t-a;if(d>=0)done++;if(d>=0&&d<.4)for(const l of ls){const m=hard?16:11;for(let i=0;i<m;i++){const an=i/m*6.28+rnd(i+a),v=(24+rnd(i+a*3)*34)*(1-Math.exp(-d*7));R(X[l]+w/2+Math.cos(an)*v,HY+Math.sin(an)*v*.8+d*d*60,d<.22?3:2,d<.22?3:2,i%2?cols[l]:'#fff2a8')}}}
 chars(r.kind,K,D.sc=='bed'?376:384,X,w,t,Math.round(bp*2));front(ri);
 if(op){const s=D.only,q=tw(s,2)+16;B(135-q/2,400,q,24,5,INK);B(137-q/2,402,q-4,20,4,'#ffe066');T(s,135,406,2,INK,'#ffe066')}
 if(done&&!cd&&!op){const la=r.notes.filter(z=>z[0]<=t).at(-1)[0];T('COMBO '+done,112,r.kind[0]=='finger'?424:403,t-la<.07?3:2,'#ffe08a')}
 const z=r.notes.at(-1)[0];if(t>z+.12){const q=['CLEAR!','CLEAR!','WOW!'][ri];B(30,164,210,54,8,INK);B(32,166,206,50,7,LCO[ri]);B(35,169,200,44,5,'#1c1142');punch(q,135,174,5,LCO[ri],t-z-.12)}
 c.restore();if(u>=0&&u<.16&&ri>0){glitch(1-u/.16,Math.floor(t*30));c.globalAlpha=.22*(1-u/.16);R(0,0,W,H,'#fff');c.globalAlpha=1}
 if(r.end-t<.12&&ri<2)glitch(.7*(1-(r.end-t)/.12),Math.floor(t*30)+7)}
function neonRays(t,cx,cy,k1,k2){for(let i=0;i<16;i++){const a=i/16*6.283+t*.35;c.globalAlpha=.16;c.fillStyle=i%2?k1:k2;for(let r=30;r<340;r+=3){const w=r*.09;c.fillRect(Math.round(cx+Math.cos(a)*r-w/2),Math.round(cy+Math.sin(a)*r-w/2),Math.ceil(w),Math.ceil(w))}}c.globalAlpha=1}
function hook(t){bg(0,t,Math.exp(-((t/.6)%1)*5));neonRays(t,135,318,'#ff2f8a','#2fe6ff');
 T(D.hook[0],135,34,fit(D.hook[0],6),'#fff');T(D.hook[1],135,82,fit(D.hook[1],6),'#ff4d5e');
 punch(D.only,135,138,2,'#6cf08a',t-.5);punch('CAN YOU BEAT',135,164,3,'#fff',t-1.05);punch('LEVEL 3?',135,191,4,'#ffe066',t-1.17);
 const r=D.rounds[0],n=r.kind.length,[w,X]=GX[n],i=Math.floor(t/.3)%n,ph=(t/.3)%1;chars(r.kind,X.map((_,l)=>t>.02&&(l==i||r.kind[0]=='brow')&&ph<.6?1:0),D.sc=='bed'?376:384,X,w,t,0);front(0);
 const s=D.sc=='bed'?'PLAY LYING DOWN':'PLAY SITTING DOWN',q=tw(s,2)+16;B(135-q/2,400,q,24,5,INK);B(137-q/2,402,q-4,20,4,'#ffe066');T(s,135,406,2,INK,'#ffe066');
 if(t>1.88)glitch((t-1.88)/.12,Math.floor(t*30))}
function count(t){lvl(0,t,1);const q=Math.min(2,Math.floor((t-2)*3+1e-6)),ph=(t-2)*3-q;c.globalAlpha=.45;R(0,LT-3,W,LB-LT+28,INK);c.globalAlpha=1;const k=ph<.18?14:12;T(String(3-q),135,186-k*3.5,k,['#fff','#ffe066','#ff4d5e'][q])}
function cup(x,y){B(x-34,y-34,68,30,12,INK);B(x-31,y-31,62,24,10,'#ffb42e');B(x-23,y-25,46,14,6,INK);B(x-24,y-42,48,50,14,INK);B(x-22,y-40,44,46,13,'#ffd23f');R(x-15,y-36,5,28,'#fff3b0');R(x-24,y-42,48,6,INK);R(x-22,y-40,44,4,'#fff3b0');R(x-5,y+7,10,10,INK);R(x-3,y+6,6,11,'#ffb42e');B(x-20,y+16,40,12,3,INK);B(x-18,y+18,36,8,2,'#b06a1c');for(const[a,b,w]of[[0,-5,1],[-1,-4,3],[-1,-3,3],[-5,-2,11],[-4,-1,9],[-3,0,7],[-3,1,7],[-4,2,9],[-4,3,3],[2,3,3]])R(x+a*2,y-17+b*2,w*2,2,'#ff4d5e')}
function fin(t){const u=t-D.out;bg(2,t,Math.exp(-((u/.5)%1)*5));neonRays(t,135,300,'#ffe066','#ff2f8a');for(let i=0;i<54;i++)R((rnd(i)*W+Math.sin(u*3+i)*8),(rnd(i+9)*H+u*(80+rnd(i+4)*110))%H,3,4,[...L4,'#fff'][i%5]);
 punch('YOU DID IT?',135,34,4,'#ffe066',u);punch('HOW MANY LEVELS',135,78,2,'#fff',u-.35);punch('DID YOU PASS?',135,97,2,'#fff',u-.42);punch('1, 2 OR 3?',135,126,4,'#6cf08a',u-.8);
 const y=Math.round(mix2(420,262,back(u/.45)));cup(135,y);const k=((u/.5)%1)<.3?1:0;hand(48,312,1,k,false,L2[0]);hand(222,312,1,k,true,L2[1]);
 if(u>1.4){B(20,336,228,48,8,INK);B(22,338,224,44,7,'#ff2f6d');T('FOLLOW',135,343,2,'#fff');T('MORE LAZY GAMES',135,362,2,'#ffe066')}
 if(u<.14){c.globalAlpha=.3*(1-u/.14);R(0,0,W,H,'#fff');c.globalAlpha=1}}
const HK=2.1;// duree du titre, affiche par-dessus le jeu deja lance
const mix2=(a,b,p)=>a+(b-a)*p;
// boucle : la fin glisse vers la premiere image de l'accroche
function frameR(n){const t=n/FPS+1e-4,z=D.end-.3,rs=D.rounds;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;if(t<D.out)lvl(rs.findIndex(r=>t<r.end),t);else if(t<z)fin(t);else{const p=cl((t-z)/.28);fin(t);const o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d').drawImage(cv,0,0);lvl(0,1e-4);for(let y=0;y<H;y+=12){const q=cl(p*1.7-rnd(y)*.7),d=Math.round(q*q*W)*(y/12%2?1:-1);c.drawImage(o,0,y,W,12,d,y,W,12)}if(p>=1)lvl(0,1e-4)}
 return cv.toDataURL('image/png').slice(22)}

// chaussette vue de face, bascule vers l'exterieur sur la note
function sock(cx,by,s,k,flip,col){const d=flip?-1:1;off(()=>{const z=QB(100,150,s,flip);OB(z,[[-15,-72,30,84,13,col]]);z(-13,-70,26,17,8,'#fff');z(-11,-22,22,16,7,'#fff');for(let i=0;i<4;i++)z(-9+i*5,-68,1.5,7,1,'#c9c4e0');z(-15,-46,30,4,1,'#fff');z(-15,-38,30,4,1,'#fff')},()=>{for(let y=60;y<170;y++){const h=150-y;c.drawImage(oc,0,y,200,1,Math.round(cx-100+d*k*.42*Math.max(0,h)),Math.round(by-150+y+k*4),200,1)}});if(k>.4)for(let i=0;i<3;i++)R(cx+d*(50+i*2)*s,by-(62-i*13)*s,5,2,'#fff4dc')}
const TH=[[['#2b2360','#352c74'],['#17445a','#1f536c'],['#532245','#652b54']],[['#123c4a','#19505f'],['#4a2a5e','#5a3672'],['#5e2a22','#74372c']],[['#2c4a2a','#375c34'],['#5a3a1c','#6e4926'],['#3a1f5c','#492a70']],[['#4a2036','#5c2a45'],['#1f3566','#294380'],['#174a40','#205c50']]],WALL=TH[(D.theme||0)%4],CS=[['#5a6bff','#4655d8','#8f9bff'],['#ff9f43','#dd8230','#ffc07d'],['#e8486f','#c2345a','#ff86a3'],['#2fb58a','#24946f','#7fe0bf'],['#a45cf0','#8644cc','#cfa2ff']],CO2=[0,1,2].map(i=>CS[(i+(D.theme||0)*2)%5]);
// decor : chambre (bed) ou salon (sofa)
function bg(ri,t,bp){const w=WALL[ri],k=CO2[ri];R(0,0,W,H,w[0]);for(let x=0;x<W;x+=30)R(x,0,15,H,w[1]);
 for(const x of[4,218]){R(x-2,282,52,54,INK);R(x,284,48,50,'#fff4dc');R(x+3,287,42,44,'#101b4a');for(let i=0;i<9;i++)if(Math.sin(t*2+i+x)>-.4)R(x+5+rnd(i+x)*37,289+rnd(i+x+4)*38,1,1,'#fff');R(x+23,287,2,44,'#fff4dc');R(x+3,308,42,2,'#fff4dc')}
 c.globalAlpha=.10+.05*bp;E(135,300,120,90,'#ffe08a');c.globalAlpha=1;
 if(D.sc=='bed'){B(8,300,254,120,14,INK);B(10,302,250,116,12,'#8a5a3a');B(18,310,234,60,8,'#6f452b');B(28,318,100,64,16,INK);B(30,320,96,60,14,'#fff');B(142,318,100,64,16,INK);B(144,320,96,60,14,'#fff');R(40,372,76,2,'#c9c4e0');R(154,372,76,2,'#c9c4e0');quilt(k)}
 else{R(0,372,W,108,'#5d3a26');for(let i=0;i<7;i++)R(0,372+i*16,W,1,'#46291a');B(14,286,242,86,14,INK);B(16,288,238,82,12,k[0]);B(24,294,109,44,8,k[2]);B(137,294,109,44,8,k[2]);B(18,336,234,28,6,INK);B(20,338,230,24,5,k[1]);R(134,338,2,24,INK);for(const x of[2,238]){B(x,316,30,62,10,INK);B(x+2,318,26,58,9,k[1])}E(135,398,112,20,INK);E(135,398,110,18,'#fff4dc');E(135,398,92,13,k[2]);E(135,398,72,9,'#fff4dc')}}
function quilt(k){R(0,374,W,106,INK);R(0,376,W,104,k[0]);R(0,376,W,12,k[2]);R(0,388,W,1,INK);for(let y=392;y<480;y+=22)for(let x=0;x<W;x+=30)if((x/30+(y-392)/22)%2)R(x,y,30,22,k[1])}
function front(ri){if(D.sc=='bed'&&['sock','sh'].includes(D.rounds[0].kind[0]))quilt(CO2[ri])}

const LV=['EASY','MEDIUM','HARD'],pill=(s,cx,y,f)=>{const q=tw(s,2)+16;B(cx-q/2,y,q,24,5,INK);B(cx+2-q/2,y+2,q-4,20,4,f);T(s,cx,y+6,2,INK,f)};
function head2(i,t,L){T('LEVEL '+(i+1)+'/3',74,29,2,'#fff');const bw=tw(LV[i],2)+14;B(238-bw,24,bw+4,24,4,INK);B(240-bw,26,bw,20,3,LCO[i]);T(LV[i],240-bw/2,29,2,INK,LCO[i]);for(let k=0;k<3;k++){const x=18+k*75,l=D.lv[k],p=cl((t-l.s)/(l.e-l.s));B(x,51,72,9,3,INK);R(x+2,53,68,5,'#3a2a66');if(p>0)R(x+2,53,68*p,5,LCO[k])}}
const GR=(D.game=='count'?D.lv:[]).map((l,i)=>{const N=l.c*l.r,a=[...Array(N).keys()].sort((x,y)=>rnd(x*3.7+i*91+5+D.seed*13)-rnd(y*3.7+i*91+5+D.seed*13)),up=new Set(a.slice(0,l.n));return[...Array(N).keys()].map(j=>({u:up.has(j)?1:0,f:rnd(j+i*50)>.5,c:L5[Math.floor(rnd(j*2.3+i*17)*5)]}))});
function grid(i,t,rev){const l=D.lv[i],s=[1.15,.84,.6][i],x0=14,w=226/l.c,y0=106,h=268/l.r;B(x0-6,y0-6,238,280,8,INK);B(x0-4,y0-4,234,276,7,LCO[i]);B(x0-2,y0-2,230,272,6,'#1c1142');let k=0;GR[i].forEach((o,j)=>{const age=t-l.s-j*(i==2?.012:.02);if(age<0)return;if(o.u)k++;const cx=x0+w*(j%l.c+.5),by=y0+h*(Math.floor(j/l.c)+1)-5*s,on=rev&&o.u&&(t-l.rev)>k*.05;if(on){c.globalAlpha=.45;B(Math.round(cx-w/2+2),Math.round(by-h+7),Math.round(w-4),Math.round(h-4),5,'#6cf08a');c.globalAlpha=1}thumb(cx,by+(age<.07?5:0),s,o.u,o.f,o.c)})}
// variante « pop » : la main ne bouge pas, le pouce se leve puis se replie sur les doigts ; on compte chaque pouce leve
function thumbR(cx,by,s,k,flip,col){shd(cx,by,24*s);const q=QB(cx,by,s,flip),f=flip?-1:1;OB(q,[[-22,-42,44,36,9,SK],[-16,-8,30,10,3,col]]);for(let i=0;i<3;i++)q(1,-29+i*8,19,1.5,1,SD);
 const w=Math.round(14*s),h=Math.round(37*s);c.save();c.translate(Math.round(cx-10*f*s),Math.round(by-35*s));c.rotate((1-k)*1.5708*f);for(const[e,f2]of[[2,INK],[0,SK]]){c.fillStyle=f2;c.beginPath();c.roundRect(-w/2-e,-h+w/2-e,w+2*e,h+2*e,6*s+e);c.fill()}R(-w/2+2,-h+w/2+3,Math.max(2,Math.round(3*s)),Math.round(9*s),'#ffe6d0');c.restore()}
function up1(L,j,t){let k=0;for(const[a,h,d]of L.pop)if(h==j&&t>=a&&t<a+d+.18)k=Math.max(k,t<a+.09?(t-a)/.09:t<a+.09+d?1:1-(t-a-.09-d)/.09);return cl(k,0,1)}
function gridP(i,t,rev){const l=D.lv[i],s=[1.4,1,.74][i],w=226/l.c,h=268/l.r;B(8,100,238,280,8,INK);B(10,102,234,276,7,LCO[i]);B(12,104,230,272,6,'#1c1142');for(let j=0;j<l.c*l.r;j++){const x=j%l.c,cx=14+w*(x+.5),pad=(h-72*s)/2,by=106+h*(Math.floor(j/l.c)+1)-pad,m=l.pop.filter(p=>p[1]==j).length,k=rev?m?cl((t-l.rev)/.09,0,1):0:up1(l,j,t),fl=x>=l.c/2;
 if(rev&&m){c.globalAlpha=.45;B(Math.round(cx-w/2+3),Math.round(by-h+pad+3),Math.round(w-6),Math.round(h-6),6,'#6cf08a');c.globalAlpha=1}
 thumbR(cx,by,s,k,fl,L5[(j*2+i)%5]);if(rev&&m>1)T('X'+m,Math.round(cx+(fl?-1:1)*w*.24),Math.round(by-66*s),i?2:3,'#fff')}}
function count1(t){let i=D.lv.findIndex(l=>t<l.e),l=D.lv[i],rev=l.rev&&t>=l.rev;bg(i,t,Math.exp(-((t-l.s)%1)*5));head2(i,t);if(!rev){T(D.pop?'COUNT THE THUMBS UP':'HOW MANY THUMBS UP?',135,67,2,'#fff');const q=1-(t-l.s)/((l.rev||l.e)-l.s);B(18,84,222,11,3,INK);R(20,86,218,7,'#3a2a66');R(20,86,218*q,7,q<.3?'#ff4d5e':'#ffe066')}else punch('ANSWER: '+l.n,135,67,3,'#6cf08a',t-l.rev);(D.pop?gridP:grid)(i,t,rev);
 if(i==2)pill('LAST ONE: NO ANSWER',128,392,'#ffe066');const u=t-l.s;if(u<.14&&i)glitch(1-u/.14,Math.floor(t*30))}
function hookC(t){if(D.pop){bg(0,t,0);T('COUNT THE',135,30,4,'#fff');T('THUMBS UP!',135,66,4,'#ffe066');for(let j=0;j<4;j++){const p=((t+.62-j*.21)/.84%1+1)%1,k=p<.11?p/.11:p<.45?1:p<.56?1-(p-.45)/.11:0;thumbR(j%2?192:78,232+(j>1?122:0),1.45,k,j%2==1,L5[j])}pill('EACH ONE COUNTS!',128,392,'#ff8aa8');return}bg(0,t,0);T('HOW MANY',135,26,5,'#fff');T('THUMBS UP?',135,66,4,'#ffe066');const s=.84;for(let j=0;j<16;j++){const o=GR[1][15-j],a=Math.floor(t/.2+rnd(j)*4)%2;thumb(14+56.5*(j%4+.5),176+66*Math.floor(j/4),s,t<.02?o.u:a,o.f,o.c)}pill('COUNT FAST!',128,392,'#ff8aa8')}
function endC(t){const u=t-D.out;bg(2,t,0);neonRays(t,135,270,'#ffe066','#ff2f8a');punch('TIME IS UP!',135,40,3,'#ff4d5e',u);punch('WHAT IS',135,92,4,'#fff',u-.25);punch('YOUR NUMBER?',135,128,3,'#ffe066',u-.35);const k=((u/.5)%1)<.55?1:0;thumb(80,300,1.7,k,false,L2[0]);thumb(190,300,1.7,k,true,L2[1]);if(u>.8){B(20,328,228,48,8,INK);B(22,330,224,44,7,'#ff2f6d');T('COMMENT IT',135,335,2,'#fff');T('FOLLOW FOR MORE',135,354,2,'#ffe066')}}
function slots(L,t,y,i){const m=L.code.length,w=m>4?36:42,g=6,x0=130-(m*(w+g)-g)/2;L.code.forEach((q,j)=>{const x=Math.round(x0+j*(w+g)),wa=t>=L.watch[j]&&t<L.watch[j]+D.B*.72,tn=t>=L.turn[j]&&t<L.turn[j]+.2,rv=t>=L.rev+j*.06,sh=wa||rv;B(x-2,y-2,w+4,52,6,INK);B(x,y,w,48,5,sh?L5[q]:tn?'#fff':'#5a4a9a');B(x+3,y+3,w-6,42,4,sh?L5[q]:tn?'#5a4a9a':'#1c1142');T(sh?String(q+1):t>=L.turn0?'?':'-',x+w/2,y+(sh?10:14),sh?4:3,sh?'#fff':'#a99be0')})}
FT['-']=[0,0,0,14,0,0,0];
function code1(t){let i=D.lv.findIndex(l=>t<l.e),L=D.lv[i];bg(i,t,0);head2(i,t);const tn=t>=L.turn0,rv=t>=L.rev;if(rv)punch('CORRECT?',135,72,4,'#6cf08a',t-L.rev);else if(tn)punch('YOUR TURN!',135,72,4,'#ffe066',t-L.turn0);else punch('WATCH...',135,72,4,'#fff',t-L.s);T(rv?'CHECK YOUR CODE':tn?'TAP THE SAME CODE':'REMEMBER THE FINGERS',135,108,2,LCO[i]);
 slots(L,t,136,i);const K=[0,1,2].map(f=>{let k=0;L.code.forEach((q,j)=>{const d=t-L.watch[j];if(q==f&&d>=0&&d<.36)k=Math.max(k,d<.27?1:1-(d-.27)/.09)});return k});BH([0,...K,0]);
 if(tn&&!rv)pill('NOW YOU!',128,396,'#ffe066');const u=t-L.s;if(u<.14&&i)glitch(1-u/.14,Math.floor(t*30))}
function hookK(t){bg(0,t,0);neonRays(t,135,300,'#ff2f8a','#2fe6ff');T('REMEMBER',135,30,5,'#fff');T('THE CODE.',135,74,4,'#ff4d5e');punch('ONLY 3 FINGERS',135,120,2,'#6cf08a',t-.12);punch('LEVEL 3 IS HARD!',135,144,2,'#ffe066',t-.35);const f=Math.floor(t/.27)%3,p=(t/.27)%1;BH([0,...[0,1,2].map(q=>t>.02&&q==f&&p<.7?1:0),0])}
function endK(t){const u=t-D.out;bg(2,t,0);neonRays(t,135,270,'#ffe066','#ff2f8a');for(let i=0;i<46;i++)R((rnd(i)*W+Math.sin(u*3+i)*8),(rnd(i+9)*H+u*(80+rnd(i+4)*110))%H,3,4,[...L4,'#fff'][i%5]);punch('GOT THEM ALL?',135,36,3,'#ffe066',u);punch('HOW MANY CODES',135,74,2,'#fff',u-.3);punch('DID YOU GET?',135,93,2,'#fff',u-.36);punch('1, 2 OR 3?',135,122,4,'#6cf08a',u-.7);cup(135,Math.round(mix2(420,262,back(u/.45))));if(u>1.1){B(20,328,228,48,8,INK);B(22,330,224,44,7,'#ff2f6d');T('COMMENT IT',135,335,2,'#fff');T('FOLLOW FOR MORE',135,354,2,'#ffe066')}}
// jeu « beat » : 8 gestes dans une grille, on copie celui qui s'allume, de plus en plus vite
const SG=['FIST','HAND','UP'],SC=['#ff5c8a','#2fe6ff','#ffc247'];
function sign(q,cx,by,s,f){if(q==2)thumb(cx,by,s*.92,1,f,SC[2]);else hand(cx,by-8*s,s*.8,q?0:1,f,SC[q])}
function beat1(t){let i=D.lv.findIndex(l=>t<l.e);if(i<0)i=3;const l=D.lv[i],u=t-l.p,j=Math.floor(u/l.b+1e-6),ph=u/l.b-j,go=u>=0&&j<8;bg(i%3,t,go?Math.exp(-ph*5):0);
 if(i==0&&t<l.p+4*l.b){T('COPY THE HAND',135,18,3,'#fff');T('ON THE BEAT',135,46,4,'#ff4d5e')}
 else{T('ROUND '+(i+1)+'/4',135,18,4,'#fff');punch(['','FASTER!','NO MISTAKES!','MAX SPEED!'][i]||'KEEP GOING!',135,52,3,L5[i],t-l.s)}
 l.c.forEach((q,k)=>{const age=t-l.s-k*.02;if(i&&age<0)return;const x=9+(k%4)*63,y=84+(k>3?146:0),on=go&&k==j,dn=u>=0&&k<j,z=on?Math.round(4*Math.exp(-ph*4)):0;
  B(x-z,y-z,60+2*z,138+2*z,7,INK);B(x+2-z,y+2-z,56+2*z,134+2*z,6,on?'#fff':dn?SC[q]:'#5a4a9a');B(x+5-z,y+5-z,50+2*z,128+2*z,5,on?SC[q]:'#1c1142');
  if(on){c.globalAlpha=.35;B(x+8,y+8,44,122,5,'#170a33');c.globalAlpha=1}
  sign(q,x+30,y+102-(on?Math.round(6*Math.exp(-ph*5)):0),1.12,k%4>1);T(SG[q],x+30,y+116,tw(SG[q],2)>50?1:2,on?'#fff':SC[q])});
 if(u<0)pill('READY...',135,392,'#ffe066');else if(i==0&&t<l.p+8*l.b)pill('PLAY LYING DOWN',135,392,'#ffe066');else for(let k=0;k<4;k++){B(94+k*22,398,16,12,4,INK);B(96+k*22,400,12,8,3,k<=i?L5[k]:'#3a2a66')}
 if(i&&t-l.s<.14)glitch(1-(t-l.s)/.14,Math.floor(t*30))}
function endB(t){const u=t-D.out;bg(2,t,0);neonRays(t,135,270,'#ffe066','#ff2f8a');punch('WHICH ROUND',135,38,3,'#fff',u);punch('GOT YOU?',135,70,5,'#ff4d5e',u-.12);punch('1, 2, 3 OR 4?',135,124,3,'#6cf08a',u-.4);const f=Math.floor(u/.3)%3;[0,1,2].forEach(q=>sign(q,48+q*87,290-(f==q?8:0),1.25,q==2));if(u>.6){B(20,328,228,48,8,INK);B(22,330,224,44,7,'#ff2f6d');T('COMMENT IT',135,335,2,'#fff');T('NEW GAME TOMORROW',135,354,2,'#ffe066')}}
function frame(n){if(D.game=='rhythm')return frameR(n);if(D.game=='beat'){const t=n/FPS+1e-4,z=D.end-.3;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;if(t<D.out)beat1(t);else{endB(t);if(t>=z){const p=cl((t-z)/.27),o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d').drawImage(cv,0,0);beat1(1e-4);for(let y=0;y<H;y+=12){const q=cl(p*1.7-rnd(y)*.7),d=Math.round(q*q*W)*(y/12%2?1:-1);c.drawImage(o,0,y,W,12,d,y,W,12)}if(p>=1)beat1(1e-4)}}return cv.toDataURL('image/png').slice(22)}
 const t=n/FPS+1e-4,cn=D.game=='count',hk=cn?hookC:hookK,md=cn?count1:code1,en=cn?endC:endK;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;if(t<D.lv[0].s)hk(t);else if(t<D.out)md(t);else{en(t);const z=D.end-.3;if(t>=z){const p=cl((t-z)/.27),o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d').drawImage(cv,0,0);hk(0);for(let y=0;y<H;y+=12){const q=cl(p*1.7-rnd(y)*.7),d=Math.round(q*q*W)*(y/12%2?1:-1);c.drawImage(o,0,y,W,12,d,y,W,12)}if(p>=1)hk(0)}}
 return cv.toDataURL('image/png').slice(22)}
window.info=()=>GR.map(g=>g.filter(o=>o.u).length+'/'+g.length).join(' ');
FT[':']=[0,4,4,0,4,4,0];function BH(k){off(()=>bigHand(100,150,k,4,true),()=>{c.imageSmoothingEnabled=false;c.drawImage(oc,0,0,200,200,-4,124,280,280)})}
