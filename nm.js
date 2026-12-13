/* New phone design: videos, picture cycles (About photos, Playground paintings), touch to pause, menu wipe */
(function () {
  var nm = document.querySelector('.nm');
  if (!nm || !matchMedia('(max-width: 899px)').matches) return;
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

  /* menu: the yellow box leaves to the left, the next page wipes its yellow box in */
  nm.querySelectorAll('a.nm-bar').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (reduce) return;
      e.preventDefault();
      var on = nm.querySelector('.nm-bar.is-on');
      if (on) { on.classList.add('is-leaving'); requestAnimationFrame(function () { on.style.clipPath = 'inset(0 100% 0 0)'; }); }
      setTimeout(function () { location.href = a.href; }, 300);
    });
  });
})();
