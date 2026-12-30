import {createPainter} from './wash.mjs'
import {painter,R,rn,seed,mix,mx,ss,css,poly,brush,curve,loop} from './wc.mjs'
const prof=[[0,0],[.006,.02],[.022,.034],[.055,.05],[.1,.064],[.15,.073],[.2,.079],[.27,.085],[.36,.087],[.46,.082],[.58,.0675],[.7,.049],[.8,.0335],[.88,.0245],[.94,.021],[1,.021]]
const wid=s=>{let i=1;while(i<prof.length-1&&prof[i][0]<s)i++;const a=prof[i-1],b=prof[i],t=(s-a[0])/(b[0]-a[0]);return i<2?b[1]*Math.sqrt(1-(1-t)**2):mix(a[1],b[1],t)}
function spine(pts){const P=curve(pts,60),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L.at(-1)
  const at=s=>{const x=Math.max(0,Math.min(1,s))*T;let i=1;while(i<L.length-1&&L[i]<x)i++;const f=(x-L[i-1])/(L[i]-L[i-1]);return[mix(P[i-1][0],P[i][0],f),mix(P[i-1][1],P[i][1],f)]}
  const fr=s=>{const a=at(s-.03),b=at(s+.03),l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l];return{p:at(s),t,n:[-t[1],t[0]]}};return{T,fr}}
function koi(o){const S=spine(o.pts),L=S.T;const pt=(s,v)=>{const f=S.fr(s),w=wid(s)*L*v;return[f.p[0]+f.n[0]*w,f.p[1]+f.n[1]*w]}
  const out=(k=1)=>{const a=[],b=[];for(let i=0;i<=90;i++){const s=i/90,q=s*s*.4+s*.6;a.push(pt(q,k));b.unshift(pt(q,-k))}return a.concat(b)}
  // a ray leaves the body and sweeps back
  const ray=(s,side,ang,len,curl,b=.8)=>{const f=S.fr(s),P=[];let x=f.p[0]+f.n[0]*side*wid(s)*L*b,y=f.p[1]+f.n[1]*side*wid(s)*L*b,a=ang;for(let i=0;i<=16;i++){P.push([x,y]);const c=Math.cos(a)*side,d=Math.sin(a),h=len*L/16;x+=(f.n[0]*c+f.t[0]*d)*h;y+=(f.n[1]*c+f.t[1]*d)*h;a+=curl/16}return P}
  const fan=(s,side,len,a0,a1,curl,n)=>Array.from({length:n},(_,i)=>{const k=i/(n-1);return ray(s+k*.03,side,mix(a0,a1,k),len*(.80+.24*Math.sin(Math.PI*(k*.86+.10))-.30*k*k)*(1+(i%2?-.012:.012)),curl)})
  const m=o.rays||6,tail=Array.from({length:m*2+1},(_,i)=>{const q=i/m-1,f=S.fr(.985),P=[];let x=f.p[0]+f.n[0]*q*wid(1)*L*.8,y=f.p[1]+f.n[1]*q*wid(1)*L*.8,a=q*.5,l=L*(o.long?.33:.29)*(.5+.5*Math.abs(q)**1.1)*(1-.1*Math.abs(q)**9);for(let k=0;k<=20;k++){P.push([x,y]);x+=(f.n[0]*Math.sin(a)+f.t[0]*Math.cos(a))*l/20;y+=(f.n[1]*Math.sin(a)+f.t[1]*Math.cos(a))*l/20;a+=(o.tail-q*.25)/20}return P})
  const big=o.long?.29:.21,small=o.long?.13:.095,fins=[fan(.2,1,big,.25+o.flap[0],1.35+o.flap[0],.55,15),fan(.2,-1,big,.25+o.flap[1],1.35+o.flap[1],.55,15),fan(.53,1,small,.75,1.5,.35,9),fan(.53,-1,small,.75,1.5,.35,9)]
  const hull=F=>F[0].concat(F.slice(1,-1).map(r=>r.at(-1)),[...F.at(-1)].reverse())
  return{...o,S,L,pt,out,fins,tailR:tail,hull}}
// Paints the parts of the pond, each on its own 1440 x 900 sheet.
// The fish lies straight, nose to the right, 560 units long. lib/pond.mjs bends it.
// Colours and patches of each fish. A patch is [distance along the body, offset, length, width].
const KOI={
  red:{seed:11,veil:'#f3dfd9',root:'#ee9a80',ray:'#d9907c',paper:'#fbf3ec',scale:'#b98f8a',ink:'#8a5a63',dorsal:'#dcaaa4',line:'#a0646a',
    patch:'#ef7a55',drop:'#e0523a',patches:[[.118,.0,.052,.66],[.315,-.12,.088,.82],[.44,.32,.075,.62],[.645,-.1,.07,.95],[.86,.1,.035,.9]],drops:[[.30,-.05,.05,.45],[.455,.36,.045,.34],[.65,.05,.042,.5]]},
  blue:{seed:5,veil:'#dde4ef',root:'#8ea9d4',ray:'#8494b8',paper:'#fbf6f0',scale:'#8f9bb8',ink:'#4a5578',dorsal:'#aebcd8',line:'#44588c',
    loose:1,patch:'#6d92cc',drop:'#3f69aa',patches:[[.1,.3,.034,.42],[.27,.2,.07,.7],[.5,-.15,.1,.85],[.76,.15,.055,.9]]},
  gold:{seed:5,veil:'#f8ebcf',root:'#f0c06e',ray:'#cfa468',paper:'#fdf7ec',scale:'#b98f5a',ink:'#8a6238',dorsal:'#ecd09a',line:'#9a6426',
    loose:1,long:1,patch:'#f3b94e',drop:'#de8f26',patches:[[.11,.1,.045,.6],[.29,-.15,.085,.8],[.5,.2,.08,.75],[.72,-.1,.055,.95]]},
}
export function fish(cv,name){
  const P=painter(cv),c=KOI[name];seed(c.seed)
  const k=koi({pts:[[1000,450],[860,450],[720,450],[580,450],[440,450]],flap:[.12,.12],tail:0,long:c.long}),{pt}=k
  // fins: a pale veil, then single rays, lifted at the ends
  P.layer(g=>{for(const f of[...k.fins,k.tailR])poly(g,k.hull(f),c.veil)},{wob:2.4,edge:.9,dens:.9,pool:.5})
  P.layer(g=>{for(const f of[...k.fins,k.tailR]){const h=k.hull(f.map(r=>r.slice(0,Math.ceil(r.length*.52))));poly(g,h,c.root)}},{soft:1,wide:7,dens:.66,pool:.5})
  P.layer(g=>{for(const f of[...k.fins,k.tailR])f.forEach((r,i)=>{const e=f==k.tailR?.95:.9;const n=Math.ceil(r.length*(e-R()*.22));brush(g,r.slice(1,n),t=>(1.15*(1-t)+.3),c.ray)})},{wob:1.2,edge:.2,dens:.5,r:.6,dry:.3})
  // body: mostly bare paper with one cool turning wash on the shaded side
  const side=(v0,v1,s0=.02,s1=.985)=>{const a=[],b=[];for(let i=0;i<=60;i++){const s=mix(s0,s1,i/60),j=Math.sin(s*9)*.05;a.push(pt(s,v0+j));b.unshift(pt(s,v1))}return a.concat(b)}
  P.layer(g=>{poly(g,k.out(1),c.paper)},{edge:1.6,dens:1,wob:1.4});P.layer(g=>{poly(g,side(.5,1.0,.225,1),'#c3cfe6')},{wob:4,wobs:30,edge:.0,soft:.8,wide:11,dens:.95})
  // markings, dropped in wet: soft here, crisp there
  const blot=(s,v,ds,dv,n=11)=>loop(Array.from({length:n},(_,i)=>{const a=i/n*6.283,r=1+rn(.34);return pt(s+Math.cos(a)*ds*r,Math.max(-.99,Math.min(.99,v+Math.sin(a)*dv*r)))}))
  const patches=c.patches.map(m=>blot(...m,c.loose?13:11))
  P.layer(g=>patches.forEach(m=>poly(g,m,c.patch)),c.loose?{wob:5,wobs:18,edge:.5,dens:.9,pool:.7,wide:10,gran:.8,bleed:.5}:{wob:3.4,wobs:14,edge:.55,dens:.98,pool:.62,wide:9,gran:.75})
  const drops=c.drops||c.patches.filter(m=>m[2]>.045).map(([s,v,a,b])=>[s-.012,v+.12,a*.5,b*.45])
  P.layer(g=>drops.forEach(m=>poly(g,blot(...m),c.drop)),c.loose?{soft:.85,wob:6,wobs:18,wide:9,dens:.6,pool:.7}:{soft:.72,wob:5,wobs:16,wide:7,dens:.95,pool:.7})
  // scales: a few rows, set with the tip of the brush, then the eye finishes them
  P.layer(g=>{g.lineCap='round';for(let i=0;i<22;i++)for(let j=-3;j<=3;j++){const s=.235+i*.0285,v=(j+(i%2)*.5)*.27;if(Math.abs(v)>.86)continue;if(s>.86||v<.12+.22*Math.sin(s*23))continue
      const h=.13,e=.017;const a=pt(s,v-h),m=pt(s+e*1.5,v),b=pt(s,v+h);g.strokeStyle=css(c.scale);g.lineWidth=(.8+R()*.4)*Math.min(1,wid(s)/.05);g.beginPath();g.moveTo(...a);g.quadraticCurveTo(2*m[0]-(a[0]+b[0])/2,2*m[1]-(a[1]+b[1])/2,...b);g.stroke()}},{wob:1,r:.55,edge:.1,dens:.6,pool:.75,dry:.2})
  // drawing marks: gill, dorsal, eyes, barbels
  P.layer(g=>{const ink=c.ink;for(const v of[-1,1]){brush(g,curve([pt(.197,v*.34),pt(.186,v*.66),pt(.150,v*.93)],8),t=>1.5*Math.sin(Math.PI*(t*.9+.08))+.2,ink,.9)
      brush(g,curve([pt(.012,v*.72),(()=>{const f=k.S.fr(.0),p=pt(.02,v*1.);return[p[0]+f.n[0]*v*L_(k,.018)-f.t[0]*L_(k,.012),p[1]+f.n[1]*v*L_(k,.018)-f.t[1]*L_(k,.012)]})(),(()=>{const f=k.S.fr(.0),p=pt(.02,v*1.);return[p[0]+f.n[0]*v*L_(k,.034)+f.t[0]*L_(k,.006),p[1]+f.n[1]*v*L_(k,.034)+f.t[1]*L_(k,.006)]})()],8),t=>1.1*(1-t)+.25,ink,.9)}
    },{wob:.8,r:.55,edge:.1,dens:.7,dry:.1})
  P.layer(g=>{const a=[],b=[];for(let i=0;i<=30;i++){const u=i/30,s=.33+.34*u;a.push(pt(s,.02));b.unshift(pt(s+.012,.02+.42*Math.sin(Math.PI*u**.55)*(1-.35*u)))}poly(g,a.concat(b),c.dorsal)},{wob:1.6,edge:.8,dens:.55,pool:.6})
  P.layer(g=>{brush(g,Array.from({length:30},(_,i)=>pt(.33+.34*i/29,.02)),t=>1.5*(1-t)+.35,c.line)},{wob:1.2,r:.55,dens:.75,edge:.1,dry:.3})
  P.layer(g=>{for(const v of[-1,1]){const p=pt(.078,v*.80);g.fillStyle=css('#1f2440');g.beginPath();g.ellipse(p[0],p[1],k.L*.0074,k.L*.0066,0,0,7);g.fill();g.fillStyle=css('#8a6a70');const n=pt(.034,v*.3);g.beginPath();g.arc(n[0],n[1],1.25,0,7);g.fill()}},{wob:.5,r:.5,edge:.2,dens:1})
  P.gouache(g=>{for(const v of[-1,1]){const p=pt(.078,v*.80);g.fillStyle='#fff';g.beginPath();g.arc(p[0]-1.2,p[1]-1.6,1.15,0,7);g.fill()}},{wob:0,r:.4})
  P.finish()
  return k.out(.985) // the body, which hides the water under it
}
const lp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
// The koi of Work and Projects: the same fish, painted large and already in its pose, so nothing is stretched.
// `pts` is the middle line of the body on the 1440 x 900 sheet, nose first. The brush keeps its size, so a
// bigger fish has finer rays, scales and edges. `flip` is -1 when its left side is in the shade. It paints the shadow on `under`, and returns the outlines.
export function posed(cv,under,name,pts,{flap=[.12,.12],tail=0,flip=1}={}){
  const c=KOI[name];seed(c.seed)
  const k=koi({pts,flap,tail,long:c.long,rays:9}),{L}=k,pt=(s,v)=>k.pt(s,v*flip),u=L/560,all=[...k.fins,k.tailR],fins=k.fins
  const S=painter(under);S.layer(g=>{poly(g,k.out(.97),'#9dbce8');for(const f of all)poly(g,k.hull(f),'#b9d0ef')},{wob:5*u,wobs:50,r:6*u,wide:16*u,soft:.7,edge:.1,pool:.6,gran:.7,dens:.6});S.finish()
  const P=painter(cv),part=(r,a,b)=>r.slice(Math.floor((r.length-1)*a),Math.ceil((r.length-1)*b)+1)
  // fins: a thin veil, color that runs out from the root, then rays that fork near the rim
  P.layer(g=>{for(const f of all)poly(g,k.hull(f),c.veil)},{wob:2.6*u,wobs:20,edge:1.5,dens:.72,pool:.75,gran:.8,wide:9*u})
  P.layer(g=>{for(const f of all)poly(g,k.hull(f.map(r=>part(r,0,.5))),c.root)},{soft:1,wide:12*u,dens:.5,pool:.8,gran:.7})
  P.layer(g=>{for(const f of all)for(let i=0;i<f.length-1;i+=2)poly(g,part(f[i],.1,.93).concat(part(f[i+1],.1,.93).reverse()),c.root)},{wob:1.6,wobs:14,edge:.4,dens:.1,pool:1,wide:7*u,soft:.4})
  P.layer(g=>{for(const f of all)f.forEach((r,i)=>{const end=.8+R()*.14,q=part(r,.03,end);brush(g,q,t=>u*(1.05*(1-t)+.26),c.ray)
    const n=f[i+1];if(!n)return
    for(const [m,a] of [[.33,.42+R()*.1],[.67,.36+R()*.14]]){const w=part(r,a,.95-R()*.1),o=part(n,a,.95).slice(0,w.length);if(o.length<w.length)w.length=o.length
      brush(g,w.map((p,j)=>lp(p,o[j],mix(m<.5?.06:.94,m,Math.min(1,j/w.length*1.6)))),t=>u*(.5*(1-t)+.2),c.ray)}})},{wob:.9,edge:.3,dens:.46,r:.6,dry:.32,pool:.9})
  // body: bare paper, a cool shadow on one side, a warm breath of color along the back
  const side=(v0,v1,s0=.02,s1=.985)=>{const a=[],b=[];for(let i=0;i<=60;i++){const s=mix(s0,s1,i/60),j=Math.sin(s*9)*.05;a.push(pt(s,v0+j));b.unshift(pt(s,v1))}return a.concat(b)}
  P.layer(g=>poly(g,k.out(1),c.paper),{edge:1.8,dens:1.05,wob:1.4,pool:.5,gran:.8})
  P.layer(g=>poly(g,side(.42,1,.2,1),'#b9c8e4'),{wob:5*u,wobs:34,edge:0,soft:.85,wide:15*u,dens:.95,pool:.6})
  P.layer(g=>poly(g,side(-1,-.72,.24,.95),'#dfe3ee'),{wob:4*u,edge:0,soft:.8,wide:9*u,dens:.8})
  P.layer(g=>{for(const v of[-1,1])poly(g,loop([pt(.1,v*.5),pt(.15,v*.45),pt(.185,v*.62),pt(.16,v*.95),pt(.11,v*.95)],8),c.root)},{soft:1,wide:9*u,dens:.3})
  // markings, dropped in wet, with the pigment pushed to the edge
  const blot=(s,v,ds,dv,n=15)=>loop(Array.from({length:n},(_,i)=>{const a=i/n*6.283,r=1+rn(.36);return pt(s+Math.cos(a)*ds*r,Math.max(-.97,Math.min(.97,v+Math.sin(a)*dv*r)))}))
  P.layer(g=>c.patches.forEach(m=>poly(g,blot(...m),c.patch)),{wob:5*u,wobs:17,edge:.75,dens:.92,pool:.8,wide:11*u,gran:.95,bleed:.4})
  const drops=c.patches.flatMap(([s,v,a,b])=>[[s-.012,v+.12,a*.55,b*.5],...(a>.06?[[s+a*.5,v-.2,a*.28,b*.3]]:[])])
  P.layer(g=>drops.forEach(m=>poly(g,blot(...m),c.drop)),{soft:.7,wob:6*u,wobs:18,wide:9*u,dens:.72,pool:.8,gran:.8})
  // a net of scales over the back. It is lost where the light falls, and darker inside the markings.
  const scales=(draw)=>{for(let i=0;i<34;i++)for(let j=-4;j<=4;j++){const s=.225+.72*(i/34)**.93,v=(j+(i%2)*.5)*.225;if(Math.abs(v)<.92)draw(s,v,.112,.0165*Math.min(1,wid(s)/.06))}}
  const arc=(s,v,h,e)=>{const a=pt(s,v-h),m=pt(s+e,v),b=pt(s,v+h),q=[2*m[0]-(a[0]+b[0])/2,2*m[1]-(a[1]+b[1])/2];return Array.from({length:9},(_,i)=>{const t=i/8;return lp(lp(a,q,t),lp(q,b,t),t)})}
  const lit=(s,v)=>.5+.5*Math.sin(s*21+v*2.4)-v*.75 // over 1: bare paper
  P.layer(g=>scales((s,v,h,e)=>{if(s>.8||R()<lit(s,v)*.8)return;const o=arc(s,v,h,e);poly(g,o.concat(arc(s,v,h,e*.45).reverse()),c.scale)}),{wob:1.2,r:.8,edge:.2,soft:.35,wide:3*u,dens:.3,pool:.8})
  P.layer(g=>scales((s,v,h,e)=>{if(R()<lit(s,v)+Math.max(0,s-.8)*4)return;const w=(.42+R()*.3)*u*Math.min(1,wid(s)/.055);brush(g,arc(s,v,h,e),t=>w*(.35+.65*Math.sin(Math.PI*t)),c.scale)}),{wob:1,r:.55,edge:.2,dens:.72,pool:.8,dry:.25})
  // drawing marks: a contour that comes and goes, gill, mouth, barbels, dorsal, eyes
  const f0=k.S.fr(0),near=(x,y)=>{const p=pt(.02,0);return[p[0]+f0.t[0]*x*L+f0.n[0]*y*flip*L,p[1]+f0.t[1]*x*L+f0.n[1]*y*flip*L]}
  P.layer(g=>{for(const [v,a,b] of[[1,.02,.19],[1,.3,.5],[1,.62,.97],[-1,.03,.12],[-1,.7,.9]])brush(g,Array.from({length:30},(_,i)=>pt(mix(a,b,i/29),v*.985)),t=>u*.42*Math.sin(Math.PI*(t*.9+.05)),c.ink)
    for(const v of[-1,1]){brush(g,curve([pt(.2,v*.3),pt(.187,v*.66),pt(.15,v*.94)],10),t=>u*(1.15*Math.sin(Math.PI*(t*.9+.08))+.15),c.ink,.9);brush(g,curve([pt(.176,v*.42),pt(.166,v*.68),pt(.142,v*.86)],10),t=>u*.6*Math.sin(Math.PI*(t*.9+.06)),c.ink,.7)
      brush(g,curve([near(-.012,v*.026),near(-.021,v*.036),near(-.024,v*.05),near(-.014,v*.064)],8),t=>u*(1*(1-t)+.2),c.ink,.9);}
    brush(g,curve([pt(.012,-.55),pt(.018,0),pt(.012,.55)],8),t=>u*.55*Math.sin(Math.PI*(t*.9+.05)),c.ink,.8)},{wob:.8,r:.55,edge:.15,dens:.78,dry:.22})
  const back=(t,h)=>pt(.33+.34*t+.012*h,.02+.46*h*Math.sin(Math.PI*t**.55)*(1-.35*t))
  P.layer(g=>poly(g,Array.from({length:31},(_,i)=>back(i/30,0)).concat(Array.from({length:31},(_,i)=>back(1-i/30,1)))  ,c.dorsal),{wob:1.6,edge:1,dens:.6,pool:.8,gran:.8})
  P.layer(g=>{for(let i=1;i<19;i++){const t=i/20;brush(g,Array.from({length:8},(_,j)=>back(Math.min(1,t+j*.006),j/7*.92)),q=>u*(.55*(1-q)+.2),c.line)}},{wob:.8,r:.55,edge:.1,dens:.42,dry:.3})
  P.layer(g=>brush(g,Array.from({length:40},(_,i)=>pt(.325+.35*i/39,.02)),t=>u*(1.2*(1-t)+.25),c.line),{wob:1.1,r:.55,dens:.85,edge:.2,dry:.3})
  const eye=(g,v,r,col,dx=0,dy=0)=>{const p=pt(.078,v*.8),f=k.S.fr(.078);g.fillStyle=css(col);g.beginPath();g.ellipse(p[0]+dx,p[1]+dy,L*r,L*r*.86,Math.atan2(f.t[1],f.t[0]),0,7);g.fill()}
  P.layer(g=>{for(const v of[-1,1])eye(g,v,.0104,c.root)},{wob:.8,r:.6,edge:.6,dens:.4})
  P.layer(g=>{for(const v of[-1,1]){eye(g,v,.0076,'#1f2440');const n=pt(.036,v*.3);g.fillStyle=css(c.ink);g.beginPath();g.arc(...n,1.15*u,0,7);g.fill()}},{wob:.5,r:.5,edge:.3,dens:1})
  P.gouache(g=>{for(const v of[-1,1])eye(g,v,.0021,'#ffffff',-1.3*u,-1.7*u)},{wob:0,r:.4})
  P.finish()
  return{body:k.out(.985),fins:all.map(k.hull),whiskers:[near(-.05,-.1),near(-.05,.1),near(.03,.08),near(.03,-.08)]}
}
const rim=(r,sd)=>t=>r*(1+.035*Math.sin(t*3+sd)+.03*Math.sin(t*7+sd*2.3)+.012*Math.sin(t*15+sd))
const LEAVES=[[0,0,128,.6,3],[158,104,50,2.4,7]] // x, y, radius, turn, seed
const outline=([x,y,r,a,sd],cx,cy,k=1)=>{const f=rim(r,sd);return Array.from({length:120},(_,i)=>{const t=i/120*6.2832;return[cx+x+Math.cos(t+a)*f(t)*k,cy+y+Math.sin(t+a)*f(t)*k*.93]})}
export function leaves(cv,list=LEAVES){
  const P=painter(cv);seed(4);const cx=720,cy=450
  for(const l of list){const[x,y,r,a,sd]=l,f=rim(r,sd),n=r>100?15:11,c=[cx+x-r*.07,cy+y-r*.06]
    const at=(t,k)=>lp(c,[cx+x+Math.cos(t+a)*f(t),cy+y+Math.sin(t+a)*f(t)*.93],k)
    P.layer(g=>poly(g,outline(l,cx,cy),'#cfe2b4'),{wob:1.8,edge:.9,pool:.6,wide:12,gran:.8})
    // one wedge between each pair of veins; the veins are the first wash, left bare
    const A=Array.from({length:n},(_,i)=>(i+rn(.22))/n*6.2832)
    const wedge=(i,u0,u1,gap,k0,k1)=>{const t0=A[i],t1=i+1<n?A[i+1]:A[0]+6.2832,s=mix(t0,t1,u0),e=mix(t0,t1,u1),p=[];for(let j=0;j<=8;j++)p.push(at(mix(s+gap*(1+.6*(1-k0)),e-gap,j/8),k1));for(let j=8;j>=0;j--)p.push(at(mix(s+gap*2.4,e-gap*2.4,j/8),k0));return p}
    const tones=['#a9cfa0','#9cc8a6','#b9d596','#8fc0a4']
    for(const q of[0,1])P.layer(g=>{for(let i=q;i<n;i+=2)poly(g,wedge(i,0,1,.011,.1+R()*.08,.985),tones[(i*3+sd)%4])},{wob:1.8,wobs:20,edge:.35,pool:.85,dens:.52,wide:10,soft:.18,bleed:.5,gran:.8})
    // a darker drop on one side of each fold, and forks near the rim
    P.layer(g=>{for(let i=0;i<n;i++)poly(g,wedge(i,.04,.46+R()*.1,.02,.3+R()*.16,.93),'#7fb39d')},{wob:3,wobs:22,soft:.8,wide:10,dens:.42,pool:.85,edge:.1})
  }
  P.finish()
  return list.map(l=>outline(l,cx,cy,.99))
}
// Pale, very wet patches that run into each other. Painted by wash.mjs on a 900 x 900 sheet.
export function water(){
  const mk=()=>Object.assign(document.createElement('canvas'),{width:1800,height:1800}),land=mk(),dry=mk(),out=mk()
  const h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
  for(const c of[land,dry]){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1800,1800)}
  const g=land.getContext('2d');g.scale(2,2);g.globalCompositeOperation='multiply'
  const blob=(x,y,rx,ry,c,sd)=>poly(g,loop(Array.from({length:22},(_,i)=>{const a=i/22*6.2832,k=.9+h(i,sd)*.13;return[450+x+Math.cos(a)*rx*k,450+y+Math.sin(a)*ry*k]})),c)
  // Broken into patches, so that the paper shows between them
  blob(70,62,318,286,'#e4eff7',2)
  blob(-150,-128,214,158,'#e6f2f1',3)
  blob(-92,182,232,146,'#eaf2f8',5)
  blob(190,-176,172,132,'#eaf2f8',8)
  for(const l of LEAVES)poly(g,outline(l,466,476),'#dce8f3')
  const p=createPainter(out);p.land(land);p.paint(dry,{w:900,h:900},2)
  return out
}
const L_=(k,x)=>k.L*x
// A few strokes over the wash, along the path of the fish
export function strokes(cv){
  const P=painter(cv);seed(11);const C=[720,450]
  const arc=(r,a,b,ph)=>Array.from({length:80},(_,i)=>{const t=mix(a,b,i/79),q=r*(1+.045*Math.sin(t*2.3+ph)+.02*Math.sin(t*5+ph));return[C[0]+q*1.1*Math.cos(t),C[1]+q*.98*Math.sin(t)]})
  const wash=(c,L,o)=>P.layer(g=>{for(const[r,a,l,w]of L)brush(g,arc(r,a,a+l,r),t=>w*Math.sin(Math.PI*Math.min(1,t*.96+.02))**.6*(1-.35*t),c)},{wob:6,wobs:44,edge:.4,pool:.65,dry:.16,r:3,gran:.8,wide:20,...o})
  wash('#cfe3f3',[[345,3.55,1.75,30],[350,.45,1.3,28],[232,1.95,1.1,24]],{dens:.6})
  wash('#b4d3ec',[[306,4.1,1.0,13],[300,-.25,.75,14],[196,4.15,1.1,12]],{dens:.52})
  wash('#a5d3dc',[[262,3.0,.6,10]],{dens:.5})
  P.layer(g=>{for(const[x,y,r]of[[318,322,4.5],[302,342,2],[1098,238,4],[420,782,3]]){g.fillStyle=css('#a3c6e6');g.beginPath();g.arc(x,y,r,0,7);g.fill()}},{wob:1.6,wobs:9,edge:.9,dens:.75})
  P.finish()
}
// The site icon: an eight-pointed star, folded once along each point
export function star(cv){
  const P=painter(cv);seed(9);const at=(r,k)=>[720+Math.cos(k*Math.PI/8-Math.PI/2)*r,450+Math.sin(k*Math.PI/8-Math.PI/2)*r]
  const half=(g,i,s,c)=>poly(g,[[720,450],at(400,i*2),at(252,i*2+s)],c)
  P.layer(g=>{for(let i=0;i<8;i++)half(g,i,1,i%2?'#f6d688':'#f4ca68')},{wob:5,wobs:60,edge:.5,dens:1.25,pool:.5,r:3,wide:16})
  P.layer(g=>{for(let i=0;i<8;i++)half(g,i,-1,i%2?'#e3a743':'#d98f2b')},{wob:5,wobs:60,edge:.5,dens:1.25,pool:.5,r:3,wide:16})
  P.finish()
  return Array.from({length:16},(_,k)=>at(k%2?248:394,k))
}
