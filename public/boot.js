'use strict';
/* Tiny head script (versioned + immutable-cached): runs before first
   paint so (1) the saved/system theme applies with no flash, and
   (2) the /api/bootstrap fetch starts immediately, in parallel with
   CSS/app.js downloads, instead of after app.js executes at the end
   of <body>. On a long-haul connection (Dubai -> US East) that saves
   a full round trip before Start Chatting can do anything. */
(function () {
  try {
    var pref = localStorage.getItem('hc_theme'); // 'dark' | 'light' | null=system
    var dark = pref ? pref === 'dark'
      : !(window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.themePref = pref || 'system';
  } catch (e) { document.documentElement.dataset.theme = 'dark'; }
  try {
    var token = localStorage.getItem('hc_token');
    var headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    window.__hcBootstrapAt = Date.now();
    window.__hcBootstrap = fetch('/api/bootstrap', { headers: headers })
      .then(function (res) {
        return res.json().catch(function () { return {}; })
          .then(function (data) { return { ok: res.ok, data: data }; });
      })
      .catch(function () { return null; });
  } catch (e) { window.__hcBootstrap = null; }
})();
