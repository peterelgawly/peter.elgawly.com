/* 3D designer objects for the challenge home: they float, lean toward the mouse
   and spin past the headline as you scroll. Loaded only on the home screen. */
import * as THREE from './vendor/three.module.min.js';

const ORANGE = 0xfb682a, CLAY = 0xefebe4, INK = 0x161616;

function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function texture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
/* a die-cut sticker: white edge, dark body, bold text */
const sticker = (text, { w = 640, h = 220, fg = '#fff', bg = '#161616', vertical = false } = {}) => texture(vertical ? h : w, vertical ? w : h, (g, cw, ch) => {
  if (vertical) { g.translate(cw / 2, ch / 2); g.rotate(-Math.PI / 2); g.translate(-w / 2, -h / 2); }
  g.fillStyle = '#fff'; roundRect(g, 4, 4, w - 8, h - 8, h * 0.32); g.fill();
  g.fillStyle = bg; roundRect(g, 18, 18, w - 36, h - 36, h * 0.24); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = h * 0.46; g.font = `800 ${size}px Inter, Arial, sans-serif`;
  while (g.measureText(text).width > w - 90 && size > 20) { size -= 4; g.font = `800 ${size}px Inter, Arial, sans-serif`; }
  g.fillText(text, w / 2, h / 2 + size * 0.04);
});

export async function mount(onReady) {
  const canvas = document.createElement('canvas');
  canvas.className = 'stage3d'; canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  try { await document.fonts.load('800 40px Inter'); } catch (e) {}

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 18);

  /* a soft studio to reflect: dark room, a few bright panels */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new THREE.Scene();
  room.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide })));
  [[0, 12, 0, 1.6], [-12, 4, 6, 0.9], [12, 2, 8, 0.7], [0, -10, 4, 0.25]].forEach(([x, y, z, k]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(k * 4, k * 3.8, k * 3.6), side: THREE.DoubleSide }));
    p.position.set(x, y, z); p.lookAt(0, 0, 0); room.add(p);
  });
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  room.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a2016, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(5, 7, 9); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffa070, 1.8); rim.position.set(-7, -3, -5); scene.add(rim);

  const M = {
    clay: new THREE.MeshPhysicalMaterial({ color: CLAY, roughness: 0.6, clearcoat: 0.2, clearcoatRoughness: 0.5 }),
    orange: new THREE.MeshPhysicalMaterial({ color: ORANGE, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
    paint: new THREE.MeshPhysicalMaterial({ color: ORANGE, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 }),
    ink: new THREE.MeshStandardMaterial({ color: INK, roughness: 0.45 }),
    wood: new THREE.MeshStandardMaterial({ color: 0xe8c49a, roughness: 0.75 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xc8c8c8, metalness: 1, roughness: 0.28 }),
    fold: new THREE.MeshPhysicalMaterial({ color: 0xd8d2c6, roughness: 0.65 })
  };
  const textures = [];
  const decal = (tex, geo) => { textures.push(tex); return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })); };
  const extrude = (shape, depth, bevel = 0.07) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 28 }); g.center(); return g; };

  /* 1. pen tool nib */
  function nib() {
    const o = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(0, -1.6); s.lineTo(0.95, 0.2); s.quadraticCurveTo(1.02, 0.58, 0.7, 0.78); s.lineTo(0.56, 1.2); s.lineTo(-0.56, 1.2); s.lineTo(-0.7, 0.78); s.quadraticCurveTo(-1.02, 0.58, -0.95, 0.2); s.closePath();
    const hole = new THREE.Path(); hole.absarc(0, 0.05, 0.2, 0, Math.PI * 2, true); s.holes.push(hole);
    o.add(new THREE.Mesh(extrude(s, 0.36, 0.08), M.orange));
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.3, 0.56), M.ink); slit.position.y = -0.62; o.add(slit);
    const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.0, 6, 20), M.clay); cap.rotation.z = Math.PI / 2; cap.position.y = 1.62; o.add(cap);
    return o;
  }
  /* 2. paint bucket spilling orange, with a sticker */
  function bucket() {
    const o = new THREE.Group();
    const pts = [[0, -1], [0.9, -1], [1.1, 1], [1.03, 1], [0.84, -0.93], [0, -0.93]].map(([x, y]) => new THREE.Vector2(x, y));
    o.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 64), M.clay));
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.06, 12, 64), M.clay); lip.rotation.x = Math.PI / 2; lip.position.y = 1; o.add(lip);
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.035, 10, 64), M.clay); band.rotation.x = Math.PI / 2; band.position.y = 0.55; o.add(band);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.035, 8, 48, Math.PI), M.metal); handle.position.y = 0.78; handle.rotation.x = -0.75; o.add(handle);
    const paint = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), M.paint); paint.rotation.x = -Math.PI / 2; paint.position.y = 0.86; o.add(paint);
    const blob = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), M.paint); blob.scale.set(1.3, 0.7, 1); blob.position.set(0.93, 1.02, 0.35); o.add(blob);
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.85, 6, 16), M.paint); drip.position.set(1.1, 0.5, 0.38); drip.rotation.z = 0.12; o.add(drip);
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), M.paint); drop.position.set(1.18, -0.2, 0.42); o.add(drop);
    const st = decal(sticker('MAKE IT POP', { fg: '#fb682a' }), new THREE.CylinderGeometry(1.032, 0.968, 0.62, 40, 1, true, -0.95, 1.9)); st.position.y = -0.05; o.add(st);
    return o;
  }
  /* 3. mouse cursor */
  function cursor() {
    const s = new THREE.Shape();
    [[0, 0], [0, -2.3], [0.58, -1.78], [0.98, -2.68], [1.36, -2.52], [0.97, -1.63], [1.68, -1.6]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return new THREE.Mesh(extrude(s, 0.3, 0.09), M.clay);
  }
  /* 4. FINAL_final_v2.pdf */
  function file() {
    const o = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(-0.85, -1.1); s.lineTo(0.85, -1.1); s.lineTo(0.85, 0.62); s.lineTo(0.37, 1.1); s.lineTo(-0.85, 1.1); s.closePath();
    const body = new THREE.Mesh(extrude(s, 0.12, 0.05), M.clay); o.add(body);
    const f = new THREE.Shape(); f.moveTo(0.37, 1.1); f.lineTo(0.37, 0.62); f.lineTo(0.85, 0.62); f.closePath();
    const fold = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.04, bevelEnabled: false }), M.fold); fold.position.set(0, 0, 0.12); o.add(fold);
    const face = decal(texture(512, 560, (g, w, h) => {
      g.fillStyle = 'rgba(0,0,0,0.16)'; [0, 1, 2, 3].forEach(i => { roundRect(g, 40, 40 + i * 52, i === 3 ? 240 : 400, 22, 11); g.fill(); });
      g.fillStyle = '#fb682a'; roundRect(g, 40, 290, 432, 130, 18); g.fill();
      g.fillStyle = '#161616'; g.font = '800 88px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINAL', 256, 358);
      g.font = '700 40px ui-monospace, Consolas, monospace'; g.fillStyle = '#161616'; g.fillText('final_FINAL_v2', 256, 470); g.fillText('_REAL.pdf', 256, 515);
    }), new THREE.PlaneGeometry(1.52, 1.66));
    face.position.set(0, -0.2, 0.13); o.add(face);
    return o;
  }
  /* 5. pencil with a sticker */
  function pencil() {
    const o = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 3.1, 6), M.clay); o.add(body);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.75, 6), M.wood); cone.rotation.x = Math.PI; cone.position.y = -1.92; o.add(cone);
    const lead = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 12), M.ink); lead.rotation.x = Math.PI; lead.position.y = -2.2; o.add(lead);
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.295, 0.34, 24), M.metal); ferrule.position.y = 1.72; o.add(ferrule);
    const eraser = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.22, 6, 20), M.orange); eraser.position.y = 2.05; o.add(eraser);
    const a = 0.28 * Math.cos(Math.PI / 6) + 0.006;
    const st = decal(sticker('STILL FINAL', { w: 640, h: 170, vertical: true }), new THREE.PlaneGeometry(0.25, 0.94));
    st.position.set(Math.sin(Math.PI / 6) * a, 0.2, Math.cos(Math.PI / 6) * a); st.rotation.y = Math.PI / 6; o.add(st);
    return o;
  }
  /* 6. colour chip */
  function chip() {
    const o = new THREE.Group(), s = new THREE.Shape(), w = 0.78, h = 1.0, r = 0.1;
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    o.add(new THREE.Mesh(extrude(s, 0.06, 0.04), M.clay));
    const sw = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.18, 0.04), M.orange); sw.position.set(0, 0.28, 0.08); o.add(sw);
    const label = decal(texture(512, 200, (g) => {
      g.fillStyle = '#161616'; g.font = '800 64px Inter, Arial, sans-serif'; g.textBaseline = 'top'; g.fillText('ORANGE', 24, 20);
      g.font = '600 46px ui-monospace, Consolas, monospace'; g.fillText('#FB682A', 24, 112);
    }), new THREE.PlaneGeometry(1.32, 0.52));
    label.position.set(0, -0.66, 0.075); o.add(label);
    return o;
  }

  /* where each object sits: [x, y] as a share of the half screen, z depth, size.
     "hero" is around the headline, "how" is around the receipt further down. */
  const ITEMS = [
    { make: nib, hero: [-0.8, 0.5, 0, 0.95], how: [-0.5, 0.42, 1.2, 1.25], rot: [0.3, 0.5, -0.5], spin: [0.5, 6.28, 0.6] },
    { make: bucket, hero: [0.8, 0.48, -1, 1.05], how: [0.45, 0.5, -0.5, 1.35], rot: [0.45, -0.5, -0.25], spin: [-0.25, 6.98, 0.3] },
    { make: cursor, hero: [-0.74, -0.55, 1, 0.8], how: [0.5, -0.45, 1.2, 1.1], rot: [0.2, 0.6, 0.35], spin: [0.2, -7.18, 0.4] },
    { make: file, hero: [0.78, -0.52, 0.5, 0.95], how: [-0.48, -0.5, 0.6, 1.2], rot: [-0.15, -0.6, 0.25], spin: [0.1, 7.18, -0.35] },
    { make: pencil, hero: [-0.36, 0.86, -2.5, 0.85], how: [0.7, 0.0, -0.5, 1.15], rot: [0.2, 0.3, 0.95], spin: [0.3, 5.58, -0.7] },
    { make: chip, hero: [0.42, -0.74, -1.8, 0.8], how: [-0.72, 0.02, -1, 1.0], rot: [0.25, 0.55, -0.2], spin: [-0.2, -6.53, 0.4] }
  ];
  const objs = ITEMS.map((it, i) => { const g = new THREE.Group(); g.add(it.make()); scene.add(g); return { ...it, g, phase: i * 1.7 }; });

  /* motion state */
  let w = 1, h = 1, raf = 0, alive = true, t0 = performance.now(), last = t0;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let scroll = 0, scrollT = 0;
  const how = () => document.querySelector('.how');
  const measure = () => {
    const el = how();
    const range = el ? Math.max(1, el.offsetTop - innerHeight * 0.15) : 1;
    scrollT = Math.min(1, Math.max(0, scrollY / range));
  };
  function size() {
    w = innerWidth; h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    measure();
  }
  const ease = x => x * x * (3 - 2 * x);
  const lerp = (a, b, k) => a + (b - a) * k;

  function frame(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const time = (now - t0) / 1000;
    ptr.x = lerp(ptr.x, ptr.tx, 1 - Math.pow(0.001, dt)); ptr.y = lerp(ptr.y, ptr.ty, 1 - Math.pow(0.001, dt));
    scroll = reduce ? scrollT : lerp(scroll, scrollT, 1 - Math.pow(0.0005, dt));
    const p = ease(scroll);
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z, halfW = halfH * camera.aspect;
    const narrow = camera.aspect < 0.8, fit = narrow ? 0.62 : Math.min(1, camera.aspect / 1.4 + 0.15);
    objs.forEach((o, i) => {
      const a = o.hero, b = o.how;
      // fly in one after another when the page opens
      const enter = reduce ? 1 : Math.min(1, Math.max(0, (time - 0.15 - i * 0.12) / 1.1)), e = 1 - Math.pow(1 - enter, 3);
      const fx = lerp(a[0], b[0], p) * (narrow ? 1.05 : 1), fy = lerp(a[1], b[1], p) * (narrow ? 0.98 : 1);
      const bob = reduce ? 0 : Math.sin(time * 0.7 + o.phase) * 0.14;
      o.g.position.set(fx * halfW, fy * halfH + bob - (1 - e) * 3 * Math.sign(fy || 1), lerp(a[2], b[2], p) - (1 - e) * 6);
      const s = lerp(a[3], b[3], p) * fit * (0.4 + 0.6 * e);
      o.g.scale.setScalar(s);
      const idle = reduce ? 0 : time;
      o.g.rotation.set(
        o.rot[0] + o.spin[0] * p + Math.sin(idle * 0.5 + o.phase) * 0.12 - ptr.y * 0.35,
        o.rot[1] + o.spin[1] * p + Math.sin(idle * 0.3 + o.phase) * 0.3 + ptr.x * 0.5,
        o.rot[2] + o.spin[2] * p + Math.cos(idle * 0.4 + o.phase) * 0.08
      );
    });
    renderer.render(scene, camera);
    if (!reduce || Math.abs(scroll - scrollT) > 0.001) raf = requestAnimationFrame(frame); else raf = 0;
  }
  const go = () => { if (!raf && alive && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const onMove = e => { if (e.pointerType === 'touch') return; ptr.tx = (e.clientX / w) * 2 - 1; ptr.ty = (e.clientY / h) * 2 - 1; go(); };
  const onScroll = () => { measure(); go(); };
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else go(); };
  addEventListener('resize', size); addEventListener('pointermove', onMove, { passive: true }); addEventListener('scroll', onScroll, { passive: true }); document.addEventListener('visibilitychange', onVis);
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());

  document.body.appendChild(canvas);
  size();
  if (reduce) { scroll = scrollT; }
  go();
  if (onReady) requestAnimationFrame(() => onReady());

  return {
    destroy() {
      alive = false; cancelAnimationFrame(raf);
      removeEventListener('resize', size); removeEventListener('pointermove', onMove); removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', onVis);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
      Object.values(M).forEach(m => m.dispose()); textures.forEach(t => t.dispose()); env.dispose();
      renderer.dispose(); canvas.remove();
    }
  };
}
