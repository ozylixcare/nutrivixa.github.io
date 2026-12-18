/* ══════════════════════════════════════════════════════════════════════
   NUTRIVIXA — SHARED TAX INVOICE TEMPLATE

   Loaded by BOTH the storefront (index.html) and the admin panel
   (admin.html). It used to live inside index.html, which meant the admin
   panel could not reach it and carried a second, hand-written invoice of
   its own — a different layout, different fonts, a different GST split and
   a different header. Two invoices for the same order, depending on who
   printed it.

   One file, one invoice. Edit the layout here and both change together.
   ══════════════════════════════════════════════════════════════════════ */

// ══════════════════════════════════════════════════════════════
// NUTRIVIXA — A4 TAX INVOICE (GST Rule 46 compliant layout)
//
// Single source of truth for every invoice the site produces.
// Renders to exactly one A4 page (210x297mm) with @page margins,
// uses hard-coded brand hex values (a standalone document has no
// access to the site's CSS custom properties — the previous
// template referenced var(--t-low) and rendered those lines with
// no colour at all), and carries the statutory blocks: supplier
// GSTIN, place of supply, HSN, tax split, reverse-charge
// declaration, e-invoice IRN/Ack fields and signature panel.
// ══════════════════════════════════════════════════════════════

// ⚠️ UPDATE THESE BEFORE GOING LIVE — statutory identifiers.
const NUTRIVIXA_LEGAL = {
  /* Seller name printed on the invoice: Nutrivixa only, as the owner asked. */
  legalName:  'Nutrivixa',
  tradeName:  'Nutrivixa',
  /* Absolute, not relative. The storefront hands this document to the
     customer as a Blob URL, and a blob has an opaque origin — "assets/…"
     resolves against nothing and the logo silently fails to load. An
     absolute https URL works from the blob, from the admin panel, and
     from a saved copy of the file. There is a text wordmark behind it
     via onerror for the offline case. */
  logoUrl:    new URL('assets/nutrivixa.svg', document.baseURI).href,
  addr1:      '',
  addr2:      '',
  gstin:      '',      // ⚠️ replace with real GSTIN
  fssai:      '',
  stateName:  '',
  stateCode:  '',
  phone:      '',
  email:      '',
  site:       'nutrivixa',
  hsnDefault: '2106',                  // food/nutraceutical preparations
  gstRate:    5                        // % — inclusive pricing
};

const IN_STATE_CODES = {
  'jammu and kashmir':'01','himachal pradesh':'02','punjab':'03','chandigarh':'04',
  'uttarakhand':'05','haryana':'06','delhi':'07','rajasthan':'08','uttar pradesh':'09',
  'bihar':'10','sikkim':'11','arunachal pradesh':'12','nagaland':'13','manipur':'14',
  'mizoram':'15','tripura':'16','meghalaya':'17','assam':'18','west bengal':'19',
  'jharkhand':'20','odisha':'21','chhattisgarh':'22','madhya pradesh':'23','gujarat':'24',
  'maharashtra':'27','karnataka':'29','goa':'30','kerala':'32','tamil nadu':'33',
  'puducherry':'34','telangana':'36','andhra pradesh':'37','ladakh':'38'
};

function _amtWords(n) {
  n = Math.round(n || 0);
  const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten',
    'Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  function two(x){ return x<20 ? a[x] : b[Math.floor(x/10)] + (x%10 ? ' ' + a[x%10] : ''); }
  function three(x){ return (x>=100 ? a[Math.floor(x/100)] + ' Hundred' + (x%100?' ':'') : '') + (x%100?two(x%100):''); }
  if (n === 0) return 'Zero Rupees Only';
  let out = '', cr = Math.floor(n/10000000); n %= 10000000;
  let lk = Math.floor(n/100000); n %= 100000;
  let th = Math.floor(n/1000); n %= 1000;
  if (cr) out += three(cr) + ' Crore ';
  if (lk) out += three(lk) + ' Lakh ';
  if (th) out += three(th) + ' Thousand ';
  if (n)  out += three(n);
  return out.trim().replace(/\s+/g,' ') + ' Rupees Only';
}

function _esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Normalises the many shapes an order arrives in (localStorage,
// backend /api/orders/my, or the live checkout payload) into one
// object the template can rely on.
// Orders reach this function in several different shapes:
//  • live checkout ....... items is a real array
//  • localStorage ........ items is a real array
//  • backend /api/orders/my  items is a JSON *string* (it is saved with
//    JSON.stringify), which is why .map() blew up with
//    "(o.items || ...).map is not a function"
//  • some rows ........... items is an object map, or a plain text list
// Coerce all of them to an array before anything touches .map().
function _coerceInvoiceItems(o) {
  var raw = o.items;
  if (raw == null || raw === '') raw = o.srItems;
  if (raw == null || raw === '') raw = o.line_items;
  if (raw == null || raw === '') raw = o.order_items;
  if (raw == null || raw === '') raw = o.products;
  if (raw == null) raw = [];

  // JSON string -> parse
  if (typeof raw === 'string') {
    var t = raw.trim();
    if (t.charAt(0) === '[' || t.charAt(0) === '{') {
      try { raw = JSON.parse(t); } catch(e) { raw = t; }
    }
  }
  // object map {0:{..},1:{..}} or a single item object
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    raw = (raw.name || raw.product_name) ? [raw] : Object.keys(raw).map(function(k){ return raw[k]; });
  }
  // plain text list: "Name (30 tabs) × 1, Other × 2"
  if (typeof raw === 'string') {
    raw = raw.split(/\s*,\s*(?![^()]*\))/).filter(Boolean).map(function(part){
      var m = part.match(/^(.*?)\s*[×xX]\s*(\d+)\s*$/);
      return m ? { name: m[1].trim(), qty: Number(m[2]) } : { name: part.trim(), qty: 1 };
    });
  }
  if (!Array.isArray(raw)) raw = [];
  return raw;
}

function normaliseOrderForInvoice(o) {
  o = o || {};
  var items = _coerceInvoiceItems(o).map(function(i){
    if (typeof i === 'string') i = { name: i, qty: 1 };
    var qty  = Number(i.qty || i.units || i.quantity || 1) || 1;
    var rate = Number(i.price || i.selling_price || i.rate || i.unit_price || 0) || 0;
    var mrp  = Number(i.mrp || i.list_price || i.original_price || i.mrp_price || rate) || rate;
    var itemDiscount = Math.max(0, (mrp - rate) * qty);
    return {
      name: i.name || i.product_name || i.title || 'Item',
      hsn:  i.hsn || NUTRIVIXA_LEGAL.hsnDefault,
      qty: qty, rate: rate, mrp: mrp,
      itemDiscount: itemDiscount,
      itemDiscountName: i.offer_name || i.discount_name || i.discountName || i.offer_name || i.offerName || i.applied_offer || (itemDiscount ? 'Product price saving' : ''),
      gross: qty * rate
    };
  });

  var stateRaw = (o.state || o.customer_state || (o.formData && o.formData.state) || '').toString();
  // Keep one explicit authoritative total name for every invoice path.
  // Older deployed copies referenced invoiceTotal without declaring it.
  var invoiceTotal = Number(o.total || o.amount || o.order_total || 0) || 0;
  var total = invoiceTotal;

  // If the stored lines carry no prices (older rows saved only names),
  // fall back to the order total so the tax block is still correct
  // rather than printing a ₹0 invoice.
  var gross = items.reduce(function(t,i){ return t + i.gross; }, 0);
  if (!gross && total && items.length) {
    var per = total / items.reduce(function(t,i){ return t + i.qty; }, 0);
    items = items.map(function(i){
      return { name:i.name, hsn:i.hsn, qty:i.qty, rate:per, mrp:per, itemDiscount:0, itemDiscountName:'', gross:per*i.qty, estimated:true };
    });
  }

  var mrpTotal = items.reduce(function(t,i){ return t + (i.mrp || i.rate) * i.qty; }, 0) || total;

  return {
    orderId:  o.orderId || o.id || o.order_id || '',
    date:     o.date || (o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN',
                {day:'2-digit',month:'short',year:'numeric'}) : new Date().toLocaleDateString('en-IN')),
    customer: o.customer || o.customer_name ||
              [o.firstName,o.lastName].filter(Boolean).join(' ') || o.name || '',
    email:    o.email || o.customer_email || '',
    phone:    o.phone || o.customer_phone || '',
    address:  o.address || o.customer_address || o.shipping_address || '',
    state:    stateRaw,
    gstinBuyer: o.buyer_gstin || o.gstin || '',
    items: items,
    mrpTotal: mrpTotal,
    ship: Number(o.ship || o.shipping || o.shipping_charge || 0) || 0,
    tierDiscount: Number(o.tier_discount || o.tierDiscount || o.pack_discount || o.quantity_discount || 0) || 0,
    mixMatchDiscount: Number(o.mix_match_discount || o.mixMatchDiscount || o.mix_discount || 0) || 0,
    couponDiscount: Number(o.coupon_discount || o.couponDiscount || o.promo_discount || 0) || 0,
    couponCode: o.coupon_code || o.couponCode || o.promo_code || '',
    vitaPointsDiscount: Number(o.vita_points_discount || o.vitaPointsDiscount || o.points_discount || 0) || 0,
    vitaPoints: Number(o.vita_points || o.vitaPoints || o.vita_points_used || o.vita_points_redeemed || o.points_redeemed || 0) || 0,
    discount: Number(o.discount || o.totalDisc || 0) || 0,
    total:    invoiceTotal,
    method:   o.method || o.payment_method || 'Online',
    paymentStatus: o.payment_status || o.paymentStatus || '',
    irn:      o.irn || '', ackNo: o.ack_no || '', ackDate: o.ack_date || ''
  };
}

// ── INVOICE PRICE BREAKDOWN (shared) ─────────────────────────────────────
// This block is copied word for word between the store's
// scripts/invoice-renderer.js (customer + admin print) and the backend's
// invoice-pdf.js (PDF download), so both documents list the same lines,
// the same savings and the same total. Change one, change the other.
//
// Input: a normalised order ({ items:[{name,qty,rate,mrp,gross,itemDiscount,
// itemDiscountName}], tierDiscount, mixMatchDiscount, couponDiscount,
// couponCode, vitaPointsDiscount, vitaPoints, discount, ship, total,
// method, paymentStatus }).
function invoicePaymentMethodLabel(m) {
  switch (String(m || '').toLowerCase()) {
    case 'cod': case 'cash': return 'Cash on Delivery (COD)';
    case 'cashfree': return 'Online payment (Cashfree)';
    case 'gokwik': return 'Online payment (GoKwik)';
    case 'upi': return 'UPI';
    case 'card': return 'Debit / Credit card';
    case 'netbanking': return 'Net banking';
    case 'emi': return 'EMI';
    case 'wallet': return 'Wallet';
    case 'prepaid': case 'online': return 'Online payment';
    case 'demo': return 'Demo (test)';
    default: return String(m || 'Online payment');
  }
}

function invoicePaymentStatus(method, status) {
  var s = String(status || '').toLowerCase();
  var cod = /cod|cash/.test(String(method || '').toLowerCase());
  if (/refund/.test(s)) return { label: 'Refunded', paid: false, totalLabel: 'Order total' };
  if (/fail|cancel/.test(s)) return { label: 'Payment ' + (/cancel/.test(s) ? 'cancelled' : 'failed'), paid: false, totalLabel: 'Order total' };
  if (cod) {
    if (/collected|delivered|^paid/.test(s)) return { label: 'Paid (cash on delivery)', paid: true, totalLabel: 'Total paid' };
    return { label: 'To be paid on delivery', paid: false, totalLabel: 'Amount to pay on delivery' };
  }
  if (!s || /paid|success|captured|complete/.test(s)) return { label: 'Paid', paid: true, totalLabel: 'Total paid' };
  return { label: s.charAt(0).toUpperCase() + s.slice(1), paid: false, totalLabel: 'Order total' };
}

function invoiceBreakdown(o) {
  var r2 = function (n) { return Math.round((Number(n) || 0) * 100) / 100; };
  var items = o.items || [];
  var mrpTotal = 0, priceTotal = 0;
  var offers = [];
  items.forEach(function (i) {
    var mrp = Number(i.mrp) > Number(i.rate) ? Number(i.mrp) : Number(i.rate);
    mrpTotal += mrp * i.qty;
    priceTotal += i.gross;
    var save = r2(Math.max(0, (mrp - i.rate) * i.qty));
    if (save > 0) offers.push({ label: (i.itemDiscountName || 'Offer price') + ' (' + i.name + ')', amount: save, kind: 'offer' });
  });
  // The same offer on the same product (two lines of one pack) is one line.
  offers = offers.reduce(function (acc, d) {
    var hit = acc.filter(function (x) { return x.label === d.label; })[0];
    if (hit) hit.amount = r2(hit.amount + d.amount); else acc.push(d);
    return acc;
  }, []);
  mrpTotal = r2(mrpTotal); priceTotal = r2(priceTotal);
  var offerSaving = r2(offers.reduce(function (t, d) { return t + d.amount; }, 0));

  var extras = [];
  // Pack / tier saving: only when the lines do not already carry their MRP,
  // or the same saving would be listed twice.
  if (o.tierDiscount > 0 && !offerSaving) extras.push({ label: 'Pack offer', amount: r2(o.tierDiscount), kind: 'offer' });
  if (o.mixMatchDiscount > 0) extras.push({ label: 'Mix & Match (lowest-priced item free)', amount: r2(o.mixMatchDiscount), kind: 'mix' });
  if (o.couponDiscount > 0) extras.push({ label: 'Coupon' + (o.couponCode ? ' ' + o.couponCode : ''), amount: r2(o.couponDiscount), kind: 'coupon' });
  if (o.vitaPointsDiscount > 0) extras.push({ label: 'VitaPoints' + (o.vitaPoints ? ' (' + o.vitaPoints + ' points)' : ''), amount: r2(o.vitaPointsDiscount), kind: 'points' });
  // Older rows only kept one aggregate discount figure.
  var named = extras.reduce(function (t, d) { return t + (d.kind === 'offer' && offerSaving ? 0 : d.amount); }, 0);
  var unnamed = r2((Number(o.discount) || 0) - named - (o.tierDiscount > 0 && offerSaving ? o.tierDiscount : 0));
  if (unnamed > 0.009) extras.push({ label: o.couponCode ? 'Coupon ' + o.couponCode : 'Discount', amount: unnamed, kind: 'coupon' });

  var ship = r2(o.ship);
  var computed = r2(priceTotal - extras.reduce(function (t, d) { return t + d.amount; }, 0) + ship);
  var total = o.total > 0 ? r2(o.total) : computed;
  // The amount actually charged is the authority. If older data does not
  // add up to it, say so on its own line rather than print a sum that
  // does not foot.
  var adjustment = r2(total - computed);
  // What the customer saved against the printed MRP, all offers included.
  var savedTotal = Math.max(0, r2(mrpTotal + ship - total));
  var pay = invoicePaymentStatus(o.method, o.paymentStatus);
  return {
    mrpTotal: mrpTotal,
    offers: offers,
    offerSaving: offerSaving,
    priceTotal: priceTotal,
    extras: extras,
    ship: ship,
    adjustment: Math.abs(adjustment) >= 0.01 ? adjustment : 0,
    total: total,
    savedTotal: savedTotal,
    savedPct: mrpTotal > 0 ? Math.round(savedTotal / mrpTotal * 100) : 0,
    methodLabel: invoicePaymentMethodLabel(o.method),
    statusLabel: pay.label,
    totalLabel: pay.totalLabel,
    paid: pay.paid
  };
}
// ── END INVOICE PRICE BREAKDOWN (shared) ─────────────────────────────────

/* ══════════════════════════════════════════════════════════════
   buildInvoiceHTML(order) — the A4 tax invoice as a standalone
   HTML document (customer Print, checkout, admin panel).

   Section order, mirrored exactly by the backend PDF:
     1. Seller (legal name, address, GSTIN, FSSAI) | invoice meta
     2. Bill to | Ship to / place of supply
     3. Items: MRP, offer price, saving, amount
     4. Price breakdown (MRP → offers → coupon/points → shipping → total)
        | Payment + GST summary + amount in words
     5. Policy, signature, footer (GSTIN, FSSAI again)
   ══════════════════════════════════════════════════════════════ */
function buildInvoiceHTML(order) {
  const L = NUTRIVIXA_LEGAL;
  const o = normaliseOrderForInvoice(order);
  const invNo = 'INV-' + String(o.orderId).replace(/^(NV-|DEMO-)/,'');

  const buyerState = (o.state || '').toLowerCase().trim();
  const buyerCode  = IN_STATE_CODES[buyerState] || '';
  const intra      = buyerState ? (buyerCode === L.stateCode) : true;

  if (!o.items.length) o.items = [{ name:'Order '+o.orderId, hsn:NUTRIVIXA_LEGAL.hsnDefault, qty:1, rate:o.total, mrp:o.total, gross:o.total }];
  const money = function(n){ return '₹' + Number(n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}); };
  const B = invoiceBreakdown(o);
  const rate = L.gstRate;

  /* GST is charged on what the customer actually pays (CGST Act s.15(3)(a):
     a discount recorded on the invoice is excluded from the taxable value;
     s.15(2)(c): shipping is part of the consideration). The amount actually
     charged is the authority, so tax is worked back from it. */
  const consideration = B.total;
  const taxable  = consideration / (1 + rate/100);
  const taxTotal = consideration - taxable;
  /* Split the tax rather than halving it twice, so CGST + SGST always foots. */
  const cgstHalf = Math.round((taxTotal / 2) * 100) / 100;
  const cgst = intra ? cgstHalf : 0;
  const sgst = intra ? Math.round((taxTotal - cgstHalf) * 100) / 100 : 0;
  const igst = intra ? 0 : taxTotal;

  const rows = o.items.map(function(i, n){
    const mrp = Math.max(Number(i.mrp) || 0, i.rate);
    const save = Math.max(0, (mrp - i.rate) * i.qty);
    return '<tr>' +
      '<td class="c">' + (n+1) + '</td>' +
      '<td>' + _esc(i.name) + (save > 0 ? '<div class="item-offer">' + _esc(i.itemDiscountName || 'Offer price') + '</div>' : '') + '</td>' +
      '<td class="c">' + _esc(i.hsn) + '</td>' +
      '<td class="c">' + i.qty + '</td>' +
      '<td class="r">' + (save > 0 ? '<s>' + money(mrp) + '</s>' : money(mrp)) + '</td>' +
      '<td class="r">' + money(i.rate) + '</td>' +
      '<td class="r save">' + (save > 0 ? '− ' + money(save) : '—') + '</td>' +
      '<td class="r b">' + money(i.gross) + '</td>' +
    '</tr>';
  }).join('');

  const line = function(label, value, cls){ return '<div class="row' + (cls ? ' ' + cls : '') + '"><span>' + label + '</span><span>' + value + '</span></div>'; };
  const breakdown =
    line('Total MRP (real price)', money(B.mrpTotal), 'strong') +
    B.offers.map(function(d){ return line(_esc(d.label), '− ' + money(d.amount), 'save'); }).join('') +
    (B.offers.length ? line('Price after product offers', money(B.priceTotal), 'sub') : '') +
    B.extras.map(function(d){ return line(_esc(d.label), '− ' + money(d.amount), 'save'); }).join('') +
    line('Shipping', B.ship ? money(B.ship) : 'FREE') +
    (B.adjustment ? line('Rounding / adjustment', (B.adjustment > 0 ? '+ ' : '− ') + money(Math.abs(B.adjustment))) : '') +
    line(_esc(B.totalLabel).toUpperCase(), money(B.total), 'grand');

  const eInv = o.irn
    ? '<div class="einv"><b>IRN:</b> ' + _esc(o.irn) +
      ' &nbsp;|&nbsp; <b>Ack No:</b> ' + _esc(o.ackNo) +
      ' &nbsp;|&nbsp; <b>Ack Date:</b> ' + _esc(o.ackDate) + '</div>'
    : '';

  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
  '<title>Tax Invoice ' + _esc(invNo) + ' — Nutrivixa</title><style>' +
  '@page{size:A4;margin:10mm}' +
  '*{box-sizing:border-box;margin:0;padding:0}' +
  'body{font-family:"Helvetica Neue",Arial,sans-serif;color:#30262B;font-size:9pt;line-height:1.4;' +
    'background:#fff;width:190mm;min-height:277mm;margin:0 auto;padding:0;display:flex;flex-direction:column}' +
  '.doc{flex:1;display:flex;flex-direction:column}' +
  '.hdr{display:flex;justify-content:space-between;align-items:flex-start;' +
    'border-bottom:2pt solid #8E2333;padding-bottom:7pt;margin-bottom:8pt}' +
  '.logo{font-size:20pt;font-weight:800;letter-spacing:.06em;color:#30262B}' +
  '.logo em{font-style:normal;color:#8E2333}' +
  '.logoimg{height:12mm;width:auto;max-width:58mm;display:block}' +
  '.logotx{display:none}' +
  '.co{font-size:7.6pt;color:#74636B;margin-top:5pt;line-height:1.5}' +
  '.co b{color:#30262B}' +
  '.ids{display:inline-block;margin-top:4pt;padding:3pt 6pt;border:.6pt solid #E5DADD;border-radius:3pt;background:#FBF5F3;font-size:7.6pt;color:#30262B}' +
  '.ti{text-align:right}' +
  '.ti h1{font-size:13pt;letter-spacing:.10em;color:#8E2333;font-weight:800}' +
  '.ti .meta{font-size:7.8pt;color:#74636B;margin-top:4pt;line-height:1.6}' +
  '.ti .meta b{color:#30262B}' +
  '.einv{background:#FBF5F3;border:.6pt solid #E5DADD;border-radius:3pt;padding:4pt 6pt;' +
    'font-size:7pt;color:#30262B;margin-bottom:7pt}' +
  '.parties{display:flex;gap:7pt;margin-bottom:8pt}' +
  '.box{border:.6pt solid #E5DADD;border-radius:4pt;padding:6pt 7pt;background:#fff}' +
  '.pty{flex:1}' +
  'h3{font-size:6.6pt;letter-spacing:.16em;color:#74636B;margin-bottom:3pt;font-weight:700;text-transform:uppercase}' +
  '.pty .nm{font-weight:700;font-size:9pt}' +
  '.pty p{font-size:7.6pt;color:#74636B;margin-top:2pt}' +
  'table{width:100%;border-collapse:collapse;margin-bottom:8pt}' +
  'thead th{background:#8E2333;color:#fff;font-size:6.8pt;letter-spacing:.06em;' +
    'padding:5pt 4pt;text-align:left;font-weight:700;text-transform:uppercase}' +
  'tbody td{padding:4.5pt 4pt;border-bottom:.5pt solid #E5DADD;font-size:8pt;vertical-align:top}' +
  'td s{color:#74636B}' +
  '.c{text-align:center}.r{text-align:right}.b{font-weight:700}' +
  '.save{color:#2F6B3A}' +
  '.item-offer{font-size:6.6pt;color:#2F6B3A;margin-top:1.5pt;font-weight:700}' +
  '.money{display:flex;gap:8pt;margin-bottom:8pt;align-items:flex-start}' +
  '.side{flex:1;display:flex;flex-direction:column;gap:7pt}' +
  '.kv{display:flex;justify-content:space-between;font-size:7.8pt;padding:1.6pt 0}' +
  '.kv span:first-child{color:#74636B}' +
  '.kv b{color:#30262B}' +
  '.words{font-size:7.6pt}' +
  '.note{margin-top:4pt;font-size:6.6pt;color:#74636B}' +
  '.tot{width:86mm;border:.6pt solid #E5DADD;border-radius:4pt;overflow:hidden;background:#fff}' +
  '.tot h3{padding:6pt 8pt 2pt;margin:0}' +
  '.tot .row{display:flex;justify-content:space-between;gap:8pt;padding:3.4pt 8pt;font-size:8pt;border-bottom:.5pt solid #F1E6E2}' +
  '.tot .row span:last-child{white-space:nowrap}' +
  '.tot .strong{font-weight:700}' +
  '.tot .sub{background:#FBF5F3;font-weight:700}' +
  '.tot .grand{background:#8E2333;color:#fff;font-weight:800;font-size:10pt;padding:6pt 8pt;border:0}' +
  '.saved{background:#EEF6EA;color:#2F6B3A;font-weight:800;font-size:8.4pt;text-align:center;padding:5pt 8pt}' +
  '.legal{display:flex;gap:7pt;margin-top:auto;padding-top:7pt}' +
  '.pol{flex:1;font-size:6.6pt;color:#74636B;line-height:1.55}' +
  '.pol h4{font-size:6.6pt;color:#8E2333;letter-spacing:.10em;margin-bottom:2.5pt;font-weight:800;text-transform:uppercase}' +
  '.pol li{margin-left:8pt;margin-bottom:1pt}' +
  '.sign{width:36mm;align-self:flex-start;text-align:center;border:.6pt solid #E5DADD;' +
    'border-radius:4pt;padding:4pt;background:#fff}' +
  '.sign .sp{height:8mm}' +
  '.sign .nm{font-size:6.8pt;font-weight:700}' +
  '.sign .lb{font-size:5.8pt;color:#74636B;margin-top:1pt}' +
  '.foot{border-top:.8pt solid #E5DADD;margin-top:7pt;padding-top:5pt;text-align:center;' +
    'font-size:6.6pt;color:#74636B;line-height:1.6}' +
  '.noprint{text-align:center;padding:14px}' +
  '.noprint button{background:#8E2333;color:#fff;border:0;padding:11px 26px;border-radius:100px;' +
    'font-size:13px;font-weight:700;cursor:pointer;margin:0 5px}' +
  '@media print{.noprint{display:none}}' +
  '</style></head><body>' +

  '<div class="noprint"><button onclick="window.print()">Print / Save as PDF</button></div>' +

  '<div class="doc">' +
    '<div class="hdr">' +
      '<div>' +
        '<div class="logo">' +
          '<img class="logoimg" src="' + _esc(L.logoUrl) + '" alt="' + _esc(L.tradeName) + '" ' +
            'onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'block\'">' +
          '<span class="logotx">NUTRI<em>VIXA</em></span>' +
        '</div>' +
        '<div class="co"><b>' + _esc(L.legalName) + '</b><br>' + _esc(L.addr1) + '<br>' + _esc(L.addr2) +
          '<br>' + _esc(L.phone) + ' &nbsp;|&nbsp; ' + _esc(L.email) + '</div>' +
        '<div class="ids">GSTIN: <b>' + _esc(L.gstin) + '</b> &nbsp;|&nbsp; FSSAI Lic. No: <b>' + _esc(L.fssai) + '</b> &nbsp;|&nbsp; State: ' + _esc(L.stateName) + ' (' + _esc(L.stateCode) + ')</div>' +
      '</div>' +
      '<div class="ti"><h1>TAX INVOICE</h1><div class="meta">' +
        'Invoice No: <b>' + _esc(invNo) + '</b><br>' +
        'Invoice Date: <b>' + _esc(o.date) + '</b><br>' +
        'Order Ref: <b>' + _esc(o.orderId) + '</b><br>' +
        'Reverse Charge: <b>No</b>' +
      '</div></div>' +
    '</div>' +

    eInv +

    '<div class="parties">' +
      '<div class="box pty"><h3>Bill to</h3><div class="nm">' + _esc(o.customer) + '</div>' +
        '<p>' + _esc(o.address) + '</p>' +
        '<p>' + _esc(o.phone) + (o.email ? ' &nbsp;|&nbsp; ' + _esc(o.email) : '') + '</p>' +
        (o.gstinBuyer ? '<p>GSTIN: <b>' + _esc(o.gstinBuyer) + '</b></p>' : '') +
      '</div>' +
      '<div class="box pty"><h3>Ship to / place of supply</h3><div class="nm">' + _esc(o.customer) + '</div>' +
        '<p>' + _esc(o.address) + '</p>' +
        '<p>Place of Supply: <b>' + _esc(o.state || L.stateName) + (buyerCode ? ' (' + buyerCode + ')' : '') + '</b></p>' +
        '<p>Supply Type: <b>' + (intra ? 'Intra-State' : 'Inter-State') + '</b></p>' +
      '</div>' +
    '</div>' +

    '<table><thead><tr>' +
      '<th class="c">#</th><th>Item</th><th class="c">HSN</th><th class="c">Qty</th>' +
      '<th class="r">MRP</th><th class="r">Offer price</th><th class="r">You save</th><th class="r">Amount</th>' +
    '</tr></thead><tbody>' + rows + '</tbody></table>' +

    '<div class="money">' +
      '<div class="side">' +
        '<div class="box"><h3>Payment</h3>' +
          '<div class="kv"><span>Payment method</span><b>' + _esc(B.methodLabel) + '</b></div>' +
          '<div class="kv"><span>Payment status</span><b>' + _esc(B.statusLabel) + '</b></div>' +
          '<div class="kv"><span>' + _esc(B.totalLabel) + '</span><b>' + money(B.total) + '</b></div>' +
        '</div>' +
        '<div class="box"><h3>GST summary (included in the price)</h3>' +
          '<div class="kv"><span>Taxable value (HSN ' + _esc(L.hsnDefault) + ')</span><b>' + money(taxable) + '</b></div>' +
          (intra
            ? '<div class="kv"><span>CGST @ ' + (rate/2) + '%</span><b>' + money(cgst) + '</b></div>' +
              '<div class="kv"><span>SGST @ ' + (rate/2) + '%</span><b>' + money(sgst) + '</b></div>'
            : '<div class="kv"><span>IGST @ ' + rate + '%</span><b>' + money(igst) + '</b></div>') +
          '<div class="kv"><span>Total GST</span><b>' + money(taxTotal) + '</b></div>' +
          '<div class="note">All prices include GST. GST is worked out on the amount actually charged, after discounts (Rule 46, CGST Rules 2017).</div>' +
        '</div>' +
        '<div class="box words"><h3>Amount in words</h3>' + _esc(_amtWords(B.total)) + '</div>' +
      '</div>' +
      '<div class="tot"><h3>Price breakdown</h3>' + breakdown +
        (B.savedTotal > 0 ? '<div class="saved">You saved ' + money(B.savedTotal) + (B.savedPct ? ' (' + B.savedPct + '%)' : '') + ' on this order</div>' : '') +
      '</div>' +
    '</div>' +

    '<div class="legal">' +
      '<div class="pol">' +
        '<h4>Return &amp; Refund Policy</h4>' +
        '<ul>' +
        '<li>Returns accepted within <b>7 days</b> of delivery for sealed, unused products in original packaging.</li>' +
        '<li>Damaged, defective or wrong items: report within <b>48 hours</b> with an unboxing photo/video.</li>' +
        '<li>For hygiene and safety, opened or partially consumed supplements cannot be returned.</li>' +
        '<li>Refunds are issued to the original payment method within <b>5–7 business days</b> of pickup and quality check.</li>' +
        '<li>Shipping charges are non-refundable unless the return is due to our error.</li>' +
        '</ul>' +
        '<h4 style="margin-top:4pt">Terms &amp; Conditions</h4>' +
        '<ul>' +
        '<li>This is a computer-generated invoice and is valid without a physical signature.</li>' +
        '<li>Subject to <b>India</b> jurisdiction only.</li>' +
        '<li>These are food supplements, not medicine — not intended to diagnose, treat, cure or prevent any disease.</li>' +
        '<li>Store in a cool, dry place away from direct sunlight. Keep out of reach of children.</li>' +
        '</ul>' +
      '</div>' +
      '<div class="sign">' +
        '<div class="lb">For <b>' + _esc(L.legalName) + '</b></div>' +
        '<div class="sp"></div>' +
        '<div class="nm">Authorised Signatory</div>' +
        '<div class="lb">Digitally generated</div>' +
      '</div>' +
    '</div>' +

    '<div class="foot">' +
      _esc(L.legalName) + ' &nbsp;·&nbsp; ' + _esc(L.addr2) + ' &nbsp;·&nbsp; ' + _esc(L.phone) +
      ' &nbsp;·&nbsp; ' + _esc(L.email) + ' &nbsp;·&nbsp; ' + _esc(L.site) + '<br>' +
      'GSTIN ' + _esc(L.gstin) + ' &nbsp;|&nbsp; FSSAI Lic. ' + _esc(L.fssai) +
      ' &nbsp;|&nbsp; Thank you for shopping with Nutrivixa, ' + _esc(o.customer || 'Customer') + '!<br>' +
      'Questions about your order? Contact Nutrivixa support.' +
    '</div>' +
  '</div></body></html>';
}

