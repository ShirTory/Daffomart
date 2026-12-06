/* DaffoMart - firebase-api.js : replaces the PHP API. Same DM.api(method, path, body) calls, but data lives in Firebase (Firestore + Auth). */
(function () {
  var C = window.FIREBASE_CONFIG;
  if (!C || !C.apiKey || /YOUR_/.test(C.apiKey)) { DM.api = function () { return Promise.reject(new Error('Firebase is not set up yet. Fill site/assets/js/firebase-config.js')); }; return; }
  firebase.initializeApp(C);
  var db = firebase.firestore(), auth = firebase.auth(), FV = firebase.firestore.FieldValue, USER = null;
  var ready = new Promise(function (res) { auth.onAuthStateChanged(function (u) { USER = u; res(); }); });
  var now = function () { return new Date().toISOString(); };
  var nid = function () { var a = new Uint8Array(8); crypto.getRandomValues(a); return Array.from(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); };
  var E = function (s, m) { var e = new Error(m); e.status = s; return e; };
  var clean = function (o) { return JSON.parse(JSON.stringify(o)); };
  var col = function (n) { return db.collection(n); };
  var need = function () { if (!USER) throw E(401, 'Please sign in'); };
  var slug = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var cache = {}; function bust() { cache = {}; }
  function list(n, pub) { var q = col(n); if (pub && !USER) q = q.where('active', '==', true); return q.get().then(function (s) { return s.docs.map(function (d) { return d.data(); }); }); }
  function one(n, id) { return col(n).doc(id).get().then(function (d) { return d.exists ? d.data() : null; }); }
  function put(n, o) { return col(n).doc(o.id).set(clean(o)).then(function () { bust(); return o; }); }
  function audit(a, t, d) { if (USER) col('audit_logs').doc(nid()).set({ id: nid(), at: now(), actor: USER.email, action: a, target: t || '', detail: d || '' }).catch(function () {}); }
  function cached(k, fn) { if (!cache[k]) cache[k] = fn(); return cache[k]; }

  /* ---------- settings, zones, payment options ---------- */
  var DEF = { storeName: 'DaffoMart', tagline: 'Your Daily Needs, Our Priority', phone: '+8801718794137', whatsapp: '8801734130206', email: 'hello.daffomart@gmail.com', address: 'Dhaka, Bangladesh', facebook: 'https://www.facebook.com/profile.php?id=61595537668033',
    announcement: 'Free delivery on orders above ৳500 · Cash on delivery', deliveryInside: 30, deliveryOutside: 120, freeDeliveryOver: 500, serviceCharge: 0, hours: 'Every day, 24/7', mapUrl: '', minOrder: 0, logo: '', footerText: 'Grocery, medicine and food delivery for university areas, even at night.',
    heroTitle: 'Grocery, Medicine & Food.\nOne Platform. Even at Night.', heroSubtitle: '', heroCta: 'Order Now',
    features: [], payCod: true, payBkash: false, bkashNumber: '', payNagad: false, nagadNumber: '', payOnline: false, payInstructions: 'Send the total using “Send Money”, then enter the Transaction ID (TrxID) at checkout.',
    showMedicine: true, medicineTitle: 'Medicine & Healthcare', medicineSubtitle: 'Trusted medicines and health products, delivered fast.',
    homeSections: ['hero', 'categories', 'best', 'daily', 'fresh', 'household', 'offers', 'sale', 'medicine', 'new', 'buyAgain'].map(function (id) { return { id: id, visible: true }; }),
    homeDailyTitle: 'Daily Essentials', homeFreshTitle: 'Fresh Food & Grocery', homeHouseholdTitle: 'Household Essentials', homeBestTitle: 'Best Sellers',
    labelRules: { showBestSeller: true, bestSellerMinSold: 5, showNewArrival: true, newArrivalDays: 14, showOffer: true, showOutOfStock: true },
    emptyStateTitle: 'No products found', emptyStateText: 'Try a different search or category.', emptyStateIcon: '🔍',
    returnPolicy: 'Unopened items can be returned within 24 hours of delivery with proof of purchase.', exchangePolicy: 'Damaged or wrong items can be exchanged within 24 hours.',
    primaryColor: '#1E4FBF', accentColor: '#FF7A1A', supportCallLabel: 'Call Now', supportWaLabel: 'WhatsApp', showSupportCall: true, showSupportWa: true, metaPixelId: '1417193791468532',
    invoiceFooter: 'Thank you for shopping with DaffoMart.', courierOutsideNote: 'Outside Dhaka: delivery via courier partners.',
    medicineNotice: 'Prescription (Rx) medicines are delivered only after our pharmacist confirms your prescription by phone.' };
  var ZONES = [{ id: 'inside', name: 'Inside Dhaka', charge: 30, freeOver: 500, eta: 'Same day', active: true, sortOrder: 1 }, { id: 'outside', name: 'Outside Dhaka', charge: 120, freeOver: 0, eta: '1–3 days', active: true, sortOrder: 2, viaCourier: true }];
  var CATS = [['veg', 'Vegetables', '🥦', 'grocery'], ['fruit', 'Fruits', '🍎', 'grocery'], ['meat', 'Fish & Meat', '🐟', 'grocery'], ['dairy', 'Dairy & Eggs', '🥛', 'grocery'], ['grocery', 'Groceries', '🍚', 'grocery'], ['snacks', 'Snacks', '🍪', 'grocery'], ['food', 'Restaurant Food', '🍔', 'grocery'], ['med-otc', 'Medicine (OTC)', '💊', 'medicine'], ['med-health', 'Healthcare', '🩺', 'medicine']];
  function settings() { return cached('settings', function () { return one('settings', 'store').then(function (s) { var o = Object.assign({}, DEF, s || {}); o.id = 'store'; return o; }); }); }
  function zones(all) { return list('zones', !all).then(function (z) { if (!z.length && !all) z = ZONES; return z.sort(function (a, b) { return (a.sortOrder || 0) - (b.sortOrder || 0); }); }); }
  function payOptions(s) {
    return list('payment_methods', true).catch(function () { return []; }).then(function (cu) {
      var o = []; if (s.payCod) o.push({ id: 'cod', label: 'Cash on delivery', hint: 'Pay in cash when you receive your order.' });
      if (s.payBkash && s.bkashNumber) o.push({ id: 'bkash', label: 'bKash', hint: 'Send money, then enter the TrxID.', number: s.bkashNumber });
      if (s.payNagad && s.nagadNumber) o.push({ id: 'nagad', label: 'Nagad', hint: 'Send money, then enter the TrxID.', number: s.nagadNumber });
      if (s.payOnline) o.push({ id: 'online', label: 'Online payment', hint: 'Coming soon.', disabled: true });
      cu.sort(function (a, b) { return (a.sortOrder || 0) - (b.sortOrder || 0); }).forEach(function (m) { o.push({ id: m.id, label: m.label, hint: m.hint || 'Send money, then enter the TrxID.', number: m.number, icon: m.icon || '💳', requireTrx: m.requireTrx !== false }); });
      return clean(o);
    });
  }
  function seed() {
    return one('settings', 'store').then(function (s) {
      if (s) return; var b = db.batch(); b.set(col('settings').doc('store'), clean(DEF));
      ZONES.forEach(function (z) { b.set(col('zones').doc(z.id), z); });
      CATS.forEach(function (c, i) { b.set(col('categories').doc(c[0]), { id: c[0], name: c[1], slug: c[0], emoji: c[2], kind: c[3], active: true, sortOrder: i + 1 }); });
      return b.commit().then(bust);
    }).catch(function () {});
  }
  var live = function (o) { var t = new Date().toISOString().slice(0, 10); return o.active && (!o.startsAt || o.startsAt <= t) && (!o.endsAt || o.endsAt >= t); };
  function coupon(code, sub) {
    code = String(code || '').trim().toUpperCase();
    return list('offers', true).then(function (all) {
      var o = all.filter(function (x) { return x.code && x.code === code && live(x); })[0];
      if (!o) throw E(400, 'This coupon code is invalid or has expired');
      if (sub < (o.minOrder || 0)) throw E(400, 'Add items worth ৳' + o.minOrder + ' or more to use this coupon');
      var raw = o.discountType === 'percent' ? Math.round(sub * o.discountValue / 100) : o.discountValue;
      return { offer: o, discount: Math.max(0, Math.min(raw, sub)) };
    });
  }

  /* ---------- products ---------- */
  function products() { return cached('products' + (USER ? 'A' : ''), function () { return list('products', true).then(function (l) { return USER ? col('costs').get().then(function (s) { var m = {}; s.docs.forEach(function (d) { m[d.id] = d.data().cost; }); l.forEach(function (p) { if (m[p.id] != null) p.cost = m[p.id]; }); return l; }).catch(function () { return l; }) : l; }); }); }
  var vlabel = function (v) { return [v.size, v.weight, v.color].filter(Boolean).join(' / '); };
  var roll = function (vs) { var st = 0, b = null; vs.forEach(function (v) { st += Math.max(0, v.stock | 0); if (!b || v.price < b.price) b = v; }); var r = { price: b.price, stock: st }; if (b.oldPrice > b.price) r.oldPrice = b.oldPrice; return r; };
  function normV(a) { return (a || []).map(function (r) { var v = { id: r.id ? String(r.id) : nid(), price: +r.price || 0, stock: Math.max(0, Math.floor(+r.stock || 0)) }; ['size', 'weight', 'color', 'colorHex', 'sku'].forEach(function (k) { if (r[k] && String(r[k]).trim()) v[k] = String(r[k]).trim(); }); if (+r.oldPrice > v.price) v.oldPrice = +r.oldPrice; return vlabel(v) ? v : null; }).filter(Boolean); }
  function saveProduct(d, prev) {
    return products().then(function (all) {
      var id = prev ? prev.id : nid(), r = Object.assign({}, prev || {}, d), vs = normV(d.variants);
      ['price', 'oldPrice', 'stock'].forEach(function (k) { if (r[k] === '' || r[k] == null) delete r[k]; else r[k] = +r[k]; });
      if (vs.length) { Object.assign(r, roll(vs)); r.variants = vs; } else delete r.variants;
      var sku = String(r.sku || '').trim().toUpperCase(); r.sku = sku;
      if (sku && all.some(function (p) { return p.id !== id && String(p.sku || '').toUpperCase() === sku; })) throw E(409, 'SKU "' + sku + '" is already used by another product');
      var base = slug(d.slug || d.name) || id, s = base, n = 2; while (all.some(function (p) { return p.id !== id && p.slug === s; })) s = base + '-' + n++;
      r.slug = s; r.id = id; r.images = (r.images || []).filter(Boolean); r.sold = prev ? prev.sold || 0 : 0; r.createdAt = prev ? prev.createdAt : now(); r.updatedAt = now();
      var cost = r.cost; delete r.cost; if (r.active == null) r.active = true;
      return Promise.all([put('products', r), cost != null && cost !== '' ? col('costs').doc(id).set({ cost: +cost }) : Promise.resolve()]).then(function () { audit(prev ? 'product.update' : 'product.create', id); return r; });
    });
  }
  function productList(q) {
    return products().then(function (list) {
      var g = function (k) { return q.get(k) || ''; }, ids = g('ids').split(',').filter(Boolean), t = g('q').toLowerCase(), cat = g('cat'), mx = +g('max'), mn = +g('min');
      if (ids.length) list = list.filter(function (p) { return ids.indexOf(p.id) >= 0; });
      if (t) list = list.filter(function (p) { return (p.name || '').toLowerCase().indexOf(t) >= 0 || (p.description || '').toLowerCase().indexOf(t) >= 0; });
      if (cat) list = list.filter(function (p) { return p.categoryId === cat; });
      if (mx) list = list.filter(function (p) { return p.price <= mx; }); if (mn) list = list.filter(function (p) { return p.price >= mn; });
      if (g('featured')) list = list.filter(function (p) { return p.featured; }); if (g('sale')) list = list.filter(function (p) { return p.oldPrice && p.oldPrice > p.price; });
      var S = { price_asc: function (a, b) { return a.price - b.price; }, price_desc: function (a, b) { return b.price - a.price; }, popular: function (a, b) { return (b.sold || 0) - (a.sold || 0); }, newest: function (a, b) { return (b.createdAt || '') < (a.createdAt || '') ? -1 : 1; } };
      list = list.slice().sort(S[g('sort')] || S.newest); var lim = Math.min(Math.max(+g('limit') || 100, 1), 500), pg = Math.max(+g('page') || 1, 1);
      return { items: list.slice((pg - 1) * lim, pg * lim), total: list.length, page: pg, limit: lim };
    });
  }

  /* ---------- stock moves (shared by order create / cancel / status change) ---------- */
  function move(p, i, delta) {   // delta<0 takes stock, >0 gives it back; returns the changed fields
    var sold = Math.max(0, (p.sold || 0) - delta);
    if (i.variantId && p.variants) { var vs = p.variants.map(function (v) { return v.id === i.variantId ? Object.assign({}, v, { stock: Math.max(0, v.stock + delta) }) : v; }); return { variants: vs, stock: roll(vs).stock, sold: sold, updatedAt: now() }; }
    return { stock: Math.max(0, (p.stock || 0) + delta), sold: sold, updatedAt: now() };
  }
  function moveStock(tx, items, sign) {   // reads then writes; groups lines of the same product
    var ids = items.map(function (i) { return i.id; }).filter(function (v, k, a) { return a.indexOf(v) === k; });
    return Promise.all(ids.map(function (id) { return tx.get(col('products').doc(id)); })).then(function (snaps) {
      snaps.forEach(function (s) { if (!s.exists) return; var p = s.data(); items.filter(function (i) { return i.id === p.id; }).forEach(function (i) { p = Object.assign({}, p, move(p, i, sign * i.qty)); }); tx.update(s.ref, { stock: p.stock, sold: p.sold, updatedAt: p.updatedAt, variants: p.variants || FV.delete() }); });
    });
  }

  /* ---------- orders ---------- */
  var ORDER_NO = function () { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 7; i++) s += a[Math.floor(Math.random() * a.length)]; return 'DM-' + s; };
  var pub = function (o) { o = Object.assign({}, o); delete o.createdTs; return o; };
  function createOrder(d) {
    var phone = DM.normPhone(d.phone), items = d.items || [];
    if (!/^01[3-9][0-9]{8}$/.test(phone)) throw E(400, 'Enter a valid mobile number (01XXXXXXXXX)');
    if (!d.name || d.name.trim().length < 2) throw E(400, 'Enter your full name'); if (!d.address || d.address.trim().length < 8) throw E(400, 'Enter your full address');
    if (!items.length) throw E(400, 'Your cart is empty');
    var key = d.idempotencyKey && /^[A-Za-z0-9_-]{16,64}$/.test(d.idempotencyKey) ? d.idempotencyKey : nid() + nid();
    return Promise.all([settings(), zones(), list('products', true)]).then(function (r) {
      var S = r[0], zone = r[1].filter(function (z) { return z.id === d.zone; })[0], pm = {}; r[2].forEach(function (p) { pm[p.id] = p; });
      if (!zone) throw E(400, 'Please choose a valid delivery area');
      var lines = {}; items.forEach(function (l) { var k = l.id + '~' + (l.variantId || ''); if (lines[k]) lines[k].qty += l.qty; else lines[k] = { id: l.id, variantId: l.variantId || '', qty: Math.min(100, Math.max(1, l.qty | 0)) }; });
      var out = [], hasRx = false;
      Object.keys(lines).forEach(function (k) {
        var l = lines[k], p = pm[l.id]; if (!p) throw E(400, 'A product in your cart is no longer available. Please review your cart.');
        var price = p.price, unit = p.unit, vf = {};
        if (p.variants && p.variants.length) { var v = p.variants.filter(function (x) { return x.id === l.variantId; })[0]; if (!v) throw E(400, 'Please choose an option for ' + p.name); if (v.stock < l.qty) throw E(409, 'Only ' + v.stock + ' of ' + p.name + ' (' + vlabel(v) + ') left'); price = v.price; unit = vlabel(v); vf = { variantId: v.id, variantLabel: vlabel(v) }; }
        else if (p.stock < l.qty) throw E(409, p.stock <= 0 ? p.name + ' is out of stock' : 'Only ' + p.stock + ' of ' + p.name + ' left in stock');
        if (p.prescriptionRequired) hasRx = true;
        out.push(Object.assign({ id: p.id, name: p.name, unit: unit || '', price: price, qty: l.qty, image: (p.images && p.images[0]) || p.image || null, emoji: p.emoji || null }, vf));
      });
      var sub = out.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
      return (d.couponCode ? coupon(d.couponCode, sub) : Promise.resolve(null)).then(function (c) {
        var disc = c ? c.discount : 0; if (S.minOrder > 0 && sub < S.minOrder) throw E(400, 'Minimum order amount is ৳' + S.minOrder);
        var delivery = zone.freeOver > 0 && sub - disc >= zone.freeOver ? 0 : zone.charge, sc = Math.max(0, +S.serviceCharge || 0);
        return payOptions(S).then(function (po) {
          var opt = po.filter(function (x) { return x.id === d.payment; })[0]; if (!opt || opt.disabled) throw E(400, 'This payment method is not available. Please choose another one.');
          var manual = ['bkash', 'nagad'].indexOf(d.payment) >= 0 || (['cod', 'online'].indexOf(d.payment) < 0 && opt.requireTrx !== false), from = DM.normPhone(d.paymentFrom);
          if (manual) { if (!d.paymentRef || d.paymentRef.length < 6) throw E(400, 'Enter the Transaction ID (TrxID) of your payment'); if (!/^01[3-9][0-9]{8}$/.test(from)) throw E(400, 'Enter the mobile number you paid from (01XXXXXXXXX)'); }
          var no = ORDER_NO(), id = phone + '_' + no, t = now();
          var o = { id: id, orderNo: no, customerId: phone, name: d.name.trim(), phone: phone, address: d.address.trim(), zone: zone.id, zoneName: zone.name, payment: d.payment, paymentStatus: manual ? 'pending' : 'unpaid', note: d.note || '', items: out, subtotal: sub, delivery: delivery, serviceCharge: sc, discount: disc, total: sub - disc + delivery + sc, status: 'pending', createdAt: t, updatedAt: t };
          if (hasRx) o.hasRx = true; if (c) o.couponCode = c.offer.code; if (manual) { o.paymentRef = d.paymentRef.toUpperCase(); o.paymentFrom = from; } if (d.lat != null && d.lng != null) { o.lat = d.lat; o.lng = d.lng; }
          var idem = col('idem').doc(key);
          return db.runTransaction(function (tx) {
            return tx.get(idem).then(function (is) {
              if (is.exists) return tx.get(col('orders').doc(is.data().orderId)).then(function (s) { return s.data(); });
              return moveStock(tx, out, -1).then(function () {
                tx.set(col('orders').doc(id), Object.assign(clean(o), { createdTs: firebase.firestore.Timestamp.now() })); tx.set(idem, { orderId: id, createdAt: t });
                tx.set(col('phoneIdx').doc(phone), { nos: FV.arrayUnion(no) }, { merge: true }); return o;
              });
            });
          }).then(function (r) { bust(); return pub(r); });
        });
      });
    });
  }
  function setStatus(id, status) {
    var RELEASE = ['cancelled', 'returned'], ref = col('orders').doc(id);
    return db.runTransaction(function (tx) {
      return tx.get(ref).then(function (s) {
        if (!s.exists) throw E(404, 'Order not found'); var cur = s.data(), t = now(), next = Object.assign({}, cur, { status: status, updatedAt: t }), sign = 0;
        if (status === 'delivered' && cur.status !== 'delivered') next.deliveredAt = t; if (status === 'delivered' && cur.payment === 'cod') next.paymentStatus = 'paid';
        if (RELEASE.indexOf(status) >= 0 && !cur.stockRestored) { next.stockRestored = true; sign = 1; } else if (RELEASE.indexOf(status) < 0 && cur.stockRestored) { next.stockRestored = false; sign = -1; }
        return (sign ? moveStock(tx, cur.items, sign) : Promise.resolve()).then(function () {
          var ch = {}; Object.keys(next).forEach(function (k) { if (JSON.stringify(next[k]) !== JSON.stringify(cur[k])) ch[k] = next[k]; }); tx.update(ref, clean(ch)); return pub(next);
        });
      });
    }).then(function (o) { bust(); return o; });
  }
  function findOrder(no, phone) { no = String(no || '').toUpperCase(); phone = DM.normPhone(phone); if (!no || !phone) throw E(400, 'Enter your order number and phone number'); return one('orders', phone + '_' + no).then(function (o) { if (!o) throw E(404, 'No order found with these details'); return o; }); }
  function patchOrder(id, d) {
    var p = Promise.resolve();
    if (d.riderId != null) p = p.then(function () { return d.riderId === '' ? col('orders').doc(id).update({ riderId: '', riderName: '', riderPhone: '', updatedAt: now() }) : one('riders', d.riderId).then(function (r) { if (!r) throw E(404, 'Rider not found'); return col('orders').doc(id).update({ riderId: r.id, riderName: r.name, riderPhone: r.phone, status: 'assigned', updatedAt: now() }); }); });
    if (d.courierId != null || d.trackingNo != null) p = p.then(function () { return Promise.all([one('orders', id), d.courierId ? one('couriers', d.courierId) : Promise.resolve(null)]).then(function (r) {
      var o = r[0], c = r[1], u = { updatedAt: now() }; if (d.courierId === '') Object.assign(u, { courierId: null, courierName: null, trackingNo: null, courierUrl: null });
      if (c) Object.assign(u, { courierId: c.id, courierName: c.name }); var cc = c || (o.courierId ? { trackingUrl: o.courierUrl } : null), tn = d.trackingNo != null ? String(d.trackingNo).trim() : (o.trackingNo || '');
      if (c || o.courierId) { u.trackingNo = tn || null; if (c) u.courierUrl = c.trackingUrl && tn ? (c.trackingUrl.indexOf('{tracking}') >= 0 ? c.trackingUrl.replace('{tracking}', encodeURIComponent(tn)) : c.trackingUrl) : null; if (tn && !o.trackingNo && ['pending', 'confirmed', 'processing', 'assigned'].indexOf(o.status) >= 0) u.status = 'on_the_way'; }
      return col('orders').doc(id).update(clean(u)); }); });
    if (d.status != null) p = p.then(function () { return setStatus(id, d.status); });
    if (d.paymentStatus != null) p = p.then(function () { return col('orders').doc(id).update({ paymentStatus: d.paymentStatus, updatedAt: now() }); });
    return p.then(function () { bust(); audit('order.update', id, JSON.stringify(d)); return one('orders', id); }).then(pub);
  }

  /* ---------- dashboard, customers, inventory ---------- */
  var dkey = function (t) { return new Date(new Date(t).getTime() + 6 * 36e5).toISOString().slice(0, 10); };
  function stats(days) {
    return Promise.all([list('orders'), products()]).then(function (r) {
      var orders = r[0], prods = r[1], liveO = orders.filter(function (o) { return ['cancelled', 'returned'].indexOf(o.status) < 0; }), today = dkey(Date.now()), ser = {}, sum = function (a) { return a.reduce(function (s, o) { return s + o.total; }, 0); };
      for (var i = days - 1; i >= 0; i--) { var k = dkey(Date.now() - i * 864e5); ser[k] = { date: k, orders: 0, sales: 0 }; }
      liveO.forEach(function (o) { var k = dkey(o.createdAt); if (ser[k]) { ser[k].orders++; ser[k].sales += o.total; } }); var s = Object.keys(ser).map(function (k) { return ser[k]; }), h = Math.floor(days / 2);
      var cur = s.slice(-h).reduce(function (a, x) { return a + x.sales; }, 0), prev = s.slice(-h * 2, -h).reduce(function (a, x) { return a + x.sales; }, 0), br = {}; ['pending', 'confirmed', 'processing', 'assigned', 'picked_up', 'on_the_way', 'delivered', 'cancelled', 'returned'].forEach(function (k) { br[k] = 0; }); orders.forEach(function (o) { br[o.status] = (br[o.status] || 0) + 1; });
      var top = {}; liveO.forEach(function (o) { o.items.forEach(function (i) { var t = top[i.id] || (top[i.id] = { id: i.id, name: i.name, image: i.image || null, emoji: i.emoji || null, qty: 0, revenue: 0 }); t.qty += i.qty; t.revenue += i.price * i.qty; }); });
      var act = prods.filter(function (p) { return p.active; }), tod = liveO.filter(function (o) { return dkey(o.createdAt) === today; }), low = act.filter(function (p) { return p.stock <= 10; }).sort(function (a, b) { return a.stock - b.stock; });
      return { totals: { revenue: sum(orders.filter(function (o) { return o.status === 'delivered'; })), sales: sum(liveO), orders: orders.length, pending: br.pending, todayOrders: tod.length, todaySales: sum(tod), customers: Object.keys(orders.reduce(function (m, o) { m[o.phone] = 1; return m; }, {})).length, avgOrder: liveO.length ? Math.round(sum(liveO) / liveO.length) : 0, products: prods.length, activeProducts: act.length, outOfStock: act.filter(function (p) { return p.stock <= 0; }).length },
        trend: prev > 0 ? Math.round((cur - prev) / prev * 100) : (cur > 0 ? 100 : 0), series: s, statusBreakdown: br, topProducts: Object.keys(top).map(function (k) { return top[k]; }).sort(function (a, b) { return b.qty - a.qty; }).slice(0, 5),
        lowStock: low.slice(0, 6).map(function (p) { return { id: p.id, name: p.name, stock: p.stock, image: p.images && p.images[0] || null, emoji: p.emoji || null, unit: p.unit }; }), recentOrders: orders.sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }).slice(0, 6) };
    });
  }
  function customers() {
    return Promise.all([list('orders'), list('customers')]).then(function (r) {
      var m = {}; r[1].forEach(function (c) { m[c.phone] = Object.assign({ orders: 0, totalSpent: 0 }, c); });
      r[0].forEach(function (o) { var c = m[o.phone] || (m[o.phone] = { id: o.phone, phone: o.phone, name: o.name, address: o.address, createdAt: o.createdAt, source: 'order' }); c.orders = (c.orders || 0) + 1; if (['cancelled', 'returned'].indexOf(o.status) < 0) c.totalSpent = (c.totalSpent || 0) + o.total; if (!c.lastOrderAt || o.createdAt > c.lastOrderAt) { c.lastOrderAt = o.createdAt; c.name = c.name || o.name; c.address = c.address || o.address; } });
      return Object.keys(m).map(function (k) { var c = m[k]; c.id = c.phone; c.orderCount = c.orders; c.segment = c.orders >= 5 || c.totalSpent >= 5000 ? 'vip' : c.orders >= 2 ? 'regular' : (c.lastOrderAt && Date.now() - new Date(c.lastOrderAt) > 60 * 864e5 ? 'inactive' : 'new'); if (!c.createdAt) c.createdAt = now(); return c; });
    });
  }
  function adjust(b) {
    return one('products', b.productId).then(function (p) {
      if (!p) throw E(404, 'Product not found'); var v = null, before, after, name = p.name, qty = Math.max(0, +b.qty || 0), f = function (x) { return Math.max(0, b.mode === 'add' ? x + qty : b.mode === 'remove' ? x - qty : qty); };
      if (p.variants && p.variants.length) { v = p.variants.filter(function (x) { return x.id === b.variantId; })[0]; if (!v) throw E(400, 'This product has variants: choose which one to adjust'); before = v.stock; after = f(before); name += ' (' + vlabel(v) + ')'; p.variants = p.variants.map(function (x) { return x.id === v.id ? Object.assign({}, x, { stock: after }) : x; }); p.stock = roll(p.variants).stock; } else { before = p.stock; after = f(before); p.stock = after; }
      p.updatedAt = now(); var log = { id: nid(), productId: p.id, productName: name, before: before, after: after, change: after - before, reason: b.reason || 'Stock update', createdAt: now() };
      return Promise.all([put('products', p), put('stocklogs', log)]).then(function () { return { product: p, log: log }; });
    });
  }

  /* ---------- pictures ---------- */
  function upload(file, kind) {
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(file); img.onerror = function () { rej(E(400, 'This file is not a picture')); };
      img.onload = function () {
        var W = kind === 'banner' ? 1600 : 900, k = Math.min(1, W / img.width), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        if (window.FIREBASE_USE_STORAGE) return c.toBlob(function (bl) { var r = firebase.storage().ref('uploads/' + nid() + '.webp'); r.put(bl, { contentType: 'image/webp' }).then(function () { return r.getDownloadURL(); }).then(function (url) { res({ url: url, size: bl.size }); }, rej); }, 'image/webp', .82);
        var d = c.toDataURL('image/webp', .72); if (d.indexOf('image/webp') < 0) d = c.toDataURL('image/jpeg', .72);
        if (d.length > 330000) return rej(E(400, 'Picture is too big. Use a smaller picture (or turn on Firebase Storage).')); res({ url: d, size: d.length });
      }; img.src = u;
    });
  }

  /* ---------- the router ---------- */
  var RES = { categories: 'categories', banners: 'banners', offers: 'offers', zones: 'zones', couriers: 'couriers', 'payment-methods': 'payment_methods' };
  DM.api = function (method, path, body) {
    return ready.then(function () { return route(method, path, body); }).catch(function (e) { if (e && e.code === 'permission-denied') { var x = E(403, 'Permission denied. Check your Firestore rules and admin email.'); throw x; } throw e; });
  };
  function route(M, path, B) {
    var u = new URL(path, 'http://x'), P = u.pathname.replace(/\/$/, ''), q = u.searchParams, m;
    if (P === '/store') return Promise.all([settings(), list('categories', true), list('banners', true), list('offers', true), zones()]).then(function (r) { return payOptions(r[0]).then(function (po) {
      var by = function (a, b) { return (a.sortOrder || 0) - (b.sortOrder || 0) || String(a.name || '').localeCompare(b.name || ''); };
      return { settings: r[0], categories: r[1].sort(by), banners: r[2].sort(by), offers: r[3].filter(live), zones: r[4], paymentOptions: po }; }); });
    if (P === '/auth/login') return auth.signInWithEmailAndPassword(B.email, B.password).then(function (c) { USER = c.user; return seed(); }).then(function () { audit('admin.login'); return { token: 'firebase', email: USER.email, adminRole: 'owner', fullAccess: true }; }, function () { throw E(401, 'Incorrect email or password'); });
    if (P === '/auth/me') return Promise.resolve(USER ? { email: USER.email, adminRole: 'owner', fullAccess: true } : null);
    if (P === '/auth/logout') return auth.signOut().then(function () { bust(); return { loggedOut: true }; });
    if (P === '/products' && M === 'GET') return productList(q);
    if (P === '/products' && M === 'POST') { need(); return saveProduct(B, null); }
    if ((m = P.match(/^\/products\/([^/]+)$/))) {
      var key = decodeURIComponent(m[1]);
      if (M === 'GET') return products().then(function (l) { var p = l.filter(function (x) { return x.id === key || x.slug === key; })[0]; if (!p) throw E(404, 'Product not found'); return p; });
      need(); if (M === 'PUT') return one('products', key).then(function (p) { if (!p) throw E(404, 'Not found'); return saveProduct(B, p); });
      if (M === 'DELETE') return col('products').doc(key).delete().then(function () { col('costs').doc(key).delete().catch(function () {}); bust(); return { id: key }; });
    }
    if (P === '/settings') { if (M === 'GET') return settings(); need(); return one('settings', 'store').then(function (c) { return put('settings', Object.assign({}, c || DEF, B, { id: 'store' })); }).then(function () { audit('settings.update'); return settings(); }); }
    if (P === '/categories/reorder') { need(); var b = db.batch(); (B.ids || []).forEach(function (id, i) { b.update(col('categories').doc(id), { sortOrder: i + 1 }); }); return b.commit().then(function () { bust(); return list('categories'); }); }
    if ((m = P.match(/^\/(categories|banners|offers|zones|couriers|payment-methods)(?:\/([^/]+))?$/))) {
      var c = RES[m[1]], id = m[2];
      if (M === 'GET' && !id) return list(c, true).then(function (l) { return l.sort(function (a, b) { return (a.sortOrder || 0) - (b.sortOrder || 0) || String(b.createdAt || '').localeCompare(a.createdAt || ''); }); });
      if (M === 'GET') return one(c, id).then(function (x) { if (!x) throw E(404, 'Not found'); return x; });
      need();
      if (M === 'POST' || M === 'PUT') return (M === 'PUT' ? one(c, id) : Promise.resolve(null)).then(function (prev) {
        var r = Object.assign({}, prev || {}, B); r.id = prev ? prev.id : nid(); r.createdAt = prev ? prev.createdAt : now(); if (c === 'categories') r.slug = slug(r.slug || r.name) || r.id; if (c === 'offers' && r.code) r.code = String(r.code).trim().toUpperCase();
        if (r.active == null) r.active = true; return put(c, r); });
      if (M === 'DELETE') return (c === 'categories' ? products().then(function (l) { var n = l.filter(function (p) { return p.categoryId === id; }).length; if (n) throw E(409, 'This category has ' + n + ' product(s). Move or delete them first.'); }) : Promise.resolve()).then(function () { return col(c).doc(id).delete(); }).then(function () { bust(); return { id: id }; });
    }
    if (P === '/coupons/validate') return coupon(B.code, +B.subtotal || 0).then(function (r) { return { code: r.offer.code, title: r.offer.title, discount: r.discount }; });
    if (P === '/orders' && M === 'POST') return Promise.resolve().then(function () { return createOrder(B); });
    if (P === '/orders' && M === 'GET') { need(); return col('orders').orderBy('createdAt', 'desc').limit(500).get().then(function (s) { var l = s.docs.map(function (d) { return pub(d.data()); }), st = q.get('status') || '', t = (q.get('q') || '').toLowerCase(); return l.filter(function (o) { return (!st || o.status === st) && (!t || (o.orderNo + ' ' + o.name + ' ' + o.phone).toLowerCase().indexOf(t) >= 0); }); }); }
    if (P === '/orders/my') { var ph = DM.normPhone(q.get('phone')); if (!/^01[3-9][0-9]{8}$/.test(ph)) throw E(400, 'Enter a valid mobile number (01XXXXXXXXX)');
      return one('phoneIdx', ph).then(function (x) { var nos = ((x && x.nos) || []).slice(-20).reverse(); return Promise.all(nos.map(function (n) { return one('orders', ph + '_' + n); })); }).then(function (l) { return l.filter(Boolean).map(function (o) { return { orderNo: o.orderNo, status: o.status, createdAt: o.createdAt, total: o.total, itemCount: o.items.reduce(function (s, i) { return s + i.qty; }, 0), items: o.items, riderName: o.riderName || null, payment: o.payment || null, paymentStatus: o.paymentStatus || null }; }); }); }
    if (P === '/orders/track') return Promise.all([findOrder(q.get('no'), q.get('phone')), zones()]).then(function (r) { var o = pub(r[0]), z = r[1].filter(function (x) { return x.id === o.zone; })[0], end = new Date(o.createdAt).getTime() + 12e4, can = o.status === 'pending' && Date.now() <= end;
      o.canCancel = can; o.cancelEndsAt = can ? new Date(end).toISOString() : null; o.eta = z ? z.eta : null; o.rated = false; o.existingRating = null; o.issues = []; o.items = o.items.map(function (i) { var x = Object.assign({}, i); delete x.cost; return x; }); return o; });
    if (P === '/orders/cancel') return findOrder(B.no, B.phone).then(function (o) { if (o.status !== 'pending') throw E(400, 'Only pending orders can be cancelled'); if (Date.now() - new Date(o.createdAt) > 12e4) throw E(400, 'Cancellation window has closed (available only within 2 minutes of placing the order)'); return setStatus(o.id, 'cancelled'); }).then(function (o) { return { orderNo: o.orderNo, status: o.status }; });
    if ((m = P.match(/^\/orders\/([^/]+)$/))) { need(); var oid = decodeURIComponent(m[1]);
      if (M === 'GET') return one('orders', oid).then(function (o) { if (!o) throw E(404, 'Order not found'); return pub(o); });
      if (M === 'PATCH') return patchOrder(oid, B); if (M === 'DELETE') return col('orders').doc(oid).delete().then(function () { audit('order.delete', oid); return { id: oid }; }); }
    if (P === '/admin/stats') { need(); return stats(Math.min(60, Math.max(7, +q.get('days') || 14))); }
    if (P === '/admin/inventory') { need(); if (M === 'POST') return adjust(B); return list('stocklogs').then(function (l) { return l.sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }).slice(0, 60); }); }
    if (P === '/admin/audit') { need(); return list('audit_logs').then(function (l) { return l.sort(function (a, b) { return a.at < b.at ? 1 : -1; }).slice(0, 200); }); }
    if (P === '/admin/customers' && M === 'GET') { need(); return customers().then(function (all) { var t = (q.get('q') || '').toLowerCase(), sg = q.get('segment') || '', seg = { new: 0, regular: 0, vip: 0, inactive: 0 }; all.forEach(function (c) { seg[c.segment]++; });
      var it = all.filter(function (c) { return (!sg || c.segment === sg) && (!t || (c.name + ' ' + c.phone + ' ' + (c.address || '')).toLowerCase().indexOf(t) >= 0); }).sort(function (a, b) { return String(b.lastOrderAt || b.createdAt) < String(a.lastOrderAt || a.createdAt) ? -1 : 1; });
      return { items: it.slice(0, 1000), total: all.length, matched: it.length, segments: seg, areas: [], spent: all.reduce(function (s, c) { return s + (c.totalSpent || 0); }, 0) }; }); }
    if (P === '/admin/customers' && M === 'POST') { need(); var ph2 = DM.normPhone(B.phone); return put('customers', Object.assign({}, B, { id: ph2, phone: ph2, createdAt: now(), source: 'manual' })); }
    if ((m = P.match(/^\/admin\/customers\/([^/]+)$/))) { need(); var cp = DM.normPhone(decodeURIComponent(m[1]));
      if (M === 'DELETE') return col('customers').doc(cp).delete().then(function () { return { id: cp }; });
      if (M === 'PUT') return one('customers', cp).then(function (c) { return put('customers', Object.assign({}, c || { createdAt: now() }, B, { id: cp, phone: cp, updatedAt: now() })); });
      return Promise.all([customers(), list('orders')]).then(function (r) { var c = r[0].filter(function (x) { return x.phone === cp; })[0]; if (!c) throw E(404, 'Customer not found'); return { customer: c, orders: r[1].filter(function (o) { return o.phone === cp; }).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }).map(function (o) { return { id: o.id, orderNo: o.orderNo, status: o.status, total: o.total, createdAt: o.createdAt }; }) }; }); }
    if (P === '/upload') { need(); return upload(B.get('file'), B.get('kind')); }
    if (P === '/health') return Promise.resolve({ status: 'ok', time: now() });
    throw E(404, 'Not found');
  }
})();
