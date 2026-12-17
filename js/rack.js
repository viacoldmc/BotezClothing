/* ==========================================================================
   PERCHERO INTERACTIVO
   - Una sola barra. Si hay muchas prendas se encimen entre sí; con el cursor, la
     prenda más cercana se destaca (crece, pasa al frente, muestra su etiqueta) y
     las vecinas se apartan para dejarla ver. Se balancean como péndulos
     amortiguados según la velocidad del cursor.
   - Táctil / pantallas estrechas: el perchero se desliza horizontalmente (sin
     encimar); el balanceo sale de la velocidad del scroll y la prenda centrada
     se destaca.
   - Teclado: flechas ← → Inicio Fin mueven el foco; Enter/Espacio abre la ficha.
   - Movimiento reducido: sin física; solo realce al pasar/enfocar.
   Solo se animan transform y opacity.
   ========================================================================== */
(function () {
  'use strict';

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var gauss = function (d, sigma) { var u = d / sigma; return Math.exp(-u * u); };
  var escapeHtml = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var SPRING_K = 74;   // rigidez del péndulo
  var SPRING_C = 4.4;  // amortiguación
  var CURSOR_GAIN = 1.15; // grados/s² por px/s de velocidad del cursor
  var SCROLL_GAIN = 0.55;
  var MIN_W = 240;     // ancho mínimo de una prenda con cursor (si no caben, se encima)
  var MAX_W = 320;

  function init(opts) {
    var root = opts.root;
    var viewport = root.querySelector('[data-rack-viewport]');
    var track = root.querySelector('[data-rack-track]');
    var holder = root.querySelector('[data-rack-items]');
    var hintEl = root.querySelector('[data-rack-hint]');
    var hintText = root.querySelector('[data-rack-hint] span');
    var format = opts.format;
    var onSelect = opts.onSelect;

    var reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
    var scrollMq = matchMedia('(max-width: 900px), (pointer: coarse)');

    var list = opts.products
      .filter(function (p) { return p.rack; })
      .sort(function (a, b) { return a.rack.order - b.rack.order; });
    if (!list.length) { var sec = root.closest('section'); if (sec) sec.hidden = true; return null; }

    /* ---------- DOM ---------- */
    var items = list.map(function (p, i) {
      var src = p.colors[0].images[0];
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'rack-item';
      el.dataset.id = p.id;
      el.tabIndex = i === 0 ? 0 : -1;
      el.setAttribute('aria-label', p.name + ', ' + format(p.price) + '. Ver ficha del producto');
      el.innerHTML =
        '<span class="rack-glow" aria-hidden="true"></span>' +
        '<img alt="" draggable="false" decoding="async" src="' + escapeHtml(src) + '">' +
        '<span class="rack-tag" aria-hidden="true"><b>' + escapeHtml(p.name) + '</b><span>' + escapeHtml(format(p.price)) + '</span></span>';
      holder.appendChild(el);
      return {
        p: p, el: el, img: el.querySelector('img'),
        pivot: clamp(p.rack.pivot == null ? 0.5 : p.rack.pivot, 0.2, 0.8),
        cx: 0, w: 0, h: 0,
        angle: 0, vel: 0, scale: 1, push: 0, tilt: 0,
        phase: i * 1.7 + 0.6
      };
    });

    /* ---------- estado ---------- */
    var S = { x: 0, active: false, vx: 0, sv: 0, focus: -1, hover: -1, center: -1 };
    var scrollMode = false;
    var spacing = 160, railY = 58, maxH = 0, spreadQ = 14;
    var rafId = 0, last = 0, visible = false, ready = false;
    var lastPX = 0, lastPT = 0, lastSL = 0, lastST = 0;

    /* ---------- layout ---------- */
    function layout() {
      scrollMode = scrollMq.matches;
      root.classList.toggle('rack--scroll', scrollMode);
      var W = viewport.clientWidth;
      var N = items.length;
      var avg = items.reduce(function (s, it) { return s + (it.img.naturalWidth || 600); }, 0) / N;
      var trackW, firstCx, k, targetW;
      if (scrollMode) {
        spacing = clamp(W * 0.64, 200, 320);
        trackW = (N - 1) * spacing + W;
        firstCx = W / 2;
        targetW = spacing * 1.02;
      } else {
        /* toda la fila cabe en el ancho (con margen para el realce); el tamaño de cada
           prenda no se encoge: lo que no cabe se encima */
        var usable = W * 0.94;
        spacing = Math.min(230, (usable - MIN_W) / Math.max(1, N - 1));
        targetW = clamp(Math.max(spacing * 1.5, W * 0.215), MIN_W, MAX_W);
        spacing = Math.min(230, (usable - targetW) / Math.max(1, N - 1));
        trackW = W;
        firstCx = (W - (N - 1) * spacing) / 2;
      }
      k = targetW / avg;
      track.style.width = trackW + 'px';
      railY = parseFloat(getComputedStyle(root).getPropertyValue('--rail-y')) || 58;
      maxH = 0;
      var wSum = 0;
      items.forEach(function (it, i) {
        var nat = it.img.naturalWidth || 600, natH = it.img.naturalHeight || 800;
        it.w = nat * k * (it.p.rack.scale || 1);
        it.h = it.w * natH / nat;
        it.cx = firstCx + i * spacing;
        it.el.style.width = it.w + 'px';
        it.el.style.left = (it.cx - it.w * it.pivot) + 'px';
        it.el.style.setProperty('--pivot', (it.pivot * 100) + '%');
        /* hasta dónde puede apartarse sin salirse de la barra (con el realce de 1.2×) */
        it.minP = Math.min(0, 4 - (it.cx - it.pivot * it.w * 1.2));
        it.maxP = Math.max(0, (trackW - 4) - (it.cx + (1 - it.pivot) * it.w * 1.2));
        if (it.h > maxH) maxH = it.h;
        wSum += it.w;
      });
      var overlap = scrollMode ? 0 : Math.max(0, wSum / N - spacing);   // px que se montan
      /* con prendas encimadas: etiquetas solo en la seleccionada, y las vecinas se apartan más */
      root.classList.toggle('rack--dense', !scrollMode && overlap > 0.2 * (wSum / N));
      spreadQ = clamp(0.5 * overlap + 12, 12, 76);
      /* el realce al pasar el cursor puede sobresalir hacia abajo (la sección deja margen) */
      track.style.setProperty('--rack-h', Math.round(railY + maxH * 1.04 + 40) + 'px');
      /* Con cursor no hace falta ninguna indicación (al pasar se ve qué prenda se elige);
         en táctil se deja una pista breve porque el deslizamiento no es evidente. */
      if (hintEl) hintEl.hidden = !scrollMode;
      if (hintText) hintText.textContent = 'Desliza y toca una prenda para verla';
    }

    /* ---------- selección ---------- */
    /* Prenda elegida con el cursor en (x, y) relativos a la pista: la más cercana
       en horizontal (según donde se ve ahora), dentro de la altura de la prenda. */
    function pickAt(x, y) {
      var best = -1, bd = Infinity;
      for (var i = 0; i < items.length; i++) {
        var d = Math.abs(items[i].cx + items[i].push - x);
        if (d < bd) { bd = d; best = i; }
      }
      if (best < 0) return -1;
      var it = items[best];
      if (bd > it.w * 0.62) return -1;                         // a los lados de la fila
      if (y < railY - 24 || y > railY + it.h * 1.2 + 72) return -1; // fuera del alto de la prenda
      return best;
    }

    /* La prenda destacada: la del teclado si la hay, si no la del cursor. */
    function applyActive() {
      if (scrollMode) return;
      var act = S.focus >= 0 ? S.focus : S.hover;
      items.forEach(function (it, j) {
        it.el.classList.toggle('is-active', j === act);
        it.el.style.zIndex = j === act ? 30 : '';
      });
    }
    function setHover(i) { if (S.hover === i) return; S.hover = i; applyActive(); }

    /* ---------- bucle de animación ---------- */
    function wake() { if (!rafId && visible && ready && !reduceMq.matches) { last = performance.now(); rafId = requestAnimationFrame(frame); } }

    function frame(t) {
      rafId = 0;
      var dt = Math.min((t - last) / 1000, 1 / 30) || 1 / 60;
      last = t;
      S.vx *= Math.exp(-dt * 7);
      S.sv *= Math.exp(-dt * 6);
      var sm = 1 - Math.exp(-dt * 12);
      var cScroll = viewport.scrollLeft + viewport.clientWidth / 2;
      var nearest = -1, nearestD = Infinity;
      /* punto de referencia de la física: el foco del teclado o el cursor */
      var fx = null;
      if (!scrollMode) fx = S.focus >= 0 ? items[S.focus].cx : (S.active ? S.x : null);
      var spreadS = spacing * 1.8;

      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var dx = fx === null ? 0 : it.cx - fx;
        var a = 0, tPush = 0;
        if (scrollMode) {
          var dc = it.cx - cScroll;
          a = gauss(dc, spacing * 0.7);
          if (Math.abs(dc) < nearestD) { nearestD = Math.abs(dc); nearest = i; }
        } else if (fx !== null) {
          a = gauss(dx, spacing * 0.95);
          /* las vecinas se apartan (función impar: la que está bajo el cursor no se mueve) */
          var u = dx / spreadS;
          tPush = clamp(spreadQ * u * Math.exp(-u * u) / 0.4289, it.minP, it.maxP);
        }
        if (S.focus === i) a = 1;

        var tScale = 1 + (scrollMode ? 0.1 : 0.2) * a;
        var tTilt = scrollMode ? 0 : clamp(-dx / spacing, -1.2, 1.2) * 16 * a;
        var lean = scrollMode ? 0 : clamp(-dx / spacing, -1.2, 1.2) * 3 * a;
        var wind = Math.sin(t * 0.0013 + it.phase) * 0.9 + Math.sin(t * 0.00071 + it.phase * 2.3) * 0.5;

        var acc = -SPRING_K * (it.angle - (lean + wind)) - SPRING_C * it.vel;
        if (scrollMode) acc += -S.sv * (0.55 + 0.45 * a) * SCROLL_GAIN * 0.1;
        else if (S.active) acc += -S.vx * a * CURSOR_GAIN;
        it.vel += acc * dt;
        it.angle += it.vel * dt;
        it.scale += (tScale - it.scale) * sm;
        it.push += (tPush - it.push) * sm;
        it.tilt += (tTilt - it.tilt) * sm;
        it.el.style.transform =
          'translate3d(' + it.push.toFixed(2) + 'px,0,0) rotate(' + it.angle.toFixed(3) + 'deg) rotateY(' +
          it.tilt.toFixed(2) + 'deg) scale(' + it.scale.toFixed(4) + ')';
      }
      if (scrollMode && nearest !== S.center) {
        S.center = nearest;
        items.forEach(function (it, j) { it.el.classList.toggle('is-active', j === nearest); });
      }
      if (visible) rafId = requestAnimationFrame(frame);
    }

    /* ---------- entradas ---------- */
    function local(e) { var r = track.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

    viewport.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || scrollMode) return;
      var now = performance.now();
      var p = local(e);
      /* el ratón toma el control: se suelta el foco del teclado */
      if (S.focus >= 0 && document.activeElement === items[S.focus].el) items[S.focus].el.blur();
      var inRow = p.y > railY - 30 && p.y < railY + maxH * 1.2 + 80;
      if (S.active && inRow) {
        var dt = Math.max(8, now - lastPT);
        var v = (p.x - lastPX) / dt * 1000; // px/s
        S.vx = S.vx * 0.5 + clamp(v, -2600, 2600) * 0.5;
      }
      lastPX = p.x; lastPT = now;
      S.x = p.x; S.active = inRow;
      setHover(inRow ? pickAt(p.x, p.y) : -1);
      wake();
    });
    viewport.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'touch') return;
      S.active = false; setHover(-1); wake();
    });

    viewport.addEventListener('scroll', function () {
      if (!scrollMode) return;
      var now = performance.now();
      var sl = viewport.scrollLeft;
      var dt = Math.max(8, now - lastST);
      S.sv = S.sv * 0.5 + clamp((sl - lastSL) / dt * 1000, -4000, 4000) * 0.5;
      lastSL = sl; lastST = now;
      wake();
    }, { passive: true });

    holder.addEventListener('click', function (e) {
      var btn = e.target.closest('.rack-item');
      var idx = btn ? items.findIndex(function (x) { return x.el === btn; }) : -1;
      /* con ratón y prendas encimadas, abre la que se ve seleccionada (no la que quede debajo) */
      if (!scrollMode && e.detail > 0 && (e.pointerType || 'mouse') === 'mouse') {
        var p = local(e);
        idx = pickAt(p.x, p.y);
      }
      if (idx >= 0) onSelect(items[idx].p, items[idx].el);
    });

    holder.addEventListener('focusin', function (e) {
      var i = items.findIndex(function (it) { return it.el === e.target; });
      if (i < 0) return;
      items.forEach(function (it, j) { it.el.tabIndex = j === i ? 0 : -1; });
      S.focus = i;
      if (scrollMode) {
        e.target.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMq.matches ? 'auto' : 'smooth' });
        if (reduceMq.matches) items[i].el.classList.add('is-active');
      } else applyActive();
      if (!reduceMq.matches) { items[i].vel += (Math.random() < 0.5 ? -1 : 1) * 70; }
      wake();
    });
    holder.addEventListener('focusout', function (e) {
      var i = items.findIndex(function (it) { return it.el === e.target; });
      if (i >= 0 && S.focus === i) S.focus = -1;
      if (scrollMode) { if (reduceMq.matches && i >= 0) items[i].el.classList.remove('is-active'); }
      else applyActive();
      wake();
    });
    holder.addEventListener('keydown', function (e) {
      var i = items.findIndex(function (it) { return it.el === document.activeElement; });
      if (i < 0) return;
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = Math.min(items.length - 1, i + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = Math.max(0, i - 1);
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = items.length - 1;
      if (n !== null) { e.preventDefault(); items[n].el.focus(); }
    });

    /* ola de invitación: sugiere que las prendas se mueven y se pueden tocar */
    var invited = false;
    function invite() {
      if (invited || reduceMq.matches) return;
      invited = true;
      items.forEach(function (it, i) { setTimeout(function () { it.vel += 85; wake(); }, 120 + i * 95); });
    }

    /* ---------- visibilidad y arranque ---------- */
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { wake(); if (entries[0].intersectionRatio > 0.3 && ready) invite(); }
      else if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    }, { threshold: [0, 0.3] });
    io.observe(root);

    var ro = new ResizeObserver(function () { if (ready) layout(); });
    ro.observe(viewport);
    var onMq = function () { if (ready) layout(); };
    if (scrollMq.addEventListener) scrollMq.addEventListener('change', onMq);
    reduceMq.addEventListener && reduceMq.addEventListener('change', function () {
      if (reduceMq.matches) {
        items.forEach(function (it) { it.el.style.transform = ''; it.angle = it.vel = it.push = it.tilt = 0; it.scale = 1; });
      } else wake();
    });

    Promise.all(items.map(function (it) {
      return it.img.complete && it.img.naturalWidth ? Promise.resolve() :
        new Promise(function (r) { it.img.addEventListener('load', r, { once: true }); it.img.addEventListener('error', r, { once: true }); });
    })).then(function () {
      layout();
      ready = true;
      root.classList.add('is-ready');
      if (visible) { wake(); invite(); }
    });

    return { layout: layout, items: items };
  }

  window.Rack = { init: init };
})();
