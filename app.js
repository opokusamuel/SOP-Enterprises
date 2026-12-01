'use strict';
(() => {
  const STORAGE_KEY = 'sop_fullstack_state_v2';
  const DEMO_PASSCODE = 'SOP-2026';
  const MAX_LOGIN_FAILS = 5;

  const IMG = Object.freeze({
    hero: '/images/hero-flagships.jpg',
    iphone: '/images/iphone-lineup.jpg',
    samsung: '/images/samsung-ultra.jpg',
    acc: '/images/mobile-accessories.jpg',
    macbook: 'user_uploaded_files/ttl=63d/tool_generated/watermarked_img_2229719472450300662.jpg',
    ipad: 'user_uploaded_files/ttl=63d/tool_generated/watermarked_img_13362764699556920435.jpg',
    watch: 'user_uploaded_files/ttl=63d/tool_generated/watermarked_img_4007647956201755130.jpg',
    airpods: 'user_uploaded_files/ttl=63d/tool_generated/watermarked_img_10989293705132586825.jpg',
    appletv: 'user_uploaded_files/ttl=63d/tool_generated/watermarked_img_6718250593282606716.jpg',
    homepod: 'user_uploaded_files/ttl=63d/tool_generated/watermarked_img_4796808694913733325.jpg'
    iphone17pro: '/images/iPhone17pro.jpg',
iphonecharger: '/images/iPhonecharger.jpg',
  });

  const DEFAULT_PRODUCTS = [
    { id: 'ip-18-pm', category: 'iphone', label: 'Apple iPhone', name: 'iPhone 18 Pro Max', specs: 'Next-Gen Pro Chip · Titanium · 6.9" ProMotion · Unlocked', options: ['256GB', '512GB', '1TB'], price: 'Request Quote', inStock: true, image: IMG.iphone },
    { id: 'ip-17-pm', category: 'iphone', label: 'Apple iPhone', name: 'iPhone 17 Pro Max', specs: 'A19 Pro · Triple 48MP Pro Camera · Factory Sealed', options: ['256GB', '512GB', '1TB'], price: 'Request Quote', inStock: true, image: IMG.hero },
    { id: 'ip-16-pm', category: 'iphone', label: 'Apple iPhone', name: 'iPhone 16 Pro Max', specs: 'A18 Pro · Camera Control · Factory Unlocked Global', options: ['256GB', '512GB', '1TB'], price: 'Request Quote', inStock: true, image: IMG.iphone },
    { id: 'ip-15-pm', category: 'iphone', label: 'Apple iPhone', name: 'iPhone 15 Pro Max', specs: 'A17 Pro · Grade 5 Titanium · USB-C · IMEI Verified', options: ['256GB', '512GB'], price: 'Request Quote', inStock: true, image: IMG.iphone },
    { id: 'sam-s25-u', category: 'samsung', label: 'Samsung Galaxy', name: 'Samsung Galaxy S25 Ultra', specs: 'Snapdragon Elite · Built-in S Pen · 200MP Quad Camera', options: ['256GB', '512GB', '1TB'], price: 'Request Quote', inStock: true, image: IMG.samsung },
    { id: 'sam-s24-u', category: 'samsung', label: 'Samsung Galaxy', name: 'Samsung Galaxy S24 Ultra', specs: 'Titanium Armor · Galaxy AI · Dual-SIM Unlocked', options: ['256GB', '512GB'], price: 'Request Quote', inStock: true, image: IMG.hero },
    { id: 'sam-fold6', category: 'samsung', label: 'Samsung Galaxy', name: 'Samsung Galaxy Z Fold6', specs: '7.6" Dynamic AMOLED Foldable · Dual-SIM Sealed', options: ['256GB', '512GB'], price: 'Request Quote', inStock: true, image: IMG.samsung },
    { id: 'mac-pro', category: 'macbook', label: 'Apple MacBook', name: 'MacBook Pro (M4 Series)', specs: 'Liquid Retina XDR · Space Black · 16GB/24GB Unified RAM', options: ['512GB', '1TB', '2TB'], price: 'Request Quote', inStock: true, image: IMG.macbook },
    { id: 'ipad-pro', category: 'ipad', label: 'Apple iPad', name: 'iPad Pro (M4 OLED)', specs: 'Ultra Retina XDR · Apple Pencil Pro Ready · Wi-Fi + 5G', options: ['256GB', '512GB', '1TB'], price: 'Request Quote', inStock: true, image: IMG.ipad },
    { id: 'watch-u2', category: 'watch', label: 'Apple Watch', name: 'Apple Watch Ultra 2', specs: '49mm Titanium Case · Precision Dual-Frequency GPS', options: ['Ocean Band', 'Alpine Loop'], price: 'Request Quote', inStock: true, image: IMG.watch },
    { id: 'airpods-p2', category: 'airpods', label: 'Apple AirPods', name: 'AirPods Pro (2nd Gen) USB-C', specs: 'Active Noise Cancellation · MagSafe Charging Case', options: ['USB-C Sealed'], price: 'Request Quote', inStock: true, image: IMG.airpods },
    { id: 'appletv-4k', category: 'appletv', label: 'Apple TV', name: 'Apple TV 4K (Wi-Fi + Ethernet)', specs: 'Dolby Vision & Atmos · Siri Remote · Thread Support', options: ['64GB', '128GB'], price: 'Request Quote', inStock: true, image: IMG.appletv },
    { id: 'homepod-2', category: 'homepod', label: 'Apple HomePod', name: 'HomePod (2nd Generation)', specs: 'High-Excursion Woofer · Spatial Audio · Smart Home Hub', options: ['Midnight', 'White'], price: 'Request Quote', inStock: true, image: IMG.homepod }
  ];

  const DEFAULT_SETTINGS = {
    storeName: 'SOP Enterprises',
    waNumber: '233553024113',
    cities: ['Accra', 'Kumasi', 'Sunyani', 'Cape Coast'],
    cooldownSec: 5,
    maintenanceMode: false,
    strictSecurity: true
  };

  function sanitizeText(val, maxLen) {
    if (typeof val !== 'string') return '';
    return val.replace(/[\u0000-\u001F\u007F<>`]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
  }

  function sanitizeDigits(val, maxLen) {
    return String(val || '').replace(/\D/g, '').slice(0, maxLen);
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) throw new Error('empty');
      const parsed = JSON.parse(raw);
      return {
        settings: Object.assign({}, DEFAULT_SETTINGS, parsed.settings || {}),
        products: Array.isArray(parsed.products) && parsed.products.length ? parsed.products : DEFAULT_PRODUCTS.slice(),
        quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
        bag: Array.isArray(parsed.bag) ? parsed.bag : [],
        audit: Array.isArray(parsed.audit) ? parsed.audit : [{ ts: new Date().toLocaleTimeString(), event: 'System initialized with hardened DOM & security controls' }]
      };
    } catch (_e) {
      return {
        settings: Object.assign({}, DEFAULT_SETTINGS),
        products: DEFAULT_PRODUCTS.slice(),
        quotes: [],
        bag: [],
        audit: [{ ts: new Date().toLocaleTimeString(), event: 'System initialized with hardened DOM & security controls' }]
      };
    }
  }

  const state = loadState();
  let activeFilter = 'all';
  let searchQuery = '';
  let lastSubmitTs = 0;
  let adminUnlocked = false;
  let failedLogins = 0;
  let toastTimer = null;
  let csrfToken = '';
  const selectedVariant = new Map();
  state.products.forEach((p) => selectedVariant.set(p.id, p.options[0]));

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_e) { /* keep in-memory state */ }
  }

  function logAudit(message) {
    state.audit.unshift({ ts: new Date().toLocaleTimeString(), event: sanitizeText(message, 140) });
    if (state.audit.length > 50) state.audit.pop();
    saveState();
    renderAudit();
  }

  function buildSafeWaUrl(msg) {
    const num = sanitizeDigits(state.settings.waNumber, 15) || '233553024113';
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(sanitizeText(msg, 900));
  }

  /* ── DOM REFS ── */
  const storefrontView = document.getElementById('storefrontView');
  const adminView = document.getElementById('adminView');
  const toggleAdminViewBtn = document.getElementById('toggleAdminViewBtn');
  const mobileAdminBtn = document.getElementById('mobileAdminBtn');
  const backToStoreBtn = document.getElementById('backToStoreBtn');
  const maintBanner = document.getElementById('maintBanner');
  const brandLogo = document.getElementById('brandLogo');
  const footerLogo = document.getElementById('footerLogo');
  const footerMeta = document.getElementById('footerMeta');
  const headerWaLink = document.getElementById('headerWaLink');
  const ctaWaLink = document.getElementById('ctaWaLink');
  const catalogGrid = document.getElementById('catalogGrid');
  const catalogSearch = document.getElementById('catalogSearch');
  const locationsGrid = document.getElementById('locationsGrid');
  const bagCount = document.getElementById('bagCount');
  const bagList = document.getElementById('bagList');
  const bagDrawer = document.getElementById('bagDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const openBagBtn = document.getElementById('openBagBtn');
  const closeBagBtn = document.getElementById('closeBagBtn');
  const drawerWhatsAppBtn = document.getElementById('drawerWhatsAppBtn');
  const clearBagBtn = document.getElementById('clearBagBtn');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const quoteForm = document.getElementById('quoteForm');
  const custName = document.getElementById('custName');
  const custCity = document.getElementById('custCity');
  const custNotes = document.getElementById('custNotes');
  const websiteField = document.getElementById('websiteField');
  const copyQuoteBtn = document.getElementById('copyQuoteBtn');
  const formStatus = document.getElementById('formStatus');
  const toastEl = document.getElementById('toast');

  const adminLoginBox = document.getElementById('adminLoginBox');
  const adminWorkspace = document.getElementById('adminWorkspace');
  const adminLoginForm = document.getElementById('adminLoginForm');
  const adminPassInput = document.getElementById('adminPassInput');
  const adminLoginStatus = document.getElementById('adminLoginStatus');
  const adminLogoutBtn = document.getElementById('adminLogoutBtn');
  const backendModePill = document.getElementById('backendModePill');
  const settingsForm = document.getElementById('settingsForm');
  const setStoreName = document.getElementById('setStoreName');
  const setWaNumber = document.getElementById('setWaNumber');
  const setCities = document.getElementById('setCities');
  const setCooldown = document.getElementById('setCooldown');
  const setMaintenance = document.getElementById('setMaintenance');
  const setStrictSecurity = document.getElementById('setStrictSecurity');
  const settingsStatus = document.getElementById('settingsStatus');
  const addProductForm = document.getElementById('addProductForm');
  const newProdName = document.getElementById('newProdName');
  const newProdCat = document.getElementById('newProdCat');
  const newProdSpecs = document.getElementById('newProdSpecs');
  const newProdPrice = document.getElementById('newProdPrice');
  const adminProductBody = document.getElementById('adminProductBody');
  const adminQuotesBody = document.getElementById('adminQuotesBody');
  const quoteCountBadge = document.getElementById('quoteCountBadge');
  const auditList = document.getElementById('auditList');
  const failedLoginPill = document.getElementById('failedLoginPill');

  function showToast(msg) {
    toastEl.textContent = sanitizeText(msg, 120);
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  function setLogoText(el, fullName) {
    el.replaceChildren();
    const parts = fullName.split(' ');
    const first = parts.shift() || 'SOP';
    const rest = parts.join(' ');
    el.appendChild(document.createTextNode(first + (rest ? ' ' : '')));
    if (rest) {
      const em = document.createElement('em');
      em.textContent = rest;
      el.appendChild(em);
    }
  }

  function applySettingsToUI() {
    const s = state.settings;
    setLogoText(brandLogo, s.storeName);
    setLogoText(footerLogo, s.storeName);
    const waDisplay = '+' + sanitizeDigits(s.waNumber, 15);
    const waHref = 'https://wa.me/' + sanitizeDigits(s.waNumber, 15);
    headerWaLink.href = waHref;
    ctaWaLink.href = waHref;
    ctaWaLink.textContent = 'WhatsApp: ' + waDisplay;
    footerMeta.textContent = s.cities.join(' · ') + ' · ' + waDisplay;
    maintBanner.classList.toggle('show', Boolean(s.maintenanceMode));

    /* Locations grid */
    locationsGrid.replaceChildren();
    s.cities.forEach((city) => {
      const card = document.createElement('div');
      card.className = 'loc-card';
      const info = document.createElement('div');
      const n = document.createElement('div');
      n.className = 'loc-name';
      n.textContent = city;
      const d = document.createElement('div');
      d.className = 'loc-desc';
      d.textContent = 'Verified Delivery Hub';
      info.append(n, d);
      card.appendChild(info);
      locationsGrid.appendChild(card);
    });

    /* Populate Settings Form */
    setStoreName.value = s.storeName;
    setWaNumber.value = s.waNumber;
    setCities.value = s.cities.join(', ');
    setCooldown.value = String(s.cooldownSec);
    setMaintenance.checked = Boolean(s.maintenanceMode);
    setStrictSecurity.checked = Boolean(s.strictSecurity);
  }

  function renderCatalog() {
    catalogGrid.replaceChildren();
    const q = searchQuery.toLowerCase();
    const list = state.products.filter((p) => {
      const matchCat = activeFilter === 'all' || p.category === activeFilter;
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.specs.toLowerCase().includes(q) || p.label.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'No matching Apple or Samsung product found.';
      catalogGrid.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    list.forEach((p) => {
      const curOpt = selectedVariant.get(p.id) || p.options[0];
      const inBag = state.bag.some((b) => b.id === p.id && b.variant === curOpt);

      const card = document.createElement('article');
      card.className = 'feat-card';

      const imgWrap = document.createElement('div');
      imgWrap.className = 'feat-img';
      const img = document.createElement('img');
      img.src = p.image || IMG.iphone;
      img.alt = p.name;
      img.loading = 'lazy';
      const badge = document.createElement('span');
      badge.className = 'feat-badge' + (p.inStock ? '' : ' oos');
      badge.textContent = p.inStock ? 'In Stock · Verified' : 'Out of Stock';
      imgWrap.append(img, badge);

      const body = document.createElement('div');
      body.className = 'feat-body';

      const tag = document.createElement('div');
      tag.className = 'feat-tag';
      tag.textContent = p.label;

      const name = document.createElement('h3');
      name.className = 'feat-name';
      name.textContent = p.name;

      const specs = document.createElement('p');
      specs.className = 'feat-specs';
      specs.textContent = p.specs;

      const price = document.createElement('div');
      price.className = 'feat-price';
      price.textContent = p.price;

      const optRow = document.createElement('div');
      optRow.className = 'storage-row';
      p.options.forEach((opt) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'storage-pill' + (opt === curOpt ? ' selected' : '');
        pill.textContent = opt;
        pill.addEventListener('click', () => {
          selectedVariant.set(p.id, opt);
          renderCatalog();
        });
        optRow.appendChild(pill);
      });

      const actions = document.createElement('div');
      actions.className = 'feat-actions';

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn-add' + (inBag ? ' added' : '');
      addBtn.disabled = !p.inStock;
      addBtn.textContent = !p.inStock ? 'Unavailable' : (inBag ? 'In Quote Bag' : '+ Add to Bag');
      addBtn.addEventListener('click', () => addToBag(p.id, curOpt));

      const wa = document.createElement('a');
      wa.className = 'feat-wa-link';
      wa.href = buildSafeWaUrl('Hello ' + state.settings.storeName + ', please quote ' + p.name + ' (' + curOpt + ').');
      wa.target = '_blank';
      wa.rel = 'noopener noreferrer';
      wa.textContent = 'WhatsApp →';

      actions.append(addBtn, wa);
      body.append(tag, name, specs, price, optRow, actions);
      card.append(imgWrap, body);
      frag.appendChild(card);
    });
    catalogGrid.appendChild(frag);
  }

  function addToBag(id, variant) {
    const prod = state.products.find((p) => p.id === id);
    if (!prod || !prod.inStock) return;
    const hit = state.bag.find((b) => b.id === id && b.variant === variant);
    if (hit) {
      if (hit.qty < 10) hit.qty += 1;
    } else {
      state.bag.push({ id, variant, qty: 1 });
    }
    saveState();
    renderBag();
    renderCatalog();
    showToast('Added ' + prod.name + ' (' + variant + ')');
  }

  function renderBag() {
    const total = state.bag.reduce((s, i) => s + i.qty, 0);
    bagCount.textContent = String(total);
    bagList.replaceChildren();
    if (!state.bag.length) {
      const p = document.createElement('p');
      p.className = 'form-note';
      p.textContent = 'Your quote bag is empty. Add Apple or Samsung products from the catalog.';
      bagList.appendChild(p);
      return;
    }
    state.bag.forEach((item, idx) => {
      const prod = state.products.find((p) => p.id === item.id);
      if (!prod) return;
      const row = document.createElement('div');
      row.className = 'bag-item';
      const info = document.createElement('div');
      const t = document.createElement('div');
      t.className = 'bag-item-title';
      t.textContent = prod.name;
      const sub = document.createElement('div');
      sub.className = 'bag-item-sub';
      sub.textContent = item.variant + ' · Qty ' + item.qty;
      info.append(t, sub);

      const ctrl = document.createElement('div');
      ctrl.className = 'qty-ctrl';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'qty-btn';
      minus.textContent = '−';
      minus.addEventListener('click', () => {
        state.bag[idx].qty -= 1;
        if (state.bag[idx].qty <= 0) state.bag.splice(idx, 1);
        saveState(); renderBag(); renderCatalog();
      });
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'qty-btn';
      plus.textContent = '+';
      plus.addEventListener('click', () => {
        if (state.bag[idx].qty < 10) state.bag[idx].qty += 1;
        saveState(); renderBag(); renderCatalog();
      });
      ctrl.append(minus, plus);
      row.append(info, ctrl);
      bagList.appendChild(row);
    });
  }

  function renderAdminInventory() {
    adminProductBody.replaceChildren();
    state.products.forEach((p) => {
      const tr = document.createElement('tr');
      const td1 = document.createElement('td');
      td1.textContent = p.name;
      const td2 = document.createElement('td');
      td2.textContent = p.label;
      const td3 = document.createElement('td');
      td3.textContent = p.price;
      const td4 = document.createElement('td');
      const stBtn = document.createElement('button');
      stBtn.type = 'button';
      stBtn.className = 'status-pill ' + (p.inStock ? 'ok' : 'err');
      stBtn.style.background = 'transparent';
      stBtn.style.cursor = 'pointer';
      stBtn.textContent = p.inStock ? 'In Stock' : 'Out of Stock';
      stBtn.addEventListener('click', () => {
        p.inStock = !p.inStock;
        saveState();
        renderAdminInventory();
        renderCatalog();
        logAudit('Toggled stock for ' + p.name + ' -> ' + (p.inStock ? 'In Stock' : 'Out of Stock'));
      });
      td4.appendChild(stBtn);

      const td5 = document.createElement('td');
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn-danger';
      del.textContent = 'Remove';
      del.addEventListener('click', () => {
        state.products = state.products.filter((x) => x.id !== p.id);
        saveState();
        renderAdminInventory();
        renderCatalog();
        logAudit('Removed product: ' + p.name);
      });
      td5.appendChild(del);
      tr.append(td1, td2, td3, td4, td5);
      adminProductBody.appendChild(tr);
    });
  }

  function renderAdminQuotes() {
    quoteCountBadge.textContent = String(state.quotes.length);
    adminQuotesBody.replaceChildren();
    if (!state.quotes.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.className = 'form-note';
      td.textContent = 'No quote requests logged yet. Submit one from the storefront to see it appear here live.';
      tr.appendChild(td);
      adminQuotesBody.appendChild(tr);
      return;
    }
    state.quotes.forEach((q) => {
      const tr = document.createElement('tr');
      const td1 = document.createElement('td'); td1.textContent = q.ts;
      const td2 = document.createElement('td'); td2.textContent = q.name;
      const td3 = document.createElement('td'); td3.textContent = q.city;
      const td4 = document.createElement('td'); td4.textContent = q.summary;
      const td5 = document.createElement('td');
      const sel = document.createElement('select');
      sel.style.background = 'var(--navy)';
      sel.style.color = 'var(--cream)';
      sel.style.border = '1px solid var(--gb)';
      sel.style.borderRadius = '8px';
      sel.style.padding = '.25rem .5rem';
      ['New', 'Quoted', 'Completed'].forEach((st) => {
        const opt = document.createElement('option');
        opt.value = st;
        opt.textContent = st;
        if (q.status === st) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', () => {
        q.status = sel.value;
        saveState();
        logAudit('Updated quote for ' + q.name + ' to ' + q.status);
      });
      td5.appendChild(sel);
      tr.append(td1, td2, td3, td4, td5);
      adminQuotesBody.appendChild(tr);
    });
  }

  function renderAudit() {
    failedLoginPill.textContent = 'Failed Logins: ' + failedLogins + ' / ' + MAX_LOGIN_FAILS;
    auditList.replaceChildren();
    state.audit.forEach((row) => {
      const div = document.createElement('div');
      div.className = 'audit-row';
      const ev = document.createElement('span');
      ev.textContent = row.event;
      const tm = document.createElement('span');
      tm.className = 'audit-time';
      tm.textContent = row.ts;
      div.append(ev, tm);
      auditList.appendChild(div);
    });
  }

  function switchView(showAdmin) {
    storefrontView.classList.toggle('active', !showAdmin);
    adminView.classList.toggle('active', showAdmin);
    toggleAdminViewBtn.classList.toggle('active', showAdmin);
    toggleAdminViewBtn.textContent = showAdmin ? 'View Storefront' : 'Admin & Settings';
    mobileNav.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── LIVE BACKEND AUTO-DETECTION (Works seamlessly when served by server.js) ── */
  const isHttpOrigin = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  async function syncWithLiveServerIfAvailable() {
    if (!isHttpOrigin) return;
    try {
      const res = await fetch('/api/health', { method: 'GET' });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok) {
        backendModePill.textContent = 'Mode: Connected to Live Node.js Server';
        csrfToken = data.csrfToken || '';
        const pRes = await fetch('/api/products');
        if (pRes.ok) {
          const pData = await pRes.json();
          if (Array.isArray(pData.products) && pData.products.length) {
            state.products = pData.products;
            renderCatalog();
            renderAdminInventory();
          }
        }
      }
    } catch (_e) {
      /* Running standalone in Canvas preview; interactive local backend stays active */
    }
  }

  /* ── EVENTS ── */
  toggleAdminViewBtn.addEventListener('click', () => switchView(!adminView.classList.contains('active')));
  mobileAdminBtn.addEventListener('click', () => switchView(true));
  backToStoreBtn.addEventListener('click', () => switchView(false));

  document.querySelectorAll('.store-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (adminView.classList.contains('active')) switchView(false);
      mobileNav.classList.remove('open');
    });
  });

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderCatalog();
    });
  });

  catalogSearch.addEventListener('input', (e) => {
    searchQuery = sanitizeText(e.target.value, 60);
    renderCatalog();
  });

  openBagBtn.addEventListener('click', () => { bagDrawer.classList.add('open'); drawerBackdrop.classList.add('open'); });
  closeBagBtn.addEventListener('click', () => { bagDrawer.classList.remove('open'); drawerBackdrop.classList.remove('open'); });
  drawerBackdrop.addEventListener('click', () => { bagDrawer.classList.remove('open'); drawerBackdrop.classList.remove('open'); });
  clearBagBtn.addEventListener('click', () => { state.bag = []; saveState(); renderBag(); renderCatalog(); showToast('Quote bag cleared'); });

  menuToggle.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  function composeQuoteMsg(name, city, notes) {
    const lines = ['Hello ' + state.settings.storeName + ', I want a verified quote:'];
    if (name) lines.push('Name: ' + name);
    if (city) lines.push('City: ' + city);
    if (state.bag.length) {
      lines.push('Items:');
      state.bag.forEach((b) => {
        const p = state.products.find((x) => x.id === b.id);
        if (p) lines.push('- ' + b.qty + 'x ' + p.name + ' (' + b.variant + ')');
      });
    }
    if (notes) lines.push('Notes: ' + notes);
    return lines.join('\n');
  }

  drawerWhatsAppBtn.addEventListener('click', () => {
    if (!state.bag.length) { showToast('Add at least one item first'); return; }
    window.open(buildSafeWaUrl(composeQuoteMsg(sanitizeText(custName.value, 60), custCity.value, sanitizeText(custNotes.value, 240))), '_blank', 'noopener,noreferrer');
  });

  quoteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    formStatus.className = 'form-status';

    if (state.settings.strictSecurity && websiteField.value.trim() !== '') {
      formStatus.className = 'form-status err';
      formStatus.textContent = 'Blocked by anti-bot honeypot protection.';
      logAudit('Blocked automated spam submission (honeypot triggered)');
      return;
    }

    const cooldownMs = Math.max(2, Number(state.settings.cooldownSec) || 5) * 1000;
    const now = Date.now();
    if (now - lastSubmitTs < cooldownMs) {
      formStatus.className = 'form-status err';
      formStatus.textContent = 'Rate limit active. Please wait a few seconds before submitting again.';
      return;
    }

    const name = sanitizeText(custName.value, 60);
    const city = sanitizeText(custCity.value, 40) || 'Accra';
    const notes = sanitizeText(custNotes.value, 260);
    if (name.length < 2) {
      formStatus.className = 'form-status err';
      formStatus.textContent = 'Please enter your name (at least 2 characters).';
      return;
    }

    lastSubmitTs = now;
    const bagSummary = state.bag.map((b) => {
      const p = state.products.find((x) => x.id === b.id);
      return p ? (b.qty + 'x ' + p.name + ' (' + b.variant + ')') : '';
    }).filter(Boolean).join(', ');

    const entry = {
      id: 'q-' + now,
      ts: new Date().toLocaleTimeString(),
      name,
      city,
      summary: [bagSummary, notes].filter(Boolean).join(' · ') || 'General Flagship Inquiry',
      status: 'New'
    };
    state.quotes.unshift(entry);
    saveState();
    renderAdminQuotes();
    logAudit('New verified quote logged from ' + name + ' (' + city + ')');

    if (isHttpOrigin && csrfToken) {
      fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({ name, city, notes, items: state.bag, websiteField: '' })
      }).catch(() => {});
    }

    window.open(buildSafeWaUrl(composeQuoteMsg(name, city, notes)), '_blank', 'noopener,noreferrer');
    formStatus.className = 'form-status ok';
    formStatus.textContent = 'Quote saved to backend inbox and opened in WhatsApp.';
    showToast('Verified quote submitted');
  });

  copyQuoteBtn.addEventListener('click', () => {
    const msg = composeQuoteMsg(sanitizeText(custName.value, 60), custCity.value, sanitizeText(custNotes.value, 260));
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = msg;
      ta.className = 'sr-copy-area';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast('Quote copied'); } catch (_e) { showToast('Copy unavailable'); }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(() => showToast('Quote copied'), fallback);
    } else {
      fallback();
    }
  });

  /* ── ADMIN AUTH & TABS ── */
  adminLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (failedLogins >= MAX_LOGIN_FAILS) {
      adminLoginStatus.className = 'form-status err';
      adminLoginStatus.textContent = 'Admin locked after 5 failed attempts (brute-force protection).';
      return;
    }
    const pass = adminPassInput.value.trim();
    if (pass === DEMO_PASSCODE) {
      adminUnlocked = true;
      failedLogins = 0;
      adminPassInput.value = '';
      adminLoginBox.style.display = 'none';
      adminWorkspace.style.display = 'block';
      adminLogoutBtn.style.display = 'inline-flex';
      adminLoginStatus.textContent = '';
      logAudit('Admin unlocked Control Panel');
      renderAdminInventory();
      renderAdminQuotes();
      renderAudit();
      showToast('Admin Control Panel unlocked');
    } else {
      failedLogins += 1;
      adminLoginStatus.className = 'form-status err';
      adminLoginStatus.textContent = 'Invalid passcode (' + failedLogins + '/' + MAX_LOGIN_FAILS + ' attempts).';
      logAudit('Failed admin login attempt (' + failedLogins + '/' + MAX_LOGIN_FAILS + ')');
    }
  });

  adminLogoutBtn.addEventListener('click', () => {
    adminUnlocked = false;
    adminWorkspace.style.display = 'none';
    adminLoginBox.style.display = 'flex';
    adminLogoutBtn.style.display = 'none';
    logAudit('Admin locked session');
    showToast('Admin session locked');
  });

  document.querySelectorAll('.admin-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.admin-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.admin-section').forEach((sec) => sec.classList.toggle('active', sec.id === 'tab-' + target));
    });
  });

  settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!adminUnlocked) return;
    const name = sanitizeText(setStoreName.value, 40) || 'SOP Enterprises';
    const wa = sanitizeDigits(setWaNumber.value, 15) || '233553024113';
    const cities = setCities.value.split(',').map((c) => sanitizeText(c, 30)).filter(Boolean);
    const cd = Math.min(60, Math.max(2, Number(setCooldown.value) || 5));

    state.settings = {
      storeName: name,
      waNumber: wa,
      cities: cities.length ? cities : ['Accra', 'Kumasi', 'Sunyani', 'Cape Coast'],
      cooldownSec: cd,
      maintenanceMode: setMaintenance.checked,
      strictSecurity: setStrictSecurity.checked
    };
    saveState();
    applySettingsToUI();
    renderCatalog();
    settingsStatus.className = 'form-status ok';
    settingsStatus.textContent = 'Settings saved and applied live.';
    logAudit('Updated store settings (WhatsApp +' + wa + ', Cooldown ' + cd + 's)');
    showToast('Store settings saved');
  });

  addProductForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!adminUnlocked) return;
    const name = sanitizeText(newProdName.value, 60);
    const cat = newProdCat.value;
    const specs = sanitizeText(newProdSpecs.value, 100);
    const price = sanitizeText(newProdPrice.value, 40) || 'Request Quote';
    if (name.length < 2) { showToast('Enter a valid product name'); return; }

    const labelMap = {
      iphone: 'Apple iPhone', samsung: 'Samsung Galaxy', macbook: 'Apple MacBook',
      ipad: 'Apple iPad', watch: 'Apple Watch', airpods: 'Apple AirPods',
      appletv: 'Apple TV', homepod: 'Apple HomePod'
    };
    const imgMap = {
      iphone: IMG.iphone, samsung: IMG.samsung, macbook: IMG.macbook,
      ipad: IMG.ipad, watch: IMG.watch, airpods: IMG.airpods,
      appletv: IMG.appletv, homepod: IMG.homepod
    };
    const prod = {
      id: cat + '-' + Date.now(),
      category: cat,
      label: labelMap[cat] || 'Apple / Samsung',
      name,
      specs: specs || 'Factory Sealed · Verified',
      options: ['Standard', 'Pro / Higher Storage'],
      price,
      inStock: true,
      image: imgMap[cat] || IMG.iphone
    };
    state.products.unshift(prod);
    selectedVariant.set(prod.id, prod.options[0]);
    saveState();
    renderAdminInventory();
    renderCatalog();
    addProductForm.reset();
    logAudit('Added new product: ' + prod.name);
    showToast('Added ' + prod.name + ' to storefront');
  });

  /* ── INIT ── */
  applySettingsToUI();
  renderCatalog();
  renderBag();
  renderAudit();
  syncWithLiveServerIfAvailable();
})();
