/* AgentBothy — hero scene (Three.js) + scroll animations (GSAP) */
import * as THREE from 'three';

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
   GSAP scroll animations
   ============================================================ */
(function initAnimations() {
  if (!window.gsap) return;

  const nav = document.getElementById('topnav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (prefersReduced || !window.ScrollTrigger) {
    document.querySelectorAll('.stat-num').forEach((el) => { el.textContent = el.dataset.count; });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  gsap.from('[data-hero]', {
    opacity: 0, y: 30, duration: 1, ease: 'power3.out', stagger: 0.09, delay: 0.1,
  });

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.from(el, {
      opacity: 0, y: 40, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%' },
    });
  });

  gsap.utils.toArray('.reveal-group').forEach((group) => {
    const items = group.querySelectorAll('.reveal-item');
    if (!items.length) return;
    gsap.from(items, {
      opacity: 0, y: 34, duration: 0.8, ease: 'power3.out', stagger: 0.12,
      scrollTrigger: { trigger: group, start: 'top 84%' },
    });
  });

  gsap.from('#mockup .mock', {
    opacity: 0, y: 80, rotationX: 12, transformPerspective: 1100, transformOrigin: 'center top',
    duration: 1.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#mockup', start: 'top 82%' },
  });

  // strike through "renting" and "rigging" as the line scrolls in
  gsap.timeline({ scrollTrigger: { trigger: '.turn', start: 'top 78%' } })
    .to('#strike-rent', { '--strike-w': '104%', duration: 0.45, ease: 'power2.inOut' }, 0.2)
    .to('#strike-rig', { '--strike-w': '104%', duration: 0.45, ease: 'power2.inOut' }, 0.55);

  // draw the "how it works" rail while scrolling through it
  gsap.from('.rail-line', {
    scaleY: 0, transformOrigin: 'top center', ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 72%', end: 'bottom 70%', scrub: 0.6 },
  });

  // ownership counters
  gsap.utils.toArray('.stat-num').forEach((el) => {
    const end = parseInt(el.dataset.count, 10) || 0;
    const obj = { v: 0 };
    gsap.to(obj, {
      v: end, duration: 1.4, ease: 'power2.out',
      onUpdate: () => { el.textContent = Math.round(obj.v); },
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });
})();

/* ============================================================
   Three.js hero scene — a small bothy, devices orbiting it,
   packets travelling home over the private network.
   ============================================================ */
(function initScene() {
  const container = document.getElementById('scene-container');
  if (!container) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (err) {
    container.style.display = 'none';
    return;
  }

  const ACCENT = 0x5b5ce2;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 2.8, 15);
  camera.lookAt(0, 0.1, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xe4e6ff, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(4, 7, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun);

  const assembly = new THREE.Group();
  scene.add(assembly);

  // ground pad
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.5, 0.08, 64),
    new THREE.MeshStandardMaterial({ color: 0xf5f6fc, roughness: 0.95 })
  );
  pad.position.y = -1.2;
  pad.receiveShadow = true;
  assembly.add(pad);

  // a small server stack — the bothy itself
  const server = new THREE.Group();
  server.position.y = -0.94;
  assembly.add(server);

  const UNIT_H = 0.46;
  const UNIT_GAP = 0.07;
  for (let i = 0; i < 3; i++) {
    const y = i * (UNIT_H + UNIT_GAP);
    const unit = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, UNIT_H, 1.8),
      new THREE.MeshStandardMaterial({ color: i === 1 ? 0xf6f7fd : 0xffffff, roughness: 0.35, metalness: 0.05 })
    );
    unit.position.y = y;
    unit.castShadow = true;
    server.add(unit);

    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(i === 1 ? 1.3 : 1.6, 0.08, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x3a3e63, roughness: 0.6 })
    );
    slot.position.set(-0.3, y, 0.91);
    server.add(slot);

    const led1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.05, 0.03),
      new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 2.2 })
    );
    led1.position.set(0.86, y, 0.91);
    server.add(led1);

    const led2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.05, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.6 })
    );
    led2.position.set(1.06, y, 0.91);
    server.add(led2);
  }

  // orbit badges wearing each agent's official mark
  function makeBadge(url) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#dddff0';
    ctx.stroke();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));

    const draw = (img) => {
      const box = size * 0.52;
      const ar = (img.width / img.height) || 1;
      let dw = box, dh = box / ar;
      if (dh > box) { dh = box; dw = box * ar; }
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
      tex.needsUpdate = true;
    };
    if (url.endsWith('.svg')) {
      // recolor light/currentColor SVG marks for a white badge, rasterize large for crispness
      fetch(url)
        .then((r) => r.text())
        .then((text) => {
          const doc = new DOMParser().parseFromString(
            text.replaceAll('#edecec', '#1a1c2e').replaceAll('currentColor', '#1a1c2e'),
            'image/svg+xml'
          );
          doc.documentElement.setAttribute('width', '512');
          doc.documentElement.setAttribute('height', '512');
          const img = new Image();
          img.onload = () => draw(img);
          img.src = 'data:image/svg+xml;charset=utf-8,'
            + encodeURIComponent(new XMLSerializer().serializeToString(doc.documentElement));
        })
        .catch(() => {});
    } else {
      const img = new Image();
      img.onload = () => draw(img);
      img.src = url;
    }
    return sprite;
  }

  const orbits = [
    { logo: 'logos/claude-code.png', radius: 2.5, tilt: [1.32, 0, 0.18], speed: 0.34, start: 0.6 },
    { logo: 'logos/codex.png', radius: 3.05, tilt: [1.26, 0, -0.14], speed: -0.26, start: 2.4 },
    { logo: 'logos/cursor.svg', radius: 3.6, tilt: [1.4, 0, 0.05], speed: 0.2, start: 4.2 },
    { logo: 'logos/hermes.svg', radius: 4.15, tilt: [1.22, 0, 0.3], speed: -0.16, start: 5.4 },
  ];
  const links = [];

  orbits.forEach((o) => {
    const orbit = new THREE.Group();
    orbit.rotation.set(...o.tilt);
    orbit.position.y = -0.35;
    assembly.add(orbit);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(o.radius, 0.008, 8, 160),
      new THREE.MeshBasicMaterial({ color: 0xd6d8f0, transparent: true, opacity: 0.85 })
    );
    orbit.add(ring);

    const spinner = new THREE.Group();
    spinner.rotation.z = o.start;
    orbit.add(spinner);

    const node = makeBadge(o.logo);
    node.scale.set(0.6, 0.6, 1);
    node.position.set(o.radius, 0, 0);
    spinner.add(node);

    const lineGeo = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 25 }, () => new THREE.Vector3())
    );
    const line = new THREE.Line(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0xbfc2ec, transparent: true, opacity: 0.75 })
    );
    scene.add(line);

    const packet = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      new THREE.MeshBasicMaterial({ color: ACCENT })
    );
    scene.add(packet);

    links.push({ spinner, node, line, packet, speed: o.speed, offset: Math.random() });
  });

  const nodeWorld = new THREE.Vector3();
  const homeWorld = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());

  function updateLinks(t) {
    assembly.localToWorld(homeWorld.set(0, 0.42, 0));
    links.forEach((l, i) => {
      l.node.getWorldPosition(nodeWorld);
      mid.lerpVectors(nodeWorld, homeWorld, 0.5);
      mid.y += 0.75;
      curve.v0.copy(nodeWorld);
      curve.v1.copy(mid);
      curve.v2.copy(homeWorld);
      const pts = l.line.geometry.attributes.position;
      for (let p = 0; p < 25; p++) {
        curve.getPoint(p / 24, mid);
        pts.setXYZ(p, mid.x, mid.y, mid.z);
      }
      pts.needsUpdate = true;
      const pt = (t * 0.22 + l.offset + i * 0.3) % 1;
      curve.getPoint(pt, mid);
      l.packet.position.copy(mid);
    });
  }

  // sizing
  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  new ResizeObserver(() => { resize(); if (prefersReduced) renderOnce(); }).observe(container);
  resize();

  // pointer parallax
  const target = { x: 0, y: 0 };
  if (!prefersReduced) {
    const hero = container.closest('.hero') || container;
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 0.5;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 0.18;
    });
  }

  // pause when offscreen
  let visible = true;
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { threshold: 0.02 })
    .observe(container);

  let baseY = -0.45;
  function frame(t) {
    assembly.rotation.y = baseY + t * 0.12 + target.x;
    assembly.rotation.x += (target.y - assembly.rotation.x) * 0.06;
    assembly.position.y = 0.3 + Math.sin(t * 0.7) * 0.12;
    links.forEach((l) => { l.spinner.rotation.z += l.speed * 0.016; });
    updateLinks(t);
    renderer.render(scene, camera);
  }

  function renderOnce() { frame(1.2); }

  if (prefersReduced) {
    renderOnce();
    return;
  }

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    frame(clock.getElapsedTime());
  });
})();
