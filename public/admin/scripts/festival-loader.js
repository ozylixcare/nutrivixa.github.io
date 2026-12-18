/* Nutrivixa · festival theme loader (tiny, always loaded)
   Decides which festival look is on and, only when one is, fetches the
   decorations script once the page is idle. On a normal day this file is
   all the visitor downloads.

   Admin setting (Settings > Festival theme, store setting festival_theme):
     auto       default. Each festival switches itself on a few days before
                its date and off again after it, using the calendar below.
                On days with no festival the store looks exactly as usual.
     none       never show festival decorations.
     <festival> force one festival on now (manual override), e.g. diwali.
   ?festival=<key|auto|none> in the address overrides the setting for a
   preview; with auto, ?festivalToday=YYYY-MM-DD pretends it is that day.

   Lunar festival dates change every year: add next year's dates to DATED
   below (one line per festival). Eid dates follow the moon sighting and
   may move by a day. */
(function () {
  'use strict';
  if (window.__NUTRIVIXA_FESTIVAL_LOADER__) return;
  window.__NUTRIVIXA_FESTIVAL_LOADER__ = true;

  var SRC = '/scripts/festival.min.js?v=20261216-fest-2';
  var CACHE_KEY = 'nutrivixa_festival_theme';

  // Display names, in calendar order.
  var NAMES = {
    sankranti: 'Makar Sankranti · Pongal · Lohri',
    republic: 'Republic Day',
    holi: 'Holi',
    eid: 'Eid',
    raksha: 'Raksha Bandhan',
    independence: 'Independence Day',
    ganesh: 'Ganesh Chaturthi',
    navratri: 'Navratri & Dussehra',
    diwali: 'Diwali',
    christmas: 'Christmas',
    newyear: 'New Year'
  };
  // Days the look is on before and after the festival's main day.
  var WINDOW = {
    sankranti: [4, 1], republic: [3, 0], holi: [5, 1], eid: [3, 2], raksha: [4, 0],
    independence: [3, 0], ganesh: [3, 10], navratri: [2, 0], diwali: [6, 2],
    christmas: [10, 1], newyear: [5, 2]
  };
  // Same date every year: [month, day].
  var FIXED = { republic: [1, 26], independence: [8, 15], christmas: [12, 25], newyear: [1, 1] };
  // Lunar / moon-sighting festivals: main day per year. Navratri is
  // "Dussehra date|first day of Navratri" and its look runs across both.
  // Eid lists Eid al-Fitr and Eid al-Adha (Bakrid). Dates after 2028 still need adding.
  var DATED = {
    sankranti: ['2027-01-14', '2028-01-14'],
    holi: ['2027-03-22', '2028-03-11'],
    eid: ['2027-03-10', '2027-05-17', '2028-02-27', '2028-05-05'],
    raksha: ['2027-08-17', '2028-08-05'],
    ganesh: ['2027-09-04', '2028-08-23'],
    navratri: ['2027-10-09|2027-09-30', '2028-09-27|2028-09-19'],
    diwali: ['2027-10-29', '2028-10-17']
  };
  var KNOWN = Object.keys(NAMES);

  function day(y, m, d) { return new Date(y, m - 1, d); }
  function parse(s) { var p = String(s).split('-'); return day(+p[0], +p[1], +p[2]); }
  function addDays(dt, n) { return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n); }
  function iso(dt) { return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2); }
  function today(override) {
    if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return parse(override);
    var n = new Date(); return day(n.getFullYear(), n.getMonth() + 1, n.getDate());
  }

  // Every festival window around a given day, earliest first.
  function events(around) {
    var out = [], y0 = around.getFullYear();
    function push(k, main, begin) {
      var w = WINDOW[k], first = begin || main;
      out.push({ key: k, name: NAMES[k], main: main, begin: first, on: addDays(first, -w[0]), off: addDays(main, w[1]) });
    }
    Object.keys(FIXED).forEach(function (k) {
      for (var y = y0 - 1; y <= y0 + 2; y++) push(k, day(y, FIXED[k][0], FIXED[k][1]));
    });
    Object.keys(DATED).forEach(function (k) {
      DATED[k].forEach(function (s) { var p = s.split('|'); push(k, parse(p[0]), p[1] ? parse(p[1]) : null); });
    });
    return out.sort(function (a, b) { return a.on - b.on; });
  }

  // Auto: the festival whose window covers today. If two overlap, the one
  // whose main day is closest wins (upcoming before just-passed).
  function pickAuto(now) {
    var best = null, bestScore = Infinity;
    events(now).forEach(function (e) {
      if (now < e.on || now > e.off) return;
      var diff = (e.main - now) / 864e5, score = diff >= 0 ? diff : -diff + 0.5;
      if (score < bestScore) { best = e; bestScore = score; }
    });
    return best;
  }
  // Manual: this festival's current or next window (or the latest one).
  function pickKey(key, now) {
    var list = events(now).filter(function (e) { return e.key === key; });
    for (var i = 0; i < list.length; i++) if (list[i].off >= now) return list[i];
    return list[list.length - 1] || null;
  }
  function upcoming(now, count) {
    return events(now).filter(function (e) { return e.off >= now; }).slice(0, count || 12)
      .map(function (e) { return { key: e.key, name: e.name, on: iso(e.on), off: iso(e.off), main: iso(e.main), approx: e.key === 'eid' }; });
  }

  function clean(v) {
    v = String(v == null ? '' : v).trim().toLowerCase();
    if (v === '' || v === 'auto') return 'auto';
    if (v === 'none' || v === 'off') return 'none';
    return KNOWN.indexOf(v) !== -1 ? v : 'auto';
  }

  var api = { known: KNOWN.slice(), names: NAMES, upcoming: upcoming, pickAuto: pickAuto, pickKey: pickKey, iso: iso, today: today };
  window.NutrivixaFestivalLoader = api;

  // The admin panel loads this file only for the calendar.
  var me = document.currentScript;
  if (me && me.hasAttribute('data-calendar-only')) return;

  function remember(v) { try { localStorage.setItem(CACHE_KEY, v); } catch (e) {} }
  function remembered() { try { return localStorage.getItem(CACHE_KEY); } catch (e) { return null; } }

  var loading = null;
  function loadScript() {
    if (window.NutrivixaFestival) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = SRC; s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { loading = null; reject(new Error('festival script failed')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  var params = { get: function () { return null; } };
  try { params = new URLSearchParams(location.search); } catch (e) {}
  var fakeToday = params.get('festivalToday');

  var current = '';
  function apply(setting) {
    setting = clean(setting);
    var now = today(fakeToday);
    var ev = setting === 'none' ? null : setting === 'auto' ? pickAuto(now) : pickKey(setting, now);
    var id = ev ? ev.key + '@' + iso(ev.main) : 'none';
    api.setting = setting; api.active = ev ? ev.key : 'none';
    if (id === current) return;
    current = id;
    if (!ev) { if (window.NutrivixaFestival) window.NutrivixaFestival.stop(); return; }
    var info = { name: ev.name, main: iso(ev.main), begin: iso(ev.begin), today: iso(now) };
    loadScript().then(function () { if (current === id) window.NutrivixaFestival.start(ev.key, info); }).catch(function () {});
  }
  api.apply = apply;

  function whenIdle(fn) {
    var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(fn, { timeout: 2500 }); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }

  var forced = params.get('festival');
  whenIdle(function () {
    if (forced !== null) { apply(forced); return; }
    // A returning visitor starts with the last known setting; a first
    // visit waits for the store's setting (automatic if it can't be read).
    var cached = remembered();
    if (cached) apply(cached);
    fetch(API + '/api/public/store-config', { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (p) {
        if (!p || !p.data) { if (!cached) apply('auto'); return; }
        var v = clean(p.data.festival_theme);
        remember(v);
        apply(v);
      })
      .catch(function () { if (!cached) apply('auto'); });
  });
})();

