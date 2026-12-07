/* Landing: il riquadro piccolo dove le foto si alternano ogni 3 secondi (o coi tempi di data-tempi), anche a mano. */
(function () {
  var fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-giostra]').forEach(function (g) {
    var foto = [].slice.call(g.querySelectorAll('img'));
    if (foto.length < 2) { if (foto[0]) foto[0].classList.add('e-attiva'); return; }
    var qui = 0, timer = null, punti = document.createElement('div');
    punti.className = 'giostra-punti';
    var bottoni = foto.map(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Foto ' + (i + 1) + ' di ' + foto.length);
      b.addEventListener('click', function () { mostra(i); riparti(); });
      punti.appendChild(b);
      return b;
    });
    g.appendChild(punti);
    [['prima', -1, 'Foto precedente'], ['dopo', 1, 'Foto successiva']].forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'giostra-freccia giostra-freccia-' + f[0];
      b.setAttribute('aria-label', f[2]);
      b.addEventListener('click', function () { mostra(qui + f[1]); riparti(); });
      g.appendChild(b);
    });
    function mostra(n) {
      qui = (n + foto.length) % foto.length;
      foto.forEach(function (f, i) { f.classList.toggle('e-attiva', i === qui); });
      bottoni.forEach(function (b, i) { if (i === qui) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    /* data-tempi="1000 5000": quanto resta ogni foto, in millisecondi; senza, 3 secondi ciascuna */
    var tempi = (g.getAttribute('data-tempi') || '').split(' ').map(Number);
    function riparti() {
      clearTimeout(timer);
      if (!fermo) timer = setTimeout(function () { mostra(qui + 1); riparti(); }, tempi[qui] || 3000);
    }
    /* il riquadro sta dentro il video: un clic qui non lo mette in pausa */
    ['click', 'keydown'].forEach(function (e) { g.addEventListener(e, function (ev) { ev.stopPropagation(); }); });
    var x0 = null;
    g.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; }, { passive: true });
    g.addEventListener('touchend', function (ev) {
      if (x0 === null) return;
      var dx = ev.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 30) { mostra(qui + (dx < 0 ? 1 : -1)); riparti(); }
    });
    mostra(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (v) { if (v[0].isIntersecting) riparti(); else clearTimeout(timer); }).observe(g);
    } else riparti();
  });

  /* Comparsa leggera: il contenuto di una sezione appare quando la sezione entra a schermo (css/landing.css) */
  var sezioni = document.querySelectorAll('.landing main .sezione');
  if (fermo || !('IntersectionObserver' in window)) { sezioni.forEach(function (s) { s.classList.add('e-vista'); }); return; }
  var vista = new IntersectionObserver(function (voci) {
    voci.forEach(function (v) { if (v.isIntersecting) { v.target.classList.add('e-vista'); vista.unobserve(v.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  sezioni.forEach(function (s) { vista.observe(s); });
})();
