/* New phone design: videos, picture cycles (About photos, Playground paintings), touch to pause, menu wipe */
(function () {
  var nm = document.querySelector('.nm');
  if (!nm || !matchMedia('(max-width: 899px)').matches) return;
  /* same 1px stroke everywhere: put every framed box on whole screen pixels. Boxes are 1px wider/taller
     than their spot, so when two frames touch, their lines land on the same pixel instead of doubling. */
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
    run(); var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(run, 120); });
    addEventListener('load', run);
  }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  nm.querySelectorAll('video[data-src]').forEach(function (v) {
    v.src = v.getAttribute('data-src'); v.muted = true;
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });

  nm.querySelectorAll('.nm-cycle').forEach(function (c) {
    var f = c.querySelectorAll('img'), i = 0, paused = false, t = parseInt(c.getAttribute('data-t'), 10) || 1800;
    if (f.length < 2 || reduce) return;
    setInterval(function () {
      if (paused) return;
      f[i].classList.remove('is-on'); i = (i + 1) % f.length; f[i].classList.add('is-on');
      var n = f[(i + 1) % f.length]; if (n.loading === 'lazy') n.loading = 'eager';
    }, t);
    if (c.classList.contains('nm-pg')) {
      var hint = nm.querySelector('.nm-hint');
      var toggle = function () { paused = !paused; c.classList.toggle('is-paused', paused); if (hint) hint.textContent = paused ? '*Touch screen to play*' : '*Touch screen to pause*'; };
      c.addEventListener('click', toggle);
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    }
  });

  /* menu: the yellow box leaves to the left while the next page loads (never blocks the tap) */
  var going = false;
  nm.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('pointerdown', function () {
      if (a.dataset.pre) return; a.dataset.pre = 1;
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
    });
  });
  nm.querySelectorAll('a.nm-bar').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (reduce || going) return;
      e.preventDefault(); going = true;
      var on = nm.querySelector('.nm-bar.is-on');
      if (on) { on.classList.add('is-leaving'); requestAnimationFrame(function () { on.style.clipPath = 'inset(0 100% 0 0)'; }); }
      setTimeout(function () { location.href = a.href; }, 220);
    });
  });
  /* Back button: show the page as new again, not half-animated */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    going = false;
    nm.querySelectorAll('.nm-bar.is-leaving').forEach(function (b) { b.classList.remove('is-leaving'); b.style.clipPath = ''; });
    nm.querySelectorAll('video').forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
  });

  /* strokes: snap every framed tile to whole screen pixels so all four sides are the same 1px line */
  snapStrokes(nm.querySelectorAll('.nm-tile'));
})();
