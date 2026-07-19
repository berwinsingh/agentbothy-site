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
  const ACCENT_LIGHT = 0x8a8bf0;
  const INK = 0x23264d;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 3.0, 14);
  camera.lookAt(0, -0.3, 0);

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

  // the bothy: a small machine with a little roof
  const bothy = new THREE.Group();
  bothy.position.y = -0.62;
  assembly.add(bothy);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.72, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.05 })
  );
  body.castShadow = true;
  bothy.add(body);

  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 1.62, 0.58, 4),
    new THREE.MeshStandardMaterial({ color: 0xe9ebfa, roughness: 0.5 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 0.78;
  roof.position.y = 0.65;
  roof.castShadow = true;
  bothy.add(roof);

  const vent = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.07, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x3a3e63, roughness: 0.6 })
  );
  vent.position.set(-0.35, -0.16, 0.9);
  bothy.add(vent);

  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.05, 0.03),
    new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 2.2 })
  );
  led.position.set(0.78, -0.16, 0.9);
  bothy.add(led);

  // orbiting devices + links home
  const orbits = [
    { radius: 2.6, tilt: [1.35, 0, 0.28], speed: 0.34, geo: new THREE.SphereGeometry(0.12, 24, 24), color: ACCENT, start: 0.6 },
    { radius: 3.2, tilt: [1.15, 0, -0.42], speed: -0.26, geo: new THREE.BoxGeometry(0.26, 0.17, 0.04), color: INK, start: 2.6 },
    { radius: 3.8, tilt: [1.5, 0, 0.1], speed: 0.2, geo: new THREE.BoxGeometry(0.11, 0.2, 0.03), color: ACCENT_LIGHT, start: 4.4 },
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

    const node = new THREE.Mesh(o.geo, new THREE.MeshStandardMaterial({ color: o.color, roughness: 0.4 }));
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
    assembly.localToWorld(homeWorld.set(0, -0.05, 0));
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

  let baseY = 0;
  function frame(t) {
    assembly.rotation.y = baseY + t * 0.12 + target.x;
    assembly.rotation.x += (target.y - assembly.rotation.x) * 0.06;
    assembly.position.y = Math.sin(t * 0.7) * 0.12;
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
