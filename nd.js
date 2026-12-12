/* New desktop design (screens >= 900px).
   - starts the .nd videos, stops the hidden phone-layout videos
   - menu: one grey hover box that enters from the left and glides between rows
   - between pages: the selected block goes back to the left, the new one comes in from the left
   - project content enters smoothly; home: hovering the projects shows all their names
   - Neighborhology NEXT card, Playground drifting postcard pile */
(function () {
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

  /* ---------- changing pages: the selected block goes back to the left,
     and on the next page the new one comes in from the left ---------- */
  function rowOf(el) { if (!el) return null; var m = /([\d.]+)\s*\*/.exec(el.style.top || ''); return m ? parseFloat(m[1]) : null; }
  var DEST = {   // active (black) row and open-project (grey) row of every page
    'index.html': [271, null], 'about.html': [199, null], 'playground.html': [230, null],
    'neighborhology.html': [271, 313], 'kabai.html': [271, 348], 'missp.html': [271, 383], 'dia.html': [271, 418]
  };
  var myA = rowOf(active), myC = rowOf(current);
  function retract(el) {
    el.style.transition = 'transform 0.3s cubic-bezier(0.65, 0, 0.35, 1)';
    el.style.transformOrigin = 'left center';
    el.style.transform = 'scaleX(0)';
  }
  function enterFromLeft(el, delay) {
    el.style.transition = 'none';
    el.style.transformOrigin = 'left center';
    el.style.transform = 'scaleX(0)';
    el.getBoundingClientRect();
    el.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) ' + (delay || 0) + 's';
    el.style.transform = '';
    setTimeout(function () { el.style.transition = ''; }, 700 + (delay || 0) * 1000);
  }
  nd.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    var href = (a.getAttribute('href') || '').split(/[?#]/)[0];
    var d = DEST[href];
    if (!d) return;
    var wait = false;
    if (active && myA !== d[0]) { retract(active); wait = true; }
    if (current && myC !== d[1] && !(hov.classList.contains('is-on') && hovTop === myC)) { retract(current); wait = true; }
    try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), a: myA, c: myC, h: hov.classList.contains('is-on') ? hovTop : null })); } catch (x) {}
    if (wait && !reduce) {
      e.preventDefault();
      setTimeout(function () { window.location.href = a.href; }, 300);
    }
  });
  var prev = null;
  try { prev = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (e) {}
  if (prev && Date.now() - prev.t > 4000) prev = null;
  if (!reduce) {
    if (active && !(prev && prev.a === myA)) enterFromLeft(active, 0.05);
    if (current && !(prev && (prev.c === myC || prev.h === myC))) enterFromLeft(current, 0.15);
  }

  /* ---------- home: hovering the projects shows all their names ---------- */
  var page = nd.querySelector('.nd-page');
  nd.querySelectorAll('.tile2').forEach(function (t) {
    t.addEventListener('pointerenter', function () { page.classList.add('show-lbl'); });
    t.addEventListener('pointerleave', function () { page.classList.remove('show-lbl'); });
  });

  /* ---------- project content enters smoothly ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    var items = Array.prototype.slice.call(nd.querySelectorAll('.nd-page > .a:not(.nd-scr):not(.f-l20), .nd-page > .pg-pile > .pgc'));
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
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.01 });
    requestAnimationFrame(function () { items.forEach(function (el) { io.observe(el); }); });
  }

  /* ---------- Neighborhology: NEXT shows the next neighborhood card ---------- */
  var card = nd.querySelector('.ncard2');
  var next = nd.querySelector('.ncard2__next');
  if (card && next) {
    var imgs = card.querySelectorAll('img'), ci = 0;
    next.addEventListener('click', function () {
      imgs[ci].classList.remove('is-on');
      ci = (ci + 1) % imgs.length;
      imgs[ci].loading = 'eager';
      imgs[ci].classList.add('is-on');
    });
  }

  /* ---------- Playground: the postcards drift slowly all the time; the one under the
     mouse stops, grows a little and casts a small shadow; drag to move one ---------- */
  var pile = nd.querySelector('.pg-pile');
  if (pile) {
    var cards = Array.prototype.slice.call(pile.querySelectorAll('.pgc'));
    var topZ = cards.length, held = null;
    var st = cards.map(function (c) {
      var ang = Math.random() * Math.PI * 2, sp = 8 + Math.random() * 10;   // design px per second
      return { c: c, x: parseFloat(c.style.getPropertyValue('--x')), y: parseFloat(c.style.getPropertyValue('--y')),
               w: parseFloat(c.style.getPropertyValue('--w')), h: parseFloat(c.style.getPropertyValue('--h')),
               vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, hover: false };
    });
    st.forEach(function (s) {
      s.c.addEventListener('pointerenter', function () { s.hover = true; });
      s.c.addEventListener('pointerleave', function () { s.hover = false; });
    });
    var last = null;
    function tick(ts) {
      var dt = last === null ? 0 : Math.min(0.05, (ts - last) / 1000); last = ts;
      st.forEach(function (s) {
        if (s.hover || s === held) return;
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.x < 330 - s.w * 0.15 || s.x > 1728 - s.w * 0.85) { s.vx = -s.vx; s.x = Math.max(330 - s.w * 0.15, Math.min(1728 - s.w * 0.85, s.x)); }
        if (s.y < -s.h * 0.15 || s.y > 1117 - s.h * 0.85) { s.vy = -s.vy; s.y = Math.max(-s.h * 0.15, Math.min(1117 - s.h * 0.85, s.y)); }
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
