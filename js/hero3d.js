/* ==========================================================================
   HERO 3D · "mirar a través del cristal"
   Escena Three.js: fondo lejano (imagen generada) → placas de vidrio en arco y
   burbujas con transmisión real
   (refractan y difuminan lo que hay detrás). Cámara con parallax por cursor,
   deriva suave al estar quieto y "travesía" del cristal al hacer scroll.
   - Pausa fuera de pantalla y con la pestaña oculta.
   - Movimiento reducido: un solo fotograma estático.
   - Si WebGL falla, queda la imagen del hero (poster CSS).
   ========================================================================== */
(function () {
  'use strict';

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  function init(stage, canvas, hero, onLive) {
    var THREE = window.THREE;
    var ASSETS = window.HERO_ASSETS;
    if (!THREE || !ASSETS) return false;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (e) { return false; }
    if (!renderer.getContext()) return false;

    var coarse = matchMedia('(pointer: coarse)').matches;
    var reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
    var maxDpr = coarse ? 1.5 : 1.75;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, 1.6, 0.1, 80);
    var CAM_Z = 14;
    camera.position.set(0, 0, CAM_Z);

    /* ---------- entorno (reflejos pastel + cajas de luz) ---------- */
    (function buildEnv() {
      var c = document.createElement('canvas'); c.width = 512; c.height = 256;
      var g = c.getContext('2d');
      var grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, '#efd9ff'); grad.addColorStop(0.65, '#ffd9ea'); grad.addColorStop(1, '#cfe6ff');
      g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
      var tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.mapping = THREE.EquirectangularReflectionMapping;
      var envScene = new THREE.Scene();
      var sphere = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }));
      envScene.add(sphere);
      var box = function (x, y, z, w, h, k) {
        var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(k, k, k), side: THREE.DoubleSide }));
        m.position.set(x, y, z); m.lookAt(0, 0, 0); envScene.add(m);
      };
      box(-8, 6, 8, 9, 4, 7); box(9, 3, 6, 6, 8, 5); box(0, 12, -4, 14, 3, 6); box(-10, -2, -6, 4, 9, 4);
      var pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(envScene, 0.03).texture;
      pm.dispose(); tex.dispose();
    })();

    /* ---------- fondo lejano ---------- */
    var loader = new THREE.TextureLoader();
    var bgTex = loader.load(ASSETS.bg, function () { dirty = true; });
    bgTex.colorSpace = THREE.SRGBColorSpace;
    var bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false }));
    bg.position.z = -13;
    scene.add(bg);

    /* ---------- vidrio ---------- */
    function archShape(w, h, r) {
      var s = new THREE.Shape();
      var x = w / 2, y = h / 2;
      s.moveTo(-x, -y + 0.12);
      s.quadraticCurveTo(-x, -y, -x + 0.12, -y);
      s.lineTo(x - 0.12, -y);
      s.quadraticCurveTo(x, -y, x, -y + 0.12);
      s.lineTo(x, y - r);
      s.absarc(0, y - r, r, 0, Math.PI, false);
      s.lineTo(-x, -y + 0.12);
      return s;
    }
    function glassMaterial(tint, rough) {
      return new THREE.MeshPhysicalMaterial({
        color: tint, metalness: 0, roughness: rough, transmission: 1, thickness: 0.9, ior: 1.42,
        attenuationColor: new THREE.Color(tint), attenuationDistance: 3.2,
        clearcoat: 1, clearcoatRoughness: 0.12, iridescence: 0.55, iridescenceIOR: 1.3,
        iridescenceThicknessRange: [120, 420], envMapIntensity: 1.15, specularIntensity: 1
      });
    }
    var slabDefs = [
      { w: 3.4, h: 6.6, x: -6.6, y: -0.4, z: 3.4, ry: 0.38, tint: '#d9ccfb', rough: 0.28 },
      { w: 2.5, h: 5.2, x: 6.9, y: -0.7, z: 2.8, ry: -0.32, tint: '#c9e6fb', rough: 0.2 },
      { w: 2.7, h: 5.4, x: -2.4, y: -0.9, z: 0.6, ry: 0.22, tint: '#f9d3e4', rough: 0.34 },
      { w: 2.3, h: 4.6, x: 2.2, y: -0.3, z: 1.1, ry: -0.2, tint: '#cdeedd', rough: 0.16, wide: true },
      { w: 3.2, h: 6.4, x: 9.6, y: 0.8, z: -2.4, ry: -0.5, tint: '#e6d8fb', rough: 0.3, wide: true }
    ];
    var slabs = slabDefs.map(function (d, i) {
      var geo = new THREE.ExtrudeGeometry(archShape(d.w, d.h, d.w / 2), {
        depth: 0.14, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 28
      });
      geo.center();
      var m = new THREE.Mesh(geo, glassMaterial(d.tint, d.rough));
      m.position.set(d.x, d.y, d.z);
      m.rotation.y = d.ry;
      m.userData = { d: d, phase: i * 1.9, base: new THREE.Vector3(d.x, d.y, d.z) };
      scene.add(m);
      return m;
    });
    var bubbleDefs = [{ x: -3.9, y: -2.6, z: 2.0, r: 0.95 }, { x: 4.7, y: 2.5, z: 1.4, r: 0.6 }, { x: 0.8, y: -3.3, z: 3.5, r: 0.7 }];
    var bubbles = bubbleDefs.map(function (d, i) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(d.r, 48, 32), glassMaterial('#f1e4ff', 0.08));
      m.material.thickness = d.r * 1.6;
      m.position.set(d.x, d.y, d.z);
      m.userData = { phase: i * 2.4 + 1, base: new THREE.Vector3(d.x, d.y, d.z) };
      scene.add(m);
      return m;
    });

    var key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-4, 6, 8);
    scene.add(key);

    /* ---------- tamaño y composición responsiva ---------- */
    var W = 1, H = 1, aspect = 1.6, spread = 1;
    function resize() {
      var r = stage.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      aspect = W / H;
      renderer.setSize(W, H, false);
      camera.aspect = aspect; camera.updateProjectionMatrix();
      // el fondo cubre todo el encuadre (con margen para el parallax)
      var dist = CAM_Z - bg.position.z;
      var visH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      var visW = visH * aspect, texA = ASSETS.bgAspect;
      var ph = Math.max(visH, visW / texA) * 1.22;
      bg.scale.set(ph * texA, ph, 1);
      spread = clamp(aspect / 1.78, 0.34, 1.15);
      var tall = aspect < 0.9;
      // composición vertical (celular): vidrio arriba, texto abajo
      var T = {
        s: [[-2.3, -0.6], [2.25, -0.9], null, null, null],
        b: [[-0.9, -2.2], [1.2, 2.3], [0.4, -3.0]]
      };
      slabs.forEach(function (s, i) {
        var d = s.userData.d, t = T.s[i];
        s.userData.base.x = tall ? (t ? t[0] : d.x) : d.x * spread;
        s.userData.base.y = tall ? (t ? t[1] : d.y) : d.y;
        s.visible = !(tall && !t);
      });
      bubbles.forEach(function (b, i) {
        b.userData.base.x = tall ? T.b[i][0] : bubbleDefs[i].x * spread;
        b.userData.base.y = tall ? T.b[i][1] : bubbleDefs[i].y;
        b.scale.setScalar(tall ? 0.8 : 1);
      });
      dirty = true;
    }

    /* ---------- estado e interacción ---------- */
    var ptr = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    var progress = 0, curProgress = 0;
    var dirty = true, running = false, visible = true, rafId = 0, start = performance.now();
    var frames = 0, acc = 0, lowTier = 0;

    window.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      if (e.clientY < r.top - 100 || e.clientY > r.bottom + 100) return;
      ptr.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      ptr.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      if (reduceMq.matches) { dirty = true; tick(performance.now()); }
    }, { passive: true });
    window.addEventListener('scroll', function () {
      var r = hero.getBoundingClientRect();
      progress = clamp(-r.top / Math.max(1, r.height), 0, 1.2);
      if (!running) { dirty = true; tick(performance.now()); }
    }, { passive: true });

    function frame(now, still) {
      var t = (now - start) / 1000;
      var motion = !reduceMq.matches;
      // el cursor mueve la cámara; sin cursor (táctil) deriva sola
      var idleX = motion ? Math.sin(t * 0.23) * 0.28 : 0, idleY = motion ? Math.cos(t * 0.19) * 0.18 : 0;
      var tx = motion ? ptr.x : 0, ty = motion ? ptr.y : 0;
      var k = still ? 1 : 0.055;
      cur.x += (tx + idleX - cur.x) * k;
      cur.y += (ty + idleY - cur.y) * k;
      curProgress += (progress - curProgress) * (still ? 1 : 0.1);

      camera.position.x = cur.x * 1.5 * spread;
      camera.position.y = -cur.y * 0.8;
      camera.position.z = CAM_Z - curProgress * 5.5;
      camera.lookAt(cur.x * 0.3, -cur.y * 0.15 + curProgress * 0.6, -3);

      bg.position.x = -cur.x * 0.5;
      bg.position.y = cur.y * 0.3;

      slabs.forEach(function (s) {
        var u = s.userData;
        s.position.y = u.base.y + (motion ? Math.sin(t * 0.35 + u.phase) * 0.18 : 0);
        s.position.x = u.base.x + (motion ? Math.cos(t * 0.27 + u.phase) * 0.12 : 0);
        s.position.z = u.base.z;
        s.rotation.y = u.d.ry + (motion ? Math.sin(t * 0.3 + u.phase) * 0.06 : 0) + cur.x * 0.06;
        s.rotation.x = motion ? Math.sin(t * 0.26 + u.phase) * 0.03 : 0;
      });
      bubbles.forEach(function (b) {
        var u = b.userData;
        b.position.y = u.base.y + (motion ? Math.sin(t * 0.5 + u.phase) * 0.3 : 0);
        b.position.x = u.base.x + (motion ? Math.cos(t * 0.33 + u.phase) * 0.22 : 0);
        b.position.z = u.base.z;
      });
      renderer.render(scene, camera);
    }

    /* calidad adaptable: si va lento, baja resolución y luego simplifica el vidrio */
    function watchPerf(dt) {
      if (lowTier >= 2) return;
      acc += dt; frames++;
      if (frames < 90) return;
      var avg = acc / frames;
      frames = 0; acc = 0;
      if (avg > 26) {
        lowTier++;
        if (lowTier === 1) { renderer.setPixelRatio(1); resize(); }
        else {
          [].concat(slabs, bubbles).forEach(function (m) {
            m.material.transmission = 0; m.material.transparent = true; m.material.opacity = 0.32; m.material.needsUpdate = true;
          });
        }
      }
    }

    var lastT = 0, firstDone = false;
    function tick(now) {
      if (!visible && !dirty) return;
      var dt = lastT ? now - lastT : 16; lastT = now;
      frame(now, reduceMq.matches);
      dirty = false;
      if (!firstDone) { firstDone = true; hero.classList.add('is-live'); if (onLive) onLive(); }
      if (!reduceMq.matches) watchPerf(dt);
    }
    function loop(now) {
      rafId = 0;
      if (!running) return;
      tick(now);
      rafId = requestAnimationFrame(loop);
    }
    function setRunning(v) {
      v = v && !reduceMq.matches && !document.hidden;
      if (v === running) return;
      running = v;
      if (running) { lastT = 0; rafId = requestAnimationFrame(loop); }
      else if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    }

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      setRunning(visible);
      if (visible) { dirty = true; if (!running) tick(performance.now()); }
    }, { threshold: 0 }).observe(hero);
    document.addEventListener('visibilitychange', function () { setRunning(visible); });
    reduceMq.addEventListener && reduceMq.addEventListener('change', function () { dirty = true; setRunning(visible); tick(performance.now()); });
    new ResizeObserver(function () { resize(); if (!running) tick(performance.now()); }).observe(stage);

    renderer.domElement.addEventListener('webglcontextlost', function (e) { e.preventDefault(); setRunning(false); hero.classList.remove('is-live'); });

    resize();
    tick(performance.now());
    setRunning(true);
    return true;
  }

  window.Hero3D = { init: init };
})();
