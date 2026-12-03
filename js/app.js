/* ==========================================================
   Foodie — app logic (vanilla JS, hash router, localStorage)
   ========================================================== */
(function () {
  'use strict';

  const { RESTAURANTS, CATEGORIES, COUPONS, LOCAL_FALLBACK } = window.FOODIE_DATA;

  /* ---------------- Image fallback chain ----------------
     1) the dish/restaurant photo  2) backup photos for its food group
     3) local images/food-fallback.jpg  4) built-in SVG (if the local file is missing) */
  const INLINE_FALLBACK = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4fbe3"/><stop offset="1" stop-color="#dff5a8"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="200" cy="150" r="88" fill="#fff"/><circle cx="200" cy="150" r="64" fill="none" stroke="#e4eada" stroke-width="6"/><rect x="82" y="92" width="8" height="116" rx="4" fill="#9aa093"/><rect x="310" y="92" width="8" height="116" rx="4" fill="#9aa093"/></svg>');
  window.zImgFail = function (img) {
    const list = (img.getAttribute('data-fb') || '').split('|').filter(Boolean);
    if (list.length) { img.setAttribute('data-fb', list.slice(1).join('|')); img.src = list[0]; return; }
    if (img.getAttribute('data-local') !== '1') { img.setAttribute('data-local', '1'); img.src = LOCAL_FALLBACK; return; }
    img.onerror = null;
    img.src = INLINE_FALLBACK;
  };
  const imgTag = (src, fb, alt, cls = '') =>
    `<img${cls ? ` class="${cls}"` : ''} src="${esc(src)}" data-fb="${esc((fb || []).join('|'))}" alt="${esc(alt)}" loading="lazy" decoding="async" onerror="zImgFail(this)">`;

  /* ---------------- Config ---------------- */
  const DELIVERY_FEE = 40;
  const PLATFORM_FEE = 5;
  const GST_RATE = 0.05;
  const MAX_QTY = 20;
  const QR_IMAGE = 'my-qr.png'; // replace this file with your own QR image
  const DEMO_USER = { name: 'Demo User', email: 'demo@foodie.app', phone: '9876543210', password: 'demo123' };

  /* ---------------- Storage (falls back to memory if blocked) ---------------- */
  const mem = {};
  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem('foodie_' + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
      }
    },
    set(k, v) {
      try { localStorage.setItem('foodie_' + k, JSON.stringify(v)); } catch (e) { mem[k] = v; }
    },
    del(k) {
      try { localStorage.removeItem('foodie_' + k); } catch (e) { /* ignore */ }
      delete mem[k];
    },
  };

  /* ---------------- Helpers ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rupee = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const firstName = (u) => (u && u.name ? u.name.trim().split(/\s+/)[0] : 'there');
  const fmtTime = (ts) => new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
  const fmtDate = (ts) => new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
  const highlight = (text, q) => {
    const t = esc(text);
    if (!q) return t;
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return t;
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  };

  const ICON = {
    pin: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    search: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    cart: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8z"/><path d="M9 7V6a3 3 0 0 1 6 0v1"/></svg>',
    logout: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
    clock: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    back: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    chev: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    arrow: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    edit: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    trash: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    x: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    tag: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    eye: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    bolt: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    receipt: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
    info: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>',
  };

  // Scalloped "sticker" badge, nod to the design reference
  function burst(fill, n = 18) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 === 0 ? 50 : 43;
      const a = (Math.PI * i) / n;
      pts.push((50 + r * Math.sin(a)).toFixed(2) + ',' + (50 - r * Math.cos(a)).toFixed(2));
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="${fill}" stroke-width="5" stroke-linejoin="round"/></svg>`;
  }

  // Restaurant photo (with fallback chain)
  function media(r, extraClass = '', inner = '') {
    return `<div class="media ${extraClass}" style="--g:${r.gradient}">${imgTag(r.img, r.fb, r.name)}${inner}</div>`;
  }

  /* ---------------- Index data ---------------- */
  const R_BY_ID = {};
  const ITEM_BY_ID = {};
  RESTAURANTS.forEach((r) => {
    R_BY_ID[r.id] = r;
    r.menu.forEach((sec) => sec.items.forEach((item) => { ITEM_BY_ID[item.id] = { item, r, sec }; }));
  });

  /* ---------------- Users & session ---------------- */
  const getUsers = () => store.get('users', []);
  const saveUsers = (u) => store.set('users', u);
  function currentUser() {
    const s = store.get('session', null);
    if (!s) return null;
    return getUsers().find((u) => u.email === s) || null;
  }
  const uk = () => { const u = currentUser(); return u ? u.email : 'guest'; };

  function findUser(identifier) {
    const id = identifier.trim();
    const list = getUsers();
    if (id.includes('@')) return list.find((u) => u.email === id.toLowerCase()) || null;
    const digits = id.replace(/\D/g, '').slice(-10);
    return digits.length === 10 ? list.find((u) => u.phone === digits) || null : null;
  }

  function loginAs(user, msg) {
    store.set('session', user.email);
    showToast(msg || `Welcome back, ${firstName(user)}!`);
    if (location.hash === '#/home') render(); else location.hash = '#/home';
  }

  function logout() {
    store.del('session');
    homeState = { q: '', cat: 'all', filters: new Set() };
    payMethod = null;
    couponMsg = null;
    authTab = 'login';
    loginMode = 'otp';
    otp = { step: 'phone', phone: '', resendAt: 0 };
    closeModal(true);
    showToast('You have been logged out');
    if (location.hash === '#/login') render(); else location.hash = '#/login';
  }

  /* ---------------- Addresses ---------------- */
  const getBook = () => {
    const b = store.get('addr_' + uk(), null);
    return b && Array.isArray(b.list) ? b : { list: [], activeId: null };
  };
  const saveBook = (b) => store.set('addr_' + uk(), b);
  function activeAddress() {
    const b = getBook();
    return b.list.find((a) => a.id === b.activeId) || b.list[0] || null;
  }
  const addrLine = (a) => [a.house, a.street, a.landmark ? 'Near ' + a.landmark : '', `${a.city} – ${a.pincode}`].filter(Boolean).join(', ');
  const addrShort = (a) => [a.house, a.street].filter(Boolean).join(', ');

  /* ---------------- Cart & bill ---------------- */
  /* Cart line keys: "r1-3" for a plain dish, "r1-3~size=1,add=0.2,spice=1" for a customised one */
  const itemIdOf = (key) => String(key).split('~')[0];
  function parseSel(key) {
    const sel = {};
    const i = String(key).indexOf('~');
    if (i < 0) return sel;
    key.slice(i + 1).split(',').forEach((part) => {
      const [g, v] = part.split('=');
      sel[g] = v ? v.split('.').map(Number).filter((n) => Number.isInteger(n)) : [];
    });
    return sel;
  }
  function defaultSel(it) {
    const sel = {};
    (it.custom || []).forEach((g) => { sel[g.id] = g.type === 'one' ? [Math.min(g.def || 0, g.options.length - 1)] : []; });
    return sel;
  }
  function normSel(it, sel) {
    const out = {};
    (it.custom || []).forEach((g) => {
      let v = Array.from(new Set((sel[g.id] || []).filter((i) => i >= 0 && i < g.options.length))).sort((a, b) => a - b);
      if (g.type === 'one') v = v.length ? [v[0]] : [Math.min(g.def || 0, g.options.length - 1)];
      else if (g.max) v = v.slice(0, g.max);
      out[g.id] = v;
    });
    return out;
  }
  function keyFor(itemId, sel) {
    const it = ITEM_BY_ID[itemId].item;
    if (!it.custom) return itemId;
    const n = normSel(it, sel || {});
    return itemId + '~' + it.custom.map((g) => g.id + '=' + n[g.id].join('.')).join(',');
  }
  function unitPrice(it, sel) {
    let p = it.price;
    (it.custom || []).forEach((g) => (sel[g.id] || []).forEach((i) => { if (g.options[i]) p += g.options[i].p; }));
    return p;
  }
  function selLabel(it, sel) {
    if (!it.custom) return '';
    const parts = [];
    it.custom.forEach((g) => (sel[g.id] || []).forEach((i) => { if (g.options[i]) parts.push(g.options[i].n); }));
    return parts.join(' · ');
  }
  const validKey = (key) => {
    const id = itemIdOf(key);
    if (!ITEM_BY_ID[id]) return false;
    const it = ITEM_BY_ID[id].item;
    if (!it.custom) return key === id;
    return key.includes('~') && keyFor(id, parseSel(key)) === key;
  };

  function getCart() {
    const c = store.get('cart_' + uk(), null);
    if (!c || typeof c.items !== 'object' || !c.items) return { rid: null, items: {}, coupon: null };
    // drop anything that no longer exists in the menu
    Object.keys(c.items).forEach((k) => { if (!validKey(k) || !(c.items[k] > 0)) delete c.items[k]; });
    if (!Object.keys(c.items).length) { c.rid = null; c.coupon = null; }
    return c;
  }
  const saveCart = (c) => store.set('cart_' + uk(), c);
  const cartCount = (c = getCart()) => Object.values(c.items).reduce((a, b) => a + b, 0);
  const keysOf = (itemId, c = getCart()) => Object.keys(c.items).filter((k) => itemIdOf(k) === itemId);
  const qtyOf = (itemId) => { const c = getCart(); return keysOf(itemId, c).reduce((a, k) => a + c.items[k], 0); };
  const emptyCart = () => ({ rid: null, items: {}, coupon: null });
  const lastCustom = {}; // itemId -> last key added (for "Repeat last customisation")

  function couponValue(cp, subtotal) {
    if (cp.type === 'percent') return Math.min(Math.round((subtotal * cp.value) / 100), cp.max);
    if (cp.type === 'flat') return Math.min(cp.value, subtotal);
    return 0;
  }

  function computeBill(cart = getCart()) {
    const lines = Object.entries(cart.items)
      .filter(([k, q]) => validKey(k) && q > 0)
      .map(([key, q]) => {
        const id = itemIdOf(key);
        const it = ITEM_BY_ID[id].item;
        const sel = parseSel(key);
        const price = unitPrice(it, sel);
        return { key, id, name: it.name, label: selLabel(it, sel), price, veg: it.veg, qty: q, total: price * q, img: it.img, fb: it.fb };
      });
    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const cp = cart.coupon ? COUPONS.find((c) => c.code === cart.coupon) : null;
    const coupon = cp && subtotal >= cp.min ? cp : null;
    const discount = coupon ? couponValue(coupon, subtotal) : 0;
    const delivery = subtotal > 0 ? DELIVERY_FEE : 0;
    const deliveryDiscount = coupon && coupon.type === 'delivery' ? delivery : 0;
    const platform = subtotal > 0 ? PLATFORM_FEE : 0;
    const gst = Math.round((subtotal - discount) * GST_RATE);
    const total = Math.max(0, subtotal - discount + delivery - deliveryDiscount + platform + gst);
    return { lines, subtotal, coupon, discount, delivery, deliveryDiscount, platform, gst, total, savings: discount + deliveryDiscount };
  }

  let couponMsg = null; // { type: 'error' | 'success', text }

  function applyCoupon(raw) {
    const code = String(raw || '').trim().toUpperCase();
    if (!code) { couponMsg = { type: 'error', text: 'Please enter a coupon code.' }; return false; }
    const cp = COUPONS.find((c) => c.code === code);
    if (!cp) { couponMsg = { type: 'error', text: `"${code}" isn't a valid coupon code. Pick one from the list below.` }; return false; }
    const c = getCart();
    const sub = computeBill({ ...c, coupon: null }).subtotal;
    if (sub === 0) { couponMsg = { type: 'error', text: 'Add some items to your cart before applying a coupon.' }; return false; }
    if (sub < cp.min) {
      couponMsg = { type: 'error', text: `${cp.code} needs a minimum item total of ${rupee(cp.min)}. Your item total is ${rupee(sub)} — add ${rupee(cp.min - sub)} more to unlock it.` };
      return false;
    }
    c.coupon = cp.code;
    saveCart(c);
    const b = computeBill(c);
    couponMsg = { type: 'success', text: `${cp.code} applied! You save ${rupee(b.savings)} on this order.` };
    return true;
  }

  function removeCoupon() {
    const c = getCart();
    c.coupon = null;
    saveCart(c);
    couponMsg = null;
  }

  // If the cart drops below a coupon's minimum, remove it and say why.
  function revalidateCoupon() {
    const c = getCart();
    if (!c.coupon) return;
    const cp = COUPONS.find((x) => x.code === c.coupon);
    const sub = computeBill({ ...c, coupon: null }).subtotal;
    if (!cp || sub < cp.min) {
      c.coupon = null;
      saveCart(c);
      if (cp && sub > 0) {
        couponMsg = { type: 'error', text: `${cp.code} was removed because your item total (${rupee(sub)}) is below its ${rupee(cp.min)} minimum. Add ${rupee(cp.min - sub)} more to use it again.` };
        showToast(`${cp.code} removed — minimum order is ${rupee(cp.min)}`, 'error');
      } else {
        couponMsg = null;
      }
    } else if (couponMsg && couponMsg.type === 'success') {
      couponMsg = { type: 'success', text: `${cp.code} applied! You save ${rupee(computeBill(c).savings)} on this order.` };
    }
  }

  // key = cart line key (plain item id or customised key)
  function changeQty(key, delta) {
    if (!validKey(key)) return;
    const meta = ITEM_BY_ID[itemIdOf(key)];
    const c = getCart();
    if (delta > 0 && c.rid && c.rid !== meta.r.id && cartCount(c) > 0) {
      confirmReplace({ key, qty: delta, itemId: meta.item.id });
      return;
    }
    const next = (c.items[key] || 0) + delta;
    if (next > MAX_QTY) { showToast(`You can add up to ${MAX_QTY} of an item`, 'error'); return; }
    if (next <= 0) delete c.items[key]; else c.items[key] = next;
    if (!Object.keys(c.items).length) { c.rid = null; c.coupon = null; couponMsg = null; } else c.rid = meta.r.id;
    saveCart(c);
    revalidateCoupon();
    if (delta > 0 && next === delta) showToast(`${meta.item.name} added to cart`);
    if (delta > 0 && meta.item.custom) lastCustom[meta.item.id] = key;
    afterCartChange(true);
  }

  // Menu buttons work on the dish; customisable dishes go through the options sheet
  function menuAdd(itemId) {
    const meta = ITEM_BY_ID[itemId];
    if (!meta) return;
    if (!meta.item.custom) { changeQty(itemId, 1); return; }
    const c = getCart();
    if (c.rid && c.rid !== meta.r.id && cartCount(c) > 0) { confirmReplace({ itemId, sheet: true }); return; }
    openCustomise(itemId);
  }
  function menuInc(itemId) {
    const meta = ITEM_BY_ID[itemId];
    if (!meta) return;
    if (!meta.item.custom) { changeQty(itemId, 1); return; }
    const keys = keysOf(itemId);
    const last = keys.includes(lastCustom[itemId]) ? lastCustom[itemId] : keys[keys.length - 1];
    if (!last) { openCustomise(itemId); return; }
    const sel = parseSel(last);
    openModal(`
      <div class="confirm-dlg">
        <div class="ic">🔁</div>
        <h2>Repeat last customisation?</h2>
        <p><b>${esc(meta.item.name)}</b><br><span class="muted">${esc(selLabel(meta.item, sel))} · ${rupee(unitPrice(meta.item, sel))}</span></p>
        <div class="row">
          <button class="btn btn-outline" data-action="cz-new" data-id="${itemId}">I'll choose</button>
          <button class="btn btn-primary" data-action="cz-repeat" data-key="${esc(last)}">Repeat</button>
        </div>
      </div>`);
  }
  function menuDec(itemId) {
    const meta = ITEM_BY_ID[itemId];
    if (!meta) return;
    const keys = keysOf(itemId);
    if (!keys.length) return;
    if (keys.length === 1) { changeQty(keys[0], -1); return; }
    showToast('This item has multiple customisations — remove the one you want from the cart', 'error');
    location.hash = '#/cart';
  }

  /* ---------- Customisation sheet ---------- */
  let cz = null; // { itemId, qty }
  function openCustomise(itemId, presetSel) {
    const it = ITEM_BY_ID[itemId].item;
    const sel = normSel(it, presetSel || defaultSel(it));
    cz = { itemId, qty: 1 };
    openModal(`
      <div class="cz">
        <div class="cz-head">
          <div class="cz-photo">${imgTag(it.img, it.fb, it.name)}</div>
          <div class="cz-title">
            <div class="item-flags"><span class="vmark ${it.veg ? 'veg' : 'nonveg'}"></span>${it.bestseller ? '<span class="bestseller">★ Bestseller</span>' : ''}</div>
            <h2>${esc(it.name)}</h2>
            <p>${rupee(it.price)} · ${esc(it.desc)}</p>
          </div>
          <button class="x-btn" data-action="close-modal" aria-label="Close">${ICON.x}</button>
        </div>
        <form id="cz-form" novalidate>
          ${it.custom.map((g) => `
            <fieldset class="cz-group">
              <legend><span>${esc(g.title)}</span><small>${g.type === 'one' ? 'Required · choose 1' : `Optional · up to ${g.max || g.options.length}`}</small></legend>
              ${g.options.map((o, i) => `
                <label class="cz-opt">
                  <input type="${g.type === 'one' ? 'radio' : 'checkbox'}" name="g-${g.id}" value="${i}" data-g="${g.id}" ${sel[g.id].includes(i) ? 'checked' : ''}>
                  <span class="cz-mark ${g.type === 'one' ? 'round' : ''}"></span>
                  <span class="cz-n">${esc(o.n)}</span>
                  <span class="cz-p">${o.p ? '+' + rupee(o.p) : ''}</span>
                </label>`).join('')}
            </fieldset>`).join('')}
          <div class="cz-foot">
            <div class="qty" role="group" aria-label="Quantity">
              <button type="button" data-action="cz-dec" aria-label="Decrease">−</button><span id="cz-qty">1</span><button type="button" data-action="cz-inc" aria-label="Increase">+</button>
            </div>
            <button type="submit" class="btn btn-primary btn-lg cz-add">Add item · <span id="cz-total">${rupee(unitPrice(it, sel))}</span></button>
          </div>
        </form>
      </div>`);
    czRefresh();
  }
  function czReadSel() {
    const sel = {};
    $$('#cz-form input[data-g]').forEach((inp) => {
      const g = inp.dataset.g;
      sel[g] = sel[g] || [];
      if (inp.checked) sel[g].push(Number(inp.value));
    });
    return sel;
  }
  function czRefresh() {
    if (!cz || !$('#cz-form')) return;
    const it = ITEM_BY_ID[cz.itemId].item;
    const sel = czReadSel();
    it.custom.forEach((g) => {
      if (g.type !== 'many' || !g.max) return;
      const full = sel[g.id].length >= g.max;
      $$(`#cz-form input[data-g="${g.id}"]`).forEach((inp) => { inp.disabled = full && !inp.checked; inp.closest('.cz-opt').classList.toggle('disabled', inp.disabled); });
    });
    $('#cz-qty').textContent = cz.qty;
    $('#cz-total').textContent = rupee(unitPrice(it, normSel(it, sel)) * cz.qty);
  }
  function czSubmit() {
    if (!cz) return;
    const key = keyFor(cz.itemId, czReadSel());
    const qty = cz.qty;
    const c = getCart();
    const meta = ITEM_BY_ID[cz.itemId];
    closeModal(true);
    cz = null;
    if (c.rid && c.rid !== meta.r.id && cartCount(c) > 0) { confirmReplace({ key, qty, itemId: meta.item.id }); return; }
    if ((c.items[key] || 0) + qty > MAX_QTY) { showToast(`You can add up to ${MAX_QTY} of an item`, 'error'); return; }
    changeQty(key, qty);
  }


  function afterCartChange(bump) {
    updateHeaderCart(bump);
    $$('[data-ctrl]').forEach((el) => { el.innerHTML = ctrlInner(el.dataset.ctrl); });
    updateCartBar();
    const rt = parseRoute().name;
    if (rt === 'cart') renderCart();
    else if (rt === 'checkout') { if (!cartCount()) location.replace('#/cart'); else renderCheckout(); }
  }

  /* ---------------- Router ---------------- */
  function parseRoute() {
    const h = location.hash.replace(/^#\/?/, '');
    const qi = h.indexOf('?');
    const path = qi >= 0 ? h.slice(0, qi) : h;
    const query = qi >= 0 ? h.slice(qi + 1) : '';
    const parts = path.split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch (e) { return p; } });
    return { name: parts[0] || '', parts, params: new URLSearchParams(query) };
  }

  function render(opts = {}) {
    const keepScroll = !!opts.keepScroll;
    closeModal(true);
    stopLive();
    stopOtpTimer();
    const user = currentUser();
    const rt = parseRoute();

    if (!user) {
      if (rt.name !== 'login') { location.replace('#/login'); return; }
      document.body.classList.remove('has-cart-bar');
      renderAuth();
      window.scrollTo(0, 0);
      return;
    }
    if (rt.name === 'login' || rt.name === '') { location.replace('#/home'); return; }

    ensureShell();
    renderHeader();
    let focusItem = null;
    switch (rt.name) {
      case 'home': renderHome(); break;
      case 'restaurant': focusItem = rt.params.get('item'); renderRestaurant(rt.parts[1], focusItem, keepScroll); break;
      case 'cart': renderCart(); break;
      case 'checkout': if (!renderCheckout()) return; break;
      case 'order': renderOrder(rt.parts[1]); break;
      case 'orders': renderOrders(); break;
      default: location.replace('#/home'); return;
    }
    updateCartBar();
    if (!keepScroll) window.scrollTo(0, 0);
    if (focusItem && !keepScroll) setTimeout(() => focusMenuItem(focusItem), 60);
    if (!activeAddress()) openAddressForm({ required: true });
  }

  /* ---------------- Shell / header ---------------- */
  function ensureShell() {
    if ($('#view')) return;
    $('#app').innerHTML = `
      <header class="topbar"><div class="topbar-inner container" id="topbar"></div></header>
      <main id="view"></main>
      <div class="cart-bar" id="cart-bar" hidden></div>
      <footer class="footer">Foodie · Made for cravings · Prices include no hidden charges</footer>`;
  }

  function renderHeader() {
    const u = currentUser();
    const a = activeAddress();
    const count = cartCount();
    $('#topbar').innerHTML = `
      <a href="#/home" class="logo" aria-label="Foodie home"><span class="logo-mark">f</span><span class="logo-text">foodie</span></a>
      <button class="addr-chip" data-action="pick-address" aria-label="Change delivery address">
        <span class="pin">${ICON.pin}</span>
        <span class="addr-chip-text">
          <small>Delivering to${a ? ' · ' + esc(a.label) : ''}</small>
          <strong>${a ? esc(addrShort(a)) : 'Add delivery address'}</strong>
        </span>
        ${ICON.chev}
      </button>
      <nav class="top-actions">
        <a href="#/orders" class="btn-ghost" aria-label="My orders">${ICON.receipt}<span class="lbl">Orders</span></a>
        <a href="#/cart" class="btn-ghost cart-link" aria-label="Cart">${ICON.cart}<span class="lbl">Cart</span><b class="badge" id="cart-badge" ${count ? '' : 'hidden'}>${count}</b></a>
        <div class="user-pill" title="${esc(u.name)}"><span class="avatar">${esc(firstName(u).charAt(0).toUpperCase())}</span><span class="user-name">${esc(u.name)}</span></div>
        <button class="btn-ghost logout-btn" data-action="logout">${ICON.logout}<span class="lbl">Logout</span></button>
      </nav>`;
  }

  function updateHeaderCart(bump) {
    const b = $('#cart-badge');
    if (!b) return;
    const n = cartCount();
    b.textContent = n;
    b.hidden = !n;
    if (bump && n) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  }

  function updateCartBar() {
    const bar = $('#cart-bar');
    if (!bar) return;
    const rt = parseRoute().name;
    const c = getCart();
    const n = cartCount(c);
    const show = n > 0 && (rt === 'home' || rt === 'restaurant');
    bar.hidden = !show;
    document.body.classList.toggle('has-cart-bar', show);
    if (!show) return;
    const b = computeBill(c);
    const r = R_BY_ID[c.rid];
    bar.innerHTML = `
      <div class="l"><b>${n} item${n > 1 ? 's' : ''} · ${rupee(b.subtotal)}</b><span>from ${esc(r ? r.name : '')}</span></div>
      <a href="#/cart" class="btn">View Cart ${ICON.arrow}</a>`;
  }

  /* ---------------- Auth ---------------- */
  let authTab = 'login';
  /* ---------- OTP login (demo OTP: 1234) ---------- */
  const DEMO_OTP = '1234';
  let loginMode = 'otp'; // 'otp' | 'password'
  let otp = { step: 'phone', phone: '', resendAt: 0 };
  let otpTimer = null;
  function stopOtpTimer() { if (otpTimer) { clearInterval(otpTimer); otpTimer = null; } }
  const fmtPhone = (p) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

  function otpHTML() {
    if (otp.step === 'phone') return `
      <form class="form" id="otp-phone-form" novalidate>
        <div class="field" data-f="phone">
          <label for="f-otp-phone">Mobile number</label>
          <div class="phone-wrap"><span class="cc"><svg class="flag" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" rx="2" fill="#fff"/><path d="M2 0h26a2 2 0 0 1 2 2v4.67H0V2a2 2 0 0 1 2-2z" fill="#FF9933"/><path d="M0 13.33h30V18a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2z" fill="#138808"/><circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".8"/><circle cx="15" cy="10" r=".6" fill="#000080"/></svg><span>+91</span></span>
            <input class="input" id="f-otp-phone" name="phone" type="tel" inputmode="numeric" maxlength="11" placeholder="98765 43210" autocomplete="tel-national" value="${esc(otp.phone)}">
          </div>
          <small class="err"></small>
        </div>
        <button class="btn btn-primary btn-block btn-lg" type="submit">Send OTP</button>
        <button type="button" class="link-btn center" data-action="login-mode" data-mode="password">Log in with email & password instead</button>
      </form>`;
    if (otp.step === 'code') return `
      <form class="form" id="otp-code-form" novalidate>
        <p class="otp-sent">Enter the 4-digit code sent to <b>${fmtPhone(otp.phone)}</b> <button type="button" class="link-btn" data-action="otp-change">Change</button></p>
        <div class="field" data-f="code">
          <div class="otp-boxes">
            ${[0, 1, 2, 3].map((i) => `<input class="otp-box" data-i="${i}" type="text" inputmode="numeric" maxlength="1" aria-label="OTP digit ${i + 1}" ${i === 0 ? 'autocomplete="one-time-code"' : 'autocomplete="off"'}>`).join('')}
          </div>
          <small class="err"></small>
        </div>
        <div class="otp-demo">${ICON.info} Demo mode — no SMS is sent. Use OTP <b>${DEMO_OTP}</b></div>
        <button class="btn btn-primary btn-block btn-lg" type="submit">Verify & continue</button>
        <p class="otp-resend" id="otp-resend"></p>
      </form>`;
    return `
      <form class="form" id="otp-profile-form" novalidate>
        <p class="otp-sent">✓ ${fmtPhone(otp.phone)} verified. Just a couple of details to finish setting up.</p>
        <div class="field" data-f="fullname">
          <label for="f-p-name">Full name</label>
          <input class="input" id="f-p-name" name="fullname" type="text" placeholder="Your name" autocomplete="name">
          <small class="err"></small>
        </div>
        <div class="field" data-f="email">
          <label for="f-p-email">Email</label>
          <input class="input" id="f-p-email" name="email" type="email" placeholder="you@example.com" autocomplete="email">
          <small class="err"></small>
        </div>
        <button class="btn btn-primary btn-block btn-lg" type="submit">Continue</button>
      </form>`;
  }

  function otpResendTick() {
    const el = $('#otp-resend');
    if (!el) { stopOtpTimer(); return; }
    const left = Math.ceil((otp.resendAt - Date.now()) / 1000);
    el.innerHTML = left > 0 ? `Resend OTP in <b>0:${String(left).padStart(2, '0')}</b>` : `Didn't get it? <button type="button" class="link-btn" data-action="otp-resend">Resend OTP</button>`;
    if (left <= 0) stopOtpTimer();
  }
  function startOtpTimer() { stopOtpTimer(); otpResendTick(); otpTimer = setInterval(otpResendTick, 1000); }

  function handleOtpPhone(form) {
    clearErrs(form);
    const phone = val(form, 'phone').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(phone)) { setErr(form, 'phone', 'Enter a valid 10-digit mobile number'); return focusFirstError(form); }
    otp = { step: 'code', phone, resendAt: Date.now() + 30000 };
    renderAuth();
    showToast(`OTP sent to ${fmtPhone(phone)} (demo OTP: ${DEMO_OTP})`);
    startOtpTimer();
  }
  function handleOtpCode(form) {
    clearErrs(form);
    const code = $$('.otp-box', form).map((b) => b.value).join('');
    if (code.length < 4) { setErr(form, 'code', 'Enter all 4 digits'); return; }
    if (code !== DEMO_OTP) {
      setErr(form, 'code', `Incorrect OTP. In this demo the code is ${DEMO_OTP}.`);
      $$('.otp-box', form).forEach((b) => { b.value = ''; });
      const box = $('.otp-boxes', form); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
      $('.otp-box', form).focus();
      return;
    }
    stopOtpTimer();
    const user = getUsers().find((u) => u.phone === otp.phone);
    if (user) { otp = { step: 'phone', phone: '', resendAt: 0 }; loginAs(user); return; }
    otp.step = 'profile';
    renderAuth();
  }
  function handleOtpProfile(form) {
    clearErrs(form);
    const name = val(form, 'fullname').trim().replace(/\s+/g, ' ');
    const email = val(form, 'email').trim().toLowerCase();
    const users = getUsers();
    let ok = true;
    if (name.length < 2) { setErr(form, 'fullname', 'Please enter your name'); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setErr(form, 'email', 'Enter a valid email address'); ok = false; }
    else if (users.some((u) => u.email === email)) { setErr(form, 'email', 'This email is already linked to another account'); ok = false; }
    if (!ok) return focusFirstError(form);
    const user = { name, email, phone: otp.phone, password: null, createdAt: Date.now() };
    users.push(user);
    saveUsers(users);
    otp = { step: 'phone', phone: '', resendAt: 0 };
    loginAs(user, `Welcome to Foodie, ${firstName(user)}!`);
  }


  function renderAuth() {
    const login = authTab === 'login';
    const burger = R_BY_ID.r3;
    const pizza = R_BY_ID.r2;
    $('#app').innerHTML = `
    <div class="auth">
      <section class="auth-art">
        <a class="logo"><span class="logo-mark">f</span>foodie</a>
        <h1>Order Food <span class="serif">Anytime Anywhere</span></h1>
        <p class="lead">Discover delicious meals delivered fast from your favourite local restaurants.</p>
        <div class="auth-visual">
          <div class="burst">${burst('#ffffff')}<span>50%<small>off first order</small></span></div>
          <div class="plate small" style="--g:${pizza.gradient}">${imgTag(pizza.img, pizza.fb, '')}</div>
          <div class="plate" style="--g:${burger.gradient}">${imgTag(burger.img, burger.fb, '')}</div>
        </div>
      </section>
      <section class="auth-panel">
        <div class="auth-box">
          <h2>${login ? (otp.step === 'profile' && loginMode === 'otp' ? 'Almost there 🎉' : 'Welcome back 👋') : 'Create your account'}</h2>
          <p class="muted">${login ? (loginMode === 'otp' ? 'Log in or sign up with your mobile number.' : 'Log in with your email or phone number and password.') : 'Takes less than a minute. Your first order is 50% off.'}</p>
          <div class="tabs" role="tablist">
            <button role="tab" aria-selected="${login}" class="${login ? 'active' : ''}" data-action="auth-tab" data-tab="login">Log in</button>
            <button role="tab" aria-selected="${!login}" class="${!login ? 'active' : ''}" data-action="auth-tab" data-tab="signup">Sign up</button>
          </div>
          ${login ? (loginMode === 'otp' ? otpHTML() : loginFormHTML()) : signupFormHTML()}
          <div class="divider">or</div>
          <button class="btn-demo" data-action="demo-login">${ICON.bolt} Quick demo login</button>
          <p class="demo-hint">Demo: any mobile number with OTP <code>${DEMO_OTP}</code>, or <code>${DEMO_USER.email}</code> / <code>${DEMO_USER.password}</code></p>
        </div>
      </section>
    </div>`;
    const first = $('.auth-box .otp-box') || $('.auth-box .input');
    if (first && (window.matchMedia('(min-width: 901px)').matches || first.classList.contains('otp-box'))) first.focus();
    if (login && loginMode === 'otp' && otp.step === 'code') startOtpTimer();
  }

  const passField = (name, label, ph, auto) => `
    <div class="field" data-f="${name}">
      <label for="f-${name}">${label}</label>
      <div class="input-wrap">
        <input class="input" id="f-${name}" name="${name}" type="password" placeholder="${ph}" autocomplete="${auto}">
        <button type="button" class="eye" data-action="toggle-pass" aria-label="Show password">${ICON.eye}</button>
      </div>
      <small class="err"></small>
    </div>`;

  const loginFormHTML = () => `
    <form class="form" id="login-form" novalidate>
      <div class="field" data-f="identifier">
        <label for="f-identifier">Email or phone number</label>
        <input class="input" id="f-identifier" name="identifier" type="text" placeholder="you@example.com or 98765 43210" autocomplete="username">
        <small class="err"></small>
      </div>
      ${passField('password', 'Password', 'Enter your password', 'current-password')}
      <button class="btn btn-primary btn-block btn-lg" type="submit">Log in</button>
      <button type="button" class="link-btn center" data-action="login-mode" data-mode="otp">Log in with OTP instead</button>
    </form>`;

  const signupFormHTML = () => `
    <form class="form" id="signup-form" novalidate>
      <div class="field" data-f="fullname">
        <label for="f-fullname">Full name</label>
        <input class="input" id="f-fullname" name="fullname" type="text" placeholder="Your name" autocomplete="name">
        <small class="err"></small>
      </div>
      <div class="form-row">
        <div class="field" data-f="email">
          <label for="f-email">Email</label>
          <input class="input" id="f-email" name="email" type="email" placeholder="you@example.com" autocomplete="email">
          <small class="err"></small>
        </div>
        <div class="field" data-f="phone">
          <label for="f-phone">Phone number</label>
          <input class="input" id="f-phone" name="phone" type="tel" inputmode="numeric" maxlength="14" placeholder="10-digit mobile" autocomplete="tel">
          <small class="err"></small>
        </div>
      </div>
      ${passField('password', 'Password', 'At least 6 characters', 'new-password')}
      ${passField('confirm', 'Confirm password', 'Re-enter password', 'new-password')}
      <button class="btn btn-primary btn-block btn-lg" type="submit">Create account</button>
    </form>`;

  function clearErrs(form) { $$('.field', form).forEach((f) => { f.classList.remove('invalid'); const e = $('.err', f); if (e) e.textContent = ''; }); }
  function setErr(form, name, msg) {
    const f = $(`.field[data-f="${name}"]`, form);
    if (!f) return;
    f.classList.add('invalid');
    $('.err', f).textContent = msg;
  }
  const val = (form, name) => { const el = form.elements.namedItem(name); return el ? String(el.value || '') : ''; };
  function focusFirstError(form) { const f = $('.field.invalid .input', form); if (f) f.focus(); }

  function handleLogin(form) {
    clearErrs(form);
    const id = val(form, 'identifier').trim();
    const pw = val(form, 'password');
    let ok = true;
    if (!id) { setErr(form, 'identifier', 'Enter your email or phone number'); ok = false; }
    else if (!id.includes('@') && id.replace(/\D/g, '').length < 10) { setErr(form, 'identifier', 'Enter a valid email or 10-digit phone number'); ok = false; }
    if (!pw) { setErr(form, 'password', 'Enter your password'); ok = false; }
    if (!ok) return focusFirstError(form);
    const user = findUser(id);
    if (!user) { setErr(form, 'identifier', 'No account found with these details. Sign up, or use the demo login.'); return focusFirstError(form); }
    if (!user.password) { setErr(form, 'password', 'This account uses OTP login — tap “Log in with OTP instead”.'); return focusFirstError(form); }
    if (user.password !== pw) { setErr(form, 'password', 'Incorrect password. Please try again.'); return focusFirstError(form); }
    loginAs(user);
  }

  function handleSignup(form) {
    clearErrs(form);
    const name = val(form, 'fullname').trim().replace(/\s+/g, ' ');
    const email = val(form, 'email').trim().toLowerCase();
    const phone = val(form, 'phone').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    const pw = val(form, 'password');
    const confirm = val(form, 'confirm');
    const users = getUsers();
    let ok = true;
    if (name.length < 2) { setErr(form, 'fullname', 'Please enter your name'); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setErr(form, 'email', 'Enter a valid email address'); ok = false; }
    else if (users.some((u) => u.email === email)) { setErr(form, 'email', 'An account with this email already exists. Log in instead.'); ok = false; }
    if (!/^[6-9]\d{9}$/.test(phone)) { setErr(form, 'phone', 'Enter a valid 10-digit Indian mobile number'); ok = false; }
    else if (users.some((u) => u.phone === phone)) { setErr(form, 'phone', 'This number is already registered'); ok = false; }
    if (pw.length < 6) { setErr(form, 'password', 'Password must be at least 6 characters'); ok = false; }
    if (confirm !== pw || !confirm) { setErr(form, 'confirm', 'Passwords do not match'); ok = false; }
    if (!ok) return focusFirstError(form);
    const user = { name, email, phone, password: pw, createdAt: Date.now() };
    users.push(user);
    saveUsers(users);
    loginAs(user, `Account created. Welcome, ${firstName(user)}!`);
  }

  function demoLogin() {
    const users = getUsers();
    let user = users.find((u) => u.email === DEMO_USER.email);
    if (!user) { user = { ...DEMO_USER, createdAt: Date.now() }; users.push(user); saveUsers(users); }
    loginAs(user, 'Logged in with the demo account');
  }

  /* ---------------- Home ---------------- */
  let homeState = { q: '', cat: 'all', filters: new Set() };
  const FILTERS = [
    { id: 'rating', label: '★ Rating 4.3+' },
    { id: 'fast', label: '⚡ Under 30 min' },
    { id: 'veg', label: '🥬 Pure Veg' },
    { id: 'budget', label: '₹ Under ₹400 for two' },
  ];

  function greeting() {
    const h = new Date().getHours();
    if (h < 5) return 'Late night cravings';
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function renderHome() {
    const u = currentUser();
    const a = activeAddress();
    const hero = R_BY_ID.r3;
    $('#view').innerHTML = `
    <section class="container home-hero">
      <div class="hero-left">
        <p class="eyebrow">${greeting()}, ${esc(firstName(u))} 👋</p>
        <h1>What are you <span class="serif">craving</span> today?</h1>
        <div class="deliver-card">
          <span class="pin-lg">${ICON.pin}</span>
          <div class="txt">
            ${a ? `<small>Delivering to <span class="tag">${esc(a.label)}</span></small><strong title="${esc(addrLine(a))}">${esc(addrLine(a))}</strong>`
                : `<small>No address yet</small><strong>Add where we should deliver</strong>`}
          </div>
          <div class="deliver-actions">
            ${a ? `<button class="btn btn-outline" data-action="edit-address" data-id="${esc(a.id)}">${ICON.edit} Edit</button>
                   <button class="btn btn-dark" data-action="pick-address">Change</button>`
                : `<button class="btn btn-dark" data-action="new-address">Add address</button>`}
          </div>
        </div>
        <div class="search-wrap">
          <div class="search-box">
            ${ICON.search}
            <input id="search" type="search" placeholder="Search for restaurants or dishes like “biryani”" value="${esc(homeState.q)}" autocomplete="off" aria-label="Search restaurants and dishes">
            <button class="search-clear" data-action="clear-search" aria-label="Clear search" ${homeState.q ? '' : 'hidden'}>${ICON.x}</button>
          </div>
          <div class="search-drop" id="search-drop" hidden></div>
        </div>
      </div>
      <div class="hero-right">
        <h3>Order Food <span class="serif">Anytime Anywhere</span></h3>
        <p>50% off up to ₹100 on orders above ₹199</p>
        <span class="code-pill">WELCOME50</span>
        <div class="burst">${burst('#ffffff')}<span>50%<small>save</small></span></div>
        <div class="hero-img" style="--g:${hero.gradient}">${imgTag(hero.img, hero.fb, '')}</div>
      </div>
    </section>

    <section class="container section">
      <div class="section-head"><div><h2>Offers for you</h2><p>Tap an offer to apply it to your cart</p></div></div>
      <div class="offers">
        ${COUPONS.map((c) => `
          <button class="offer ${c.tone}" data-action="apply-coupon" data-code="${c.code}" data-from="home">
            <span class="o-title">${esc(c.title)}</span>
            <span class="o-desc">${esc(c.desc)}</span>
            <span class="o-code">${c.code}</span>
            <span class="o-icon" aria-hidden="true">${{ lime: '🍔', peach: '🍕', pink: '🍰', sky: '🛵' }[c.tone]}</span>
          </button>`).join('')}
      </div>
    </section>

    <section class="container section">
      <div class="section-head"><div><h2>Eat what makes you happy</h2><p>Pick a category</p></div></div>
      <div class="cats" role="tablist" id="cats">${catsHTML()}</div>
    </section>

    <section class="container section">
      <div class="section-head">
        <div><h2 id="list-title">Restaurants near you</h2><p id="list-sub"></p></div>
        <div class="filters" id="filters">${filtersHTML()}</div>
      </div>
      <div id="rest-list"></div>
    </section>`;
    updateHomeResults();
  }

  const catsHTML = () => CATEGORIES.map((c) => `
    <button class="cat ${homeState.cat === c.id ? 'active' : ''}" role="tab" aria-selected="${homeState.cat === c.id}" data-action="cat" data-cat="${c.id}">
      <span class="em" aria-hidden="true">${imgTag(c.img, c.fb, '')}</span>${esc(c.name)}
    </button>`).join('');

  const filtersHTML = () => FILTERS.map((f) => `
    <button class="chip ${homeState.filters.has(f.id) ? 'active' : ''}" aria-pressed="${homeState.filters.has(f.id)}" data-action="filter" data-filter="${f.id}">${f.label}</button>`).join('');

  function searchMatches(q) {
    q = q.trim().toLowerCase();
    if (!q) return null;
    const rests = [];
    const dishes = [];
    RESTAURANTS.forEach((r) => {
      if (r.name.toLowerCase().includes(q) || r.cuisines.some((c) => c.toLowerCase().includes(q))) rests.push(r);
      r.menu.forEach((s) => s.items.forEach((it) => {
        if (it.name.toLowerCase().includes(q) || s.title.toLowerCase().includes(q)) dishes.push({ it, r });
      }));
    });
    return { rests, dishes };
  }

  function filteredRestaurants() {
    const m = searchMatches(homeState.q);
    return RESTAURANTS.filter((r) => {
      if (homeState.cat !== 'all' && !r.tags.includes(homeState.cat)) return false;
      if (homeState.filters.has('rating') && r.rating < 4.3) return false;
      if (homeState.filters.has('fast') && r.time > 30) return false;
      if (homeState.filters.has('veg') && !r.pureVeg) return false;
      if (homeState.filters.has('budget') && r.priceForTwo >= 400) return false;
      if (m && !m.rests.includes(r) && !m.dishes.some((d) => d.r === r)) return false;
      return true;
    }).map((r) => ({
      r,
      dishes: m && !m.rests.includes(r) ? m.dishes.filter((d) => d.r === r).map((d) => d.it.name) : [],
    }));
  }

  function updateHomeResults(showDrop) {
    const list = $('#rest-list');
    if (!list) return;
    const res = filteredRestaurants();
    const cat = CATEGORIES.find((c) => c.id === homeState.cat);
    const q = homeState.q.trim();
    $('#list-title').textContent = q ? `Results for “${q}”` : cat && cat.id !== 'all' ? `${cat.name} near you` : 'Restaurants near you';
    $('#list-sub').textContent = `${res.length} restaurant${res.length === 1 ? '' : 's'} delivering to you`;
    if (!res.length) {
      list.innerHTML = `
        <div class="empty">
          <div class="em">🍽️</div>
          <h3>No restaurants match</h3>
          <p>Try a different dish, category or remove a filter. Searching “paneer”, “dosa” or “shake” works well.</p>
          <button class="btn btn-dark" data-action="reset-home">Reset search & filters</button>
        </div>`;
    } else {
      list.innerHTML = `<div class="grid">${res.map(({ r, dishes }) => restCardHTML(r, dishes)).join('')}</div>`;
    }
    const clr = $('[data-action="clear-search"]');
    if (clr) clr.hidden = !homeState.q;
    renderSearchDrop(showDrop);
  }

  function restCardHTML(r, dishes) {
    return `
    <a class="r-card" href="#/restaurant/${r.id}">
      ${media(r, '', `<span class="shade"></span>${r.pureVeg ? '<span class="r-veg"><span class="vmark veg"></span>Pure Veg</span>' : ''}<span class="r-eta">${r.time} min</span><span class="r-offer">${esc(r.offer)}</span>`)}
      <div class="r-body">
        <div class="r-top"><h3>${esc(r.name)}</h3><span class="rating">${ICON.star}${r.rating.toFixed(1)}</span></div>
        <p class="r-cuis">${esc(r.cuisines.join(', '))}</p>
        <div class="r-meta"><span>${rupee(r.priceForTwo)} for two</span><span class="dot"></span><span>${r.distance} km away</span></div>
        ${dishes.length ? `<p class="r-match">Serves <b>${esc(dishes.slice(0, 3).join(', '))}</b>${dishes.length > 3 ? ` +${dishes.length - 3} more` : ''}</p>` : ''}
      </div>
    </a>`;
  }

  function renderSearchDrop(show) {
    const drop = $('#search-drop');
    if (!drop) return;
    const q = homeState.q.trim();
    if (!show || !q) { drop.hidden = true; return; }
    const m = searchMatches(q);
    const rests = m.rests.slice(0, 4);
    const dishes = m.dishes.slice(0, 6);
    if (!rests.length && !dishes.length) {
      drop.innerHTML = `<div class="drop-empty">No restaurants or dishes found for “${esc(q)}”</div>`;
    } else {
      drop.innerHTML =
        (rests.length ? `<div class="drop-label">Restaurants</div>` + rests.map((r) => `
          <a class="drop-item" href="#/restaurant/${r.id}">
            <span class="drop-thumb" style="--g:${r.gradient}">${imgTag(r.img, r.fb, '')}</span>
            <span class="t"><strong>${highlight(r.name, q)}</strong><span>★ ${r.rating} · ${r.time} min · ${esc(r.cuisines.join(', '))}</span></span>
          </a>`).join('') : '') +
        (dishes.length ? `<div class="drop-label">Dishes</div>` + dishes.map(({ it, r }) => `
          <a class="drop-item" href="#/restaurant/${r.id}?item=${it.id}">
            <span class="drop-thumb">${imgTag(it.img, it.fb, '')}</span>
            <span class="t"><strong><span class="vmark ${it.veg ? 'veg' : 'nonveg'}" style="display:inline-grid;vertical-align:-2px;margin-right:6px"></span>${highlight(it.name, q)}</strong><span>${rupee(it.price)} · at ${esc(r.name)}</span></span>
          </a>`).join('') : '') +
        (m.dishes.length > 6 ? `<div class="drop-empty">+${m.dishes.length - 6} more dishes — results shown below</div>` : '');
    }
    drop.hidden = false;
  }

  /* ---------------- Restaurant ---------------- */
  let menuState = { veg: false, q: '' };

  function ctrlInner(id) {
    const q = qtyOf(id);
    const custom = !!ITEM_BY_ID[id].item.custom;
    if (!q) return `<button class="add-btn" data-action="add" data-id="${id}" aria-label="Add ${esc(ITEM_BY_ID[id].item.name)}">ADD <span aria-hidden="true">+</span></button>${custom ? '<small class="customisable">Customisable</small>' : ''}`;
    return `<div class="qty" role="group" aria-label="Quantity">
      <button data-action="dec" data-id="${id}" aria-label="Decrease">−</button>
      <span aria-live="polite">${q}</span>
      <button data-action="inc" data-id="${id}" aria-label="Increase">+</button>
    </div>`;
  }

  function renderRestaurant(id, focusItem, keepState) {
    const r = R_BY_ID[id];
    if (!r) {
      $('#view').innerHTML = `<div class="container page"><div class="empty"><div class="em">🤔</div><h3>Restaurant not found</h3><p>It may have been removed.</p><a class="btn btn-dark" href="#/home">Back to home</a></div></div>`;
      return;
    }
    if (!keepState) menuState = { veg: false, q: '' };
    const applicable = COUPONS.slice(0, 3);
    $('#view').innerHTML = `
    <div class="container page">
      <a href="#/home" class="back-link">${ICON.back} All restaurants</a>
      <section class="r-hero">
        ${media(r, '', r.pureVeg ? '<span class="r-veg"><span class="vmark veg"></span>Pure Veg</span>' : '')}
        <div class="r-hero-info">
          <h1>${esc(r.name)}</h1>
          <p class="muted">${esc(r.cuisines.join(' · '))} &nbsp;|&nbsp; ${esc(r.area)}, ${r.distance} km away</p>
          <div class="stats">
            <div class="stat good"><strong>${ICON.star.replace('<svg', '<svg width="16" height="16"')} ${r.rating.toFixed(1)}</strong><small>${r.ratingCount} ratings</small></div>
            <div class="stat"><strong>${ICON.clock} ${r.time}–${r.time + 5} min</strong><small>Delivery time</small></div>
            <div class="stat"><strong>${rupee(r.priceForTwo)}</strong><small>Cost for two</small></div>
          </div>
          <div class="offer-strip">
            ${applicable.map((c) => `<div class="mini-offer">${ICON.tag}<div><b>${esc(c.title)}</b><span>Use ${c.code} · ${esc(c.desc.toLowerCase())}</span></div></div>`).join('')}
          </div>
        </div>
      </section>

      <div class="menu-tools">
        <h2>Menu</h2>
        <div class="right">
          <label class="switch"><input type="checkbox" id="veg-only" ${menuState.veg ? 'checked' : ''}><span class="track"></span>Veg only</label>
          <div class="menu-search">${ICON.search}<input id="menu-search" type="search" placeholder="Search in menu" value="${esc(menuState.q)}" aria-label="Search this menu"></div>
        </div>
      </div>
      <div class="menu-layout">
        <aside class="menu-nav" id="menu-nav"></aside>
        <div id="menu-sections"></div>
      </div>
    </div>`;
    renderMenuSections(r);
  }

  function renderMenuSections(r) {
    const q = menuState.q.trim().toLowerCase();
    const secs = r.menu.map((s, i) => ({
      s, i,
      items: s.items.filter((it) => (!menuState.veg || it.veg) && (!q || it.name.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q))),
    })).filter((x) => x.items.length);

    $('#menu-nav').innerHTML = secs.length
      ? secs.map((x) => `<button data-action="scroll-to" data-target="sec-${x.i}">${esc(x.s.title)}<span>${x.items.length}</span></button>`).join('')
      : `<button disabled>No matches</button>`;

    $('#menu-sections').innerHTML = secs.length ? secs.map((x) => `
      <section class="menu-sec" id="sec-${x.i}">
        <h3>${esc(x.s.title)} <small>${x.items.length} item${x.items.length > 1 ? 's' : ''}</small></h3>
        <div class="items">
          ${x.items.map((it) => `
            <article class="item" id="item-${it.id}">
              <div class="item-info">
                <div class="item-flags">
                  <span class="vmark ${it.veg ? 'veg' : 'nonveg'}" title="${it.veg ? 'Veg' : 'Non-veg'}" aria-label="${it.veg ? 'Veg' : 'Non-veg'}"></span>
                  ${it.bestseller ? '<span class="bestseller">★ Bestseller</span>' : ''}
                </div>
                <h4>${esc(it.name)}</h4>
                <p class="price">${rupee(it.price)}</p>
                <p class="desc">${esc(it.desc)}</p>
              </div>
              <div class="item-side">
                <div class="item-photo" style="--g:${r.gradient}">${imgTag(it.img, it.fb, it.name)}</div>
                <div class="ctrl" data-ctrl="${it.id}">${ctrlInner(it.id)}</div>
              </div>
            </article>`).join('')}
        </div>
      </section>`).join('')
      : `<div class="empty"><div class="em">🥗</div><h3>Nothing matches</h3><p>Try another search${menuState.veg ? ' or turn off “Veg only”' : ''}.</p></div>`;
  }

  function focusMenuItem(id) {
    const el = document.getElementById('item-' + id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }

  // pending = { itemId, key?, qty?, sheet? }
  function confirmReplace(pending) {
    const cur = R_BY_ID[getCart().rid];
    const meta = ITEM_BY_ID[pending.itemId];
    pendingReplace = pending;
    openModal(`
      <div class="confirm-dlg">
        <div class="ic">🛒</div>
        <h2>Replace cart items?</h2>
        <p>Your cart has items from <b>${esc(cur ? cur.name : 'another restaurant')}</b>. Adding <b>${esc(meta.item.name)}</b> from <b>${esc(meta.r.name)}</b> will clear your current cart.</p>
        <div class="row">
          <button class="btn btn-outline" data-action="close-modal">Keep current</button>
          <button class="btn btn-primary" data-action="confirm-replace">Start fresh</button>
        </div>
      </div>`);
  }
  let pendingReplace = null;

  /* ---------------- Cart page ---------------- */
  function billRowsHTML(b) {
    return `
      <div class="bill-row"><span>Item total</span><span>${rupee(b.subtotal)}</span></div>
      ${b.discount ? `<div class="bill-row"><span>Coupon discount (${b.coupon.code})</span><span class="neg">−${rupee(b.discount)}</span></div>` : ''}
      <div class="bill-row"><span>Delivery fee</span><span>${b.deliveryDiscount ? `<s>${rupee(b.delivery)}</s><span class="neg">FREE</span>` : rupee(b.delivery)}</span></div>
      <div class="bill-row"><span>Platform fee</span><span>${rupee(b.platform)}</span></div>
      <div class="bill-row"><span>GST & restaurant charges <small>5% on item total after discount</small></span><span>${rupee(b.gst)}</span></div>
      <div class="bill-total"><span>To pay</span><span>${rupee(b.total)}</span></div>
      ${b.savings ? `<div class="savings">🎉 You're saving ${rupee(b.savings)} on this order</div>` : ''}`;
  }

  function renderCart() {
    const c = getCart();
    const b = computeBill(c);
    const view = $('#view');
    if (!b.lines.length) {
      view.innerHTML = `
        <div class="container page">
          <h1 class="page-title">Your cart</h1>
          <div class="empty">
            <div class="em">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Good food is always cooking. Go ahead, order some yummy items from the menu.</p>
            <a class="btn btn-primary" href="#/home">Browse restaurants</a>
          </div>
        </div>`;
      return;
    }
    const r = R_BY_ID[c.rid];
    const a = activeAddress();
    const sub = b.subtotal;
    view.innerHTML = `
    <div class="container page">
      <a href="#/restaurant/${r.id}" class="back-link">${ICON.back} Back to menu</a>
      <h1 class="page-title">Your cart</h1>
      <div class="two-col">
        <div class="col-main">
          <section class="card">
            <div class="cart-rest">
              ${media(r)}
              <div><h3>${esc(r.name)}</h3><p>${esc(r.area)} · ${r.time}–${r.time + 5} min</p></div>
            </div>
            ${b.lines.map((l) => `
              <div class="line">
                <div class="nm"><span class="line-photo">${imgTag(l.img, l.fb, l.name)}</span><div><strong><span class="vmark ${l.veg ? 'veg' : 'nonveg'}"></span> ${esc(l.name)}</strong>${l.label ? `<small class="line-label">${esc(l.label)}</small>` : ''}<small>${rupee(l.price)} each</small></div></div>
                <div class="qty sm" role="group" aria-label="Quantity for ${esc(l.name)}">
                  <button data-action="line-dec" data-key="${esc(l.key)}" aria-label="Decrease">−</button><span>${l.qty}</span><button data-action="line-inc" data-key="${esc(l.key)}" aria-label="Increase">+</button>
                </div>
                <div class="amt">${rupee(l.total)}</div>
              </div>`).join('')}
            <div class="cart-foot">
              <a class="link-btn" href="#/restaurant/${r.id}">+ Add more items</a>
              <button class="link-btn danger" data-action="clear-cart">Clear cart</button>
            </div>
          </section>

          <section class="card">
            <div class="card-head"><h3>${ICON.tag} Apply coupon</h3>${b.coupon ? `<button class="link-btn danger" data-action="remove-coupon">Remove</button>` : ''}</div>
            <form class="coupon-form" id="coupon-form" novalidate>
              <input class="input" name="code" placeholder="Enter coupon code" autocomplete="off" aria-label="Coupon code" value="${b.coupon ? b.coupon.code : ''}">
              <button class="btn btn-dark" type="submit">Apply</button>
            </form>
            ${couponMsg ? `<div class="msg ${couponMsg.type}" role="status">${couponMsg.type === 'error' ? '⚠️' : '✅'} <span>${esc(couponMsg.text)}</span></div>` : ''}
            <div class="coupon-list">
              ${COUPONS.map((cp) => {
                const applied = b.coupon && b.coupon.code === cp.code;
                const short = cp.min - sub;
                const preview = short <= 0 ? (cp.type === 'delivery' ? DELIVERY_FEE : couponValue(cp, sub)) : 0;
                return `
                <div class="coupon ${applied ? 'applied' : ''} ${short > 0 ? 'locked' : ''}">
                  <span class="c-ic">${ICON.tag}</span>
                  <div class="c-body">
                    <div class="c-code">${cp.code}</div>
                    <div class="c-title">${esc(cp.title)}</div>
                    <div class="c-desc">Minimum item total ${rupee(cp.min)}</div>
                    ${applied ? `<div class="c-ok">✓ Applied — saving ${rupee(b.savings)}</div>`
                      : short > 0 ? `<div class="c-lock">Add ${rupee(short)} more to unlock</div>`
                      : `<div class="c-ok">Save ${rupee(preview)} with this code</div>`}
                  </div>
                  ${applied ? `<button class="btn btn-outline" data-action="remove-coupon">Remove</button>`
                            : `<button class="btn ${short > 0 ? 'btn-outline' : 'btn-primary'}" data-action="apply-coupon" data-code="${cp.code}">Apply</button>`}
                </div>`;
              }).join('')}
            </div>
          </section>
        </div>

        <aside class="col-side">
          <section class="card bill sticky">
            <h3>Bill details</h3>
            ${billRowsHTML(b)}
            <a class="btn btn-primary btn-block btn-lg" href="#/checkout">Proceed to checkout · ${rupee(b.total)}</a>
            ${a ? `<div class="bill-addr">${ICON.pin}<span>Delivering to <b>${esc(a.label)}</b> · ${esc(addrShort(a))}</span></div>` : ''}
          </section>
        </aside>
      </div>
    </div>`;
  }

  /* ---------------- Checkout ---------------- */
  let payMethod = null; // 'cod' | 'upi'
  let placing = false;

  function renderCheckout() {
    const c = getCart();
    const b = computeBill(c);
    if (!b.lines.length) { location.replace('#/cart'); return false; }
    const r = R_BY_ID[c.rid];
    const a = activeAddress();
    $('#view').innerHTML = `
    <div class="container page">
      <a href="#/cart" class="back-link">${ICON.back} Back to cart</a>
      <h1 class="page-title">Checkout</h1>
      <div class="two-col">
        <div class="col-main">
          <section class="card">
            <div class="card-head"><h3><span class="step-num">1</span> Confirm delivery address</h3>${a ? `<button class="btn btn-outline" style="height:38px;font-size:13px" data-action="pick-address">Change</button>` : ''}</div>
            ${a ? `
              <div class="addr-box">
                <span class="pin-lg">${ICON.pin}</span>
                <div>
                  <strong>${esc(a.label)} <span class="tag">Selected</span></strong>
                  <p>${esc(addrLine(a))}</p>
                  <span class="eta">${ICON.clock} Arrives in ${r.time}–${r.time + 5} min</span>
                  <div class="addr-actions">
                    <button class="link-btn" data-action="edit-address" data-id="${esc(a.id)}">Edit this address</button>
                    <button class="link-btn" data-action="new-address">+ Add new address</button>
                  </div>
                </div>
              </div>` : `
              <div class="pay-hint">No delivery address yet. <button class="link-btn" data-action="new-address">Add address</button></div>`}
          </section>

          <section class="card">
            <div class="card-head"><h3><span class="step-num">2</span> Choose payment method</h3></div>
            <div class="pay-opts" role="radiogroup">
              <label class="pay-opt ${payMethod === 'cod' ? 'selected' : ''}">
                <input type="radio" name="pay" value="cod" ${payMethod === 'cod' ? 'checked' : ''}>
                <span class="radio"></span><span class="p-ic">💵</span>
                <span><strong>Cash on Delivery</strong><small>Pay with cash or UPI when your order arrives</small></span>
              </label>
              <label class="pay-opt ${payMethod === 'upi' ? 'selected' : ''}">
                <input type="radio" name="pay" value="upi" ${payMethod === 'upi' ? 'checked' : ''}>
                <span class="radio"></span><span class="p-ic">📱</span>
                <span><strong>UPI / Scan QR</strong><small>GPay, PhonePe, Paytm or any UPI app</small></span>
              </label>
            </div>
            <div class="pay-panel" id="pay-panel"></div>
          </section>
        </div>

        <aside class="col-side">
          <section class="card bill sticky">
            <h3>Order summary</h3>
            <p class="muted" style="font-size:13px;margin:-8px 0 12px">${esc(r.name)}</p>
            <div class="sum-items">
              ${b.lines.map((l) => `<div class="sum-item"><span class="n"><span class="vmark ${l.veg ? 'veg' : 'nonveg'}"></span><span>${esc(l.name)} × ${l.qty}${l.label ? `<small class="sum-label">${esc(l.label)}</small>` : ''}</span></span><span>${rupee(l.total)}</span></div>`).join('')}
            </div>
            ${billRowsHTML(b)}
          </section>
        </aside>
      </div>
    </div>`;
    renderPayPanel();
    return true;
  }

  function renderPayPanel() {
    const panel = $('#pay-panel');
    if (!panel) return;
    const b = computeBill();
    $$('.pay-opt').forEach((el) => el.classList.toggle('selected', $('input', el).value === payMethod));
    if (!payMethod) { panel.innerHTML = `<div class="pay-hint">Select a payment method to continue</div>`; return; }
    if (payMethod === 'cod') {
      panel.innerHTML = `
        <div class="cod-box">
          <p>Keep <b>${rupee(b.total)}</b> ready. You can pay the delivery partner in cash or by UPI at your door.</p>
          <button class="btn btn-primary btn-block btn-lg" data-action="place-order" data-method="cod">Place order · ${rupee(b.total)}</button>
        </div>`;
    } else {
      panel.innerHTML = `
        <div class="qr-box">
          <div class="qr-frame">
            <img src="${QR_IMAGE}?v=${Date.now()}" alt="UPI payment QR code" onerror="this.parentNode.innerHTML='<div class=&quot;qr-missing&quot;><b>QR image not found</b>Put your QR image in the site folder as <code>my-qr.png</code></div>'">
          </div>
          <div class="qr-info">
            <small class="muted">Amount to pay</small>
            <div class="amt">${rupee(b.total)}</div>
            <ol>
              <li>Open any UPI app (GPay, PhonePe, Paytm)</li>
              <li>Scan this QR and pay <b>${rupee(b.total)}</b></li>
              <li>Tap <b>Confirm Payment</b> once it succeeds</li>
            </ol>
            <button class="btn btn-primary btn-block btn-lg" data-action="place-order" data-method="upi">Confirm Payment</button>
            <p class="qr-note">Only tap Confirm after your UPI app shows the payment as successful.</p>
          </div>
        </div>`;
    }
  }

  function placeOrder(method, btn) {
    if (placing) return;
    const c = getCart();
    const b = computeBill(c);
    const a = activeAddress();
    const r = R_BY_ID[c.rid];
    if (!b.lines.length || !r) { showToast('Your cart is empty', 'error'); location.replace('#/cart'); return; }
    if (!a) { showToast('Please add a delivery address first', 'error'); openAddressForm({}); return; }
    if (method !== 'cod' && method !== 'upi') { showToast('Select a payment method', 'error'); return; }

    placing = true;
    if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> ${method === 'upi' ? 'Confirming payment…' : 'Placing order…'}`; }

    setTimeout(() => {
      const now = Date.now();
      const id = 'FDE' + String(now).slice(-6) + String(Math.floor(Math.random() * 900) + 100);
      const order = {
        id,
        rid: r.id,
        restaurant: r.name,
        items: b.lines.map((l) => ({ key: l.key, id: l.id, name: l.name, label: l.label, qty: l.qty, price: l.price, veg: l.veg, total: l.total })),
        bill: { subtotal: b.subtotal, discount: b.discount, coupon: b.coupon ? b.coupon.code : null, delivery: b.delivery, deliveryDiscount: b.deliveryDiscount, platform: b.platform, gst: b.gst, total: b.total, savings: b.savings },
        address: { ...a },
        method,
        placedAt: now,
        etaMin: r.time,
        etaAt: now + (r.time + 5) * 60000,
        ...makeTracking(a, r, now),
      };
      const orders = store.get('orders_' + uk(), []);
      orders.unshift(order);
      store.set('orders_' + uk(), orders.slice(0, 50));
      saveCart(emptyCart());
      couponMsg = null;
      payMethod = null;
      placing = false;
      location.replace('#/order/' + id);
    }, 700);
  }

  /* ---------------- Live tracking (demo: runs at fast-forward speed) ---------------- */
  const TRACK = { prep: 20, out: 75, done: 180 }; // seconds after placing: preparing, out for delivery, delivered
  const RIDERS = ['Ravi Kumar', 'Arjun Singh', 'Mohammed Imran', 'Suresh Yadav', 'Vikram Das', 'Rahul Sharma', 'Sanjay Patel', 'Deepak Nair', 'Aman Verma', 'Karthik R'];
  const CITY_GEO = {
    bengaluru: [12.9716, 77.5946, 'KA'], bangalore: [12.9716, 77.5946, 'KA'], mumbai: [19.076, 72.8777, 'MH'], delhi: [28.6139, 77.209, 'DL'],
    'new delhi': [28.6139, 77.209, 'DL'], kolkata: [22.5726, 88.3639, 'WB'], chennai: [13.0827, 80.2707, 'TN'], hyderabad: [17.385, 78.4867, 'TS'],
    pune: [18.5204, 73.8567, 'MH'], ahmedabad: [23.0225, 72.5714, 'GJ'], jaipur: [26.9124, 75.7873, 'RJ'], lucknow: [26.8467, 80.9462, 'UP'],
    chandigarh: [30.7333, 76.7794, 'CH'], kochi: [9.9312, 76.2673, 'KL'], gurugram: [28.4595, 77.0266, 'HR'], gurgaon: [28.4595, 77.0266, 'HR'],
    noida: [28.5355, 77.391, 'UP'], indore: [22.7196, 75.8577, 'MP'], bhopal: [23.2599, 77.4126, 'MP'], patna: [25.5941, 85.1376, 'BR'],
    bhubaneswar: [20.2961, 85.8245, 'OD'], guwahati: [26.1445, 91.7362, 'AS'], coimbatore: [11.0168, 76.9558, 'TN'], nagpur: [21.1458, 79.0882, 'MH'],
    surat: [21.1702, 72.8311, 'GJ'], visakhapatnam: [17.6868, 83.2185, 'AP'], thiruvananthapuram: [8.5241, 76.9366, 'KL'], mysuru: [12.2958, 76.6394, 'KA'],
    mysore: [12.2958, 76.6394, 'KA'], kanpur: [26.4499, 80.3319, 'UP'], varanasi: [25.3176, 82.9739, 'UP'], dehradun: [30.3165, 78.0322, 'UK'],
    ranchi: [23.3441, 85.3096, 'JH'], raipur: [21.2514, 81.6296, 'CG'], goa: [15.4909, 73.8278, 'GA'], panaji: [15.4909, 73.8278, 'GA'],
    siliguri: [26.7271, 88.3953, 'WB'], durgapur: [23.5204, 87.3119, 'WB'], howrah: [22.5958, 88.2636, 'WB'],
  };
  const hashStr = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

  function makeTracking(a, r, now) {
    const city = String(a.city || '').trim().toLowerCase();
    const cg = CITY_GEO[city];
    let home;
    if (typeof a.lat === 'number' && typeof a.lng === 'number') home = [a.lat, a.lng];
    else {
      const base = cg || CITY_GEO.bengaluru;
      const h = hashStr(a.pincode + a.street);
      home = [base[0] + ((h % 200) - 100) / 4000, base[1] + (((h >> 8) % 200) - 100) / 4000];
    }
    const ang = (hashStr(r.id) % 360) * Math.PI / 180;
    const km = Math.min(Math.max(r.distance, 0.8), 6);
    const dLat = (km / 111) * Math.cos(ang);
    const dLng = (km / (111 * Math.cos(home[0] * Math.PI / 180))) * Math.sin(ang);
    const rest = [home[0] + dLat, home[1] + dLng];
    const ctrl = [(home[0] + rest[0]) / 2 - dLng * 0.25, (home[1] + rest[1]) / 2 + dLat * 0.25];
    const h = hashStr(String(now));
    const st = (cg && cg[2]) || 'KA';
    const L2 = 'ABCDEFGHJKLMNPRSTUVWXYZ';
    return {
      geo: { home, rest, ctrl },
      rider: {
        name: RIDERS[h % RIDERS.length],
        rating: (4.6 + (h % 4) / 10).toFixed(1),
        deliveries: 800 + (h % 4000),
        plate: `${st} ${String(1 + (h % 60)).padStart(2, '0')} ${L2[h % 23]}${L2[(h >> 5) % 23]} ${String(1000 + (h % 9000))}`,
      },
      track: { ...TRACK },
    };
  }

  function orderState(o, now = Date.now()) {
    const t = o.track || TRACK;
    const el = (now - o.placedAt) / 1000;
    let stage = 0;
    if (el >= t.done) stage = 3; else if (el >= t.out) stage = 2; else if (el >= t.prep) stage = 1;
    const ride = stage === 2 ? Math.min(1, (el - t.out) / (t.done - t.out)) : stage === 3 ? 1 : 0;
    const remainMin = stage === 3 ? 0 : Math.max(1, Math.ceil((o.etaMin + 5) * (1 - el / t.done)));
    const bounds = [[0, t.prep], [t.prep, t.out], [t.out, t.done]];
    const frac = stage === 3 ? 1 : Math.min(1, Math.max(0, (el - bounds[stage][0]) / (bounds[stage][1] - bounds[stage][0])));
    return { stage, ride, frac, remainMin, deliveredAt: o.placedAt + t.done * 1000 };
  }
  const STAGE_NAMES = ['Order placed', 'Preparing', 'On the way', 'Delivered'];
  function stageText(o, st) {
    const rider = o.rider ? firstName(o.rider) : 'Your rider';
    return [
      ['Order placed', `Waiting for ${o.restaurant} to accept your order`],
      ['Preparing your food', `${o.restaurant} is cooking your order. ${rider} will pick it up soon.`],
      ['On the way', `${rider} has picked up your order and is heading to you`],
      ['Delivered', `Enjoy your meal! Delivered at ${fmtTime(st.deliveredAt)}`],
    ][st.stage];
  }
  const bez = (g, t) => [
    (1 - t) * (1 - t) * g.rest[0] + 2 * (1 - t) * t * g.ctrl[0] + t * t * g.home[0],
    (1 - t) * (1 - t) * g.rest[1] + 2 * (1 - t) * t * g.ctrl[1] + t * t * g.home[1],
  ];
  const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  let liveTimer = null;
  let mapRef = null;
  function stopLive() {
    if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
    if (mapRef) { try { mapRef.map.remove(); } catch (e) { /* ignore */ } mapRef = null; }
  }

  function initMap(o) {
    const box = $('#track-map');
    if (!box || !o.geo) return;
    const g = o.geo;
    const pts = Array.from({ length: 41 }, (_, i) => bez(g, i / 40));
    if (window.L) {
      try {
        const map = L.map(box, { zoomControl: false, attributionControl: true, scrollWheelZoom: false, dragging: !('ontouchstart' in window) });
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
        }).addTo(map);
        L.control.zoom({ position: 'bottomright' }).addTo(map);
        const pin = (cls, html) => L.divIcon({ className: '', html: `<div class="map-pin ${cls}">${html}</div>`, iconSize: [44, 44], iconAnchor: [22, 22] });
        L.polyline(pts, { color: '#12140f', weight: 4, opacity: 0.85, dashArray: '2 10', lineCap: 'round' }).addTo(map);
        L.marker(g.rest, { icon: pin('rest', '🍽️'), title: o.restaurant }).addTo(map);
        L.marker(g.home, { icon: pin('home', '🏠'), title: 'Your address' }).addTo(map);
        const rider = L.marker(g.rest, { icon: pin('rider', '🛵'), zIndexOffset: 1000 }).addTo(map);
        map.fitBounds(L.latLngBounds(pts).pad(0.35));
        mapRef = { map, rider, kind: 'leaflet' };
        return;
      } catch (e) { /* fall through to the simple map */ }
    }
    // Fallback: simple drawn map (no internet / map library missing)
    const W = 600, H = 320, pad = 50;
    const lats = pts.map((p) => p[0]), lngs = pts.map((p) => p[1]);
    const [a0, a1, b0, b1] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
    const xy = (p) => [pad + ((p[1] - b0) / ((b1 - b0) || 1)) * (W - 2 * pad), H - pad - ((p[0] - a0) / ((a1 - a0) || 1)) * (H - 2 * pad)];
    const d = pts.map((p, i) => (i ? 'L' : 'M') + xy(p).map((n) => n.toFixed(1)).join(' ')).join(' ');
    const [rx, ry] = xy(g.rest), [hx, hy] = xy(g.home);
    box.innerHTML = `<svg class="fallback-map" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-label="Delivery route">
      <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#dfe7d2" stroke-width="1"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="#eef4e4"/><rect width="${W}" height="${H}" fill="url(#grid)"/>
      <path d="M-20 ${H * 0.7} Q ${W * 0.4} ${H * 0.45} ${W + 20} ${H * 0.62}" stroke="#fff" stroke-width="18" fill="none"/>
      <path d="M${W * 0.3} -20 Q ${W * 0.36} ${H * 0.5} ${W * 0.22} ${H + 20}" stroke="#fff" stroke-width="14" fill="none"/>
      <path d="${d}" stroke="#12140f" stroke-width="4" fill="none" stroke-dasharray="2 10" stroke-linecap="round"/>
      <foreignObject x="${rx - 22}" y="${ry - 22}" width="44" height="44"><div class="map-pin rest">🍽️</div></foreignObject>
      <foreignObject x="${hx - 22}" y="${hy - 22}" width="44" height="44"><div class="map-pin home">🏠</div></foreignObject>
      <foreignObject id="svg-rider" x="${rx - 22}" y="${ry - 22}" width="44" height="44"><div class="map-pin rider">🛵</div></foreignObject>
    </svg>`;
    mapRef = { kind: 'svg', xy, map: { remove() {} } };
  }

  function moveRider(o, st) {
    if (!mapRef || !o.geo) return;
    const p = bez(o.geo, ease(st.ride));
    if (mapRef.kind === 'leaflet') mapRef.rider.setLatLng(p);
    else {
      const el = document.getElementById('svg-rider');
      if (el) { const [x, y] = mapRef.xy(p); el.setAttribute('x', x - 22); el.setAttribute('y', y - 22); }
    }
  }

  function trackHeroHTML(o, st) {
    const [title, sub] = stageText(o, st);
    return `<h1>${esc(title)}</h1><p>${esc(sub)}</p>
      <div class="trk-eta">${st.stage === 3 ? `✓ Delivered at ${fmtTime(st.deliveredAt)}` : `Arriving in <b>${st.remainMin} min</b>`}</div>`;
  }
  // Each step's bar fills with real progress: finished steps 100%, current step by elapsed time, later steps 0%
  const stepFill = (st, i) => (st.stage === 3 || i < st.stage ? 100 : i === st.stage ? Math.round(st.frac * 100) : 0);
  const trackStepsHTML = (st) => STAGE_NAMES.map((n, i) => `<div class="${i < st.stage || st.stage === 3 ? 'done' : i === st.stage ? 'now' : ''}"><span class="bar"><i style="width:${stepFill(st, i)}%"></i></span>${n}</div>`).join('');
  function updateStepBars(st) {
    $$('#trk-steps .bar i').forEach((bar, i) => { bar.style.width = stepFill(st, i) + '%'; });
  }
  function riderHTML(o, st) {
    if (!o.rider) return '';
    if (st.stage === 0) return `<div class="rider-card waiting"><span class="rider-av">⏳</span><div><b>Assigning a delivery partner…</b><span>We'll show their details once the restaurant accepts</span></div></div>`;
    const r = o.rider;
    const ini = r.name.split(' ').map((x) => x[0]).join('');
    const note = st.stage === 1 ? 'Heading to the restaurant' : st.stage === 2 ? 'On the way to you' : 'Delivered your order';
    return `<div class="rider-card">
      <span class="rider-av">${esc(ini)}</span>
      <div class="rider-info"><b>${esc(r.name)}</b><span>★ ${r.rating} · ${r.deliveries.toLocaleString('en-IN')} deliveries · <span class="plate">${esc(r.plate)}</span></span><small>${note}</small></div>
      ${st.stage < 3 ? `<div class="rider-actions"><button class="btn btn-outline" data-action="rider-contact">💬 Chat</button><button class="btn btn-primary" data-action="rider-contact">📞 Call</button></div>` : `<span class="pay-badge">Delivered ✓</span>`}
    </div>`;
  }

  /* ---------------- Order tracking page ---------------- */
  function renderOrder(id) {
    const o = getOrders().find((x) => x.id === id);
    const view = $('#view');
    if (!o) {
      view.innerHTML = `<div class="container page"><div class="empty"><div class="em">🧾</div><h3>Order not found</h3><p>We couldn't find this order on this device.</p><a class="btn btn-dark" href="#/home">Back to home</a></div></div>`;
      return;
    }
    const isUpi = o.method === 'upi';
    const st = orderState(o);
    view.innerHTML = `
    <div class="container page">
      <div class="confirm-wrap">
        <a href="#/orders" class="back-link">${ICON.back} All orders</a>
        <section class="confirm-hero trk-hero">
          <div class="trk-top">
            <div class="check-anim">${ICON.check}</div>
            <div class="oid">Order ID: <span id="oid">${esc(o.id)}</span><button data-action="copy-oid" data-id="${esc(o.id)}">Copy</button></div>
          </div>
          <div id="trk-hero">${trackHeroHTML(o, st)}</div>
        </section>

        <div class="card map-card">
          <div id="track-map" class="track-map"></div>
          <div class="map-chip">${isUpi ? '📱 Paid via UPI' : '💵 Cash on Delivery'} · ${rupee(o.bill.total)}</div>
        </div>

        <div class="card" style="margin-top:14px">
          <div class="tracker" id="trk-steps">${trackStepsHTML(st)}</div>
          <div id="trk-rider">${riderHTML(o, st)}</div>
          <p class="demo-note">${ICON.info} Demo: live tracking runs at fast-forward speed, about 3 minutes from order to delivery.</p>
        </div>

        <div class="detail-grid">
          <section class="card">
            <div class="card-head"><h3>Items from ${esc(o.restaurant)}</h3></div>
            <div class="sum-items" style="max-height:none">
              ${o.items.map((l) => `<div class="sum-item"><span class="n"><span class="vmark ${l.veg ? 'veg' : 'nonveg'}"></span><span>${esc(l.name)} × ${l.qty}${l.label ? `<small class="sum-label">${esc(l.label)}</small>` : ''}</span></span><span>${rupee(l.total)}</span></div>`).join('')}
            </div>
            <div class="bill-row"><span>Item total</span><span>${rupee(o.bill.subtotal)}</span></div>
            ${o.bill.discount ? `<div class="bill-row"><span>Coupon (${esc(o.bill.coupon)})</span><span class="neg">−${rupee(o.bill.discount)}</span></div>` : ''}
            <div class="bill-row"><span>Delivery fee</span><span>${o.bill.deliveryDiscount ? `<s>${rupee(o.bill.delivery)}</s><span class="neg">FREE${o.bill.coupon ? ' (' + esc(o.bill.coupon) + ')' : ''}</span>` : rupee(o.bill.delivery)}</span></div>
            <div class="bill-row"><span>Platform fee</span><span>${rupee(o.bill.platform)}</span></div>
            <div class="bill-row"><span>GST & restaurant charges</span><span>${rupee(o.bill.gst)}</span></div>
            <div class="bill-total"><span>${isUpi ? 'Amount paid' : 'Amount payable on delivery'}</span><span>${rupee(o.bill.total)}</span></div>
          </section>

          <section class="card">
            <div class="kv"><span>Order ID</span><span>${esc(o.id)}</span></div>
            <div class="kv"><span>Placed on</span><span>${fmtDate(o.placedAt)}</span></div>
            <div class="kv"><span>Payment method</span><span>${isUpi ? 'UPI / QR (paid)' : 'Cash on Delivery'}</span></div>
            <div class="kv"><span>Deliver to (${esc(o.address.label)})</span><span>${esc(addrLine(o.address))}</span></div>
          </section>

          <div class="row-btns">
            <button class="btn btn-outline btn-lg" data-action="reorder" data-id="${esc(o.id)}">↻ Reorder</button>
            <a class="btn btn-dark btn-lg" href="#/home">Back to home</a>
          </div>
        </div>
      </div>
    </div>`;

    initMap(o);
    moveRider(o, st);
    if (st.stage === 3) return;
    let last = st.stage;
    liveTimer = setInterval(() => {
      if (!$('#trk-hero')) { stopLive(); return; }
      const s2 = orderState(o);
      $('#trk-hero').innerHTML = trackHeroHTML(o, s2);
      if (s2.stage !== last) {
        $('#trk-steps').innerHTML = trackStepsHTML(s2);
        $('#trk-rider').innerHTML = riderHTML(o, s2);
        showToast(['', 'Restaurant accepted — your food is being prepared 👨‍🍳', `${o.rider ? firstName(o.rider) : 'Rider'} picked up your order 🛵`, 'Order delivered. Enjoy your meal! 🎉'][s2.stage]);
        last = s2.stage;
      }
      updateStepBars(s2);
      moveRider(o, s2);
      if (s2.stage === 3) clearInterval(liveTimer);
    }, 1000);
  }

  /* ---------------- My orders ---------------- */
  const getOrders = () => store.get('orders_' + uk(), []);
  function statusPill(o) {
    const st = orderState(o);
    const cls = ['placed', 'prep', 'onway', 'done'][st.stage];
    return `<span class="status-pill ${cls}">${st.stage === 3 ? 'Delivered ✓' : STAGE_NAMES[st.stage] + ' · ' + st.remainMin + ' min'}</span>`;
  }
  function renderOrders() {
    const orders = getOrders();
    const view = $('#view');
    if (!orders.length) {
      view.innerHTML = `<div class="container page"><h1 class="page-title">Your orders</h1>
        <div class="empty"><div class="em">🧾</div><h3>No orders yet</h3><p>Your past and active orders will show up here.</p><a class="btn btn-primary" href="#/home">Order something tasty</a></div></div>`;
      return;
    }
    view.innerHTML = `<div class="container page"><h1 class="page-title">Your orders</h1><div class="orders" id="orders-list"></div></div>`;
    const draw = () => {
      const list = $('#orders-list');
      if (!list) { stopLive(); return; }
      list.innerHTML = orders.map((o) => {
        const r = R_BY_ID[o.rid];
        const active = orderState(o).stage < 3;
        const items = o.items.map((l) => `${l.name} × ${l.qty}`).join(', ');
        return `<article class="order-card ${active ? 'active' : ''}">
          <div class="oc-top">
            ${r ? media(r, 'oc-photo') : '<div class="media oc-photo"></div>'}
            <div class="oc-info"><h3>${esc(o.restaurant)}</h3><p>${r ? esc(r.area) + ' · ' : ''}${fmtDate(o.placedAt)}</p></div>
            ${statusPill(o)}
          </div>
          <p class="oc-items">${esc(items)}</p>
          <div class="oc-foot">
            <div><small>${o.method === 'upi' ? 'Paid via UPI' : 'Cash on Delivery'}</small><b>${rupee(o.bill.total)}</b></div>
            <div class="oc-btns">
              <a class="btn btn-outline" href="#/order/${esc(o.id)}">${active ? '🛵 Track order' : 'View details'}</a>
              <button class="btn btn-dark" data-action="reorder" data-id="${esc(o.id)}">↻ Reorder</button>
            </div>
          </div>
        </article>`;
      }).join('');
    };
    draw();
    if (orders.some((o) => orderState(o).stage < 3)) liveTimer = setInterval(draw, 3000);
  }

  function reorder(id, confirmed) {
    const o = getOrders().find((x) => x.id === id);
    if (!o) return;
    const r = R_BY_ID[o.rid];
    const items = {};
    let missing = 0;
    o.items.forEach((l) => {
      const key = l.key || l.id;
      if (key && validKey(key)) items[key] = (items[key] || 0) + l.qty; else missing++;
    });
    if (!r || !Object.keys(items).length) { showToast('These items are no longer available', 'error'); return; }
    if (!confirmed && cartCount() > 0) {
      openModal(`<div class="confirm-dlg"><div class="ic">↻</div><h2>Replace your cart?</h2>
        <p>Your cart already has items. Reordering from <b>${esc(r.name)}</b> will replace them.</p>
        <div class="row"><button class="btn btn-outline" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="reorder-yes" data-id="${esc(id)}">Replace & reorder</button></div></div>`);
      return;
    }
    saveCart({ rid: r.id, items, coupon: null });
    couponMsg = null;
    showToast(missing ? `Added to cart — ${missing} item(s) unavailable` : 'Items added to your cart');
    location.hash = '#/cart';
  }

  /* ---------------- Address modals ---------------- */
  function openAddressForm({ id = null, required = false } = {}) {
    const book = getBook();
    const ex = id ? book.list.find((x) => x.id === id) : null;
    const v = ex || { label: 'Home', house: '', street: '', landmark: '', city: '', pincode: '' };
    const field = (name, label, ph, extra = '', opt = false) => `
      <div class="field" data-f="${name}">
        <label for="a-${name}">${label}${opt ? ' <span class="opt">(optional)</span>' : ''}</label>
        <input class="input" id="a-${name}" name="${name}" placeholder="${ph}" value="${esc(v[name])}" ${extra}>
        <small class="err"></small>
      </div>`;
    openModal(`
      <div class="modal-head">
        <div>
          <h2>${ex ? 'Edit address' : required ? 'Where should we deliver? 📍' : 'Add a new address'}</h2>
          <p>${required ? 'Add your delivery address to start ordering.' : 'Make sure the details are accurate for a smooth delivery.'}</p>
        </div>
        ${required ? '' : `<button class="x-btn" data-action="close-modal" aria-label="Close">${ICON.x}</button>`}
      </div>
      <form class="form" id="address-form" data-id="${ex ? esc(ex.id) : ''}" data-required="${required ? '1' : ''}" novalidate>
        <button type="button" class="locate-btn" data-action="use-location">
          <span class="locate-ic">◎</span><span><b>Use my current location</b><small>Detect address automatically</small></span>
        </button>
        <div class="locate-msg" id="locate-msg" hidden></div>
        <input type="hidden" name="lat" value="${typeof v.lat === 'number' ? v.lat : ''}">
        <input type="hidden" name="lng" value="${typeof v.lng === 'number' ? v.lng : ''}">
        <div class="field">
          <label>Save as</label>
          <div class="label-chips">
            ${['Home', 'Work', 'Other'].map((l) => `<label><input type="radio" name="label" value="${l}" ${v.label === l ? 'checked' : ''}><span>${{ Home: '🏠', Work: '💼', Other: '📍' }[l]} ${l}</span></label>`).join('')}
          </div>
        </div>
        ${field('house', 'House / Flat No. & Building', 'e.g. Flat 402, Lotus Residency', 'autocomplete="address-line1"')}
        ${field('street', 'Street / Area', 'e.g. 12th Main, Indiranagar', 'autocomplete="address-line2"')}
        ${field('landmark', 'Landmark', 'e.g. Opposite City Mall', '', true)}
        <div class="form-row">
          ${field('city', 'City', 'e.g. Bengaluru', 'autocomplete="address-level2"')}
          ${field('pincode', 'Pincode', '6-digit pincode', 'inputmode="numeric" maxlength="6" autocomplete="postal-code"')}
        </div>
        <button class="btn btn-primary btn-block btn-lg" type="submit">${ex ? 'Update address' : 'Save address & continue'}</button>
      </form>
      ${required ? `<div class="modal-foot"><button class="link-btn" data-action="logout">Not you? Log out</button></div>` : ''}
    `, { dismissable: !required });
  }

  function handleAddressSubmit(form) {
    clearErrs(form);
    const d = {
      label: (form.querySelector('input[name="label"]:checked') || {}).value || 'Home',
      house: val(form, 'house').trim(),
      street: val(form, 'street').trim(),
      landmark: val(form, 'landmark').trim(),
      city: val(form, 'city').trim(),
      pincode: val(form, 'pincode').replace(/\s/g, ''),
    };
    const lat = parseFloat(val(form, 'lat'));
    const lng = parseFloat(val(form, 'lng'));
    if (Number.isFinite(lat) && Number.isFinite(lng)) { d.lat = lat; d.lng = lng; }
    let ok = true;
    if (!d.house) { setErr(form, 'house', 'House / flat number is required'); ok = false; }
    if (d.street.length < 3) { setErr(form, 'street', 'Please enter your street or area'); ok = false; }
    if (d.city.length < 2 || /\d/.test(d.city)) { setErr(form, 'city', 'Please enter a valid city'); ok = false; }
    if (!/^[1-9]\d{5}$/.test(d.pincode)) { setErr(form, 'pincode', 'Enter a valid 6-digit pincode'); ok = false; }
    if (!ok) return focusFirstError(form);

    const book = getBook();
    const id = form.dataset.id;
    if (id) {
      const i = book.list.findIndex((x) => x.id === id);
      if (i >= 0) { const old = { ...book.list[i] }; if (d.lat === undefined) { delete old.lat; delete old.lng; } book.list[i] = { ...old, ...d }; }
      showToast('Address updated');
    } else {
      const na = { id: 'a' + Date.now().toString(36), ...d };
      book.list.push(na);
      book.activeId = na.id;
      showToast(`Delivering to ${d.label}`);
    }
    if (!book.activeId && book.list.length) book.activeId = book.list[0].id;
    saveBook(book);
    closeModal(true);
    render({ keepScroll: true });
  }

  function openAddressPicker() {
    const book = getBook();
    if (!book.list.length) { openAddressForm({ required: true }); return; }
    const active = activeAddress();
    openModal(`
      <div class="modal-head">
        <div><h2>Choose delivery address</h2><p>Select where you want your order delivered.</p></div>
        <button class="x-btn" data-action="close-modal" aria-label="Close">${ICON.x}</button>
      </div>
      <div class="addr-list">
        ${book.list.map((a) => `
          <div class="addr-opt ${active && active.id === a.id ? 'active' : ''}">
            <button class="addr-opt-main" data-action="select-address" data-id="${esc(a.id)}">
              <span class="radio"></span>
              <span><strong>${{ Home: '🏠', Work: '💼', Other: '📍' }[a.label] || '📍'} ${esc(a.label)}</strong><span>${esc(addrLine(a))}</span></span>
            </button>
            <div class="addr-opt-actions">
              <button data-action="edit-address" data-id="${esc(a.id)}" aria-label="Edit address">${ICON.edit}</button>
              <button class="del" data-action="delete-address" data-id="${esc(a.id)}" aria-label="Delete address">${ICON.trash}</button>
            </div>
          </div>`).join('')}
      </div>
      <button class="btn btn-outline btn-block" data-action="new-address">+ Add new address</button>`);
  }

  /* ---------------- Current location ---------------- */
  function useLocation(btn) {
    const form = $('#address-form');
    const msg = $('#locate-msg');
    if (!form || !msg) return;
    const say = (text, type) => { msg.hidden = false; msg.className = 'locate-msg ' + (type || ''); msg.textContent = text; };
    const done = () => { btn.disabled = false; btn.classList.remove('loading'); };
    if (!('geolocation' in navigator)) { say('Your browser does not support location. Please type your address.', 'error'); return; }
    if (window.isSecureContext === false) { say('Location needs a secure (https) page. It will work once the site is hosted, e.g. on GitHub Pages.', 'error'); return; }
    btn.disabled = true; btn.classList.add('loading');
    say('Detecting your location…');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude: lat, longitude: lng } = pos.coords;
      form.elements.namedItem('lat').value = lat;
      form.elements.namedItem('lng').value = lng;
      try {
        const ctrl = new AbortController();
        const to = setTimeout(() => ctrl.abort(), 9000);
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=en`, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
        clearTimeout(to);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const j = await res.json();
        const a = j.address || {};
        const setIf = (name, value) => { const el = form.elements.namedItem(name); if (el && value) { el.value = value; const f = el.closest('.field'); if (f) f.classList.remove('invalid'); } };
        setIf('street', [a.road, a.neighbourhood || a.suburb || a.quarter || a.city_district].filter(Boolean).join(', '));
        setIf('city', a.city || a.town || a.village || a.municipality || a.county || a.state_district);
        const pc = String(a.postcode || '').replace(/\s/g, '');
        if (/^[1-9]\d{5}$/.test(pc)) setIf('pincode', pc);
        if (!val(form, 'house') && a.house_number) setIf('house', a.house_number);
        say('📍 Location found. Check the details and add your flat / house number.', 'success');
        const house = form.elements.namedItem('house');
        if (house && !house.value) house.focus();
      } catch (err) {
        say('Got your location, but couldn\'t look up the street address. Please type it in — your pin will still be used for tracking.', 'error');
      }
      done();
    }, (err) => {
      const m = { 1: 'Location permission was denied. Allow location access in your browser settings, or type your address.', 2: 'Your location is unavailable right now. Please type your address.', 3: 'Finding your location took too long. Try again or type your address.' };
      say(m[err.code] || 'Couldn\'t get your location. Please type your address.', 'error');
      done();
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }

  /* ---------------- Modal & toast ---------------- */
  let modalDismissable = true;
  function openModal(html, { dismissable = true } = {}) {
    modalDismissable = dismissable;
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-overlay" data-overlay><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    lockScroll();
    const ov = root.firstElementChild;
    requestAnimationFrame(() => ov.classList.add('show'));
    setTimeout(() => {
      const f = $('.modal input.input', root) || $('.modal button', root);
      if (f && window.matchMedia('(min-width: 701px)').matches) f.focus();
    }, 60);
  }
  function closeModal(force) {
    if (!force && !modalDismissable) return;
    const root = $('#modal-root');
    if (root) root.innerHTML = '';
    unlockScroll();
    modalDismissable = true;
  }

  /* Freeze the page behind a modal. overflow:hidden alone doesn't stop
     iOS Safari from scrolling the page underneath, so pin the body in place. */
  let lockedY = null;
  function lockScroll() {
    const b = document.body;
    b.classList.add('modal-open');
    if (lockedY !== null || !window.matchMedia('(max-width: 900px), (pointer: coarse)').matches) return;
    lockedY = window.scrollY;
    b.style.position = 'fixed';
    b.style.top = `-${lockedY}px`;
    b.style.left = '0';
    b.style.right = '0';
  }
  function unlockScroll() {
    if (lockedY === null) { document.body.classList.remove('modal-open'); return; }
    const b = document.body;
    b.classList.remove('modal-open');
    b.style.position = b.style.top = b.style.left = b.style.right = '';
    const y = lockedY;
    lockedY = null;
    window.scrollTo(0, y);
  }

  function showToast(msg, type = 'info') {
    const root = $('#toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = msg;
    root.appendChild(el);
    while (root.children.length > 2) root.firstElementChild.remove();
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 2800);
  }

  /* ---------------- Events ---------------- */
  document.addEventListener('click', (e) => {
    // close search dropdown on outside click
    if (!e.target.closest('.search-wrap')) { const d = $('#search-drop'); if (d) d.hidden = true; }

    if (e.target.matches('[data-overlay]')) { closeModal(); return; }

    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;
    const id = el.dataset.id;

    switch (act) {
      case 'auth-tab': authTab = el.dataset.tab; stopOtpTimer(); renderAuth(); break;
      case 'login-mode': loginMode = el.dataset.mode; stopOtpTimer(); renderAuth(); break;
      case 'otp-change': stopOtpTimer(); otp.step = 'phone'; renderAuth(); break;
      case 'otp-resend': otp.resendAt = Date.now() + 30000; startOtpTimer(); showToast(`OTP resent to ${fmtPhone(otp.phone)} (demo OTP: ${DEMO_OTP})`); break;
      case 'toggle-pass': {
        const inp = el.parentNode.querySelector('input');
        inp.type = inp.type === 'password' ? 'text' : 'password';
        el.setAttribute('aria-label', inp.type === 'password' ? 'Show password' : 'Hide password');
        break;
      }
      case 'demo-login': demoLogin(); break;
      case 'logout': logout(); break;

      case 'pick-address': openAddressPicker(); break;
      case 'use-location': useLocation(el); break;
      case 'new-address': openAddressForm({}); break;
      case 'edit-address': openAddressForm({ id }); break;
      case 'select-address': {
        const book = getBook();
        book.activeId = id;
        saveBook(book);
        const a = book.list.find((x) => x.id === id);
        closeModal(true);
        render({ keepScroll: true });
        if (a) showToast(`Delivering to ${a.label}: ${addrShort(a)}`);
        break;
      }
      case 'delete-address': {
        const book = getBook();
        if (book.list.length <= 1) { showToast('You need at least one saved address', 'error'); break; }
        book.list = book.list.filter((x) => x.id !== id);
        if (book.activeId === id) book.activeId = book.list[0].id;
        saveBook(book);
        showToast('Address deleted');
        render({ keepScroll: true });
        openAddressPicker();
        break;
      }
      case 'close-modal': closeModal(); break;

      case 'cat':
        homeState.cat = el.dataset.cat;
        $('#cats').innerHTML = catsHTML();
        updateHomeResults();
        break;
      case 'filter': {
        const f = el.dataset.filter;
        if (homeState.filters.has(f)) homeState.filters.delete(f); else homeState.filters.add(f);
        $('#filters').innerHTML = filtersHTML();
        updateHomeResults();
        break;
      }
      case 'clear-search': {
        homeState.q = '';
        const s = $('#search');
        if (s) { s.value = ''; s.focus(); }
        updateHomeResults();
        break;
      }
      case 'reset-home':
        homeState = { q: '', cat: 'all', filters: new Set() };
        renderHome();
        break;

      case 'add': e.preventDefault(); menuAdd(id); break;
      case 'inc': e.preventDefault(); menuInc(id); break;
      case 'dec': e.preventDefault(); menuDec(id); break;
      case 'line-inc': changeQty(el.dataset.key, 1); break;
      case 'line-dec': changeQty(el.dataset.key, -1); break;
      case 'cz-new': closeModal(true); openCustomise(id); break;
      case 'cz-repeat': closeModal(true); changeQty(el.dataset.key, 1); break;
      case 'cz-inc': if (cz && cz.qty < MAX_QTY) { cz.qty++; czRefresh(); } break;
      case 'cz-dec': if (cz && cz.qty > 1) { cz.qty--; czRefresh(); } break;
      case 'confirm-replace': {
        const pr = pendingReplace;
        pendingReplace = null;
        closeModal(true);
        const meta = pr && ITEM_BY_ID[pr.itemId];
        if (!meta) break;
        couponMsg = null;
        if (pr.sheet) {
          saveCart(emptyCart());
          afterCartChange();
          openCustomise(pr.itemId);
          break;
        }
        saveCart({ rid: meta.r.id, items: { [pr.key]: pr.qty || 1 }, coupon: null });
        showToast(`Cart cleared. ${meta.item.name} added`);
        afterCartChange(true);
        break;
      }
      case 'clear-cart':
        saveCart(emptyCart());
        couponMsg = null;
        showToast('Cart cleared');
        afterCartChange();
        break;
      case 'scroll-to': {
        const t = document.getElementById(el.dataset.target);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      }

      case 'apply-coupon': {
        const code = el.dataset.code;
        if (el.dataset.from === 'home') {
          if (!cartCount()) { showToast(`Add items to your cart to use ${code}`); break; }
          const ok = applyCoupon(code);
          showToast(ok ? `${code} applied` : `${code} couldn't be applied — see cart`, ok ? 'info' : 'error');
          location.hash = '#/cart';
          break;
        }
        const ok = applyCoupon(code);
        if (ok) showToast(`${code} applied`);
        renderCart();
        updateHeaderCart();
        break;
      }
      case 'remove-coupon':
        removeCoupon();
        showToast('Coupon removed');
        renderCart();
        break;

      case 'reorder': reorder(id); break;
      case 'reorder-yes': closeModal(true); reorder(id, true); break;
      case 'rider-contact': showToast('Calling and chat are disabled in this demo'); break;
      case 'place-order': placeOrder(el.dataset.method, el); break;
      case 'copy-oid': {
        const t = el.dataset.id;
        const done = () => { el.textContent = 'Copied'; setTimeout(() => { el.textContent = 'Copy'; }, 1500); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, () => showToast('Copy failed — select the ID manually', 'error'));
        else {
          try { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }
          catch (err) { showToast('Copy failed — select the ID manually', 'error'); }
        }
        break;
      }
      default: break;
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (!(f instanceof HTMLFormElement)) return;
    e.preventDefault();
    if (f.id === 'login-form') handleLogin(f);
    else if (f.id === 'otp-phone-form') handleOtpPhone(f);
    else if (f.id === 'otp-code-form') handleOtpCode(f);
    else if (f.id === 'otp-profile-form') handleOtpProfile(f);
    else if (f.id === 'signup-form') handleSignup(f);
    else if (f.id === 'address-form') handleAddressSubmit(f);
    else if (f.id === 'cz-form') czSubmit();
    else if (f.id === 'coupon-form') {
      const ok = applyCoupon(val(f, 'code'));
      if (ok) showToast('Coupon applied');
      renderCart();
    }
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.classList && t.classList.contains('otp-box')) {
      const digits = t.value.replace(/\D/g, '');
      const boxes = $$('.otp-box');
      const i = Number(t.dataset.i);
      if (digits.length > 1) { // pasted or autofilled code
        digits.slice(0, 4 - i).split('').forEach((d, k) => { boxes[i + k].value = d; });
      } else t.value = digits;
      const next = boxes.find((b) => !b.value);
      if (next && digits) next.focus();
      const f = t.closest('.field'); if (f) f.classList.remove('invalid');
      if (boxes.every((b) => b.value)) handleOtpCode(t.form);
      return;
    }
    if (t.id === 'search') { homeState.q = t.value; updateHomeResults(true); }
    else if (t.id === 'menu-search') {
      menuState.q = t.value;
      const r = R_BY_ID[parseRoute().parts[1]];
      if (r) renderMenuSections(r);
    } else if (t.closest && t.closest('.field.invalid')) {
      const f = t.closest('.field'); f.classList.remove('invalid');
    }
  });

  document.addEventListener('focusin', (e) => {
    if (e.target.id === 'search' && homeState.q) renderSearchDrop(true);
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'veg-only') {
      menuState.veg = t.checked;
      const r = R_BY_ID[parseRoute().parts[1]];
      if (r) renderMenuSections(r);
    } else if (t.dataset && t.dataset.g && t.closest('#cz-form')) {
      czRefresh();
    } else if (t.name === 'pay') {
      payMethod = t.value;
      renderPayPanel();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && e.target.classList && e.target.classList.contains('otp-box') && !e.target.value) {
      const prev = $$('.otp-box')[Number(e.target.dataset.i) - 1];
      if (prev) { prev.value = ''; prev.focus(); e.preventDefault(); }
      return;
    }
    if (e.key === 'Escape') {
      const d = $('#search-drop');
      if (d && !d.hidden) { d.hidden = true; return; }
      if ($('#modal-root').children.length) closeModal();
    }
    if (e.key === 'Enter' && e.target.id === 'search') {
      const d = $('#search-drop');
      if (d) d.hidden = true;
      const list = $('#rest-list');
      if (list) list.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // keep other tabs in sync (e.g., logout in one tab)
  window.addEventListener('storage', (e) => {
    if (e.key && e.key.indexOf('foodie_') === 0) render({ keepScroll: true });
  });

  window.addEventListener('hashchange', () => render());
  render();
})();
