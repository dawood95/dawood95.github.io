import {glx,NOISE} from './gl.mjs'
export let S=7;export const seed=s=>{S=s};export const R=()=>{S=(S*1664525+1013904223)>>>0;return S/4294967296},rn=(a=1)=>(R()+R()+R()-1.5)*a/1.5
export const mix=(a,b,t)=>a+(b-a)*t,mx=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),css=(c,a=1)=>`rgba(${(typeof c=='string'?hex(c):c).map(v=>Math.max(0,Math.min(255,v*255))|0).join()},${a})`
const BLUR=`uniform sampler2D T;uniform vec2 d,px;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*px;vec4 s=vec4(0);float w=0.;for(int i=-14;i<=14;i++){float x=float(i)/7.,g=exp(-x*x*1.2);s+=g*texture(T,u+d*x);w+=g;}o=s/w;}`
const LAY=NOISE+`uniform sampler2D A,N,W;uniform float wob,wobs,edge,dens,pool,gran,dry,soft,bleed,sd,mode,streak,sdir;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/vec2(textureSize(A,0));vec2 p=vec2(u.x*1440.,900.-u.y*900.);
 vec2 q=p+(vec2(fbm(p/wobs+sd),fbm(p/wobs+sd+41.))-.5)*wob*2.+(vec2(vn(p/3.1+sd),vn(p/3.1+sd+7.))-.5)*wob*.35;
 vec2 t=vec2(q.x/1440.,1.-q.y/900.);vec4 n=texture(N,t),w=texture(W,t);vec3 base=texture(A,u).rgb;
 float tooth=.55*vn(p*.95)+.45*vn(p*1.9+9.);
 float ca=cos(sdir),sa=sin(sdir);vec2 sp=vec2(p.x*ca+p.y*sa,-p.x*sa+p.y*ca);float br=.6*vn(sp*vec2(.035,.62)+sd)+.4*vn(sp*vec2(.09,1.5)+sd*2.);
 float a=n.a+(tooth-.5)*dry*.55+(br-.5)*dry*.7;
 a*=smoothstep(.02,.2,n.a);float m=smoothstep(.44,.56,a);m=mix(m,clamp(w.a*(1.+(fbm(p/40.+sd)-.5)*.9),0.,1.),soft);
 vec3 cn=n.rgb/max(n.a,.004),cw=w.rgb/max(w.a,.004);vec3 c=mix(cw,cn,(1.-bleed)*smoothstep(.02,.4,n.a));
 if(mode<.5){float e=(1.-smoothstep(.5,.98,n.a))*(1.-soft);
  float pl=.6*fbm(p/64.+sd*1.3)+.4*fbm(p/19.+sd*.7);float bloom=abs(fbm(p/88.+sd*2.1)-.5);bloom=smoothstep(.022,.0,bloom)*smoothstep(.5,.62,fbm(p/50.+sd*3.));
  vec3 D=-log(clamp(c,.02,1.))*dens*mix(1.-pool,1.+pool,smoothstep(.27,.73,pl))*(1.+edge*e+bloom*.22*pool)*(1.+(tooth-.5)*gran);
  o=vec4(base*exp(-D*m),1.);
 }else{ vec3 g=c*(1.+(br-.5)*streak+(fbm(p/30.+sd)-.5)*pool*.5)*(1.+(tooth-.5)*gran*.3);o=vec4(mix(base,g,m*dens),1.);}
}`
const FIN=NOISE+`uniform sampler2D A;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/vec2(textureSize(A,0)),p=u*vec2(1440.,900.);float g=.55*vn(p*1.05)+.45*vn(p*2.1+9.);vec3 c=texture(A,u).rgb;float d=1.-min(c.r,min(c.g,c.b));o=vec4(c*(1.-(g-.5)*(.022+.05*d)),1.);}`
// A sheet is 1440 x 900 units, at any number of pixels per unit
export function painter(cv){
  const W=cv.width,H=cv.height,K=W/1440,X=glx(cv),{gl}=X,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:false});
  let a=X.target(W,H,gl.RGBA16F),b=X.target(W,H,gl.RGBA16F);const n0=X.target(W/2,H/2,gl.RGBA8),n1=X.target(W,H,gl.RGBA8),w0=X.target(720,450,gl.RGBA8),w1=X.target(720,450,gl.RGBA8)
  gl.bindFramebuffer(gl.FRAMEBUFFER,a.b);gl.clearColor(.988,.992,.996,1);gl.clear(gl.COLOR_BUFFER_BIT)
  const bl=X.full(BLUR),la=X.full(LAY),fi=X.full(FIN),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);let k=0
  const D={mode:0,r:1.3,wide:8,wob:2,wobs:26,edge:.55,dens:1,pool:.42,gran:.5,dry:0,soft:0,bleed:.6,streak:.16,sdir:0}
  return{layer(f,opt={}){const o={...D,...opt};g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);g.setTransform(K,0,0,K,0,0);f(g)
      gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      X.pass(bl,{T:t,d:[o.r/1440/2,0],px:[2/W,2/H]},n0);X.pass(bl,{T:n0.t,d:[0,o.r/900/2],px:[1/W,1/H]},n1)
      X.pass(bl,{T:t,d:[o.wide/1440,0],px:[1/720,1/450]},w0);X.pass(bl,{T:w0.t,d:[0,o.wide/900],px:[1/720,1/450]},w1)
      const{r,wide,...un}=o;X.pass(la,{A:a.t,N:n1.t,W:w1.t,sd:(opt.sd??(++k*3.7)),...un},b);[a,b]=[b,a]},
    gouache(f,opt){this.layer(f,{mode:1,edge:0,bleed:.15,wob:1.1,dens:.96,pool:.12,gran:.5,wide:4,r:1,...opt})},
    finish(){X.pass(fi,{A:a.t},null);gl.finish()}}
}
export const poly=(g,P,c,al=1)=>{g.fillStyle=css(c,al);g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()}
export function brush(g,P,w,c,al=1){ // P points, w(t) half width
  const l=[],r=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=typeof w=='function'?w(i/(P.length-1)):w,nx=-(b[1]-a[1])/d*k,ny=(b[0]-a[0])/d*k;l.push([P[i][0]+nx,P[i][1]+ny]);r.unshift([P[i][0]-nx,P[i][1]-ny])}
  poly(g,l.concat(r),c,al)}
export function curve(pts,m=24){const P=[],g=i=>pts[Math.max(0,Math.min(pts.length-1,i))];for(let i=0;i<pts.length-1;i++)for(let k=0;k<m;k++){const t=k/m,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);P.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}P.push(pts.at(-1));return P}
export const loop=(pts,m=14)=>{const n=pts.length;return curve([pts[n-1],...pts,pts[0],pts[1]],m).slice(m,m*(n+1))}
