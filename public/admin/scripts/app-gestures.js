/* ══ APP GESTURES — drawers and sheets that follow the finger ═══════════
   Shared by the storefront and the admin panel, touch only.

   Every drawer, sheet and phone popup listed below tracks a drag 1:1 once
   the drag clearly heads towards closed. A flick is judged by where its
   momentum would carry the panel (Apple's projection), not where the finger
   lets go, and the panel finishes at the finger's own speed. Pulling the
   other way meets rubber-band resistance. A panel still moving is picked up
   from where it is on screen. Anything else stays an ordinary scroll: a
   panel only claims the touch once the drag commits, and a sheet waits
   until its list is scrolled to the top.

   Each panel closes through its own close button or function, so whatever
   cleanup the page does on close still runs. An admin form with unsaved
   typing only gives a little and never swipes away. Only transform and opacity
   move. Under reduced motion the drag still works and the panel then
   closes or settles at once. */
(function () {
  'use strict';
  if (window.__nutrivixaGestures) return;
  window.__nutrivixaGestures = true;

  var body = document.body;
  var admin = !!document.getElementById('sidebar');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var phone = matchMedia('(max-width: 900px)');
  var CURVE = 'cubic-bezier(.32,.72,0,1)';   // iOS sheet curve
  var SLOPE = .72 / .32;                      // its starting speed, for velocity handoff
  function off() { return reduced.matches || body.classList.contains('admin-motion-reduced'); }
  function project(v) { return (v / 1000) * .995 / (1 - .995); }
  function rubber(over, size) { return (over * size * .55) / (size + .55 * Math.abs(over)); }
  var lastTick = 0;
  function tick() {
    var now = Date.now();
    if (off() || now - lastTick < 250 || !navigator.vibrate) return;
    lastTick = now;
    try { navigator.vibrate(8); } catch (e) {}
  }
  function scrollsSideways(node, stop) {
    for (; node && node !== stop; node = node.parentElement) {
      if (node.scrollWidth > node.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(node).overflowX)) return true;
    }
    return false;
  }
  function liveOffset(el, axis) {
    var m = (getComputedStyle(el).transform || '').match(/matrix(3d)?\(([^)]+)\)/);
    if (!m) return 0;
    var v = m[2].split(',').map(parseFloat);
    return m[1] ? (axis === 'x' ? v[12] : v[13]) : (axis === 'x' ? v[4] : v[5]);
  }
  function $(id) { return document.getElementById(id); }
  function call(name) { var fn = window[name]; return function () { if (typeof fn === 'function') fn(); }; }

  /* sheet(el, o)
     o.axis   'x' or 'y'; o.dir  +1 closes right/down, -1 closes left/up
     o.close  function that closes the panel the page's own way
     o.open   function: is the panel open and draggable right now?
     o.scrim  the dimmed backdrop to fade with the drag (never an ancestor) */
  function sheet(el, o) {
    if (!el || el.__nutrivixaSheet) return;
    el.__nutrivixaSheet = true;
    var g = null;

    function pos(t) { return o.axis === 'x' ? t.clientX : t.clientY; }
    function cross(t) { return o.axis === 'x' ? t.clientY : t.clientX; }
    function shift(px) { return o.axis === 'x' ? 'translate3d(' + px + 'px,0,0)' : 'translate3d(0,' + px + 'px,0)'; }
    function scrim() { var s = o.scrim && o.scrim(); return s && !s.contains(el) ? s : null; }
    function place(offset) {
      // A panel holding unsaved edits only gives a little, like iOS sheets
      // with changes in them: it can't be swiped away by accident.
      var shown = g.locked ? (offset >= 0 ? 1 : -1) * rubber(Math.abs(offset), g.size)
        : offset >= 0 ? offset : -rubber(-offset, g.size);
      el.style.transform = shift(shown * o.dir);
      var left = Math.max(0, 1 - Math.max(0, offset) / g.size);
      // With no backdrop of its own, a panel fades a little as it leaves.
      if (g.scrim) g.scrim.style.opacity = String(left); else el.style.opacity = String(.5 + left / 2);
    }
    // A CSS entrance animation (fill: both) outranks inline transforms, so it
    // is held off while the panel is being handled and let go once it closes.
    function holdAnimation() {
      if (el.style.animation === 'none' || getComputedStyle(el).animationName === 'none') return;
      el.style.animation = 'none';
      var watch = new MutationObserver(function () {
        if (o.open()) return;
        watch.disconnect();
        el.style.animation = '';
      });
      watch.observe(o.holder || el, { attributes: true, attributeFilter: ['class', 'style'] });
    }
    function settle(close, velocity, offset) {
      var travel = close ? g.size - offset : offset;
      var speed = close ? velocity : -velocity;
      var ms = speed > 50 ? SLOPE * travel / speed * 1000 : 340;
      ms = off() ? 0 : Math.round(Math.min(420, Math.max(180, ms)));
      var s = g.scrim;
      el.style.transition = ms ? 'transform ' + ms + 'ms ' + CURVE + ', opacity ' + ms + 'ms ' + CURVE : 'none';
      if (s) s.style.transition = ms ? 'opacity ' + ms + 'ms ' + CURVE : 'none';
      el.style.transform = close ? shift((g.size + 24) * o.dir) : shift(0);
      if (s) s.style.opacity = close ? '0' : '';
      else el.style.opacity = close ? '0' : '';
      if (close) tick();
      clearTimeout(el.__nutrivixaSettle);
      el.__nutrivixaSettle = setTimeout(function () {
        if (g && g.live) return;   // picked up again mid-flight
        // Close only once the panel is off screen, then hand it back to its
        // closed state without a visible jump.
        el.style.transition = 'none';
        if (s) s.style.transition = 'none';
        if (close) o.close();
        el.style.transform = '';
        el.style.opacity = '';
        if (s) s.style.opacity = '';
        void el.offsetWidth;
        el.style.transition = '';
        if (s) s.style.transition = '';
      }, ms);
    }

    el.addEventListener('touchstart', function (e) {
      g = null;
      if (e.touches.length !== 1 || !o.open()) return;
      if (e.target.closest('input, textarea, select, [contenteditable], video, canvas')) return;
      if (o.axis === 'x' && scrollsSideways(e.target, el)) return;
      var r = el.getBoundingClientRect(), t = e.touches[0];
      g = { x: pos(t), y: cross(t), live: false, size: o.axis === 'x' ? r.width : r.height,
            start: liveOffset(el, o.axis) * o.dir, offset: 0, trail: [], scrim: scrim(),
            locked: !!el.__nutrivixaDirty };
    }, { passive: true });

    el.addEventListener('touchmove', function (e) {
      if (!g) return;
      var t = e.touches[0], along = (pos(t) - g.x) * o.dir, side = cross(t) - g.y;
      if (!g.live) {
        if (Math.abs(along) < 10 && Math.abs(side) < 10) return;
        var scroller = o.axis === 'y' && (o.scroller ? o.scroller(e.target) : el);
        if (Math.abs(along) <= Math.abs(side) || along <= 0 || !e.cancelable || (scroller && scroller.scrollTop > 0)) { g = null; return; }
        g.live = true;
        g.x = pos(t);
        clearTimeout(el.__nutrivixaSettle);
        holdAnimation();
        el.style.transition = 'none';
        if (g.scrim) g.scrim.style.transition = 'none';
        along = 0;
      }
      e.preventDefault();
      g.offset = g.start + along;
      var now = e.timeStamp || performance.now();
      g.trail.push([now, g.offset]);
      while (g.trail.length > 2 && now - g.trail[0][0] > 100) g.trail.shift();
      place(g.offset);
    }, { passive: false });

    function end() {
      var drag = g;
      if (!drag || !drag.live) { g = null; return; }
      var a = drag.trail[0], b = drag.trail[drag.trail.length - 1], v = 0;
      if (a && b && b[0] > a[0]) v = (b[1] - a[1]) / (b[0] - a[0]) * 1000;
      var offset = Math.max(0, drag.offset);
      settle(!drag.locked && offset + project(v) > drag.size / 2, v, offset);
      g = null;
    }
    el.addEventListener('touchend', end, { passive: true });
    el.addEventListener('touchcancel', end, { passive: true });
  }

  // Typing into a form marks its panel as holding edits until it closes.
  function guardEdits(el, open, holder) {
    if (!el) return;
    var mark = function (e) { if (e.isTrusted) el.__nutrivixaDirty = true; };
    el.addEventListener('input', mark, true);
    el.addEventListener('change', mark, true);
    new MutationObserver(function () { if (!open()) el.__nutrivixaDirty = false; })
      .observe(holder || el, { attributes: true, attributeFilter: ['class'] });
  }

  function isOpen(el) { return function () { return !!el && el.classList.contains('open'); }; }
  function byId(id) { return function () { return $(id); }; }
  // Close the way a person would: the panel's own close button runs every
  // bit of cleanup its page attaches to it.
  function viaButton(root, fallback) {
    return function () {
      var b = root.querySelector('.modal-close, .sc-close, .auth-close, [aria-label^="Close" i]');
      if (b) b.click(); else fallback();
    };
  }

  if (!admin) {
    var cart = $('sideCart'), menu = $('appMenuDrawer'), more = $('appMoreDrawer');
    sheet(cart, { axis: 'x', dir: 1, open: isOpen(cart), close: call('closeSideCart'), scrim: byId('sideCartOverlay') });
    sheet(menu, { axis: 'x', dir: -1, open: isOpen(menu), close: call('closeAppMenu'), scrim: byId('appMenuOverlay') });
    sheet(more, { axis: 'y', dir: 1, open: isOpen(more), close: call('closeMoreDrawer'), scrim: byId('appMoreOverlay') });
    // Full-screen product photos: pull down to put them away, like Photos.
    // The viewer is built on first use, so it is wired up when it opens.
    var photos = function () {
      var lb = $('galleryLightbox');
      if (lb) sheet(lb, { axis: 'y', dir: 1, open: isOpen(lb), close: call('closeLightbox') });
    };
    photos();
    var openPhotos = window.openLightbox;
    if (typeof openPhotos === 'function') {
      window.openLightbox = function () { photos(); return openPhotos.apply(this, arguments); };
    }
    // The Vita chat card and the VitaPoints popup on phones.
    var chat = $('waChatPopup');
    sheet(chat, { axis: 'y', dir: 1, open: function () { return phone.matches && chat.classList.contains('open'); },
      close: call('toggleWAPopup'), scroller: function (t) { return t.closest('[class*="body"], [class*="msgs"], [class*="list"]') || chat; } });
    var vitaOv = $('vitaPopOverlay'), vitaPop = vitaOv && vitaOv.querySelector('.vita-pop');
    sheet(vitaPop, { axis: 'y', dir: 1, holder: vitaOv, open: function () { return phone.matches && vitaOv.classList.contains('open'); },
      close: call('closeVitaPopup') });
  } else {
    // Product and customer drawers slide in from the right.
    [['prodDrawer', 'prodDrawerOverlay', 'closeProductDrawer'], ['custDrawer', 'custDrawerOverlay', 'closeCustomerInsight']].forEach(function (d) {
      var el = $(d[0]);
      sheet(el, { axis: 'x', dir: 1, open: isOpen(el), close: call(d[2]), scrim: byId(d[1]) });
      guardEdits(el, isOpen(el));
    });
    // The More pages sheet above the bottom tabs.
    var am = $('adminMoreMenu');
    sheet(am, { axis: 'y', dir: 1, open: isOpen(am), close: call('closeAdminMoreMenu'), scrim: byId('adminMoreOverlay') });
    // On phones every dialog is a bottom sheet: pull it down to dismiss.
    var dialogs = function (root) {
      (root.querySelectorAll ? root.querySelectorAll('.modal-overlay > .modal') : []).forEach(function (m) {
        var ov = m.parentElement;
        if (m.__nutrivixaSheet) return;
        sheet(m, { axis: 'y', dir: 1, holder: ov,
          open: function () { return phone.matches && ov.classList.contains('open'); },
          close: viaButton(m, function () { ov.classList.remove('open'); }) });
        guardEdits(m, function () { return ov.classList.contains('open'); }, ov);
      });
    };
    dialogs(document);
    // Dialogs added later (some panels build their own) get the same.
    new MutationObserver(function (records) {
      records.forEach(function (r) { r.addedNodes.forEach(function (n) { if (n.nodeType === 1) dialogs(n.parentElement || n); }); });
    }).observe(body, { childList: true });
  }

  // iOS Safari only shows :active press states once a page listens for
  // touches. Every button already has one; this lets iPhones see them.
  document.addEventListener('touchstart', function () {}, { passive: true });
})();

