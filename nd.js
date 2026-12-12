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

  // Playground: drag postcards around the pile; the one you touch comes to the top
  var pile = document.querySelector('.nd .pg-pile');
  if (pile) {
    var top = pile.querySelectorAll('.pgc').length;
    pile.addEventListener('pointerdown', function (e) {
      var card = e.target.closest('.pgc');
      if (!card || e.button > 0) return;
      e.preventDefault();
      var k = pile.getBoundingClientRect().width / 1728;           // px per design px
      var sx = e.clientX, sy = e.clientY;
      var x0 = parseFloat(card.style.getPropertyValue('--x')), y0 = parseFloat(card.style.getPropertyValue('--y'));
      card.style.zIndex = ++top;
      card.style.setProperty('--tilt', (Math.random() * 4 - 2).toFixed(1) + 'deg');
      card.classList.add('is-dragging');
      card.setPointerCapture(e.pointerId);
      function move(ev) {
        card.style.setProperty('--x', (x0 + (ev.clientX - sx) / k).toFixed(1));
        card.style.setProperty('--y', (y0 + (ev.clientY - sy) / k).toFixed(1));
      }
      function up() {
        card.classList.remove('is-dragging');
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerup', up);
        card.removeEventListener('pointercancel', up);
      }
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerup', up);
      card.addEventListener('pointercancel', up);
    });
  }
})();
