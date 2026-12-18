/* ديكورا — reveal on scroll. Only behaviour on the site.
   Progressive enhancement: content is visible by default; the "js" class on <html>
   is what allows style.css to hide .reveal before it animates in. If anything in
   here fails, everything is shown. */
(function () {
  var items = document.querySelectorAll('.reveal');

  function showAll() {
    for (var i = 0; i < items.length; i++) items[i].classList.add('is-visible');
  }

  if (!items.length) return;

  try {
    if (!('IntersectionObserver' in window)) { showAll(); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    for (var j = 0; j < items.length; j++) io.observe(items[j]);

    /* safety net: if anything is still hidden after a few seconds (observer never
       fired, layout quirks, a throw inside the callback), reveal it. */
    setTimeout(function () {
      for (var k = 0; k < items.length; k++) {
        if (!items[k].classList.contains('is-visible')) items[k].classList.add('is-visible');
      }
    }, 2500);
  } catch (e) {
    showAll();
  }
})();

/* gallery lightbox — quiet, tap to enlarge, swipe between photos */
(function () {
  try {
    var items = document.querySelectorAll('.gallery__item');
    var lb = document.getElementById('lb');
    if (!items.length || !lb) return;
    var img = document.getElementById('lb-img');
    var count = document.getElementById('lb-count');
    var idx = 0;

    function show(i) {
      idx = (i + items.length) % items.length;
      var full = items[idx].getAttribute('data-full');
      var thumb = items[idx].querySelector('img');
      img.setAttribute('src', full);
      img.setAttribute('alt', (thumb && thumb.getAttribute('alt')) || '');
      if (count) count.textContent = (idx + 1) + ' / ' + items.length;
    }
    function open(i) {
      show(i);
      lb.hidden = false;
      document.body.classList.add('lb-open');
    }
    function close() {
      lb.hidden = true;
      document.body.classList.remove('lb-open');
      img.setAttribute('src', '');
    }

    for (var i = 0; i < items.length; i++) {
      (function (n) {
        items[n].addEventListener('click', function () { open(n); });
      })(i);
    }
    lb.querySelector('.lb__close').addEventListener('click', close);
    lb.querySelector('.lb__nav--next').addEventListener('click', function () { show(idx + 1); });
    lb.querySelector('.lb__nav--prev').addEventListener('click', function () { show(idx - 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });

    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx + 1);
      else if (e.key === 'ArrowRight') show(idx - 1);
    });

    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { if (dx < 0) { show(idx + 1); } else { show(idx - 1); } }
      x0 = null;
    }, { passive: true });
  } catch (err) { /* gallery stays as plain images */ }
})();
