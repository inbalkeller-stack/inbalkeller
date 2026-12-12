/* New desktop design (screens >= 900px): start its videos, stop the hidden
   phone-layout videos from downloading, and run the Neighborhology data card. */
(function () {
  var desk = window.matchMedia('(min-width: 900px)');

  function setup() {
    if (!desk.matches) return;
    // phone-layout videos are hidden on a computer: don't download them
    document.querySelectorAll('video').forEach(function (v) {
      if (v.closest('.nd')) return;
      try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {}
    });
    // new-design videos
    document.querySelectorAll('.nd video[data-src]').forEach(function (v) {
      if (v.getAttribute('src')) return;
      v.src = v.getAttribute('data-src');
      v.muted = true;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }
  setup();
  if (desk.addEventListener) desk.addEventListener('change', setup);

  // Neighborhology: NEXT shows the next neighborhood card
  var card = document.querySelector('.nd .ncard2');
  var next = document.querySelector('.nd .ncard2__next');
  if (card && next) {
    var imgs = card.querySelectorAll('img'), i = 0;
    next.addEventListener('click', function () {
      imgs[i].classList.remove('is-on');
      i = (i + 1) % imgs.length;
      imgs[i].loading = 'eager';
      imgs[i].classList.add('is-on');
    });
  }
})();
