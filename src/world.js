/**
 * American Day: a tiny, original, explorable school town.
 * Renderer: Three.js (MIT), served locally; all meshes and artwork are original.
 * mountWorld returns immediately. `ready` resolves to "webgl" or "illustration".
 */

const PIN_ICONS = {
  home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
  school: '<path d="M3 21V7l9-4 9 4v14M1 21h22M9 21v-6h6v6M7 9h1m8 0h1M7 12h1m8 0h1"/>',
  lab: '<path d="M9 3h6M10 3v7l-6 10h16l-6-10V3M7 15h10"/>',
  court: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M6 5c8 4 8 10 0 14M18 5c-8 4-8 10 0 14"/>',
  gym: '<path d="M3 8v8m3-11v14m12-14v14m3-11v8M6 12h12"/>',
  diner: '<path d="M4 3v7c0 2 6 2 6 0V3M7 3v18M18 3c-4 3-4 9 0 9v9M18 3v9"/>',
  stadium: '<path d="M8 3h8v5a4 4 0 0 1-8 0zM8 5H4v3c0 3 2 4 5 4m7-7h4v3c0 3-2 4-5 4M12 12v6M8 21h8M9 18h6"/>',
};

const LOCATIONS = [
  { id: 'home', label: 'Explore Max’s place: prepare and ask questions', short: 'Max’s place', position: [-8.5, 3.5, -0.7], fallback: [16, 53], color: '#ffc58d' },
  { id: 'school', label: 'Explore Wildcat High School: investigate the schedule', short: 'Wildcat High', position: [-0.8, 7.9, -3.3], fallback: [48, 25], color: '#dbfa70' },
  { id: 'lab', label: 'Explore the Acorn Lab: design an experiment', short: 'Acorn Lab', position: [-8.0, 4.2, -6.3], fallback: [26, 31], color: '#b6d9ff' },
  { id: 'court', label: 'Explore BubVille Courts: analyze a shot', short: 'The courts', position: [-2.0, 1.8, 7.0], fallback: [49, 73], color: '#ffb37c' },
  { id: 'gym', label: 'Explore the Wildcat Training Room: plan and balance', short: 'Training room', position: [-8.1, 3.1, 7.0], fallback: [22, 72], color: '#c1b5ff' },
  { id: 'diner', label: 'Explore Bub’s Burger Diner: check a shared meal bill', short: 'Bub’s Burger', position: [6.5, 3.4, 6.0], fallback: [76, 72], color: '#ffc889' },
  { id: 'stadium', label: 'Explore Wildcat Field: move the chains', short: 'Wildcat Field', position: [8.2, 2.2, -4.4], fallback: [78, 42], color: '#d5ed93' },
];

const THEMES = {
  morning: { sky: '#374b52', bottom: '#798074', sun: 0xffe7bd, ambient: 0xd0f0f0, power: 3.3, ambientPower: 2.25, windows: 0x9ed7d8 },
  afternoon: { sky: '#49626c', bottom: '#97a083', sun: 0xffead5, ambient: 0xbde1ee, power: 3.6, ambientPower: 2.15, windows: 0x90c8d1 },
  evening: { sky: '#111524', bottom: '#59455b', sun: 0xffbd86, ambient: 0x7d92cb, power: 2.1, ambientPower: 2.1, windows: 0xffde8a },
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
  hint.textContent = 'BUBVILLE · SEVEN PLACES. YOUR OBSERVATIONS.';
  hint.style.cssText = 'position:absolute;bottom:13px;left:0;width:100%;text-align:center;font:600 12px/1.4 ui-sans-serif,system-ui,sans-serif;letter-spacing:.14em;color:#f1f1e8;pointer-events:none;opacity:.8;';
  root.append(backdrop, fallback, canvasHost, pins, hint);
  const turns = document.createElement('div');
  turns.style.cssText='position:absolute;right:12px;top:12px;display:flex;gap:5px;z-index:2;';
  for(const [direction,label,symbol] of [[-1,'Rotate town left','←'],[1,'Rotate town right','→']]){
    const turn=document.createElement('button');turn.type='button';turn.textContent=symbol;turn.setAttribute('aria-label',label);
    turn.style.cssText='width:36px;height:36px;border:1px solid #ffffff55;border-radius:6px;background:#142c3acc;color:#f1f1e8;font:700 20px/1 system-ui;cursor:pointer;';
    turn.addEventListener('click',()=>{targetAzimuth=Math.max(.27,Math.min(1.15,targetAzimuth+direction*.17));redraw();});turns.append(turn);
  }
  root.append(turns);
  container.append(root);

  const pinElements = LOCATIONS.map((location) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `world-hotspot world-hotspot-${location.id}`;
    button.setAttribute('aria-label', location.label);
    button.title = location.label;
    button.style.cssText = `position:absolute;left:${location.fallback[0]}%;top:${location.fallback[1]}%;transform:translate(-50%,-100%);display:flex;align-items:center;gap:5px;min-height:32px;padding:7px 10px;border:1px solid rgba(255,255,255,.8);border-radius:6px;background:${location.color};color:#16343e;box-shadow:0 4px 12px #14343e22;font:700 13px/1.1 ui-sans-serif,system-ui,sans-serif;white-space:nowrap;cursor:pointer;pointer-events:auto;transition:box-shadow 160ms,filter 160ms;`;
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
    hint.style.color = '#f1f1e8';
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
    const compact = width < 430;
    pinElements.forEach((button) => {
      button.style.fontSize = compact ? '12px' : '13px';
      button.querySelector('span').style.display = width < 520 ? 'none' : '';
      button.style.minWidth = width < 520 ? '44px' : '';
      button.style.minHeight = width < 520 ? '44px' : '36px';
      button.style.padding = compact ? '6px 8px' : '7px 10px';
      button.style.justifyContent = 'center';
    });
    if (!renderer || !camera || root.dataset.renderer==='illustration') { placeFallbackPins(); return; }
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const vertical = Math.max(20.0, 33.0 / aspect);
    camera.left = -vertical * aspect / 2;
    camera.right = vertical * aspect / 2;
    camera.top = vertical / 2;
    camera.bottom = -vertical / 2;
    camera.updateProjectionMatrix();
  }

  function placeFallbackPins() {
    const scale=Math.min(width/900,height/560),left=(width-900*scale)/2,top=(height-560*scale)/2;
    pinElements.forEach((button,i)=>{button.style.left=(left+LOCATIONS[i].fallback[0]*9*scale)+'px';button.style.top=(top+LOCATIONS[i].fallback[1]*5.6*scale)+'px';});
  }
  function onContextLost() {
    stop();
    rafCallback = null;
    redraw = () => {};
    canvasHost.style.display = 'none';
    fallback.hidden = false;
    fallback.style.display = 'flex';
    root.dataset.renderer = 'illustration';
    placeFallbackPins();
    turns.style.display='none';
  }

  resize();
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
      renderer.domElement.setAttribute('aria-label', 'A miniature American town with Wildcat High School, a yellow school bus, the Acorn Lab, a training room, basketball courts, a diner, Wildcat Field, and Max’s place. Use the labeled buttons to explore.');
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
      label('WILDCAT HIGH', -0.8, 3.21, -0.755, 2.4, 0.39);
      // Tower with a real readable clock face.
      box(-0.8, 4.95, -3.5, 1.85, 3.2, 1.8, brick);
      box(-0.8, 5.0, -2.58, 1.91, 0.15, 0.15, cream);
      box(-0.8, 6.45, -3.5, 2.15, 0.22, 2.1, cream);
      roof(-0.8, 6.56, -3.5, 2.3, 1.0, 2.25, roofColor);
      const clock = cylinder(-0.8, 5.7, -2.54, 0.55, 0.08, cream); clock.rotation.x = Math.PI / 2;
      const hand1 = box(-0.8, 5.84, -2.48, 0.05, 0.32, 0.025, 0x294957); hand1.rotation.z = -0.05;
      const hand2 = box(-0.97, 5.7, -2.47, 0.38, 0.05, 0.025, 0x294957); hand2.rotation.z = 0.4;
      orb(-0.8, 5.7, -2.43, 0.06, 0x294957);
      // Acorn Lab: a glass-front workshop and Jonny’s wonderfully specific mascot.
      box(-8.0, 1.05, -6.3, 3.65, 2.05, 2.8, 0xb5cbd3);
      box(-8.0, 2.18, -6.3, 3.92, 0.22, 3.02, 0x416b75);
      box(-8.0, 2.36, -6.3, 3.32, 0.13, 2.5, 0x668fa0);
      for (const x of [-9.15, -8.25, -7.35]) box(x, 1.17, -4.87, 0.72, 1.15, 0.07, windowMaterial);
      box(-6.62, 0.86, -4.85, 0.63, 1.55, 0.1, 0x335a69);
      label('ACORN LAB', -8.0, 2.55, -4.8, 2.45, 0.43, '#213f4f', '#c7e2e5');
      box(-8.0, 0.07, -3.9, 1.0, 0.12, 1.7, 0xf2dcb3);
      const acorn = new T.Group(); acorn.position.set(-6.45, 0, -3.85); world.add(acorn);
      orb(0, 0.65, 0, 0.38, 0xc68c57, acorn, [1, 1.35, 1]);
      cylinder(0, 0.96, 0, 0.42, 0.18, 0x78573e, acorn);
      cylinder(0.04, 1.17, 0, 0.055, 0.28, 0x70513a, acorn);
      orb(0, 0.76, 0.34, 0.19, 0xdfb18c, acorn, [1, 0.8, 0.4]);
      for (const x of [-0.12, 0.12]) { box(x, 0.16, 0, 0.13, 0.28, 0.18, 0x334e62, acorn); orb(x*.6, 0.79, 0.42, 0.036, 0x274457, acorn); }
      box(-8.1, 1.13, -4.72, 1.0, 0.1, 0.52, 0x587279);
      // Training room: open front glazing, a demonstration rack, and readable units.
      box(-8.15, 0.97, 7.15, 4.25, 1.85, 2.8, 0x9b99b6);
      box(-8.15, 1.97, 7.15, 4.52, 0.24, 3.02, 0x494f67);
      for (const x of [-9.58, -8.63, -7.68]) box(x, 1.08, 5.71, 0.74, 1.06, 0.08, windowMaterial);
      box(-6.65, 0.89, 5.7, 0.62, 1.53, 0.1, 0x52697b);
      label('WILDCAT TRAINING', -8.15, 2.18, 5.68, 3.8, 0.43, '#eee8fd', '#51586d');
      const barbell = box(-8.15, 2.58, 7.15, 2.2, 0.10, 0.10, 0xb8c1c7);
      for (const x of [-8.9, -7.4]) { const plate=cylinder(x, 2.58, 7.15, 0.31, 0.15, 0xc7b7f5); plate.rotation.z=Math.PI/2; }
      // Courts use local geometry, two hoops, a center circle, and clear line markings.
      box(-2.0, 0.08, 7.2, 5.2, 0.15, 3.35, 0x4a8d86);
      box(-2.0, 0.17, 7.2, 4.72, 0.05, 2.95, 0xca8a66);
      for (const z of [5.75, 8.65]) box(-2.0, 0.21, z, 4.72, 0.02, 0.035, 0xf2d6b1);
      for (const x of [-4.36, -2.0, 0.36]) box(x, 0.21, 7.2, 0.035, 0.02, 2.95, 0xf2d6b1);
      const centerRing=new T.Mesh(geometry(new T.TorusGeometry(0.48,0.018,4,24)),mat(0xf2d6b1)); centerRing.rotation.x=Math.PI/2;centerRing.position.set(-2,0.23,7.2);world.add(centerRing);
      for (const x of [-4.06, 0.06]) {
        cylinder(x, 0.71, 7.2, 0.035, 1.4, 0x536e75);
        box(x, 1.44, 7.2, 0.06, 0.55, 0.72, 0xedede3);
        const inward=x<0?1:-1, hoop=new T.Mesh(geometry(new T.TorusGeometry(0.14,0.025,4,12)),mat(0xe5885d));hoop.rotation.x=Math.PI/2;hoop.position.set(x+inward*0.2,1.27,7.2);world.add(hoop);
        box(x+inward*0.55, 0.22, 7.2, 1.0, 0.012, 1.2, 0xdca783);
      }
      orb(-1.2, 0.36, 7.1, 0.14, 0xd98b4e);
      // The original noticeboard: blue master plus orange public handouts.
      for (const x of [1.4, 2.65]) cylinder(x, 0.75, 1.2, 0.045, 1.5, 0x76664e);
      box(2.02, 1.56, 1.2, 1.55, 1.25, 0.14, 0x725d46);
      box(1.76, 1.59, 1.29, 0.56, 0.9, 0.03, 0xaed3e8);
      box(2.41, 1.59, 1.29, 0.41, 0.9, 0.03, 0xf1b27e);
      for (const y of [1.38,1.58,1.78]) box(1.76,y,1.315,0.37,0.028,0.01,0x4f7182);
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
      label('BUB’S BURGER', 6.3, 2.68, 7.04, 3.3, 0.63, '#fff1c8', '#c65a54');
      for (const x of [4.8, 6.3, 7.8]) {
        box(x, 1.05, 8.31, 1.14, 0.96, 0.08, 0xffe2ad);
        box(x, 1.05, 8.36, 0.97, 0.78, 0.03, windowMaterial);
      }
      // Enclosed diner courtyard: Graham, the red pouch, and public orange sheets.
      box(9.85, 0.08, 6.9, 2.35, 0.12, 2.85, 0xceb99b);
      for (let z=5.6;z<=8.25;z+=.38)box(11.03,.48,z,.08,.9,.1,0xf0dbad);
      box(11.03,.67,6.9,.1,.09,2.85,0xf0dbad);
      for (let x=8.8;x<=11.05;x+=.38)box(x,.48,8.3,.08,.9,.1,0xf0dbad);
      box(9.9,.67,8.3,2.4,.09,.1,0xf0dbad);
      const dog = new T.Group();dog.position.set(9.65,0,6.7);dog.rotation.y=-.5;world.add(dog);
      orb(0,.43,0,.31,0xb08765,dog,[1.4,.8,.75]);orb(.4,.64,0,.22,0xc8a17b,dog);
      orb(.54,.6,.03,.17,0xead0aa,dog,[1,.6,.8]);orb(.68,.62,.03,.05,0x354345,dog);
      for(const x of [-.25,.25])for(const z of [-.13,.13])box(x,.2,z,.09,.35,.09,0x7a654f,dog);
      orb(.27,.66,-.16,.13,0x765b48,dog,[.6,1.4,.55]);orb(.43,.71,.17,.028,0x273c41,dog);
      const tail=box(-.48,.62,0,.35,.09,.1,0xa58462,dog);tail.rotation.z=-.65;
      box(10.25,.18,6.55,.48,.28,.35,0xb14e4a);box(10.11,.12,6.1,.34,.025,.44,0xf1b27e);box(10.51,.12,6.3,.31,.025,.4,0xf0bc86);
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
        [-11.3, -7.1, 1.0, 0x4f8a70, true], [-10.7, -4.1, 0.65, 0x689974, true],
        [-6.4, -8.1, 0.65, 0xd7a365, false], [-3.8, -7.5, 0.8, 0x619b7b, true],
        [1.8, -7.25, 0.95, 0x538d74, true], [4.4, -6.9, 0.75, 0x7aab7f, false],
        [-11.0, 1.2, 0.8, 0xe1ae6e, false], [-6.0, 0.9, 0.74, 0x579c79, false],
        [-11.4, 7.1, 0.72, 0x5a9b7f, false], [-5.4, 8.2, 0.52, 0xdcaa6d, false],
        [1.1, 8.2, 0.55, 0x639b74, true], [3.1, 8.4, 0.55, 0x74a781, false],
        [11.6, 8.0, 0.65, 0x629a76, false], [11.2, 2.1, 0.7, 0xcda56c, false],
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
      placeFallbackPins();
      turns.style.display='none';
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

  function setFocus(id) {
    const selected=LOCATIONS.findIndex(location=>location.id===id);
    pinElements.forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===selected));button.style.filter=i===selected?'brightness(1.14)':'';button.style.outline=i===selected?'2px solid #fff8df':'';button.style.outlineOffset='3px';});
  }
  function setVisited(ids=[]) {
    const visited=new Set(ids);
    pinElements.forEach((button,i)=>{const location=LOCATIONS[i],done=visited.has(location.id);button.dataset.observed=String(done);button.setAttribute('aria-label',location.label+(done?'. Observation saved.':''));button.title=location.label+(done?' · Observation saved':'');});
  }
  return { ready, dispose, setPeriod: period, setFocus, setVisited };
}

function campusIllustration() {
  // A complete lightweight map remains usable without a GPU. All controls live in HTML.
  return `<svg viewBox="0 0 900 560" role="img" aria-label="BubVille map: Max’s place, Wildcat High School, the Acorn Lab, training room, basketball courts, Bub’s Burger Diner, and Wildcat Field." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;">
  <defs><linearGradient id="town-ground" x2="0" y2="1"><stop stop-color="#98b99a"/><stop offset="1" stop-color="#6a9b86"/></linearGradient><filter id="town-shadow"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#183741" flood-opacity=".25"/></filter></defs>
  <g fill="#fff" opacity=".65"><ellipse cx="161" cy="69" rx="55" ry="16"/><ellipse cx="182" cy="58" rx="29" ry="21"/><ellipse cx="712" cy="75" rx="58" ry="17"/><ellipse cx="693" cy="63" rx="30" ry="24"/></g>
  <rect x="50" y="112" width="800" height="418" rx="52" fill="#507768"/><rect x="50" y="101" width="800" height="418" rx="52" fill="url(#town-ground)" filter="url(#town-shadow)"/>
  <path d="M78 366H823M297 125v366" stroke="#e4d0a6" stroke-width="45" fill="none"/><path d="M78 366H823M297 125v366" stroke="#6f818a" stroke-width="31" fill="none"/><path d="M82 366H822M297 130v361" stroke="#f2d98d" stroke-width="2" stroke-dasharray="12 14" fill="none"/>
  <path d="M350 354h68m-68 8h68m-68 8h68m-68 8h68" stroke="#eee9cf" stroke-width="4"/>
  <g filter="url(#town-shadow)"><rect x="347" y="182" width="204" height="124" fill="#d39179"/><rect x="337" y="169" width="224" height="25" fill="#f3d9b5"/><path d="M328 170 367 135h151l52 35z" fill="#3e6368"/><rect x="424" y="130" width="48" height="53" fill="#dfab85"/><path d="m417 132 32-41 31 41z" fill="#3e6368"/><circle cx="449" cy="151" r="14" fill="#f4e3b6"/><path d="M449 142v10l-7 5" fill="none" stroke="#355563" stroke-width="2"/><rect x="431" y="259" width="35" height="47" fill="#345c67"/>
  ${[367,404,478,515].map(x=>`<g fill="#a5d1ce" stroke="#f2dabb" stroke-width="5"><rect x="${x}" y="209" width="24" height="28"/><rect x="${x}" y="260" width="24" height="28"/></g>`).join('')}
  <rect x="386" y="190" width="126" height="16" fill="#e8d5ad"/><text x="449" y="202" fill="#355563" font-family="sans-serif" font-weight="700" font-size="11" text-anchor="middle">WILDCAT HIGH</text></g>
  <g filter="url(#town-shadow)"><rect x="180" y="200" width="91" height="74" fill="#b9d0d5"/><path d="M174 192h103v16H174z" fill="#4a7b84"/><rect x="192" y="219" width="23" height="33" fill="#83b8c5"/><rect x="222" y="219" width="23" height="33" fill="#83b8c5"/><rect x="248" y="228" width="15" height="46" fill="#4e7883"/><circle cx="173" cy="269" r="14" fill="#b77f4d"/><path d="M158 261q15-18 30 0z" fill="#70563d"/><path d="M172 252v-9" stroke="#70563d" stroke-width="4"/></g>
  <g filter="url(#town-shadow)"><rect x="90" y="303" width="112" height="78" fill="#e9c18b"/><path d="m78 307 68-49 69 49z" fill="#716760"/><rect x="139" y="335" width="25" height="46" fill="#568f8b"/><rect x="100" y="329" width="26" height="26" fill="#a6d4d3"/><rect x="175" y="329" width="18" height="26" fill="#a6d4d3"/></g>
  <g filter="url(#town-shadow)"><rect x="622" y="241" width="176" height="106" rx="4" fill="#c0a07b"/><rect x="632" y="250" width="156" height="87" fill="#4c916b"/><rect x="632" y="250" width="17" height="87" fill="#305e62"/><rect x="771" y="250" width="17" height="87" fill="#305e62"/>${[660,680,700,720,740,760].map(x=>`<path d="M${x} 254v78" stroke="#c7dfb7" stroke-width="2"/>`).join('')}<path d="M638 281v25m-8-25h16m132 0h16m-8 0v25" stroke="#f5d184" stroke-width="4" fill="none"/></g>
  <g filter="url(#town-shadow)"><rect x="131" y="430" width="129" height="65" fill="#a2a3bc"/><path d="M123 419h145v16H123z" fill="#505970"/><rect x="142" y="444" width="84" height="30" fill="#a8cbd3"/><rect x="234" y="444" width="17" height="51" fill="#596c80"/><path d="M172 408h54" stroke="#c3c9cd" stroke-width="5"/><path d="M181 397v22m35-22v22" stroke="#bdadef" stroke-width="10"/></g>
  <g><rect x="350" y="426" width="204" height="75" rx="3" fill="#b27a59" stroke="#e8cfac" stroke-width="3"/><path d="M452 426v75M350 448h41v31h-41m204-31h-41v31h41" fill="none" stroke="#e8cfac" stroke-width="2"/><circle cx="452" cy="464" r="15" fill="none" stroke="#e8cfac" stroke-width="2"/><circle cx="493" cy="475" r="6" fill="#e7a66a"/><path d="M362 449v29m180-29v29" stroke="#f6e9cd" stroke-width="5"/></g>
  <g filter="url(#town-shadow)"><rect x="624" y="421" width="137" height="75" fill="#df8e78"/><rect x="615" y="408" width="155" height="17" fill="#416b72"/><rect x="634" y="442" width="83" height="30" fill="#a4d1cb"/><rect x="728" y="440" width="21" height="56" fill="#436876"/><path d="M621 430h145v12H621z" fill="#f1dab1"/>${[625,646,667,688,709,730,751].map(x=>`<rect x="${x}" y="430" width="10" height="12" fill="#cf6b5d"/>`).join('')}<rect x="651" y="397" width="84" height="18" fill="#b9584d"/><text x="693" y="410" font-family="sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#ffe5ad">BUB’S BURGER</text></g>
  <g transform="translate(427 351)"><rect width="76" height="28" rx="5" fill="#edb94f"/><rect x="5" y="3" width="51" height="13" fill="#5b7e89"/><path d="M16 3v13m14-13v13m14-13v13" stroke="#edb94f" stroke-width="4"/><circle cx="14" cy="29" r="6" fill="#294955"/><circle cx="63" cy="29" r="6" fill="#294955"/></g>
  ${[[104,164,21],[144,204,17],[574,128,18],[584,304,17],[811,416,20],[789,489,16],[92,468,17],[332,491,12]].map(([x,y,r])=>`<g><path d="M${x} ${y}v24" stroke="#7d634b" stroke-width="6"/><circle cx="${x}" cy="${y}" r="${r}" fill="#54856c"/><circle cx="${x-5}" cy="${y-5}" r="${r*.65}" fill="#6c9b77"/></g>`).join('')}
  </svg>`;
}
