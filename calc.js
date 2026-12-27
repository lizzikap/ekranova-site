/* Rdzeń obliczeń konfiguratora – czyste funkcje, testowane w node (test.js). */
(function (root) {
  var P = root.PRICING || (typeof require !== 'undefined' ? require('./prices.js').PRICING : null);

  // "3,5" | "3.5" | " 3 " -> 3.5 ; puste, NaN, <=0 -> null
  function parseNum(v) {
    if (v === null || v === undefined) return null;
    var s = String(v).trim().replace(/\s/g, '').replace(',', '.');
    if (!/^\d*\.?\d+$/.test(s)) return null;
    var n = parseFloat(s);
    return isFinite(n) && n > 0 ? n : null;
  }

  // wymiary z siatki – mm i px liczone na liczbach całkowitych, bez zaokrąglania pośredniego
  function grid(cab, cols, rows) {
    var wmm = cols * cab.w, hmm = rows * cab.h;
    return {
      cols: cols, rows: rows, count: cols * rows,
      wMm: wmm, hMm: hmm,
      w: wmm / 1000, h: hmm / 1000,
      area: (wmm * hmm) / 1e6,
      pxW: cols * cab.pxW, pxH: rows * cab.pxH,
      pixels: cols * cab.pxW * rows * cab.pxH
    };
  }

  function limits(cab, wallW, wallH) {
    return { maxCols: Math.floor((wallW * 1000 + 1e-6) / cab.w), maxRows: Math.floor((wallH * 1000 + 1e-6) / cab.h) };
  }

  function clampGrid(cab, cols, rows, wallW, wallH) {
    var L = limits(cab, wallW, wallH);
    if (L.maxCols < 1 || L.maxRows < 1) return null;
    return { cols: Math.max(1, Math.min(L.maxCols, Math.round(cols))), rows: Math.max(1, Math.min(L.maxRows, Math.round(rows))) };
  }

  // najbliższe fizycznie możliwe siatki dla celu: {w,h} w metrach LUB {area, ratio}
  function nearest(cab, target, wallW, wallH, n) {
    var L = limits(cab, wallW, wallH), out = [];
    if (L.maxCols < 1 || L.maxRows < 1) return out;
    for (var c = 1; c <= L.maxCols; c++) for (var r = 1; r <= L.maxRows; r++) {
      var g = grid(cab, c, r), s;
      if (target.w && target.h) s = Math.abs(g.w - target.w) / target.w + Math.abs(g.h - target.h) / target.h;
      else {
        var ra = target.ratio ? Math.abs(Math.log((g.w / g.h) / target.ratio)) : 0;
        s = (target.area ? Math.abs(g.area - target.area) / target.area : 0) + ra * 1.5;
      }
      g.score = s; out.push(g);
    }
    out.sort(function (a, b) { return a.score - b.score; });
    return out.slice(0, n || 5);
  }

  function ratioError(g, ratio) { return ratio ? Math.abs((g.w / g.h) / ratio - 1) : 0; }

  function recommend(models, env, dist) {
    // minimalna odległość ≈ pitch (mm) w metrach; komfortowo 2–3×
    var ok = models.filter(function (m) { return m.cab && m.pitch && (env === 'outdoor' ? m.env !== 'indoor' : m.env !== 'outdoor'); });
    var best = null;
    var pick = function (arr) { arr.forEach(function (m) { if (m.pitch <= dist && (!best || m.pitch > best.pitch)) best = m; }); };
    pick(ok.filter(function (m) { return m.rate; })); if (!best) pick(ok);
    return { list: ok, best: best ? best.id : (ok.length ? ok.slice().sort(function (a, b) { return a.pitch - b.pitch; })[0].id : null) };
  }

  function controller(px) {
    for (var i = 0; i < P.controllerClasses.length; i++) if (px <= P.controllerClasses[i].maxPx) return P.controllerClasses[i].id;
    return null;
  }

  function inFastZone(city) {
    var s = (city || '').toLowerCase().trim();
    if (!s) return null; // nieznane
    if (/^0[0-5]-?\d{3}$/.test(s)) return true;
    return P.fastZone.some(function (z) { return s.indexOf(z) !== -1; });
  }

  // wycena: kwoty w groszach (liczby całkowite)
  function quote(o) {
    var m = o.model, g = o.grid, lines = [], indiv = [], partial = false;
    var screen = null;
    if (!m.rate) { indiv.push('screen'); partial = true; }
    else screen = Math.round(m.rate * 100 * g.wMm * g.hMm / 1e6);
    lines.push({ key: 'screen', amount: screen, rate: m.rate, rateStatus: m.rateStatus });
    if (g.area < P.minStandardArea) { indiv.push('smallProject'); partial = true; }
    var ctrl = controller(g.pixels);
    if (!ctrl) { indiv.push('processor'); partial = true; }
    var z = inFastZone(o.city);
    if (z === false) { indiv.push('travel'); partial = true; }
    var svcFrom = 0, svcList = [];
    (o.services || []).forEach(function (s) {
      if (s.price === null || s.price === undefined) { indiv.push('svc:' + s.id); partial = true; }
      else { svcFrom += s.price * 100; svcList.push(s); }
    });
    var net = screen === null ? null : screen + svcFrom;
    var vat = net === null ? null : Math.round(net * P.vat);
    var monthly = o.pkg ? o.pkg.price * 100 : 0;
    return {
      controller: ctrl,
      screen: screen, services: svcList, servicesFrom: svcFrom, hasFrom: svcList.length > 0,
      net: net, vat: vat, gross: net === null ? null : net + vat,
      monthly: monthly, monthlyGross: Math.round(monthly * (1 + P.vat)),
      pkgLarge: !!(o.pkg && g.area > P.carePkgMaxArea),
      individual: indiv, partial: partial
    };
  }

  function energy(wPerM2, area, hours, days, priceKwh) {
    if (!(wPerM2 > 0 && area > 0 && hours >= 0 && days >= 0 && priceKwh >= 0)) return null;
    var kw = wPerM2 * area / 1000, kwh = kw * hours * days;
    return { kw: kw, kwh: kwh, cost: kwh * priceKwh };
  }

  var api = { parseNum: parseNum, grid: grid, limits: limits, clampGrid: clampGrid, nearest: nearest, ratioError: ratioError, recommend: recommend, inFastZone: inFastZone, quote: quote, energy: energy, controller: controller };
  if (typeof module !== 'undefined') module.exports = api; else root.CALC = api;
})(this);
