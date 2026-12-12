import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VISUALS } from '../../data/visuals';
import LiquidGlassCarousel from './LiquidGlassCarousel';
import './Visuals.css';

const N = VISUALS.length;
const STEP_MS = 5600;

function canUseWebGL() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Visuals() {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [seen, setSeen] = useState(() => new Set([0, 1]));
  const root = useRef(null);
  const startX = useRef(null);
  const reduce = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const webglReady = useMemo(() => canUseWebGL() && !reduce.current, []);

  const go = useCallback((n) => setI(((n % N) + N) % N), []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.25 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    setSeen((s) => new Set([...s, i, (i + 1) % N, (i + N - 1) % N]));
  }, [i]);

  useEffect(() => {
    if (webglReady || hover || interacting || !onScreen || reduce.current) return undefined;
    const id = window.setInterval(() => {
      setI((prev) => (prev + 1) % N);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [webglReady, hover, interacting, onScreen]);

  const onKey = (e) => {
    if (e.key === 'ArrowRight') go(i + 1);
    else if (e.key === 'ArrowLeft') go(i - 1);
  };

  return (
    <section id="visuals" className="site-page">
      <div className="page-head">
        <div className="mono">Visual archive</div>
        <h1>Visuals</h1>
        <p>Engineering moments, captured in motion</p>
      </div>
      <div
        className="vs"
        ref={root}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Photo slideshow"
        onKeyDown={onKey}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <div
          className={`vs-stage${webglReady ? ' is-webgl' : ''}${interacting ? ' is-active' : ''}`}
          onPointerDown={webglReady ? undefined : (e) => { startX.current = e.clientX; }}
          onPointerUp={
            webglReady
              ? undefined
              : (e) => {
                  if (startX.current === null) return;
                  const dx = e.clientX - startX.current;
                  startX.current = null;
                  if (Math.abs(dx) > 45) go(i + (dx < 0 ? 1 : -1));
                }
          }
        >
          {webglReady ? (
            <LiquidGlassCarousel
              items={VISUALS}
              activeIndex={i}
              onActiveChange={setI}
              onInteractionChange={setInteracting}
              autoPlay={!hover}
            />
          ) : (
            VISUALS.map((v, k) => (
              <figure className={`vs-slide${k === i ? ' on' : ''}`} key={v.src} aria-hidden={k !== i}>
                {seen.has(k) && (
                  <>
                    <img className="vs-bg" src={v.src} alt="" aria-hidden="true" decoding="async" />
                    <img className="vs-fg" src={v.src} alt={v.cap} decoding="async" draggable="false" />
                  </>
                )}
              </figure>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
