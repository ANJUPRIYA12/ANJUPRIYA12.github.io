// Puts the Tactile Glass UI engine on plain HTML elements.
// <a data-glass="button">, <nav data-glass="tabs"> with .ind, <button role="switch" data-glass="switch"> with .thumb, <div data-glass="panel">
{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,T=TactileGlass;
const ok=(()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch{return false}})();
if(ok)document.querySelectorAll('[data-glass]').forEach((el,k)=>{
 const kind=el.dataset.glass,panel=kind==='panel',cv=document.createElement('canvas'),ctx=cv.getContext('2d',{alpha:true}),dpr=()=>Math.min(devicePixelRatio||1,2);
 cv.setAttribute('aria-hidden','true');el.classList.add('glass');el.prepend(cv);
 const base={button:T.button,tabs:T.tabs,panel:{...T.card,refraction:40,frost:0,darkness:0,fluidBright:26,fluidAuraWidth:22}},still=p=>calm?{...p,fluidSpeed:0,clickWave:0}:p;
 const slot=el.querySelector('.thumb,.ind');
 const inst={id:'g'+k,canvas:cv,ctx,curHover:0,targetHover:0,curMouseX:0,curMouseY:0,targetMouseX:0,targetMouseY:0,clickPos:[-999,-999],clickTime:-999,visible:true,
  getParams(){const p=kind==='switch'?(el.getAttribute('aria-checked')==='true'?T.switchOn:T.switchOff):base[kind],r=parseFloat(getComputedStyle(el).borderRadius)||0;return{...still(p),radius:Math.min(r,el.offsetWidth/2,el.offsetHeight/2)*dpr()}},
  getSwitchThumb(){if(!slot)return null;const d=dpr(),b=el.getBoundingClientRect(),t=slot.getBoundingClientRect();if(!t.width)return null;return[(t.left+t.width/2-b.left-b.width/2)*d,(b.top+b.height/2-t.top-t.height/2)*d,t.width/2*d,t.height/2*d]}};
 const size=()=>{const d=dpr(),w=Math.round(el.offsetWidth*d),h=Math.round(el.offsetHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;if(panel)live(900)}};
 // large panels only draw while the pointer is on them, which keeps laptops cool
 let seen=true,until=0,timer;const live=ms=>{until=performance.now()+ms;inst.visible=seen;clearTimeout(timer);timer=setTimeout(()=>{if(performance.now()>=until-20&&!inst.targetHover)inst.visible=false},ms)};
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(panel){if(seen)live(900);else inst.visible=false}else inst.visible=seen}).observe(el);
 const at=e=>{const r=el.getBoundingClientRect(),d=dpr();inst.targetMouseX=(e.clientX-r.left-r.width/2)*d;inst.targetMouseY=(r.top+r.height/2-e.clientY)*d;if(e.pointerType==='mouse'){inst.targetHover=1;if(panel)inst.visible=true}};
 el.addEventListener('pointerenter',at);el.addEventListener('pointermove',at);
 el.addEventListener('pointerleave',()=>{inst.targetHover=0;if(panel)live(1200)});
 el.addEventListener('pointerdown',e=>{at(e);inst.clickPos=[inst.targetMouseX,inst.targetMouseY];inst.clickTime=T.engine().getTime();if(panel)live(1800)});
 size();new ResizeObserver(size).observe(el);
 try{T.engine().register(inst);document.documentElement.classList.add('gl')}catch(e){cv.remove();console.warn('Glass effect not available',e)}
});
}
