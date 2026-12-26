{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* tabs: click or arrow keys, the glass indicator slides to the chosen one */
const tabs=(el,pick)=>{const bs=$$('[role=tab]',el),ind=$('.ind',el);let cur=bs.findIndex(b=>b.getAttribute('aria-selected')==='true');
 const place=()=>{const b=bs[cur];ind.style.width=b.offsetWidth+'px';ind.style.transform=`translateX(${b.offsetLeft}px)`};
 const go=(i,f)=>{cur=i;bs.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});place();if(f)bs[i].focus();pick(bs[i].dataset.v)};
 bs.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
 el.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();go((cur+k+bs.length)%bs.length,true)}});
 new ResizeObserver(place).observe(el);document.fonts?.ready.then(place);go(cur)};
const toggle=(b,f)=>{b.addEventListener('click',()=>{const on=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',on);f(on)});f(b.getAttribute('aria-checked')==='true')};

/* copy the email address */
$$('[data-copy]').forEach(b=>{const s=$('span',b),t=s.textContent;b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);s.textContent='Copied to clipboard'}catch{location.href='mailto:'+b.dataset.copy;return}setTimeout(()=>s.textContent=t,1800)})});

/* the scan as pixels: cells near the pointer light up, tumour cells turn red */
const px=$('#px');
if(px){const im=new Image();im.onload=()=>{
 const n=im.width,o=document.createElement('canvas');o.width=o.height=n;const oc=o.getContext('2d',{willReadFrequently:true});oc.drawImage(im,0,0);const d=oc.getImageData(0,0,n,n).data;
 const cells=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4;if(d[k+2]>127)cells.push([i,j,d[k]/255,d[k+1]>127,0])}
 const c=px.getContext('2d');let S=0,m=null,on=true,busy=false;
 const size=()=>{S=Math.round(px.clientWidth*Math.min(devicePixelRatio||1,2));px.width=px.height=S;run()};
 const frame=t=>{busy=false;if(!on||!S)return;const u=S/n,g=Math.max(1,u*.2);c.clearRect(0,0,S,S);
  const p=m||(calm?[n*.62,n*.7]:[n*(.5+.26*Math.sin(t/2100)),n*(.52+.3*Math.sin(t/2900+1))]);
  for(const q of cells){const e=Math.exp(-((q[0]-p[0])**2+(q[1]-p[1])**2)/(m?150:210));q[4]+=(e-q[4])*(calm?1:.14);const v=q[2],a=Math.min(1,.1+v*.32+q[4]*(.25+v*1.1));
   c.fillStyle=q[3]&&q[4]>.06?`rgba(255,${200-150*Math.min(1,q[4]*1.5)|0},${190-160*Math.min(1,q[4]*1.5)|0},${a})`:`rgba(255,255,255,${a})`;const s=u-g+q[4]*g*.7;c.fillRect(q[0]*u+(u-s)/2,q[1]*u+(u-s)/2,s,s)}
  if(!calm||m)run()};
 const run=()=>{if(!busy){busy=true;requestAnimationFrame(frame)}};
 const at=e=>{const r=px.getBoundingClientRect();m=[(e.clientX-r.left)/r.width*n,(e.clientY-r.top)/r.height*n];run()};
 px.addEventListener('pointermove',at);px.addEventListener('pointerdown',at);px.addEventListener('pointerleave',()=>{m=null;run()});
 new IntersectionObserver(([e])=>{on=e.isIntersecting;run()}).observe(px);new ResizeObserver(size).observe(px)};im.src=px.dataset.src}

/* one scan, two models */
$$('.cmp').forEach(el=>{const root=el.dataset.img,box=$('.pic',el);let id='346',on=false;
 const words={346:['Normal training finds only the middle of the tumour.','With scans hidden in training, the outline almost matches the expert.'],
  213:['Normal training outlines the fluid spaces instead of the tumour.','My method avoids that mistake, but finds only a sliver of the tumour.'],
  '078':['Normal training finds nothing at all.','My method finds part of the tumour, and wrongly marks the other side too.']};
 const draw=()=>{const s=MRI.scores.FLAIR[id][on?1:0];el.classList.toggle('on',on);$('.num',el).textContent=s.toFixed(2);$('.say',el).textContent=words[id][on?1:0]};
 const load=v=>{id=v;const p=MRI.outlines[id];$('img',box).src=`${root}scan-${id}.webp`;$('.e',box).setAttribute('d',p.expert);$('.o',box).setAttribute('d',p.base);$('.n',box).setAttribute('d',p.mine);draw()};
 load(id);toggle($('[role=switch]',el),v=>{on=v;draw()});const t=el.parentElement.querySelector('[role=tablist]');if(t)tabs(t,load)});

/* every test scan, with one scan type missing */
const ex=$('#explore');
if(ex){const name={none:'nothing missing',FLAIR:'FLAIR missing',T1:'T1 missing',T1gd:'T1 with contrast missing',T2:'T2 missing'},ids=Object.keys(MRI.scores.none).sort((a,b)=>MRI.scores.FLAIR[a][0]-MRI.scores.FLAIR[b][0]);
 const mean=(o,k)=>Object.values(o).reduce((s,v)=>s+v[k],0)/15,box=$('.dots',ex);
 box.insertAdjacentHTML('afterbegin',ids.map(()=>'<div class="d"><i></i><u></u><u></u></div>').join(''));const rows=$$('.d',box);let cur;
 const rest=()=>{const s=MRI.scores[cur],b=ids.filter(i=>s[i][1]>s[i][0]).length;$('.tip',ex).textContent=`Each line is one test scan, with ${name[cur]}. My method scored higher on ${b} of 15.`};
 tabs($('[role=tablist]',ex),v=>{cur=v;const s=MRI.scores[v];$('.l b',ex).textContent=mean(s,0).toFixed(2);$('.r b',ex).textContent=mean(s,1).toFixed(2);
  $$('.types div',ex).forEach(e=>{const off=e.dataset.t===v;e.classList.toggle('off',off);$('span',e).textContent=e.dataset.n+(off?', missing':'')});
  rows.forEach((r,i)=>{const[a,b]=s[ids[i]],[x,y]=[a*97+1.5,b*97+1.5],[p,q]=$$('u',r);p.style.left=x+'%';q.style.left=y+'%';const l=$('i',r);l.style.left=Math.min(x,y)+'%';l.style.width=Math.abs(x-y)+'%';r.classList.toggle('hot',b-a>.1)});rest()});
 rows.forEach((r,i)=>r.addEventListener('pointerenter',()=>{const[a,b]=MRI.scores[cur][ids[i]];$('.tip',ex).textContent=`Scan ${ids[i]}, with ${name[cur]}: normal training ${a.toFixed(2)}, my method ${b.toFixed(2)}.`}));box.addEventListener('pointerleave',rest)}

/* what the assistant should say */
$$('.demo').forEach(el=>{let q='p',v='1.25';const A={
 'p1.24':['Answered','Yes, but plan to move off it. PodSecurityPolicy has been deprecated since v1.21 and is removed in v1.25.','Source',['Pod Security Policies, v1.24 documentation']],
 'p1.25':['Answered','No. PodSecurityPolicy was removed in v1.25. Use Pod Security Admission or a third-party admission plugin instead.','Sources',['Pod Security Policies, v1.25 documentation','Pod Security Admission, v1.25 documentation']],
 c:['Refused',"The Kubernetes documentation doesn't answer this, so I won't guess.",'Closest sections',['Resource Management for Pods and Containers','Resource Quotas']]};
 const show=()=>{const[s,a,h,l]=A[q==='c'?'c':q+v],o=$('.out',el);o.classList.toggle('no',q==='c');$('.st',o).textContent=s;$('.a',o).textContent=a;$('.src p',o).textContent=h;$('ul',o).replaceChildren(...l.map(t=>Object.assign(document.createElement('li'),{textContent:t})))};
 const bs=$$('.ask button',el);bs.forEach(b=>b.addEventListener('click',()=>{q=b.dataset.q;bs.forEach(x=>x.setAttribute('aria-pressed',x===b));show()}));tabs($('[role=tablist]',el),x=>{v=x;show()})});

/* the release gate */
const gate=$('.gate');
if(gate){const st={},why={acc:'less accurate',speed:'slower',cost:'more expensive'},show=()=>{const bad=Object.keys(why).filter(k=>!st[k]).map(k=>why[k]),r=$('.res',gate);r.classList.toggle('no',!!bad.length);
  r.textContent=bad.length?'Release blocked':'Released to 20% of traffic';r.nextElementSibling.textContent=bad.length?`The new version is ${bad.length>1?bad.slice(0,-1).join(', ')+' and '+bad.at(-1):bad[0]} than the current one, so it never reaches a user.`:'It passed every check. A small share of questions goes to it first, and it is rolled back automatically if something goes wrong.'};
 $$('[role=switch]',gate).forEach(b=>toggle(b,v=>{st[b.dataset.k]=v;show()}))}
}
