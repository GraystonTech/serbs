/**
 * American Day: a tiny, original, explorable school town.
 * Renderer: Three.js (MIT), served locally; all meshes and artwork are original.
 * mountWorld returns immediately. `ready` resolves to "webgl" or "illustration".
 */

const PIN_ICONS = {
  home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
  school: '<path d="M3 21V7l9-4 9 4v14M1 21h22M9 21v-6h6v6M7 9h1m8 0h1M7 12h1m8 0h1"/>',
  diner: '<path d="M4 3v7c0 2 6 2 6 0V3M7 3v18M18 3c-4 3-4 9 0 9v9M18 3v9"/>',
  stadium: '<path d="M8 3h8v5a4 4 0 0 1-8 0zM8 5H4v3c0 3 2 4 5 4m7-7h4v3c0 3-2 4-5 4M12 12v6M8 21h8M9 18h6"/>',
};

const LOCATIONS = [
  { id: 'home', label: 'Your host home', short: 'Home', position: [-8.5, 3.1, -0.7], fallback: [17, 52], color: '#f5a664' },
  { id: 'school', label: 'Explore Ridgeway High', short: 'Ridgeway High', position: [-0.8, 7.5, -3.3], fallback: [48, 29], color: '#ffe58c' },
  { id: 'diner', label: 'Visit the diner', short: 'The diner', position: [6.5, 2.8, 6.0], fallback: [73, 68], color: '#ff947e' },
  { id: 'stadium', label: 'Discover game night', short: 'Game night', position: [8.2, 2.2, -4.4], fallback: [78, 42], color: '#9de0b9' },
];

const THEMES = {
  morning: { sky: '#d9f0eb', bottom: '#f1f5dd', sun: 0xffe7bd, ambient: 0xd0f0f0, power: 3.3, ambientPower: 2.25, windows: 0x9ed7d8 },
  afternoon: { sky: '#d4eceb', bottom: '#ecf0d0', sun: 0xffead5, ambient: 0xbde1ee, power: 3.6, ambientPower: 2.15, windows: 0x90c8d1 },
  evening: { sky: '#243b5f', bottom: '#996d87', sun: 0xffbd86, ambient: 0x7d92cb, power: 2.1, ambientPower: 2.1, windows: 0xffde8a },
};

/**
 * @param {HTMLElement} container
 * @param {{onSelect?: (location: string) => void, quality?: string, period?: string}} options
 */
export function mountWorld(container, options = {}) {
  if (!(container instanceof HTMLElement)) throw new TypeError('mountWorld needs a container element.');
  let disposed = false;
  let renderer;
  let scene;
  let camera;
  let frame = 0;
  let visible = true;
  let currentPeriod = THEMES[options.period] ? options.period : 'morning';
  let sun;
  let hemisphere;
  let windowMaterial;
  let time = 0;
  let previousTime = 0;
  let previousDrawTime = 0;
  let width = 1;
  let height = 1;
  let pointerX = 0;
  let pointerY = 0;
  let azimuth = 0.70;
  let targetAzimuth = 0.70;
  let dragging = false;
  let dragStart = 0;
  let dragBase = 0;
  let bus;
  let cloudGroups = [];
  let rafCallback = null;
  let redraw = () => {};
  const materialCache = new Map();
  const geometries = new Set();
  const textures = new Set();
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = media.matches;
  const root = document.createElement('div');
  root.className = 'american-day-world';
  root.style.cssText = 'position:relative;width:100%;height:100%;min-height:240px;overflow:hidden;isolation:isolate;touch-action:pan-y;border-radius:inherit;';
  const backdrop = document.createElement('div');
  backdrop.style.cssText = 'position:absolute;inset:0;transition:background 800ms ease;pointer-events:none;';
  const canvasHost = document.createElement('div');
  canvasHost.style.cssText = 'position:absolute;inset:0;';
  const fallback = document.createElement('div');
  fallback.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;';
  fallback.innerHTML = campusIllustration();
  const pins = document.createElement('div');
  pins.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  const hint = document.createElement('div');
  hint.className = 'world-caption';
  hint.textContent = 'BROOKFIELD · YOUR WORLD FOR A DAY';
  hint.style.cssText = 'position:absolute;bottom:13px;left:0;width:100%;text-align:center;font:600 12px/1.4 ui-sans-serif,system-ui,sans-serif;letter-spacing:.14em;color:#294d55;pointer-events:none;opacity:.65;';
  root.append(backdrop, fallback, canvasHost, pins, hint);
  container.append(root);

  const pinElements = LOCATIONS.map((location) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `world-hotspot world-hotspot-${location.id}`;
    button.setAttribute('aria-label', location.label);
    button.title = location.label;
    button.style.cssText = `position:absolute;left:${location.fallback[0]}%;top:${location.fallback[1]}%;transform:translate(-50%,-100%);display:flex;align-items:center;gap:5px;min-height:32px;padding:7px 10px;border:1px solid rgba(255,255,255,.8);border-radius:50px;background:${location.color};color:#16343e;box-shadow:0 4px 12px #14343e22;font:700 13px/1.1 ui-sans-serif,system-ui,sans-serif;white-space:nowrap;cursor:pointer;pointer-events:auto;transition:box-shadow 160ms,filter 160ms;`;
    button.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PIN_ICONS[location.id]}</svg><span>${location.short}</span>`;
    button.addEventListener('click', () => options.onSelect?.(location.id));
    button.addEventListener('focus', () => { button.style.boxShadow = '0 0 0 3px white,0 0 0 5px #16343e'; });
    button.addEventListener('blur', () => { button.style.boxShadow = '0 4px 12px #14343e22'; });
    pins.append(button);
    return button;
  });

  const period = (value) => {
    if (!THEMES[value] || disposed) return;
    currentPeriod = value;
    const theme = THEMES[value];
    backdrop.style.background = `radial-gradient(ellipse at 72% 10%, ${value === 'evening' ? '#efb89466' : '#fff8ddbb'} 0, transparent 45%),linear-gradient(180deg,${theme.sky},${theme.bottom})`;
    hint.style.color = value === 'evening' ? '#f7f1e4' : '#294d55';
    if (sun) { sun.color.setHex(theme.sun); sun.intensity = theme.power; }
    if (hemisphere) { hemisphere.color.setHex(theme.ambient); hemisphere.intensity = theme.ambientPower; }
    if (windowMaterial) { windowMaterial.color.setHex(theme.windows); windowMaterial.emissive.setHex(value === 'evening' ? 0xffaa40 : 0x000000); windowMaterial.emissiveIntensity = value === 'evening' ? 0.6 : 0; }
    redraw();
  };
  period(currentPeriod);

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }
  function start() {
    if (disposed || !visible || document.hidden || reducedMotion || !rafCallback || frame) return;
    frame = requestAnimationFrame(rafCallback);
  }
  function onVisibility() { document.hidden ? stop() : start(); }
  function onMotion(event) { reducedMotion = event.matches; if (reducedMotion) { stop(); redraw(); } else start(); }
  document.addEventListener('visibilitychange', onVisibility);
  media.addEventListener?.('change', onMotion);
  const intersection = typeof IntersectionObserver === 'function' ? new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible) { redraw(); start(); } else stop();
  }, { rootMargin: '70px' }) : null;
  intersection?.observe(root);

  function onPointerMove(event) {
    if (event.pointerType === 'touch' && !dragging) return;
    const rect = root.getBoundingClientRect();
    pointerX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / Math.max(rect.width, 1) * 2 - 1));
    pointerY = Math.max(-1, Math.min(1, (event.clientY - rect.top) / Math.max(rect.height, 1) * 2 - 1));
    if (dragging) targetAzimuth = Math.max(0.27, Math.min(1.15, dragBase + (event.clientX - dragStart) / Math.max(width, 1) * 1.6));
    if (reducedMotion) redraw();
  }
  function onPointerDown(event) {
    if (event.target.closest('button') || event.pointerType === 'touch') return;
    dragging = true;
    dragStart = event.clientX;
    dragBase = targetAzimuth;
    canvasHost.style.cursor = 'grabbing';
    root.setPointerCapture?.(event.pointerId);
  }
  function onPointerUp() { dragging = false; canvasHost.style.cursor = 'grab'; }
  function onPointerLeave() { pointerX = 0; pointerY = 0; if (!dragging && reducedMotion) redraw(); }
  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerdown', onPointerDown);
  root.addEventListener('pointerup', onPointerUp);
  root.addEventListener('pointercancel', onPointerUp);
  root.addEventListener('pointerleave', onPointerLeave);

  const resizeObserver = new ResizeObserver(() => { resize(); redraw(); });
  resizeObserver.observe(root);
  function resize() {
    const rect = root.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    if (!renderer || !camera) return;
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const vertical = Math.max(20.0, 33.0 / aspect);
    camera.left = -vertical * aspect / 2;
    camera.right = vertical * aspect / 2;
    camera.top = vertical / 2;
    camera.bottom = -vertical / 2;
    camera.updateProjectionMatrix();
    const compact = width < 430;
    pinElements.forEach((button) => {
      button.style.fontSize = compact ? '12px' : '13px';
      button.style.padding = compact ? '6px 8px' : '7px 10px';
    });
  }

  function onContextLost() {
    stop();
    rafCallback = null;
    redraw = () => {};
    canvasHost.style.display = 'none';
    fallback.hidden = false;
    fallback.style.display = 'flex';
    root.dataset.renderer = 'illustration';
    pinElements.forEach((button, i) => {
      button.style.left = `${LOCATIONS[i].fallback[0]}%`;
      button.style.top = `${LOCATIONS[i].fallback[1]}%`;
    });
  }

  const ready = initialize();

  async function initialize() {
    try {
      const T = await import('./vendor/three.module.js');
      if (disposed) return 'illustration';
      renderer = new T.WebGLRenderer({ antialias: options.quality !== 'low', alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.quality === 'low' ? 1 : 1.7));
      renderer.setClearColor(0x000000, 0);
      renderer.shadowMap.enabled = options.quality !== 'low';
      renderer.shadowMap.type = T.PCFShadowMap;
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
      renderer.domElement.setAttribute('role', 'img');
      renderer.domElement.setAttribute('aria-label', 'A miniature American town with Ridgeway High, a yellow school bus, a diner, a football field, and your host home. Use the labeled buttons to explore.');
      canvasHost.style.cursor = 'grab';
      renderer.domElement.addEventListener('webglcontextlost', onContextLost, { once: true });
      canvasHost.append(renderer.domElement);
      scene = new T.Scene();
      camera = new T.OrthographicCamera(-20, 20, 12, -12, 0.1, 120);
      hemisphere = new T.HemisphereLight(0xd0f0f0, 0x5f765d, 2.25);
      scene.add(hemisphere);
      sun = new T.DirectionalLight(0xffe7bd, 3.3);
      sun.position.set(-11, 22, 12);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 55 });
      sun.shadow.normalBias = 0.045;
      sun.shadow.bias = -0.00015;
      scene.add(sun);
      scene.add(new T.AmbientLight(0xffffff, 0.15));
      const world = new T.Group();
      scene.add(world);
      const mat = (color, extra = {}) => {
        const key = `${color}:${JSON.stringify(extra)}`;
        if (!materialCache.has(key)) materialCache.set(key, new T.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra }));
        return materialCache.get(key);
      };
      const geometry = (g) => { geometries.add(g); return g; };
      const boxGeometry = geometry(new T.BoxGeometry(1, 1, 1));
      const sphereGeometry = geometry(new T.IcosahedronGeometry(1, 1));
      const cylinderGeometry = geometry(new T.CylinderGeometry(1, 1, 1, 10));
      const coneGeometry = geometry(new T.ConeGeometry(1, 1, 7));
      const make = (geo, material, x, y, z, sx, sy, sz, parent = world) => {
        const mesh = new T.Mesh(geo, material);
        mesh.position.set(x, y, z);
        mesh.scale.set(sx, sy, sz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
      };
      const box = (x, y, z, w, h, d, color, parent = world) => make(boxGeometry, typeof color === 'number' || typeof color === 'string' ? mat(color) : color, x, y, z, w, h, d, parent);
      const orb = (x, y, z, r, color, parent = world, shape = [1, 1, 1]) => make(sphereGeometry, mat(color), x, y, z, r * shape[0], r * shape[1], r * shape[2], parent);
      const cylinder = (x, y, z, radius, h, color, parent = world) => make(cylinderGeometry, mat(color), x, y, z, radius, h, radius, parent);
      function roof(x, y, z, w, h, d, color, parent = world) {
        const shape = new T.Shape();
        shape.moveTo(-w / 2, 0); shape.lineTo(0, h); shape.lineTo(w / 2, 0); shape.closePath();
        const geo = geometry(new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }));
        const mesh = new T.Mesh(geo, mat(color));
        mesh.position.set(x, y, z - d / 2);
        mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh);
        return mesh;
      }
      function label(text, x, y, z, w, h, color = '#163a48', bg = '#fff2d5') {
        const canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = 128;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 768, 128);
        ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = 'bold 54px Arial, sans-serif'; ctx.fillText(text, 384, 69, 720);
        const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace; textures.add(texture);
        const material = new T.MeshStandardMaterial({ map: texture, roughness: 1, side: T.DoubleSide });
        materialCache.set(`label:${text}`, material);
        const plane = new T.Mesh(geometry(new T.PlaneGeometry(w, h)), material);
        plane.position.set(x, y, z); world.add(plane);
        return plane;
      }
      // A deliberately toy-like floating island, with layers and rounded corners.
      const islandShape = new T.Shape();
      const iw = 25.7, id = 18.6, r = 1.5;
      islandShape.moveTo(-iw / 2 + r, -id / 2);
      islandShape.lineTo(iw / 2 - r, -id / 2); islandShape.quadraticCurveTo(iw / 2, -id / 2, iw / 2, -id / 2 + r);
      islandShape.lineTo(iw / 2, id / 2 - r); islandShape.quadraticCurveTo(iw / 2, id / 2, iw / 2 - r, id / 2);
      islandShape.lineTo(-iw / 2 + r, id / 2); islandShape.quadraticCurveTo(-iw / 2, id / 2, -iw / 2, id / 2 - r);
      islandShape.lineTo(-iw / 2, -id / 2 + r); islandShape.quadraticCurveTo(-iw / 2, -id / 2, -iw / 2 + r, -id / 2);
      const islandGeo = geometry(new T.ExtrudeGeometry(islandShape, { depth: 0.95, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.24, bevelThickness: 0.16, curveSegments: 4 }));
      const island = new T.Mesh(islandGeo, mat(0x83ae8b)); island.rotation.x = -Math.PI / 2; island.position.y = -0.95; island.receiveShadow = true; island.castShadow = true; world.add(island);
      box(0, -0.08, 0, 24.2, 0.12, 17.4, 0xa6c68c);
      // Asphalt, warm sidewalks, dashed lane markers and crossing.
      box(0, 0.025, 4.0, 24.4, 0.1, 2.25, 0x6f8290);
      box(0, 0.05, 2.58, 24.1, 0.13, 0.56, 0xf3dfb7);
      box(0, 0.045, 5.43, 24.1, 0.13, 0.56, 0xf3dfb7);
      for (let x = -11; x <= 11; x += 1.65) box(x, 0.09, 4, 0.8, 0.013, 0.055, 0xffdf8b);
      for (let z = 3.22; z <= 4.8; z += 0.29) box(-0.8, 0.1, z, 1.55, 0.02, 0.15, 0xf8f6e8);
      box(-0.8, 0.06, 0.55, 2.2, 0.14, 3.7, 0xf3dfb7);
      // Main school and clock tower. Warm brick with many shaded window reveals.
      const brick = 0xe9a38c, cream = 0xf8e5c1, roofColor = 0x36545b;
      windowMaterial = mat(0x9ed7d8, { roughness: 0.4 });
      box(-0.8, 1.65, -3.2, 8.8, 3.25, 4.1, brick);
      box(-0.8, 0.28, -3.2, 9.1, 0.38, 4.36, cream);
      box(-0.8, 3.36, -3.2, 9.25, 0.22, 4.55, cream);
      roof(-0.8, 3.47, -3.2, 9.45, 1.0, 4.75, roofColor);
      for (const x of [-4.2, -2.85, 1.25, 2.6]) {
        for (const y of [1.12, 2.5]) {
          box(x, y, -1.125, 0.92, 0.99, 0.10, cream);
          box(x, y + 0.03, -1.061, 0.68, 0.73, 0.03, windowMaterial);
          box(x, y + 0.03, -1.038, 0.045, 0.73, 0.02, 0xf4ebcf);
          box(x, y - 0.1, -1.036, 0.68, 0.04, 0.02, 0xf4ebcf);
          box(x, y - 0.52, -1.02, 1.02, 0.11, 0.22, cream);
        }
      }
      for (const z of [-4.6, -3.2, -1.9]) {
        for (const y of [1.12, 2.5]) {
          box(3.65, y, z, 0.10, 0.99, 0.92, cream);
          box(3.71, y + 0.03, z, 0.03, 0.73, 0.68, windowMaterial);
        }
      }
      // Entry portico and steps.
      box(-0.8, 0.15, -0.46, 2.9, 0.2, 1.25, 0xedd5ac);
      box(-0.8, 0.33, -0.67, 2.55, 0.2, 1.0, 0xf7e5c0);
      box(-0.8, 1.0, -1.1, 1.5, 1.66, 0.14, 0x244a58);
      box(-0.8, 1.28, -1.01, 0.04, 1.14, 0.04, cream);
      for (const x of [-1.86, 0.26]) cylinder(x, 1.38, -0.67, 0.13, 2.1, cream);
      box(-0.8, 2.53, -0.6, 2.8, 0.2, 1.22, cream);
      roof(-0.8, 2.63, -0.6, 2.95, 0.6, 1.3, roofColor);
      label('RIDGEWAY HIGH', -0.8, 3.21, -0.755, 2.4, 0.39);
      // Tower with a real readable clock face.
      box(-0.8, 4.95, -3.5, 1.85, 3.2, 1.8, brick);
      box(-0.8, 5.0, -2.58, 1.91, 0.15, 0.15, cream);
      box(-0.8, 6.45, -3.5, 2.15, 0.22, 2.1, cream);
      roof(-0.8, 6.56, -3.5, 2.3, 1.0, 2.25, roofColor);
      const clock = cylinder(-0.8, 5.7, -2.54, 0.55, 0.08, cream); clock.rotation.x = Math.PI / 2;
      const hand1 = box(-0.8, 5.84, -2.48, 0.05, 0.32, 0.025, 0x294957); hand1.rotation.z = -0.05;
      const hand2 = box(-0.97, 5.7, -2.47, 0.38, 0.05, 0.025, 0x294957); hand2.rotation.z = 0.4;
      orb(-0.8, 5.7, -2.43, 0.06, 0x294957);
      // Football field, stripe pattern, end zones, stands and goal posts.
      box(8.15, 0.1, -3.6, 5.55, 0.22, 8.4, 0xb78766);
      box(8.15, 0.23, -3.6, 4.82, 0.1, 7.6, 0x529878);
      for (let i = 0; i < 8; i++) box(8.15, 0.29, -6.73 + i * 0.87, 4.6, 0.014, 0.78, i % 2 ? 0x69aa86 : 0x5b9f7b);
      for (let i = 0; i < 9; i++) box(8.15, 0.31, -7.1 + i * 0.87, 4.6, 0.015, 0.035, 0xd8ebd4);
      box(5.83, 0.31, -3.6, 0.035, 0.015, 7.0, 0xd8ebd4);
      box(10.47, 0.31, -3.6, 0.035, 0.015, 7.0, 0xd8ebd4);
      box(8.15, 0.31, -7.25, 4.6, 0.015, 0.52, 0x325663);
      box(8.15, 0.31, 0.04, 4.6, 0.015, 0.52, 0x325663);
      for (const z of [-7.65, 0.47]) {
        cylinder(8.15, 1.1, z, 0.045, 1.8, 0xffd075);
        box(8.15, 1.6, z, 1.55, 0.08, 0.08, 0xffd075);
        cylinder(7.4, 2.05, z, 0.045, 0.9, 0xffd075);
        cylinder(8.9, 2.05, z, 0.045, 0.9, 0xffd075);
      }
      for (let i = 0; i < 3; i++) box(11.3 + i * 0.28, 0.35 + i * 0.25, -3.65, 0.38, 0.15, 5.6, 0xf0d9ab);
      for (const z of [-6.6, -0.6]) {
        cylinder(11.8, 2.4, z, 0.045, 4.8, 0x5e727a);
        box(11.8, 4.8, z, 0.08, 0.4, 0.9, 0x45616c);
        box(11.74, 4.8, z, 0.08, 0.28, 0.76, 0xffe8b0);
      }
      // Host home and a little backyard.
      const home = new T.Group(); home.position.set(-8.5, 0, -0.7); world.add(home);
      box(0, 1.05, 0, 3.8, 2.0, 3.0, 0xf2c984, home);
      roof(0, 2.05, 0, 4.2, 1.35, 3.4, 0x7a655d, home);
      box(0, 0.7, 1.54, 0.75, 1.4, 0.12, 0x558d88, home);
      for (const x of [-1.1, 1.1]) { box(x, 1.28, 1.55, 0.8, 0.88, 0.10, 0xfff0ce, home); box(x, 1.28, 1.62, 0.6, 0.64, 0.05, windowMaterial, home); }
      box(0, 0.15, 1.83, 1.3, 0.24, 0.6, cream, home);
      box(-1.0, 2.95, -0.5, 0.48, 1.0, 0.5, 0xdb8a71, home);
      box(-8.5, 0.08, 1.85, 1.0, 0.1, 1.2, 0xf2dcb3);
      for (let i = 0; i < 8; i++) box(-10.5 + i * 0.55, 0.46, -3, 0.12, 0.9, 0.12, 0xf8e4be);
      box(-8.6, 0.56, -3, 4.15, 0.13, 0.1, 0xf8e4be);
      // Diner: coral walls, wide windows, striped awning, cherry roof sign.
      box(6.3, 1.0, 6.96, 4.8, 1.85, 2.65, 0xeb896f);
      box(6.3, 2.0, 6.96, 5.12, 0.25, 2.95, 0xfce0aa);
      box(6.3, 2.22, 6.96, 4.85, 0.2, 2.67, 0x4d7878);
      for (const x of [4.5, 5.4, 7.4, 8.25]) box(x, 1.12, 5.61, 0.7, 1.0, 0.07, windowMaterial);
      box(6.4, 0.9, 5.59, 0.75, 1.6, 0.12, 0x376372);
      for (let i = 0; i < 12; i++) {
        const stripe = box(3.96 + i * 0.43, 1.93, 5.34, 0.43, 0.09, 0.78, i % 2 ? 0xffedc6 : 0xdc6e5e);
        stripe.rotation.x = 0.18;
      }
      // The front of this building faces the middle of town.
      box(6.3, 2.68, 6.96, 3.42, 0.75, 0.14, 0xc65a54);
      label('SUNNY’S DINER', 6.3, 2.68, 7.04, 3.3, 0.63, '#fff1c8', '#c65a54');
      for (const x of [4.8, 6.3, 7.8]) {
        box(x, 1.05, 8.31, 1.14, 0.96, 0.08, 0xffe2ad);
        box(x, 1.05, 8.36, 0.97, 0.78, 0.03, windowMaterial);
      }
      // Picnic table, parasol and bike rack.
      cylinder(2.2, 0.45, 6.8, 0.05, 0.9, 0x6a6355);
      cylinder(2.2, 0.85, 6.8, 0.72, 0.12, 0xf1c277);
      cylinder(2.2, 1.65, 6.8, 0.035, 1.7, 0x6a6355);
      const parasol = make(coneGeometry, mat(0xee8d72), 2.2, 2.5, 6.8, 1.0, 0.42, 1.0);
      parasol.rotation.y = 0.22;
      for (const x of [1.28, 3.12]) box(x, 0.4, 6.8, 0.38, 0.13, 1.0, 0xf1c277);
      // Bus with mirror windows, black stripes, rotating tires and roof details.
      bus = new T.Group(); bus.position.set(-4.9, 0, 4.55); world.add(bus);
      box(0, 0.55, 0, 3.7, 0.7, 1.22, 0xf8bd4f, bus);
      box(-0.17, 1.2, 0, 3.3, 0.85, 1.17, 0xffcf5c, bus);
      box(-0.17, 1.66, 0, 3.4, 0.14, 1.2, 0xffd36a, bus);
      for (let i = 0; i < 6; i++) {
        for (const z of [-0.6, 0.6]) box(-1.5 + i * 0.48, 1.27, z, 0.36, 0.47, 0.025, 0x426473, bus);
      }
      box(1.53, 1.22, 0, 0.03, 0.56, 1.0, 0x476979, bus);
      box(1.78, 0.6, 0, 0.2, 0.16, 1.34, 0x4b6067, bus);
      for (const z of [-0.63, 0.63]) box(-0.1, 0.72, z, 3.15, 0.055, 0.025, 0x34474f, bus);
      for (const x of [-1.06, 1.07]) {
        for (const z of [-0.64, 0.64]) {
          const tire = cylinder(x, 0.36, z, 0.35, 0.15, 0x2e454b, bus); tire.rotation.x = Math.PI / 2;
          const hub = cylinder(x, 0.36, z * 1.13, 0.16, 0.02, 0x9caba6, bus); hub.rotation.x = Math.PI / 2;
        }
      }
      box(1.89, 0.86, -0.38, 0.03, 0.16, 0.22, 0xfff3bd, bus);
      box(1.89, 0.86, 0.38, 0.03, 0.16, 0.22, 0xfff3bd, bus);
      // A small bus-stop sign and two benches.
      cylinder(-3.3, 1.0, 2.4, 0.035, 2.0, 0x4c6871);
      box(-3.3, 1.9, 2.4, 0.6, 0.55, 0.08, 0x458b8c);
      for (const x of [-4.4, 2.8]) {
        box(x, 0.51, 0.64, 1.6, 0.1, 0.5, 0xba855f);
        box(x, 0.86, 0.45, 1.6, 0.55, 0.09, 0xba855f);
        for (const dx of [-0.6, 0.6]) box(x + dx, 0.28, 0.64, 0.09, 0.5, 0.42, 0x536d67);
      }
      // Landscaping: intentionally clustered, irregular and colorful.
      function tree(x, z, size = 1, color = 0x4c8d6c, pine = false) {
        cylinder(x, 0.6 * size, z, 0.12 * size, 1.2 * size, 0x90755a);
        if (pine) {
          make(coneGeometry, mat(color), x, 1.75 * size, z, 0.95 * size, 2.3 * size, 0.95 * size);
          make(coneGeometry, mat(color), x, 2.45 * size, z, 0.72 * size, 1.8 * size, 0.72 * size);
        } else {
          orb(x, 1.85 * size, z, 1.12 * size, color, world, [1, 1.18, 0.92]);
          orb(x - 0.45 * size, 1.57 * size, z + 0.08, 0.68 * size, color);
        }
      }
      [
        [-11, -6.1, 1.13, 0x4f8a70, true], [-9.4, -6.7, 0.95, 0x689974, true],
        [-6.6, -6.9, 0.85, 0xd7a365, false], [-3.8, -7.5, 0.8, 0x619b7b, true],
        [1.8, -7.25, 0.95, 0x538d74, true], [4.4, -6.9, 0.75, 0x7aab7f, false],
        [-11.0, 1.2, 0.8, 0xe1ae6e, false], [-6.0, 0.9, 0.74, 0x579c79, false],
        [-11.1, 6.7, 0.92, 0x5a9b7f, false], [-8.1, 7.5, 1.12, 0xdcaa6d, false],
        [-4.3, 7.5, 0.78, 0x639b74, true], [-0.3, 7.9, 0.75, 0x74a781, false],
        [10.2, 7.45, 0.7, 0x629a76, false], [11.2, 2.1, 0.7, 0xcda56c, false],
      ].forEach((args) => tree(...args));
      for (const [x, z] of [[-4.6, -0.5], [2.9, -0.5], [-9.6, 1.4], [4.9, 6.1], [-6.1, -4.6], [4.6, -7.1]]) orb(x, 0.34, z, 0.46, 0x5f9e72, world, [1.4, 0.7, 1]);
      // Original little people: no photos or external avatars.
      function person(x, z, shirt, skin = 0xc99772, scale = 1) {
        const group = new T.Group(); group.position.set(x, 0, z); group.scale.setScalar(scale); world.add(group);
        for (const dx of [-0.09, 0.09]) box(dx, 0.2, 0, 0.12, 0.34, 0.13, 0x37576a, group);
        cylinder(0, 0.52, 0, 0.19, 0.43, shirt, group);
        orb(0, 0.86, 0, 0.18, skin, group);
        orb(0, 0.99, -0.015, 0.18, 0x534c42, group, [1.03, 0.52, 1.03]);
        box(0, 0.54, -0.2, 0.28, 0.32, 0.15, 0x386c73, group);
        return group;
      }
      person(-1.1, 0.9, 0xec927b, 0xe1b188, 0.9);
      person(-0.3, 1.35, 0x7fadd0, 0x9b6b50, 0.95);
      person(-3.6, 2.3, 0xf4cd62, 0xc79470, 0.86);
      person(4.7, 2.1, 0x9cac82, 0xe3b998, 0.9);
      person(7.8, -3, 0xf3d05f, 0xb77d5c, 0.8);
      person(8.8, -4.6, 0xeee8cb, 0xd8aa8b, 0.8);
      // Soft floating clouds are geometry, never image downloads.
      for (const [x, y, z, scale] of [[-10, 8.5, -7.5, 1], [10, 10.5, -10, 1.1], [1, 10, -13, 0.75]]) {
        const cloud = new T.Group(); cloud.position.set(x, y, z); cloud.userData.baseX = x; world.add(cloud);
        const cloudMat = mat(0xffffff, { roughness: 1, transparent: true, opacity: 0.88, depthWrite: false });
        [[-0.8, 0, 0, 0.8], [0, 0.27, 0, 1], [0.85, 0, 0.05, 0.7]].forEach(([cx, cy, cz, cr]) => {
          const puff = make(sphereGeometry, cloudMat, cx * scale, cy * scale, cz, cr * scale, cr * 0.63 * scale, cr * 0.62 * scale, cloud);
          puff.castShadow = false; puff.receiveShadow = false;
        });
        cloudGroups.push(cloud);
      }
      const projected = new T.Vector3();
      redraw = () => {
        if (disposed || !renderer || !camera) return;
        azimuth = reducedMotion ? targetAzimuth : azimuth + (targetAzimuth - azimuth) * 0.07;
        const angle = azimuth + (reducedMotion || dragging ? 0 : pointerX * 0.018);
        camera.position.set(Math.sin(angle) * 38, 29 + (reducedMotion ? 0 : pointerY * 0.26), Math.cos(angle) * 38);
        camera.lookAt(0, 1.2, 0.2);
        camera.updateMatrixWorld();
        renderer.render(scene, camera);
        LOCATIONS.forEach((location, index) => {
          projected.set(...location.position).project(camera);
          const x = Math.min(width - 48, Math.max(48, (projected.x * 0.5 + 0.5) * width));
          const y = Math.max(36, (-projected.y * 0.5 + 0.5) * height);
          pinElements[index].style.left = `${x}px`;
          pinElements[index].style.top = `${y}px`;
        });
      };
      rafCallback = (timestamp) => {
        frame = 0;
        if (disposed || !visible || document.hidden || reducedMotion) return;
        if (timestamp - previousDrawTime < 32) { start(); return; }
        previousDrawTime = timestamp;
        const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.05) : 0;
        previousTime = timestamp;
        time += delta;
        // Gentle motion: the parked bus idles, clouds drift, the camera follows the pointer.
        bus.position.y = Math.sin(time * 1.8) * 0.012;
        bus.position.x = -4.9 + Math.sin(time * 0.08) * 0.48;
        cloudGroups.forEach((cloud, i) => { cloud.position.x = cloud.userData.baseX + Math.sin(time * 0.075 + i) * 0.5; });
        redraw();
        start();
      };
      resize();
      period(currentPeriod);
      redraw();
      fallback.hidden = true;
      fallback.style.display = 'none';
      root.dataset.renderer = 'webgl';
      start();
      return 'webgl';
    } catch (error) {
      // Every location remains usable even if WebGL is disabled or the GPU is lost.
      renderer?.dispose();
      renderer = null;
      canvasHost.replaceChildren();
      fallback.hidden = false;
      fallback.style.display = 'flex';
      root.dataset.renderer = 'illustration';
      pinElements.forEach((button, i) => { button.style.left = `${LOCATIONS[i].fallback[0]}%`; button.style.top = `${LOCATIONS[i].fallback[1]}%`; });
      options.onFallback?.(error);
      return 'illustration';
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    intersection?.disconnect();
    resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    media.removeEventListener?.('change', onMotion);
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerdown', onPointerDown);
    root.removeEventListener('pointerup', onPointerUp);
    root.removeEventListener('pointercancel', onPointerUp);
    root.removeEventListener('pointerleave', onPointerLeave);
    geometries.forEach((geometry) => geometry.dispose());
    textures.forEach((texture) => texture.dispose());
    materialCache.forEach((material) => material.dispose());
    renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);
    renderer?.dispose();
    renderer?.forceContextLoss();
    scene?.clear();
    cloudGroups = [];
    root.remove();
  }

  return { ready, dispose, setPeriod: period };
}

function campusIllustration() {
  // Deterministic SVG fallback. Actual game controls are separate accessible buttons.
  return `<svg viewBox="0 0 900 560" role="img" aria-label="Illustrated Brookfield, with a school, a yellow bus, a home, a diner, and a playing field" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;max-height:100%">
  <defs><linearGradient id="ad-ground" x2="0" y2="1"><stop stop-color="#afd0a0"/><stop offset="1" stop-color="#80ab88"/></linearGradient><linearGradient id="ad-roof" x2="0" y2="1"><stop stop-color="#43676a"/><stop offset="1" stop-color="#294f56"/></linearGradient><filter id="ad-shadow"><feDropShadow dx="0" dy="15" stdDeviation="12" flood-color="#426864" flood-opacity=".18"/></filter></defs>
  <g fill="#fff" opacity=".8"><ellipse cx="188" cy="104" rx="48" ry="15"/><ellipse cx="207" cy="93" rx="26" ry="22"/><ellipse cx="684" cy="78" rx="58" ry="16"/><ellipse cx="670" cy="63" rx="30" ry="24"/></g>
  <g filter="url(#ad-shadow)"><path d="M95 300 410 160 819 302 505 498 95 354Z" fill="#719a7d"/><path d="m95 300 315-140 409 142-314 165Z" fill="url(#ad-ground)"/><path d="m139 327 300-141 30 12-294 146Z" fill="#e8d9b2"/><path d="m170 375 321-151 255 92-318 162Z" fill="#7b8d98"/><path d="m196 385 312-149" stroke="#ffe3a2" stroke-width="4" stroke-dasharray="13 12"/></g>
  <g><path d="m567 263 110-53 110 41-110 63Z" fill="#c59878"/><path d="m576 261 101-45 99 37-100 54Z" fill="#64a583"/><path d="m588 264 88-39 87 31-87 46Z" fill="none" stroke="#e1eed4" stroke-width="2"/><path d="m607 249 88 34m-67-43 88 33m-66-43 87 32m-111-8 88 33" stroke="#d6e9ca" stroke-width="2"/><path d="M581 269v-37m-13 4 26-12m-26 12v-17m26 5v-17M777 255v-37m-13 3 26-12m-26 12v-17m26 5v-17" fill="none" stroke="#ffdc88" stroke-width="4"/></g>
  <g><path d="m280 226 173-69 125 43v123l-172 74-126-51Z" fill="#d38b75"/><path d="m280 226 126 47v124l-126-51Z" fill="#e8a58e"/><path d="m406 273 172-73v123l-172 74Z" fill="#d9977e"/><path d="m269 224 183-78 139 51-184 83Z" fill="url(#ad-roof)"/><path d="m269 224 83-117 100 39Z" fill="#466e71"/><path d="m352 107 135 44 104 46-139-51Z" fill="#5d8180"/><path d="m281 317 125 50 172-73v12l-172 74-125-50Z" fill="#f7dfb2"/>
  <g fill="#f9e4bc"><path d="m296 246 22 8v31l-22-8Zm39 15 22 8v31l-22-8Zm39 15 20 7v31l-20-8Zm-78 28 22 8v30l-22-8Zm39 15 22 8v30l-22-8Z"/><path d="m430 278 23-10v31l-23 10Zm42-18 23-10v31l-23 10Zm43-18 23-10v31l-23 10Zm-85 79 23-10v31l-23 10Zm85-36 23-10v31l-23 10Z"/></g><g fill="#8ac7cd"><path d="m300 252 14 5v20l-14-5Zm39 15 14 5v20l-14-5Zm39 15 12 4v20l-12-5Zm-78 28 14 5v20l-14-5Zm39 15 14 5v20l-14-5Z"/><path d="m434 281 15-6v22l-15 6Zm42-18 15-6v22l-15 6Zm43-18 15-6v22l-15 6Zm-85 79 15-6v22l-15 6Zm85-36 15-6v22l-15 6Z"/></g>
  <path d="m467 316 34-15v58l-34 15Z" fill="#315b68"/><path d="m453 318 61-25 13 8-62 27Z" fill="#f9e3b4"/><path d="m459 320 5-2v48l-5 2m46-69 5-2v49l-5 2" stroke="#fce9c3" stroke-width="6"/>
  <path d="m391 193 42-19 38 14v-83l-38-14-42 18Z" fill="#e0a083"/><path d="m433 174 38 14v-83l-38-14Z" fill="#c88b72"/><path d="m385 108 48-67 43 65-43-15Z" fill="#315b62"/><path d="m385 108 48-67v50Z" fill="#487178"/><ellipse cx="415" cy="139" rx="15" ry="20" transform="rotate(12 415 139)" fill="#ffe9b7"/><path d="M415 127v13l-10 6" stroke="#365660" stroke-width="3" fill="none"/>
  </g>
  <g><path d="m136 288 64-28 69 26v65l-65 32-68-31Z" fill="#efc98e"/><path d="m204 383 65-32v-65l-65 30Z" fill="#dfaf74"/><path d="m126 286 43-57 111 53-76 34Z" fill="#7e7067"/><path d="m169 229 75-30 36 83Z" fill="#625e5c"/><path d="m159 310 21 9v26l-21-9m61-15 20-9v26l-20 9" fill="#8ec9ca"/><path d="m187 332 17 7v44l-17-8" fill="#568c89"/></g>
  <g><path d="m576 375 94-48 90 35v68l-93 52-91-38Z" fill="#e78f7d"/><path d="m667 414 93-52v68l-93 52Z" fill="#cf7668"/><path d="m568 373 103-54 100 41-103 58Z" fill="#396b70"/><path d="m576 390 91 38 93-54v-12l-93 52-91-39Z" fill="#ffe5b6"/><path d="m590 403 24 10v27l-24-10m34-13 26 11v27l-26-11m58-3 24-13v27l-24 14m34-48 23-13v27l-23 13" fill="#9fd1cb"/><path d="m600 357 65 24v29l-65-25Z" fill="#cb6256"/><text x="609" y="378" font-size="12" font-family="Arial,sans-serif" font-weight="bold" fill="#ffecbb" transform="skewY(20)">DINER</text></g>
  <g transform="translate(250 350)"><path d="m0 0 97-42 48 17v48L49 68 0 48Z" fill="#f3b949"/><path d="m0 0 97-42 48 17-96 45Z" fill="#ffda73"/><path d="m49 20 96-45v30L49 50Z" fill="#f6c54e"/><path d="m57 22 13-6v15l-13 7m18-25 13-6v15l-13 7m18-25 13-6v15l-13 7m18-25 13-6v15l-13 7" fill="#426777"/><path d="m7 8 32 12v22L7 29Z" fill="#426777"/><ellipse cx="65" cy="56" rx="10" ry="13" fill="#34515a"/><ellipse cx="128" cy="27" rx="10" ry="13" fill="#34515a"/><ellipse cx="65" cy="56" rx="4" ry="6" fill="#b8c2b6"/><ellipse cx="128" cy="27" rx="4" ry="6" fill="#b8c2b6"/></g>
  <g stroke="#8b7355" stroke-width="6"><path d="M165 227v-45m48 35v-64m-96 152v-55m46 181v-53m370-171v-54m233 164v-40m-45 209v-40"/></g><g fill="#639776"><circle cx="165" cy="178" r="25"/><circle cx="212" cy="150" r="29"/><circle cx="117" cy="249" r="21"/><circle cx="533" cy="150" r="25"/><circle cx="766" cy="262" r="22"/><circle cx="721" cy="423" r="24"/></g><g fill="#d6aa6d"><circle cx="163" cy="373" r="27"/><circle cx="562" cy="161" r="19"/></g>
  </svg>`;
}
