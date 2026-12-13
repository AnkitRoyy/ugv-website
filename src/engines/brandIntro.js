/* eslint-disable */

export default function brandIntro() {
  if (window.__eng_brandIntro) return;
  window.__eng_brandIntro = 1;
window.__startBrand=function(){if(window.__bs)return;window.__bs=1;setTimeout(function(){window.brandIntro&&window.brandIntro()},150)};
const __go=()=>{if(!window.__introPending)__startBrand()};document.readyState==='complete'?__go():addEventListener('load',__go);
(function(){
const lock=document.getElementById('brandLockup'),logo=document.getElementById('heroLogo'),word=document.getElementById('brandWord'),trail=document.getElementById('brandTrail'),hero=document.getElementById('home');
const all=logo.querySelector('.rb-all'),wl=logo.querySelector('.rb-wl'),wr=logo.querySelector('.rb-wr'),hd=logo.querySelector('.rb-head'),hat=logo.querySelector('.santa-hat'),pom=logo.querySelector('.santa-pom'),eyes=[...logo.querySelectorAll('.rb-eye')];
const WL=[1609.2,525],WR=[1926.8,590.6],PV=[1760,740],HAT_C=[2068,36],POM_C=[1936,22],T1=1000,T2=3400;
const eo=t=>1-Math.pow(1-t,3),ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
let ptr=[0,0],nod=0,headX=0,D=0,L=0,W=0,done=false,hovering=false,trickIdx=0,trickRaf=0,trickTimer=0,idleRaf=0;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const setHead=(extraRot=0)=>hd.setAttribute('transform',`translate(${ptr[0]+headX} ${ptr[1]+nod})${extraRot?` rotate(${extraRot} 2075 100)`:''}`);
const setBody=(dy=0,rot=0,wRot=0)=>{
 all.setAttribute('transform',dy||rot?`translate(0 ${dy}) rotate(${rot} ${PV[0]} ${PV[1]})`:'');
 if(wRot){wl.setAttribute('transform',`rotate(${wRot} ${WL[0]} ${WL[1]})`);wr.setAttribute('transform',`rotate(${wRot} ${WR[0]} ${WR[1]})`)}
 else{wl.removeAttribute('transform');wr.removeAttribute('transform')}
};
function resetHat(){if(hat)hat.removeAttribute('transform');if(pom)pom.removeAttribute('transform');eyes.forEach(e=>e.removeAttribute('transform'));headX=0;nod=0;if(done){setHead(0);setBody(0,0,0)}}
function startIdleAlive(){
 if(reduced||idleRaf)return;
 let nextBlink=performance.now()+1600;
 function tick(now){
  idleRaf=requestAnimationFrame(tick);
  if(!done||trickRaf||!hat)return;
  const t=now/1000;
  // Alive breathing, subtle wheel micro-rock, curious head glance, and pom-pom sway
  const breath=Math.sin(t*2.2)*3.5,rock=Math.sin(t*1.35);
  setBody(hovering?0:breath*.55,hovering?0:rock*.9,hovering?0:rock*3.2);
  headX=hovering?0:Math.sin(t*.9)*4;
  nod=hovering?0:breath*.9+Math.cos(t*1.6)*1.8;
  setHead(hovering?0:rock*2.2);
  if(pom&&!hovering)pom.setAttribute('transform',`translate(${Math.sin(t*2.8)*3.5} ${Math.cos(t*2.2)*2.8})`);
  if(now>nextBlink){
   const bp=cl((now-nextBlink)/150,0,1);
   const sy=bp<1?1-.9*Math.sin(bp*Math.PI):1;
   eyes.forEach(e=>e.setAttribute('transform',`translate(0 ${88*(1-sy)}) scale(1 ${sy})`));
   if(bp>=1){eyes.forEach(e=>e.removeAttribute('transform'));nextBlink=now+2400+Math.random()*2200}
  }
 }
 idleRaf=requestAnimationFrame(tick);
}
function scheduleTrick(ms=3500){
 clearTimeout(trickTimer);
 if(reduced||!done||!hat||hovering||trickRaf)return;
 trickTimer=setTimeout(()=>runTrick(),ms);
}
function runTrick(){
 if(reduced||!done||!hat||trickRaf)return;
 clearTimeout(trickTimer);
 const kind=trickIdx++%2,dur=kind===1?1200:1050,t0=performance.now();
 function step(now){
  const p=cl((now-t0)/dur,0,1);
  if(kind===0){
   // Head winds up right, then flicks left/CCW to tip the hat + wink
   const wind=p<.22?Math.sin(p/.22*Math.PI):0;
   const flick=cl((p-.18)/.82,0,1),arc=Math.sin(flick*Math.PI),snap=Math.sin(flick*Math.PI*2)*.16*arc;
   headX=wind*8-arc*14;nod=wind*7-arc*6;
   setHead(wind*10-arc*16);
   setBody(wind*3-arc*3,wind*.8-arc*1.4,wind*4-arc*5);
   hat.setAttribute('transform',`translate(${-24*arc} ${-48*arc}) rotate(${-24*(arc+snap)} ${HAT_C[0]} ${HAT_C[1]})`);
   if(pom)pom.setAttribute('transform',`translate(${-8*arc} ${10*arc})`);
   if(eyes[0]){const sy=1-.88*Math.sin(cl((p-.25)/.55,0,1)*Math.PI);eyes[0].setAttribute('transform',`translate(0 ${88*(1-sy)}) scale(1 ${sy})`)}
  }else{
   // Head crouches down, launches hat into a CCW 360° backflip, watches it, and catches it
   const crouch=p<.18?Math.sin(p/.18*Math.PI):0;
   const air=cl((p-.16)/.70,0,1),arc=Math.sin(air*Math.PI);
   const catchDip=p>.84?Math.sin((p-.84)/.16*Math.PI):0;
   nod=crouch*16-arc*14+catchDip*14;
   headX=-arc*6;
   setHead(crouch*10-arc*12+catchDip*8);
   setBody(crouch*6-arc*5+catchDip*7,crouch*1.4-arc*1.6+catchDip*1.5,crouch*6-arc*8+catchDip*6);
   const lift=crouch*8-130*arc+catchDip*8,rot=-360*ez(air),sx=1+catchDip*.08-arc*.04,sy=1-catchDip*.09+arc*.05;
   hat.setAttribute('transform',`translate(0 ${lift}) rotate(${rot} ${HAT_C[0]} ${HAT_C[1]}) translate(${HAT_C[0]} ${HAT_C[1]}) scale(${sx} ${sy}) translate(${-HAT_C[0]} ${-HAT_C[1]})`);
  }
  if(p<1){trickRaf=requestAnimationFrame(step)}
  else{trickRaf=0;resetHat();scheduleTrick(3200+Math.random()*800)}
 }
 trickRaf=requestAnimationFrame(step);
}
logo.style.cursor='pointer';
logo.addEventListener('pointerenter',()=>{hovering=true;clearTimeout(trickTimer)});
logo.addEventListener('pointermove',e=>{hovering=true;clearTimeout(trickTimer);const r=logo.getBoundingClientRect();ptr=[((e.clientX-r.left)/r.width-.5)*60,((e.clientY-r.top)/r.height-.5)*40];setHead()});
logo.addEventListener('pointerleave',()=>{hovering=false;ptr=[0,0];setHead();scheduleTrick(3500)});
logo.addEventListener('click',()=>{if(!done)return;if(trickRaf){cancelAnimationFrame(trickRaf);trickRaf=0;nod=0;resetHat()}runTrick()});
function go(){hero.querySelectorAll('.hv').forEach((el,i)=>el.style.transitionDelay=(i*95)+'ms');hero.classList.add('go')}
function finish(){done=true;logo.style.transform='none';logo.style.opacity=1;all.removeAttribute('transform');wl.removeAttribute('transform');wr.removeAttribute('transform');nod=0;setHead();eyes.forEach(e=>e.classList.add('on'));word.style.setProperty('--e','9999px');word.style.filter='none';trail.style.opacity=0;go();startIdleAlive();scheduleTrick(3400)}
function frame(el){
 const a=cl(el/T1,0,1),s=cl((el-T1)/(T2-T1),0,1),e=ez(s);
 const env=el<T1?Math.sin(a*Math.PI)*(.5+.5*a):Math.max(0,1-(el-T1)/600)*.5;
 const tx=-D*(1-e),lean=-2.8*Math.sin(2*Math.PI*e),wa=-12*eo(a)+732*e;
 logo.style.opacity=eo(cl(el/500,0,1));logo.style.transform=`translateX(${tx}px) scale(${.94+.06*eo(a)})`;
 all.setAttribute('transform',`translate(${Math.sin(el*.09)*5*env} ${Math.sin(el*.13)*3*env}) rotate(${lean} ${PV[0]} ${PV[1]})`);
 wl.setAttribute('transform',`rotate(${wa} ${WL[0]} ${WL[1]})`);wr.setAttribute('transform',`rotate(${wa} ${WR[0]} ${WR[1]})`);
 nod=-8*Math.sin(a*Math.PI)+4*Math.sin(2*Math.PI*e);setHead();
 if(el>350)logo.querySelectorAll('.rb-eye').forEach(x=>x.classList.add('on'));
 const edge=el<T1?-300:tx+D+L*.1;word.style.setProperty('--e',edge+'px');word.style.filter=`blur(${(1-e)*6}px)`;
 trail.style.width=Math.max(0,edge)+'px';trail.style.opacity=el<T1?0:.9;
 if(el>T1+500&&!hero.classList.contains('go'))go();
}
window.brandIntro=function(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){finish();return}
 (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{
  W=word.offsetWidth;L=logo.offsetWidth;D=W+(parseFloat(getComputedStyle(lock).columnGap)||20);
  trail.style.bottom=((lock.offsetHeight-logo.offsetHeight)/2+logo.offsetHeight*.05)+'px';
  let t0;(function loop(now){if(done)return;t0=t0||now;const el=now-t0;if(el>=T2+80)finish();else{frame(el);requestAnimationFrame(loop)}})(performance.now());
 });
 setTimeout(()=>{if(!done)finish()},8000);
};
})();
}
