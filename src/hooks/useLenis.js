import { useEffect } from 'react';
import Lenis from 'lenis';
import Snap from 'lenis/snap';
import { getSectionScrollTarget, glideState, setLenisInstance } from '../lib/motion';

export default function useLenis() {
  useEffect(() => {
    const smoothEase = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
    const lenis = new Lenis({
      autoRaf: true,
      anchors: false,
      lerp: 0.08,
      wheelMultiplier: 0.95,
      respectReducedMotion: true,
    });
    setLenisInstance(lenis);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileViewport = window.matchMedia('(max-width: 900px)');

    const snap = new Snap(lenis, {
      type: 'proximity',
      distanceThreshold: '35%',
      debounce: 180,
      duration: 0.85,
      easing: smoothEase,
    });

    let activeElements = [];
    let snapTargets = [];
    let isStandaloneMode = false;
    let lastDir = 0;

    const isStandalone = () =>
      document.body.classList.contains('pg')
      || document.body.classList.contains('t')
      || document.body.classList.contains('b');

    const syncSnapState = () => {
      if (reducedMotion.matches || mobileViewport.matches || isStandaloneMode || glideState.on || activeElements.length === 0) {
        snap.stop();
        return;
      }

      const scrollY = lenis.scroll;
      const viewH = window.innerHeight;
      const threshold = viewH * 0.35;

      const lastEl = activeElements[activeElements.length - 1];
      if (lastEl) {
        const lastBottom = lastEl.getBoundingClientRect().bottom + window.scrollY;
        if (scrollY > lastBottom - viewH + 16) {
          snap.stop();
          return;
        }
      }

      const hasDirectionalTarget = lastDir !== 0 && snapTargets.some((targetY) => (
        lastDir > 0
          ? targetY >= scrollY - 1 && targetY <= scrollY + threshold
          : targetY <= scrollY + 1 && targetY >= scrollY - threshold
      ));

      if (hasDirectionalTarget) {
        snap.start();
      } else {
        snap.stop();
      }
    };

    let removeSnapElements = () => {};
    const updateSnapElements = () => {
      lenis.resize();
      removeSnapElements();
      isStandaloneMode = isStandalone();
      if (isStandaloneMode) {
        activeElements = [];
        snapTargets = [];
        removeSnapElements = () => {};
        syncSnapState();
        return;
      }

      const elements = [...document.querySelectorAll('main > .hero, main > .sec, main > .site-page, main > .project-section')]
        .filter((element) => element.getBoundingClientRect().height > 0)
        .filter((element) => !element.classList.contains('solo'));

      activeElements = elements;
      snapTargets = elements.map((element) => getSectionScrollTarget(element));
      const removeElements = snapTargets.map((targetY) => snap.add(targetY));
      removeSnapElements = () => removeElements.forEach((remove) => remove());
      syncSnapState();
    };

    const updateReducedMotion = () => syncSnapState();
    const onVirtualScroll = ({ deltaY }) => {
      if (deltaY > 0) lastDir = 1;
      else if (deltaY < 0) lastDir = -1;
      syncSnapState();
    };
    reducedMotion.addEventListener('change', updateReducedMotion);
    lenis.on('virtual-scroll', onVirtualScroll);
    lenis.on('scroll', syncSnapState);

    let routeTimer;
    const updateRouteSnapElements = () => {
      clearTimeout(routeTimer);
      routeTimer = setTimeout(updateSnapElements, 0);
    };
    const mainEl = document.querySelector('main');
    const resizeObserver = mainEl && typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updateRouteSnapElements)
      : null;
    if (resizeObserver && mainEl) resizeObserver.observe(mainEl);
    updateSnapElements();
    window.addEventListener('hashchange', updateRouteSnapElements);
    window.addEventListener('routechange', updateRouteSnapElements);
    window.addEventListener('resize', updateRouteSnapElements);

    return () => {
      clearTimeout(routeTimer);
      resizeObserver?.disconnect();
      window.removeEventListener('hashchange', updateRouteSnapElements);
      window.removeEventListener('routechange', updateRouteSnapElements);
      window.removeEventListener('resize', updateRouteSnapElements);
      reducedMotion.removeEventListener('change', updateReducedMotion);
      lenis.off('virtual-scroll', onVirtualScroll);
      lenis.off('scroll', syncSnapState);
      removeSnapElements();
      snap.destroy();
      setLenisInstance(null);
      lenis.destroy();
    };
  }, []);
}
