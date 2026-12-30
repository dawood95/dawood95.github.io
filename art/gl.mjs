export function glx(canvas){
  const gl=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,alpha:false});gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');gl.getExtension('EXT_float_blend')
  const prog=(vs,fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
  const full=fs=>prog('void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}',fs)
  const tex=(w,h,f=gl.RGBA16F,data=null,fmt=gl.RGBA,ty=gl.FLOAT,filt=gl.LINEAR)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,f,w,h,0,fmt,ty,data);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,filt],[gl.TEXTURE_MAG_FILTER,filt],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}
  const target=(w,h,f)=>{const t=tex(w,h,f,null,gl.RGBA,f==gl.RGBA8?gl.UNSIGNED_BYTE:gl.FLOAT),b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,b,w,h}}
  const uni=(p,o)=>{gl.useProgram(p);let u=0;for(const k in o){const l=gl.getUniformLocation(p,k),v=o[k];if(v instanceof WebGLTexture){gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,v);gl.uniform1i(l,u++)}else if(typeof v=='number')gl.uniform1f(l,v);else gl['uniform'+v.length+'fv'](l,v)}}
  const bind=t=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t?t.b:null);gl.viewport(0,0,t?t.w:canvas.width,t?t.h:canvas.height)}
  const pass=(p,o,t)=>{bind(t);uni(p,o);gl.drawArrays(gl.TRIANGLES,0,3)}
  return{gl,prog,full,tex,target,uni,bind,pass}
}
export const NOISE=`
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(.8,.6,-.6,.8)*p*2.03+17.;a*=.5;}return s/.96875;}
`
