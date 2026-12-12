import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const CARD_VERTEX_SHADER = /* glsl */ `
  uniform float uActivity;
  uniform float uVelocity;
  uniform float uCardOffset;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying float vDepthShade;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Subtle velocity-driven bend during drag / scroll
    float wave = sin(uv.y * 3.14159265) * clamp(uVelocity * 0.016, -0.07, 0.07);
    pos.x += wave;
    pos.z += abs(wave) * 0.1;

    // Gentle 3D parallax tilt on hover
    pos.z += (uv.x - 0.5) * uPointer.x * 0.04 - (uv.y - 0.5) * uPointer.y * 0.04;

    vDepthShade = clamp(1.0 - abs(uCardOffset) * 0.11, 0.55, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CARD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uTexScale;
  uniform vec2 uCardSize;
  uniform float uRadius;
  uniform float uLoaded;
  uniform float uFocus;
  uniform float uLightTheme;
  varying vec2 vUv;
  varying float vDepthShade;

  float sdRoundRect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uCardSize;
    float d = sdRoundRect(p, uCardSize * 0.5, uRadius);
    float aa = 0.012;
    float alpha = 1.0 - smoothstep(-aa, aa, d);
    if (alpha < 0.005) discard;

    vec2 texUv = (vUv - 0.5) * uTexScale + 0.5;
    vec3 imgCol = texture2D(uMap, texUv).rgb;

    vec3 placeholder = mix(vec3(0.08, 0.09, 0.11), vec3(0.84, 0.87, 0.91), uLightTheme);
    vec3 col = mix(placeholder, imgCol, uLoaded);

    float dim = mix(0.76, 1.0, vDepthShade * mix(0.8, 1.0, uFocus));
    col *= dim;

    // Subtle hairline edge like Screenshot 2
    float border = smoothstep(0.016, 0.0, abs(d + 0.005));
    vec3 borderCol = mix(vec3(0.85, 0.88, 0.93), vec3(0.22, 0.26, 0.32), uLightTheme);
    col = mix(col, borderCol, border * (0.16 + uFocus * 0.18));

    gl_FragColor = vec4(col, alpha);
  }
`;

const LENS_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Osmo-style wide optical glass lens:
// Center stays crisp and flat; outer edges flare smoothly upward/downward with subtle dispersion & blur.
// Dragging/scrolling amplifies the liquid refraction and scales cards down.
const LENS_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uSceneTex;
  uniform vec2 uResolution;
  uniform float uActivity;
  uniform float uVelocity;
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec2 vUv;

  vec4 sampleEdgeBlur(vec2 uv, float blurAmt) {
    if (blurAmt < 0.0003) {
      return texture2D(uSceneTex, clamp(uv, 0.001, 0.999));
    }
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 o = vec2(blurAmt / aspect, blurAmt);
    vec4 s = texture2D(uSceneTex, clamp(uv, 0.001, 0.999)) * 0.36;
    s += texture2D(uSceneTex, clamp(uv + vec2( o.x,  o.y), 0.001, 0.999)) * 0.16;
    s += texture2D(uSceneTex, clamp(uv + vec2(-o.x,  o.y), 0.001, 0.999)) * 0.16;
    s += texture2D(uSceneTex, clamp(uv + vec2( o.x, -o.y), 0.001, 0.999)) * 0.16;
    s += texture2D(uSceneTex, clamp(uv + vec2(-o.x, -o.y), 0.001, 0.999)) * 0.16;
    return s;
  }

  void main() {
    vec2 center = vec2(0.5) + uPointer * 0.01;
    vec2 delta = vUv - center;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2(delta.x * aspect, delta.y);

    // Monotonic outward stretch from center to screen edge (zero S-curve / inward roll)
    float hx = abs(delta.x) * 2.0; // 0 at center, 1 at left/right viewport edge
    float t = clamp((hx - 0.32) / 0.68, 0.0, 1.0);
    float stretch = pow(t, 2.2);

    float motion = clamp(uActivity, 0.0, 1.0);
    float velNorm = clamp(uVelocity * 0.05, -1.0, 1.0);

    // Monotonic flare that pulls monotonically outward toward the sides of the screen
    float curveY = 1.0 / (1.0 + stretch * (0.34 + motion * 0.22));
    float curveX = 1.0 / (1.0 + stretch * (0.07 + motion * 0.07));

    // Light liquid ripple during active drag / scroll
    float ripple = sin(p.x * 3.8 - uTime * 3.2 + p.y * 1.8) * motion * 0.002;

    vec2 refractUv = vec2(
      center.x + delta.x * curveX + velNorm * 0.004 * stretch,
      center.y + delta.y * curveY + ripple
    );

    // Very light chromatic dispersion & soft blur at the outer edges
    float dispAmt = stretch * (0.0012 + motion * 0.0022);
    vec2 dispDir = normalize(delta + vec2(0.0001, 0.0)) * dispAmt;
    float blurAmt = stretch * (0.0008 + motion * 0.0014);

    vec4 sR = sampleEdgeBlur(refractUv + dispDir, blurAmt);
    vec4 sG = sampleEdgeBlur(refractUv, blurAmt);
    vec4 sB = sampleEdgeBlur(refractUv - dispDir, blurAmt);

    vec3 col = vec3(sR.r, sG.g, sB.b);
    float alpha = max(sG.a, max(sR.a, sB.a));

    gl_FragColor = vec4(col, alpha);
  }
`;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const wrapDelta = (delta, total) => {
  if (!total) return 0;
  return ((((delta % total) + total + total * 0.5) % total) - total * 0.5);
};

export default function LiquidGlassCarousel({
  items,
  activeIndex,
  onActiveChange,
  onInteractionChange,
  autoPlay = true,
}) {
  const hostRef = useRef(null);
  const stateRef = useRef({
    activeIndex,
    onActiveChange,
    onInteractionChange,
    autoPlay,
    jumpToIndex: null,
  });

  stateRef.current.activeIndex = activeIndex;
  stateRef.current.onActiveChange = onActiveChange;
  stateRef.current.onInteractionChange = onInteractionChange;
  stateRef.current.autoPlay = autoPlay;

  useEffect(() => {
    const fn = stateRef.current.jumpToIndex;
    if (fn) fn(activeIndex);
  }, [activeIndex]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !items.length) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    if (!renderer.getContext()) {
      renderer.dispose();
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.domElement.className = 'vs-gl-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const cardScene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0, 0, 5.4);

    const postScene = new THREE.Scene();
    const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderTarget = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: true,
    });

    const baseHeight = 2.15;
    const cardGap = 0.15;
    const cardGeometry = new THREE.PlaneGeometry(1, 1, 24, 16);
    const texLoader = new THREE.TextureLoader();
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

    const cards = [];
    const slotPositions = [];
    let trackCursor = 0;

    items.forEach((item, index) => {
      const imgAspect = item.w && item.h ? item.w / item.h : 1.33;
      const cardAspect = clamp(imgAspect, 0.72, 1.42);
      const cardW = baseHeight * cardAspect;
      const cardH = baseHeight;
      const texScale =
        imgAspect > cardAspect
          ? new THREE.Vector2(cardAspect / imgAspect, 1)
          : new THREE.Vector2(1, imgAspect / cardAspect);

      slotPositions.push(trackCursor + cardW * 0.5);
      trackCursor += cardW + cardGap;

      const placeholder = new THREE.DataTexture(new Uint8Array([18, 20, 26, 255]), 1, 1);
      placeholder.needsUpdate = true;

      const material = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: true,
        uniforms: {
          uMap: { value: placeholder },
          uTexScale: { value: texScale },
          uCardSize: { value: new THREE.Vector2(cardW, cardH) },
          uRadius: { value: 0.18 },
          uLoaded: { value: 0 },
          uFocus: { value: index === stateRef.current.activeIndex ? 1 : 0 },
          uActivity: { value: 0 },
          uVelocity: { value: 0 },
          uCardOffset: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uLightTheme: { value: 0 },
        },
      });

      const mesh = new THREE.Mesh(cardGeometry, material);
      mesh.scale.set(cardW, cardH, 1);
      mesh.userData = { index, cardW, cardH, placeholder, texture: null };
      cardScene.add(mesh);
      cards.push(mesh);

      texLoader.load(
        item.src,
        (tex) => {
          tex.colorSpace = THREE.NoColorSpace;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = maxAnisotropy;
          tex.needsUpdate = true;
          mesh.userData.texture = tex;
          material.uniforms.uMap.value = tex;
          material.uniforms.uLoaded.value = 1;
        },
        undefined,
        () => {}
      );
    });

    const totalTrackLength = trackCursor;

    const lensMaterial = new THREE.ShaderMaterial({
      vertexShader: LENS_VERTEX_SHADER,
      fragmentShader: LENS_FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSceneTex: { value: renderTarget.texture },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uActivity: { value: 0 },
        uVelocity: { value: 0 },
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });

    const postGeo = new THREE.PlaneGeometry(2, 2);
    const postQuad = new THREE.Mesh(postGeo, lensMaterial);
    postScene.add(postQuad);

    const initialIndex = stateRef.current.activeIndex;
    let scrollPos = slotPositions[clamp(initialIndex, 0, items.length - 1)] || 0;
    let targetPos = scrollPos;
    let velocity = 0;
    let activity = 0;
    let driftSpeed = 0;
    let isDragging = false;
    let isHovering = false;
    let isWheeling = false;
    let dragDistance = 0;
    let lastClientX = 0;
    let lastReportedIndex = initialIndex;
    let snapTimer = 0;
    let wheelTimer = 0;
    let onScreen = true;
    let rafId = 0;
    let lastTime = performance.now();
    let stageWidth = 1200;
    let stageHeight = 480;

    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerCurrent = new THREE.Vector2(0, 0);

    const findNearestIndex = (pos) => {
      let best = 0;
      let bestDist = Infinity;
      for (let k = 0; k < slotPositions.length; k += 1) {
        const d = Math.abs(wrapDelta(slotPositions[k] - pos, totalTrackLength));
        if (d < bestDist) {
          bestDist = d;
          best = k;
        }
      }
      return best;
    };

    const snapToNearest = () => {
      const idx = findNearestIndex(targetPos);
      targetPos = scrollPos + wrapDelta(slotPositions[idx] - scrollPos, totalTrackLength);
      if (idx !== lastReportedIndex) {
        lastReportedIndex = idx;
        stateRef.current.onActiveChange?.(idx);
      }
    };

    stateRef.current.jumpToIndex = (nextIdx) => {
      if (isDragging) return;
      const safeIdx = ((nextIdx % items.length) + items.length) % items.length;
      if (safeIdx === lastReportedIndex) return;
      lastReportedIndex = safeIdx;
      const delta = wrapDelta(slotPositions[safeIdx] - scrollPos, totalTrackLength);
      targetPos = scrollPos + delta;
    };

    const syncSize = () => {
      const rect = host.getBoundingClientRect();
      stageWidth = Math.max(1, rect.width);
      stageHeight = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(stageWidth, stageHeight, false);
      renderTarget.setSize(Math.max(1, Math.round(stageWidth * dpr)), Math.max(1, Math.round(stageHeight * dpr)));
      const aspect = stageWidth / stageHeight;
      camera.aspect = aspect;
      camera.position.z = aspect < 1.25 ? 5.4 / clamp(aspect / 1.25, 0.56, 1) : 5.4;
      camera.updateProjectionMatrix();
      lensMaterial.uniforms.uResolution.value.set(stageWidth * dpr, stageHeight * dpr);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(render);
        }
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const setInteracting = (active) => {
      stateRef.current.onInteractionChange?.(active);
    };

    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      dragDistance = 0;
      lastClientX = e.clientX;
      window.clearTimeout(snapTimer);
      host.setPointerCapture?.(e.pointerId);
      host.classList.add('is-dragging');
      setInteracting(true);
    };

    const onPointerMove = (e) => {
      const rect = host.getBoundingClientRect();
      pointerTarget.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1)
      );
      if (!isDragging) return;
      const dx = e.clientX - lastClientX;
      lastClientX = e.clientX;
      dragDistance += Math.abs(dx);
      const worldPerPx = (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(stageHeight, 1);
      const deltaWorld = -dx * worldPerPx * 1.15;
      targetPos += deltaWorld;
      velocity = velocity * 0.45 + deltaWorld * 24;
    };

    const finishDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      host.classList.remove('is-dragging');
      if (host.hasPointerCapture?.(e.pointerId)) {
        host.releasePointerCapture(e.pointerId);
      }

      if (dragDistance < 6) {
        const rect = host.getBoundingClientRect();
        const ndcX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        const ndcY = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
        const hits = raycaster.intersectObjects(cards, false);
        if (hits.length) {
          const hitIdx = hits[0].object.userData.index;
          if (hitIdx !== lastReportedIndex) {
            lastReportedIndex = hitIdx;
            targetPos = scrollPos + wrapDelta(slotPositions[hitIdx] - scrollPos, totalTrackLength);
            stateRef.current.onActiveChange?.(hitIdx);
          }
        }
        setInteracting(false);
        return;
      }

      targetPos += velocity * 0.12;
      snapTimer = window.setTimeout(() => {
        snapToNearest();
        setInteracting(false);
      }, 90);
    };

    const onPointerEnter = () => {
      isHovering = true;
    };

    const onPointerLeave = () => {
      isHovering = false;
      pointerTarget.set(0, 0);
    };

    const onWheel = (e) => {
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horiz) return;
      e.preventDefault();
      isWheeling = true;
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const worldDelta = raw * 0.0052;
      targetPos += worldDelta;
      velocity = clamp(velocity + worldDelta * 14, -18, 18);
      setInteracting(true);
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        isWheeling = false;
        snapToNearest();
        setInteracting(false);
      }, 150);
    };

    host.addEventListener('pointerdown', onPointerDown);
    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('pointerup', finishDrag);
    host.addEventListener('pointercancel', finishDrag);
    host.addEventListener('pointerenter', onPointerEnter);
    host.addEventListener('pointerleave', onPointerLeave);
    host.addEventListener('wheel', onWheel, { passive: false });

    const render = (now) => {
      if (!onScreen) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const wantDrift = stateRef.current.autoPlay && !isDragging && !isHovering && !isWheeling ? 0.24 : 0;
      driftSpeed += (wantDrift - driftSpeed) * (1 - Math.exp(-dt * 4.2));
      if (driftSpeed > 0.001) {
        targetPos += dt * driftSpeed;
      }

      const prevScroll = scrollPos;
      const followRate = isDragging ? 20 : 6.4;
      scrollPos += (targetPos - scrollPos) * (1 - Math.exp(-dt * followRate));
      const instantVel = (scrollPos - prevScroll) / dt;
      velocity += (instantVel - velocity) * (1 - Math.exp(-dt * 8.5));

      const fastMotion = Math.max(0, Math.abs(velocity) - 0.35);
      const targetActivity = isDragging
        ? clamp(0.66 + Math.abs(velocity) * 0.07, 0.62, 1)
        : clamp(fastMotion * 0.15, 0, 1);
      activity += (targetActivity - activity) * (1 - Math.exp(-dt * (targetActivity > activity ? 10 : 4.5)));

      pointerCurrent.lerp(pointerTarget, 1 - Math.exp(-dt * 6.0));
      const isLight = document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0;

      const nearest = findNearestIndex(scrollPos);
      if (nearest !== lastReportedIndex && Math.abs(velocity) > 0.05) {
        lastReportedIndex = nearest;
        stateRef.current.onActiveChange?.(nearest);
      }

      // Scale cards down smoothly during drag / scroll
      const globalScale = 1 - activity * 0.13;

      for (let k = 0; k < cards.length; k += 1) {
        const mesh = cards[k];
        const dx = wrapDelta(slotPositions[k] - scrollPos, totalTrackLength);
        const absDx = Math.abs(dx);
        const focus = clamp(1 - absDx / 2.2, 0, 1);
        const floatY = Math.sin(now * 0.00085 + k * 0.85) * 0.032 * (1 - activity * 0.5);

        mesh.position.set(dx * (1 - activity * 0.025), floatY, -activity * 0.28 + focus * 0.06);
        mesh.rotation.y = clamp(velocity * 0.012, -0.22, 0.22);
        mesh.rotation.x = pointerCurrent.y * 0.025 * focus;

        const cardScale = globalScale * (0.94 + focus * 0.06);
        mesh.scale.set(mesh.userData.cardW * cardScale, mesh.userData.cardH * cardScale, 1);

        const u = mesh.material.uniforms;
        u.uActivity.value = activity;
        u.uVelocity.value = velocity;
        u.uCardOffset.value = dx;
        u.uFocus.value = focus;
        u.uPointer.value.copy(pointerCurrent);
        u.uLightTheme.value = isLight;
      }

      const lu = lensMaterial.uniforms;
      lu.uActivity.value = activity;
      lu.uVelocity.value = velocity;
      lu.uTime.value = now * 0.001;
      lu.uPointer.value.copy(pointerCurrent);

      renderer.setRenderTarget(renderTarget);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(cardScene, camera);

      renderer.setRenderTarget(null);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(postScene, postCamera);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(snapTimer);
      window.clearTimeout(wheelTimer);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerup', finishDrag);
      host.removeEventListener('pointercancel', finishDrag);
      host.removeEventListener('pointerenter', onPointerEnter);
      host.removeEventListener('pointerleave', onPointerLeave);
      host.removeEventListener('wheel', onWheel);

      cards.forEach((mesh) => {
        mesh.material.dispose();
        mesh.userData.placeholder.dispose();
        mesh.userData.texture?.dispose();
      });
      cardGeometry.dispose();
      postGeo.dispose();
      lensMaterial.dispose();
      renderTarget.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [items]);

  return <div className="vs-gl-host" ref={hostRef} />;
}
