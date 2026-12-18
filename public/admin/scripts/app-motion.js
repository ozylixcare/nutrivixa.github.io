/* ══ APP MOTION — 3D depth and app-like feedback ═══════════════════════
   Shared by the storefront and the admin panel. Motion only: every effect
   here is a transform, opacity or shadow change. Nothing changes an
   element's size, spacing, order, colour or content, so the layout people
   know stays exactly where it is.

   What it adds
   - Cards lean towards the mouse in 3D with a soft light glare
     (desktop mouse only; phones never tilt).
   - Bottom tab icons and sidebar icons spring when they become active.
   - Cart and badge counters bump when their number changes.
   - Admin table rows cascade in when a table first fills with data.
   - Cart drawer items slide in one after another when it opens.
   Drawers and sheets that follow the finger live in scripts/app-gestures.js.

   Tilt is layered on with `composite: 'add'`, so any transform a card
   already has (its hover lift, its scale) keeps working underneath.
   Everything is off under prefers-reduced-motion and the admin
   "Reduce motion" preference, where the resting state shows at once. */
(function () {
  'use strict';
  if (window.__nutrivixaAppMotion) return;
  window.__nutrivixaAppMotion = true;

  var body = document.body;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var mouse = matchMedia('(hover: hover) and (pointer: fine)');
  var admin = !!document.getElementById('sidebar');
  var SPRING = 'cubic-bezier(.2,1.3,.35,1)';
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  function off() { return reduced.matches || body.classList.contains('admin-motion-reduced'); }
  // Haptics are kept for moments that matter (an item added, a drawer flicked
  // shut) and are skipped when someone asks for less motion.
  var lastTick = 0;
  function tick() {
    var now = Date.now();
    if (off() || now - lastTick < 250 || !navigator.vibrate) return;
    lastTick = now;
    try { navigator.vibrate(8); } catch (e) {}
  }

  // Additive animations let the tilt sit on top of existing transforms.
  var additive = (function () {
    try {
      var probe = document.createElement('i').animate([{ transform: 'none' }], { duration: 1, composite: 'add' });
      var ok = probe.effect && probe.effect.composite === 'add';
      probe.cancel();
      return !!ok;
    } catch (e) { return false; }
  })();

  body.classList.add('nv-app-motion');

  function play(el, frames, options) {
    if (off() || !el || !el.animate) return null;
    var a = el.animate(frames, options);
    if (a.finished) a.finished.catch(function () {});
    return a;
  }

  /* ── 1. 3D tilt with glare ──────────────────────────────────────── */
  var TILT = admin
    ? '#app .kpi:not(.skel),#app .mkt-kpi,#app .stat-tick'
    : '.product-card,.cat-card,.cat-card-sm,.value-card,.trust-tile,.ab-card,.cert-card,.access-card,.refer-card';
  var MAX = admin ? 5 : 7;          // degrees at the card's edge
  var DEPTH = admin ? 1100 : 900;   // perspective in px
  var current = null, rect = null, frame = 0, px = 0, py = 0;

  function rest() { return 'perspective(' + DEPTH + 'px) rotateX(0deg) rotateY(0deg)'; }

  function glare(el, make) {
    var g = el.querySelector(':scope > .nv-glare');
    if (!g && make && getComputedStyle(el).position !== 'static') {
      g = document.createElement('span');
      g.className = 'nv-glare';
      g.setAttribute('aria-hidden', 'true');
      el.appendChild(g);
    }
    return g;
  }

  function enter(el) {
    if (off() || !additive || !mouse.matches) return;
    if (el.__nutrivixaTiltBack) { el.__nutrivixaTiltBack.cancel(); el.__nutrivixaTiltBack = null; }
    current = el;
    rect = el.getBoundingClientRect();
    if (!el.__nutrivixaTilt) el.__nutrivixaTilt = el.animate([{ transform: rest() }], { duration: 1, fill: 'forwards', composite: 'add' });
    var g = glare(el, true);
    if (g) g.classList.add('on');
  }

  function update() {
    frame = 0;
    var el = current;
    if (!el || !el.__nutrivixaTilt || !rect || !rect.width) return;
    var x = Math.min(Math.max((px - rect.left) / rect.width, 0), 1);
    var y = Math.min(Math.max((py - rect.top) / rect.height, 0), 1);
    var rx = ((.5 - y) * MAX).toFixed(2), ry = ((x - .5) * MAX).toFixed(2);
    el.__nutrivixaTilt.effect.setKeyframes([{ transform: 'perspective(' + DEPTH + 'px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)' }]);
    var g = glare(el, false);
    if (g) { g.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); g.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); }
  }

  function leave(el) {
    if (current === el) current = null;
    var g = glare(el, false);
    if (g) g.classList.remove('on');
    var tilt = el.__nutrivixaTilt;
    if (!tilt) return;
    el.__nutrivixaTilt = null;
    var from = (tilt.effect.getKeyframes()[0] || {}).transform || rest();
    tilt.cancel();
    if (off()) return;
    el.__nutrivixaTiltBack = el.animate([{ transform: from }, { transform: rest() }], { duration: 520, easing: SPRING, composite: 'add' });
    el.__nutrivixaTiltBack.finished.catch(function () {}).then(function () { el.__nutrivixaTiltBack = null; });
  }

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    var el = e.target.closest && e.target.closest(TILT);
    if (el && el !== current) { if (current) leave(current); enter(el); }
  }, { passive: true });
  document.addEventListener('pointerout', function (e) {
    if (!current) return;
    var to = e.relatedTarget;
    if (!to || !current.contains(to)) leave(current);
  }, { passive: true });
  document.addEventListener('pointermove', function (e) {
    if (!current || e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY;
    if (!frame) frame = requestAnimationFrame(update);
  }, { passive: true });
  // A scrolled card has moved: measure again on the next pointer move.
  addEventListener('scroll', function () { if (current) rect = current.getBoundingClientRect(); }, { passive: true, capture: true });

  /* ── 1b. Touch: what you press gives a little, like an app ──────── */
  // Done with Web Animations on `scale` rather than CSS transitions, so the
  // transitions cards and tabs already have keep working untouched.
  var PRESS = admin
    ? '#app .kpi:not(.skel),#app .mkt-kpi,#app .stat-tick,#app .nav-item,#app .abn-btn'
    : '.product-card,.cat-card,.cat-card-sm,.value-card,.trust-tile,.ab-card,.cert-card,.access-card,.refer-card,.app-menu-item,.account-nav-item,.cpill,.sm-item,.app-nav-item';
  var pressed = null, pressAnim = null;
  function pressTarget(el) { return el.matches('.app-nav-item') ? (el.querySelector('.app-nav-icon') || el) : el; }
  function release() {
    if (!pressed) return;
    var el = pressed; pressed = null;
    var from = pressAnim ? getComputedStyle(el).scale : '1';
    if (pressAnim) { pressAnim.cancel(); pressAnim = null; }
    play(el, [{ scale: from === 'none' ? '1' : from }, { scale: '1' }], { duration: 380, easing: SPRING });
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' || off()) return;
    var hit = e.target.closest && e.target.closest(PRESS);
    if (!hit) return;
    release();
    pressed = pressTarget(hit);
    var small = /nav-item|abn-btn|app-nav-icon|menu-item|cpill|sm-item/.test(pressed.className) ? '.94' : '.975';
    pressAnim = play(pressed, [{ scale: '1' }, { scale: small }], { duration: 120, easing: 'ease-out', fill: 'forwards' });
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (t) { document.addEventListener(t, release, { passive: true }); });
  addEventListener('scroll', function () { if (pressed) release(); }, { passive: true, capture: true });

  /* ── 2. Spring the icon of a tab when it becomes active ─────────── */
  var TABS = admin ? '#app .nav-item, #app .abn-btn' : '.app-nav-item';
  var ICON = admin ? '.nav-ico, svg, .abn-ico' : '.app-nav-icon';
  function pop(tab) {
    var icon = tab.querySelector(ICON);
    play(icon, [
      { scale: '.72', translate: '0 3px' },
      { scale: '1.16', translate: '0 -2px', offset: .55 },
      { scale: '1', translate: '0 0' }
    ], { duration: 520, easing: SPRING });
  }
  new MutationObserver(function (records) {
    records.forEach(function (r) {
      var el = r.target;
      if (!el.matches || !el.matches(TABS)) return;
      var was = (r.oldValue || '').split(/\s+/).indexOf('active') !== -1;
      if (!was && el.classList.contains('active')) pop(el);
    });
  }).observe(admin ? (document.getElementById('app') || body) : body, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });

  /* ── 3. Bump counters when their number changes ─────────────────── */
  var BADGES = admin ? '.nav-badge,#pendingBadge,#returnsBadge,#returnsBadgeM,#lowStockBadge,.abn-badge' : '.cart-badge,#appCartBadge,#appMenuCartBadge,.wl-badge';
  var lastText = new WeakMap();
  function bump(el) {
    var text = el.textContent.trim();
    if (lastText.get(el) === text) return;
    var first = !lastText.has(el);
    var before = parseInt(lastText.get(el), 10) || 0;
    lastText.set(el, text);
    if (first || !text || text === '0' || el.offsetParent === null) return;
    // A cart that just grew gets one light tick on phones that support it.
    if (!admin && /cart/i.test(el.className + el.id) && (parseInt(text, 10) || 0) > before) tick();
    play(el, [
      { scale: '1', rotate: '0deg' },
      { scale: '1.35', rotate: '-8deg', offset: .3 },
      { scale: '.92', rotate: '5deg', offset: .6 },
      { scale: '1', rotate: '0deg' }
    ], { duration: 560, easing: 'ease-out' });
  }
  function seedBadges(root) {
    if (!root.querySelectorAll) return;
    if (root.matches && root.matches(BADGES)) lastText.set(root, root.textContent.trim());
    root.querySelectorAll(BADGES).forEach(function (b) { if (!lastText.has(b)) lastText.set(b, b.textContent.trim()); });
  }
  seedBadges(document);
  new MutationObserver(function (records) {
    records.forEach(function (r) {
      var node = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      var badge = node && node.closest && node.closest(BADGES);
      if (badge) bump(badge);
      else r.addedNodes.forEach(function (n) { if (n.nodeType === 1) seedBadges(n); });
    });
  }).observe(body, { childList: true, characterData: true, subtree: true });

  /* ── 4. Admin: rows cascade in when a table first fills ─────────── */
  if (admin) {
    var app = document.getElementById('app') || body;
    var filled = new WeakSet();
    function isPlaceholder(rows) {
      return rows.length <= 1 && (!rows[0] || !!rows[0].querySelector('td[colspan], .empty-state, .skel'));
    }
    function cascade(tbody) {
      if (off() || !tbody.closest('.page.active')) return;
      var rows = tbody.rows;
      if (isPlaceholder(rows)) { filled.delete(tbody); return; }
      if (filled.has(tbody)) return;   // live refreshes update in place, no replay
      filled.add(tbody);
      var view = innerHeight, n = 0;
      for (var i = 0; i < rows.length && n < 14; i++) {
        var r = rows[i].getBoundingClientRect();
        if (!r.height || r.top > view) break;
        if (r.bottom < 0) continue;
        play(rows[i], [
          { opacity: 0, transform: 'perspective(900px) translate3d(0,10px,0) rotateX(-14deg)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 440, delay: n * 28, easing: EASE, fill: 'backwards' });
        n++;
      }
    }
    var pending = new Set(), tick = 0;
    new MutationObserver(function (records) {
      records.forEach(function (r) {
        var t = r.target.closest && r.target.closest('tbody');
        if (t) pending.add(t);
      });
      if (!tick) tick = requestAnimationFrame(function () { tick = 0; pending.forEach(cascade); pending.clear(); });
    }).observe(app, { childList: true, subtree: true });
    // A page shown again later should cascade again (once per visit).
    var shown = null;
    new MutationObserver(function () {
      var page = app.querySelector('.page.active');
      if (!page || page === shown) return;
      shown = page;
      page.querySelectorAll('tbody').forEach(function (t) { filled.delete(t); cascade(t); });
    }).observe(app, { attributes: true, attributeFilter: ['class'], subtree: true });
  }

  /* ── 5. Store: cart drawer items slide in one after another ─────── */
  if (!admin) {
    var drawer = document.getElementById('sideCart');
    if (drawer) {
      new MutationObserver(function (records) {
        records.forEach(function (r) {
          var was = (r.oldValue || '').split(/\s+/).indexOf('open') !== -1;
          if (was || !drawer.classList.contains('open')) return;
          var items = drawer.querySelectorAll('.sc-item');
          for (var i = 0; i < items.length && i < 8; i++) {
            play(items[i], [
              { opacity: 0, transform: 'translate3d(28px,0,0)' },
              { opacity: 1, transform: 'none' }
            ], { duration: 480, delay: 90 + i * 45, easing: EASE, fill: 'backwards' });
          }
        });
      }).observe(drawer, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    }
  }

  /* ── Switching motion off cancels anything mid-flight ───────────── */
  function stopAll() {
    if (current) leave(current);
    document.querySelectorAll('.nv-glare').forEach(function (g) { g.classList.remove('on'); });
  }
  reduced.addEventListener('change', function () { if (off()) stopAll(); });
  new MutationObserver(function () { if (off()) stopAll(); }).observe(body, { attributes: true, attributeFilter: ['class'] });
})();

