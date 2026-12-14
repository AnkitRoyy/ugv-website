/* eslint-disable */
import { glide, glideState, scrollToTop } from '../lib/motion';
import { card, tilt } from '../lib/cards';
import { DEPTS } from '../data/people';
import { BLOGS as blogIndex } from '../data/blogs';
import { TMAP as TM, previewDept, cancelDeptSwitch } from './teams';
import { showBot, disposeBotModel } from './fleet';
const SOLO=['ugvc','isdc','igvc'];
let glideRaf1=0,glideRaf2=0;
export function normalizePath(path){
  if(!path)return '/';
  let p=String(path).replace(/^#/,'');
  if(!p.startsWith('/'))p='/'+p;
  if(p.length>1)p=p.replace(/\/+$/,'');
  return p||'/';
}
export function navigate(path,{replace=false}={}){
  const next=normalizePath(path);
  const cur=normalizePath(location.pathname);
  if(next!==cur){
    history[replace?'replaceState':'pushState'](null,'',next);
  }
  route();
  window.dispatchEvent(new CustomEvent('routechange'));
}
export function route(){const tk=document.getElementById('tk'),tt=document.getElementById('tt'),hd=document.getElementById('hd'),mm=document.getElementById('mm');
  cancelAnimationFrame(glideRaf1);cancelAnimationFrame(glideRaf2);glideRaf1=0;glideRaf2=0;
  cancelDeptSwitch();
  const raw=location.pathname.replace(/^\/+|\/+$/g,'');
  const activeSolo=document.body.classList.contains('pg')?document.querySelector('main > .site-page.solo.active'):null;
  const isdcYear=raw.match(/^isdc\/(2026|2027)$/);
  const bm=raw.match(/^bot\/(\d+)$/);
  if(!bm)disposeBotModel();
  const k= raw==='projects' ? 'show' : raw;
  const wasInMode=document.body.classList.contains('t')||document.body.classList.contains('b')||document.body.classList.contains('pg');
  document.body.classList.remove('t','b','pg');
  document.querySelectorAll('.site-page.active').forEach(x=>x.classList.remove('active'));
  const bl=raw.match(/^blogs\/([\w-]+)$/);
const soloId=SOLO.includes(raw)?raw:(isdcYear?'isdc':(bl&&blogIndex.some(b=>b.slug===bl[1])?'blog-'+bl[1]:''));
  const soloEl=soloId&&document.getElementById(soloId);
  if(soloEl){
    const sameSolo=activeSolo===soloEl;
    soloEl.classList.add('active');
    document.body.classList.add('pg');
    document.body.dataset.pg=bl?'blogs':raw;
    if(!sameSolo){
      scrollToTop();
    }
  }else if(bm){
    showBot(+bm[1]-1);
    document.body.classList.add('b');
    scrollToTop();
  }else if(TM[k]){
    previewDept(k);
    document.body.classList.add('t');
    tk.textContent='';
    tt.textContent=TM[k][0]+' team';
    document.getElementById('team').classList.remove('is-car');
    hd.innerHTML=DEPTS[k].heads.map(p=>card(p.name,p.role,'',p.image,p)).join('');
    mm.innerHTML=DEPTS[k].members.map(p=>card(p.name,p.role,'',p.image,p)).join('');
    document.querySelector('#team .gv').style.display='block';
    document.querySelectorAll('#team-mini-switch a').forEach(el=>el.classList.toggle('active',el.dataset.dept===k));
    scrollToTop();
  }else{
    const e=k?document.getElementById(k):null;
    if(wasInMode)scrollToTop();
    if(e){
      glideRaf1=requestAnimationFrame(()=>{
        glideRaf1=0;
        glideRaf2=requestAnimationFrame(()=>{
          glideRaf2=0;
          glide(e);
        });
      });
    }else if(!k&&route.n&&!wasInMode){
      glide(0);
    }
  }
  tilt();
}
export default function router() {
  if (window.__eng_router) return;
  window.__eng_router = 1;
  if (location.hash && location.hash.startsWith('#/')) {
    history.replaceState(null, '', normalizePath(location.hash.slice(1)));
  }
  previewDept('software');
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const a=e.target.closest&&e.target.closest('a[href]');
    if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
    if(glideState.on&&a.closest('nav')){e.preventDefault();return}
    const href=a.getAttribute('href');
    if(!href||(!href.startsWith('/')&&!href.startsWith('#/')))return;
    if(href.startsWith('//'))return;
    e.preventDefault();
    navigate(href);
  });
  addEventListener('popstate',()=>{route();window.dispatchEvent(new CustomEvent('routechange'));});
  route();route.n=1;
}
