/* ==========================================================================
   LÓGICA DE LA TIENDA
   catálogo · fichas · variantes · carrito · compra · contacto · avisos
   Los datos viven en data/*.js; aquí no hay contenido de marca.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- datos y utilidades ---------- */
  const CFG = window.STORE_CONFIG || {};
  const CONTACT = CFG.contact || {};
  const PRODUCTS = (window.STORE_PRODUCTS || []).filter(p => p && p.id && Array.isArray(p.colors) && p.colors.length);
  const LOOKS = window.STORE_LOOKS || [];
  const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  /* Un producto puede salir solo en el perchero (rack) con `catalog: false`: tiene su ficha,
     pero no aparece en el catálogo ni en sus filtros. */
  const CATALOG = PRODUCTS.filter(p => p.catalog !== false);
  const RACK = PRODUCTS.filter(p => p.rack).sort((a, b) => (a.rack.order || 0) - (b.rack.order || 0));
  const listFor = p => (CATALOG.includes(p) ? CATALOG : RACK.includes(p) ? RACK : [p]);
  PRODUCTS.forEach(p => { p.sizes = Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ['Única']; p.soldOut = p.soldOut || []; });

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const MAX_QTY = 10;

  let fmt;
  try { fmt = new Intl.NumberFormat((CFG.currency || {}).locale || 'es-MX', { style: 'currency', currency: (CFG.currency || {}).code || 'MXN' }); }
  catch (e) { fmt = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }); }
  const money = n => fmt.format(n);

  /* ---------- red de seguridad para imágenes ----------
     Si una imagen no carga (hosting que bloquea archivos, enlace roto, caché corrupta...) se
     reintenta una vez y, si sigue fallando, se sustituye por su copia incrustada
     (js/images-bundle.js, que solo se descarga en ese caso). Así nunca queda un hueco vacío. */
  const bundleWaiters = [];
  let bundleState = 0; // 0 = sin pedir, 1 = cargando, 2 = listo, 3 = no disponible
  function withBundle(cb) {
    if (bundleState === 2) return cb();
    if (bundleState === 3) return;
    bundleWaiters.push(cb);
    if (bundleState === 1) return;
    bundleState = 1;
    const s = document.createElement('script');
    s.src = 'js/images-bundle.js';
    s.onload = () => { bundleState = 2; bundleWaiters.splice(0).forEach(f => f()); };
    s.onerror = () => { bundleState = 3; bundleWaiters.length = 0; };
    document.head.appendChild(s);
  }
  function rescueImage(img) {
    const src = img.getAttribute('src') || '';
    if (!src || /^data:/i.test(src)) return;
    const base = src.split('?')[0];
    if (img.dataset.rescueFor !== base) { img.dataset.rescueFor = base; img.dataset.rescueTry = '0'; }
    const n = +img.dataset.rescueTry;
    if (n >= 2) return;                       // ya se intentó todo: no insistir
    img.dataset.rescueTry = String(n + 1);
    if (n === 0) { img.src = base + '?r=1'; return; }   // intento 1: volver a pedir el archivo
    withBundle(() => { const d = (window.IMG_BUNDLE || {})[base]; if (d) img.src = d; });  // intento 2: copia incrustada
  }
  document.addEventListener('error', e => { if (e.target instanceof HTMLImageElement) rescueImage(e.target); }, true);
  const checkImages = () => $$('img').forEach(img => { if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) rescueImage(img); });
  addEventListener('load', () => { setTimeout(checkImages, 1200); setTimeout(checkImages, 4000); });

  const colorOf = (p, id) => p.colors.find(c => c.id === id) || null;
  const firstImage = (p, colorId) => ((colorOf(p, colorId) || p.colors[0]).images || [])[0] || '';
  const safeHref = u => (/^(https?:|mailto:)/i.test(String(u || '').trim()) ? String(u).trim() : '');
  const waDigits = () => String(CONTACT.whatsapp || '').replace(/\D/g, '');
  const waLink = text => 'https://wa.me/' + waDigits() + (text ? '?text=' + encodeURIComponent(text) : '');

  const ICON = {
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    camera: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.2-2h5.6L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.5" r="3.4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 8.5h13l-1 11.2a1.6 1.6 0 0 1-1.6 1.4H8.1a1.6 1.6 0 0 1-1.6-1.4l-1-11.2Z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>'
  };

  /* ---------- marca ---------- */
  const brand = CFG.brand || {};
  $$('[data-brand-name]').forEach(el => { el.textContent = brand.name || 'Botez'; });
  const fn = $('[data-footer-note]'); if (fn && brand.footerNote) fn.textContent = brand.footerNote + ' · ';
  const ai = $('[data-ai-notice]'); if (ai) { ai.textContent = brand.aiNotice || ''; ai.hidden = !brand.aiNotice; }
  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
  document.title = (brand.name || 'Botez') + ' · Tienda en línea';

  /* ---------- toasts ---------- */
  const toastRegion = $('[data-toasts]');
  function toast(msg, action) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (action ? '<button type="button">' + esc(action.label) + '</button>' : '');
    if (action) el.querySelector('button').addEventListener('click', () => { action.run(); dismiss(); });
    toastRegion.appendChild(el);
    while (toastRegion.children.length > 2) toastRegion.firstElementChild.remove();
    const dismiss = () => { el.classList.add('out'); setTimeout(() => el.remove(), 220); };
    setTimeout(dismiss, 4200);
  }

  /* ---------- diálogos ---------- */
  const dlgProduct = $('#product-dialog'), dlgCart = $('#cart-dialog'), dlgCheckout = $('#checkout-dialog'), dlgNotice = $('#notice-dialog');
  const unlockIfIdle = () => { if (!$$('dialog[open]').length) document.documentElement.classList.remove('is-locked'); };
  function openDialog(dlg) {
    if (!dlg.open) dlg.showModal();
    document.documentElement.classList.add('is-locked');
    requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('is-open')));
  }
  function closeDialog(dlg, immediate) {
    if (!dlg.open) return;
    dlg.classList.remove('is-open');
    const done = () => { if (dlg.open) dlg.close(); unlockIfIdle(); };
    if (immediate) done(); else setTimeout(done, reduce.matches ? 170 : 300);
  }
  [dlgProduct, dlgCart, dlgCheckout, dlgNotice].forEach(dlg => {
    dlg.addEventListener('cancel', e => { e.preventDefault(); closeDialog(dlg); });
    dlg.addEventListener('click', e => { if (e.target === dlg) closeDialog(dlg); });
    dlg.addEventListener('close', unlockIfIdle);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-close]');
    if (b) closeDialog(b.closest('dialog'));
  });

  function notice(title, body, extra) {
    dlgNotice.innerHTML =
      '<div class="dlg-pad"><button type="button" class="dlg-close" data-close aria-label="Cerrar">' + ICON.close + '</button>' +
      '<h2 class="dlg-title" id="nt-title">' + esc(title) + '</h2>' +
      '<p style="margin-top:1rem;color:var(--ink-2)">' + body + '</p>' +
      '<div class="co-actions">' + (extra || '') + '<button type="button" class="btn btn--primary" data-close>Entendido</button></div></div>';
    openDialog(dlgNotice);
  }

  /* ---------- carrito ---------- */
  const CART_KEY = 'store.cart.v1';
  const Cart = {
    lines: [],
    load() {
      try { this.lines = (JSON.parse(localStorage.getItem(CART_KEY) || '[]') || []).filter(l => byId[l.id] && colorOf(byId[l.id], l.color)).map(l => ({ id: l.id, color: l.color, size: l.size, qty: Math.min(MAX_QTY, Math.max(1, +l.qty || 1)) })); }
      catch (e) { this.lines = []; }
    },
    save() { try { localStorage.setItem(CART_KEY, JSON.stringify(this.lines)); } catch (e) { /* sin almacenamiento: el carrito vive en memoria */ } },
    key: l => [l.id, l.color, l.size].join('|'),
    add(l) {
      const k = this.key(l), ex = this.lines.find(x => this.key(x) === k);
      if (ex) ex.qty = Math.min(MAX_QTY, ex.qty + l.qty); else this.lines.push({ id: l.id, color: l.color, size: l.size, qty: Math.min(MAX_QTY, l.qty) });
      this.save(); sync();
    },
    setQty(k, q) { const l = this.lines.find(x => this.key(x) === k); if (!l) return; l.qty = Math.min(MAX_QTY, Math.max(1, q)); this.save(); sync(); },
    remove(k) { this.lines = this.lines.filter(x => this.key(x) !== k); this.save(); sync(); },
    count() { return this.lines.reduce((s, l) => s + l.qty, 0); },
    full() { return this.lines.map(l => { const p = byId[l.id]; return Object.assign({}, l, { p, c: colorOf(p, l.color) }); }); },
    subtotal() { return this.full().reduce((s, l) => s + l.p.price * l.qty, 0); }
  };
  const countEl = $('[data-cart-count]'), cartBtn = $('[data-action="open-cart"]');
  function sync(bump) {
    const n = Cart.count();
    countEl.textContent = n;
    countEl.classList.toggle('is-empty', n === 0);
    cartBtn.setAttribute('aria-label', 'Abrir carrito, ' + n + (n === 1 ? ' artículo' : ' artículos'));
    if (bump && !reduce.matches) { countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump'); }
    if (dlgCart.open) renderCart();
  }

  /* ---------- variantes (compartido entre catálogo y ficha) ---------- */
  const initState = p => ({ color: p.colors.length === 1 ? p.colors[0].id : null, size: p.sizes.length === 1 && !p.soldOut.includes(p.sizes[0]) ? p.sizes[0] : null, qty: 1 });
  const missing = (p, st) => (!st.color ? 'color' : (!st.size ? 'size' : null));

  function variantsHTML(p, st, uid) {
    const colors = p.colors.length > 1 || p.colors[0].name
      ? '<div class="opt" data-opt="color"><div class="opt-label" id="' + uid + '-cl">Color <b>' + esc((colorOf(p, st.color) || {}).name || '') + '</b></div>' +
        '<div class="opt-row" role="radiogroup" aria-labelledby="' + uid + '-cl">' +
        p.colors.map(c => '<button type="button" role="radio" class="swatch" style="--c:' + esc(c.hex) + '" data-color="' + esc(c.id) + '" aria-checked="' + (st.color === c.id) + '" aria-label="' + esc(c.name) + '" title="' + esc(c.name) + '"></button>').join('') +
        '</div><p class="opt-error" role="alert"></p></div>' : '';
    const sizes = '<div class="opt" data-opt="size"><div class="opt-label" id="' + uid + '-sl">Talla <b>' + esc(st.size || '') + '</b></div>' +
      '<div class="opt-row" role="radiogroup" aria-labelledby="' + uid + '-sl">' +
      p.sizes.map(s => { const out = p.soldOut.includes(s); return '<button type="button" role="radio" class="size" data-size="' + esc(s) + '" aria-checked="' + (st.size === s) + '"' + (out ? ' disabled aria-label="' + esc(s) + ', agotada"' : '') + '>' + esc(s) + '</button>'; }).join('') +
      '</div><p class="opt-error" role="alert"></p></div>';
    return colors + sizes;
  }

  /* Conecta los grupos de variante de `root` con el estado `st`. */
  function bindVariants(root, p, st, onChange) {
    const roving = group => {
      const radios = $$('[role="radio"]:not([disabled])', group);
      const on = radios.find(r => r.getAttribute('aria-checked') === 'true') || radios[0];
      radios.forEach(r => { r.tabIndex = r === on ? 0 : -1; });
    };
    $$('.opt-row', root).forEach(roving);
    root.addEventListener('click', e => {
      const sw = e.target.closest('[data-color]'), sz = e.target.closest('[data-size]');
      if (sw && root.contains(sw)) { st.color = sw.dataset.color; paint(); onChange('color'); }
      else if (sz && root.contains(sz) && !sz.disabled) { st.size = sz.dataset.size; paint(); onChange('size'); }
    });
    root.addEventListener('keydown', e => {
      const r = e.target.closest('[role="radio"]');
      if (!r || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const group = r.parentElement, radios = $$('[role="radio"]:not([disabled])', group);
      const i = radios.indexOf(r), n = radios[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + radios.length) % radios.length];
      n.focus(); n.click();
    });
    function paint() {
      $$('[data-color]', root).forEach(b => b.setAttribute('aria-checked', String(b.dataset.color === st.color)));
      $$('[data-size]', root).forEach(b => b.setAttribute('aria-checked', String(b.dataset.size === st.size)));
      const cl = $('[data-opt="color"] .opt-label b', root); if (cl) cl.textContent = (colorOf(p, st.color) || {}).name || '';
      const sl = $('[data-opt="size"] .opt-label b', root); if (sl) sl.textContent = st.size || '';
      $$('.opt-row', root).forEach(roving);
      $$('.opt', root).forEach(o => { o.classList.remove('is-invalid'); const er = $('.opt-error', o); if (er) er.textContent = ''; });
    }
    return { repaint: paint };
  }

  function flagMissing(root, p, st) {
    const m = missing(p, st);
    if (!m) return false;
    const o = $('[data-opt="' + m + '"]', root);
    if (!o) return false;
    o.classList.remove('is-invalid'); void o.offsetWidth; o.classList.add('is-invalid');
    const er = $('.opt-error', o);
    if (er) er.textContent = m === 'color' ? 'Elige un color para continuar.' : 'Elige una talla para continuar.';
    const first = $('[role="radio"]:not([disabled])', o); if (first) (o.querySelector('[aria-checked="true"]') || first).focus({ preventScroll: false });
    return true;
  }

  /* ---------- animación "vuela al carrito" ---------- */
  function fly(fromImg) {
    if (reduce.matches || !fromImg || !fromImg.getBoundingClientRect) return;
    const a = fromImg.getBoundingClientRect(), b = cartBtn.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const clone = document.createElement('img');
    clone.className = 'fly'; clone.src = fromImg.currentSrc || fromImg.src; clone.alt = '';
    const size = Math.min(a.width, a.height, 190);
    clone.style.width = size + 'px'; clone.style.height = size + 'px';
    document.body.appendChild(clone);
    const sx = a.left + a.width / 2 - size / 2, sy = a.top + a.height / 2 - size / 2;
    const dx = b.left + b.width / 2 - size / 2 - sx, dy = b.top + b.height / 2 - size / 2 - sy;
    const anim = clone.animate([
      { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1)', opacity: 1 },
      { transform: 'translate(' + (sx + dx * 0.55) + 'px,' + (sy + dy * 0.55 - 90) + 'px) scale(.5)', opacity: 1, offset: 0.55 },
      { transform: 'translate(' + (sx + dx) + 'px,' + (sy + dy) + 'px) scale(.12)', opacity: 0.25 }
    ], { duration: 720, easing: 'cubic-bezier(0.77,0,0.175,1)', fill: 'forwards' });
    anim.onfinish = () => clone.remove();
    anim.oncancel = () => clone.remove();
  }

  /* ---------- acciones: agregar / comprar ---------- */
  function addToCart(p, st, imgEl, afterAdd) {
    Cart.add({ id: p.id, color: st.color, size: st.size, qty: st.qty || 1 });
    fly(imgEl);
    sync(true);
    toast(p.name + ' agregado al carrito', { label: 'Ver carrito', run: openCart });
    if (afterAdd) afterAdd();
  }
  function buyNow(p, st) {
    startCheckout([{ p, c: colorOf(p, st.color), size: st.size, qty: st.qty || 1 }], 'direct');
  }

  /* ---------- catálogo ---------- */
  const cardState = {};
  const catalogEl = $('[data-catalog]'), filtersEl = $('[data-filters]'), statusEl = $('[data-catalog-status]');
  function cardHTML(p) {
    const st = cardState[p.id] || (cardState[p.id] = initState(p));
    const tint = (colorOf(p, st.color) || p.colors[0]).hex;
    return '<article class="card glass reveal" data-id="' + esc(p.id) + '" style="--tint:' + esc(tint) + '" data-sheen>' +
      '<button type="button" class="card-stage" data-open aria-label="Ver ficha de ' + esc(p.name) + '">' +
      '<img src="' + esc(firstImage(p, st.color)) + '" alt="" decoding="async"><span class="quick" aria-hidden="true">Ver ficha</span></button>' +
      '<div class="card-body"><div class="card-title"><h3 class="card-name-wrap"><button type="button" class="card-name" data-open>' + esc(p.name) + '</button></h3><span class="card-price">' + money(p.price) + '</span></div>' +
      '<p class="card-desc">' + esc(p.description || '') + '</p>' +
      '<div class="card-opts">' + variantsHTML(p, st, 'c-' + p.id) + '</div>' +
      '<div class="card-actions"><button type="button" class="btn btn--primary" data-act="add">Agregar</button><button type="button" class="btn btn--glass" data-act="buy">Comprar</button></div></div></article>';
  }
  function renderCatalog() {
    if (!CATALOG.length) { catalogEl.innerHTML = '<p class="empty-state">Pronto habrá prendas disponibles.</p>'; return; }
    catalogEl.innerHTML = CATALOG.map(cardHTML).join('');
    /* hasta 8 prendas: el catálogo cabe en una sola pantalla (CSS .is-fit); con más, se desplaza normal */
    $('#catalogo').classList.toggle('is-fit', CATALOG.length <= 8);
    $$('.card', catalogEl).forEach((card, i) => {
      const p = byId[card.dataset.id], st = cardState[p.id];
      card.style.setProperty('--d', Math.min(i % 4, 3) * 0.06 + 's');
      bindVariants(card, p, st, what => {
        if (what === 'color') {
          const img = $('.card-stage img', card);
          img.src = firstImage(p, st.color);
          card.style.setProperty('--tint', colorOf(p, st.color).hex);
        }
      });
      card.addEventListener('click', e => {
        if (e.target.closest('[data-open]')) { openProduct(p.id, e.target.closest('[data-open]'), CATALOG); return; }
        const act = e.target.closest('[data-act]'); if (!act) return;
        const bar = $('.card-body', card);
        if (flagMissing(card, p, st)) return;
        if (act.dataset.act === 'add') {
          addToCart(p, st, $('.card-stage img', card), () => { act.classList.add('is-done'); act.textContent = 'Agregado'; setTimeout(() => { act.classList.remove('is-done'); act.textContent = 'Agregar'; }, 1500); });
        } else buyNow(p, st);
        void bar;
      });
    });
    observeReveal();
  }
  function renderFilters() {
    const cats = [...new Set(CATALOG.map(p => p.category).filter(Boolean))];
    if (cats.length < 2) { filtersEl.hidden = true; return; }
    filtersEl.innerHTML = ['Todo'].concat(cats).map((c, i) => '<button type="button" class="chip" data-cat="' + (i ? esc(c) : '') + '" aria-pressed="' + (i === 0) + '">' + esc(c) + '</button>').join('');
    filtersEl.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', filtersEl).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const cat = b.dataset.cat; let n = 0;
      $$('.card', catalogEl).forEach(card => {
        const show = !cat || byId[card.dataset.id].category === cat;
        card.hidden = !show;
        if (show) { n++; card.style.setProperty('--d', Math.min(n - 1, 5) * 0.045 + 's'); card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); }
      });
      statusEl.textContent = 'Mostrando ' + n + (n === 1 ? ' prenda' : ' prendas') + (cat ? ' de ' + cat : '');
    });
  }

  /* ---------- ficha de producto ---------- */
  let pd = null; // { p, st, imgIdx, images }
  function galleryOf(p) { return p.colors.flatMap(c => (c.images || []).map(src => ({ src, color: c.id }))); }
  function productHTML() {
    const { p, st } = pd;
    const g = pd.images;
    const thumbs = g.length > 1 ? '<div class="pd-thumbs" role="group" aria-label="Imágenes del producto">' + g.map((im, i) =>
      '<button type="button" class="thumb" data-i="' + i + '" aria-label="Imagen ' + (i + 1) + ' de ' + g.length + (colorOf(p, im.color) ? ', ' + esc(colorOf(p, im.color).name) : '') + '" aria-current="' + (i === pd.imgIdx) + '"><img src="' + esc(im.src) + '" alt=""></button>').join('') + '</div>' : '<div></div>';
    const nav = pd.list.length > 1
      ? '<div class="pd-nav"><button type="button" data-nav="-1">← Anterior</button><span aria-hidden="true">·</span><button type="button" data-nav="1">Siguiente →</button></div>' : '';
    return '<div class="pd" style="--tint:' + esc((g[pd.imgIdx] && colorOf(p, g[pd.imgIdx].color) || p.colors[0]).hex) + '">' +
      '<div class="pd-media"><button type="button" class="pd-stage" data-zoom aria-pressed="false" aria-label="Ampliar imagen">' +
      '<img src="' + esc((g[pd.imgIdx] || {}).src || '') + '" alt="' + esc(p.name) + '">' + '</button>' + thumbs + '</div>' +
      '<div class="pd-info"><button type="button" class="dlg-close" data-close aria-label="Cerrar ficha">' + ICON.close + '</button>' +
      '<p class="pd-cat">' + esc(p.category || '') + '</p><h2 class="dlg-title" id="pd-title">' + esc(p.name) + '</h2>' +
      '<p class="pd-price">' + money(p.price) + '</p><p class="pd-desc">' + esc(p.description || '') + '</p>' +
      '<div data-variants>' + variantsHTML(p, st, 'pd') + '</div>' +
      '<div class="pd-qty"><span class="opt-label">Cantidad</span><div class="qty" role="group" aria-label="Cantidad"><button type="button" data-q="-1" aria-label="Menos">−</button><output aria-live="polite">' + st.qty + '</output><button type="button" data-q="1" aria-label="Más">+</button></div></div>' +
      '<div class="pd-actions"><button type="button" class="btn btn--primary btn--lg" data-act="add">Agregar al carrito</button><button type="button" class="btn btn--glass btn--lg" data-act="buy">Comprar directamente</button>' + nav + '</div></div></div>';
  }
  /* `list` = productos entre los que mueven «Anterior / Siguiente» (el perchero o el catálogo,
     según desde dónde se abrió la ficha). */
  function openProduct(id, trigger, list) {
    const p = byId[id]; if (!p) return;
    list = list && list.includes(p) ? list : listFor(p);
    const prev = cardState[id];
    const st = prev ? { color: prev.color, size: prev.size, qty: 1 } : initState(p);
    const images = galleryOf(p);
    let imgIdx = 0;
    if (st.color) { const i = images.findIndex(im => im.color === st.color); if (i >= 0) imgIdx = i; }
    pd = { p, st, images, imgIdx, trigger, list };
    dlgProduct.innerHTML = productHTML();
    bindProduct();
    openDialog(dlgProduct);
  }
  function bindProduct() {
    const root = dlgProduct, { p, st } = pd;
    const stage = $('.pd-stage', root), img = $('.pd-stage img', root), media = $('.pd-media', root), pdEl = $('.pd', root);
    const setImage = i => {
      pd.imgIdx = i; const im = pd.images[i]; if (!im) return;
      img.style.opacity = '0';
      setTimeout(() => { img.src = im.src; img.style.opacity = ''; }, reduce.matches ? 0 : 110);
      $$('.thumb', root).forEach((t, k) => t.setAttribute('aria-current', String(k === i)));
      const c = colorOf(p, im.color); if (c) pdEl.style.setProperty('--tint', c.hex);
    };
    const v = bindVariants($('[data-variants]', root), p, st, what => {
      if (what === 'color') { const i = pd.images.findIndex(im => im.color === st.color); if (i >= 0) setImage(i); }
    });
    $$('.thumb', root).forEach(t => t.addEventListener('click', () => {
      const i = +t.dataset.i; setImage(i);
      const c = pd.images[i].color; if (c && st.color !== c) { st.color = c; v.repaint(); }
    }));
    stage.addEventListener('click', () => { const on = !stage.classList.contains('is-zoom'); stage.classList.toggle('is-zoom', on); stage.setAttribute('aria-pressed', String(on)); });
    stage.addEventListener('pointermove', e => { if (!stage.classList.contains('is-zoom')) return; const r = stage.getBoundingClientRect(); img.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%'); img.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%'); });
    stage.addEventListener('pointerleave', () => stage.classList.remove('is-zoom'));
    $$('[data-q]', root).forEach(b => b.addEventListener('click', () => { st.qty = Math.min(MAX_QTY, Math.max(1, st.qty + +b.dataset.q)); $('.qty output', root).textContent = st.qty; }));
    $$('[data-nav]', root).forEach(b => b.addEventListener('click', () => {
      const L = pd.list, i = (L.indexOf(p) + +b.dataset.nav + L.length) % L.length;
      const np = L[i], nst = initState(np), ni = galleryOf(np);
      pd = { p: np, st: nst, images: ni, imgIdx: 0, trigger: pd.trigger, list: L };
      dlgProduct.innerHTML = productHTML(); bindProduct();
      const t = $('.dlg-title', dlgProduct); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    }));
    $$('[data-act]', root).forEach(b => b.addEventListener('click', () => {
      if (flagMissing(root, p, st)) return;
      if (b.dataset.act === 'add') {
        addToCart(p, st, img, () => closeDialog(dlgProduct));
      } else { closeDialog(dlgProduct, true); buyNow(p, st); }
    }));
  }

  /* ---------- carrito (cajón) ---------- */
  function lineHTML(l) {
    const k = Cart.key(l), name = esc(l.p.name);
    const meta = [l.c.name, l.size].filter(Boolean).map(esc).join(' · ');
    return '<li class="line" style="--tint:' + esc(l.c.hex) + '" data-key="' + esc(k) + '"><div class="line-img"><img src="' + esc(firstImage(l.p, l.color)) + '" alt=""></div>' +
      '<div class="line-info"><p class="line-name">' + name + '</p><p class="line-meta">' + meta + '</p>' +
      '<div class="line-row"><div class="qty" role="group" aria-label="Cantidad de ' + name + '"><button type="button" data-line="dec" aria-label="Menos">−</button><output>' + l.qty + '</output><button type="button" data-line="inc" aria-label="Más">+</button></div><span class="line-price">' + money(l.p.price * l.qty) + '</span></div>' +
      '<button type="button" class="link-btn" data-line="rm" style="justify-self:start">Quitar</button></div></li>';
  }
  function renderCart() {
    const lines = Cart.full();
    const focusKey = document.activeElement && document.activeElement.closest ? (function () { const li = document.activeElement.closest('.line'); return li ? li.dataset.key + '|' + (document.activeElement.dataset.line || '') : ''; })() : '';
    dlgCart.innerHTML =
      '<div class="cart"><div class="cart-head"><button type="button" class="dlg-close" data-close aria-label="Cerrar carrito">' + ICON.close + '</button><h2 class="dlg-title" id="cart-title">Tu carrito</h2>' +
      '<p class="fine" style="margin-top:.4rem">' + (lines.length ? Cart.count() + (Cart.count() === 1 ? ' artículo' : ' artículos') : '') + '</p></div>' +
      (lines.length
        ? '<ul class="cart-list">' + lines.map(lineHTML).join('') + '</ul>'
        : '<div class="cart-list"><div class="cart-empty">' + ICON.bag + '<p>Tu carrito está vacío.</p><button type="button" class="btn btn--glass" data-act="explore">Explorar prendas</button></div></div>') +
      '<div class="cart-foot"><div class="subtotal"><span>Subtotal</span><strong>' + money(Cart.subtotal()) + '</strong></div>' +
      '<button type="button" class="btn btn--primary btn--lg" data-act="checkout"' + (lines.length ? '' : ' disabled') + '>Continuar con la compra</button>' +
      '<button type="button" class="link-btn" data-close style="justify-self:center">Seguir explorando</button></div></div>';
    if (focusKey) {
      const [k, a] = [focusKey.slice(0, focusKey.lastIndexOf('|')), focusKey.slice(focusKey.lastIndexOf('|') + 1)];
      const li = $$('.line', dlgCart).find(x => x.dataset.key === k), btn = li && $('[data-line="' + a + '"]', li);
      if (btn) btn.focus(); else { const first = $('.cart-list button', dlgCart) || $('.dlg-close', dlgCart); if (first) first.focus(); }
    }
  }
  dlgCart.addEventListener('click', e => {
    const ln = e.target.closest('[data-line]');
    if (ln) {
      const li = ln.closest('.line'), k = li.dataset.key, l = Cart.lines.find(x => Cart.key(x) === k); if (!l) return;
      if (ln.dataset.line === 'inc') Cart.setQty(k, l.qty + 1);
      else if (ln.dataset.line === 'dec') Cart.setQty(k, l.qty - 1);
      else Cart.remove(k);
      return;
    }
    const act = e.target.closest('[data-act]'); if (!act) return;
    if (act.dataset.act === 'checkout' && Cart.lines.length) { closeDialog(dlgCart, true); startCheckout(Cart.full(), 'cart'); }
    if (act.dataset.act === 'explore') { closeDialog(dlgCart); $('#catalogo').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' }); }
  });
  function openCart() { renderCart(); openDialog(dlgCart); }

  /* ---------- compra y métodos de pago ---------- */
  function orderText(lines, subtotal) {
    return 'Hola, quiero hacer este pedido:\n' + lines.map(l => '• ' + l.qty + ' × ' + l.p.name + ' (' + [l.c.name, l.size].filter(Boolean).join(', ') + ') — ' + money(l.p.price * l.qty)).join('\n') + '\nSubtotal: ' + money(subtotal);
  }
  function startCheckout(lines, source) {
    const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
    const order = { lines: lines.map(l => ({ name: l.p.name, size: l.size, color: l.c.name, qty: l.qty, unitPrice: l.p.price })), subtotal, currency: (CFG.currency || {}).code || 'MXN', source };
    const pays = Array.isArray(CFG.payments) ? CFG.payments : [];
    const live = pays.filter(m => m && (m.type === 'link' ? safeHref(m.url) : m.type === 'custom' ? typeof m.handler === 'function' : m.type === 'info'));
    const hasWa = !!waDigits(), mail = CONTACT.email;
    const sendHref = hasWa ? waLink(orderText(lines, subtotal)) : (mail ? 'mailto:' + mail + '?subject=' + encodeURIComponent('Pedido') + '&body=' + encodeURIComponent(orderText(lines, subtotal)) : '');

    dlgCheckout.innerHTML =
      '<div class="dlg-pad"><button type="button" class="dlg-close" data-close aria-label="Cerrar">' + ICON.close + '</button>' +
      '<h2 class="dlg-title" id="co-title">' + (source === 'direct' ? 'Compra directa' : 'Finalizar compra') + '</h2>' +
      '<ul class="co-lines">' + lines.map(l => '<li><span>' + l.qty + ' × ' + esc(l.p.name) + ' <span style="color:var(--ink-2)">(' + esc([l.c.name, l.size].filter(Boolean).join(', ')) + ')</span></span><span>' + money(l.p.price * l.qty) + '</span></li>').join('') +
      '<li class="co-total"><span>Subtotal</span><span>' + money(subtotal) + '</span></li></ul>' +
      '<h3 class="co-h">Métodos de pago</h3>' +
      (live.length
        ? '<div class="pay-list">' + live.map((m, i) => {
          const inner = '<b>' + esc(m.label || 'Método de pago') + '</b>' + (m.description ? '<span>' + esc(m.description) + '</span>' : '');
          if (m.type === 'link') return '<a class="pay" href="' + esc(safeHref(m.url)) + '" target="_blank" rel="noopener noreferrer">' + inner + '</a>';
          return '<div><button type="button" class="pay" data-pay="' + i + '">' + inner + '</button>' + (m.type === 'info' && m.details ? '<div class="pay-details" hidden>' + esc(m.details) + '</div>' : '') + '</div>';
        }).join('') + '</div>'
        : '<div class="co-note"><strong>Pago al confirmar tu pedido</strong><span>Esta tienda no cobra en línea. Al enviar tu pedido te confirmamos disponibilidad y coordinamos contigo el pago y la entrega.</span></div>') +
      '<div class="co-actions">' +
      (sendHref
        ? '<a class="btn btn--primary btn--lg" href="' + esc(sendHref) + '" target="_blank" rel="noopener noreferrer">Enviar pedido por ' + (hasWa ? 'WhatsApp' : 'correo') + '</a>'
        : '<button type="button" class="btn btn--primary btn--lg" disabled aria-disabled="true">Enviar pedido (no disponible por ahora)</button>') +
      '<button type="button" class="btn btn--ghost" data-close>' + (source === 'cart' ? 'Volver al carrito' : 'Cerrar') + '</button></div></div>';
    $$('[data-pay]', dlgCheckout).forEach(b => b.addEventListener('click', () => {
      const m = live[+b.dataset.pay];
      if (m.type === 'info') { const d = b.parentElement.querySelector('.pay-details'); if (d) d.hidden = !d.hidden; }
      else if (m.type === 'custom') { try { m.handler(order); } catch (err) { toast('No se pudo iniciar el pago.'); } }
    }));
    if (source === 'cart') dlgCheckout.addEventListener('close', function back() { dlgCheckout.removeEventListener('close', back); }, { once: true });
    openDialog(dlgCheckout);
  }

  /* ---------- pedidos y contacto ---------- */
  function orderHref() {
    const o = CFG.orders || {}, mail = CONTACT.email;
    if (o.mode === 'url' && safeHref(o.url)) return safeHref(o.url);
    if (o.mode === 'email' && mail) return 'mailto:' + mail + '?subject=' + encodeURIComponent('Pedido');
    if ((!o.mode || o.mode === 'whatsapp') && waDigits()) return waLink((CONTACT.messages || {}).order);
    return '';
  }
  function go(href) { if (/^mailto:/i.test(href)) location.href = href; else window.open(href, '_blank', 'noopener,noreferrer'); }
  function orderFlow() {
    const href = orderHref();
    if (href) return go(href);
    notice('Pedidos no disponibles por ahora',
      'En este momento no podemos recibir pedidos por este medio. Inténtalo de nuevo más tarde.');
  }
  function questionFlow() {
    if (waDigits()) return go(waLink((CONTACT.messages || {}).question));
    if (CONTACT.email) return go('mailto:' + CONTACT.email);
    notice('Contacto no disponible por ahora',
      'En este momento no tenemos un medio de contacto disponible. Inténtalo de nuevo más tarde.');
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-action]'); if (!a) return;
    const act = a.dataset.action;
    if (act === 'order') orderFlow();
    else if (act === 'open-cart') openCart();
    else if (act === 'contact-question') questionFlow();
  });

  function renderContact() {
    const links = [];
    if (waDigits()) links.push('<li><a href="' + esc(waLink('')) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>');
    if (CONTACT.email) links.push('<li><a href="mailto:' + esc(CONTACT.email) + '">' + esc(CONTACT.email) + '</a></li>');
    if (safeHref(CONTACT.instagram)) links.push('<li><a href="' + esc(safeHref(CONTACT.instagram)) + '" target="_blank" rel="noopener noreferrer">Instagram</a></li>');
    const ul = $('[data-contact-links]'); ul.innerHTML = links.join(''); ul.hidden = !links.length;
  }

  /* ---------- personas con la marca ---------- */
  function renderLooks() {
    const el = $('[data-looks]');
    el.innerHTML = LOOKS.map((l, i) => l.src
      ? '<figure class="look reveal" style="--d:' + (i % 3) * 0.07 + 's' + (l.pos ? ';--pos:' + esc(l.pos) : '') + '"><img src="' + esc(l.src) + '" alt="' + esc(l.alt || '') + '" decoding="async">' +
        (l.caption ? '<figcaption>' + esc(l.caption) + '</figcaption>' : '') + '</figure>'
      : '<figure class="look look--empty reveal" style="--d:' + (i % 3) * 0.07 + 's">' + ICON.camera + '<strong>Próximamente</strong><span>Pronto compartiremos aquí fotos de personas usando nuestras prendas.</span></figure>').join('');
  }

  /* ---------- aparición, encabezado y brillo del cristal ---------- */
  /* Las tarjetas y bloques con .reveal solo se ocultan (CSS: html.reveal-on) cuando este script ya
     comprobó qué hay en pantalla, y se revelan por tres vías independientes: IntersectionObserver,
     un chequeo en scroll/resize y unos chequeos de respaldo. Así ninguna prenda queda en blanco. */
  function revealVisible() {
    const limit = innerHeight * 0.96;
    $$('.reveal:not(.in)').forEach(el => { if (!el.hidden && el.getBoundingClientRect().top < limit) el.classList.add('in'); });
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.04, rootMargin: '0px 0px -4% 0px' }) : null;
  function observeReveal() { $$('.reveal:not(.in)').forEach(el => io && io.observe(el)); revealVisible(); }
  let revealRaf = 0;
  const queueReveal = () => { if (!revealRaf) revealRaf = requestAnimationFrame(() => { revealRaf = 0; revealVisible(); }); };
  addEventListener('scroll', queueReveal, { passive: true });
  addEventListener('resize', queueReveal);
  addEventListener('hashchange', queueReveal);
  addEventListener('load', queueReveal);
  [400, 1500, 4000].forEach(t => setTimeout(revealVisible, t));

  const header = $('#site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let raf = 0, last = null;
    document.addEventListener('pointermove', e => {
      last = e; if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0; const g = last.target.closest && last.target.closest('.glass'); if (!g) return;
        const r = g.getBoundingClientRect();
        g.style.setProperty('--mx', (last.clientX - r.left) + 'px'); g.style.setProperty('--my', (last.clientY - r.top) + 'px');
      });
    }, { passive: true });
  }


  /* ---------- arranque ---------- */
  Cart.load(); sync();
  renderCatalog(); renderFilters(); renderLooks(); renderContact();
  observeReveal();
  document.documentElement.classList.add('reveal-on');

  if (window.Rack) window.Rack.init({ root: $('[data-rack]'), products: PRODUCTS, format: money, onSelect: (p, el) => openProduct(p.id, el, RACK) });

  const hero = $('#inicio');
  if (window.HERO_ASSETS && window.HERO_ASSETS.bg) hero.style.setProperty('--hero-poster', 'url("' + window.HERO_ASSETS.bg + '")');
  let ok = false;
  try { ok = !!(window.Hero3D && window.Hero3D.init($('[data-hero-stage]'), $('[data-hero-canvas]'), hero)); } catch (err) { ok = false; if (window.console) console.warn('Hero 3D no disponible:', err); }
  if (!ok) hero.classList.add('no-webgl');

  /* expone lo mínimo para depurar desde la consola */
  window.Store = { Cart, openProduct, openCart };
})();
