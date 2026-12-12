/* New desktop design (screens >= 900px).
   - starts the .nd videos, stops the hidden phone-layout videos
   - menu: one grey hover box that enters from the left and glides between rows
   - between pages: the black/yellow block and the grey current-project block glide
     from where they were to their new place ("smart animate")
   - changing text is revealed through scrambled letters
   - project content enters smoothly
   - Neighborhology NEXT card, Playground postcard pile */
(function () {
  var desk = window.matchMedia('(min-width: 900px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nd = document.querySelector('.nd');
  if (!nd) return;
  var side = nd.querySelector('.nd-side');
  var KEY = 'ndMenu';

  function k() { return nd.getBoundingClientRect().width / 1728; }   // px per design px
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

  /* ---------- remember where the blocks were when leaving the page ---------- */
  function remember() {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({
        t: Date.now(),
        a: active ? designTop(active) : null,
        ac: active ? getComputedStyle(active).backgroundColor : null,
        c: current ? designTop(current) : null,
        h: hov.classList.contains('is-on') ? hovTop : null
      }));
    } catch (e) {}
  }
  nd.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (/^https?:/.test(a.getAttribute('href'))) return;
    remember();
  });

  /* ---------- arriving: blocks glide from their old place ---------- */
  var prev = null;
  try { prev = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (e) {}
  if (prev && Date.now() - prev.t > 4000) prev = null;

  function glide(el, fromTop, fromColor) {
    var to = designTop(el), dy = (fromTop - to) * k();
    var endColor = getComputedStyle(el).backgroundColor;
    el.style.transition = 'none';
    el.style.transform = 'translateY(' + dy + 'px)';
    if (fromColor) el.style.backgroundColor = fromColor;
    el.getBoundingClientRect();
    el.style.transition = 'transform 0.55s ' + ease + ', background-color 0.55s ' + ease;
    el.style.transform = '';
    if (fromColor) el.style.backgroundColor = endColor;
    setTimeout(function () { el.style.transition = ''; el.style.backgroundColor = ''; }, 650);
  }
  function enterFromLeft(el, delay) {
    el.style.transition = 'none';
    el.style.transform = 'scaleX(0)';
    el.getBoundingClientRect();
    el.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) ' + (delay || 0) + 's';
    el.style.transform = '';
    setTimeout(function () { el.style.transition = ''; }, 700 + (delay || 0) * 1000);
  }
  if (!reduce) {
    if (active) {
      if (prev && prev.a != null) glide(active, prev.a, prev.ac);
      else enterFromLeft(active, 0.1);
    }
    if (current) {
      var from = prev ? (prev.h != null ? prev.h : prev.c) : null;
      if (from != null) glide(current, from, null);
      else enterFromLeft(current, 0.25);
    }
  }

  /* ---------- changing text: scrambled letters until it is revealed ---------- */
  var GLYPHS = 'ndlkb&*%ndrtnsr#@$?!/<>{}=+qwxzvjhgfp';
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
    var dur = Math.min(1100, 350 + total * 12), start = null;
    nodes.forEach(function (o) { o.n.nodeValue = o.txt.replace(/\S/g, function () { return GLYPHS[(Math.random() * GLYPHS.length) | 0]; }); });
    function frame(ts) {
      if (start === null) start = ts + (delay || 0);
      var p = Math.max(0, Math.min(1, (ts - start) / dur)), shown = Math.floor(p * total), i = 0;
      nodes.forEach(function (o) {
        var out = '';
        for (var j = 0; j < o.txt.length; j++, i++) {
          var ch = o.txt[j];
          out += (i < shown || /\s/.test(ch)) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        o.n.nodeValue = out;
      });
      if (p < 1) requestAnimationFrame(frame);
      else nodes.forEach(function (o) { o.n.nodeValue = o.txt; });
    }
    requestAnimationFrame(frame);
  }
  if (!reduce) nd.querySelectorAll('.nd-scr').forEach(function (el, i) { scramble(el, 120 + i * 90); });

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

  /* ---------- Playground: drag postcards around the pile; the one you touch comes to the top ---------- */
  var pile = nd.querySelector('.pg-pile');
  if (pile) {
    var topZ = pile.querySelectorAll('.pgc').length;
    pile.addEventListener('pointerdown', function (e) {
      var c = e.target.closest('.pgc');
      if (!c || e.button > 0) return;
      e.preventDefault();
      var kk = k(), sx = e.clientX, sy = e.clientY;
      var x0 = parseFloat(c.style.getPropertyValue('--x')), y0 = parseFloat(c.style.getPropertyValue('--y'));
      c.style.zIndex = ++topZ;
      c.style.setProperty('--tilt', (Math.random() * 4 - 2).toFixed(1) + 'deg');
      c.classList.add('is-dragging');
      c.setPointerCapture(e.pointerId);
      function move(ev) {
        c.style.setProperty('--x', (x0 + (ev.clientX - sx) / kk).toFixed(1));
        c.style.setProperty('--y', (y0 + (ev.clientY - sy) / kk).toFixed(1));
      }
      function up() {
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
