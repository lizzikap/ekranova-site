(function () {
'use strict';
/* ---------- utils ---------- */
var store = {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
var LOC = { pl: 'pl-PL', ru: 'ru-RU', uk: 'uk-UA' };
var SITE = document.documentElement.getAttribute('data-site') === '1';
var SLUG = { '': '', ekrany: 'ekrany-led', konfigurator: 'konfigurator', montaz: 'montaz', serwis: 'tresci-i-serwis', kontakt: 'kontakt', polityka: 'polityka-prywatnosci' };
var UNSLUG = {}; Object.keys(SLUG).forEach(function (k) { UNSLUG[SLUG[k]] = k; });
var lang = store.get('led.lang', 'pl'); if (!LOC[lang]) lang = 'pl';
if (SITE) { var seg0 = location.pathname.split('/')[1]; lang = LOC[seg0] ? seg0 : 'pl'; }
function t(k, v) { var s = (I18N[lang] && I18N[lang][k]) || I18N.pl[k] || k; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function nf(n, min, max) { return Number(n).toLocaleString(LOC[lang], { minimumFractionDigits: min || 0, maximumFractionDigits: max === undefined ? (min || 0) : max }); }
function len(n) { return nf(n, 2, 2); }                 // metry
function area(n) { return nf(n, 2, 4); }               // m² – do 4 miejsc, by odróżnić warianty
function money(gr) { return nf(gr / 100, 2, 2) + ' zł'; }
function zl(n) { return nf(n, 0) + ' zł'; }
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function toast(msg, ms) { var el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, ms || 2600); }
function model(id) { for (var i = 0; i < MODELS.length; i++) if (MODELS[i].id === id) return MODELS[i]; return null; }
function svc(id) { for (var i = 0; i < SERVICES.length; i++) if (SERVICES[i].id === id) return SERVICES[i]; return null; }
function pkg(id) { for (var i = 0; i < PACKAGES.length; i++) if (PACKAGES[i].id === id) return PACKAGES[i]; return null; }
function spec(id, k) { return SPECS[id] && SPECS[id][k] != null ? SPECS[id][k] : null; }

/* ---------- images (oryginały, bez zmian) ---------- */
var IMG = { fern: '/lobby-fern.jpg', empty: '/lobby-empty.png', cinema: '/cinema-archer.jpg', frame: '/frame-archer.jpg', square: '/cinema-square.jpg' };
var REG = { // obszar ekranu na oryginalnym zdjęciu – kadrowanie tylko w CSS
  nature: { src: IMG.fern, W: 1456, H: 816, r: [272, 96, 910, 524] },
  ad: { src: IMG.cinema, W: 1456, H: 816, r: [322, 238, 813, 350] }
};
function texStyle(reg, w, h) {
  var s = Math.max(w / reg.r[2], h / reg.r[3]);
  var x = -(reg.r[0] * s) - (reg.r[2] * s - w) / 2, y = -(reg.r[1] * s) - (reg.r[3] * s - h) / 2;
  return 'background-image:url(' + reg.src + ');background-size:' + (reg.W * s) + 'px ' + (reg.H * s) + 'px;background-position:' + x + 'px ' + y + 'px;background-repeat:no-repeat';
}
function fitTex(root) { $$('[data-tex]', root).forEach(function (el) { var r = REG[el.getAttribute('data-tex')]; if (r && el.clientWidth) el.setAttribute('style', el.getAttribute('data-base') + ';' + texStyle(r, el.clientWidth, el.clientHeight)); }); }
function slot(label, w, h, ratio, extra) {
  return '<div class="slot" style="aspect-ratio:' + ratio.replace(':', '/') + (extra || '') + '"><span class="lbl">' + t('slot.need') + '</span><b>' + esc(label) + '</b><span class="mono">' + t('slot.size', { w: w, h: h, r: ratio }) + '</span></div>';
}
var LOBBY = { src: IMG.empty, W: 1675, H: 939, corners: [[0.14, 0.128], [0.86, 0.128], [0.86, 0.767], [0.14, 0.767]], wallW: 6, wallH: 3 };

/* ---------- industries ---------- */
var IND = [
  { id: 'hotel', obj: 'hotel', env: 'indoor', ip: 'mid', img: '/app-hotel.jpg' },
  { id: 'mall', obj: 'mall', env: 'indoor', ip: 'mid', img: '/app-mall.jpg' },
  { id: 'studio', obj: 'studio', env: 'indoor', ip: 'fine', img: '/app-studio.jpg' },
  { id: 'restaurant', obj: 'restaurant', env: 'indoor', ip: 'mid', img: '/app-restaurant.jpg' },
  { id: 'car', obj: 'car', env: 'indoor', ip: 'mid', img: '/app-car2.jpg' },
  { id: 'club', obj: 'club', env: 'indoor', ip: 'mid', img: '/app-club.jpg' },
  { id: 'conf', obj: 'office', env: 'indoor', ip: 'fine', img: '/app-conf.jpg' },
  { id: 'street', obj: 'other', env: 'outdoor', ip: 'out', img: '/app-street.jpg' }
];
var OBJ = ['restaurant', 'hotel', 'mall', 'car', 'club', 'cinema', 'studio', 'office', 'agency', 'events', 'private', 'other'];
var NAV = [['', 'nav.home'], ['ekrany', 'nav.screens'], ['konfigurator', 'nav.config'], ['montaz', 'nav.install'], ['serwis', 'nav.service'], ['kontakt', 'nav.contact']];
function link(path, q, lg) {
  if (SITE) { var L0 = lg || lang, sl = SLUG[path || ''] || '', u = L0 === 'pl' ? '/' + sl : '/' + L0 + (sl ? '/' + sl : ''), qs = []; if (q) for (var k in q) qs.push(encodeURIComponent(k) + '=' + encodeURIComponent(q[k])); return u + (qs.length ? '?' + qs.join('&') : ''); }
  var s = '#' + (path || 'start'); if (q) for (var k2 in q) s += '--' + k2 + '--' + q[k2]; return s;
}
function hashToPath(h) { var r = parseHashStr(h); return link(r.path, Object.keys(r.q).length ? r.q : null); }

/* ---------- router ---------- */
function parseHash() {
  if (SITE) {
    var segs = location.pathname.split('/').filter(Boolean), p = UNSLUG[(LOC[segs[0]] ? segs[1] : segs[0]) || ''], q0 = {};
    if (p === undefined) p = '';
    location.search.replace(/^\?/, '').split('&').forEach(function (kv) { if (!kv) return; var i = kv.indexOf('='); q0[decodeURIComponent(i < 0 ? kv : kv.slice(0, i))] = decodeURIComponent(i < 0 ? '' : kv.slice(i + 1)); });
    return { path: p, q: q0 };
  }
  return parseHashStr(location.hash);
}
function parseHashStr(hs) {
  var parts = hs.replace(/^#/, '').split('--'), h = parts[0] === 'start' ? '' : parts[0], q = {};
  if (h === 'zastosowania') return { path: '', q: { go: 'where' } };
  if (h === 'content-studio') return { path: 'serwis', q: {} };
  if (h === 'o-nas') return { path: 'kontakt', q: {} };
  if (h === 'realizacje') return { path: '', q: {} };
  if (h === 'p') return { path: 'konfigurator', q: { p: parts[1] || '' } };
  for (var i = 1; i + 1 < parts.length; i += 2) q[parts[i]] = parts[i + 1];
  return { path: h, q: q };
}
var cur = null;
function render(keepScroll) {
  if (SITE && /^#[a-z]/.test(location.hash)) { location.replace(hashToPath(location.hash)); return; }
  var r = parseHash(); var page = PAGES[r.path] || PAGES[''];
  if (r.path !== 'konfigurator') stopVideo();
  document.documentElement.lang = lang;
  $('#nav').innerHTML = NAV.slice(1).map(function (n) { return '<a href="' + link(n[0]) + '" class="' + (r.path === n[0] ? 'on' : '') + '">' + t(n[1]) + '</a>'; }).join('');
  $('#drawer').innerHTML = NAV.map(function (n) { return '<a href="' + link(n[0]) + '">' + t(n[1]) + '</a>'; }).join('') + '<a href="#konfigurator" class="btn pri" style="margin-top:14px">' + t('cta.design') + '</a><button class="btn" style="margin-top:8px" data-form="consult">' + t('cta.consult') + '</button><button class="btn" style="margin-top:8px" data-form="have">' + t('cta.have') + '</button>';
  $('#langs').innerHTML = ['pl', 'ru', 'uk'].map(function (l) { return '<button data-lang="' + l + '" class="' + (l === lang ? 'on' : '') + '" aria-label="' + t('misc.lang') + ' ' + l.toUpperCase() + '">' + l.toUpperCase() + '</button>'; }).join('');
  $$('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
  $('#foot').innerHTML = footer();
  $('#app').innerHTML = page.html(r.q) + (STRIP.indexOf(r.path) >= 0 ? orderStrip() : '');
  var mc = $('#mcta'), showM = r.path !== 'konfigurator';
  mc.innerHTML = showM ? '<a class="btn pri" href="#konfigurator">' + t('cta.design') + '</a><button class="btn" data-form="consult">' + t('how.consultShort') + '</button>' : '';
  document.body.classList.toggle('has-mcta', showM);
  if (page.after) page.after(r.q);
  if (SITE) $$('a[href^="#"]').forEach(function (x) { var h = x.getAttribute('href'); if (h.length > 1 && !x.hasAttribute('data-privacy') && !x.hasAttribute('data-cookies')) x.setAttribute('href', hashToPath(h)); });
  fitTex(document);
  document.title = I18N[lang]['seo.' + (r.path || 'home') + '.t'] || ('Pikselownia · ' + t((NAV.filter(function (n) { return n[0] === r.path; })[0] || NAV[0])[1]));
  if (!keepScroll && cur !== r.path + JSON.stringify(r.q)) window.scrollTo(0, 0);
  cur = r.path + JSON.stringify(r.q);
  $('#drawer').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
  fitNav();
}
function fitNav() { var hd = $('header'), n = $('#nav'); hd.classList.remove('narrow'); if (window.innerWidth <= 900 || n.scrollWidth > n.clientWidth + 1) hd.classList.add('narrow'); }
window.addEventListener('hashchange', function () { if (SITE) { if (location.hash.length > 1) location.replace(hashToPath(location.hash)); return; } render(false); });
window.addEventListener('resize', function () { fitNav(); fitTex(document); if (CFG.mounted) drawStage(); });


/* ---------- analityka + zgoda (RODO) ---------- */
var TR = window.TRACK || {}, TRON = SITE && !!(TR.ga4 || TR.metaPixel), TRLOADED = false;
function consent() { return store.get('led.consent', null); }
function loadTrackers() {
  var c = consent(); if (!TRON || !c || TRLOADED) return; TRLOADED = true;
  if (TR.ga4 && c.an) {
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', TR.ga4, { anonymize_ip: true });
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(TR.ga4); document.head.appendChild(s);
  }
  if (TR.metaPixel && c.ad) {
    (function (f, b, e, v, n, t, s2) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = true; t.src = v; s2 = b.getElementsByTagName(e)[0]; s2.parentNode.insertBefore(t, s2); })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', TR.metaPixel); fbq('track', 'PageView');
  }
}
var FB_STD = { generate_lead: 'Lead', contact: 'Contact', view_price: 'ViewContent' };
function track(name, params) {
  try {
    var c = consent(); if (!TRON || !c) return;
    if (window.gtag && c.an) gtag('event', name, params || {});
    if (window.fbq && c.ad) { if (FB_STD[name]) fbq('track', FB_STD[name], params || {}); else fbq('trackCustom', name, params || {}); }
  } catch (e) {}
}
function cookieBar(force) {
  if (!TRON) return; if (consent() && !force) return loadTrackers();
  var bar = $('#cookiebar'); if (!bar) { bar = document.createElement('div'); bar.id = 'cookiebar'; bar.className = 'cookiebar'; document.body.appendChild(bar); }
  var c = consent() || { an: false, ad: false };
  bar.innerHTML = '<div class="wrap cbwrap"><div class="cbtext"><b>' + t('ck.title') + '</b><span>' + t('ck.text') + ' <a href="' + link('polityka') + '">' + t('f.privacy') + '</a></span>' +
    '<div class="cbopts" hidden><label><input type="checkbox" checked disabled> ' + t('ck.need') + '</label><label><input type="checkbox" id="ckAn"' + (c.an ? ' checked' : '') + '> ' + t('ck.an') + '</label><label><input type="checkbox" id="ckAd"' + (c.ad ? ' checked' : '') + '> ' + t('ck.ad') + '</label></div></div>' +
    '<div class="row cbbtns"><button class="btn sm" id="ckSet">' + t('ck.settings') + '</button><button class="btn sm" id="ckNo">' + t('ck.reject') + '</button><button class="btn pri sm" id="ckYes">' + t('ck.accept') + '</button></div></div>';
  bar.classList.add('show');
  function done(an, ad) { var prev = consent(); store.set('led.consent', { an: an, ad: ad, d: new Date().toISOString().slice(0, 10) }); bar.classList.remove('show'); if (prev && ((prev.an && !an) || (prev.ad && !ad))) location.reload(); else loadTrackers(); }
  $('#ckYes').onclick = function () { done(true, true); };
  $('#ckNo').onclick = function () { done(false, false); };
  $('#ckSet').onclick = function () { var o = $('.cbopts', bar); if (o.hidden) { o.hidden = false; this.textContent = t('ck.save'); } else done($('#ckAn').checked, $('#ckAd').checked); };
}
/* ---------- global clicks ---------- */
document.addEventListener('click', function (e) {
  if (SITE) { var ha = e.target.closest('a[href^="#"]'); if (ha && ha.getAttribute('href').length > 1 && !ha.hasAttribute('data-privacy') && !ha.hasAttribute('data-cookies')) { e.preventDefault(); location.href = hashToPath(ha.getAttribute('href')); return; } }
  var ck = e.target.closest('[data-cookies]'); if (ck) { e.preventDefault(); cookieBar(true); return; }
  var ml = e.target.closest('a[href^="mailto:"]'); if (ml) track('contact', { method: 'email' });
  var a = e.target.closest('[data-lang],[data-form],#burger,[data-privacy],[data-close]');
  if (!a) return;
  if (a.hasAttribute('data-lang')) { var nl = a.getAttribute('data-lang'); store.set('led.lang', nl); if (SITE) { var rr = parseHash(); location.href = link(rr.path, Object.keys(rr.q).length ? rr.q : null, nl); return; } lang = nl; render(true); }
  else if (a.hasAttribute('data-form')) { e.preventDefault(); openForm(a.getAttribute('data-form'), { svc: a.getAttribute('data-svc'), pkg: a.getAttribute('data-pkg'), need: a.getAttribute('data-need'), model: a.getAttribute('data-model'), cat: a.getAttribute('data-cat') }); }
  else if (a.id === 'burger') { var d = $('#drawer'); d.classList.toggle('open'); a.setAttribute('aria-expanded', d.classList.contains('open')); }
  else if (a.hasAttribute('data-privacy')) { e.preventDefault(); openDialog('<div class="policy">' + policyHtml() + '</div><div class="row" style="margin-top:12px"><button class="btn" data-close>' + t('f.close') + '</button></div>'); }
  else if (a.hasAttribute('data-close')) closeDialog();
});
$('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeDialog(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDialog(); });

var STRIP = ['ekrany', 'montaz', 'serwis'];
function orderStrip() {
  return '<section class="sec alt"><div class="wrap"><div class="head"><h2>' + t('how.title') + '</h2></div><div class="steps9" style="grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));margin-bottom:28px">' +
    [1, 2, 3].map(function (i) { return '<div><span class="mono" style="font-size:12px;color:var(--acc)">0' + i + '</span><span style="font-size:18px;font-weight:500">' + t('how.' + i) + '</span></div>'; }).join('') +
    '</div><div class="row"><a class="btn pri" href="#konfigurator">' + t('cta.design') + '</a><button class="btn" data-form="consult">' + t('cta.consult') + '</button><button class="btn" data-form="have">' + t('cta.have') + '</button></div></div></section>';
}
function footer() {
  return '<div style="display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap"><div style="display:flex;flex-direction:column;gap:8px"><span class="logo"><span class="logoimg" role="img" aria-label="Pikselownia"></span></span><span>RALT Sp. z o.o. · NIP 5252997047 · ul. Marcina Kasprzaka 31/119, 01-234 Warszawa</span><span><a href="mailto:kontakt@pikselownia.eu">kontakt@pikselownia.eu</a></span></div>' +
    '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">' + NAV.slice(1).map(function (n) { return '<a href="' + link(n[0]) + '">' + t(n[1]) + '</a>'; }).join('') + '<a href="' + link('polityka') + '">' + t('f.privacy') + '</a>' + (TRON ? '<a href="#" data-cookies>' + t('ck.settings') + '</a>' : '') + (SITE ? '' : '<a href="#zgloszenia">Zgłoszenia (prototyp)</a>') + '</div></div>';
}

/* ---------- shared blocks ---------- */
function heroImg(src, w, h, alt, eager) { return '<img src="' + src + '" width="' + w + '" height="' + h + '" alt="' + esc(alt) + '"' + (eager ? '' : ' loading="lazy"') + ' decoding="async">'; }
function rateText(m) { return m.rate ? t('from') + ' ' + zl(m.rate) + '/m²' : t('rate.indiv'); }
function rateTag(m) { return m.rate ? '<span class="tag">' + t(m.rateStatus === 'offer' ? 'rate.offer' : 'rate.prelim') + '</span>' : ''; }
function texPct(reg, ar) { // kadr "cover" w procentach – skaluje się sam z elementem (ar = szer./wys. elementu)
  var rw = reg.r[2], rh = reg.r[3], k = Math.max(1 / rw, 1 / (rh * ar)), bw = reg.W * k, bh = reg.H * k * ar;
  var x = -(reg.r[0] * k) - (rw * k - 1) / 2, y = -(reg.r[1] * k * ar) - (rh * k * ar - 1) / 2;
  return 'background-image:url(' + reg.src + ');background-repeat:no-repeat;background-size:' + (bw * 100) + '% ' + (bh * 100) + '%;background-position:' + (bw === 1 ? 0 : x / (1 - bw) * 100) + '% ' + (bh === 1 ? 0 : y / (1 - bh) * 100) + '%';
}
function screenOverlay(fr) { // ekran z teksturą na pustej ścianie 1675×939
  var base = 'position:absolute;left:' + fr[0] * 100 + '%;top:' + fr[1] * 100 + '%;width:' + fr[2] * 100 + '%;height:' + fr[3] * 100 + '%;';
  var tx = texPct(REG.ad, (fr[2] * 1675) / (fr[3] * 939));
  return '<div style="' + base + tx + ';filter:blur(38px);opacity:.55;transform:scale(1.25)"></div><div style="' + base + tx + ';box-shadow:0 0 60px rgba(255,200,140,.28)"></div>';
}
var BA_FR = [0.2696, 0.1919, 0.4608, 0.5112]; // P1.53 6×5 = 3,84×2,40 m na ścianie 6×3 m
function pkgCards() {
  var feats = { basic: ['b1', 'b2', 'b3', 'b4'], business: ['u1', 'u2', 'u3', 'u4', 'u5'], premium: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'] };
  return '<div class="grid">' + PACKAGES.map(function (p) {
    return '<div class="card pkg' + (p.recommended ? ' rec' : '') + '">' + (p.recommended ? '<span class="badge">' + t('pkg.rec') + '</span>' : '') +
      '<h3>' + t('pkg.' + p.id) + '</h3><div><span class="price">' + zl(p.price) + '</span> <span class="dim">' + t('net') + ' / ' + t('month') + '</span></div>' +
      '<ul class="ticks">' + feats[p.id].map(function (f) { return '<li>' + t('pkg.' + f) + '</li>'; }).join('') + '</ul>' +
      '<button class="btn' + (p.recommended ? ' pri' : '') + '" style="margin-top:auto" data-form="care" data-pkg="' + p.id + '">' + t('cta.choose') + '</button></div>';
  }).join('') + '</div><div class="note" style="margin-top:16px;display:flex;flex-direction:column;gap:4px"><span>' + t('pkg.n1') + '</span><span>' + t('pkg.n2') + '</span><span>' + t('pkg.n3') + '</span></div>';
}
function steps9() { return '<div class="steps9">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<div><span class="mono" style="font-size:12px;color:var(--acc)">0' + i + '</span><span style="font-size:17px;font-weight:500">' + t('st.' + i) + '</span></div>'; }).join('') + '</div>'; }
function indTile(x, big) {
  var vis = x.img ? '<div style="position:relative">' + heroImg(x.img, 1456, 816, t('ind.' + x.id)) + '<span class="concept">' + t('concept') + '</span></div>' : slot(t('ind.' + x.id), 1920, 1080, '16:9');
  var href = link('konfigurator', { obj: x.obj, env: x.env });
  return '<div style="display:flex;flex-direction:column;gap:10px"><a href="' + href + '" style="display:flex;flex-direction:column;gap:10px">' + vis + '<h3>' + t('ind.' + x.id) + ' →</h3></a>' + (big ? '<p class="muted">' + t('ib.' + x.id) + '</p><span class="tag" style="align-self:flex-start">' + t('ip.' + x.ip) + '</span><a class="btn sm" style="align-self:flex-start" href="' + link('konfigurator', { obj: x.obj, env: x.env }) + '">' + t('cta.configure') + '</a>' : '') + '</div>';
}
function baSection() {
  return '<section class="sec"><div class="wrap"><div class="head"><h2>' + t('ba.title') + '</h2><span class="lbl">' + t('ba.hint') + '</span></div>' +
    '<div class="ba" id="ba">' + heroImg(IMG.empty, 1675, 939, t('ba.before')) +
    '<div class="after" id="baAfter" style="clip-path:inset(0 0 0 50%)">' + heroImg(IMG.empty, 1675, 939, t('ba.after')) + screenOverlay(BA_FR) + '</div>' +
    '<div class="bar" id="baBar" style="left:50%"></div><button class="knob" id="baKnob" style="left:50%" aria-label="' + t('ba.hint') + '">↔</button>' +
    '<span class="lb" style="left:16px">' + t('ba.before') + '</span><span class="lb" style="right:16px">' + t('ba.after') + '</span><span class="concept">' + t('concept') + '</span></div></div></section>';
}
function bindBA() {
  var ba = $('#ba'); if (!ba) return; var drag = false;
  function set(p) { p = Math.max(0, Math.min(100, p)); $('#baAfter').style.clipPath = 'inset(0 0 0 ' + p + '%)'; $('#baBar').style.left = p + '%'; $('#baKnob').style.left = p + '%'; ba._p = p; }
  function at(e) { var r = ba.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
  ba.addEventListener('pointerdown', function (e) { drag = true; ba.setPointerCapture(e.pointerId); at(e); });
  ba.addEventListener('pointermove', function (e) { if (drag) at(e); });
  ba.addEventListener('pointerup', function () { drag = false; });
  $('#baKnob').addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') set((ba._p || 50) - 5); if (e.key === 'ArrowRight') set((ba._p || 50) + 5); });
}

function whereSection() {
  return '<section class="sec where" id="where"><div class="wrap"><div class="head"><div style="display:flex;flex-direction:column;gap:10px"><span class="lbl">' + t('where.kicker') + '</span><h2>' + t('where.title') + '</h2></div>' +
    '<div class="row warr"><button class="btn sm" data-wdir="-1" aria-label="←">←</button><button class="btn sm" data-wdir="1" aria-label="→">→</button></div></div></div>' +
    '<div class="wrail" id="wrail">' + IND.map(function (x) {
      return '<a class="wcard" href="' + link('konfigurator', { obj: x.obj, env: x.env }) + '"><div class="wimg"><img src="' + x.img + '" width="1456" height="816" alt="' + esc(t('ind.' + x.id)) + '" loading="lazy" decoding="async"><span class="wtag">' + t('ind.' + x.id) + '</span></div>' +
        '<div class="wcap"><p>' + t('ib.' + x.id) + '</p><span class="wgo">' + t('where.cta') + ' →</span></div></a>';
    }).join('') + '</div></section>';
}
function bindWhere() {
  var r = $('#wrail'); if (!r) return;
  $$('[data-wdir]').forEach(function (b) { b.addEventListener('click', function () { var c = r.querySelector('.wcard'); r.scrollBy({ left: (+b.getAttribute('data-wdir')) * (c ? c.offsetWidth + 16 : 400), behavior: 'smooth' }); }); });
}
/* ---------- pages ---------- */
var PAGES = {};
PAGES[''] = {
  html: function () {
    return '<section class="hero"><div class="wrap txt"><span class="lbl">' + t('hero.kicker') + '</span><h1>' + t('hero.title') + '</h1><p>' + t('hero.sub') + '</p><div class="ctas"><a class="btn pri" href="#konfigurator">' + t('cta.design') + '</a><button class="btn" data-form="consult">' + t('cta.consult') + '</button></div></div>' +
      '<div class="img"><picture><source media="(max-width:600px)" srcset="' + IMG.square + '">' + heroImg(IMG.cinema, 1456, 816, t('hero.title'), true) + '</picture><span class="concept" style="z-index:2">' + t('concept') + '</span></div></section>' +
      servicesSection() +
      whereSection() +
      '<section class="sec alt"><div class="wrap" style="display:grid;gap:48px;grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr));align-items:center"><div style="display:flex;flex-direction:column;gap:18px"><span class="lbl">' + t('teaser.kicker') + '</span><h2>' + t('teaser.title') + '</h2><p class="muted" style="font-size:18px">' + t('teaser.text') + '</p><ol class="mono" style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;font-size:13px;color:var(--fg2)">' + [1, 2, 3, 4].map(function (i) { return '<li>0' + i + ' · ' + t('teaser.s' + i) + '</li>'; }).join('') + '</ol><a class="btn pri" style="align-self:flex-start" href="#konfigurator">' + t('teaser.cta') + '</a></div>' +
      '<div style="position:relative;aspect-ratio:1456/816;overflow:hidden">' + heroImg('/teaser-lobby.jpg', 1456, 816, t('cfg.demoLobby')) + '</div></div></section>' +
      
      pitchSection() +
      turnkeySection() +
      '<section class="sec alt"><div class="wrap" style="display:flex;justify-content:space-between;align-items:center;gap:32px;flex-wrap:wrap"><div style="max-width:680px;display:flex;flex-direction:column;gap:12px"><h2>' + t('price.title') + '</h2><p class="muted" style="font-size:18px">' + t('price.text') + '</p></div>' +
      '<div class="row"><a class="btn pri" href="#konfigurator">' + t('price.calc') + '</a><a class="btn" href="' + link('konfigurator', { up: 1 }) + '">' + t('price.try') + '</a><button class="btn" data-form="contact">' + t('price.custom') + '</button></div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="head"><h2>' + t('process.title') + '</h2><a class="btn sm" href="#montaz">' + t('nav.install') + ' →</a></div>' + steps9() + '</div></section>' +
      '<section class="sec"><div class="wrap" style="display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap"><div style="max-width:640px;display:flex;flex-direction:column;gap:12px"><h2>' + t('have.title') + '</h2><p class="muted" style="font-size:18px">' + t('have.text') + '</p></div><div class="row"><button class="btn pri" data-form="have">' + t('cta.have') + '</button><button class="btn" data-form="consult">' + t('cta.consult') + '</button></div></div></section>';
  },
  after: function (q) { bindPitch(); bindWhere(); if (q && q.go === 'where') setTimeout(function () { var w = $('#where'); if (w) w.scrollIntoView(); }, 30); }
};

var SVCX = [['consult', 'form:consult'], ['survey', 'form:survey'], ['install', 'montaz'], ['training', 'montaz'], ['content', 'serwis'], ['service', 'serwis']];
function servicesSection() {
  return '<section class="sec"><div class="wrap"><div class="head"><div style="display:flex;flex-direction:column;gap:10px;max-width:720px"><h2>' + t('svcx.title') + '</h2><p class="muted" style="font-size:18px">' + t('svcx.lead') + '</p></div></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))">' +
    SVCX.map(function (s, i) { var f = s[1].indexOf('form:') === 0; return (f ? '<button class="card" style="text-align:left;cursor:pointer;color:inherit" data-form="' + s[1].slice(5) + '">' : '<a class="card" href="#' + s[1] + '">') + '<span class="mono" style="color:var(--acc);font-size:12px">0' + (i + 1) + '</span><h3>' + t('svcx.' + s[0]) + '</h3><p class="muted">' + t('svcx.' + s[0] + 'D') + '</p><span class="dim" style="margin-top:auto">→</span>' + (f ? '</button>' : '</a>'); }).join('') + '</div></div></section>';
}
var CATS = ['indoor', 'outdoor', 'fine', 'flex', 'gob', 'transparent', 'cube', 'rental'];
function turnkeySection() {
  var items = ['viz', 'screen', 'power', 'cables', 'frame', 'delivery', 'install', 'config', 'training'];
  return '<section class="sec"><div class="wrap"><div class="head"><div style="display:flex;flex-direction:column;gap:10px;max-width:720px"><span class="lbl">' + t('tk.kicker') + '</span><h2>' + t('tk.title') + '</h2><p class="muted" style="font-size:18px">' + t('tk.lead') + '</p></div></div>' +
    '<div class="tkgrid">' + items.map(function (k, i) { return '<div class="tk"><span class="mono">' + (i < 9 ? '0' : '') + (i + 1) + '</span><b>' + t('tk.' + k) + '</b><span class="muted">' + t('tk.' + k + 'D') + '</span></div>'; }).join('') + '</div>' +
    '<p class="note" style="margin-top:20px">' + t('tk.extra') + '</p></div></section>';
}
function pitchSection() {
  return '<section class="sec alt"><div class="wrap"><div class="head"><div style="display:flex;flex-direction:column;gap:10px"><h2>' + t('cmp.title') + '</h2><p class="muted">' + t('cmp.lead') + '</p></div><label class="f" style="min-width:240px">' + t('cmp.zoom') + ' <span id="zv" class="mono" style="color:var(--fg)">1×</span><input id="zoom" type="range" min="1" max="8" step="0.5" value="1"></label></div>' +
      '<div class="cmp">' + ['1.53', '2.5', '3.9'].map(function (p) { return '<div style="display:flex;flex-direction:column;gap:8px"><canvas width="600" height="450" data-pitch="' + p + '" aria-label="P' + p + '"></canvas><div class="row" style="justify-content:space-between"><span class="mono">P' + p + '</span><span class="dim mono" style="font-size:12px">' + t('spec.distVal', { a: nf(+p, 0, 2), b: nf(p * 2, 0, 2), c: nf(p * 3, 0, 2) }) + '</span></div></div>'; }).join('') + '</div><p class="note" style="margin-top:12px">' + t('cmp.note') + '</p><a class="btn" style="margin-top:18px" href="#konfigurator">' + t('cmp.cta') + '</a></div></section>';
}
PAGES['ekrany'] = {
  html: function () {
    return '<section class="sec" style="border:0"><div class="wrap"><div style="display:flex;flex-direction:column;gap:12px;max-width:760px;margin-bottom:40px"><h1 style="font-size:clamp(40px,5vw,64px)">' + t('screens.title') + '</h1><p class="muted" style="font-size:18px">' + t('screens.lead2') + '</p></div>' +
      '<div class="grid">' + CATS.map(function (c) {
        var ms = MODELS.filter(function (m) { return m.cats.indexOf(c) >= 0; }), rates = ms.filter(function (m) { return m.rate; }).map(function (m) { return m.rate; });
        var cfg = ms.filter(function (m) { return m.cab; })[0];
        return '<div class="card"><h3>' + t('cat.' + c) + '</h3><p class="muted">' + t('catd.' + c) + '</p>' +
          '<div class="row" style="margin-top:auto">' + (cfg ? '<a class="btn sm pri" href="' + link('konfigurator', { m: cfg.id, env: cfg.env === 'outdoor' ? 'outdoor' : 'indoor' }) + '">' + t('cta.configure') + '</a>' : '') + '<button class="btn sm" data-form="contact" data-cat="' + c + '">' + t('cta.ask') + '</button></div></div>';
      }).join('') + '</div></div></section>' +
      pitchSection() +
      '<section class="sec"><div class="wrap" style="max-width:860px"><h2 style="margin-bottom:24px">' + t('en.title') + '</h2>' + energyForm() + '</div></section>';
  },
  after: function () { bindPitch(); bindEnergy(); }
};

function energyForm() {
  var opts = MODELS.filter(function (m) { return m.cab; }).map(function (m) { return '<option value="' + m.id + '">' + m.name + '</option>'; }).join('');
  return '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))">' +
    '<label class="f">' + t('en.model') + '<select class="inp" id="enM">' + opts + '</select></label>' +
    '<label class="f">' + t('en.area') + '<input class="inp" id="enA" inputmode="decimal" value="' + area(9.216) + '"></label>' +
    '<label class="f">' + t('en.power') + '<input class="inp" id="enP" inputmode="decimal" placeholder=""></label>' +
    '<label class="f">' + t('en.hours') + '<input class="inp" id="enH" inputmode="decimal" value="12"></label>' +
    '<label class="f">' + t('en.days') + '<input class="inp" id="enD" inputmode="decimal" value="30"></label>' +
    '<label class="f">' + t('en.price') + '<input class="inp" id="enC" inputmode="decimal" placeholder=""></label></div>' +
    '<p class="note" id="enNote" style="margin-top:12px"></p><div class="grid" id="enOut" style="margin-top:16px"></div>';
}
function bindEnergy() {
  var ids = ['enM', 'enA', 'enP', 'enH', 'enD', 'enC']; if (!$('#enM')) return;
  function upd() {
    var m = $('#enM').value, pw = spec(m, 'powerAvg');
    if (pw != null && !$('#enP').value) $('#enP').value = nf(pw, 0, 2);
    $('#enNote').textContent = pw == null ? t('en.nodata') : '';
    var a = CALC.parseNum($('#enA').value), p = CALC.parseNum($('#enP').value), h = CALC.parseNum($('#enH').value), d = CALC.parseNum($('#enD').value), c = CALC.parseNum($('#enC').value);
    var r = (a && p && h && d && c) ? CALC.energy(p, a, Math.min(h, 24), Math.min(d, 31), c) : null;
    $('#enOut').innerHTML = r ? [['en.kw', nf(r.kw, 2, 2) + ' kW'], ['en.kwh', nf(r.kwh, 0, 1) + ' kWh'], ['en.cost', nf(r.cost, 2, 2) + ' zł']].map(function (x) { return '<div class="card"><span class="lbl">' + t(x[0]) + '</span><span class="price" style="font-size:28px">' + x[1] + '</span></div>'; }).join('') : '<p class="dim">' + t('en.invalid') + '</p>';
  }
  ids.forEach(function (i) { $('#' + i).addEventListener('input', upd); $('#' + i).addEventListener('change', upd); });
  upd();
}
function bindPitch() {
  var cs = $$('canvas[data-pitch]'); if (!cs.length) return;
  var img = new Image(); img.src = IMG.fern;
  function draw() {
    var z = +$('#zoom').value; $('#zv').textContent = nf(z, 0, 1) + '×';
    var r = REG.nature.r, sw = r[3] * 4 / 3, sx = r[0] + (r[2] - sw) / 2;
    cs.forEach(function (c) {
      var p = +c.getAttribute('data-pitch'), N = Math.round(400 / p), M = Math.round(N * 0.75);
      var off = document.createElement('canvas'); off.width = N; off.height = M;
      var o = off.getContext('2d'); o.drawImage(img, sx, r[1], sw, r[3], 0, 0, N, M);
      var d = o.getImageData(0, 0, N, M).data, ctx = c.getContext('2d'), V = N / z, cell = c.width / V;
      var x0 = (N - V) / 2, y0 = (M - V * 0.75) / 2, fill = Math.max(1, cell * 0.8);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height);
      for (var y = Math.floor(y0); y < M - Math.floor(y0); y++) for (var x = Math.floor(x0); x < N - Math.floor(x0); x++) {
        var i = (y * N + x) * 4; ctx.fillStyle = 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')';
        ctx.fillRect((x - x0) * cell, (y - y0) * cell, cell > 3 ? fill : cell + 0.5, cell > 3 ? fill : cell + 0.5);
      }
    });
  }
  img.onload = draw; $('#zoom').addEventListener('input', draw);
}

PAGES['zastosowania'] = { html: function () {
  return '<section class="sec" style="border:0"><div class="wrap"><div class="head"><div style="display:flex;flex-direction:column;gap:12px;max-width:760px"><h1 style="font-size:clamp(40px,5vw,64px)">' + t('apps.title') + '</h1><p class="muted">' + t('apps.lead') + '</p></div></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:40px 24px">' + IND.map(function (x) { return indTile(x, true); }).join('') + '</div></div></section>';
} };

PAGES['montaz'] = { html: function () {
  return '<section class="sec" style="border:0"><div class="wrap"><div style="display:flex;flex-direction:column;gap:14px;max-width:760px;margin-bottom:48px"><h1 style="font-size:clamp(40px,5vw,64px)">' + t('inst.title') + '</h1><p class="muted" style="font-size:19px">' + t('inst.lead') + '</p></div>' + steps9() + '</div></section>' +
    '<section class="sec alt"><div class="wrap" style="display:grid;gap:40px;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))"><div style="display:flex;flex-direction:column;gap:14px"><span class="lbl">08 · ' + t('st.8') + '</span><h2>' + t('inst.trainTitle') + '</h2></div><ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column">' + [1, 2, 3, 4, 5].map(function (i) { return '<li style="display:flex;gap:16px;padding:16px 0;border-top:1px solid var(--line);font-size:18px"><span class="mono" style="color:var(--acc);font-size:13px;padding-top:4px">0' + i + '</span>' + t('inst.t' + i) + '</li>'; }).join('') + '</ol></div></section>' +
    '<section class="sec"><div class="wrap" style="display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap;align-items:center"><div style="max-width:640px;display:flex;flex-direction:column;gap:8px"><p style="font-size:18px">' + t('inst.survey') + '</p><p class="dim">' + t('inst.timing') + '</p></div><div class="row"><button class="btn pri" data-form="survey">' + t('cta.survey') + '</button><button class="btn" data-form="consult">' + t('cta.consult') + '</button></div></div></section>';
} };

var STUDIO = ['aiVideo', 'product', 'logoAnim', 'macro', 'motion', 'anim3d', 'anamorphic', 'menu', 'adapt'];
var NEEDS = ['content', 'upload', 'support', 'setup', 'expand', 'upgrade', 'parts', 'custom'];
PAGES['serwis'] = { html: function () {
  return '<section class="sec" style="border:0"><div class="wrap"><div style="display:flex;flex-direction:column;gap:14px;max-width:760px;margin-bottom:40px"><h1 style="font-size:clamp(40px,5vw,64px)">' + t('cs.title') + '</h1><p class="muted" style="font-size:19px">' + t('cs.lead') + '</p></div>' +
    '<div class="head"><div style="display:flex;flex-direction:column;gap:10px"><span class="lbl">Content Studio</span><h2>' + t('cs.what') + '</h2><p class="muted">' + t('studio.lead') + '</p></div><button class="btn pri" data-form="content">' + t('cs.order') + '</button></div>' +
    '<div class="tkgrid">' + STUDIO.map(function (id, i) { var s = svc(id); return '<div class="tk"><span class="mono">0' + (i + 1) + '</span><b>' + t('svc.' + id) + '</b><span class="muted">' + t('sd.' + id) + '</span>' + (s && s.price ? '<span class="mono" style="font-size:13px;color:var(--fg)">' + t('from') + ' ' + zl(s.price) + ' ' + t('net') + '</span>' : '') + '</div>'; }).join('') + '</div></div></section>' +
    '<section class="sec alt"><div class="wrap" style="display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap"><div style="display:flex;flex-direction:column;gap:10px;max-width:720px"><h2>' + t('svc.title') + '</h2><p class="muted" style="font-size:18px">' + t('svc.lead') + '</p></div><button class="btn pri" data-form="consult">' + t('svc.cta') + '</button></div></section>' +
    '<section class="sec"><div class="wrap"><div class="head"><h2>' + t('extra.title') + '</h2><button class="btn pri" data-form="have">' + t('cta.have') + '</button></div><div class="grid">' + NEEDS.map(function (n) { return '<div class="card" style="flex-direction:row;justify-content:space-between;align-items:center"><span style="font-size:17px">' + t('need.' + n) + '</span><button class="btn sm" data-form="have" data-need="' + n + '">' + t('cta.order') + '</button></div>'; }).join('') + '</div></div></section>';
} };


function policyHtml() { return (lang !== 'pl' ? '<p class="note">' + t('pol.note') + '</p>' : '') + (window.POLICY_PL || ''); }
PAGES['polityka'] = { html: function () { return '<section class="sec" style="border:0"><div class="wrap policy" style="max-width:820px">' + policyHtml() + '</div></section>'; } };
PAGES['kontakt'] = {
  html: function () {
    return '<section class="sec" style="border:0"><div class="wrap" style="display:grid;gap:48px;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))"><div style="display:flex;flex-direction:column;gap:16px"><h1 style="font-size:clamp(40px,5vw,64px)">' + t('about.title') + '</h1><p style="font-size:20px">' + t('about.lead') + '</p><h2 style="margin-top:16px">' + t('contact.title') + '</h2><p class="muted" style="font-size:18px">' + t('contact.lead') + '</p><p class="mono" style="line-height:2"><a href="mailto:kontakt@pikselownia.eu">kontakt@pikselownia.eu</a><br>ul. Marcina Kasprzaka 31/119<br>01-234 Warszawa<br>RALT Sp. z o.o. · NIP 5252997047</p><div class="row"><button class="btn" data-form="consult">' + t('cta.consult') + '</button><button class="btn" data-form="survey">' + t('cta.survey') + '</button><button class="btn" data-form="have">' + t('cta.have') + '</button></div></div><div class="card" id="inlineForm"></div></div></section>';
  },
  after: function () { $('#inlineForm').innerHTML = formHtml('contact', {}); bindForm($('#inlineForm'), 'contact', {}); }
};

PAGES['zgloszenia'] = { after: function () { if (!DB || LEADS_FETCHED) return; LEADS_FETCHED = true; try { DB.collection('leads').get().then(function (s) { var L = s.docs.map(function (d) { return d.data(); }); if (L.length) { CACHE_LEADS = L; render(true); } }, function () {}); } catch (e) {} }, html: function () {
  var L = CACHE_LEADS || store.get('led.leads', []);
  return '<section class="sec" style="border:0"><div class="wrap"><h1 style="font-size:40px;margin-bottom:12px">Zgłoszenia (prototyp)</h1><p class="note" style="margin-bottom:24px">Zapisane tylko w tej przeglądarce. W wersji produkcyjnej trafią na e-mail / do panelu.</p><div class="scrollx"><table class="t"><thead><tr><th>Nr</th><th>Data</th><th>Typ</th><th>Dane</th><th>Projekt</th></tr></thead><tbody>' +
    (L.length ? L.slice().reverse().map(function (l) { return '<tr><td class="mono">' + esc(l.id) + '</td><td class="mono">' + esc(l.date) + '</td><td>' + esc(t('form.' + l.type)) + '</td><td>' + Object.keys(l.data).map(function (k) { return esc(k) + ': ' + esc(l.data[k]); }).join('<br>') + '</td><td class="mono" style="font-size:12px">' + (l.project ? esc(l.project) : '-') + '</td></tr>'; }).join('') : '<tr><td colspan="5" class="dim">-</td></tr>') +
    '</tbody></table></div></div></section>';
} };

/* ---------- forms ---------- */
function openDialog(html) { $('#dialog').innerHTML = html; $('#modal').classList.add('open'); var f = $('#dialog input,#dialog select,#dialog button'); if (f) f.focus(); }
function closeDialog() { $('#modal').classList.remove('open'); }
function formHtml(type, o) {
  var f = '<h3>' + t('form.' + type) + '</h3><form novalidate style="display:flex;flex-direction:column;gap:12px">';
  if (type === 'content') f += '<label class="f">' + t('f.service') + '<select class="inp" name="service">' + STUDIO.map(function (id) { return '<option value="' + id + '"' + (o.svc === id ? ' selected' : '') + '>' + t('svc.' + id) + '</option>'; }).join('') + '</select></label>';
  if (false) f += '<label class="f">' + t('cfg.pkg') + '<select class="inp" name="package">' + PACKAGES.map(function (p) { return '<option value="' + p.id + '"' + (o.pkg === p.id ? ' selected' : '') + '>' + t('pkg.' + p.id) + ', ' + zl(p.price) + ' ' + t('net') + '/' + t('month') + '</option>'; }).join('') + '</select></label>';
  if (type === 'have') f += '<label class="f">' + t('f.need') + '<select class="inp" name="need">' + NEEDS.map(function (n) { return '<option value="' + n + '"' + (o.need === n ? ' selected' : '') + '>' + t('need.' + n) + '</option>'; }).join('') + '</select></label>';
  if (type === 'quote' && o.summary) f += '<div class="mono" style="font-size:12px;border:1px solid var(--line2);padding:10px;line-height:1.7;color:var(--fg2)">' + esc(o.summary) + '<br>' + t('f.attached') + '</div>';
  f += '<label class="f">' + t('f.name') + ' *<input class="inp" name="name" autocomplete="name"></label>' +
    '<label class="f">' + t('f.company') + '<input class="inp" name="company" autocomplete="organization"></label>' +
    '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:12px"><label class="f">' + t('f.email') + '<input class="inp" name="email" type="email" inputmode="email" autocomplete="email"></label><label class="f">' + t('f.phone') + '<input class="inp" name="phone" type="tel" inputmode="tel" autocomplete="tel"></label></div>';
  if (type !== 'content' && type !== 'care') f += '<label class="f">' + t('f.city') + '<input class="inp" name="city" value="' + esc(o.city || '') + '"></label>';
  if (type === 'consult' || type === 'survey') f += '<label class="f">' + t('f.date') + '<input class="inp" name="date" type="date"></label>';
  f += '<label class="f">' + t('f.msg') + '<textarea class="inp" name="msg" rows="3">' + (o.model ? esc((model(o.model) || {}).name || '') : (o.cat ? esc(t('cat.' + o.cat)) : '')) + '</textarea></label>';
  if (type !== 'care') f += '<label class="f">' + t('f.photo') + '<input class="inp" name="photo" type="file" accept="image/*"></label>';
  if (type === 'quote') f += '<label class="row" style="align-items:flex-start;gap:10px;font-size:13px;color:var(--fg2)"><input type="checkbox" name="accept" style="width:22px;height:22px;margin:0;flex:none"><span>' + t('f.accept') + '</span></label>';
  f += '<label class="row" style="align-items:flex-start;gap:10px;font-size:13px;color:var(--fg2);flex-wrap:nowrap"><input type="checkbox" name="consent" style="width:22px;height:22px;margin:0;flex:none"><span>' + t('f.consent') + ' <a href="#" data-privacy style="text-decoration:underline;color:var(--acc)">' + t('f.privacy') + '</a></span></label>' +
    '<p class="msg" data-err></p><div class="row"><button class="btn pri" type="submit">' + t('f.send') + '</button>' + (o.inDialog ? '<button class="btn" type="button" data-close>' + t('f.close') + '</button>' : '') + '</div></form>';
  return f;
}
function bindForm(root, type, o) {
  var form = $('form', root);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = {}, err = '';
    $$('input,select,textarea', form).forEach(function (el) { if (el.type === 'checkbox') fd[el.name] = el.checked; else if (el.type === 'file') fd[el.name] = el.files && el.files[0] ? el.files[0] : null; else fd[el.name] = el.value.trim(); });
    var em = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fd.email || ''), ph = (fd.phone || '').replace(/\D/g, '').length >= 9;
    if (!fd.name) err = t('f.errName'); else if (!em && !ph) err = t('f.errContact');
    else if (fd.photo && (!/^image\//.test(fd.photo.type) || fd.photo.size > 15e6)) err = t('cfg.badFile');
    else if (type === 'quote' && !fd.accept) err = t('f.accept');
    else if (!fd.consent) err = t('f.errConsent');
    $('[data-err]', form).textContent = err; if (err) return;
    var id = 'Z-' + Date.now().toString(36).toUpperCase().slice(-6);
    var data = {}; Object.keys(fd).forEach(function (k) { if (k === 'photo') { if (fd.photo) data.photo = fd.photo.name; } else if (k !== 'consent' && k !== 'accept' && fd[k]) data[k] = fd[k]; });
    var dt = new Date(), rec = { id: id, type: type, date: dt.toLocaleDateString('pl-PL') + ' ' + dt.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }), lang: lang, data: data, project: o.summary || null };
    var sb = $('button[type=submit]', form); if (sb) { sb.disabled = true; sb.textContent = t('f.sending'); }
    sendLead(rec, fd.photo).then(function (ok) {
      if (!ok) { if (sb) { sb.disabled = false; sb.textContent = t('f.send'); } $('[data-err]', form).innerHTML = t('f.sendFail'); return; }
      root.innerHTML = '<h3>' + t('form.' + type) + '</h3><p style="font-size:18px">' + t('f.ok', { n: id }) + '</p>' + (o.inDialog ? '<button class="btn" data-close>' + t('f.close') + '</button>' : '');
    });
  });
}
function openForm(type, o) { if (type === 'consult') return openQuick(); if (type === 'quote') return openQuick({ summary: o && o.summary, city: o && o.city }); o = o || {}; o.inDialog = true; openDialog(formHtml(type, o)); bindForm($('#dialog'), type, o); }

function sendLead(rec, file) {
  if (!SITE) { var L = store.get('led.leads', []); L.push(rec); store.set('led.leads', L); try { if (DB) DB.doc('leads/' + rec.id).set(rec).catch(function () {}); } catch (e) {} return Promise.resolve(true); }
  var d = rec.data || {}, lines = Object.keys(d).map(function (k) { return k + ': ' + d[k]; });
  var fdx = new FormData(); fdx.append('form-name', 'lead'); fdx.append('bot-field', '');
  fdx.append('zgloszenie', rec.id + ' · ' + rec.type); fdx.append('jezyk', rec.lang); fdx.append('kontakt', [d.name, d.email, d.phone, d.city].filter(Boolean).join(' · '));
  fdx.append('szczegoly', lines.join('\n')); fdx.append('projekt', rec.project ? (typeof rec.project === 'string' ? rec.project : JSON.stringify(rec.project)) : '');
  if (file && file.size) fdx.append('zdjecie', file, file.name);
  return fetch('/', { method: 'POST', body: fdx }).then(function (r) { if (r.ok) track('generate_lead', { lead_type: rec.type, currency: 'PLN' }); return r.ok; }, function () { return false; });
}
var QK_NEED = ['want', 'have', 'content', 'advice'];
function openQuick(o) {
  o = o || {}; var isQ = !!o.summary;
  var st = { step: isQ ? 3 : 1, need: isQ ? 'want' : '', place: isQ ? S.obj : '', via: 'phone', contact: '', city: o.city || '', consent: false, accept: false };
  openDialog('<div id="qk"></div>');
  var root = $('#qk');
  function bar() { return '<div class="qkhead"><span class="lbl">' + t(isQ ? 'form.quote' : 'form.consult') + '</span>' + (isQ ? '' : '<span class="mono dim" style="font-size:12px">' + t('qk.step', { a: st.step, b: 3 }) + '</span>') + '</div><div class="qkbar"><i style="width:' + (st.step / 3 * 100) + '%"></i></div>'; }
  function back() { return st.step > 1 && !isQ ? '<button class="qkback" type="button" data-qb>' + t('qk.back') + '</button>' : ''; }
  function draw() {
    var h = bar();
    if (st.step === 1) h += '<h3 class="qkq">' + t('qk.q1') + '</h3><div class="qkopts">' + QK_NEED.map(function (n) { return '<button class="opt' + (st.need === n ? ' on' : '') + '" data-qn="' + n + '">' + t('qk.' + n) + '<span>→</span></button>'; }).join('') + '</div>';
    else if (st.step === 2) h += '<h3 class="qkq">' + t(st.need === 'have' ? 'qk.q2b' : 'qk.q2') + '</h3><div class="qkchips">' + IND.map(function (x) { return x.id; }).concat(['other']).map(function (p) { return '<button class="chip' + (st.place === p ? ' on' : '') + '" data-qp="' + p + '">' + (p === 'other' ? t('qk.other') : t('ind.' + p)) + '</button>'; }).join('') + '</div>';
    else h += '<h3 class="qkq">' + t('qk.q3') + '</h3><form novalidate style="display:flex;flex-direction:column;gap:12px"><div class="row" style="gap:8px">' + ['phone', 'email'].map(function (v) { return '<button type="button" class="chip' + (st.via === v ? ' on' : '') + '" data-qv="' + v + '">' + t('qk.' + v) + '</button>'; }).join('') + '</div>' +
      (st.via === 'phone' ? '<input class="inp" name="contact" type="tel" inputmode="tel" autocomplete="tel" placeholder="+48 ___ ___ ___" value="' + esc(st.contact) + '">' : '<input class="inp" name="contact" type="email" inputmode="email" autocomplete="email" placeholder="name@firma.pl" value="' + esc(st.contact) + '">') +
      '<input class="inp" name="city" autocomplete="address-level2" placeholder="' + esc(t('qk.city')) + '" value="' + esc(st.city) + '">' +
      (isQ ? '<label class="row" style="align-items:flex-start;gap:10px;font-size:13px;color:var(--fg);flex-wrap:nowrap"><input type="checkbox" name="accept"' + (st.accept ? ' checked' : '') + ' style="width:20px;height:20px;margin:0;flex:none"><span>' + t('f.accept') + '</span></label>' : '') +
      '<label class="row" style="align-items:flex-start;gap:10px;font-size:12px;color:var(--fg2);flex-wrap:nowrap"><input type="checkbox" name="consent"' + (st.consent ? ' checked' : '') + ' style="width:20px;height:20px;margin:0;flex:none"><span>' + t('f.consent') + ' <a href="#" data-privacy style="text-decoration:underline;color:var(--acc)">' + t('f.privacy') + '</a></span></label>' +
      '<p class="msg" data-err></p><button class="btn pri" type="submit">' + t('qk.send') + '</button></form>';
    root.innerHTML = h + '<div class="row" style="justify-content:space-between;margin-top:14px">' + back() + '<button class="qkback" type="button" data-close style="margin-left:auto">' + t('f.close') + '</button></div>';
    bind();
  }
  function keep() { var f = $('form', root); if (!f) return; st.contact = f.contact.value.trim(); st.city = f.city.value.trim(); st.consent = f.consent.checked; if (f.accept) st.accept = f.accept.checked; }
  function bind() {
    $$('[data-qn]', root).forEach(function (b) { b.onclick = function () { st.need = b.getAttribute('data-qn'); st.step = 2; draw(); }; });
    $$('[data-qp]', root).forEach(function (b) { b.onclick = function () { st.place = b.getAttribute('data-qp'); st.step = 3; draw(); var i = $('input[name=contact]', root); if (i) i.focus(); }; });
    $$('[data-qv]', root).forEach(function (b) { b.onclick = function () { keep(); var v = b.getAttribute('data-qv'); if (v !== st.via) st.contact = ''; st.via = v; draw(); $('input[name=contact]', root).focus(); }; });
    var qb = $('[data-qb]', root); if (qb) qb.onclick = function () { keep(); st.step--; draw(); };
    var f = $('form', root); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault(); keep();
      var ok = st.via === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(st.contact) : st.contact.replace(/\D/g, '').length >= 9;
      var err = !ok ? t('f.errContact') : (isQ && !st.accept ? t('f.accept') : (!st.consent ? t('f.errConsent') : ''));
      $('[data-err]', f).textContent = err; if (err) return;
      var id = 'Z-' + Date.now().toString(36).toUpperCase().slice(-6), dt = new Date();
      var data = isQ ? { place: t('obj.' + st.place) } : { need: t('qk.' + st.need), place: st.place === 'other' ? t('qk.other') : t('ind.' + st.place) }; data[st.via] = st.contact; if (st.city) data.city = st.city;
      var rec = { id: id, type: isQ ? 'quote' : 'consult', date: dt.toLocaleDateString('pl-PL') + ' ' + dt.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }), lang: lang, data: data, project: o.summary || null };
      var sb = $('button[type=submit]', f); sb.disabled = true; sb.textContent = t('f.sending');
      sendLead(rec, null).then(function (ok) {
        if (!ok) { sb.disabled = false; sb.textContent = t('qk.send'); $('[data-err]', f).innerHTML = t('f.sendFail'); return; }
        root.innerHTML = '<div class="qkbar"><i style="width:100%"></i></div><h3 class="qkq">' + t('qk.done') + '</h3><p style="font-size:17px;color:var(--fg2)">' + t('f.ok', { n: id }) + '</p><div class="row"><a class="btn pri" href="#konfigurator" data-close>' + t('cta.design') + '</a><button class="btn" data-close>' + t('f.close') + '</button></div>';
      });
    });
  }
  draw();
}

/* ============================================================
   KONFIGURATOR
   ============================================================ */
var CFG = { mounted: false, hist: [], fut: [] };
var DEF = { step: 1, env: 'indoor', obj: 'hotel', city: '', photo: 'demo', corners: LOBBY.corners, wallW: 6, wallH: 3, modelId: 'p153', cols: 12, rows: 15, px: null, py: null, dist: 3, content: 'abstract', mode: 'preview', light: 'day', services: [], pkg: null, sizeBy: 'wh', ratio: '16:9', zoom: 1 };
var S = Object.assign({}, DEF, store.get('led.cfg', {}));
if (!store.get('led.mod320', 0)) { S.cols = DEF.cols; S.rows = DEF.rows; S.px = null; S.py = null; store.set('led.mod320', 1); }
if (S.photo === 'user') { S.photo = 'demo'; S.corners = LOBBY.corners; S.wallW = LOBBY.wallW; S.wallH = LOBBY.wallH; }
var MEDIA = { photo: null, img: null, video: null, logo: null };
var MSG = '';
function cfgModel() { return model(S.modelId) || model('p153'); }
function cfgGrid() { return CALC.grid(cfgModel().cab, S.cols, S.rows); }
function save() { var c = Object.assign({}, S); store.set('led.cfg', c); }
function snap() { return JSON.stringify({ cols: S.cols, rows: S.rows, px: S.px, py: S.py, corners: S.corners, wallW: S.wallW, wallH: S.wallH, modelId: S.modelId }); }
function push() { var s = snap(); if (CFG.hist[CFG.hist.length - 1] !== s) { CFG.hist.push(s); if (CFG.hist.length > 80) CFG.hist.shift(); CFG.fut = []; } save(); }
function restore(s) { Object.assign(S, JSON.parse(s)); }
function undo() { if (CFG.hist.length > 1) { CFG.fut.push(CFG.hist.pop()); restore(CFG.hist[CFG.hist.length - 1]); refresh(); save(); } }
function redo() { if (CFG.fut.length) { var s = CFG.fut.pop(); CFG.hist.push(s); restore(s); refresh(); save(); } }
function fitToWall(keepSize) { // dopasuj siatkę do ściany i modelu; pozycja w granicach
  var m = cfgModel(), L = CALC.limits(m.cab, S.wallW, S.wallH);
  if (L.maxCols < 1 || L.maxRows < 1) { MSG = t('cfg.wallSmall', { cab: m.cab.w + '×' + m.cab.h }); return false; }
  var c = Math.min(S.cols, L.maxCols), r = Math.min(S.rows, L.maxRows);
  if (c !== S.cols || r !== S.rows) MSG = t('cfg.maxWall');
  S.cols = Math.max(1, c); S.rows = Math.max(1, r); clampPos(); return true;
}
function clampPos(center) {
  var g = cfgGrid(), W = S.wallW * 1000, H = S.wallH * 1000;
  if (center || S.px == null) { S.px = (W - g.wMm) / 2; S.py = (H - g.hMm) / 2; }
  S.px = Math.max(0, Math.min(W - g.wMm, S.px)); S.py = Math.max(0, Math.min(H - g.hMm, S.py));
}
function changeModel(id) { // zachowaj fizyczny rozmiar
  var g = cfgGrid(), cx = S.px + g.wMm / 2, cy = S.py + g.hMm / 2; S.modelId = id; var cab = cfgModel().cab;
  var c = CALC.clampGrid(cab, g.wMm / cab.w, g.hMm / cab.h, S.wallW, S.wallH);
  if (!c) { MSG = t('cfg.wallSmall', { cab: cab.w + '×' + cab.h }); return; }
  S.cols = c.cols; S.rows = c.rows; var g2 = cfgGrid(); S.px = cx - g2.wMm / 2; S.py = cy - g2.hMm / 2; clampPos();
}

/* homografia: prostokąt ściany (mm) -> czworokąt na zdjęciu (px) */
function adj(m) { return [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]]; }
function mm3(a, b) { var c = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) { var s = 0; for (var k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j]; c[3 * i + j] = s; } return c; }
function mv3(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
function basis(p) { var m = [p[0], p[2], p[4], p[1], p[3], p[5], 1, 1, 1], v = mv3(adj(m), [p[6], p[7], 1]); return mm3(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); }
function homog(src, dst) { return mm3(basis(dst), adj(basis(src))); }
function apply(H, x, y) { var v = mv3(H, [x, y, 1]); return [v[0] / v[2], v[1] / v[2]]; }
var SCALE = 0.1; // 1 px planu = 10 mm

function stageDims() { var p = $('#photo'); return p ? { w: p.clientWidth, h: p.clientHeight } : { w: 0, h: 0 }; }
function currentH() {
  var d = stageDims(), W = S.wallW * 1000 * SCALE, H = S.wallH * 1000 * SCALE;
  var dst = []; S.corners.forEach(function (c) { dst.push(c[0] * d.w, c[1] * d.h); });
  return homog([0, 0, W, 0, W, H, 0, H], dst);
}

PAGES['konfigurator'] = {
  html: function () {
    return '<h1 class="sr">' + esc(t('seo.konfigurator.t').replace(' · Pikselownia', '')) + '</h1><div class="cfg"><div class="stagebox"><div class="stagewrap" id="swrap"><div class="stage" id="stage"></div></div>' +
      '</div>' +
      '<aside class="panel"><div class="steps" id="stepsNav"></div><div class="pbody" id="pbody"></div><div class="pfoot" id="pfoot"></div></aside></div>';
  },
  after: function (q) {
    if (q.p) loadCode(q.p, true);
    if (q.m && model(q.m) && model(q.m).cab) { S.env = model(q.m).env === 'outdoor' ? 'outdoor' : 'indoor'; changeModel(q.m); S.step = 1; }
    if (q.obj && OBJ.indexOf(q.obj) >= 0) S.obj = q.obj;
    if (q.env === 'outdoor' || q.env === 'indoor') { S.env = q.env; ensureEnvModel(); }
    if (q.up) S.step = 1;
    if (S.step > 5) S.step = 5; S.zoom = 1;
    if (S.content === 'ad' && !store.get('led.abs1', 0)) { S.content = 'abstract'; store.set('led.abs1', 1); }
    if (q.p || q.m || q.obj || q.up || q.env) { try { history.replaceState(null, '', SITE ? link('konfigurator') : '#konfigurator'); } catch (e) {} }
    var hadProject = !q.p && !q.m && !q.obj && !q.up && !CFG.asked && S.step > 1; CFG.asked = true;
    CFG.mounted = true; fitToWall(); clampPos(); buildStage(); refresh(); CFG.hist = [snap()]; CFG.fut = []; save();
    if (hadProject) openDialog('<h3>' + t('rs.title') + '</h3><p class="muted">' + t('rs.text') + '</p><div class="row"><button class="btn pri" data-close>' + t('rs.continue') + '</button><button class="btn" id="rsNew">↺ ' + t('rs.new') + '</button></div>'), $('#rsNew').onclick = function () { closeDialog(); resetCfg(); };
    $('#pbody').addEventListener('click', onPanelClick); $('#pbody').addEventListener('change', onPanelChange);
    $('#pfoot').addEventListener('click', onPanelClick);
  }
};
function resetCfg() { Object.assign(S, JSON.parse(JSON.stringify(DEF))); S.tierPicked = 0; S.px = null; S.py = null; MSG = ''; if (MEDIA.photo) { try { URL.revokeObjectURL(MEDIA.photo); } catch (e) {} } MEDIA.photo = null; fitToWall(); clampPos(true); buildStage(); refresh(); CFG.hist = [snap()]; CFG.fut = []; save(); }
function ensureEnvModel() { var m = cfgModel(); if ((S.env === 'outdoor' && m.env === 'indoor') || (S.env === 'indoor' && m.env === 'outdoor')) { var r = CALC.recommend(MODELS, S.env, S.dist); if (r.best) changeModel(r.best); } }
function act(a) {
  MSG = '';
  if (a === 'undo') return undo(); if (a === 'redo') return redo();
  if (a === 'center') { clampPos(true); push(); }
  if (a === 'reset') { S.cols = DEF.cols; S.rows = DEF.rows; if (!cfgModel().cab) S.modelId = 'p153'; fitToWall(); clampPos(true); push(); }
  if (a === 'zoomIn') S.zoom = Math.min(3, S.zoom + 0.5);
  if (a === 'zoomOut') S.zoom = Math.max(1, S.zoom - 0.5);
  refresh();
}
function refresh() { if (!CFG.mounted || !$('#stage')) return; drawStage(); renderPanel(); }

function buildStage() {
  var st = $('#stage'); stopVideo();
  var src = S.photo === 'user' && MEDIA.photo ? MEDIA.photo : (S.photo === 'demo' ? LOBBY.src : null);
  if (!src) { st.innerHTML = '<div class="slot" style="aspect-ratio:16/9;justify-content:center;align-items:center;text-align:center"><b>' + t('cfg.upload') + ' / ' + t('cfg.demo') + '</b></div>'; return; }
  st.innerHTML = '<img class="photo" id="photo" alt="" src="' + src + '">' +
    '<div class="plane" id="plane"><div class="wallq" id="wallq"></div><div class="glow" id="glow"></div><div class="screen" id="scr"><div class="content" id="content"></div><div class="wash" id="wash"></div><div class="gridl" id="gridl"></div></div></div>' +
    [0, 1, 2, 3].map(function (i) { return '<div class="handle" data-h="' + i + '" role="slider" aria-label="corner ' + (i + 1) + '" tabindex="0"></div>'; }).join('') +
    '<div class="dimlab" id="dimW"></div><div class="dimlab" id="dimS"></div><span class="concept" style="z-index:6">' + t('concept') + '</span>';
  $('#photo').addEventListener('load', function () { drawStage(); });
  CFG.contentKey = null; bindStage();
}
function setContent() {
  var key = S.content + '|' + (MEDIA.img ? 1 : 0) + (MEDIA.video ? 1 : 0) + (MEDIA.logo ? 1 : 0) + '|' + lang;
  var el = $('#content'); if (!el) return;
  if (CFG.contentKey !== key) {
    CFG.contentKey = key; stopVideo();
    var c = S.content, h = '';
    if (c === 'nature' || c === 'ad') h = '<div id="texc" style="position:absolute;inset:0"></div>';
    else if (c === 'abstract') h = '<img src="' + '/cfg-abstract.jpg' + '" alt="">';
    else if (c === 'photo' && MEDIA.img) h = '<img src="' + MEDIA.img + '" alt="">';
    else if (c === 'video' && MEDIA.video) h = '<video src="' + MEDIA.video + '" autoplay muted loop playsinline></video>';
    else if (c === 'logo' && MEDIA.logo) h = '<img class="logo" src="' + MEDIA.logo + '" alt="" style="background:#0B0B0C">';
    else {
      var slotTxt = { space: ['c.space', 3840, 2160, '16:9'], abstract: ['c.abstract', 3840, 2160, '16:9'], car: ['c.car', 3840, 2160, '16:9'], photo: ['c.photo'], video: ['c.video'], logo: ['c.logo'] }[c] || ['c.nature'];
      h = '<div class="slot" style="position:absolute;inset:0;justify-content:center;align-items:center;text-align:center;font-size:28px;border-width:4px"><b>' + t(slotTxt[0]) + '</b>' + (slotTxt[1] ? '<span class="mono">' + t('cfg.imgSlot') + ' · ' + slotTxt[1] + '×' + slotTxt[2] + ' · ' + slotTxt[3] + '</span>' : '<span class="mono">↑ ' + t('cfg.upload') + '</span>') + '</div>';
    }
    el.innerHTML = h;
  }
}
function stopVideo() { var v = $('#content video'); if (v) { v.pause(); } }
function drawStage() {
  var st = $('#stage'); if (!st || !$('#photo')) return;
  var wrap = $('#swrap'), ph = $('#photo'), r = (ph.naturalWidth && ph.naturalHeight) ? ph.naturalWidth / ph.naturalHeight : 16 / 9;
  var mob = window.matchMedia('(max-width:900px)').matches, maxW = wrap.clientWidth || st.parentNode.clientWidth, maxH = mob ? window.innerHeight * 0.62 : wrap.clientHeight;
  st.style.width = Math.floor(maxH ? Math.min(maxW, maxH * r) : maxW) + 'px'; st.style.margin = '0 auto';
  st.classList.toggle('night', S.light === 'night');
  var d = stageDims(); if (!d.w) return;
  var cl = st.querySelector('.concept'); if (cl) cl.style.display = S.step === 2 ? 'none' : '';
  var m = cfgModel(), g = cfgGrid(), H = currentH(), plane = $('#plane');
  var W = S.wallW * 1000 * SCALE, Hh = S.wallH * 1000 * SCALE, k = 1 / H[8];
  plane.style.width = W + 'px'; plane.style.height = Hh + 'px';
  plane.style.transform = 'matrix3d(' + [H[0] * k, H[3] * k, 0, H[6] * k, H[1] * k, H[4] * k, 0, H[7] * k, 0, 0, 1, 0, H[2] * k, H[5] * k, 0, 1].join(',') + ')';
  var sx = S.px * SCALE, sy = S.py * SCALE, sw = g.wMm * SCALE, sh = g.hMm * SCALE;
  var scr = $('#scr'); scr.style.cssText = 'left:' + sx + 'px;top:' + sy + 'px;width:' + sw + 'px;height:' + sh + 'px' + (S.step <= 2 ? ';visibility:hidden' : '');
  $('#wallq').style.display = S.step === 2 || S.mode === 'build' ? 'block' : 'none';
  setContent();
  var tex = (S.content === 'nature' || S.content === 'ad') ? texStyle(REG[S.content], sw, sh) : '';
  if ($('#texc')) $('#texc').setAttribute('style', 'position:absolute;inset:0;' + tex);
  var glowBg = tex || 'background:radial-gradient(closest-side,rgba(170,190,255,.55),transparent)';
  $('#glow').setAttribute('style', 'left:' + sx + 'px;top:' + sy + 'px;width:' + sw + 'px;height:' + sh + 'px;transform:scale(1.3);' + glowBg + ';display:' + (S.mode === 'preview' && S.step > 2 ? 'block' : 'none'));
  $('#wash').style.display = S.light === 'day' && S.mode === 'preview' ? 'block' : 'none';
  var cw = m.cab.w * SCALE, ch = m.cab.h * SCALE, lw = Math.max(1, cw * 0.025);
  $('#gridl').setAttribute('style', S.mode === 'build' ? 'background-image:linear-gradient(to right,rgba(0,0,0,.9) ' + lw + 'px,transparent ' + lw + 'px),linear-gradient(to bottom,rgba(0,0,0,.9) ' + lw + 'px,transparent ' + lw + 'px);background-size:' + cw + 'px ' + ch + 'px;outline:' + lw + 'px solid rgba(255,255,255,.8);outline-offset:-' + lw + 'px' : 'display:none');
  $$('.handle').forEach(function (h, i) { h.style.left = S.corners[i][0] * d.w + 'px'; h.style.top = S.corners[i][1] * d.h + 'px'; h.style.display = S.step === 2 ? 'block' : 'none'; });
  var top = apply(H, W / 2, 0), sc = apply(H, sx + sw / 2, sy + sh);
  var dw = $('#dimW'); dw.textContent = len(S.wallW) + ' × ' + len(S.wallH) + ' m'; dw.style.left = Math.max(4, top[0] - 50) + 'px'; dw.style.top = Math.max(4, top[1] - 30) + 'px'; dw.style.display = S.step === 2 ? 'block' : 'none';
  var ds = $('#dimS'); ds.textContent = len(g.w) + ' × ' + len(g.h) + ' m · ' + area(g.area) + ' m²'; ds.style.left = Math.max(4, sc[0] - 80) + 'px'; ds.style.top = Math.min(d.h - 28, sc[1] + 8) + 'px'; ds.style.display = S.step >= 3 && S.step <= 4 ? 'block' : 'none';
}
function bindStage() {
  var st = $('#stage'), drag = null;
  function local(e) { var r = st.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; }
  st.addEventListener('pointerdown', function (e) {
    var h = e.target.closest('.handle'), sc = e.target.closest('#scr');
    if (h) drag = { type: 'h', i: +h.getAttribute('data-h') };
    else if (sc) {
      var p = local(e), Hi = adj(currentH()), w = apply(Hi, p[0], p[1]);
      drag = { type: 's', ox: w[0] / SCALE - S.px, oy: w[1] / SCALE - S.py }; sc.classList.add('drag');
    } else return;
    e.preventDefault(); st.setPointerCapture(e.pointerId);
  });
  st.addEventListener('pointermove', function (e) {
    if (!drag) return; var p = local(e);
    if (drag.type === 'h') { S.corners = S.corners.map(function (c, i) { return i === drag.i ? [Math.max(0, Math.min(1, p[0] / p[2])), Math.max(0, Math.min(1, p[1] / p[3]))] : c; }); }
    else { var w = apply(adj(currentH()), p[0], p[1]); S.px = w[0] / SCALE - drag.ox; S.py = w[1] / SCALE - drag.oy; clampPos(); }
    drawStage();
  });
  function end() { if (drag) { drag = null; $$('#scr').forEach(function (x) { x.classList.remove('drag'); }); push(); renderPanel(); } }
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  st.addEventListener('keydown', function (e) { var h = e.target.closest('.handle'); if (!h) return; var i = +h.getAttribute('data-h'), d = { ArrowLeft: [-0.005, 0], ArrowRight: [0.005, 0], ArrowUp: [0, -0.005], ArrowDown: [0, 0.005] }[e.key]; if (!d) return; e.preventDefault(); S.corners = S.corners.map(function (c, j) { return j === i ? [Math.max(0, Math.min(1, c[0] + d[0])), Math.max(0, Math.min(1, c[1] + d[1]))] : c; }); drawStage(); push(); });
}

/* ---- panel ---- */
function q() {
  var m = cfgModel(), g = cfgGrid();
  return CALC.quote({ model: m, grid: g, city: S.city, services: S.services.map(svc).filter(Boolean), pkg: null });
}
function totalText(Q) { return Q.net === null ? t('rate.indiv') : ((Q.hasFrom || Q.partial) ? t('from') + ' ' : '') + money(Q.net); }
function pickModels(R) {
  var b = R.list.filter(function (x) { return x.id === R.best; })[0] || R.list[0], cur = R.list.filter(function (x) { return x.id === S.modelId; })[0];
  var rest = R.list.filter(function (x) { return x !== b && x !== cur && x.cats.indexOf('rental') < 0 && x.pitch !== b.pitch; }).sort(function (p, q2) { return Math.abs(p.pitch - b.pitch) - Math.abs(q2.pitch - b.pitch); });
  var out = [b]; if (cur && cur !== b) out.push(cur); return out.concat(rest).slice(0, 3);
}
var LADDER = ['p39', 'p25', 'p2', 'p186', 'p153', 'p125'];
function tiers() {
  var R = CALC.recommend(MODELS, S.env, S.dist);
  var lad = LADDER.map(function (id) { return MODELS.filter(function (m) { return m.id === id; })[0]; }).filter(function (m) { return m && m.rate && (m.env === S.env || m.env === 'both'); });
  if (!lad.length) return null;
  var bm = MODELS.filter(function (m) { return m.id === R.best; })[0], i = 0;
  if (bm) { lad.forEach(function (m, k) { if (m.pitch >= bm.pitch - 1e-9) i = k; }); }
  var out = lad.slice(i, i + 3), names = ['std', 'opt', 'prem'];
  return out.map(function (m, k) { return { tier: names[k], m: m, Q: tierQuote(m) }; });
}
function tierQuote(m) {
  var g = cfgGrid(), cab = m.cab, c = CALC.clampGrid(cab, g.wMm / cab.w, g.hMm / cab.h, S.wallW, S.wallH);
  if (!c) return null; var g2 = CALC.grid(cab, c.cols, c.rows);
  return CALC.quote({ model: m, grid: g2, city: S.city, services: [], pkg: null });
}
function pickTier(T) { var o = T.filter(function (x) { return x.tier === 'opt'; })[0] || T[0]; if (o && o.m.id !== S.modelId) changeModel(o.m.id); }
var THUMB_IMG = null;
function drawThumbs() {
  var cs = $$('#pbody canvas[data-tp]'); if (!cs.length) return;
  function go() {
    var r = REG.ad.r, cw = r[2] * 0.2, ch = cw * 9 / 16, sx = r[0] + r[2] * 0.44, sy = r[1] + r[3] * 0.3;
    cs.forEach(function (c) {
      var p = +c.getAttribute('data-tp'), N = Math.max(10, Math.round(110 / p)), M = Math.max(4, Math.round(N * 9 / 16));
      var off = document.createElement('canvas'); off.width = N; off.height = M; var o = off.getContext('2d'); o.drawImage(THUMB_IMG, sx, sy, cw, ch, 0, 0, N, M);
      var d = o.getImageData(0, 0, N, M).data, ctx = c.getContext('2d'), cell = c.width / N, dot = cell * 0.86;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height);
      for (var y = 0; y < M; y++) for (var x = 0; x < N; x++) { var i = (y * N + x) * 4, k = 1; ctx.fillStyle = 'rgb(' + Math.min(255, d[i] * k) + ',' + Math.min(255, d[i + 1] * k) + ',' + Math.min(255, d[i + 2] * k) + ')'; ctx.fillRect(x * cell + (cell - dot) / 2, y * cell + (cell - dot) / 2, dot, dot); }
    });
  }
  if (THUMB_IMG && THUMB_IMG.complete) go(); else { THUMB_IMG = new Image(); THUMB_IMG.onload = go; THUMB_IMG.src = REG.ad.src; }
}
var CFG_N = 5, DISTS = [[1.5, '1-2'], [3, '2-4'], [6, '4-8'], [10, '8+']];
function renderPanel() {
  if (!$('#pbody')) return;
  $('#stepsNav').innerHTML = '<div class="cbar"><i style="width:' + (S.step / CFG_N * 100) + '%"></i></div>';
  var m = cfgModel(), g = cfgGrid(), Q = q(), h = '<div class="stephead"><span class="lbl">' + t('cfg.step', { n: S.step }) + '</span>' + (S.step > 1 ? '<button class="rsbtn" data-a2="reset">↺ ' + t('rs.new') + '</button>' : '') + '</div><h3>' + t('cfg.n' + (S.step === 5 ? 6 : S.step)) + '</h3><p class="muted">' + t('cfg.h' + (S.step === 5 ? 6 : S.step)) + '</p>';
  if (S.step === 1) {
    h += '<label class="btn pri" style="min-height:56px">' + t('cfg.upload') + '<input type="file" accept="image/*" data-file="photo" hidden></label>' +
      '<label class="btn">' + t('cfg.camera') + '<input type="file" accept="image/*" capture="environment" data-file="photo" hidden></label>' +
      '<button class="opt' + (S.photo === 'demo' ? ' on' : '') + '" data-demo="lobby"><span>' + t('cfg.demoTry') + '</span><span>→</span></button><p class="note">' + t('cfg.local') + '</p>';
  } else if (S.step === 2) {
    h += '<div class="grid" style="grid-template-columns:1fr 1fr;gap:8px"><label class="f">' + t('cfg.wallW') + '<input class="inp" inputmode="decimal" data-k="wallW" value="' + nf(S.wallW, 0, 3) + '"></label><label class="f">' + t('cfg.wallH') + '<input class="inp" inputmode="decimal" data-k="wallH" value="' + nf(S.wallH, 0, 3) + '"></label></div>';
  } else if (S.step === 3) {
    h += '<div class="szrow"><span>' + t('cfg.w') + '</span><div class="stepper"><button class="btn" data-a2="c-" aria-label="−">−</button><span class="v">' + len(g.w) + ' m</span><button class="btn" data-a2="c+" aria-label="+">+</button></div></div>' +
      '<div class="szrow"><span>' + t('cfg.h') + '</span><div class="stepper"><button class="btn" data-a2="r-" aria-label="−">−</button><span class="v">' + len(g.h) + ' m</span><button class="btn" data-a2="r+" aria-label="+">+</button></div></div>';
  } else if (S.step === 4) {
    var T = tiers();
    h += '<div class="seg">' + ['indoor', 'outdoor'].map(function (e) { return '<button class="' + (S.env === e ? 'on' : '') + '" data-env="' + e + '">' + t('cfg.' + e) + '</button>'; }).join('') + '</div>' +
      '<div class="lbl">' + t('cfg.distQ') + '</div><div class="seg">' + DISTS.map(function (d) { return '<button class="' + (S.dist === d[0] ? 'on' : '') + '" data-dist="' + d[0] + '">' + d[1] + ' m</button>'; }).join('') + '</div>';
    if (T) {
      var base = T[0].Q && T[0].Q.net;
      h += '<div class="tiers">' + T.map(function (x) {
        var on = x.m.id === S.modelId, net = x.Q && x.Q.net, diff = net !== null && base !== null && x.tier !== 'std' ? net - base : null;
        return '<button class="tier' + (on ? ' on' : '') + '" data-model="' + x.m.id + '" data-tier="1">' +
          '<canvas width="240" height="135" data-tp="' + x.m.pitch + '"></canvas>' +
          '<span class="tbody"><span class="tname">' + t('tier.' + x.tier) + (x.tier === 'opt' ? ' <em>' + t('tier.badge') + '</em>' : '') + '</span>' +
          '<span class="tsub">' + t('tier.' + x.tier + 'D') + ' · P' + x.m.pitch + '</span>' +
          '<span class="tprice">' + (net === null ? t('rate.indiv') : zl(Math.round(net / 100))) + '</span>' +
          (diff ? '<span class="tdiff">+' + zl(Math.round(diff / 100)) + ' (+' + Math.round(diff / base * 100) + '%)</span>' : (x.tier === 'std' ? '<span class="tdiff dim">' + t('tier.base') + '</span>' : '')) +
          '</span>' + (on ? '<span class="tck">✓</span>' : '') + '</button>';
      }).join('') + '</div><p class="note">' + t('tier.note') + '</p>';
    } else h += '<p class="msg">' + t('tier.outdoor') + '</p>';
  } else if (false) {
    h += '<div class="row">' + ['abstract', 'ad', 'nature', 'space', 'car', 'photo', 'video', 'logo'].map(function (c) { return '<button class="chip' + (S.content === c ? ' on' : '') + '" data-content="' + c + '">' + t('c.' + c) + '</button>'; }).join('') + '</div>';
    if (S.content === 'photo') h += '<label class="btn">' + t('c.photo') + ' ↑<input type="file" accept="image/*" data-file="img" hidden></label>';
    if (S.content === 'video') h += '<label class="btn">' + t('c.video') + ' ↑<input type="file" accept="video/*" data-file="video" hidden></label>';
    if (S.content === 'logo') h += '<label class="btn">' + t('c.logo') + ' ↑<input type="file" accept="image/*" data-file="logo" hidden></label>';
  } else h += summary(m, g, Q);
  if (MSG) h += '<p class="msg">' + esc(MSG) + '</p>';
  $('#pbody').innerHTML = h; if (S.step === 4) drawThumbs();
  var showPrice = S.step >= 3 && S.step < CFG_N;
  $('#pfoot').innerHTML = (showPrice ? '<div class="total"><span class="lbl">' + t('cfg.priceNow') + '</span><span class="big">' + totalText(Q) + '</span></div>' : '') +
    '<div class="row" style="flex-wrap:nowrap">' + (S.step > 1 ? '<button class="btn" style="flex:1" data-a2="prev">' + t('cfg.back') + '</button>' : '') + (S.step < CFG_N ? '<button class="btn pri" style="flex:2" data-a2="next">' + t('cfg.next') + '</button>' : '<button class="btn pri" style="flex:2" data-a2="send">' + t('sum.send') + '</button>') + '</div>';
}
function params(m, g, unit) {
  var pw = spec(m.id, 'powerAvg'), wt = spec(m.id, 'weight');
  return '<dl class="kv" style="border-top:1px solid var(--line);padding-top:14px"><dt>' + t('cfg.model') + '</dt><dd>' + m.name + '</dd><dt>' + t('cfg.size') + '</dt><dd>' + len(g.w) + ' × ' + len(g.h) + ' m</dd><dt>' + t('cfg.area') + '</dt><dd>' + area(g.area) + ' m²</dd><dt>' + unit + '</dt><dd>' + g.cols + ' × ' + g.rows + ' = ' + g.count + ' · ' + m.cab.w + '×' + m.cab.h + ' mm</dd><dt>' + t('cfg.res') + '</dt><dd>' + g.pxW + ' × ' + g.pxH + ' px</dd><dt>' + t('cfg.weight') + '</dt><dd>' + (wt ? nf(wt * g.area, 0, 1) + ' kg' : '<span class="dim">' + t('na') + '</span>') + '</dd><dt>' + t('cfg.power') + '</dt><dd>' + (pw ? nf(pw * g.area / 1000, 2, 2) + ' kW' : '<span class="dim">' + t('na') + '</span>') + '</dd><dt>' + t('cfg.distRec') + '</dt><dd>' + t('spec.distVal', { a: nf(m.pitch, 0, 2), b: nf(m.pitch * 2, 0, 2), c: nf(m.pitch * 3, 0, 2) }) + '</dd></dl>' +
    (m.cab.status === 'typical' ? '<p class="note">' + t('spec.cab') + ': ' + t('cab.typical') + '</p>' : '');
}
function summary(m, g, Q) {
  var inc = ['screen', 'controller', 'psu', 'cables', 'frame', 'delivery', 'install', 'config', 'training'];
  var indiv = Q.individual.map(function (k) { return k.indexOf('svc:') === 0 ? t('svc.' + k.slice(4)) : t('ind.' + k); });
  if (Q.pkgLarge) indiv.push(t('ind.pkgLarge'));
  return '<div class="sumbox"><span class="lbl">' + t('cfg.priceNow') + '</span><span class="price" style="font-size:34px">' + totalText(Q) + '</span><span class="dim" style="font-size:13px">' + t('gross') + ': ' + (Q.gross === null ? t('rate.indiv') : ((Q.hasFrom || Q.partial) ? t('from') + ' ' : '') + money(Q.gross)) + '</span></div>' +
    '<dl class="kv"><dt>' + t('cfg.size') + '</dt><dd>' + len(g.w) + ' × ' + len(g.h) + ' m</dd><dt>' + t('cfg.model') + '</dt><dd>' + m.name + '</dd></dl>' +
    (Q.monthly ? '<div class="total"><span>' + t('pkg.' + S.pkg) + '</span><span class="mono">' + money(Q.monthly) + ' ' + t('net') + ' / ' + t('month') + '</span></div>' : '') +
    (indiv.length ? '<ul class="ticks">' + indiv.map(function (x) { return '<li class="warn">' + x + ' · ' + t('rate.indiv').toLowerCase() + '</li>'; }).join('') + '</ul>' : '') +
    '<details class="more2" open><summary>' + t('sum.includes') + '</summary><ul class="ticks">' + inc.map(function (k) { return '<li>' + t('inc.' + k, { c: Q.controller ? t('ctrl.' + Q.controller) : '-' }) + '</li>'; }).join('') + '</ul></details>' +
    '<details class="more2"><summary>' + t('cfg.addSvc') + '</summary><div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">' + SERVICES.map(function (s) { var on = S.services.indexOf(s.id) >= 0; return '<button class="opt' + (on ? ' on' : '') + '" data-svc="' + s.id + '" aria-pressed="' + on + '"><span>' + (on ? '✓ ' : '') + t('svc.' + s.id) + '</span><span class="mono" style="font-size:12px;text-align:right">' + (s.price ? t('from') + ' ' + zl(s.price) : t('rate.indiv')) + '</span></button>'; }).join('') +
    '</div></details>' +
    '<p class="note">' + t('sum.disclaimer') + '</p>' +
    '<div class="grid" style="grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-a2="pdf">' + t('sum.pdf') + '</button><button class="btn" data-a2="share">' + t('sum.share') + '</button></div>' +
    '<details class="more2"><summary>' + t('cfg.moreTools') + '</summary><div class="grid" style="grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button class="btn" data-a2="save">' + t('sum.save') + '</button><button class="btn" data-a2="compare">' + t('sum.compare') + '</button><button class="btn" data-a2="paste">' + t('sum.paste') + '</button></div></details>';
}
function nextStep(d) { var from = S.step; if (from === 4 && d > 0) { try { var Qv = q(); track('view_price', { value: Qv.net ? Math.round(Qv.net / 100) : 0, currency: 'PLN', model: S.modelId }); } catch (e) {} } S.step = Math.max(1, Math.min(5, S.step + d)); if (S.step === 4 && from === 3 && !S.tierPicked) { var T4 = tiers(); if (T4) pickTier(T4); } MSG = ''; save(); refresh(); var p = $('#pbody'); if (p) p.scrollTop = 0; if (window.matchMedia('(max-width:900px)').matches) { var sb = $('.stagebox'); if (sb) window.scrollTo({ top: sb.getBoundingClientRect().top + window.scrollY - 68, behavior: 'smooth' }); } }
function onPanelClick(e) {
  var b = e.target.closest('button,[data-a2]'); if (!b) return;
  var a = b.getAttribute('data-a2'); var m = cfgModel(); MSG = '';
  if (a === 'reset') { if (b.getAttribute('data-sure')) return resetCfg(); b.setAttribute('data-sure', '1'); b.textContent = '↺ ' + t('rs.sure'); b.classList.add('sure'); setTimeout(function () { if (b.isConnected) { b.removeAttribute('data-sure'); b.textContent = '↺ ' + t('rs.new'); b.classList.remove('sure'); } }, 3000); return; }
  if (b.hasAttribute('data-env')) { S.env = b.getAttribute('data-env'); ensureEnvModel(); var T3 = tiers(); if (T3) pickTier(T3); push(); }
  else if (b.hasAttribute('data-demo')) { track('configurator_start', { photo: 'demo' }); S.photo = 'demo'; MEDIA.photo = null; S.corners = LOBBY.corners; S.wallW = LOBBY.wallW; S.wallH = LOBBY.wallH; fitToWall(); clampPos(true); buildStage(); push(); return nextStep(1); }
  else if (b.hasAttribute('data-sizeby')) S.sizeBy = b.getAttribute('data-sizeby');
  else if (b.hasAttribute('data-ratio')) S.ratio = b.getAttribute('data-ratio');
  else if (b.hasAttribute('data-area')) { $('#ta').value = b.getAttribute('data-area'); return fitTarget(); }
  else if (b.hasAttribute('data-grid')) { var p = b.getAttribute('data-grid').split('x'); S.cols = +p[0]; S.rows = +p[1]; clampPos(true); push(); }
  else if (b.hasAttribute('data-model')) { changeModel(b.getAttribute('data-model')); if (b.hasAttribute('data-tier')) S.tierPicked = 1; push(); }
  else if (b.hasAttribute('data-content')) S.content = b.getAttribute('data-content');
  else if (b.hasAttribute('data-mode')) S.mode = b.getAttribute('data-mode');
  else if (b.hasAttribute('data-light')) S.light = b.getAttribute('data-light');
  else if (b.hasAttribute('data-svc')) { var id = b.getAttribute('data-svc'), i = S.services.indexOf(id); if (i >= 0) S.services.splice(i, 1); else S.services.push(id); }
  else if (b.hasAttribute('data-pkg')) S.pkg = b.getAttribute('data-pkg') || null;
  else if (a === 'next') return nextStep(1);
  else if (a === 'prev') return nextStep(-1);
  else if (a === 'toggleFoot') { $('#pfoot').classList.toggle('open'); return; }
  else if (a === 'removePhoto') { S.photo = null; MEDIA.photo = null; buildStage(); }
  else if (a === 'resetCorners') { S.corners = S.photo === 'demo' ? LOBBY.corners : [[0.05, 0.05], [0.95, 0.05], [0.95, 0.95], [0.05, 0.95]]; push(); }
  else if (a === 'fit') return fitTarget();
  else if (a === 'c+' || a === 'c-' || a === 'r+' || a === 'r-') {
    var L = CALC.limits(m.cab, S.wallW, S.wallH), dc = a === 'c+' ? 1 : a === 'c-' ? -1 : 0, dr = a === 'r+' ? 1 : a === 'r-' ? -1 : 0;
    var nc = S.cols + dc, nr = S.rows + dr;
    if (nc > L.maxCols || nr > L.maxRows) MSG = t('cfg.maxWall'); else if (nc >= 1 && nr >= 1) { S.cols = nc; S.rows = nr; clampPos(); push(); }
  }
  else if (b.hasAttribute('data-dist')) { S.dist = +b.getAttribute('data-dist'); var T2 = tiers(); if (T2) pickTier(T2); S.tierPicked = 0; push(); }
  else if (a === 'd+' || a === 'd-') { S.dist = Math.max(1, Math.min(30, Math.round(S.dist) + (a === 'd+' ? 1 : -1))); }
  else if (a === 'pdf') return makePdf();
  else if (a === 'save') return saveProject();
  else if (a === 'share') return shareLink();
  else if (a === 'compare') return compareDialog();
  else if (a === 'paste') return pasteDialog();
  else if (a === 'send') return openForm('quote', { summary: projSummary(), city: S.city });
  else return;
  save(); refresh();
}
function onPanelChange(e) {
  var el = e.target, k = el.getAttribute('data-k'), f = el.getAttribute('data-file'); MSG = '';
  if (f && el.files && el.files[0]) {
    var file = el.files[0], isVid = f === 'video';
    if (isVid ? !/^video\//.test(file.type) || file.size > 200e6 : !/^image\//.test(file.type) || file.size > 15e6) { MSG = t('cfg.badFile'); return renderPanel(); }
    var url = URL.createObjectURL(file);
    if (f === 'photo') { if (MEDIA.photo) URL.revokeObjectURL(MEDIA.photo); MEDIA.photo = url; S.photo = 'user'; track('configurator_start', { photo: 'own' }); S.corners = [[0.05, 0.05], [0.95, 0.05], [0.95, 0.95], [0.05, 0.95]]; buildStage(); S.step = 2; push(); }
    else { if (MEDIA[f]) URL.revokeObjectURL(MEDIA[f]); MEDIA[f] = url; }
    save(); return refresh();
  }
  if (!k) return;
  if (k === 'obj') S.obj = el.value;
  else if (k === 'city') S.city = el.value.trim();
  else if (k === 'wallW' || k === 'wallH' || k === 'dist') {
    var v = CALC.parseNum(el.value);
    if (!v || (k !== 'dist' && v > 100)) { MSG = t('cfg.badNum'); return renderPanel(); }
    S[k] = k === 'dist' ? Math.min(30, v) : v;
    if (k !== 'dist') { if (fitToWall()) push(); }
  }
  save(); refresh();
}
function fitTarget() {
  var m = cfgModel(), target, ratio = null;
  if (S.sizeBy === 'wh') { var w = CALC.parseNum($('#tw').value), h = CALC.parseNum($('#th').value); if (!w || !h) { MSG = t('cfg.badNum'); return renderPanel(); } target = { w: w, h: h }; }
  else { var a = CALC.parseNum($('#ta').value); if (!a) { MSG = t('cfg.badNum'); return renderPanel(); } ratio = S.ratio === 'free' ? null : (function (p) { return p[0] / p[1]; })(S.ratio.split(':').map(Number)); target = { area: a, ratio: ratio }; }
  var r = CALC.nearest(m.cab, target, S.wallW, S.wallH, 1);
  if (!r.length) { MSG = t('cfg.wallSmall', { cab: m.cab.w + '×' + m.cab.h }); return renderPanel(); }
  S.cols = r[0].cols; S.rows = r[0].rows; clampPos(true); push();
  var g = cfgGrid(), notes = [];
  if (ratio && CALC.ratioError(g, ratio) > 0.01) notes.push(t('cfg.ratioWarn', { r: S.ratio, a: nf(g.w / g.h, 2, 2) + ':1' }));
  if (target.w && (Math.abs(g.w - target.w) > 1e-9 || Math.abs(g.h - target.h) > 1e-9)) notes.push(t('cfg.nearest', { cab: m.cab.w + '×' + m.cab.h }) + ': ' + len(g.w) + ' × ' + len(g.h) + ' m');
  MSG = notes.join(' '); refresh();
}
function projSummary() { var m = cfgModel(), g = cfgGrid(), Q = q(); return m.name + ' · ' + g.cols + '×' + g.rows + ' · ' + len(g.w) + '×' + len(g.h) + ' m · ' + area(g.area) + ' m² · ' + g.pxW + '×' + g.pxH + ' px · ' + t('net') + ': ' + totalText(Q) + (S.services.length ? ' · ' + S.services.map(function (s) { return t('svc.' + s); }).join(', ') : '') + (S.pkg ? ' · ' + t('pkg.' + S.pkg) : '') + ' · ' + t('obj.' + S.obj) + (S.city ? ' · ' + S.city : '') + (S.photo === 'user' ? ' · foto klienta' : ''); }
function shareState() { return { env: S.env, obj: S.obj, city: S.city, photo: S.photo === 'demo' ? 'demo' : null, corners: S.photo === 'demo' ? S.corners : null, wallW: S.wallW, wallH: S.wallH, modelId: S.modelId, cols: S.cols, rows: S.rows, px: S.px, py: S.py, dist: S.dist, content: S.content === 'photo' || S.content === 'video' || S.content === 'logo' ? 'nature' : S.content, mode: S.mode, light: S.light, services: S.services, pkg: S.pkg, step: 5 }; }
function encState() { var b = new TextEncoder().encode(JSON.stringify(shareState())), s = ''; for (var i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16); return s; }
function loadCode(h, silent) {
  h = String(h || '').trim(); var pm = h.match(/[?&]p=([^&#\s]+)/) || h.match(/#p--([^&#\s]+)/); if (pm) h = decodeURIComponent(pm[1]);
  try {
    h = String(h).trim().replace(/^.*p--/, ''); if (!/^[0-9a-f]+$/i.test(h) || h.length % 2) throw 0;
    var b = new Uint8Array(h.length / 2); for (var i = 0; i < b.length; i++) b[i] = parseInt(h.substr(i * 2, 2), 16);
    var d = JSON.parse(new TextDecoder().decode(b)); if (!d || !d.modelId || !model(d.modelId)) throw 0;
    Object.assign(S, DEF, d, { photo: 'demo' }); S.corners = d.corners || LOBBY.corners; MEDIA.photo = null; return true;
  } catch (e) { toast(t('sum.badCode')); return false; }
}
function copyText(txt) { try { navigator.clipboard.writeText(txt).then(function () { toast(t('sum.copied')); }, function () { toast(t('sum.copyFail')); }); } catch (e) { toast(t('sum.copyFail')); } }
function shareLink() {
  var code = encState(); track('share_project', {});
  if (SITE) code = location.origin + link('konfigurator', { p: code });
  else try { history.replaceState(null, '', '#p--' + code); } catch (e) {}
  openDialog('<h3>' + t('sum.share') + '</h3><p class="muted">' + t('sum.shareInfo') + '</p><label class="f">' + t('sum.code') + '<textarea class="inp mono" id="codeOut" rows="4" readonly style="font-size:11px;word-break:break-all">' + code + '</textarea></label><p class="note">' + t('sum.shareNote') + '</p><div class="row"><button class="btn pri" id="copyCode">' + t('sum.copy') + '</button><button class="btn" data-close>' + t('f.close') + '</button></div>');
  $('#copyCode').onclick = function () { $('#codeOut').select(); copyText(code); };
}
function pasteDialog() {
  openDialog('<h3>' + t('sum.paste') + '</h3><label class="f">' + t('sum.code') + '<textarea class="inp mono" id="codeIn" rows="4" style="font-size:11px"></textarea></label><div class="row"><button class="btn pri" id="loadCode">' + t('sum.load') + '</button><button class="btn" data-close>' + t('f.close') + '</button></div>');
  $('#loadCode').onclick = function () { if (loadCode($('#codeIn').value)) { closeDialog(); fitToWall(); buildStage(); push(); refresh(); } };
}
function saveProject() {
  var m = cfgModel(), g = cfgGrid(), Q = q(), P = store.get('led.projects', []);
  P.push({ id: Date.now(), name: m.name + ' · ' + area(g.area) + ' m²', date: new Date().toLocaleDateString(LOC[lang]), state: shareState(), sum: { model: m.name, size: len(g.w) + ' × ' + len(g.h) + ' m', area: area(g.area) + ' m²', cab: g.cols + '×' + g.rows + ' = ' + g.count, res: g.pxW + ' × ' + g.pxH + ' px', net: Q.net, gross: Q.gross, from: Q.hasFrom || Q.partial, monthly: Q.monthly } });
  store.set('led.projects', P.slice(-20)); toast(t('sum.saved'));
}
function compareDialog() {
  var P = store.get('led.projects', []);
  function row(p, k) { var s = p.sum, v = s[k]; if (k === 'net' || k === 'gross') return v == null ? t('rate.indiv') : (s.from ? t('from') + ' ' : '') + money(v); if (k === 'monthly') return v ? money(v) : '-'; return esc(v); }
  function draw(a, b) {
    var keys = [['model', 'cfg.model'], ['size', 'cfg.size'], ['area', 'cfg.area'], ['cab', 'cfg.cabinets'], ['res', 'cfg.res'], ['net', 'sum.oneTime'], ['gross', 'gross'], ['monthly', 'sum.monthly']];
    var sel = function (id, v) { return '<select class="inp" id="' + id + '">' + P.map(function (p, i) { return '<option value="' + i + '"' + (i === v ? ' selected' : '') + '>' + esc(p.date + ' · ' + p.name) + '</option>'; }).join('') + '</select>'; };
    openDialog('<h3>' + t('cmpP.title') + '</h3>' + (P.length < 2 ? '<p class="muted">' + t('cmpP.empty') + '</p>' :
      '<div class="grid" style="grid-template-columns:1fr 1fr;gap:8px"><label class="f">' + t('cmpP.a') + sel('pa', a) + '</label><label class="f">' + t('cmpP.b') + sel('pb', b) + '</label></div><div class="scrollx"><table class="t"><tbody>' + keys.map(function (k) { return '<tr><th>' + t(k[1]) + '</th><td class="mono">' + row(P[a], k[0]) + '</td><td class="mono">' + row(P[b], k[0]) + '</td></tr>'; }).join('') + '</tbody></table></div><div class="row"><button class="btn sm" data-load="' + a + '">' + t('cmpP.load') + ' A</button><button class="btn sm" data-load="' + b + '">' + t('cmpP.load') + ' B</button></div>') +
      '<button class="btn" data-close>' + t('f.close') + '</button>');
    if (P.length >= 2) {
      $('#pa').onchange = $('#pb').onchange = function () { draw(+$('#pa').value, +$('#pb').value); };
      $$('[data-load]', $('#dialog')).forEach(function (bt) { bt.onclick = function () { var p = P[+bt.getAttribute('data-load')]; Object.assign(S, p.state); S.photo = 'demo'; S.corners = p.state.corners || LOBBY.corners; MEDIA.photo = null; closeDialog(); fitToWall(); buildStage(); push(); refresh(); }; });
    }
  }
  draw(Math.max(0, P.length - 2), Math.max(0, P.length - 1));
}
function loadScript(src) { return new Promise(function (res, rej) { if (document.querySelector('script[src="' + src + '"]') && window.html2canvas && src.indexOf('html2canvas') > 0) return res(); var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
var LIB = { h2c: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', pdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js' };
function tri(ctx, img, s, d) { // afiniczne mapowanie trójkąta tekstury (u = A·x + C·y + E, v = B·x + D·y + F)
  var x0 = s[0], y0 = s[1], x1 = s[2], y1 = s[3], x2 = s[4], y2 = s[5];
  var det = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1); if (!det) return;
  function solve(a0, a1, a2) { return [(a0 * (y1 - y2) + a1 * (y2 - y0) + a2 * (y0 - y1)) / det, (a0 * (x2 - x1) + a1 * (x0 - x2) + a2 * (x1 - x0)) / det, (a0 * (x1 * y2 - x2 * y1) + a1 * (x2 * y0 - x0 * y2) + a2 * (x0 * y1 - x1 * y0)) / det]; }
  var U = solve(d[0], d[2], d[4]), V = solve(d[1], d[3], d[5]);
  ctx.save(); ctx.beginPath(); ctx.moveTo(d[0], d[1]); ctx.lineTo(d[2], d[3]); ctx.lineTo(d[4], d[5]); ctx.closePath(); ctx.clip(); ctx.transform(U[0], V[0], U[1], V[1], U[2], V[2]); ctx.drawImage(img, 0, 0); ctx.restore();
}
function mediaSource(sw, sh) { // źródło obrazu ekranu + kadr "cover"
  var c = S.content, el = null, box;
  if (c === 'nature' || c === 'ad') { var r = REG[c]; el = new Image(); el.src = r.src; box = r.r.slice(); }
  else if (c === 'abstract') el = $('#content img');
  else if (c === 'photo' && MEDIA.img) el = $('#content img');
  else if (c === 'logo' && MEDIA.logo) el = $('#content img');
  else if (c === 'video' && MEDIA.video) el = $('#content video');
  if (!el) return Promise.resolve(null);
  return new Promise(function (res) {
    function go() {
      var W = el.videoWidth || el.naturalWidth, H = el.videoHeight || el.naturalHeight; if (!W) return res(null);
      if (!box) box = [0, 0, W, H];
      if (c !== 'logo') { var ar = sw / sh, br = box[2] / box[3]; if (br > ar) { var nw = box[3] * ar; box[0] += (box[2] - nw) / 2; box[2] = nw; } else { var nh = box[2] / ar; box[1] += (box[3] - nh) / 2; box[3] = nh; } }
      res({ el: el, box: box });
    }
    if ((el.complete && el.naturalWidth) || el.videoWidth) go(); else { el.onload = go; el.onerror = function () { res(null); }; }
  });
}
function drawVisual(W) {
  var ph = $('#photo'); if (!ph || !ph.naturalWidth) return Promise.resolve(null);
  var Hc = Math.round(W * ph.naturalHeight / ph.naturalWidth), cv = document.createElement('canvas'); cv.width = W; cv.height = Hc;
  var ctx = cv.getContext('2d'); if (S.light === 'night') ctx.filter = 'brightness(0.38) saturate(0.85)'; ctx.drawImage(ph, 0, 0, W, Hc); ctx.filter = 'none';
  var g = cfgGrid(), m = cfgModel(), ww = S.wallW * 1000 * SCALE, wh = S.wallH * 1000 * SCALE, dst = [];
  S.corners.forEach(function (c) { dst.push(c[0] * W, c[1] * Hc); });
  var H = homog([0, 0, ww, 0, ww, wh, 0, wh], dst), sx = S.px * SCALE, sy = S.py * SCALE, sw = g.wMm * SCALE, sh = g.hMm * SCALE;
  function P(x, y) { return apply(H, x, y); }
  return mediaSource(sw, sh).then(function (src) {
    var n = 14, q4 = [P(sx, sy), P(sx + sw, sy), P(sx + sw, sy + sh), P(sx, sy + sh)];
    ctx.save(); ctx.shadowColor = 'rgba(190,220,200,.45)'; ctx.shadowBlur = W / 25; ctx.fillStyle = '#050506'; ctx.beginPath(); q4.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); ctx.restore();
    if (src) for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      var a0 = i / n, a1 = (i + 1) / n, b0 = j / n, b1 = (j + 1) / n, bx = src.box;
      var s00 = [bx[0] + a0 * bx[2], bx[1] + b0 * bx[3]], s10 = [bx[0] + a1 * bx[2], bx[1] + b0 * bx[3]], s01 = [bx[0] + a0 * bx[2], bx[1] + b1 * bx[3]], s11 = [bx[0] + a1 * bx[2], bx[1] + b1 * bx[3]];
      var e = 0.4, d00 = P(sx + a0 * sw - e, sy + b0 * sh - e), d10 = P(sx + a1 * sw + e, sy + b0 * sh - e), d01 = P(sx + a0 * sw - e, sy + b1 * sh + e), d11 = P(sx + a1 * sw + e, sy + b1 * sh + e);
      tri(ctx, src.el, s00.concat(s10, s11), d00.concat(d10, d11)); tri(ctx, src.el, s00.concat(s11, s01), d00.concat(d11, d01));
    }
    if (S.mode === 'build') { ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineWidth = Math.max(1, W / 900); for (var c = 0; c <= g.cols; c++) { var p1 = P(sx + c * m.cab.w * SCALE, sy), p2 = P(sx + c * m.cab.w * SCALE, sy + sh); ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); } for (var r = 0; r <= g.rows; r++) { var p3 = P(sx, sy + r * m.cab.h * SCALE), p4 = P(sx + sw, sy + r * m.cab.h * SCALE); ctx.beginPath(); ctx.moveTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.stroke(); } }
    ctx.font = (W / 70) + 'px sans-serif'; ctx.fillStyle = 'rgba(11,11,12,.75)'; var lab = t('concept').toUpperCase(), tw = ctx.measureText(lab).width; ctx.fillRect(W - tw - W / 40, Hc - W / 30, tw + W / 60, W / 45); ctx.fillStyle = '#ddd'; ctx.fillText(lab, W - tw - W / 60 - W / 240, Hc - W / 30 + W / 60);
    return cv;
  });
}
function quoteSheet(visUrl, no, date) {
  var m = cfgModel(), g = cfgGrid(), Q = q();
  var rows = [[t('cfg.model'), m.name], [t('cfg.size'), len(g.w) + ' × ' + len(g.h) + ' m'], [t('cfg.area'), area(g.area) + ' m²'], [(m.cab.unit === 'module' ? t('cfg.modules') : t('cfg.cabinets')), g.cols + ' × ' + g.rows + ' = ' + g.count + ' (' + m.cab.w + '×' + m.cab.h + ' mm)'], [t('cfg.res'), g.pxW + ' × ' + g.pxH + ' px'], [t('cfg.distRec'), t('spec.distVal', { a: nf(m.pitch, 0, 2), b: nf(m.pitch * 2, 0, 2), c: nf(m.pitch * 3, 0, 2) })], [t('cfg.objType'), t('obj.' + S.obj) + (S.city ? ' · ' + S.city : '')]];
  var cost = [[m.rate ? t('sum.screenLine', { m: m.name, a: area(g.area), r: nf(m.rate, 0) }) : m.name, Q.screen === null ? t('rate.indiv') : money(Q.screen)]].concat(Q.services.map(function (s) { return [t('svc.' + s.id), t('from') + ' ' + zl(s.price)]; }));
  cost.push([t('sum.oneTime') + ' · ' + t('net'), totalText(Q)], [t('gross') + ' (VAT 23%)', Q.gross === null ? t('rate.indiv') : ((Q.hasFrom || Q.partial) ? t('from') + ' ' : '') + money(Q.gross)]);
  if (Q.monthly) cost.push([t('sum.monthly') + ' · ' + t('pkg.' + S.pkg), money(Q.monthly) + ' ' + t('net')]);
  var indiv = Q.individual.map(function (k) { return k.indexOf('svc:') === 0 ? t('svc.' + k.slice(4)) : t('ind.' + k); }); if (Q.pkgLarge) indiv.push(t('ind.pkgLarge'));
  var tbl = function (r) { return '<table style="width:100%;border-collapse:collapse;font-size:13px">' + r.map(function (x) { return '<tr><td style="border-bottom:1px solid #ddd;padding:6px 4px">' + esc(x[0]) + '</td><td style="border-bottom:1px solid #ddd;padding:6px 4px;text-align:right;white-space:nowrap">' + esc(x[1]) + '</td></tr>'; }).join('') + '</table>'; };
  var d = document.createElement('div');
  d.setAttribute('style', 'position:fixed;left:-10000px;top:0;width:794px;background:#fff;color:#111;padding:44px 48px;font-family:"Inter Tight",Inter,Arial,sans-serif;font-size:13px;line-height:1.45');
  d.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:baseline"><strong style="letter-spacing:.14em">Pikselownia</strong><span style="font-size:12px">' + t('pdf.no') + ': ' + no + ' · ' + t('pdf.date') + ': ' + date + '</span></div><h1 style="font-size:28px;margin:14px 0 12px;letter-spacing:-.02em">' + t('pdf.title') + '</h1>' +
    (visUrl ? '<img src="' + visUrl + '" style="width:100%;display:block">' : '') + '<h3 style="margin:18px 0 6px">' + t('pdf.params') + '</h3>' + tbl(rows) + '<h3 style="margin:18px 0 6px">' + t('pdf.cost') + '</h3>' + tbl(cost) +
    '<h3 style="margin:18px 0 6px">' + t('sum.includes') + '</h3><p>' + ['screen', 'controller', 'psu', 'cables', 'frame', 'delivery', 'install', 'config', 'training'].map(function (k) { return esc(t('inc.' + k, { c: Q.controller ? t('ctrl.' + Q.controller) : '-' })); }).join(' · ') + '</p>' +
    (indiv.length ? '<h3 style="margin:18px 0 6px">' + t('sum.individual') + '</h3><p>' + indiv.map(esc).join(' · ') + '</p>' : '') + '<p style="margin-top:16px"><strong>' + t('sum.disclaimer') + '</strong></p><p style="font-size:11px;color:#555">' + t('pdf.contact') + ': kontakt@pikselownia.eu · RALT Sp. z o.o., NIP 5252997047</p>';
  return d;
}
var DL = null, DB = null, CACHE_LEADS = null, LEADS_FETCHED = false;
try { if (window.claude && window.claude.use) { window.claude.use('downloads').then(function (x) { DL = x; }, function () {}); window.claude.use('db').then(function (x) { DB = x; }, function () {}); } } catch (e) {}
function makePdf() {
  var d = new Date(), date = d.toLocaleDateString(LOC[lang]), no = 'P-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(Math.floor(Math.random() * 9000) + 1000);
  toast(t('sum.pdfWait'), 15000);
  Promise.all([loadScript(LIB.h2c), loadScript(LIB.pdf), drawVisual(1400)]).then(function (r) {
    var sheet = quoteSheet(r[2] ? r[2].toDataURL('image/jpeg', 0.9) : null, no, date); document.body.appendChild(sheet);
    var imgs = $$('img', sheet).map(function (im) { return im.complete ? null : new Promise(function (ok) { im.onload = im.onerror = ok; }); }).filter(Boolean);
    return Promise.all(imgs).then(function () { return window.html2canvas(sheet, { scale: 2, backgroundColor: '#ffffff' }); }).then(function (c) {
      sheet.remove();
      var pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), pagePx = Math.floor(c.width * 297 / 210), y = 0, first = true;
      while (y < c.height) { var h = Math.min(pagePx, c.height - y), pc = document.createElement('canvas'); pc.width = c.width; pc.height = h; pc.getContext('2d').drawImage(c, 0, y, c.width, h, 0, 0, c.width, h); if (!first) pdf.addPage(); pdf.addImage(pc.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, h * 210 / c.width); y += h; first = false; }
      var blob = pdf.output('blob');
      if (DL) return DL.save({ filename: no + '.pdf', data: blob }).then(function () { toast(t('sum.pdfOk')); }, function (e) { if (!e || e.code !== 'declined') pdfPreview(c); else toast('-'); });
      if (SITE) { var u = URL.createObjectURL(blob), dl = document.createElement('a'); dl.href = u; dl.download = no + '.pdf'; document.body.appendChild(dl); dl.click(); dl.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); toast(t('sum.pdfOk')); track('pdf_download', { model: S.modelId }); return; }
      pdfPreview(c);
    });
  }).catch(function () { toast(t('sum.pdfErr'), 4000); });
}
window.LED_DEBUG = { drawVisual: function (w) { return drawVisual(w); } };
function pdfPreview(c) { openDialog('<h3>' + t('sum.pdf') + '</h3><p class="note">' + t('sum.pdfNo') + '</p><img src="' + c.toDataURL('image/jpeg', 0.85) + '" alt="" style="width:100%;border:1px solid var(--line2)"><button class="btn" data-close>' + t('f.close') + '</button>'); }

try { var hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(function () { var c = Object.assign({}, S); if (c.photo === 'user') c.photo = 'demo'; return { S: c, lang: lang }; }); } catch (e) {}
function start(d) { if (d && d.S) { Object.assign(S, d.S); if (d.lang && LOC[d.lang]) lang = d.lang; } render(false); cookieBar(); }
try { var h2 = window.claude && window.claude.hot; if (h2 && h2.ready) h2.ready(start); else start(); } catch (e) { start(); }
})();
