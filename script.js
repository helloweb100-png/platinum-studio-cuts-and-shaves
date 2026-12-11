/* =====================================================================
   PLATINUM STUDIO CUTS AND SHAVES · «La navaja de luz»
   Un único motor de scroll (rAF) que escribe --p / --sp en CSS.
   Todo es opcional: si algo falla, el contenido queda visible (los
   estados ocultos solo existen bajo html.go, que se añade al final).
   ===================================================================== */
(function () {
  'use strict';

  /* ----- ÚNICA constante del número de WhatsApp (formato 52 + 10 dígitos) ----- */
  var WHATSAPP_NUMBER = "523317494717";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var fine = false;
  try { fine = matchMedia('(hover:hover) and (pointer:fine)').matches; } catch (e) {}
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var safe = function (fn, name) { try { fn(); } catch (e) { if (window.console) console.warn('[platinum] ' + (name || fn.name || 'init'), e); } };
  var lenis = null;
  var ready = false;

  function setReady() {
    if (ready) return;
    ready = true;
    document.body.classList.add('is-ready');
    setTimeout(function () {
      var tip = $('#waTip');
      if (tip) { tip.classList.add('show'); setTimeout(function () { tip.classList.remove('show'); }, 5200); }
    }, 4000);
  }
  /* Garantía: la intro arranca aunque el cargador falle */
  setTimeout(setReady, 2300);

  /* ===================== WhatsApp ===================== */
  function waUrl(msg) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg || 'Hola Platinum Studio, quiero agendar mi cita.');
  }
  function initWA() {
    if (!WHATSAPP_NUMBER) { root.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach(function (a) {
      if (a.tagName === 'A') {
        a.setAttribute('href', waUrl(a.getAttribute('data-wa-msg')));
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      }
    });
    $$('[data-tel]').forEach(function (a) {
      a.setAttribute('href', 'tel:+' + WHATSAPP_NUMBER);
    });
  }

  /* ===================== Cargador ===================== */
  function initLoader() {
    var L = $('#loader');
    if (!L) { setReady(); return; }
    var ring = $('.ld-ring-fg', L), num = $('.ld-num', L);
    var C = 2 * Math.PI * 58;
    var finished = false, removed = false;
    var DUR = 1450;
    function remove() {
      if (removed) return; removed = true;
      if (L.parentNode) L.parentNode.removeChild(L);
    }
    function finish() {
      if (finished) return; finished = true;
      if (ring) ring.style.strokeDashoffset = 0;
      if (num) num.textContent = '100';
      L.classList.add('done');
      setReady();
      setTimeout(remove, 650);
    }
    var t0 = performance.now();
    function step(now) {
      var k = clamp((now - t0) / DUR);
      var e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      if (ring) ring.style.strokeDashoffset = C * (1 - e);
      if (num) num.textContent = ('00' + Math.round(e * 100)).slice(-3);
      if (k < 1 && !finished) requestAnimationFrame(step); else finish();
    }
    requestAnimationFrame(step);
    setTimeout(finish, 1700);
    setTimeout(function () { finish(); remove(); }, 2200);
  }

  /* ===================== Titular dividido en letras ===================== */
  function initSplit() {
    var idx = 0;
    $$('.split').forEach(function (el) {
      var txt = el.textContent.trim();
      var sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = txt;
      var vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
      var words = txt.split(' ');
      words.forEach(function (word, wi) {
        var w = document.createElement('span'); w.className = 'wd';
        Array.prototype.forEach.call(word, function (c) {
          var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.setProperty('--i', idx++);
          w.appendChild(s);
        });
        vis.appendChild(w);
        if (wi < words.length - 1) vis.appendChild(document.createTextNode(' '));
      });
      el.textContent = '';
      el.appendChild(sr); el.appendChild(vis);
      idx += 2;
    });
  }

  /* ===================== Manifiesto por palabras ===================== */
  var manWords = [];
  function initManifesto() {
    var el = $('.man-text');
    if (!el) return;
    var frag = document.createDocumentFragment();
    function add(text, cls) {
      text.split(/\s+/).filter(Boolean).forEach(function (wd) {
        var s = document.createElement('span');
        s.className = 'w' + (cls ? ' ' + cls : '');
        s.textContent = wd;
        manWords.push(s);
        frag.appendChild(s); frag.appendChild(document.createTextNode(' '));
      });
    }
    Array.prototype.forEach.call(el.childNodes, function (c) {
      if (c.nodeType === 3) add(c.textContent, '');
      else add(c.textContent, c.classList.contains('gold') ? 'gold' : '');
    });
    el.textContent = '';
    el.appendChild(frag);
  }
  function manUpdate(p) {
    var n = manWords.length;
    if (!n) return;
    var q = clamp((p - .06) / .62);
    for (var i = 0; i < n; i++) {
      var l = clamp(q * (n + 3) - i, 0, 1);
      var g = (l > 0 && l < 1) ? Math.sin(l * Math.PI) : 0;
      manWords[i].style.setProperty('--l', l.toFixed(3));
      manWords[i].style.setProperty('--g', g.toFixed(3));
    }
  }

  /* ===================== Cintas (marquee con velocidad de scroll) ===================== */
  var mqs = [];
  var mqVisible = true;
  function buildMarquees() {
    mqs.forEach(function (m) {
      while (m.track.children.length > 1) m.track.removeChild(m.track.lastChild);
      m.w = m.g.offsetWidth || 1;
      var need = innerWidth + m.w * 1.5, guard = 0;
      while (m.track.scrollWidth < need && guard++ < 12) {
        var c = m.g.cloneNode(true); c.setAttribute('aria-hidden', 'true'); m.track.appendChild(c);
      }
    });
  }
  function initMarquees() {
    $$('[data-mq]').forEach(function (el) {
      var g = $('.mq-g', el);
      if (!g) return;
      mqs.push({ el: el, track: el, g: g, dir: parseFloat(el.getAttribute('data-mq')) || 1, x: 0, w: 1 });
    });
    if (!mqs.length) return;
    buildMarquees();
    addEventListener('resize', buildMarquees);
    var rib = $('.ribbons');
    if (rib && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { mqVisible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(rib);
    }
    if (reduce) return;
    var last = performance.now(), lastY = scrollY, boost = 0, sign = 1;
    function loop(now) {
      var dt = Math.min(48, now - last) / 1000; last = now;
      var dy = scrollY - lastY; lastY = scrollY;
      boost += (Math.min(900, Math.abs(dy) * 60) - boost) * .08;
      if (dy > .5) sign += (1 - sign) * .12; else if (dy < -.5) sign += (-1 - sign) * .12;
      if (mqVisible) {
        mqs.forEach(function (m) {
          m.x += (70 + boost) * sign * m.dir * dt;
          var w = m.w || 1;
          m.x = ((m.x % w) + w) % w;
          m.track.style.transform = 'translate3d(' + (-m.x).toFixed(2) + 'px,0,0)';
        });
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ===================== Conteo de precios ===================== */
  function countUp(el) {
    if (el.__counted) return; el.__counted = true;
    var to = parseFloat(el.getAttribute('data-count')) || 0;
    var fmt = function (n) { return Math.round(n).toLocaleString('es-MX'); };
    if (reduce) { el.textContent = fmt(to); return; }
    var obj = { v: 0 };
    el.textContent = '0';
    if (window.anime) {
      window.anime({ targets: obj, v: to, duration: 1200, easing: 'easeOutExpo', update: function () { el.textContent = fmt(obj.v); }, complete: function () { el.textContent = fmt(to); } });
    } else {
      var t0 = performance.now();
      (function s(now) {
        var k = clamp((now - t0) / 1200), e = 1 - Math.pow(1 - k, 4);
        el.textContent = fmt(to * e);
        if (k < 1) requestAnimationFrame(s); else el.textContent = fmt(to);
      })(t0);
    }
  }

  /* ===================== Revelados (IO + respaldo por geometría) ===================== */
  var pending = [];
  function reveal(el) {
    if (el.__in) return; el.__in = true;
    el.classList.add('in');
    $$('[data-count]', el).forEach(countUp);
    if (el.classList.contains('pk')) {
      $$('.pk').forEach(function (p) { if (p !== el) reveal(p); });
    }
  }
  function geoReveal() {
    if (!pending.length) return;
    var vh = innerHeight, vw = innerWidth;
    pending = pending.filter(function (el) {
      if (el.__in) return false;
      var r = el.getBoundingClientRect();
      if (r.top < vh * .96 && r.bottom > 0 && r.left < vw && r.right > 0) { reveal(el); return false; }
      return true;
    });
  }
  function initReveal() {
    pending = $$('.rv, .rvm, .rvs');
    $$('.rvs').forEach(function (p) { Array.prototype.forEach.call(p.children, function (c, i) { c.style.setProperty('--i', i); }); });
    $$('.pk').forEach(function (p) { $$('.pk-list li', p).forEach(function (li, i) { li.style.setProperty('--ci', i); }); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: .01 });
      pending.forEach(function (el) { io.observe(el); });
    }
  }

  /* ===================== Motor de scroll ===================== */
  var scrubs = [];
  var ticking = false;
  var lastY = 0;
  var navEl = null, cartaEl = null, layers = [], heads = [], activeLayer = 0, mqD = null;

  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function frame() {
    ticking = false;
    var vh = innerHeight, y = scrollY || pageYOffset;
    var max = root.scrollHeight - vh;
    root.style.setProperty('--sp', max > 0 ? clamp(y / max).toFixed(4) : '0');

    for (var i = 0; i < scrubs.length; i++) {
      var s = scrubs[i];
      var r = s.el.getBoundingClientRect(), p;
      if (s.mode === 'pin') p = clamp(-r.top / Math.max(1, r.height - vh));
      else if (s.mode === 'end') p = clamp((vh - r.top) / Math.max(1, r.height));
      else p = clamp((vh - r.top) / (vh + r.height));
      if (Math.abs(p - s.p) > .0004 || s.p < 0) {
        s.p = p;
        s.el.style.setProperty('--p', p.toFixed(4));
        if (s.fn) s.fn(p);
      }
    }

    if (navEl) {
      navEl.classList.toggle('solid', y > 40);
      var menuOpen = root.classList.contains('menu-open');
      if (!menuOpen) {
        if (y > lastY + 6 && y > 220) navEl.classList.add('hide');
        else if (y < lastY - 6 || y < 220) navEl.classList.remove('hide');
      }
    }
    lastY = y;

    geoReveal();

    if (cartaEl && mqD && mqD.matches && layers.length) {
      var cr = cartaEl.getBoundingClientRect();
      if (cr.top < vh && cr.bottom > 0) {
        var mid = vh * .45, best = 0, bd = 1e9;
        heads.forEach(function (h, k) {
          var d = Math.abs(h.getBoundingClientRect().top + 20 - mid);
          if (d < bd) { bd = d; best = k; }
        });
        if (best !== activeLayer) {
          activeLayer = best;
          layers.forEach(function (l, k) { l.classList.toggle('is-on', k === best); });
        }
      }
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  function initScroll() {
    navEl = $('#nav');
    cartaEl = $('#servicios');
    layers = $$('.stage .layer');
    heads = $$('.grp-h');
    mqD = matchMedia('(min-width:1024px)');
    if (!reduce) {
      $$('[data-scrub]').forEach(function (el) {
        var mode = el.getAttribute('data-scrub');
        var o = { el: el, mode: mode, p: -1, fn: null };
        if (el.id === 'manifiesto') o.fn = manUpdate;
        if (el.id === 'estudio') o.fn = function (p) { el.style.setProperty('--e', ease(clamp(p / .75)).toFixed(4)); };
        scrubs.push(o);
      });
    }
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    addEventListener('load', function () { setTimeout(function () { geoReveal(); req(); }, 2000); });
    setInterval(geoReveal, 1200);
  }

  /* ===================== Lenis + anclas ===================== */
  function initLenis() {
    if (reduce || !window.Lenis || lenis) return;
    lenis = new window.Lenis({ lerp: .085, syncTouch: false });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  function goTo(target) {
    if (lenis) lenis.scrollTo(target, { offset: -72, duration: 1.6 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function initAnchors() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a || a.hasAttribute('data-wa') && WHATSAPP_NUMBER) return;
      var h = a.getAttribute('href');
      if (!h || h.length < 2) return;
      var t = document.getElementById(h.slice(1));
      if (!t) return;
      e.preventDefault();
      closeMenu();
      goTo(t);
    });
    var tt = $('#toTop');
    if (tt) tt.addEventListener('click', function () { goTo(0); });
    addEventListener('load', initLenis);
    if (document.readyState === 'complete') initLenis();
  }

  /* ===================== Menú móvil ===================== */
  function closeMenu() {
    var b = $('#burger'), m = $('#menu');
    if (!b || !m || !m.classList.contains('open')) return;
    m.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Abrir menú');
    root.classList.remove('menu-open'); if (lenis) lenis.start();
  }
  function initMenu() {
    var b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    b.addEventListener('click', function () {
      var open = !m.classList.contains('open');
      m.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      root.classList.toggle('menu-open', open);
      if (navEl) navEl.classList.remove('hide');
      if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    addEventListener('resize', function () { if (innerWidth >= 900) closeMenu(); });
  }

  /* ===================== Hero: puntero, paralaje, inclinación ===================== */
  function initHeroPointer() {
    var hero = $('#inicio');
    if (!hero || !fine || reduce) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    function loop() {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      hero.style.setProperty('--mx', cx.toFixed(4));
      hero.style.setProperty('--my', cy.toFixed(4));
      if (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001) requestAnimationFrame(loop); else running = false;
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * 2;
      ty = ((e.clientY - r.top) / r.height - .5) * 2;
      if (!running) { running = true; requestAnimationFrame(loop); }
    });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!running) { running = true; requestAnimationFrame(loop); } });
  }

  /* ===================== Tarjetas con inclinación 3D ===================== */
  function initTilt() {
    if (!fine || reduce) return;
    $$('[data-tilt]').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((px - .5) * 16).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((.5 - py) * 16).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', function () {
        c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ===================== Carrusel de paquetes (móvil) ===================== */
  function initPackages() {
    var track = $('#pkTrack'), dots = $$('#pkDots button');
    if (!track) return;
    var cards = $$('.pk', track);
    function center() {
      if (innerWidth >= 900) return;
      var g = cards[1];
      if (g) track.scrollLeft = g.offsetLeft - (track.clientWidth - g.offsetWidth) / 2;
    }
    function upd() {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
      cards.forEach(function (c, i) { var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === best); d.setAttribute('aria-selected', i === best ? 'true' : 'false'); });
    }
    track.addEventListener('scroll', upd, { passive: true });
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        var c = cards[i];
        track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    center(); upd();
    addEventListener('load', function () { center(); upd(); });
  }

  /* ===================== Visor del menú oficial (zoom y arrastre) ===================== */
  function initMenuViewer() {
    var v = $('#viewer'), openB = $('#menuOpen'), closeB = $('#viewerClose'), stage = $('#vwStage'), img = $('#vwImg');
    if (!v || !openB || !img) return;
    var st = { s: 1, x: 0, y: 0 }, pts = {}, pd = 0, lastFocus = null;
    function apply() { img.style.transform = 'translate(' + st.x + 'px,' + st.y + 'px) scale(' + st.s + ')'; }
    function zoomAt(f, cx, cy) {
      var ns = clamp(st.s * f, 1, 5), r = stage.getBoundingClientRect();
      var ox = cx - (r.left + r.width / 2), oy = cy - (r.top + r.height / 2), k = ns / st.s;
      st.x = ox - (ox - st.x) * k; st.y = oy - (oy - st.y) * k; st.s = ns;
      if (ns === 1) { st.x = 0; st.y = 0; }
      apply();
    }
    function open() { lastFocus = document.activeElement; st = { s: 1, x: 0, y: 0 }; apply(); v.classList.add('open'); root.classList.add('menu-open'); if (lenis) lenis.stop(); closeB.focus(); }
    function close() { v.classList.remove('open'); root.classList.remove('menu-open'); if (lenis) lenis.start(); if (lastFocus) lastFocus.focus(); }
    openB.addEventListener('click', open);
    closeB.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && v.classList.contains('open')) close(); });
    stage.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .0016), e.clientX, e.clientY); }, { passive: false });
    stage.addEventListener('dblclick', function (e) { if (st.s > 1) zoomAt(1 / st.s, e.clientX, e.clientY); else zoomAt(2.6, e.clientX, e.clientY); });
    stage.addEventListener('pointerdown', function (e) {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { stage.setPointerCapture(e.pointerId); } catch (er) {}
      var k = Object.keys(pts);
      if (k.length === 2) pd = Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y);
    });
    stage.addEventListener('pointermove', function (e) {
      var p = pts[e.pointerId]; if (!p) return;
      var k = Object.keys(pts);
      if (k.length === 2) {
        pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        var a = pts[k[0]], b = pts[k[1]], nd = Math.hypot(a.x - b.x, a.y - b.y);
        if (pd) zoomAt(nd / pd, (a.x + b.x) / 2, (a.y + b.y) / 2);
        pd = nd;
      } else if (st.s > 1) {
        st.x += e.clientX - p.x; st.y += e.clientY - p.y; pts[e.pointerId] = { x: e.clientX, y: e.clientY }; apply();
      }
    });
    function up(e) { delete pts[e.pointerId]; pd = 0; }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  }

  /* ===================== Galería: visor con transición desde la miniatura ===================== */
  function initLightbox() {
    var lb = $('#lb'), img = $('#lbImg'), count = $('#lbCount'), cta = $('#lbCta'), stage = $('#lbStage');
    if (!lb || !img) return;
    var items = $$('.ph').sort(function (a, b) { return (+a.getAttribute('data-i')) - (+b.getAttribute('data-i')); });
    var cur = 0, lastFocus = null;
    var pad = function (n) { return ('0' + n).slice(-2); };
    function setImg(i) {
      cur = (i + items.length) % items.length;
      var src = items[cur].querySelector('img');
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      count.textContent = pad(cur + 1) + ' / ' + pad(items.length);
      if (WHATSAPP_NUMBER) cta.setAttribute('href', waUrl('Hola Platinum Studio, vi el corte #' + (cur + 1) + ' en su página y quiero algo así.'));
    }
    function flip(from) {
      var go = function () {
        if (!img.animate || reduce) return;
        var to = img.getBoundingClientRect();
        if (!to.width || !from.width) return;
        img.animate([
          { transform: 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + (from.width / to.width) + ',' + (from.height / to.height) + ')', borderRadius: '14px' },
          { transform: 'none', borderRadius: '10px' }
        ], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' });
      };
      if (img.decode) img.decode().then(go, go); else go();
    }
    function open(i) {
      lastFocus = document.activeElement;
      var from = items[i].getBoundingClientRect();
      setImg(i);
      lb.classList.add('open'); root.classList.add('menu-open'); if (lenis) lenis.stop();
      flip(from);
      $('#lbClose').focus({ preventScroll: true });
    }
    function close() {
      lb.classList.remove('open'); root.classList.remove('menu-open'); if (lenis) lenis.start();
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
    function go(d) {
      if (img.animate && !reduce) img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = function () { setImg(cur + d); img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'forwards' }); };
      else setImg(cur + d);
    }
    items.forEach(function (it, i) { it.querySelector('.ph-btn').addEventListener('click', function () { open(i); }); });
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', function () { go(-1); });
    $('#lbNext').addEventListener('click', function () { go(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === stage) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    });
    var sx = null;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    stage.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    });
  }

  /* ===================== Preguntas (acordeón animado) ===================== */
  function initFAQ() {
    $$('.qa').forEach(function (d) {
      var sum = $('summary', d), w = $('.ans-w', d);
      if (!sum || !w || !w.animate || reduce) {
        d.addEventListener('toggle', function () { if (d.open) d.setAttribute('data-open', ''); else d.removeAttribute('data-open'); });
        return;
      }
      var busy = null;
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        if (busy) busy.cancel();
        var easing = 'cubic-bezier(.2,.8,.2,1)';
        if (d.open) {
          d.removeAttribute('data-open');
          var h = w.offsetHeight;
          busy = w.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 420, easing: easing, fill: 'forwards' });
          busy.onfinish = function () { d.open = false; busy.cancel(); busy = null; };
        } else {
          d.open = true; d.setAttribute('data-open', '');
          var h2 = w.scrollHeight;
          busy = w.animate([{ height: '0px' }, { height: h2 + 'px' }], { duration: 520, easing: easing });
          busy.onfinish = function () { busy = null; };
        }
      });
    });
  }

  /* ===================== Confeti dorado ===================== */
  function confetti() {
    if (reduce) return;
    var cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:350;pointer-events:none';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cols = ['#F6D98A', '#E0B04B', '#FFF1C2', '#C9962F', '#D7DADF'];
    var ps = [];
    for (var i = 0; i < 40; i++) {
      var a = -Math.PI / 2 + (Math.random() - .5) * 1.6, v = 7 + Math.random() * 9;
      ps.push({ x: W / 2, y: H * .62, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length], star: i % 3 === 0 });
    }
    var t0 = performance.now();
    (function loop(now) {
      var k = (now - t0) / 1900;
      ctx.clearRect(0, 0, W, H);
      ps.forEach(function (p) {
        p.vy += .28; p.vx *= .992; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.globalAlpha = clamp(1.25 - k); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.star) {
          ctx.beginPath();
          for (var j = 0; j < 4; j++) { ctx.rotate(Math.PI / 2); ctx.moveTo(0, 0); ctx.quadraticCurveTo(p.r * .3, p.r * .3, 0, p.r * 1.6); ctx.quadraticCurveTo(-p.r * .3, p.r * .3, 0, 0); }
          ctx.fill();
        } else ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
        ctx.restore();
      });
      if (k < 1.2) requestAnimationFrame(loop); else if (cv.parentNode) cv.parentNode.removeChild(cv);
    })(t0);
  }

  /* ===================== Formulario → WhatsApp ===================== */
  function initForm() {
    var f = $('#form');
    if (!f) return;
    var dia = $('#f-dia');
    if (dia) {
      var d = new Date(), z = function (n) { return ('0' + n).slice(-2); };
      dia.setAttribute('min', d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()));
    }
    var nombre = $('#f-nombre'), eN = $('#e-nombre');
    function setErr(on, msg) {
      var fld = nombre.parentNode;
      fld.classList.remove('err');
      if (on) { void fld.offsetWidth; fld.classList.add('err'); }
      eN.textContent = on ? msg : '';
      nombre.setAttribute('aria-invalid', on ? 'true' : 'false');
    }
    nombre.addEventListener('input', function () { if (nombre.value.trim()) setErr(false); });
    nombre.addEventListener('blur', function () { if (!nombre.value.trim() && nombre.__touched) setErr(true, 'Cuéntanos cómo te llamas.'); nombre.__touched = true; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = nombre.value.trim();
      if (!n) { setErr(true, 'Cuéntanos cómo te llamas.'); nombre.focus(); return; }
      if (!WHATSAPP_NUMBER) return;
      var serv = $('#f-serv').value, hora = $('#f-hora').value, com = $('#f-com').value.trim();
      var msg = 'Hola Platinum Studio, soy ' + n + '. Quiero ' + serv + '.';
      if (dia && dia.value) {
        var dd = new Date(dia.value + 'T12:00:00');
        msg += ' Día: ' + dd.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }) + '.';
      }
      msg += ' Horario: ' + hora + '.';
      if (com) msg += ' ' + com;
      window.open(waUrl(msg), '_blank', 'noopener');
      confetti();
    });
  }

  /* ===================== Polvo dorado del hero ===================== */
  function initDust() {
    var cv = $('#dust');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), hero = $('#inicio');
    var w = 0, h = 0, dpr = 1, parts = [], vis = true, px = -999, py = -999;
    var N = innerWidth >= 900 ? 70 : 36;
    function size() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height;
      cv.width = Math.max(1, w * dpr); cv.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function mk(init) {
      return { bx: Math.random() * w, y: init ? Math.random() * h : h + 10, r: .7 + Math.random() * 1.8, vy: .12 + Math.random() * .4, ph: Math.random() * 6.28, amp: 6 + Math.random() * 18, tw: Math.random() * 6.28, blue: Math.random() < .125, star: Math.random() < .16, ox: 0, oy: 0 };
    }
    function star(x, y, r) {
      ctx.beginPath();
      ctx.moveTo(x, y - r * 2.4); ctx.quadraticCurveTo(x + r * .25, y - r * .25, x + r * 2.4, y);
      ctx.quadraticCurveTo(x + r * .25, y + r * .25, x, y + r * 2.4);
      ctx.quadraticCurveTo(x - r * .25, y + r * .25, x - r * 2.4, y);
      ctx.quadraticCurveTo(x - r * .25, y - r * .25, x, y - r * 2.4);
      ctx.fill();
    }
    function draw(t, move) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (move) {
          p.y -= p.vy * 1.1;
          if (p.y < -10) { parts[i] = p = mk(false); }
        }
        var x = p.bx + Math.sin(t * .0006 + p.ph) * p.amp + p.ox, y = p.y + p.oy;
        if (move) {
          var dx = x - px, dy = y - py, d2 = dx * dx + dy * dy;
          if (d2 < 12100 && d2 > 1) { var d = Math.sqrt(d2), f = (110 - d) / 110; p.ox += dx / d * f * 2.2; p.oy += dy / d * f * 2.2; }
          p.ox *= .95; p.oy *= .95;
        }
        var a = .35 + .55 * (.5 + .5 * Math.sin(t * .002 + p.tw));
        ctx.globalAlpha = a;
        ctx.fillStyle = p.blue ? '#35B7FF' : '#F6D98A';
        ctx.shadowColor = p.blue ? '#35B7FF' : '#E0B04B';
        ctx.shadowBlur = 8;
        if (p.star) star(x, y, p.r); else { ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.2832); ctx.fill(); }
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    }
    size();
    for (var i = 0; i < N; i++) parts.push(mk(true));
    addEventListener('resize', function () { size(); if (reduce) draw(0, false); });
    if (reduce) { draw(0, false); return; }
    if (hero) {
      hero.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
      hero.addEventListener('pointerleave', function () { px = -999; py = -999; });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { rootMargin: '50px' }).observe(cv);
    (function loop(t) {
      if (vis && !document.hidden) draw(t, true);
      requestAnimationFrame(loop);
    })(performance.now());
  }

  /* ===================== Cursor de anillo dorado ===================== */
  function initCursor() {
    if (!fine || reduce) return;
    var c = document.createElement('div'); c.className = 'cur'; c.setAttribute('aria-hidden', 'true');
    var lab = document.createElement('span'); c.appendChild(lab); document.body.appendChild(c);
    var x = -100, y = -100, tx = -100, ty = -100, on = false;
    document.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!on) { on = true; x = tx; y = ty; c.classList.add('on'); }
      var t = e.target.closest ? e.target.closest('[data-wa], .btn, button, .ph-btn') : null;
      if (t && t.closest('.ph-btn')) { lab.textContent = 'Ver'; c.classList.add('big'); }
      else if (t && t.matches('[data-wa]')) { lab.textContent = 'Agendar'; c.classList.add('big'); }
      else c.classList.remove('big');
    });
    document.addEventListener('pointerleave', function () { c.classList.remove('on'); on = false; });
    (function loop() {
      x += (tx - x) * .2; y += (ty - y) * .2;
      c.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ===================== Arranque ===================== */
  safe(initWA, 'wa');
  safe(initLoader, 'loader');
  safe(initSplit, 'split');
  safe(initManifesto, 'manifiesto');
  safe(initMarquees, 'marquee');
  safe(initReveal, 'reveal');
  safe(initScroll, 'scroll');
  safe(initAnchors, 'anclas');
  safe(initMenu, 'menu');
  safe(initHeroPointer, 'hero');
  safe(initTilt, 'tilt');
  safe(initPackages, 'paquetes');
  safe(initMenuViewer, 'visor-menu');
  safe(initLightbox, 'galeria');
  safe(initFAQ, 'faq');
  safe(initForm, 'form');
  safe(initDust, 'polvo');
  safe(initCursor, 'cursor');

  /* Todo listo: a partir de aquí se aplican los estados ocultos animados */
  root.classList.add('go');
  geoReveal();
  frame();
  setTimeout(geoReveal, 600);
})();
