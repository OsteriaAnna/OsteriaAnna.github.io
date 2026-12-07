// Osteria da Anna — consenso ai cookie e Google Tag Manager (5/12/2026). Senza librerie.
// Sta nella <head> di ogni pagina. Consenso «avanzato» (Gabriele, 5/12/2026): Google Tag Manager parte sempre, con il
// consenso negato. Senza «Accetta» Google Analytics e Google Ads non salvano cookie e mandano solo segnali senza cookie;
// con «Accetta» il consenso passa a concesso e i cookie si salvano. La scelta si salva nella memoria del browser,
// voce "consenso", per 6 mesi; poi il banner torna. Il banner si riapre da ogni elemento con data-consenso-apri
// (il bottone della cookie policy). Nelle pagine legali non si apre da solo, così si leggono.
(function () {
  var GTM = 'GTM-K99SQ5M2';
  var CHIAVE = 'consenso';
  var SEI_MESI = 182 * 24 * 60 * 60 * 1000;

  // Stato di partenza per Google (Consent Mode v2): tutto negato.
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  function stato(valore) { return { ad_storage: valore, ad_user_data: valore, ad_personalization: valore, analytics_storage: valore }; }
  gtag('consent', 'default', stato('denied'));

  function leggi() {
    try {
      var salvato = JSON.parse(localStorage.getItem(CHIAVE));
      return salvato && Date.now() - salvato.quando < SEI_MESI ? salvato.scelta : null;
    } catch (e) { return null; }
  }
  function salva(scelta) {
    try { localStorage.setItem(CHIAVE, JSON.stringify({ scelta: scelta, quando: Date.now() })); } catch (e) {}
  }

  function concedi() { gtag('consent', 'update', stato('granted')); }

  // Revoca: toglie i cookie di Google già salvati (_ga, _ga_…, _gcl_…) sul dominio e sul dominio senza www.
  function togliCookie() {
    var domini = ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (pezzo) {
      var nome = pezzo.split('=')[0].trim();
      if (!/^_(ga|gcl)/.test(nome)) return;
      domini.forEach(function (dominio) { document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + dominio; });
    });
  }

  var scelta = leggi();
  if (scelta === 'si') concedi();

  // Google Tag Manager parte sempre, dopo lo stato del consenso.
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM;
  document.head.appendChild(script);

  // Il banner: tendina dall'alto, fondo scurito, X in alto a destra (vale come «Rifiuta»), due bottoni uguali.
  var banner = null, prima = null;
  function chiudi() {
    banner.hidden = true;
    document.removeEventListener('keydown', tasti);
    if (prima && prima.focus) prima.focus();
  }
  function scegli(nuova) {
    var eraSi = scelta === 'si';
    scelta = nuova;
    salva(nuova);
    chiudi();
    if (nuova === 'si') concedi();
    else if (eraSi) { togliCookie(); location.reload(); }
  }
  function tasti(e) {
    if (e.key === 'Escape') { scegli('no'); return; }
    if (e.key !== 'Tab') return;
    var fuochi = banner.querySelectorAll('a, button');
    var primo = fuochi[0], ultimo = fuochi[fuochi.length - 1];
    if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
  }
  function apri() {
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'consenso';
      banner.innerHTML =
        '<div class="consenso-tendina fascia-blu" role="dialog" aria-modal="true" aria-label="Cookie" aria-describedby="consenso-testo">' +
          '<p id="consenso-testo">Con il vostro sì usiamo i cookie di Google Analytics e Google Ads, per capire come viene usato il sito. <a class="testo-link" href="/cookie-policy">Cookie policy</a></p>' +
          '<div class="consenso-bottoni">' +
            '<button class="bottone secondario" type="button" data-consenso="no">Rifiuta</button>' +
            '<button class="bottone secondario" type="button" data-consenso="si">Accetta</button>' +
          '</div>' +
          '<button class="consenso-chiudi" type="button" data-consenso="no" aria-label="Chiudi e rifiuta"><svg class="icona-linea" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18"/></svg></button>' +
        '</div>';
      banner.addEventListener('click', function (e) {
        var bottone = e.target.closest('[data-consenso]');
        if (bottone) scegli(bottone.getAttribute('data-consenso'));
      });
      document.body.appendChild(banner);
    }
    prima = document.activeElement;
    banner.hidden = false;
    document.addEventListener('keydown', tasti);
    banner.querySelector('.consenso-bottoni button').focus();
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-consenso-apri]').forEach(function (b) { b.addEventListener('click', apri); });
    if (!scelta && !/^\/(cookie|privacy)-policy/.test(location.pathname)) apri();
  });
})();
