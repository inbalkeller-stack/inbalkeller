/* New phone design: back arrow, videos, picture cycles, drag the paintings, menu that moves the chosen tab to the top */
(function () {
  if (!matchMedia('(max-width: 899px)').matches) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ← back: to the page you came from on this site, otherwise home */
  document.querySelectorAll('.nm-back').forEach(function (b) {
    var bar = document.querySelector('.mobile-bar__name');   // old project pages: same colour as their header
    if (b.classList.contains('nm-back--solo') && bar) b.style.color = getComputedStyle(bar).color;
    b.addEventListener('click', function (e) {
      var ref = document.referrer;
      if (ref && ref.indexOf(location.origin) === 0 && history.length > 1) { e.preventDefault(); history.back(); }
    });
  });

  var nm = document.querySelector('.nm');
  if (!nm) return;

  function snapStrokes(list) {
    list = Array.prototype.slice.call(list);
    function run() {
      list.forEach(function (el) { el.style.left = el.style.top = el.style.width = el.style.height = ''; });
      var m = list.map(function (el) {
        var r = el.getBoundingClientRect(), p = el.offsetParent ? el.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
        return [el, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), p, el.offsetParent];
      });
      m.forEach(function (o) {
        var el = o[0], p = o[5], cs = o[6] ? getComputedStyle(o[6]) : null;
        var bl = cs ? parseFloat(cs.borderLeftWidth) || 0 : 0, bt = cs ? parseFloat(cs.borderTopWidth) || 0 : 0;
        el.style.left = (o[1] - p.left - bl) + 'px'; el.style.top = (o[2] - p.top - bt) + 'px';
        el.style.width = (o[3] - o[1] + 1) + 'px'; el.style.height = (o[4] - o[2] + 1) + 'px';
      });
    }
    if (!list.length) return;
    /* measure only once the tiles have finished sliding in (a moving tile would be measured mid-way) */
    var settle = function () {
      var anims = [];
      list.forEach(function (el) { if (el.getAnimations) anims = anims.concat(el.getAnimations()); });
      if (anims.length) Promise.all(anims.map(function (a) { return a.finished; })).then(run, run); else run();
    };
    settle(); var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(settle, 120); });
    addEventListener('load', settle);
  }


  /* phone: text appears word by word (no scrambled letters on the phone; menu bars excluded) */
  function words(el, delay) {
    var list = el.querySelectorAll('.nm-w');
    if (!list.length) {
      var nodes = [];
      (function walk(n) { n.childNodes.forEach(function (c) {
        if (c.nodeType === 3 && c.nodeValue.trim()) nodes.push(c); else if (c.nodeType === 1) walk(c); }); })(el);
      nodes.forEach(function (t) {
        var f = document.createDocumentFragment();
        t.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { f.appendChild(document.createTextNode(part)); return; }
          var w = document.createElement('span'); w.className = 'nm-w'; w.textContent = part; f.appendChild(w);
        });
        t.parentNode.replaceChild(f, t);
      });
      list = el.querySelectorAll('.nm-w');
    }
    var step = Math.min(70, 1800 / Math.max(list.length, 1));
    Array.prototype.forEach.call(list, function (w, i) {
      w.classList.remove('is-in');
      setTimeout(function () { w.classList.add('is-in'); }, (delay || 0) + i * step);
    });
  }
  if (!reduce) nm.querySelectorAll('.nm-sub, .nm-text, .nm-hint, .nm-h, .nm-v').forEach(function (el, i) { words(el, 100 + Math.min(i * 120, 600)); });
  nm.querySelectorAll('video[data-src]').forEach(function (v) {
    v.src = v.getAttribute('data-src'); v.muted = true;
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });

  /* picture cycles (About photos, Playground paintings) */
  nm.querySelectorAll('.nm-cycle').forEach(function (c) {
    var f = c.querySelectorAll('img'), i = 0, paused = false, holding = false, t = parseInt(c.getAttribute('data-t'), 10) || 1800;
    if (f.length < 2) return;
    if (!reduce) setInterval(function () {
      if (paused || holding) return;
      f[i].classList.remove('is-on'); i = (i + 1) % f.length; f[i].classList.add('is-on');
      var n = f[(i + 1) % f.length]; if (n.loading === 'lazy') n.loading = 'eager';
    }, t);
    if (!c.classList.contains('nm-pg')) return;
    var hint = nm.querySelector('.nm-hint'), dragged = false;
    function toggle() { paused = !paused; if (hint) hint.textContent = paused ? 'Touch to play, drag everywhere.' : 'Touch to pause, drag everywhere.'; }
    c.addEventListener('click', function () { if (dragged) { dragged = false; return; } toggle(); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });

    /* catch a painting and drag it anywhere; it stays where it was dropped */
    var top = 50;
    Array.prototype.forEach.call(f, function (img) {
      img.draggable = false;
      var sx, sy, ox = 0, oy = 0, id = null, moved = false;
      img.addEventListener('pointerdown', function (e) {
        if (!img.classList.contains('is-on')) return;
        id = e.pointerId; moved = false; holding = true;
        sx = e.clientX; sy = e.clientY;
        var tr = (img.style.translate || '0px 0px').split(' ');
        ox = parseFloat(tr[0]) || 0; oy = parseFloat(tr[1]) || 0;
        img.setPointerCapture(id); img.classList.add('is-held'); img.style.zIndex = ++top;
      });
      img.addEventListener('pointermove', function (e) {
        if (e.pointerId !== id) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        moved = true;
        img.style.translate = (ox + dx) + 'px ' + (oy + dy) + 'px';
      });
      function end(e) {
        if (e.pointerId !== id) return;
        id = null; holding = false; img.classList.remove('is-held');
        if (moved) dragged = true;
      }
      img.addEventListener('pointerup', end); img.addEventListener('pointercancel', end);
    });
  });


  /* pressing a project shows its name (same label as hovering on the computer), just above-left of the finger */
  var lbl = nm.querySelector('.nm-lbl');
  if (lbl) nm.querySelectorAll('.nm-tile[data-lbl]').forEach(function (t) {
    var id = null;
    function place(e) {
      var w = lbl.offsetWidth, h = lbl.offsetHeight, x = e.clientX - w - 14, y = e.clientY - h - 14;
      x = Math.max(6, Math.min(x, innerWidth - w - 6)); y = Math.max(6, y);
      lbl.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    }
    t.addEventListener('pointerdown', function (e) {
      id = e.pointerId;
      lbl.textContent = t.getAttribute('data-lbl');
      lbl.className = 'nm-lbl is-on ' + t.getAttribute('data-lc');
      t.classList.add('is-on'); place(e);
    });
    t.addEventListener('pointermove', function (e) { if (e.pointerId === id) place(e); });
    function off() { id = null; lbl.classList.remove('is-on'); t.classList.remove('is-on'); }
    t.addEventListener('pointerup', function () { setTimeout(off, 180); });
    t.addEventListener('pointercancel', off); t.addEventListener('pointerleave', off);
    t.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  /* project page: the tab closes (X) and opens (v) the project info; ↑ goes back to the top */
  var tab = nm.querySelector('.nm-tab'), up = nm.querySelector('.nm-up');
  if (nm.classList.contains('nm--info')) nm.classList.add('is-open');   /* a project opens on its description */
  if (tab) {
    var setTab = function (open) {
      tab.firstChild.textContent = open ? 'X' : '?';
      tab.setAttribute('aria-expanded', open ? 'true' : 'false');
      tab.setAttribute('aria-label', open ? 'Hide the project info' : 'Show the project info');
    };
    setTab(nm.classList.contains('is-open'));
    tab.addEventListener('click', function () {
      var open = nm.classList.toggle('is-open'); setTab(open);
      if (open && !reduce) nm.querySelectorAll('.nm-h, .nm-v').forEach(function (el, i) { words(el, 80 + Math.min(i * 120, 600)); });
      if (open && scrollY > 0) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });   /* ? anywhere on the page: go up to the description it opens */
    });
  }
  if (up) { var showUp = function () { up.classList.toggle('is-on', scrollY > innerHeight * 0.8); }; addEventListener('scroll', showUp, { passive: true }); showUp(); }
  if (up) up.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });


  /* desktop pieces reused on phone project pages: avatar animations, GIFs, reels */
  nm.querySelectorAll('.ma, .gifx').forEach(function (g) {
    var f = g.querySelectorAll('img'), i = 0, t = (parseFloat(g.getAttribute('data-t')) || 0.4) * 1000;
    if (g.classList.contains('ma')) t = Math.max(380, t + 300);
    if (f.length < 2 || reduce) return;
    setInterval(function () { f[i].classList.remove('is-on'); i = (i + 1) % f.length; f[i].classList.add('is-on'); }, t);
  });
  nm.querySelectorAll('.reel').forEach(function (r) {
    var v = r.querySelector('video'), bar = r.querySelector('.reel__bar i');
    r.querySelector('.reel__play').addEventListener('click', function () { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
    r.querySelector('.reel__snd').addEventListener('click', function () { v.muted = !v.muted; r.classList.toggle('is-sound', !v.muted); if (v.paused) v.play(); });
    v.addEventListener('play', function () { r.classList.remove('is-paused'); });
    v.addEventListener('pause', function () { r.classList.add('is-paused'); });
    v.addEventListener('timeupdate', function () { if (v.duration && bar) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
  });
  /* menu: pressing a bar fills it yellow; letting go slides the bars so the chosen one is on top, then the page opens */
  var ORDER = ['index.html', 'about.html', 'playground.html'], going = false;
  var bars = Array.prototype.slice.call(nm.querySelectorAll('.nm-bar'));
  function hrefOf(b) { return (b.getAttribute('href') || b.getAttribute('data-href') || '').split(/[?#]/)[0]; }
  nm.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('pointerdown', function () {
      if (a.dataset.pre) return; a.dataset.pre = 1;
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
    });
  });
  nm.querySelectorAll('a.nm-bar').forEach(function (a) {
    a.addEventListener('pointerdown', function () { if (!going) a.classList.add('is-press'); });
    ['pointercancel', 'pointerleave'].forEach(function (ev) { a.addEventListener(ev, function () { if (!going) a.classList.remove('is-press'); }); });
    a.addEventListener('click', function (e) {
      if (going) { e.preventDefault(); return; }
      if (reduce) return;
      e.preventDefault(); going = true;
      a.classList.add('is-press');
      var to = hrefOf(a);
      var rank = function (b) { var i = ORDER.indexOf(hrefOf(b)); return i < 0 ? 0 : i; };   // a project page counts as Projects
      var order = [a].concat(bars.filter(function (b) { return b !== a; }).sort(function (p, q) { return rank(p) - rank(q); }));
      /* the chosen bar takes the top slot, the others follow; slots = where the bars stand now (75 apart, or Figma's own spacing on home) */
      var slots = bars.map(function (b) { return parseFloat(b.style.getPropertyValue('--y')); }).sort(function (p, q) { return p - q; });
      var home = nm.classList.contains('nm--home'), row = !!nm.querySelector('.nm-menu--row');
      setTimeout(function () {
        order.forEach(function (b, i) {
          if (!b) return;
          if (!row) {   /* the old stacked menu slid its bars; the row menu only moves the yellow */
            b.classList.add('is-moving');
            b.style.setProperty('--y', slots[i]);
            if (!home) b.classList.toggle('nm-line', i < 2);
          }
          if (b !== a) { b.classList.remove('is-on'); b.classList.add('is-off'); }
        });
      }, 140);
      setTimeout(function () { location.href = a.href; }, 560);
    });
  });
  /* home: the small ↓ in the bottom-left corner shows the page scrolls; it goes away at the end */
  var down = nm.querySelector('.nm-down');
  if (down) {
    var atEnd = function () { down.classList.toggle('is-end', scrollY + innerHeight >= document.documentElement.scrollHeight - 12); };
    addEventListener('scroll', atEnd, { passive: true }); addEventListener('resize', atEnd); atEnd();
    down.addEventListener('click', function () { scrollBy({ top: innerHeight * 0.7, behavior: reduce ? 'auto' : 'smooth' }); });
  }
  /* home: only the name of the project in view shows on the line; the old name slides out left, the new one in */
  var bandsH = nm.querySelectorAll('.nm-band[data-t]');
  if (bandsH.length) {
    var tilesH = Array.prototype.slice.call(nm.querySelectorAll('.nm-tile[data-t]')), cur = null;
    var pick = function () {
      var menu = nm.querySelector('.nm-menu'), mh = menu ? menu.offsetHeight : 0;
      var max = document.documentElement.scrollHeight - innerHeight, prog = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      var y = (innerHeight - mh) * (0.2 + 0.65 * prog), best = null, bestD = 1e9;   /* the reading point moves down as you scroll, so the last project gets its name too */
      tilesH.forEach(function (t) {
        var r = t.getBoundingClientRect();
        var d = (y >= r.top && y < r.bottom) ? -1 : Math.min(Math.abs(r.top - y), Math.abs(r.bottom - y));
        if (d < bestD) { bestD = d; best = t; }
      });
      var k = best ? best.getAttribute('data-t') : '0';
      if (k === cur) return; cur = k;
      bandsH.forEach(function (b) { b.classList.toggle('is-in', b.getAttribute('data-t') === k); });
    };
    addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick);
    setTimeout(pick, 250);
  }
  /* home: the two V's slide down the line like a scroll bar — from their Figma spot at the top to the end of the line at the bottom */
  var chev = nm.querySelectorAll('.nm-chev');
  if (chev.length) {
    var pageH = nm.querySelector('.nm-page'), ticking = false;
    var slide = function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight, prog = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      pageH.style.setProperty('--sp', (prog * (1417 - 535.5)).toFixed(2));   /* the v's bottom (535.5) reaches the line's end (1417) */
    };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(slide); } }, { passive: true });
    addEventListener('resize', slide); slide();
  }
  /* Back button: show the page as new again, not half-animated */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    location.reload();
  });

  /* strokes: snap every framed tile to whole screen pixels so all four sides are the same 1px line */
  snapStrokes(nm.querySelectorAll('.nm-tile'));

  /* Branding (build 78): tap the reel to hear it (Sound credit under it) */
  nm.querySelectorAll('video.nm-snd').forEach(function (v) {
    v.addEventListener('click', function () { v.muted = !v.muted; if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } });
  });

  /* UX|UI (build 73): the sideways strip starts on the phone column; wireframes zoom in/out on a double tap */
  nm.querySelectorAll('.nm-strip').forEach(function (s) {
    var place = function () { s.scrollLeft = 340 * (innerWidth / 393); };
    place(); addEventListener('load', place);
  });
  nm.querySelectorAll('.nm-wf').forEach(function (w) {
    var last = 0, lx = 0, ly = 0;
    function toggle(cx, cy) {
      var r = w.getBoundingClientRect(), fx = (cx - r.left + w.scrollLeft) / w.scrollWidth, fy = (cy - r.top + w.scrollTop) / w.scrollHeight;
      var on = !w.classList.contains('is-zoom');
      w.classList.toggle('is-zoom', on); nm.classList.toggle('is-wfzoom', on);
      var img = w.querySelector('img'); img.style.transition = 'none';
      if (on) { w.scrollLeft = fx * r.width * 3 - (cx - r.left); w.scrollTop = fy * r.height * 3 - (cy - r.top); }
      else { w.scrollLeft = 0; w.scrollTop = 0; }
      requestAnimationFrame(function () { img.style.transition = ''; });
    }
    w.addEventListener('pointerup', function (e) {
      var t = Date.now();
      if (t - last < 320 && Math.abs(e.clientX - lx) < 30 && Math.abs(e.clientY - ly) < 30) { last = 0; e.preventDefault(); toggle(e.clientX, e.clientY); return; }
      last = t; lx = e.clientX; ly = e.clientY;
    });
    w.addEventListener('dblclick', function (e) { e.preventDefault(); });
  });
})();
