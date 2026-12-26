// The hero brain: a ray-marched 3D shape that turns toward the mouse.
// Drawn only while it is on screen and moving. Without WebGL the still picture stays.
{
const box=document.getElementById('brain'),cv=document.createElement('canvas');
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,waves=[];
for(let i=0;i<14;i++){const z=rnd()*2-1,a=rnd()*6.283,q=Math.sqrt(1-z*z),k=19;waves.push(k*q*Math.cos(a),k*q*Math.sin(a),k*z,rnd()*6.283)}
const frag=`precision highp float;
uniform vec2 size,turn;uniform vec4 w[14];float part=0.,fold=0.;
float ell(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
float join(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float base(vec3 p){float az=abs(p.z);
 float c=join(join(ell(vec3(p.x-.28,p.y-.1,az-.3),vec3(.72,.58,.36)),ell(vec3(p.x+.36,p.y-.12,az-.3),vec3(.7,.62,.38)),.25),ell(vec3(p.x-.2,p.y+.33+.12*p.x,az-.44),vec3(.6,.23,.24)),.05);
 float b=ell(vec3(p.x+.62,p.y+.5,az-.2),vec3(.36,.25,.33));
 float u=clamp(p.y,-.98,-.3);float s=length(vec3(p.x+.2-(u+.3)*.16,p.y-u,p.z))-.12;
 float m=min(c,min(b,s));part=m==c?0.:m==b?1.:2.;return m;}
float map(vec3 p){float b=base(p);fold=0.;if(b>.05)return b-.004;
 if(part==0.){float s=p.z<0.?2.3:0.;vec3 q=vec3(p.x+.09*sin(5.*p.y+s)+s,p.y+.09*sin(5.*p.z+4.*p.x),p.z+.09*sin(5.*p.x));
  float f=0.;for(int i=0;i<14;i++)f+=cos(dot(w[i].xyz,q)+w[i].w);fold=exp(-f*f*.93);return b+.05*fold;}
 if(part==1.){fold=.75*pow(1.-abs(sin((p.y+.5+.25*(p.x+.62)*(p.x+.62))*30.)),3.);return b+.026*fold;}
 return b;}
void main(){float sc=2.6/size.x;vec2 v=vec2((gl_FragCoord.x-size.x*.5)*sc,(gl_FragCoord.y-size.y*.53)*sc);
 gl_FragColor=vec4(0.);if(dot(v,v)>1.5)return;
 float cy=cos(turn.x),sy=sin(turn.x),cp=cos(turn.y),sp=sin(turn.y);
 mat3 M=mat3(cy,0.,-sy, sy*-sp,cp,cy*-sp, sy*cp,sp,cy*cp);
 vec3 o=M*vec3(v,1.35),d=M*vec3(0.,0.,-1.),L=M*vec3(-.45,.72,.53);
 float t=0.,h=1.;
 for(int i=0;i<130;i++){h=map(o+d*t);if(h<.0006||t>2.6)break;t+=h>.05?h*.95:h*.6;}
 if(h>.012)return;
 t+=map(o+d*t)*.7;t+=map(o+d*t)*.7;
 vec3 p=o+d*t;float k=map(p),g=fold,part0=part;vec2 e=vec2(.007,0.);
 vec3 n=normalize(vec3(map(p+e.xyy),map(p+e.yxy),map(p+e.yyx))-k);
 float fr=max(0.,-dot(n,d));
 float c=(.13+.84*max(0.,dot(n,L)*.78+.2))*(1.-.62*g)*(part0==0.?1.-.6*exp(-p.z*p.z*900.):1.)*(.45+.55*fr);
 c=pow(min(1.,c*1.12),.82);gl_FragColor=vec4(vec3(c),1.);}`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const start=()=>{
 const make=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
 const pr=gl.createProgram();gl.attachShader(pr,make(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,make(gl.FRAGMENT_SHADER,frag));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.warn('Brain model not drawn',gl.getProgramInfoLog(pr));return}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(pr,n);gl.uniform4fv(U('w'),new Float32Array(waves));
 let q=Math.min(devicePixelRatio||1,1.5),slow=0,sharp=false,seen=true,last=0,busy=false,idle=!calm,drag=null;
 const now={x:.35,y:.18},goal={x:.35,y:.18};
 const fit=()=>{const r=box.getBoundingClientRect(),s=sharp?Math.max(q,2):q;cv.width=Math.max(2,r.width*s|0);cv.height=Math.max(2,r.height*s|0);gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U('size'),cv.width,cv.height)};
 const paint=()=>{gl.uniform2f(U('turn'),now.x,now.y);gl.drawArrays(gl.TRIANGLES,0,3)};
 const draw=t=>{busy=false;if(!seen)return;const gap=t-last;last=t;
  if(idle){goal.x=.35+Math.sin(t/2600)*.45;goal.y=.18+Math.sin(t/3700)*.06}
  const f=calm?1:Math.min(1,gap/160);now.x+=(goal.x-now.x)*f;now.y+=(goal.y-now.y)*f;
  if(sharp){sharp=false;slow=0;fit()}
  paint();box.classList.add('gl');
  // slower machines get fewer pixels instead of a jerky model
  if(gap>34&&gap<400){if(++slow>6&&q>.6){slow=0;q*=.75;fit()}}else slow=Math.max(0,slow-1);
  if(idle||Math.abs(goal.x-now.x)+Math.abs(goal.y-now.y)>.002)wake();
  // once it stops turning, draw it again with twice the detail
  else{sharp=true;fit();paint()}};
 const wake=()=>{if(!busy&&seen){busy=true;requestAnimationFrame(draw)}};
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||drag)return;idle=false;goal.x=(e.clientX/innerWidth-.5)*1.6+.15;goal.y=.18+(e.clientY/innerHeight-.5)*.5;wake()},{passive:true});
 box.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;idle=false;drag={x:e.clientX,g:goal.x}});
 box.addEventListener('pointermove',e=>{if(!drag)return;goal.x=drag.g+(e.clientX-drag.x)/110;wake()});
 for(const n of['pointerup','pointercancel'])addEventListener(n,()=>drag=null);
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;last=performance.now();wake()}).observe(box);
 box.append(cv);new ResizeObserver(()=>{fit();wake()}).observe(box);
 window.brainTurn=(x,y)=>{idle=false;goal.x=now.x=x;goal.y=now.y=y;wake()};
};
if(gl)start();
}
