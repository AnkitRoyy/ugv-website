import { useEffect, useRef, useState } from 'react';

export default function BotPage() {
  const swRef = useRef(null);
  const [canL, setCanL] = useState(false);
  const [canR, setCanR] = useState(false);

  useEffect(() => {
    const el = swRef.current;
    if (!el) return;
    const sync = () => {
      const l = el.scrollLeft > 4;
      const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setCanL(l);
      setCanR(r);
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    const mo = new MutationObserver(sync);
    mo.observe(el, { childList: true });
    return () => {
      el.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      mo.disconnect();
    };
  }, []);

  const nudge = (dir) => {
    swRef.current?.scrollBy({ left: dir * 150, behavior: 'smooth' });
  };

  return (
    <>
<section id="bot">
<div className="team-top"><a className="back mono" href="#/fleet">← Lineup</a><div className={`bot-sw-wrap${canL||canR?' has-ov':''}`}>{canL && <button type="button" className="sw-arr l" onClick={() => nudge(-1)} aria-label="Scroll vehicles left">‹</button>}<div className="mini-switch" id="bot-sw" ref={swRef}></div>{canR && <button type="button" className="sw-arr r" onClick={() => nudge(1)} aria-label="Scroll vehicles right">›</button>}</div></div>
<div className="mono" id="bot-k"></div><h2 className="t" id="bot-t" aria-live="polite" style={{"font":"500 clamp(40px,6vw,76px)/1 var(--sans)","letterSpacing":"-.05em","margin":"16px 0 56px"}}>Vehicle profile</h2>
<div className="bot-grid"><div id="bot-hero"></div>
<div className="bot-info"><p id="bot-d"></p><div className="specs" id="bot-s"></div>
<div className="cta"><a className="btn" id="bot-prev" href="#/fleet">← Previous</a><a className="btn p" id="bot-next" href="#/fleet">Next →</a></div></div></div></section>
    </>
  );
}
