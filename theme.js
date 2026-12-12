/* ==========================================================================
   مزازيك — طبقة التحكم (Mazazik theme layer)
   كل تفصيلة في الموقع بقت قيمة في كائن واحد. القيم الافتراضية = الشكل الحالي
   بالظبط، فلو محدش غيّر حاجة الموقع بيطلع زي ما هو حرفيًا (مفيش أي CSS بيتحقن).
   الترتيب: الافتراضي ⊕ site-config.json (المخبوز) ⊕ localStorage (تجاربه).
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'maz.theme.v1';
  var BAKED = 'site-config.json';
  var bakedAt = 0;
  var bakedPromise = null;

  /* وقت أي نسخة كرقم — أي حاجة مش تاريخ بتبقى صفر (أقدم حاجة) */
  function stamp(v) { var t = Date.parse(v || ''); return isNaN(t) ? 0 : t; }

  var DEFAULTS = {
    text: {
      brandAr: 'مزازيك',
      brandEn: 'MAZAZEEK',
      shareTop: 'شارك الصفحة',
      ytPill: 'اشترك في القناة على يوتيوب',
      ytFoot: 'يوتيوب',
      kickerAr: 'مزازيك',
      kickerEn: 'MAZAZEEK',
      kickerSub: 'الصفحة الرسمية لقناة مزازيك على يوتيوب',
      title1: 'موسيقى عربية',
      title2: 'بروحٍ',
      title3: 'جديدة',
      lead: 'ألحان خالدة من سيد درويش وأم كلثوم وعمر خيرت، بتوزيعات سيمفونية وريمكسات عصرية. شاهدها هنا بمشغّل يوتيوب نفسه، وحمّل أي أغنية MP3 بجودة 192K.',
      metaVideos: '59',
      metaSubs: '3.99K',
      metaTop: 'الضوء الشارد — 166K مشاهدة',
      play: 'شاهد الفيديو المميز',
      browse: 'تصفح قوائم التشغيل',
      searchPh: 'دوّر على أغنية…',
      archive: 'أرشيف مزازيك',
      countUnit: 'عمل',
      playAll: 'تشغيل الكل',
      download: 'تحميل MP3',
      hint: 'انتظر الهدية بعد نهاية الفيديو',
      nowPrefix: 'مزازيك — ',
      nowIdle: 'مزازيك — الآن',
      footName: 'مزازيك',
      footEn: 'MAZAZEEK',
      footTag: 'موسيقى عربية بروح جديدة — توزيعات وريمكسات.',
      footNote: 'نسخة تجريبية — الصفحة الرسمية كما هي',
      copyright: '© 2026 مزازيك — جميع الحقوق محفوظة. يُمنع نسخ أو إعادة نشر أو استخدام أي محتوى من هذا الموقع أو القناة (الفيديوهات والتصميم) دون إذن كتابي.'
    },
    colors: {
      bg: '#07070C',
      bg2: '#0B0B13',
      panel: '#12121D',
      panel2: '#181826',
      panel3: '#1F1F30',
      ink: '#F7F7F2',
      soft: '#C6C6D4',
      muted: '#8E8EA3',
      lime: '#D9F24F',
      limeDeep: '#AEC92B',
      limeInk: '#141603',
      violet: '#7C3AED',
      violet2: '#A855F7',
      violetDeep: '#4C1D95',
      line: 'rgba(255,255,255,.10)',
      line2: 'rgba(255,255,255,.20)'
    },
    type: {
      family: 'Cairo',
      size: {
        kicker: 1, heroTitle: 1, heroLead: 1, heroMeta: 1, btn: 1,
        catTitle: 1, cardTitle: 1, feedTitle: 1, search: 1, playAll: 1,
        nowTitle: 1, footName: 1, footTag: 1, brandAr: 1, brandEn: 1, ytPill: 1
      },
      weight: {},
      lh: {}
    },
    logo: {
      headerShow: true, headerSize: 1,
      heroShow: true, heroSize: 1,
      footShow: true, footSize: 1,
      nowShow: true, feedShow: true
    },
    layout: {
      order: ['hero', 'search', 'head', 'cats', 'foot'],
      hidden: {},
      heroPad: 1,
      catGap: 1,
      cardW: 1,
      heroAlign: 'start'
    },
    buttons: {
      ytShow: true,
      shareShow: true,
      barOrder: ['share', 'yt'],
      radius: 999,
      btnPad: 1
    },
    menus: { order: [], labels: {}, hidden: {}, items: {} },
    works: {}
  };

  /* ---- الأدوار الطباعية: كل دور له التعبير الأصلي بالظبط زي ما هو في CSS ---- */
  var ROLES = {
    kicker:     { sel: '.hero-kicker',    w: 900, base: 'clamp(1.7rem,5.5vw,3rem)' },
    heroTitle:  { sel: '.hero-title',     w: 900, base: 'clamp(3.1rem,9.5vw,6.8rem)', max640: 'clamp(2.4rem,12.5vw,3rem)' },
    heroLead:   { sel: '.hero-lead',      w: 400, base: 'clamp(1.02rem,2vw,1.2rem)' },
    heroMeta:   { sel: '.hero-meta',      w: 400, base: '.95rem' },
    btn:        { sel: '.btn',            w: 700, base: '1rem' },
    catTitle:   { sel: '.cathead h2',     w: 800, base: '15px', min900: '17px' },
    cardTitle:  { sel: '.ctitle',         w: 600, base: '11.5px', min900: '13px' },
    feedTitle:  { sel: '.feedhead h1',    w: 800, base: '15px' },
    search:     { sel: '.searchwrap input', w: 600, base: '13px' },
    playAll:    { sel: '.playall',        w: 700, base: '11px' },
    nowTitle:   { sel: '.nowtxt .ttl',    w: 600, base: '12.5px', min900: '13.5px' },
    footName:   { sel: '.foot .fn',       w: 800, base: '19px' },
    footTag:    { sel: '.foot .tag',      w: 400, base: '12px' },
    brandAr:    { sel: '.brand .nm',      w: 800, base: 'clamp(10px,3vw,15px)', max389: '9.5px', min900: '15px' },
    brandEn:    { sel: '.brand .lt',      w: 600, base: 'clamp(6px,1.8vw,9px)', max389: '5.6px', min900: '9px' },
    ytPill:     { sel: '.brand a.yt',     w: 600, base: 'clamp(9.5px,2.6vw,11px)', max389: '9px', min900: '11px' }
  };

  var COLORS = {
    bg: '--bg', bg2: '--bg2', panel: '--panel', panel2: '--panel2', panel3: '--panel3',
    ink: '--ink', soft: '--soft', muted: '--muted',
    lime: '--lime', limeDeep: '--lime-deep', limeInk: '--lime-ink',
    violet: '--violet', violet2: '--violet2', violetDeep: '--violet-deep',
    line: '--line', line2: '--line2'
  };

  var FONTS = ['Cairo', 'Tajawal', 'Almarai', 'Rubik', 'Noto Kufi Arabic', 'IBM Plex Sans Arabic'];

  /* ------------------------------ أدوات ------------------------------ */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function merge(base, over) {
    var out = clone(base);
    (function walk(a, b) {
      if (!b || typeof b !== 'object') return;
      Object.keys(b).forEach(function (k) {
        var v = b[k];
        if (v === null || v === undefined) return;
        if (typeof v === 'object' && !Array.isArray(v) && typeof a[k] === 'object' && a[k] && !Array.isArray(a[k])) {
          walk(a[k], v);
        } else {
          a[k] = Array.isArray(v) ? clone(v) : v;
        }
      });
    })(out, over);
    return out;
  }

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }

  /* مين يحكم: النسخة المخبوزة على السيرفر ولا نسخة الجهاز؟
     نسخة الجهاز بتحكم بس لو أحدث فعلاً (يعني حفظ من اللوحة لسه ماوصلش السيرفر).
     نسخة قديمة على الجهاز (من غير تاريخ) مابتغلبش السيرفر أبداً. */
  function localIsNewer(loc) {
    if (!loc) return false;
    if (!bakedCfg) return true;
    var bt = bakedAt || stamp(bakedCfg.savedAt);
    return stamp(loc.savedAt) > bt;
  }

  function get(obj, path) {
    var parts = path.split('.'), cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function set(obj, path, val) {
    var parts = path.split('.'), cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (typeof cur[parts[i]] !== 'object' || cur[parts[i]] === null) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = val;
  }

  /* ------------------------------ التطبيق ------------------------------ */
  var styleEl = null;
  var bakedCfg = null;
  var active = null;
  var lastItems = null;

  function css() {
    if (!styleEl) {
      styleEl = document.getElementById('maz-theme-css');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'maz-theme-css';
        document.head.appendChild(styleEl);
      }
    }
    return styleEl;
  }

  function apply(cfg) {
    active = cfg;
    var out = [];

    /* 1) الألوان: متغيرات على :root (بتسيّد على :root الأصلي) */
    var rootStyle = document.documentElement.style;
    Object.keys(COLORS).forEach(function (k) {
      var v = get(cfg, 'colors.' + k);
      if (v && v !== DEFAULTS.colors[k]) rootStyle.setProperty(COLORS[k], v);
      else rootStyle.removeProperty(COLORS[k]);
    });

    /* 2) النصوص */
    var nodes = document.querySelectorAll('[data-maz]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i], key = el.getAttribute('data-maz');
      var val = get(cfg, 'text.' + key);
      if (val === undefined) continue;
      var attr = el.getAttribute('data-maz-attr');
      if (attr) { if (el.getAttribute(attr) !== val) el.setAttribute(attr, val); }
      else if (el.textContent !== val) el.textContent = val;
    }

    /* 3) الخطوط */
    if (cfg.type.family && cfg.type.family !== DEFAULTS.type.family) {
      out.push('body{font-family:"' + cfg.type.family + '",system-ui,"Segoe UI",Tahoma,sans-serif}');
      ensureFont(cfg.type.family);
    }
    Object.keys(ROLES).forEach(function (r) {
      var role = ROLES[r], m = get(cfg, 'type.size.' + r), w = get(cfg, 'type.weight.' + r), lh = get(cfg, 'type.lh.' + r);
      var baseProps = [], mq640 = [], mq389 = [], mq900 = [];
      if (m && m !== 1) {
        baseProps.push('font-size:calc(' + role.base + ' * ' + m + ')');
        if (role.max640) mq640.push('font-size:calc(' + role.max640 + ' * ' + m + ')');
        if (role.max389) mq389.push('font-size:calc(' + role.max389 + ' * ' + m + ')');
        if (role.min900) mq900.push('font-size:calc(' + role.min900 + ' * ' + m + ')');
      }
      if (w && Number(w) !== role.w) baseProps.push('font-weight:' + w);
      if (lh && Number(lh) > 0) baseProps.push('line-height:' + lh);
      if (baseProps.length) out.push(role.sel + '{' + baseProps.join(';') + '}');
      if (mq640.length) out.push('@media(max-width:640px){' + role.sel + '{' + mq640.join(';') + '}}');
      if (mq389.length) out.push('@media(max-width:389px){' + role.sel + '{' + mq389.join(';') + '}}');
      if (mq900.length) out.push('@media(min-width:900px){' + role.sel + '{' + mq900.join(';') + '}}');
    });

    /* 4) اللوجو */
    var L = cfg.logo;
    if (!L.headerShow) out.push('.logoBtn{display:none}');
    if (L.headerSize !== 1) {
      out.push('.brand img{width:calc(30px * ' + L.headerSize + ');height:calc(30px * ' + L.headerSize + ')}');
      out.push('@media(min-width:900px){.brand img{width:calc(34px * ' + L.headerSize + ');height:calc(34px * ' + L.headerSize + ')}}');
    }
    if (!L.heroShow) out.push('.hero-kicker img{display:none}');
    if (L.heroSize !== 1) out.push('.hero-kicker img{height:calc(1.15em * ' + L.heroSize + ')}');
    if (!L.footShow) out.push('.foot .big{display:none}');
    if (L.footSize !== 1) out.push('.foot .big{width:calc(66px * ' + L.footSize + ');height:calc(66px * ' + L.footSize + ')}');
    if (!L.nowShow) out.push('.nowbar img{display:none}');
    if (!L.feedShow) out.push('.feedhead img{display:none}');

    /* 5) التخطيط */
    var Y = cfg.layout;
    if (Y.heroPad !== 1) {
      out.push('.hero{padding:calc(78px * ' + Y.heroPad + ') 0 calc(34px * ' + Y.heroPad + ')}');
      out.push('@media(max-width:640px){.hero{padding:calc(38px * ' + Y.heroPad + ') 0 calc(22px * ' + Y.heroPad + ')}}');
      out.push('@media(min-width:900px){.hero{padding:calc(64px * ' + Y.heroPad + ') 0 calc(30px * ' + Y.heroPad + ')}}');
    }
    if (Y.catGap !== 1) {
      out.push('.cat{padding-top:calc(14px * ' + Y.catGap + ')}');
      out.push('@media(min-width:900px){.cat{padding-top:calc(18px * ' + Y.catGap + ')}}');
    }
    if (Y.cardW !== 1) {
      out.push('.card,.cthumb{width:calc(150px * ' + Y.cardW + ')}');
      out.push('@media(min-width:900px){.card,.cthumb{width:calc(200px * ' + Y.cardW + ')}}');
    }
    if (Y.heroAlign === 'center') {
      out.push('.hero .wrap{text-align:center}');
      out.push('.hero-actions{justify-content:center}');
      out.push('.hero-lead{margin-inline:auto}');
      out.push('.hero-kicker .kick{justify-content:center}');
    }

    /* 6) الأزرار */
    var B = cfg.buttons;
    if (!B.ytShow) out.push('.brand a.yt{display:none}');
    if (!B.shareShow) out.push('.shareTop{display:none}');
    if (B.radius !== 999) out.push('.btn{border-radius:' + B.radius + 'px}');
    if (B.btnPad !== 1) out.push('.btn{padding:calc(12px * ' + B.btnPad + ') calc(26px * ' + B.btnPad + ')}');

    css().textContent = out.join('\n');

    /* 7) ترتيب/إخفاء الأقسام */
    var feed = document.getElementById('feed');
    var SECTIONS = {
      hero: '.hero', search: '.searchwrap', head: '.feedhead',
      cats: '#cats', foot: '.foot'
    };
    if (feed) {
      var order = Y.order && Y.order.length ? Y.order : DEFAULTS.layout.order;
      order.forEach(function (name) {
        var el = feed.querySelector(SECTIONS[name]);
        if (el) feed.appendChild(el);
      });
      Object.keys(SECTIONS).forEach(function (name) {
        var el = feed.querySelector(SECTIONS[name]);
        if (!el) return;
        var hide = Y.hidden && Y.hidden[name];
        if (hide) { el.style.display = 'none'; el.setAttribute('data-maz-hidden', '1'); }
        else if (el.getAttribute('data-maz-hidden')) { el.style.display = ''; el.removeAttribute('data-maz-hidden'); }
      });
    }

    /* 8) ترتيب أزرار الهيدر */
    var brand = document.querySelector('.brand');
    if (brand) {
      var map = { share: brand.querySelector('.shareTop'), yt: brand.querySelector('a.yt') };
      var order2 = B.barOrder && B.barOrder.length ? B.barOrder : DEFAULTS.buttons.barOrder;
      order2.forEach(function (k) { if (map[k]) brand.appendChild(map[k]); });
    }

    /* 9) القوائم والأعمال */
    applyMenus(cfg);
    applyWorks(cfg);

    /* 10) لو محتوى قائمة اتغيّر، خلّي الصفحة ترسم تاني */
    var sig = JSON.stringify((cfg.menus && cfg.menus.items) || {});
    if (lastItems !== null && sig !== lastItems && typeof window.mazRerender === 'function') {
      setTimeout(function () { window.mazRerender(); }, 0);
    }
    lastItems = sig;
  }

  function applyMenus(cfg) {
    var catsEl = document.getElementById('cats');
    if (!catsEl) return;
    var secs = Array.prototype.slice.call(catsEl.querySelectorAll('.cat'));
    if (!secs.length) return;
    var byId = {};
    secs.forEach(function (s) { byId[s.getAttribute('data-cat')] = s; });
    (cfg.menus.order || []).forEach(function (id) {
      if (byId[id]) { catsEl.appendChild(byId[id]); delete byId[id]; }
    });
    Object.keys(byId).forEach(function (id) { catsEl.appendChild(byId[id]); });
    secs.forEach(function (s) {
      var id = s.getAttribute('data-cat');
      var h2 = s.querySelector('h2');
      var label = cfg.menus.labels && cfg.menus.labels[id];
      if (h2) {
        if (label) { if (h2.textContent !== label) { h2.textContent = label; h2.setAttribute('data-maz-label', '1'); } }
        else if (h2.getAttribute('data-maz-label')) { h2.removeAttribute('data-maz-label'); }
      }
      var hide = cfg.menus.hidden && cfg.menus.hidden[id];
      if (hide) { s.style.display = 'none'; s.setAttribute('data-maz-hidden', '1'); }
      else if (s.getAttribute('data-maz-hidden')) { s.style.display = ''; s.removeAttribute('data-maz-hidden'); }
    });
  }

  function applyWorks(cfg) {
    var cards = document.querySelectorAll('.card[data-id]');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], id = c.getAttribute('data-id');
      var ov = cfg.works && cfg.works[id];
      var t = c.querySelector('.ctitle');
      if (t) {
        if (ov && ov.title) { if (t.textContent !== ov.title) { t.textContent = ov.title; t.setAttribute('data-maz-title', '1'); } }
        else if (t.getAttribute('data-maz-title')) { t.removeAttribute('data-maz-title'); }
      }
      if (ov && ov.hidden) { c.style.display = 'none'; c.setAttribute('data-maz-hidden', '1'); }
      else if (c.getAttribute('data-maz-hidden')) { c.style.display = ''; c.removeAttribute('data-maz-hidden'); }
    }
  }

  function ensureFont(name) {
    var id = 'maz-font-' + name.replace(/\s+/g, '-');
    if (document.getElementById(id)) return;
    var l = document.createElement('link');
    l.id = id; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + name.replace(/ /g, '+') + ':wght@400;600;700;800;900&display=swap';
    document.head.appendChild(l);
  }

  /* ------------------------------ الواجهة ------------------------------ */
  function load() {
    var loc = readLocal();
    var base = merge(DEFAULTS, bakedCfg || {});
    return localIsNewer(loc) ? merge(base, loc) : base;
  }

  function save(cfg) {
    try {
      cfg.savedAt = new Date().toISOString();
      localStorage.setItem(KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  function fetchBaked() {
    if (!bakedPromise) {
      bakedPromise = fetch(BAKED + '?v=' + Date.now(), { cache: 'no-store' }).then(function (r) {
        return r.ok ? r.json() : null;
      }).then(function (j) {
        if (j) {
          bakedCfg = j.config || j;
          bakedAt = stamp(j.savedAt) || stamp(bakedCfg.savedAt);
        }
        return bakedCfg;
      }).catch(function () { return null; });
    }
    return bakedPromise;
  }

  function init() {
    apply(load());
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin && e.origin !== 'null') return;
      var d = e.data;
      if (!d || d.type !== 'maz-config' || !d.cfg) return;
      apply(merge(DEFAULTS, d.cfg));
    });
    /* ملف الإعدادات المخبوز (لو موجود) بيطبّق على كل الزوار — بنكسّر الكاش كل مرة */
    fetchBaked().then(function () { apply(load()); });
  }

  /* ======================================================================
     MazStore — وحدة الحفظ (قابلة للتبديل)
     الواجهة والمعاينة مش بتعرف حاجة عن الطريقة؛ بتكلّم MazStore.save(cfg) وخلاص.
     المحوّلات: local (الجهاز بس) و github (يكتب site-config.json في الريبو →
     كل الزوار يشوفوا التغيير بعد ما GitHub Pages يبني).
     التوكن بيتخزن في localStorage على جهاز المالك بس، وعمره ما بيتحفظ في الريبو.
     ====================================================================== */
  var GH = { owner: 'osamafwz', repo: 'mazazeek', path: 'site-config.json', branch: 'main' };
  var TKEY = 'maz.gh.token';

  function ghToken() { try { return localStorage.getItem(TKEY) || ''; } catch (e) { return ''; } }
  function ghSetToken(t) { try { t ? localStorage.setItem(TKEY, t) : localStorage.removeItem(TKEY); } catch (e) {} }

  function b64utf8(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function ghUrl() {
    return 'https://api.github.com/repos/' + GH.owner + '/' + GH.repo + '/contents/' + GH.path;
  }

  function ghHeaders(t) {
    return {
      'Authorization': 'Bearer ' + t,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
  }

  var MazStore = {
    GH: GH,
    token: ghToken,
    setToken: ghSetToken,
    mode: function () { return ghToken() ? 'github' : 'local'; },

    /* هل التوكن شغال وله صلاحية كتابة على الريبو؟ */
    check: function () {
      var t = ghToken();
      if (!t) return Promise.resolve({ ok: false, why: 'nokey' });
      return fetch('https://api.github.com/repos/' + GH.owner + '/' + GH.repo, { headers: ghHeaders(t) })
        .then(function (r) {
          if (r.status === 401) return { ok: false, why: 'badkey' };
          if (r.status === 404) return { ok: false, why: 'norepo' };
          if (!r.ok) return { ok: false, why: 'http' + r.status };
          return r.json().then(function (j) {
            var can = !!(j.permissions && j.permissions.push);
            return { ok: can, why: can ? 'ok' : 'nopush', repo: j.full_name };
          });
        })
        .catch(function () { return { ok: false, why: 'offline' }; });
    },

    /* آخر نسخة محفوظة على السيرفر */
    pull: function () {
      var t = ghToken();
      var h = t ? ghHeaders(t) : { 'Accept': 'application/vnd.github+json' };
      return fetch(ghUrl() + '?ref=' + GH.branch + '&t=' + Date.now(), { headers: h, cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.content) return null;
          var raw = atob(j.content.replace(/\s/g, ''));
          var bytes = new Uint8Array(raw.length);
          for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
          var cfg = JSON.parse(new TextDecoder().decode(bytes));
          return { config: cfg.config || cfg, sha: j.sha, commit: (j.html_url || '') };
        })
        .catch(function () { return null; });
    },

    /* الحفظ: محلي دايمًا + على السيرفر لو فيه توكن */
    save: function (cfg) {
      var payload = { v: 1, savedAt: new Date().toISOString(), config: cfg };
      if (!ghToken()) {
        return Promise.resolve({ ok: true, mode: 'local', message: 'اتحفظ على الجهاز ده بس' });
      }
      var t = ghToken();
      var body = { message: 'config: save from control page', content: b64utf8(JSON.stringify(payload, null, 2)), branch: GH.branch };
      return fetch(ghUrl() + '?ref=' + GH.branch, { headers: ghHeaders(t), cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (j && j.sha) body.sha = j.sha;
          return fetch(ghUrl(), { method: 'PUT', headers: ghHeaders(t), body: JSON.stringify(body) });
        })
        .then(function (r) {
          if (!r.ok) return r.json().then(function (e) { return { ok: false, mode: 'github', message: (e && e.message) || ('HTTP ' + r.status) }; });
          return r.json().then(function (j) {
            var sha = (j.commit && j.commit.sha) || '';
            try { localStorage.setItem('maz.gh.last', JSON.stringify({ sha: sha, at: Date.now() })); } catch (e) {}
            return { ok: true, mode: 'github', sha: sha, message: 'اتحفظ على السيرفر' };
          });
        })
        .catch(function () { return { ok: false, mode: 'github', message: 'الشبكة قطع — اتحفظ على الجهاز بس' }; });
    },

    last: function () { try { return JSON.parse(localStorage.getItem('maz.gh.last') || 'null'); } catch (e) { return null; } }
  };
  window.MazStore = MazStore;

  function curCfg(){ return active || load(); }

  window.MazTheme = {
    KEY: KEY,
    /* يجيب النسخة المخبوزة من السيرفر بدون ما يطبّقها على الصفحة (للّوحة) */
    loadBaked: fetchBaked,
    /* حالة النسختين — للمعاينة وللتشخيص */
    state: function () {
      var loc = readLocal();
      return {
        localSavedAt: (loc && loc.savedAt) || null,
        bakedSavedAt: bakedAt ? new Date(bakedAt).toISOString() : null,
        usingLocal: localIsNewer(loc)
      };
    },
    /* محتوى القوائم: لو المستخدم عدّل قائمة، بقت ids صريحة */
    listItems: function (catId) {
      var it = get(curCfg(), 'menus.items.' + catId);
      return (it && it.length) ? it.slice() : null;
    },
    /* فيديو مضاف من اللوحة (مش موجود في data.json) */
    work: function (id) {
      var w = get(curCfg(), 'works.' + id) || {};
      return { id: id, title: w.title || id, duration: w.duration || '', mp3: w.mp3 || null, tags: w.tags || [] };
    },
    DEFAULTS: DEFAULTS,
    ROLES: ROLES,
    COLORS: COLORS,
    FONTS: FONTS,
    merge: merge,
    clone: clone,
    get: get,
    set: set,
    load: load,
    save: save,
    clear: clear,
    apply: apply,
    init: init,
    refresh: function () { apply(active || load()); },
    t: function (k) { var v = get(active || DEFAULTS, 'text.' + k); return v === undefined ? '' : v; }
  };
})();
