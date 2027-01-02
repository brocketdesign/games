/* Counts visits: the page, how long it was open, and clicks on partner links.
   No cookie, nothing kept in the browser. Games are counted apart (src/plays.rs).
   Our own counter, run with our other sites on myaimodelmanager.com. Off with
   Do Not Track, Global Privacy Control, or ?notrack=1. */
(function () {
  'use strict';
  try {
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || /[?&]notrack=(?!0|false|no)/i.test(location.search)) return;
    const TO = 'https://myaimodelmanager.com/api/press/app/ufoops/t';
    const PARTNER = 'a[rel~="sponsored"], a[href^="/go/"]';
    const page = location.pathname;
    const id = Math.random().toString(36).slice(2, 10).padEnd(8, '0');
    const opened = Date.now();
    const utm = new URLSearchParams([...new URLSearchParams(location.search)].filter(([k]) => k.startsWith('utm_'))).toString();
    let from = '', first = true, deep = 0;
    try { from = document.referrer && new URL(document.referrer).origin + '/'; } catch (e) { /* none */ }

    const depth = () => {
      const all = document.documentElement.scrollHeight;
      deep = Math.max(deep, all <= innerHeight ? 100 : Math.min(100, Math.round((scrollY + innerHeight) / all * 100)));
      return deep;
    };
    const has = () => document.querySelector(PARTNER) ? 'a' : '';
    function send(event) {
      const body = JSON.stringify({ v: 2, r: first ? from : '', q: first && utm ? '?' + utm : '', e: [event] });
      first = false;
      if (!(navigator.sendBeacon && navigator.sendBeacon(TO, body))) {
        fetch(TO, { method: 'POST', body, keepalive: true, mode: 'no-cors', credentials: 'omit' }).catch(() => {});
      }
    }
    const leave = () => send({ t: 'leave', id, p: page, x: has(), s: depth(), d: Math.round((Date.now() - opened) / 1000) });
    function click(e) {
      const a = e.target.closest && e.target.closest(PARTNER);
      if (a) send({ t: 'aff', h: a.href.split(/[?#]/)[0].slice(0, 200), w: 'button', p: page });
    }

    send({ t: 'pv', id, p: page, x: has() });
    addEventListener('scroll', depth, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
    document.addEventListener('click', click, true);
    document.addEventListener('auxclick', e => { if (e.button === 1) click(e); }, true);
  } catch (e) { /* counting never gets in the way of the page */ }
})();
