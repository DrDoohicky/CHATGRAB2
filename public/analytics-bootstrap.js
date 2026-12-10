// Pageviews only. Never attach conversation text, filenames, account IDs or source URLs.
(function () {
  if (window.__aichatlabAnalyticsLoaded) return;
  if (!/^(chatgrab\.app|[^.]+(?:\.[^.]+)*\.vercel\.app)$/.test(location.hostname)) return;
  try { if (localStorage.getItem('aichatlab.analytics.optout') === 'true') return; } catch (_) { return; }
  if (navigator.webdriver || navigator.doNotTrack === '1') return;
  window.__aichatlabAnalyticsLoaded = true;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', function (event) {
    if (event.type !== 'pageview') return null;
    try {
      var url = new URL(event.url);
      if (url.origin !== location.origin) return null;
      var known = ['/', '/workspace', '/crew-console', '/crew-console/nexus', '/crew-console/mailboxes', '/crew-console/settings', '/crew-console/inbox', '/mission-control'];
      if (known.indexOf(url.pathname) === -1) url.pathname = '/other';
      url.search = ''; url.hash = '';
      return Object.assign({}, event, { url: url.toString() });
    } catch (_) { return null; }
  });
  var script = document.createElement('script');
  script.defer = true; script.src = '/_vercel/insights/script.js';
  script.dataset.sdkn = 'html'; script.dataset.sdkv = '1';
  document.head.appendChild(script);
}());
