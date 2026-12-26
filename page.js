{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const inView=(el,f)=>new IntersectionObserver(([e])=>f(e.isIntersecting),{threshold:.15}).observe(el);

/* 1. How the assistant answers: ten documentation pages act out four steps */
const steps=[
 ['Search','Find the five sections that best match the question, by words and by meaning.','Five matching sections step forward'],
 ['Write','One model writes an answer using only those sections.','Five sections become one answer'],
 ['Check','A second model checks the answer against the sections.','A line the sources do not support is caught'],
 ['Answer or refuse','If the sources fall short it searches wider once, then refuses and shows the closest sections.','Green is an answer with sources. Red is a refusal.']];
$('steps').innerHTML=steps.map(([a,b],i)=>`<li><button data-i="${i}"><b>${a}</b><span>${b}</span></button></li>`).join('');
const N=10,picked=[1,3,4,6,8],world=$('world');
world.innerHTML=Array.from({length:N},()=>'<div class="sheet"><i></i><i class="e1"></i><i class="e2"></i><i class="e3"></i><i class="f"><u></u><u></u><u></u><u></u><u></u><u></u><u></u></i></div>').join('');
const sheets=[...world.children],btns=[...$('steps').querySelectorAll('button')];
let step=0,held=false,shown=false;
const pose=s=>{step=s;btns.forEach((b,i)=>{b.classList.toggle('on',i===s);b.setAttribute('aria-pressed',i===s)});$('cap').textContent=steps[s][2];
 sheets.forEach((el,i)=>{const p=picked.indexOf(i),back=[(i-4.5)*20,0,(4.5-i)*62-60];let at=back,c='';
  if(s===0){if(p>=0){at=[back[0]+0,-74,back[2]];c='k'}}
  else{c='d';at=[back[0]-130,0,back[2]-60];
   if(p>=0){c=p===2?'k':'h';at=[150,0,60];
    if(s===2){c=p===2?'':p===1||p===3?'k':'h';at=p===2?[60,0,90]:p===1?[-90,0,120]:p===3?[210,0,60]:[60,0,90]}
    if(s===3){c=p===2?'g':p===3?'r':'h';at=p===3?[185,0,60]:[-10,0,110]}}}
  el.className='sheet '+c;el.style.transform=`translate3d(${at[0]}px,${at[1]}px,${at[2]}px)`;
  el.querySelectorAll('.f u')[4].className=s===2&&p===2?'bad':''})};
pose(0);
btns.forEach((b,i)=>{b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){held=true;pose(i)}});b.addEventListener('focus',()=>{held=true;pose(i)});b.addEventListener('click',()=>{held=true;pose(i)})});
$('steps').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')held=false});
inView($('stage'),v=>shown=v);
if(!calm)setInterval(()=>{if(shown&&!held&&!document.hidden)pose((step+1)%4)},3200);

/* 2. Four scan types: pointing at one removes it and shows the measured scores */
const scans=[['FLAIR','fluid hidden',[.4,.55,.1,1,.8,.6],.391,.762,'Without FLAIR, normal training breaks down. Mine still finds most of the tumour, and did better on 14 of 15 scans.'],
 ['T1','anatomy',[.72,.5,.15,.42,.38,.28],.832,.860,'Without T1, the model trained with hidden scans scores a little higher.'],
 ['T1 with contrast','tumour edge',[.7,.48,.13,.4,1,.25],.860,.859,'Without T1 with contrast, both models score about the same.'],
 ['T2','fluid bright',[.3,.5,.95,.86,.62,.78],.864,.876,'Without T2, both models hold up well.']];
$('scans').innerHTML=scans.map(([n,k],i)=>`<button class="scan" data-i="${i}" aria-pressed="false"><span class="slab"><i class="bk"></i><i class="l"></i><i class="r"></i><i class="t"></i><canvas width="200" height="240"></canvas><i class="o"></i></span><em>${n}</em><small>${k}</small></button>`).join('');
const slice=(cv,[wm,gm,csf,oed,rim,core])=>{const W=200,H=240,c=cv.getContext('2d'),im=c.createImageData(W,H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i-100)/80,y=(j-120)/102,a=Math.atan2(y,x),r=Math.hypot(x,y),ax=Math.abs(x);
  const edge=.97+.018*Math.sin(a*17)+.014*Math.sin(a*29+1),rib=.78+.075*Math.sin(a*19+2*Math.sin(a*3))+.05*Math.sin(a*31+1);
  let v=0;if(r<edge){v=r>rib?gm:wm;const sul=Math.abs(Math.sin(a*12+1.4*Math.sin(a*4)));if(r>.8+.12*sul&&sul<.22)v=csf;if(ax<.012&&(y<-.3||y>.42))v=csf;
   if(Math.hypot((ax-.2)/.15,(y-.02)/.2)<1&&ax>.05)v=gm;
   if(Math.hypot((ax-.1-.12*Math.abs(y+.04))/.055,(y+.04)/.3)<1)v=csf;
   const tx=x-.46,ty=y+.2,ta=Math.atan2(ty,tx),tr=Math.hypot(tx,ty*1.1);
   if(tr<.34+.045*Math.sin(ta*5)+.03*Math.sin(ta*8+1))v=oed;if(tr<.19+.015*Math.sin(ta*6))v=rim;if(tr<.13+.012*Math.sin(ta*5+2))v=core}
  const n=v?(((i*73+j*151+i*j*7)%17)/17-.5)*.06:0,o=(j*W+i)*4,g=(v?Math.min(1,v*.92+n+.02):.035)*255;im.data[o]=im.data[o+1]=im.data[o+2]=g;im.data[o+3]=255}
 const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').putImageData(im,0,0);c.filter='blur(.9px)';c.drawImage(t,0,0)};
const cards=[...document.querySelectorAll('.scan')];cards.forEach((b,i)=>slice(b.querySelector('canvas'),scans[i][2]));
const pick=k=>{cards.forEach((b,i)=>{b.setAttribute('aria-pressed',i===k);b.querySelector('small').textContent=i===k?'missing':scans[i][1]});
 const [a,b,t]=k<0?[.869,.869,'With all four scans, both models score the same.']:[scans[k][3],scans[k][4],scans[k][5]];
 $('say').textContent=t;$('all').style.visibility=k<0?'hidden':'visible';
 [a,b].forEach((v,i)=>{const r=document.querySelectorAll('.bar')[i];r.querySelector('b').textContent=v.toFixed(2);r.querySelector('i').style.width=v*100+'%'})};
pick(0);
cards.forEach((b,i)=>{b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')pick(i)});b.addEventListener('focus',()=>pick(i));b.addEventListener('click',()=>pick(i))});
$('all').addEventListener('click',()=>pick(-1));

/* 3. Models lean toward the mouse */
if(!calm)addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5,s=document.documentElement.style;
 world.style.setProperty('--ry',-30+x*34+'deg');world.style.setProperty('--rx',-14-y*14+'deg');s.setProperty('--sy',-x*56+'deg');s.setProperty('--sx',y*14+'deg')},{passive:true});

/* 4. Two small block models that rise under the mouse */
const blocks=(id,n,look)=>{const cv=$(id),c=cv.getContext('2d'),h=Array(n*n).fill(0);let on=false,m=null,go=false,W=0,H=0;
 const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);run()};
 const frame=t=>{go=false;if(!on||!W)return;const u=Math.min(W/(n*1.9),(H-90)/n),ox=W/2,oy=62;c.clearRect(0,0,W,H);
  let pt=m||(calm?{x:W/2,y:H*.5}:{x:ox+Math.sin(t/1700)*u*n*.45,y:oy+u*n*.45+Math.cos(t/2300)*u*n*.25});
  const a=(pt.x-ox)/(u*.87),b=(pt.y-oy)/(u*.5),mx=(a+b)/2,my=(b-a)/2;let best=0,bd=99;
  for(let k=0;k<n*n;k++){const d=Math.hypot(k%n+.5-mx,(k/n|0)+.5-my);if(d<bd){bd=d;best=k}}
  let moving=!m&&!calm;
  for(let k=0;k<n*n;k++){const i=k%n,j=k/n|0,z=look.z(Math.hypot(i+.5-mx,j+.5-my),i,j,k===best);h[k]+=(z-h[k])*(calm?1:.16);if(Math.abs(z-h[k])>.004)moving=true;
   const P=(x,y,q)=>[ox+(x-y)*u*.87,oy+(x+y)*u*.5-q*u],g=look.gap,x0=i+g,x1=i+1-g,y0=j+g,y1=j+1-g,q=h[k],col=look.c(q,k===best,i,j);
   [[P(x0,y1,q),P(x1,y1,q),P(x1,y1,0),P(x0,y1,0)],[P(x1,y0,q),P(x1,y1,q),P(x1,y1,0),P(x1,y0,0)],[P(x0,y0,q),P(x1,y0,q),P(x1,y1,q),P(x0,y1,q)]].forEach((f,s)=>{c.beginPath();f.forEach((p,z)=>z?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=c.strokeStyle=col[s];c.lineWidth=.5;c.fill();c.stroke()})}
  if(moving)run()};
 const run=()=>{if(!go){go=true;requestAnimationFrame(frame)}};
 const at=e=>{const r=cv.getBoundingClientRect();m={x:e.clientX-r.left,y:e.clientY-r.top};run()};
 cv.addEventListener('pointermove',at);cv.addEventListener('pointerdown',at);cv.addEventListener('pointerleave',()=>{m=null;run()});
 inView(cv,v=>{on=v;run()});new ResizeObserver(size).observe(cv)};
const g=v=>`rgb(${v|0},${v|0},${v|0})`;
blocks('rain',9,{gap:.09,z:(d,i,j)=>.25+2.1*Math.exp(-d*d/5)+.12*Math.sin(i*1.7+j*2.3),c:q=>{const k=Math.min(1,q/2.3);return[g(200-k*165),g(150-k*135),g(250-k*200)]}});
blocks('match',6,{gap:.08,z:(d,i,j,b)=>b?1.15:.14,c:(q,b)=>b?['#1f7a48','#125331','#2f9a60']:[g(196),g(150),g(255)]});

/* 5. Show where you are in the page */
const links=[...document.querySelectorAll('nav a')],spy=()=>{let cur=null;for(const a of links){const r=document.querySelector(a.hash).getBoundingClientRect();if(r.top<innerHeight*.45)cur=a}links.forEach(a=>a.classList.toggle('on',a===cur))};
addEventListener('scroll',spy,{passive:true});spy();
}
