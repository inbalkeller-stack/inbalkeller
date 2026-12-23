/* New desktop design (screens >= 900px).
   - starts the .nd videos, stops the hidden phone-layout videos
   - menu: one grey hover box that enters from the left and glides between rows
   - between pages: the old block slides back left while the new one slides in from the left
   - changing text (project headers, about) is revealed through scrambled letters
   - project pages: an arrow closes / opens the menu
   - project content enters smoothly; home: hovering the projects shows all their names
   - Neighborhology NEXT card, Playground drifting postcard pile */
(function () {
  /* if the browser served an old saved copy of this page, load the newest one */
  try {
    var me = document.currentScript && /[?&]v=(\d+)/.exec(document.currentScript.src);
    if (me) fetch('version.txt', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (v) {
      v = (v || '').trim();
      if (v && v !== me[1] && !new URLSearchParams(location.search).has('fresh' + v)) {
        location.replace(location.pathname + '?fresh' + v + location.hash);
      }
    }).catch(function () {});
  } catch (e) {}
  var desk = window.matchMedia('(min-width: 900px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nd = document.querySelector('.nd');
  if (!nd) return;
  var side = nd.querySelector('.nd-side');
  var KEY = 'ndMenu';

  function k() { return side.getBoundingClientRect().width / 366; }   // px per design px (sidebar is 366 wide)
  function designTop(el) { return el.getBoundingClientRect().top / k(); }

  /* ---------- videos ---------- */
  function setupVideos() {
    if (!desk.matches) return;
    document.querySelectorAll('video').forEach(function (v) {
      if (v.closest('.nd')) return;
      try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {}
    });
    nd.querySelectorAll('video[data-src]').forEach(function (v) {
      if (v.getAttribute('src')) return;
      v.src = v.getAttribute('data-src');
      v.muted = true;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }
  setupVideos();
  if (desk.addEventListener) desk.addEventListener('change', setupVideos);
  if (!desk.matches) return;          // everything below is for the desktop design only
  nd.classList.add('js');

  var active = side.querySelector('.nd-bar--black, .nd-bar--yellow');
  var current = side.querySelector('.nd-bar--grey');
  var hov = side.querySelector('.nd-hov');
  var rows = Array.prototype.slice.call(side.querySelectorAll('a.a:not(.f-r18):not(.f-logo)'));
  var ease = 'cubic-bezier(0.65, 0, 0.35, 1)';

  /* ---------- hover: one grey box, enters from the left, glides between rows ---------- */
  var hovTop = null;
  function placeHov(row) {
    var t = parseFloat(row.style.getPropertyValue('--y'));
    if (isNaN(t)) return;
    if (!hov.classList.contains('is-on')) {           // first entry: jump there, then grow from the left
      hov.classList.add('no-move');
      hov.style.top = 'calc(' + t + ' * var(--k))';
      hov.getBoundingClientRect();
      hov.classList.remove('no-move');
      hov.classList.add('is-on');
    } else {
      hov.style.top = 'calc(' + t + ' * var(--k))';      // glide to the new row
    }
    hovTop = t;
  }
  rows.forEach(function (r) {
    r.addEventListener('pointerenter', function () { placeHov(r); });
    r.addEventListener('focus', function () { placeHov(r); });
  });
  side.addEventListener('pointerleave', function () { hov.classList.remove('is-on'); hovTop = null; });

  /* ---------- changing pages: at the same moment the old block slides back to the left
     and the new block slides in from the left on the chosen row; its text glides a little
     to the right. Then the next page opens with everything already in place. ---------- */
  function rowOf(el) { if (!el) return null; var m = /([\d.]+)\s*\*/.exec(el.style.top || ''); return m ? parseFloat(m[1]) : null; }
  var DEST = {   // [black row, black label, grey row, grey label]
    'index.html': [271, 'Projects', null], 'about.html': [199, 'About', null], 'playground.html': [230, 'Playground', null],
    'neighborhology.html': [271, 'Projects', 313, 'illustrated infographics'], 'kabai.html': [271, 'Projects', 348, 'unity game'],
    'missp.html': [271, 'Projects', 383, 'motion titles'], 'dia.html': [271, 'Projects', 418, 'UXUI'], 'crave.html': [271, 'Projects', 453, 'Branding']
  };
  var myA = rowOf(active), myC = rowOf(current);
  var EASE = 'cubic-bezier(0.65, 0, 0.35, 1)', DUR = 0.45;
  function retract(el) {          // slides back to the left (wiped, text never squeezed)
    el.style.transition = 'clip-path ' + DUR + 's ' + EASE;
    el.style.clipPath = 'inset(0 100% 0 0)';
  }
  function ghost(row, label, color) {
    var g = document.createElement('span');
    g.className = 'nd-bar nd-bar--' + color + ' nd-ghost' + (color === 'black' ? ' f-l18' : '');
    g.style.top = 'calc(' + row + ' * var(--k))';
    g.style.clipPath = 'inset(0 100% 0 0)';
    var t = document.createElement('span');
    t.textContent = label;
    t.style.display = 'inline-block';
    t.style.transform = 'translateX(calc(-26 * var(--k)))';
    t.style.opacity = '0';
    g.appendChild(t);
    side.appendChild(g);
    g.getBoundingClientRect();
    g.style.transition = 'clip-path ' + DUR + 's ' + EASE;
    g.style.clipPath = 'inset(0 0 0 0)';
    t.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.12s, opacity 0.3s ease 0.12s';
    t.style.transform = 'none';
    t.style.opacity = '1';
  }
  nd.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    var d = DEST[(a.getAttribute('href') || '').split(/[?#]/)[0]];
    if (!d) return;
    var moved = false;
    hov.classList.remove('is-on');
    if (myA !== d[0]) { if (active) retract(active); ghost(d[0], d[1], 'black'); moved = true; }
    if (myC !== d[2]) { if (current) retract(current); if (d[2] != null) ghost(d[2], d[3], 'grey'); moved = true; }
    try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), a: d[0], c: d[2] })); } catch (x) {}
    if (moved && !reduce) {
      e.preventDefault();
      setTimeout(function () { window.location.href = a.href; }, DUR * 1000 + 60);
    }
  });

  /* coming back with the Back button: the browser shows the old page exactly as it was left
     (bars wiped away, ghost bars) — put the menu back so it never looks stuck */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    side.querySelectorAll('.nd-ghost').forEach(function (g) { g.remove(); });
    [active, current].forEach(function (el) { if (el) { el.style.transition = 'none'; el.style.clipPath = ''; } });
  });
  /* start loading the next page as soon as a finger/mouse goes down, so it opens without a wait */
  var pre = {};
  nd.addEventListener('pointerdown', function (e) {
    var a = e.target.closest('a[href]'); if (!a || pre[a.href]) return; pre[a.href] = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
  });
  /* same 1px stroke everywhere: put every framed box on whole screen pixels. Boxes are 1px wider/taller
     than their spot, so when two frames touch, their lines land on the same pixel instead of doubling. */
  function snapStrokes(list) {
    list = Array.prototype.slice.call(list);
    function run() {
      list.forEach(function (el) { el.style.left = el.style.top = el.style.width = el.style.height = ''; });
      var m = list.map(function (el) {
        var r = el.getBoundingClientRect(), p = el.offsetParent ? el.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
        /* ignore the entrance slide (translate) that may still be running, or it gets baked into the position */
        var tr = (getComputedStyle(el).translate || 'none').split(' '), tx = parseFloat(tr[0]) || 0, ty = parseFloat(tr[1]) || 0;
        return [el, Math.round(r.left - tx), Math.round(r.top - ty), Math.round(r.right - tx), Math.round(r.bottom - ty), p, el.offsetParent];
      });
      m.forEach(function (o) {
        var el = o[0], p = o[5], cs = o[6] ? getComputedStyle(o[6]) : null;
        var bl = cs ? parseFloat(cs.borderLeftWidth) || 0 : 0, bt = cs ? parseFloat(cs.borderTopWidth) || 0 : 0;
        el.style.left = (o[1] - p.left - bl) + 'px'; el.style.top = (o[2] - p.top - bt) + 'px';
        el.style.width = (o[3] - o[1] + 1) + 'px'; el.style.height = (o[4] - o[2] + 1) + 'px';
      });
    }
    if (!list.length) return;
    run(); var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(run, 120); });
    addEventListener('load', run);
  }
  if (matchMedia('(min-width: 900px)').matches) snapStrokes(nd.querySelectorAll('.tile2, .sbf'));

  /* build 77 (Inbal): each grey heading bar reaches at least to the end of the text under it */
  (function fitBars() {
    var bars = nd.querySelectorAll('.nd-hbar');
    if (!bars.length) return;
    function run() {
      bars.forEach(function (b) {
        var h = b.nextElementSibling, v = h && h.nextElementSibling;
        if (!v || !v.classList.contains('nd-scr')) return;
        if (!b.dataset.w0) b.dataset.w0 = b.style.width;          /* the Figma width stays the minimum */
        b.style.width = b.dataset.w0;
        var br = b.getBoundingClientRect(), scale = br.width / (b.offsetWidth || 1) || 1;
        var rg = document.createRange(); rg.selectNodeContents(v);
        var right = 0; Array.prototype.forEach.call(rg.getClientRects(), function (r) { if (r.width) right = Math.max(right, r.right); });
        var need = (right - br.left) / scale;
        if (need > b.offsetWidth) b.style.width = Math.ceil(need) + 'px';
      });
    }
    run();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    addEventListener('load', run); setTimeout(run, 2500);
    var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(run, 150); });
  })();
  function enterFromLeft(el, delay) {
    el.style.transition = 'none';
    el.style.clipPath = 'inset(0 100% 0 0)';
    el.getBoundingClientRect();
    el.style.transition = 'clip-path 0.5s cubic-bezier(0.22, 1, 0.36, 1) ' + (delay || 0) + 's';
    el.style.clipPath = 'inset(0 0 0 0)';
    setTimeout(function () { el.style.transition = ''; el.style.clipPath = ''; }, 700 + (delay || 0) * 1000);
  }
  var prev = null;
  try { prev = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (e) {}
  if (prev && Date.now() - prev.t > 5000) prev = null;
  if (!reduce && !prev) {            // first page of the visit: blocks come in from the left
    if (active) enterFromLeft(active, 0.05);
    if (current) enterFromLeft(current, 0.15);
  }

  /* ---------- project pages: the arrow closes / opens the menu (remembered) ---------- */
  var toggle = nd.querySelector('.nd-toggle'), pg = nd.querySelector('.nd-page');
  if (toggle) {
    function setNav(off, instant) {
      if (instant) { pg.style.transition = 'none'; pg.querySelector('.nd-content').style.transition = 'none'; }
      pg.classList.toggle('nav-off', off);
      toggle.textContent = off ? '→' : '←';
      toggle.setAttribute('aria-expanded', off ? 'false' : 'true');
      toggle.setAttribute('aria-label', off ? 'Open the menu' : 'Close the menu');
      if (instant) { pg.getBoundingClientRect(); pg.style.transition = ''; pg.querySelector('.nd-content').style.transition = ''; }
    }
    var saved = false; try { saved = localStorage.getItem('ndNavOff') === '1'; } catch (x) {}
    setNav(saved, true);
    toggle.addEventListener('click', function () {
      var off = !pg.classList.contains('nav-off');
      setNav(off, false);
      try { localStorage.setItem('ndNavOff', off ? '1' : '0'); } catch (x) {}
    });
  }

  /* ---------- changing text: scrambled letters until it is revealed ---------- */
  var GLYPHS = 'sklhbsoujndlkb&*%^&ndrtnsr#@$?!/<>{}=+qwxzvjhgfp';
  function scramble(el, delay) {
    var nodes = [];
    (function walk(n) {
      n.childNodes.forEach(function (c) {
        if (c.nodeType === 3 && c.nodeValue.trim()) nodes.push({ n: c, txt: c.nodeValue });
        else if (c.nodeType === 1) walk(c);
      });
    })(el);
    if (!nodes.length) return;
    var total = nodes.reduce(function (s, o) { return s + o.txt.length; }, 0);
    var dur = Math.min(1400, 350 + total * 6), start = null;
    function rnd() { return GLYPHS[(Math.random() * GLYPHS.length) | 0]; }
    nodes.forEach(function (o) { o.n.nodeValue = o.txt.replace(/\S/g, rnd); });
    function frame(ts) {
      if (start === null) start = ts + (delay || 0);
      var p = Math.max(0, Math.min(1, (ts - start) / dur)), shown = Math.floor(p * total), i = 0;
      nodes.forEach(function (o) {
        var out = '';
        for (var j = 0; j < o.txt.length; j++, i++) { var ch = o.txt[j]; out += (i < shown || /\s/.test(ch)) ? ch : rnd(); }
        o.n.nodeValue = out;
      });
      if (p < 1) requestAnimationFrame(frame);
      else nodes.forEach(function (o) { o.n.nodeValue = o.txt; });
    }
    requestAnimationFrame(frame);
  }
  /* no single word left alone on the last line (Inbal, Dec 13) */
  nd.querySelectorAll('.nd-content p, .nd-content .nd-scr, .nd-side p').forEach(function (el) {
    (el.querySelectorAll('p').length ? el.querySelectorAll('p') : [el]).forEach(function (p) {
      var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), n, last = null;
      while ((n = w.nextNode())) if (/\S/.test(n.nodeValue)) last = n;
      if (last) last.nodeValue = last.nodeValue.replace(/\s+(\S+)\s*$/, '\u00a0$1');
    });
  });
  if (!reduce) nd.querySelectorAll('.nd-scr').forEach(function (el, i) { scramble(el, 150 + i * 90); });

  /* ---------- home: hovering a project shows its own name (one at a time) ---------- */
  var tiles = nd.querySelectorAll('.tile2'), lbls = nd.querySelectorAll('.tlbl');
  Array.prototype.forEach.call(tiles, function (t, i) {
    t.addEventListener('pointerenter', function () { t.classList.add('is-on'); if (lbls[i]) lbls[i].classList.add('is-on'); });
    t.addEventListener('pointerleave', function () { t.classList.remove('is-on'); if (lbls[i]) lbls[i].classList.remove('is-on'); });
  });

  /* ---------- project content enters smoothly ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    var items = Array.prototype.slice.call(nd.querySelectorAll('.nd-content > .a:not(.nd-scr):not(.f-l20):not(.tlbl):not(.tile2), .nd-content > .pg-pile > .pgc'));
    items.forEach(function (el) { el.classList.add('nd-in-wait'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        var r = el.getBoundingClientRect();
        var d = Math.max(0, Math.min(0.5, (r.left / innerWidth) * 0.25 + (Math.max(0, r.top) / innerHeight) * 0.3));
        el.style.transitionDelay = d.toFixed(2) + 's';
        el.classList.add('nd-in');
        el.classList.remove('nd-in-wait');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1500);
      });
    }, { rootMargin: '0px', threshold: 0 });
    requestAnimationFrame(function () { items.forEach(function (el) { io.observe(el); }); });
  }

  /* ---------- DIA micro animations: cycle each avatar's Figma variants ---------- */
  nd.querySelectorAll('.ma').forEach(function (m) {
    var f = m.querySelectorAll('img'), i = 0, t = parseFloat(m.getAttribute('data-t')) || 0.5;
    m.style.setProperty('--fade', Math.min(t, 1.2) + 's');
    var step = Math.max(380, t * 1000 + 300);
    if (reduce || f.length < 2) return;
    setInterval(function () { f[i].classList.remove('is-on'); i = (i + 1) % f.length; f[i].classList.add('is-on'); }, step);
  });

  /* ---------- Crave GIFs: two frames swap every 0.2s, hard cut like the original GIF ---------- */
  nd.querySelectorAll('.gifx').forEach(function (g) {
    var f = g.querySelectorAll('img'), i = 0, t = (parseFloat(g.getAttribute('data-t')) || 0.2) * 1000;
    if (f.length < 2) return;
    setInterval(function () { f[i].classList.remove('is-on'); i = (i + 1) % f.length; f[i].classList.add('is-on'); }, t);
  });

  /* ---------- Crave reels: tap to play/pause, sound button, story progress bar ---------- */
  nd.querySelectorAll('.reel:not(.reel--img)').forEach(function (r) {
    var v = r.querySelector('video'), bar = r.querySelector('.reel__bar i');
    r.querySelector('.reel__play').addEventListener('click', function () {
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    });
    r.querySelector('.reel__snd').addEventListener('click', function () {
      v.muted = !v.muted; r.classList.toggle('is-sound', !v.muted);
      r.querySelector('.reel__snd').setAttribute('aria-label', v.muted ? 'Sound on' : 'Sound off');
      if (v.paused) v.play();
    });
    v.addEventListener('play', function () { r.classList.remove('is-paused'); });
    v.addEventListener('pause', function () { r.classList.add('is-paused'); });
    v.addEventListener('timeupdate', function () { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
  });

  /* ---------- back to top ---------- */
  var topBtn = nd.querySelector('.nd-top');
  if (topBtn) {
    var onScroll = function () { topBtn.classList.toggle('is-on', window.scrollY > innerHeight * 0.6); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  }

  /* ---------- Neighborhology: PREV / NEXT go through the 12 neighbourhood cards ---------- */
  var ncs = nd.querySelectorAll('.ncimg'), nn = nd.querySelector('.ncard2__n'), ci = 0;
  nd.querySelectorAll('.ncard2__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      ncs[ci].classList.remove('is-on');
      ci = (ci + parseInt(btn.getAttribute('data-d'), 10) + ncs.length) % ncs.length;
      ncs[ci].loading = 'eager';
      ncs[ci].classList.add('is-on');
      if (nn) nn.textContent = (ci + 1) + '/' + ncs.length;
    });
  });

  /* ---------- Playground: the postcards keep moving over the whole page and push away
     from each other, so as much of every painting as possible is visible. The one under
     the mouse stops, grows a little and casts a small shadow; drag to move one. ---------- */
  var pile = nd.querySelector('.pg-pile');
  if (pile) {
    var cards = Array.prototype.slice.call(pile.querySelectorAll('.pgc'));
    var topZ = cards.length, held = null;
    var W = 1728, H = 1117;
    var st = cards.map(function (c) {
      var ang = Math.random() * Math.PI * 2;
      return { c: c, x: parseFloat(c.style.getPropertyValue('--x')), y: parseFloat(c.style.getPropertyValue('--y')),
               w: parseFloat(c.style.getPropertyValue('--w')), h: parseFloat(c.style.getPropertyValue('--h')),
               vx: Math.cos(ang) * 20, vy: Math.sin(ang) * 20, hover: false };
    });
    st.forEach(function (s) {
      s.c.addEventListener('pointerenter', function () { s.hover = true; });
      s.c.addEventListener('pointerleave', function () { s.hover = false; });
    });
    var last = null;
    function tick(ts) {
      var dt = last === null ? 0 : Math.min(0.05, (ts - last) / 1000); last = ts;
      var n = st.length, i, j2;
      var sd = Math.max(0, (innerWidth / k() - 1728) / 2), L = -sd, R = W + sd;   // use the whole screen width
      // push apart where cards overlap (bigger overlap, stronger push)
      for (i = 0; i < n; i++) for (j2 = i + 1; j2 < n; j2++) {
        var a = st[i], b = st[j2];
        var ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        var oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox <= 0 || oy <= 0) continue;
        var dx = (a.x + a.w / 2) - (b.x + b.w / 2), dy = (a.y + a.h / 2) - (b.y + b.h / 2);
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        var f = Math.sqrt(ox * oy) * 0.9 * dt;
        dx /= d; dy /= d;
        a.vx += dx * f; a.vy += dy * f;
        b.vx -= dx * f; b.vy -= dy * f;
      }
      st.forEach(function (s) {
        if (s.hover || s === held) { s.vx = 0; s.vy = 0; return; }
        // a slow wander so the pile never freezes
        s.vx += (Math.random() - 0.5) * 30 * dt; s.vy += (Math.random() - 0.5) * 30 * dt;
        // keep the menu readable: cards are pushed out of its corner
        if (s.x < 400 && s.y < 280) { s.vx += 70 * dt; s.vy += 70 * dt; }
        // soft walls: stay on the page
        if (s.x < L) s.vx += 60 * dt; if (s.x + s.w > R) s.vx -= 60 * dt;
        if (s.y < 0) s.vy += 60 * dt; if (s.y + s.h > H) s.vy -= 60 * dt;
        var sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy), max = 45, min = 8;
        if (sp > max) { s.vx *= max / sp; s.vy *= max / sp; }
        else if (sp < min && sp > 0) { s.vx *= min / sp; s.vy *= min / sp; }
        s.x += s.vx * dt; s.y += s.vy * dt;
        s.x = Math.max(L - s.w * 0.1, Math.min(R - s.w * 0.9, s.x));
        s.y = Math.max(-s.h * 0.1, Math.min(H - s.h * 0.9, s.y));
        if (s.x < 390 && s.y < 290) {             // never cover the menu
          if (390 - s.x < 290 - s.y) { s.x = 390; s.vx = Math.abs(s.vx); } else { s.y = 290; s.vy = Math.abs(s.vy); }
        }
        s.c.style.setProperty('--x', s.x.toFixed(1));
        s.c.style.setProperty('--y', s.y.toFixed(1));
      });
      requestAnimationFrame(tick);
    }
    if (!reduce) requestAnimationFrame(tick);

    pile.addEventListener('pointerdown', function (e) {
      var c = e.target.closest('.pgc');
      if (!c || e.button > 0) return;
      e.preventDefault();
      var s = st[cards.indexOf(c)], kk = k(), sx = e.clientX, sy = e.clientY, x0 = s.x, y0 = s.y;
      held = s;
      c.style.zIndex = ++topZ;
      c.style.setProperty('--tilt', (Math.random() * 4 - 2).toFixed(1) + 'deg');
      c.classList.add('is-dragging');
      c.setPointerCapture(e.pointerId);
      function move(ev) {
        s.x = x0 + (ev.clientX - sx) / kk; s.y = y0 + (ev.clientY - sy) / kk;
        c.style.setProperty('--x', s.x.toFixed(1));
        c.style.setProperty('--y', s.y.toFixed(1));
      }
      function up() {
        held = null;
        c.classList.remove('is-dragging');
        c.removeEventListener('pointermove', move);
        c.removeEventListener('pointerup', up);
        c.removeEventListener('pointercancel', up);
      }
      c.addEventListener('pointermove', move);
      c.addEventListener('pointerup', up);
      c.addEventListener('pointercancel', up);
    });
  }
})();
