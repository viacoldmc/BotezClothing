/* ==========================================================================
   ENTRADA ANIMADA (antes de la portada)
   Un telón de cristal pastel con el nombre de la marca que aparece letra por
   letra; cuando la portada está lista (fuentes + escena 3D) el telón se abre en
   dos y la portada entra. Se puede saltar con clic, Enter, Espacio o Esc.
   Solo dura ~2 s. Con movimiento reducido: solo fundidos y más corta.
   Si algo fallara, el script de <head> la quita a los 8 s (nunca bloquea la tienda).
   ========================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var intro = document.querySelector('[data-intro]');
  if (!intro || !root.classList.contains('intro-on')) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MIN_MS = reduce ? 600 : 2000;   // tiempo mínimo a la vista, medido desde que empezó la carga
  var MAX_MS = 5000;                  // tope: abre aunque la escena 3D tarde

  /* el nombre sale de la configuración (el HTML trae "Botez" por defecto) */
  try {
    var name = window.STORE_CONFIG && window.STORE_CONFIG.brand && window.STORE_CONFIG.brand.name;
    var word = intro.querySelector('[data-intro-word]');
    if (name && word && word.textContent !== name) {
      word.textContent = '';
      Array.prototype.forEach.call(name, function (ch, i) {
        var s = document.createElement('span');
        s.style.setProperty('--i', i);
        s.textContent = ch === ' ' ? '\u00a0' : ch;
        word.appendChild(s);
      });
    }
  } catch (e) { /* se queda el texto por defecto */ }

  /* mientras dura: la página de atrás no se desplaza ni recibe foco */
  var guarded = Array.prototype.slice.call(document.querySelectorAll('#main, #site-header, .site-footer'));
  guarded.forEach(function (el) { el.setAttribute('inert', ''); });
  var SCROLL_KEYS = { PageDown: 1, PageUp: 1, ArrowDown: 1, ArrowUp: 1, Home: 1, End: 1 };
  var stop = function (e) { e.preventDefault(); };
  var onKey = function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); finish(); }
    else if (SCROLL_KEYS[e.key]) e.preventDefault();
  };
  addEventListener('wheel', stop, { passive: false });
  addEventListener('touchmove', stop, { passive: false });
  addEventListener('keydown', onKey);
  intro.addEventListener('click', function () { finish(); });

  var done = false;
  function finish() {
    if (done) return;
    done = true;
    removeEventListener('wheel', stop);
    removeEventListener('touchmove', stop);
    removeEventListener('keydown', onKey);
    guarded.forEach(function (el) { el.removeAttribute('inert'); });
    intro.classList.add('intro--out');   // el telón se abre
    root.classList.remove('intro-on');   // la portada entra
    setTimeout(function () { if (intro.parentNode) intro.parentNode.removeChild(intro); }, reduce ? 700 : 1600);
  }

  /* ¿lista la portada? (primer cuadro 3D dibujado, o sin WebGL) */
  var hero = document.getElementById('inicio');
  var fontsReady = false;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fontsReady = true; }, function () { fontsReady = true; });
  else fontsReady = true;
  var heroReady = function () { return !hero || hero.classList.contains('is-live') || hero.classList.contains('no-webgl'); };

  (function check() {
    if (done) return;
    var t = performance.now();
    if (t >= MAX_MS || (t >= MIN_MS && fontsReady && heroReady())) finish();
    else setTimeout(check, 80);
  })();
})();
