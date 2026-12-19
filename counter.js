/* عدّاد زوار مزازيك — عدّاد بتاعنا، بدون كوكيز وبدون أي تتبّع شخصي.
   بينادي مرة واحدة عند تحميل الصفحة، ولو فشل أي حاجة مبيأثرش على الصفحة خالص. */
(function () {
  try {
    var ua = navigator.userAgent || '';
    if (/bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|headless|lighthouse|prerender|monitor/i.test(ua)) return;
    try { if (sessionStorage.getItem('mz_v')) return; sessionStorage.setItem('mz_v', '1'); } catch (e) {}
    var u = 'https://mazazik-counter.osamafawzy457.workers.dev/hit';
    try {
      fetch(u, { method: 'POST', keepalive: true, mode: 'cors' }).catch(function () {});
    } catch (e) {
      try { navigator.sendBeacon && navigator.sendBeacon(u); } catch (e2) {}
    }
  } catch (e) {}
})();
