'use strict';
(function () {
  // =====================================================================
  // Narzędzia DOM
  // =====================================================================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : v);
      }
    }
    append(n, kids);
    return n;
  }
  const SVGNS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, ...kids) {
    const n = document.createElementNS(SVGNS, tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
    append(n, kids);
    return n;
  }
  function append(n, kids) {
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      n.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
  }
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  // =====================================================================
  // Słowniki
  // =====================================================================
  const NAMES = {
    PL: 'Polska', DE: 'Niemcy', FR: 'Francja', IT: 'Włochy', ES: 'Hiszpania', NL: 'Holandia',
    SE: 'Szwecja', FI: 'Finlandia', CZ: 'Czechy', SK: 'Słowacja', HU: 'Węgry', RO: 'Rumunia',
    LT: 'Litwa', LV: 'Łotwa', EE: 'Estonia', EU27_2020: 'UE-27 (łącznie)', NATO_EU_CA: 'NATO bez USA'
  };
  // miejscownik ("w Polsce")
  const LOC = {
    PL: 'w Polsce', DE: 'w Niemczech', FR: 'we Francji', IT: 'we Włoszech', ES: 'w Hiszpanii',
    NL: 'w Holandii', SE: 'w Szwecji', FI: 'w Finlandii', CZ: 'w Czechach', SK: 'na Słowacji',
    HU: 'na Węgrzech', RO: 'w Rumunii', LT: 'na Litwie', LV: 'na Łotwie', EE: 'w Estonii',
    EU27_2020: 'w UE-27 łącznie'
  };
  // dopełniacz ("poziomu Polski")
  const GEN = {
    PL: 'Polski', DE: 'Niemiec', FR: 'Francji', IT: 'Włoch', ES: 'Hiszpanii', NL: 'Holandii',
    SE: 'Szwecji', FI: 'Finlandii', CZ: 'Czech', SK: 'Słowacji', HU: 'Węgier', RO: 'Rumunii',
    LT: 'Litwy', LV: 'Łotwy', EE: 'Estonii', EU27_2020: 'UE-27'
  };
  const CUR = { PL: 'zł', SE: 'SEK', CZ: 'CZK', HU: 'HUF', RO: 'RON' };
  const cur = (g) => CUR[g] || '€';
  const EU = 'EU27_2020';

  // Funkcje COFOG – nazwy po polsku
  const FN = {
    GF01: 'Administracja i odsetki od długu',
    GF02: 'Obronność',
    GF03: 'Bezpieczeństwo publiczne (policja, straż, sądy, więzienia)',
    GF04: 'Sprawy gospodarcze (transport, rolnictwo, energia)',
    GF05: 'Ochrona środowiska',
    GF06: 'Mieszkalnictwo i gospodarka komunalna',
    GF07: 'Ochrona zdrowia',
    GF08: 'Kultura, sport i religia',
    GF09: 'Edukacja',
    GF10: 'Ochrona socjalna (emerytury, renty, rodzina, pomoc społeczna)'
  };
  const SUB = {
    GF0101: 'Organy władzy, finanse publiczne, sprawy zagraniczne',
    GF0102: 'Pomoc gospodarcza dla zagranicy',
    GF0103: 'Usługi ogólne administracji',
    GF0104: 'Badania podstawowe',
    GF0105: 'Badania i rozwój w usługach ogólnych',
    GF0106: 'Pozostałe usługi ogólne',
    GF0107: 'Odsetki i inne koszty długu publicznego',
    GF0108: 'Transfery ogólne między szczeblami administracji',
    GF0201: 'Obrona wojskowa',
    GF0202: 'Obrona cywilna',
    GF0203: 'Pomoc wojskowa dla zagranicy',
    GF0204: 'Badania i rozwój w obronności',
    GF0205: 'Pozostała obronność',
    GF0301: 'Policja',
    GF0302: 'Ochrona przeciwpożarowa',
    GF0303: 'Sądy',
    GF0304: 'Więziennictwo',
    GF0305: 'Badania i rozwój w bezpieczeństwie',
    GF0306: 'Pozostałe bezpieczeństwo publiczne',
    GF0401: 'Ogólne sprawy gospodarcze, handlowe i rynku pracy',
    GF0402: 'Rolnictwo, leśnictwo, rybołówstwo, łowiectwo',
    GF0403: 'Paliwa i energia',
    GF0404: 'Górnictwo, przemysł, budownictwo',
    GF0405: 'Transport',
    GF0406: 'Łączność',
    GF0407: 'Pozostałe branże',
    GF0408: 'Badania i rozwój w sprawach gospodarczych',
    GF0409: 'Pozostałe sprawy gospodarcze',
    GF0501: 'Gospodarka odpadami',
    GF0502: 'Gospodarka ściekowa',
    GF0503: 'Ograniczanie zanieczyszczeń',
    GF0504: 'Ochrona przyrody i krajobrazu',
    GF0505: 'Badania i rozwój w ochronie środowiska',
    GF0506: 'Pozostała ochrona środowiska',
    GF0601: 'Budownictwo mieszkaniowe',
    GF0602: 'Rozwój lokalny',
    GF0603: 'Zaopatrzenie w wodę',
    GF0604: 'Oświetlenie ulic',
    GF0605: 'Badania i rozwój w mieszkalnictwie',
    GF0606: 'Pozostałe mieszkalnictwo i usługi komunalne',
    GF0701: 'Leki, wyroby medyczne i sprzęt',
    GF0702: 'Leczenie ambulatoryjne (przychodnie, specjaliści, dentyści)',
    GF0703: 'Leczenie szpitalne',
    GF0704: 'Zdrowie publiczne (np. szczepienia, profilaktyka)',
    GF0705: 'Badania i rozwój w ochronie zdrowia',
    GF0706: 'Pozostała ochrona zdrowia (m.in. administracja)',
    GF0801: 'Rekreacja i sport',
    GF0802: 'Kultura',
    GF0803: 'Radio, telewizja i wydawnictwa',
    GF0804: 'Religia i inne usługi społeczne',
    GF0805: 'Badania i rozwój w kulturze i sporcie',
    GF0806: 'Pozostała kultura, sport i religia',
    GF0901: 'Przedszkola i nauczanie początkowe (ISCED 0–1)',
    GF0902: 'Szkoły – poziom średni (ISCED 2–3)',
    GF0903: 'Szkoły policealne (ISCED 4)',
    GF0904: 'Szkolnictwo wyższe',
    GF0905: 'Edukacja nieprzypisana do poziomu',
    GF0906: 'Usługi pomocnicze (dowozy, stołówki, internaty)',
    GF0907: 'Badania i rozwój w edukacji',
    GF0908: 'Pozostała edukacja (m.in. administracja)',
    GF1001: 'Choroba i niepełnosprawność',
    GF1002: 'Starość (głównie emerytury)',
    GF1003: 'Renty rodzinne (po zmarłym żywicielu)',
    GF1004: 'Rodzina i dzieci (np. 800+)',
    GF1005: 'Bezrobocie',
    GF1006: 'Mieszkalnictwo (dodatki mieszkaniowe)',
    GF1007: 'Wykluczenie społeczne (pomoc społeczna)',
    GF1008: 'Badania i rozwój w ochronie socjalnej',
    GF1009: 'Pozostała ochrona socjalna (m.in. administracja)'
  };
  const FUNCS = ['GF01', 'GF02', 'GF03', 'GF04', 'GF05', 'GF06', 'GF07', 'GF08', 'GF09', 'GF10'];
  const subsOf = (code) => Object.keys(SUB).filter((k) => k.startsWith(code));

  // Struktura dochodów: pozycje sumują się do dochodów ogółem (TR)
  // r = gov_10a_main, t = gov_10a_taxag (PIT, CIT, akcyza – tam, gdzie gov_10a_main ich nie podaje)
  const pitOf = (r, t) => t.PIT ?? r.D51A_C1REC ?? null;
  const citOf = (r, t) => t.CIT ?? r.D51B_C2REC ?? null;
  const excOf = (r, t) => (t.EXC == null && t.EXC_IMP == null ? null : z(t.EXC) + z(t.EXC_IMP));
  const REV = [
    { key: 'vat', grp: 0, label: 'VAT', f: (r) => r.D211REC },
    { key: 'exc', grp: 0, label: 'Akcyza (paliwa, alkohol, tytoń, energia)', f: (r, t) => excOf(r, t) },
    { key: 'prod', grp: 0, label: 'Inne podatki od produkcji i importu', f: (r, t) => (r.D2REC == null || r.D211REC == null || excOf(r, t) == null ? null : r.D2REC - r.D211REC - excOf(r, t)) },
    { key: 'pit', grp: 1, label: 'Podatek od dochodów osobistych (PIT)', f: (r, t) => pitOf(r, t) },
    { key: 'cit', grp: 1, label: 'Podatek od dochodów firm (CIT)', f: (r, t) => citOf(r, t) },
    { key: 'oth', grp: 1, label: 'Inne podatki bieżące i od kapitału', f: (r, t) => (r.D5REC == null || pitOf(r, t) == null || citOf(r, t) == null ? null : r.D5REC - pitOf(r, t) - citOf(r, t) + z(r.D91REC)) },
    { key: 'soc', grp: 2, label: 'Składki na ubezpieczenia społeczne (w Polsce też zdrowotna)', f: (r) => r.D61REC },
    { key: 'sales', grp: 3, label: 'Sprzedaż usług i opłaty', f: (r) => r.P11_P12_P131 },
    { key: 'prop', grp: 3, label: 'Dochody z majątku (odsetki, dywidendy, czynsze)', f: (r) => r.D4REC },
    { key: 'trans', grp: 4, label: 'Transfery, w tym środki z UE', f: (r) => (r.D7REC == null ? null : r.D7REC + z(r.D9REC) - z(r.D91REC) + z(r.D39REC)) }
  ];
  const REV_GROUPS = ['Podatki od konsumpcji i produkcji', 'Podatki dochodowe i majątkowe', 'Składki na ubezpieczenia', 'Sprzedaż usług i dochody z majątku', 'Transfery, w tym z UE'];
  const EXP_GROUPS = [
    { label: 'Ochrona socjalna', codes: ['GF10'] },
    { label: 'Zdrowie', codes: ['GF07'] },
    { label: 'Edukacja', codes: ['GF09'] },
    { label: 'Obronność', codes: ['GF02'] },
    { label: 'Sprawy gospodarcze', codes: ['GF04'] },
    { label: 'Pozostałe', codes: ['GF01', 'GF03', 'GF05', 'GF06', 'GF08'] }
  ];
  function z(v) { return v == null ? 0 : v; }

  // =====================================================================
  // Stan
  // =====================================================================
  let E = null; // dane Eurostatu
  let X = null; // NATO, budżet państwa
  // Strona główna ma data-page="main" (lub brak), podstrony dziedzin np. data-page="zdrowie" i data-root="../".
  const PAGE = document.body.dataset.page || 'main';
  const ROOT = document.body.dataset.root || '';
  const state = { main: 'PL', comp: EU, year: null, unit: 'gdp' };
  const openRows = {}; // rozwinięte wiersze
  const openDetails = {}; // otwarte tabele
  const tableSort = { key: 'TOTAL', dir: -1 };

  // =====================================================================
  // Dostęp do danych i przeliczenia
  // =====================================================================
  const gdpNac = (g, y) => E.gdp[g]?.[y]?.[0] ?? null;
  const gdpEur = (g, y) => E.gdp[g]?.[y]?.[1] ?? null;
  const popThs = (g, y) => E.pop[g]?.[y] ?? null;
  const pppOf = (g, y) => E.ppp[g]?.[y] ?? null;
  const rateOf = (g, y) => { const a = gdpNac(g, y), b = gdpEur(g, y); return a && b ? a / b : null; };
  const mn = (g, y, item) => E.main[g]?.[y]?.[item] ?? null;
  const cof = (g, y, code) => E.cofog[g]?.[y]?.[code] ?? null;
  const lastCofog = () => E.yearsCofog[E.yearsCofog.length - 1];
  const cofogYear = () => String(Math.min(+state.year, +lastCofog()));
  const countries = () => E.geos.filter((g) => g !== EU);

  /** Przelicza kwotę (mln waluty krajowej) na wybraną jednostkę. */
  function conv(v, g, y, unit, total) {
    if (v == null || !isFinite(v)) return null;
    switch (unit) {
      case 'gdp': { const d = gdpNac(g, y); return d ? (v / d) * 100 : null; }
      case 'share': return total ? (v / total) * 100 : null;
      case 'eur': { const r = rateOf(g, y), p = popThs(g, y); return r && p ? ((v / r) * 1000) / p : null; }
      case 'pps': { const k = pppOf(g, y), p = popThs(g, y); return k && p ? ((v / k) * 1000) / p : null; }
      default: return null;
    }
  }

  function revBreak(g, y) {
    const r = E.main[g]?.[y];
    if (!r) return null;
    const t = E.taxag[g]?.[y] || {};
    return REV.map((it) => ({ ...it, v: it.f(r, t) ?? null }));
  }

  // =====================================================================
  // Formatowanie (polskie)
  // =====================================================================
  const NF = {};
  const nf = (d) => NF[d] || (NF[d] = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d }));
  const minus = (t) => t.replace(/^-/, '−');
  function fmtPct(v, d) {
    if (v == null || !isFinite(v)) return '—';
    if (d == null) d = Math.abs(v) < 1 && v !== 0 ? 2 : 1;
    return minus(nf(d).format(v)) + '%';
  }
  function fmtSignedPct(v) {
    if (v == null || !isFinite(v)) return '—';
    return (v > 0 ? '+' : '') + fmtPct(v);
  }
  function roundCap(v) { return Math.abs(v) >= 1000 ? Math.round(v / 10) * 10 : Math.round(v); }
  function fmtPerCap(v, unit) {
    if (v == null || !isFinite(v)) return '—';
    return minus(nf(0).format(roundCap(v))) + (unit === 'pps' ? ' PPS' : ' €');
  }
  function fmtUnit(v, unit) { return unit === 'gdp' || unit === 'share' ? fmtPct(v) : fmtPerCap(v, unit); }
  function fmtMoney(mio, g) {
    if (mio == null || !isFinite(mio)) return '—';
    const b = mio / 1000;
    const a = Math.abs(b);
    const d = a >= 100 ? 0 : a >= 10 ? 1 : 2;
    return minus(nf(d).format(b)) + ' mld ' + cur(g);
  }
  function fmtNatPerCap(mio, g, y, div = 1) {
    const p = popThs(g, y);
    if (mio == null || !p) return '—';
    const v = (mio * 1000) / p / div;
    return minus(nf(0).format(roundCap(v))) + ' ' + cur(g);
  }
  function unitLabel(ctx) {
    switch (state.unit) {
      case 'gdp': return '% PKB';
      case 'share':
        return ctx === 'rev' ? '% wszystkich dochodów' : ctx === 'sub' ? '% wydatków na tę funkcję' : '% wszystkich wydatków publicznych';
      case 'pps': return 'na mieszkańca, w PPS (euro wg siły nabywczej, uwzględnia różnice cen)';
      case 'eur': return 'na mieszkańca, w euro (po kursie rynkowym)';
      default: return '';
    }
  }
  const isPct = () => state.unit === 'gdp' || state.unit === 'share';

  // =====================================================================
  // Podpowiedź (tooltip)
  // =====================================================================
  const tip = $('#tooltip');
  function fillTip({ title, rows = [], note }) {
    const kids = [];
    if (title) kids.push(h('div', { class: 'tt-title', text: title }));
    for (const r of rows) {
      kids.push(h('div', { class: 'tt-row' },
        r.cls ? h('span', { class: (r.line ? 'key-line ' : 'key ') + r.cls }) : null,
        h('strong', { text: r.value }),
        r.label ? h('span', { class: 'l', text: r.label }) : null));
    }
    if (note) kids.push(h('div', { class: 'tt-note', text: note }));
    tip.replaceChildren(...kids);
  }
  function placeTip(x, y) {
    tip.hidden = false;
    const w = tip.offsetWidth, hh = tip.offsetHeight;
    let left = x + 14, top = y + 14;
    if (left + w > window.innerWidth - 8) left = x - w - 14;
    if (top + hh > window.innerHeight - 8) top = y - hh - 14;
    tip.style.left = Math.max(8, left) + 'px';
    tip.style.top = Math.max(8, top) + 'px';
  }
  function hideTip() { tip.hidden = true; }
  function bindTip(node, fn) {
    const show = (x, y) => { fillTip(fn()); placeTip(x, y); };
    node.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
    node.addEventListener('pointerdown', (e) => show(e.clientX, e.clientY));
    node.addEventListener('pointerleave', hideTip);
    node.addEventListener('focus', () => { const r = node.getBoundingClientRect(); show(r.left + Math.min(r.width / 2, 160), r.bottom - 4); });
    node.addEventListener('blur', hideTip);
  }
  window.addEventListener('scroll', hideTip, { passive: true });

  // =====================================================================
  // Komponenty wykresów
  // =====================================================================
  function legendEl(items) {
    return h('div', { class: 'legend' }, items.map(([cls, label, line]) =>
      h('span', { class: 'item' }, h('span', { class: (line ? 'key-line ' : 'key ') + cls }), label)));
  }

  function barTrack(v, cls, mx, fmt) {
    const ok = v != null && isFinite(v);
    const p = ok ? Math.max(0, v) / mx : 0;
    return h('div', { class: 'pb-track' },
      h('span', { class: 'bar ' + cls, style: `--p:${p.toFixed(4)}` }),
      h('span', { class: 'val' + (ok ? '' : ' muted'), text: ok ? fmt(v) : 'brak danych' }));
  }

  /** Słupki parami: wybrany kraj (niebieski) i kraj porównawczy (szary). */
  function pairedBars(container, { rows, fmt, aName, bName, legend = true }) {
    const vals = [];
    const collect = (r) => { vals.push(r.a, r.b); (r.children || []).forEach(collect); };
    rows.forEach(collect);
    const mx = Math.max(0, ...vals.filter((v) => v != null && isFinite(v))) || 1;
    const list = h('div', { class: 'pbars' });
    for (const r of rows) list.append(...pairedRow(r, mx, fmt, aName, bName));
    const items = [['main', aName]];
    if (bName && bName !== '—') items.push(['comp', bName]);
    container.replaceChildren(legend ? legendEl(items) : '', list);
  }
  function pairedRow(r, mx, fmt, aName, bName) {
    const expandable = r.children && r.children.length;
    const row = h('div', {
      class: 'pb-row' + (expandable ? ' expandable' : ''), tabindex: 0,
      role: expandable ? 'button' : null, 'aria-expanded': expandable ? 'false' : null
    },
    h('div', { class: 'pb-label' }, expandable ? h('span', { class: 'chev', 'aria-hidden': 'true', text: '▶' }) : null, h('span', { text: r.label })),
    barTrack(r.a, 'main', mx, fmt), barTrack(r.b, 'comp', mx, fmt));
    bindTip(row, () => ({
      title: r.label,
      rows: [
        { cls: 'main', value: r.a == null ? '—' : fmt(r.a), label: aName },
        { cls: 'comp', value: r.b == null ? '—' : fmt(r.b), label: bName },
        ...(r.extra ? r.extra() : [])
      ],
      note: r.note
    }));
    const out = [row];
    if (expandable) {
      const kids = h('div', { class: 'pb-children', hidden: true });
      for (const c of r.children) kids.append(...pairedRow(c, mx, fmt, aName, bName));
      const setOpen = (open) => { row.setAttribute('aria-expanded', String(open)); kids.hidden = !open; openRows[r.key] = open; };
      row.addEventListener('click', () => setOpen(row.getAttribute('aria-expanded') !== 'true'));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(row.getAttribute('aria-expanded') !== 'true'); }
      });
      if (openRows[r.key]) setOpen(true);
      out.push(kids);
    }
    return out;
  }

  /** Ranking wszystkich krajów; wyróżnione: wybrany kraj i porównawczy. */
  function rankBars(container, { rows, fmt, extraTip }) {
    const sorted = rows.slice().sort((a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity));
    const mx = Math.max(0, ...sorted.map((r) => r.v).filter((v) => v != null && isFinite(v))) || 1;
    const ranked = sorted.filter((r) => r.v != null && r.geo !== EU && r.geo !== 'NATO_EU_CA');
    const list = h('div', { class: 'rank' });
    for (const r of sorted) {
      const cls = r.geo === state.main ? 'main' : r.geo === state.comp ? 'comp' : 'other';
      const row = h('div', { class: `rank-row is-${cls}`, tabindex: 0 },
        h('span', { class: 'rk-name', text: NAMES[r.geo] || r.geo }),
        barTrack(r.v, cls, mx, fmt));
      bindTip(row, () => {
        const pos = ranked.indexOf(r);
        return {
          title: NAMES[r.geo],
          rows: [{ cls, value: r.v == null ? '—' : fmt(r.v), label: '' }, ...(extraTip ? extraTip(r) : [])],
          note: pos >= 0 ? `${pos + 1}. miejsce z ${ranked.length} krajów` : null
        };
      });
      list.append(row);
    }
    const present = new Set(sorted.map((r) => r.geo));
    const items = [];
    if (present.has(state.main)) items.push(['main', NAMES[state.main]]);
    if (state.comp !== state.main && present.has(state.comp)) items.push(['comp', NAMES[state.comp]]);
    items.push(['other', 'pozostałe']);
    container.replaceChildren(legendEl(items), list);
  }

  // --- pasek segmentowy (jedna całość podzielona na części) ---
  let measureCtx = null;
  function textWidth(t) {
    if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
    measureCtx.font = '600 12px system-ui, -apple-system, "Segoe UI", sans-serif';
    return measureCtx.measureText(t).width;
  }
  function segBars(container, { lines, groups }) {
    const wrap = h('div', { class: 'seg-group' });
    const fitChecks = [];
    for (const ln of lines) {
      const total = ln.parts.reduce((a, p) => a + Math.max(0, p.v ?? 0), 0);
      const bar = h('div', { class: 'seg-bar', role: 'img', 'aria-label': `${ln.name}: ` + ln.parts.map((p, i) => `${groups[i]} ${fmtPct(total ? (p.v / total) * 100 : null, 0)}`).join(', ') });
      ln.parts.forEach((p, i) => {
        const share = total ? (Math.max(0, p.v ?? 0) / total) * 100 : 0;
        if (share <= 0) return;
        const label = nf(0).format(share) + '%';
        const part = h('div', { class: `seg-part seg-c${i + 1}` + (i === 2 ? ' dark-text' : ''), style: `flex:${share} 1 0`, tabindex: 0 }, label);
        bindTip(part, () => ({ title: ln.name, rows: [{ cls: `seg-c${i + 1}`, value: fmtPct(share), label: groups[i] }, ...(p.extra ? p.extra() : [])] }));
        fitChecks.push([part, label]);
        bar.append(part);
      });
      wrap.append(h('div', { class: 'seg-line' },
        h('div', { class: 'seg-name' }, h('span', { class: 'key ' + ln.cls }), h('span', { class: 't', text: ln.name })), bar));
    }
    const legend = h('div', { class: 'legend seg-legend' }, groups.map((g, i) => h('span', { class: 'item' }, h('span', { class: `sw seg-c${i + 1}` }), g)));
    container.replaceChildren(wrap, legend);
    // etykieta tylko gdy mieści się z zapasem
    for (const [part, label] of fitChecks) if (part.clientWidth < textWidth(label) + 12) part.textContent = '';
  }

  // --- wykres liniowy z celownikiem ---
  function niceTicks(a, b, n) {
    if (a === b) { a -= 1; b += 1; }
    const step0 = (b - a) / n;
    const mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const err = step0 / mag;
    const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
    const lo = Math.floor(a / step + 1e-9) * step, hi = Math.ceil(b / step - 1e-9) * step;
    const out = [];
    for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(10));
    return { ticks: out, step };
  }
  function pathD(pts, X, Y) {
    let d = '', pen = false;
    for (const [x, y] of pts) {
      if (y == null || !isFinite(y)) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ',' + Y(y).toFixed(1);
      pen = true;
    }
    return d;
  }
  function lineChart(container, { series, fmt, tickFmt, height = 220, yZero = true, ariaLabel }) {
    const W = Math.max(260, Math.floor(container.clientWidth || 560));
    const H = height;
    const m = { l: 46, r: 58, t: 10, b: 26 };
    const all = series.flatMap((sr) => sr.pts.filter((p) => p[1] != null && isFinite(p[1])));
    if (!all.length) { container.replaceChildren(h('p', { class: 'sub', text: 'Brak danych dla wybranych krajów.' })); return; }
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0]));
    let y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
    if (yZero) { y0 = Math.min(0, y0); y1 = Math.max(0, y1); }
    const { ticks, step: tstep } = niceTicks(y0, y1, H < 200 ? 4 : 5);
    y0 = ticks[0]; y1 = ticks[ticks.length - 1];
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const X = (v) => m.l + ((v - x0) / (x1 - x0 || 1)) * pw;
    const Y = (v) => m.t + (1 - (v - y0) / (y1 - y0 || 1)) * ph;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': ariaLabel || '', tabindex: 0 });

    for (const t of ticks) {
      svg.append(s('line', { class: t === 0 ? 'baseline' : 'gridline', x1: m.l, x2: W - m.r, y1: Y(t), y2: Y(t) }));
      svg.append(s('text', { class: 'tick', x: m.l - 6, y: Y(t) + 4, 'text-anchor': 'end' }, tickFmt(t, tstep)));
    }
    if (y0 < 0 && y1 > 0) { /* linia zera już narysowana */ } else {
      svg.append(s('line', { class: 'baseline', x1: m.l, x2: W - m.r, y1: Y(y0), y2: Y(y0) }));
    }
    const span = x1 - x0;
    const xstep = pw < 300 ? (span > 10 ? 5 : 2) : pw < 520 ? (span > 12 ? 3 : 2) : span > 14 ? 2 : 1;
    for (let x = x0; x <= x1; x += xstep) {
      svg.append(s('text', { class: 'tick', x: X(x), y: H - 6, 'text-anchor': 'middle' }, String(x)));
    }
    if ((x1 - x0) % xstep !== 0 && x1 - (x0 + Math.floor(span / xstep) * xstep) >= xstep / 2) {
      svg.append(s('text', { class: 'tick', x: X(x1), y: H - 6, 'text-anchor': 'middle' }, String(x1)));
    }

    const endLabels = [];
    for (const sr of series) {
      const pts = sr.pts.slice().sort((a, b) => a[0] - b[0]);
      const actual = sr.estFrom == null ? pts : pts.filter((p) => p[0] < sr.estFrom);
      svg.append(s('path', { class: 'series ' + sr.cls, d: pathD(actual, X, Y) }));
      if (sr.estFrom != null) {
        const est = pts.filter((p) => p[0] >= sr.estFrom - 1);
        svg.append(s('path', { class: 'series est ' + sr.cls, d: pathD(est, X, Y) }));
      }
      const last = pts.filter((p) => p[1] != null && isFinite(p[1])).pop();
      if (last) {
        const isEst = sr.estFrom != null && last[0] >= sr.estFrom;
        svg.append(s('circle', { class: 'dot ' + sr.cls + (isEst ? ' hollow' : ''), cx: X(last[0]), cy: Y(last[1]), r: 4 }));
        endLabels.push({ x: X(last[0]) + 8, y: Y(last[1]) + 4, text: fmt(last[1]), prio: sr.prio ?? 0 });
      }
    }
    // etykiety końcowe: przy kolizji zostaje ważniejsza (nie przesuwamy ich)
    endLabels.sort((a, b) => a.prio - b.prio);
    const placed = [];
    for (const lb of endLabels) {
      if (placed.some((p) => Math.abs(p.y - lb.y) < 13)) continue;
      placed.push(lb);
      svg.append(s('text', { class: 'endlbl', x: lb.x, y: lb.y }, lb.text));
    }

    // celownik
    const cross = s('line', { class: 'crosshair', y1: m.t, y2: H - m.b, visibility: 'hidden' });
    const hoverDots = s('g', { visibility: 'hidden' });
    svg.append(cross, hoverDots);
    const overlay = s('rect', { x: m.l, y: 0, width: pw, height: H, fill: 'transparent' });
    svg.append(overlay);
    let curX = x1;
    const showAt = (xv, cx, cy) => {
      curX = xv;
      cross.setAttribute('x1', X(xv)); cross.setAttribute('x2', X(xv));
      cross.setAttribute('visibility', 'visible');
      hoverDots.replaceChildren();
      const rows = [];
      for (const sr of series) {
        const p = sr.pts.find((q) => q[0] === xv);
        const v = p ? p[1] : null;
        const est = sr.estFrom != null && xv >= sr.estFrom;
        if (v != null && isFinite(v)) hoverDots.append(s('circle', { class: 'dot ' + sr.cls + (est ? ' hollow' : ''), cx: X(xv), cy: Y(v), r: 4 }));
        rows.push({ cls: sr.cls, line: true, value: v == null || !isFinite(v) ? 'brak danych' : fmt(v) + (est ? ' (szac.)' : ''), label: sr.name });
      }
      hoverDots.setAttribute('visibility', 'visible');
      fillTip({ title: String(xv), rows });
      placeTip(cx, cy);
    };
    const hide = () => { cross.setAttribute('visibility', 'hidden'); hoverDots.setAttribute('visibility', 'hidden'); hideTip(); };
    const fromEvent = (e) => {
      const r = svg.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const xv = Math.round(x0 + ((px - m.l) / pw) * (x1 - x0));
      showAt(Math.max(x0, Math.min(x1, xv)), e.clientX, e.clientY);
    };
    overlay.addEventListener('pointermove', fromEvent);
    overlay.addEventListener('pointerdown', fromEvent);
    overlay.addEventListener('pointerleave', hide);
    const kbShow = () => { const r = svg.getBoundingClientRect(); showAt(curX, r.left + (X(curX) / W) * r.width, r.top + 20); };
    svg.addEventListener('focus', kbShow);
    svg.addEventListener('blur', hide);
    svg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' && curX > x0) { curX--; kbShow(); e.preventDefault(); }
      if (e.key === 'ArrowRight' && curX < x1) { curX++; kbShow(); e.preventDefault(); }
    });

    const legendItems = series.map((sr) => [sr.cls, sr.name, true]);
    container.replaceChildren(legendEl(legendItems), svg);
  }
  const pctTick = (t, step) => minus(nf(step < 1 ? 1 : 0).format(t)) + '%';
  const capTick = (t) => (Math.abs(t) >= 1000 ? minus(nf(Math.abs(t) % 1000 === 0 ? 0 : 1).format(t / 1000)) + ' tys.' : minus(nf(0).format(t)));
  const unitTick = () => (isPct() ? pctTick : capTick);

  /** Tabela z danymi (zwinięta) – dostępny odpowiednik wykresu. */
  function tableView(container, id, { head, rows, rowCls }) {
    const t = h('table', null,
      h('thead', null, h('tr', null, head.map((x) => h('th', { scope: 'col', text: x })))),
      h('tbody', null, rows.map((r, i) => h('tr', { class: rowCls ? rowCls(i) : null },
        r.map((c, j) => (j === 0 ? h('th', { scope: 'row', text: c }) : h('td', { text: c })))))));
    const det = h('details', { class: 'tableview', open: openDetails[id] ? true : null },
      h('summary', { text: 'Pokaż dane w tabeli' }), h('div', { class: 'table-scroll' }, t));
    det.addEventListener('toggle', () => { openDetails[id] = det.open; });
    container.replaceChildren(det);
  }

  function tile(label, mainVal, mainExtra, compVal, opts = {}) {
    return h('div', { class: 'tile' },
      h('div', { class: 'tile-label', text: label }),
      h('div', { class: 'tile-value' }, h('span', { class: 'key main' }), h('span', { text: mainVal })),
      mainExtra ? h('div', { class: 'tile-extra', text: mainExtra }) : null,
      state.comp !== state.main && compVal != null
        ? h('div', { class: 'tile-comp' }, h('span', { class: 'key comp' }), h('span', null, opts.compName || NAMES[state.comp] + ': ', h('strong', { text: compVal })))
        : null);
  }

  // =====================================================================
  // Sekcje
  // =====================================================================
  function setBadges() {
    $$('[data-year="main"]').forEach((b) => { b.textContent = 'Dane za ' + state.year; });
    $$('[data-year="cofog"]').forEach((b) => { b.textContent = 'Dane za ' + cofogYear(); });
    const cn = $('[data-cofog-notice]');
    if (!cn) { /* brak komunikatu na tej stronie */ } else if (cofogYear() !== state.year) {
      cn.hidden = false;
      cn.textContent = `Podział wydatków według funkcji Eurostat publikuje później niż sumy. Najnowsze dane są za ${cofogYear()} r., dlatego ta i kolejne sekcje pokazują ${cofogYear()} r.`;
    } else cn.hidden = true;
    $$('[data-unit-label]').forEach((el) => {
      const ctx = el.getAttribute('data-unit-label');
      el.textContent = 'Jednostka: ' + unitLabel(ctx === 'rev' ? 'rev' : 'exp');
    });
    const ppsMissing = (y) => state.unit === 'pps' && (pppOf(state.main, y) == null || pppOf(state.comp, y) == null);
    $$('#dochody [data-pps-notice]').forEach((n) => setPpsNotice(n, ppsMissing(state.year), state.year));
    $$('#wydatki [data-pps-notice]').forEach((n) => setPpsNotice(n, ppsMissing(cofogYear()), cofogYear()));
  }
  function setPpsNotice(n, missing, y) {
    n.hidden = !missing;
    if (missing) n.textContent = `Eurostat nie opublikował jeszcze parytetów siły nabywczej (PPS) za ${y} r. Wybierz wcześniejszy rok albo inną jednostkę.`;
  }

  // ---------- Skala ----------
  function renderScale() {
    const y = state.year, m = state.main, c = state.comp;
    const te = mn(m, y, 'TE'), tr = mn(m, y, 'TR'), b9 = mn(m, y, 'B9'), intr = mn(m, y, 'D41PAY');
    const gdp = gdpNac(m, y);
    const pct = (v, g = m) => (v == null || !gdpNac(g, y) ? null : (v / gdpNac(g, y)) * 100);
    const tePct = pct(te);
    const who = m === EU ? 'łącznie w krajach UE-27' : LOC[m];
    const per100 = tePct == null ? '—' : nf(0).format(tePct);
    $('#hero').replaceChildren(
      h('div', { class: 'hero-num', text: fmtMoney(te, m) }),
      h('p', { class: 'hero-txt' },
        `Tyle wydał w ${y} r. cały sektor publiczny ${who}. To równowartość ${fmtPct(tePct)} PKB, `,
        `jakby z każdych 100 ${cur(m)} wytworzonych w gospodarce ${per100} ${cur(m)} przeszło przez publiczne kasy. `,
        m === EU ? '' : `Na jednego mieszkańca to ok. ${fmtNatPerCap(te, m, y)} rocznie, czyli ${fmtNatPerCap(te, m, y, 365)} dziennie.`));

    const cp = (item) => { const v = mn(c, y, item); return v == null ? null : (v / gdpNac(c, y)) * 100; };
    const debtM = E.debt[m]?.[y] ?? null, debtC = E.debt[c]?.[y] ?? null;
    const capEur = (g) => conv(mn(g, y, 'TE'), g, y, 'eur');
    const capPps = (g) => conv(mn(g, y, 'TE'), g, y, 'pps');
    const tiles = [
      tile('Wydatki publiczne', fmtPct(tePct), fmtMoney(te, m), fmtPct(cp('TE'))),
      tile('Dochody publiczne', fmtPct(pct(tr)), fmtMoney(tr, m), fmtPct(cp('TR'))),
      tile(b9 != null && b9 >= 0 ? 'Nadwyżka sektora' : 'Deficyt sektora', fmtSignedPct(pct(b9)), fmtMoney(b9, m), fmtSignedPct(cp('B9'))),
      // Eurostat = definicja UE (EDP). Dla Polski dopisujemy dług wg definicji krajowej (PDP), do którego odnosi się limit konstytucyjny.
      tile('Dług publiczny (def. UE)', fmtPct(debtM),
        m === 'PL' && X.plDebt && String(X.plDebt.year) === y && gdpNac('PL', y)
          ? `definicja krajowa: ${fmtPct((X.plDebt.pdp / gdpNac('PL', y)) * 100)}` : null,
        fmtPct(debtC)),
      tile('Odsetki od długu', fmtPct(pct(intr)), fmtMoney(intr, m), fmtPct(cp('D41PAY'))),
      tile('Wydatki na mieszkańca', fmtPerCap(capEur(m), 'eur'),
        capPps(m) != null ? fmtPerCap(capPps(m), 'pps') + ' wg siły nabywczej' : null,
        fmtPerCap(capEur(c), 'eur'))
    ];
    $('#scale-tiles').replaceChildren(...tiles);

    const yrs = E.yearsMain;
    const ser = (item, g, cls, prio) => ({
      name: NAMES[g], cls, prio,
      pts: yrs.map((yy) => [+yy, mn(g, yy, item) == null || !gdpNac(g, yy) ? null : (mn(g, yy, item) / gdpNac(g, yy)) * 100])
    });
    const pair = (item) => (c === m ? [ser(item, m, 'main', 0)] : [ser(item, m, 'main', 0), ser(item, c, 'comp', 1)]);
    lineChart($('#chart-te'), { series: pair('TE'), fmt: (v) => fmtPct(v), tickFmt: pctTick, ariaLabel: 'Wydatki publiczne w % PKB w kolejnych latach' });
    lineChart($('#chart-b9'), { series: pair('B9'), fmt: (v) => fmtSignedPct(v), tickFmt: pctTick, ariaLabel: 'Deficyt lub nadwyżka sektora w % PKB w kolejnych latach' });
  }

  // ---------- Budżet państwa a sektor ----------
  /** Wykres kaskadowy (poziomy): sumy oraz kroki dodawane i odejmowane. */
  function waterfall(container, { steps, fmt }) {
    let cum = 0, mx = 0;
    const rows = steps.map((st) => {
      let l;
      if (st.kind === 'total') { l = 0; cum = st.v; }
      else if (st.kind === 'add') { l = cum; cum += st.v; }
      else { cum -= st.v; l = cum; }
      mx = Math.max(mx, l + st.v);
      return { ...st, l };
    });
    const sign = (k) => (k === 'add' ? '+' : k === 'sub' ? '−' : '');
    const list = h('div', { class: 'wf' });
    for (const r of rows) {
      const row = h('div', { class: 'wf-row is-' + r.kind, tabindex: 0 },
        h('div', { class: 'wf-label', text: r.label }),
        h('div', { class: 'wf-track' },
          h('span', { class: 'wf-bar', style: `--l:${(r.l / mx).toFixed(4)};--w:${(r.v / mx).toFixed(4)}` }),
          h('span', { class: 'wf-val', style: `--e:${((r.l + r.v) / mx).toFixed(4)}`, text: sign(r.kind) + fmt(r.v) })));
      bindTip(row, () => ({ title: r.label, rows: [{ value: sign(r.kind) + fmt(r.v), label: '' }], note: r.note }));
      list.append(row);
    }
    container.replaceChildren(
      legendEl([['wf-k-total', 'suma'], ['wf-k-add', 'dochodzi'], ['wf-k-sub', 'liczone podwójnie, odejmujemy']]), list);
    return rows;
  }

  function renderBudget() {
    const card = $('#pomost'), two = $('#deficyt-i-dlug');
    const b = X.plStateBudget.items.find((i) => i.year === 2025);
    const plan = X.plStateBudget.items.find((i) => i.year === 2026);
    const y = '2025';
    const sub = E.plSub?.[y];
    const b9 = mn('PL', y, 'B9');
    const T = (sct) => sub?.[sct]?.TE;
    if (!b || b9 == null || ['S13', 'S1311', 'S1313', 'S1314'].some((k) => T(k) == null)) {
      card.hidden = true; two.hidden = true; return;
    }
    card.hidden = false;
    const fmtB = (v) => nf(1).format(v) + ' mld zł';
    const mld = (mln) => fmtB(mln / 1000);
    const cg = T('S1311') / 1000, lg = T('S1313') / 1000, ss = T('S1314') / 1000, all = T('S13') / 1000;
    const rest = cg - b.expenditure;
    const cons = cg + lg + ss - all;
    const steps = [
      { kind: 'total', label: `Budżet państwa: wydatki w ${y} r. (MF)`, v: b.expenditure, note: 'Wykonanie, ujęcie kasowe.' },
      { kind: rest >= 0 ? 'add' : 'sub', label: 'Pozostałe jednostki rządowe i inne zasady liczenia', v: Math.abs(rest), note: 'Liczone jako różnica: rząd centralny w ESA minus budżet państwa.' },
      { kind: 'total', label: 'Rząd centralny według ESA 2010', v: cg },
      { kind: 'add', label: 'Samorządy', v: lg },
      { kind: 'add', label: 'Fundusze ZUS i KRUS oraz NFZ', v: ss, note: 'Podsektor funduszy zabezpieczenia społecznego.' },
      { kind: 'sub', label: 'Przepływy między nimi (liczone tylko raz)', v: cons, note: 'Suma trzech podsektorów minus cały sektor.' },
      { kind: 'total', label: 'Cały sektor publiczny (ESA 2010)', v: all }
    ];
    const dd = X.plBudgetDetail, rp = dd?.debtRepayments;
    const p = (...kids) => h('p', null, ...kids);
    const st = (t) => h('strong', { text: t });
    const chart = h('div');
    $('#pl-budget').replaceChildren(chart,
      h('div', { class: 'notes' },
        p(st('Pozostałe jednostki rządowe '), 'to m.in. fundusze w BGK (np. Fundusz Wsparcia Sił Zbrojnych i Krajowy Fundusz Drogowy), państwowe fundusze celowe i agencje. ',
          'Tę pozycję liczymy jako różnicę, więc obejmuje też inne zasady liczenia: ESA przypisuje wydatki do roku, którego dotyczą, a budżet do roku zapłaty.'),
        rp ? p(`Część wydatków budżetu według ESA w ogóle nie jest wydatkiem. W ${dd.year} r. budżet przekazał ${fmtB(rp.pfr)} na spłatę obligacji PFR z czasu tarcz finansowych (z odsetkami) `,
          `i ${fmtB(rp.fpc)} Funduszowi Przeciwdziałania COVID-19, głównie na wykup jego obligacji. Spłata długu to w ESA operacja finansowa, a nie wydatek; wydatkiem są tylko odsetki.`) : null,
        dd ? p(st('Przepływy między podsektorami '), `to pieniądze, które jedna instytucja publiczna przekazuje innej. Z budżetu w ${dd.year} r. m.in.: dotacja do FUS ${mld(dd.fusSubsidy)}, `,
          `dotacja do funduszu emerytalno-rentowego KRUS ${mld(dd.ferSubsidy)}, subwencje ogólne dla samorządów ${mld(dd.jstGeneralSubsidy)}. `,
          'Wydaje je dopiero odbiorca, dlatego w sumie sektora liczą się raz.') : null,
        h('p', { class: 'sub' },
          `Dochody: budżet państwa ${fmtB(b.revenue)}, cały sektor ${mld(mn('PL', y, 'TR'))}. `,
          plan ? `Ustawa budżetowa na 2026 r. zakłada dochody ${fmtB(plan.revenue)}, wydatki ${fmtB(plan.expenditure)} i deficyt do ${fmtB(plan.deficit)}.` : '')),
      h('div', { id: 'pl-budget-table' }));
    const rows = waterfall(chart, { steps, fmt: fmtB });
    tableView($('#pl-budget-table'), 'plb', {
      head: [`${y}, mld zł`, 'Kwota', 'Narastająco'],
      rows: rows.map((r) => [r.label, (r.kind === 'sub' ? '−' : r.kind === 'add' ? '+' : '') + nf(1).format(r.v), nf(1).format(r.kind === 'sub' ? r.l : r.l + r.v)])
    });
    renderTwoDefs(b, b9, y);
  }

  /** Dwa deficyty (budżet / sektor) i dwa długi (PDP / EDP) – najczęstsze źródło sprzecznych liczb. */
  function renderTwoDefs(b, b9, y) {
    const card = $('#deficyt-i-dlug');
    const d = X.plDebt, r = X.plJstReform2025, g = gdpNac('PL', y);
    if (!d || String(d.year) !== y || !g || b9 == null) { card.hidden = true; return; }
    card.hidden = false;
    const mld = (mln) => nf(1).format(mln / 1000) + ' mld zł';
    const pctOf = (mln, base) => fmtPct((mln / base) * 100);
    const gap = d.edp - d.pdp;
    const rest = gap - d.gap.reduce((s, i) => s + i.v, 0);
    const p = (...kids) => h('p', null, ...kids);
    const st = (t) => h('strong', { text: t });
    // replaceChildren wstawiłby null jako tekst, dlatego filter(Boolean).
    $('#pl-two').replaceChildren(...[
      h('h4', { text: 'Deficyt' }),
      p(st(`Budżetu państwa: ${nf(1).format(b.deficit)} mld zł.`),
        ' Różnica między dochodami a wydatkami samego budżetu, liczona kasowo (MF).'),
      p(st(`Całego sektora publicznego: ${mld(-b9)}, czyli ${pctOf(-b9, g)} PKB.`),
        ' Obejmuje też NFZ, FUS w ZUS, samorządy i fundusze w BGK, a koszty i dochody przypisuje do roku, którego dotyczą (ESA 2010). Do tej liczby odnosi się unijny limit 3% PKB.'),
      p('W 2025 r. obie kwoty są podobne, ale to zbieg okoliczności. Dotacja z budżetu do FUS powiększa deficyt budżetu, a deficytu sektora nie zmienia, bo pieniądze nie wychodzą poza sektor. ',
        'Odwrotnie z funduszami w BGK, np. Funduszem Wsparcia Sił Zbrojnych: ich deficyt nie trafia do budżetu, ale liczy się w sektorze.'),
      r ? h('h4', { text: 'Zmiana zasad między latami' }) : null,
      r ? p(`Od 2025 r. samorządy dostają większą część PIT. Według MF dochody budżetu państwa były przez to o ok. ${nf(1).format(r.stateBudgetRevenueLoss)} mld zł niższe, niż byłyby bez reformy, a samorządy uzyskały z PIT ${nf(1).format(r.jstPitRevenue)} mld zł. `,
        'Pieniądze przesunęły się wewnątrz sektora. Porównanie dochodów budżetu z 2024 i 2025 r. pokazuje więc głównie zmianę podziału PIT, a nie spadek wpływów z podatków. ',
        h('a', { href: r.url, text: 'Źródło: MF' }), '.') : null,
      h('h4', { text: 'Dług' }),
      p(st(`Państwowy dług publiczny (definicja krajowa): ${mld(d.pdp)}, ${pctOf(d.pdp, g)} PKB.`),
        ' Do niego odnosi się limit z art. 216 ust. 5 Konstytucji: 60% PKB.'),
      p(st(`Dług sektora według definicji UE: ${mld(d.edp)}, ${pctOf(d.edp, g)} PKB.`),
        ' Tę liczbę podaje Eurostat (kafel „Dług publiczny (def. UE)” na górze strony) i do niej odnosi się unijny próg 60% PKB.'),
      p(`Różnica, ${mld(gap)}, to głównie zadłużenie funduszy w BGK i obligacje PFR, których definicja krajowa nie obejmuje:`),
      h('ul', null,
        d.gap.map((i) => h('li', { text: `${i.label}: ${mld(i.v)}` })),
        Math.abs(rest) >= 500 ? h('li', { text: `pozostałe różnice (per saldo): ${mld(rest)}` }) : null),
      p('Ten dług nie jest ukryty: MF i Eurostat publikują go co kwartał. Nie wlicza się tylko do państwowego długu publicznego, od którego liczy się limit konstytucyjny.'),
      h('p', { class: 'sub' },
        'Dług: ', h('a', { href: d.url, text: d.source }), ', dane wstępne. ',
        `% PKB liczymy z PKB według Eurostatu. MF liczy z wcześniejszego szacunku PKB GUS i podaje ${pctOf(d.pdp, d.gdpMf)} oraz ${pctOf(d.edp, d.gdpMf)}.`)
    ].filter(Boolean));
  }

  // ---------- Liczby, które krążą w dyskusjach ----------
  function renderClaims() {
    const box = $('#claims');
    const y = '2025';
    const b = X.plStateBudget.items.find((i) => i.year === 2025);
    const d = X.plDebt, bd = X.plBudgetDetail;
    const g = gdpNac('PL', y);
    const te = mn('PL', y, 'TE'), b9 = mn('PL', y, 'B9'), intr = mn('PL', y, 'D41PAY');
    const lgInt = E.plSub?.[y]?.S1313?.D41PAY;
    const cy = lastCofog(), ctot = cof('PL', cy, 'TOTAL');
    const shareOf = (codes) => (ctot ? (codes.reduce((sm, k) => sm + (cof('PL', cy, k) || 0), 0) / ctot) * 100 : null);
    const mld = (mln) => nf(1).format(mln / 1000) + ' mld zł';
    const pctG = (mln) => fmtPct((mln / g) * 100);
    const claims = [];
    if (b && te != null) claims.push({
      id: 'liczba-wydatki', q: `Wydatki: ${nf(0).format(b.expenditure)} mld zł czy ${nf(2).format(te / 1e6)} bln zł?`,
      nums: [[nf(1).format(b.expenditure) + ' mld zł', `wydatki budżetu państwa w ${y} r. (MF)`], [mld(te), 'wydatki całego sektora publicznego (Eurostat)']],
      text: 'Budżet państwa to jedna z wielu publicznych kas. Emerytury wypłaca ZUS, leczenie opłaca NFZ, szkoły i lokalne drogi utrzymują samorządy.',
      link: ['#pomost', 'Jak dojść od jednej liczby do drugiej']
    });
    if (b && b9 != null && g) claims.push({
      id: 'liczba-deficyt', q: `Deficyt: ${nf(1).format(b.deficit)} mld zł czy ${pctG(-b9)} PKB?`,
      nums: [[nf(1).format(b.deficit) + ' mld zł', 'deficyt budżetu państwa (MF, kasowo)'], [`${mld(-b9)}, ${pctG(-b9)} PKB`, 'deficyt całego sektora (Eurostat, ESA 2010)']],
      text: 'Unijny limit 3% PKB dotyczy deficytu sektora. Deficyt budżetu nie obejmuje m.in. funduszy w BGK, a zawiera dotację do FUS, która w sektorze się znosi.',
      link: ['#deficyt-i-dlug', 'Dwa deficyty i dwa długi']
    });
    if (d && g && E.debt.PL?.[y] != null) claims.push({
      id: 'liczba-dlug', q: `Dług: ${fmtPct((d.pdp / g) * 100, 0)} czy ${fmtPct(E.debt.PL[y], 0)} PKB?`,
      nums: [[pctG(d.pdp) + ' PKB', 'państwowy dług publiczny (definicja krajowa)'], [fmtPct(E.debt.PL[y]) + ' PKB', 'dług sektora (definicja UE)']],
      text: `Limit konstytucyjny 60% PKB dotyczy definicji krajowej. Różnica, ${mld(d.edp - d.pdp)}, to głównie długi funduszy w BGK i obligacje PFR. Są jawne i wliczone do statystyk UE.`,
      link: ['#deficyt-i-dlug', 'Dwa deficyty i dwa długi']
    });
    if (bd && intr != null) claims.push({
      id: 'liczba-odsetki', q: `Odsetki od długu: ${nf(1).format(bd.debtService / 1000)} czy ${nf(1).format(intr / 1000)} mld zł?`,
      nums: [[mld(bd.debtService), `koszty obsługi długu Skarbu Państwa w budżecie ${bd.year} r. (MF)`], [mld(intr), 'odsetki całego sektora (Eurostat)']],
      text: 'Sektor płaci też odsetki od długu funduszy w BGK i od długu samorządów' + (lgInt != null ? ` (samorządy: ${mld(lgInt)})` : '') + '. ESA przypisuje odsetki do roku, w którym narastają, a budżet do roku, w którym je zapłacono.',
      link: ['#skala', 'Odsetki na tle innych krajów']
    });
    claims.push(natoClaim('liczba-obronnosc', [ROOT + 'obronnosc/#nato', 'Obronność: Eurostat a NATO']));
    const sAdm = shareOf(['GF0101', 'GF0103']), sPen = shareOf(['GF1002', 'GF1003']), sHea = shareOf(['GF07']);
    if (sAdm != null) claims.push({
      id: 'liczba-administracja', q: '„Najwięcej pieniędzy zjada administracja”',
      nums: [[fmtPct(sAdm), `wydatków sektora w ${cy} r.: urzędy i organy władzy, w tym skarbowe i dyplomacja`], [fmtPct(sPen), 'emerytury i renty rodzinne'], [fmtPct(sHea), 'ochrona zdrowia']],
      text: 'W statystyce „administracja” to urzędy. Pensje nauczycieli, lekarzy czy żołnierzy liczą się w edukacji, zdrowiu i obronności, a koszty obsługi ZUS czy NFZ w funkcjach, którym te instytucje służą.',
      link: ['#opinie', 'Co ludzie chcą ciąć, a ile to kosztuje']
    });
    claimCards(box, claims);
  }

  // ---------- Co ciąć? Opinie a koszty ----------
  function renderOpinion() {
    const P = X.cbosCuts, sec = $('#opinie');
    if (!P || !E.cofog.PL) { sec.hidden = true; return; }
    const y = E.cofog.PL[String(P.year)] ? String(P.year) : lastCofog();
    const c = (k) => cof('PL', y, k) || 0;
    const tot = c('TOTAL');
    const rows = P.items.map((it) => {
      const v = it.cofog.reduce((sm, k) => sm + c(k), 0) - (it.minus || []).reduce((sm, k) => sm + c(k), 0);
      return { ...it, v, sh: (v / tot) * 100 };
    }).sort((a, b) => b.cut - a.cut || a.keep - b.keep);
    const sum = (arr) => arr.reduce((sm, r) => sm + r.v, 0);
    const mld = (mln) => nf(1).format(mln / 1000) + ' mld zł';
    const names = (arr) => arr.map((r) => r.short).join(', ');
    const topCut = rows.slice(0, 5);
    const topKeep = rows.slice().sort((a, b) => b.keep - a.keep).slice(0, 3);
    const def = -mn('PL', y, 'B9');
    $('#op-year').textContent = `Polska, opinie z ${P.year} r., wydatki z ${y} r.`;
    $('#op-insight').textContent =
      `Pięć obszarów, które badani najczęściej wskazywali do cięć (${names(topCut)}), kosztowało w ${y} r. razem ${mld(sum(topCut))}, czyli ${fmtPct((sum(topCut) / tot) * 100)} wydatków sektora. ` +
      `Trzy, których najczęściej bronili (${names(topKeep)}), to ${mld(sum(topKeep))}, czyli ${fmtPct((sum(topKeep) / tot) * 100)}. ` +
      (def > 0 ? `Deficyt sektora wyniósł w tym roku ${mld(def)}.` : '');
    const mxOp = Math.max(...rows.map((r) => Math.max(r.cut, r.keep)));
    const mxSh = Math.max(...rows.map((r) => r.sh));
    const bar = (v, mx, cls, txt) => h('td', null, h('span', { class: 'ibar' }, h('span', { class: 'ib ' + cls, style: `--p:${(v / mx).toFixed(4)}` }), h('span', { class: 'ibv', text: txt })));
    const tbody = h('tbody', null, rows.map((r) => {
      const tr = h('tr', { tabindex: 0 },
        h('th', { scope: 'row', text: r.label }),
        bar(r.cut, mxOp, 'ib-cut', r.cut + '%'),
        bar(r.keep, mxOp, 'ib-keep', r.keep + '%'),
        h('td', { class: 'op-amt', text: nf(1).format(r.v / 1000) }),
        bar(r.sh, mxSh, 'ib-share', fmtPct(r.sh, 1)));
      bindTip(tr, () => ({ title: r.label, rows: [
        { cls: 'ib-cut', value: r.cut + '%', label: 'ciąć' },
        { cls: 'ib-keep', value: r.keep + '%', label: 'nie ciąć' },
        { cls: 'main', value: mld(r.v), label: `${fmtPct(r.sh, 1)} wydatków` }], note: r.cofogNote }));
      return tr;
    }));
    const covered = (sum(rows) / tot) * 100;
    $('#op-table').replaceChildren(h('div', { class: 'table-scroll' }, h('table', { class: 'optable' },
      h('thead', null, h('tr', null,
        h('th', { scope: 'col', text: 'Obszar' }),
        h('th', { scope: 'col', text: 'Ciąć' }),
        h('th', { scope: 'col', text: 'Nie ciąć' }),
        h('th', { scope: 'col', class: 'op-amt', text: `Wydatki ${y}, mld zł` }),
        h('th', { scope: 'col', text: 'Udział w wydatkach' }))),
      tbody)));
    $('#op-notes').replaceChildren(
      h('p', null, `Pytanie CBOS: „${P.qCut}” oraz „${P.qKeep}” Badanie: ${P.fieldwork}. ${P.answers} „Trudno powiedzieć”: ${P.dontKnow.cut}% i ${P.dontKnow.keep}%. `,
        'CBOS pytał o „wydatki państwa”, a kwoty obejmują cały sektor publiczny. ',
        h('a', { href: P.url, text: 'Raport CBOS' }), '.'),
      h('p', null, `Obszary z pytania obejmują ${fmtPct(covered)} wydatków sektora. Pozostałe ${fmtPct(100 - covered)} to m.in. odsetki od długu, zasiłki chorobowe i renty z tytułu niezdolności do pracy, wsparcie gospodarki poza transportem i rolnictwem, gospodarka komunalna i ochrona środowiska.`),
      h('details', { class: 'explain' },
        h('summary', { text: 'Jak przypisaliśmy kategorie z ankiety do danych Eurostatu' }),
        h('dl', null, P.items.map((it) => [h('dt', { text: it.label }), h('dd', { text: it.cofogNote })]))));
  }

  // ---------- Dochody ----------
  function renderRevenue() {
    const y = state.year, m = state.main, c = state.comp, u = state.unit;
    const rm = revBreak(m, y), rc = revBreak(c, y);
    const trm = mn(m, y, 'TR'), trc = mn(c, y, 'TR');
    const same = m === c;
    // zdanie z wnioskiem
    const g = (v, geo) => (v == null ? null : (v / gdpNac(geo, y)) * 100);
    let insight = `Dochody sektora publicznego ${LOC[m]} wyniosły w ${y} r. ${fmtPct(g(trm, m))} PKB (${fmtMoney(trm, m)})`;
    if (!same) insight += `, ${LOC[c]} ${fmtPct(g(trc, c))} PKB`;
    insight += '.';
    if (rm && rc && !same) {
      let best = null;
      rm.forEach((it, i) => {
        const a = g(it.v, m), b = g(rc[i].v, c);
        if (a == null || b == null) return;
        if (!best || Math.abs(a - b) > Math.abs(best.a - best.b)) best = { label: it.label, a, b };
      });
      if (best) insight += ` Największa różnica dotyczy pozycji „${best.label.replace(/ \(.*\)$/, '')}”: ${fmtPct(best.a)} PKB ${LOC[m]} wobec ${fmtPct(best.b)} ${LOC[c]}.`;
    }
    $('#rev-insight').textContent = insight;

    // struktura
    const groupParts = (rows, geo) => REV_GROUPS.map((_, gi) => {
      const v = rows ? rows.filter((r) => r.grp === gi).reduce((a, r) => a + z(r.v), 0) : null;
      return { v, extra: () => [{ value: fmtMoney(v, geo), label: '' }] };
    });
    const lines = [{ name: NAMES[m], cls: 'main', parts: groupParts(rm, m) }];
    if (!same) lines.push({ name: NAMES[c], cls: 'comp', parts: groupParts(rc, c) });
    segBars($('#rev-seg'), { lines, groups: REV_GROUPS });

    // szczegóły
    const rows = REV.map((it, i) => {
      const vm = rm ? rm[i].v : null, vc = rc ? rc[i].v : null;
      return {
        label: it.label,
        a: conv(vm, m, y, u, trm),
        b: same ? null : conv(vc, c, y, u, trc),
        extra: () => [{ value: fmtMoney(vm, m), label: NAMES[m] + ', kwota' }].concat(same ? [] : [{ value: fmtMoney(vc, c), label: NAMES[c] + ', kwota' }])
      };
    });
    pairedBars($('#rev-bars'), { rows, fmt: (v) => fmtUnit(v, u), aName: NAMES[m], bName: same ? '—' : NAMES[c] });
    const tot = { label: 'Dochody ogółem', a: conv(trm, m, y, u, trm), b: conv(trc, c, y, u, trc) };
    tableView($('#rev-table'), 'rev', {
      head: ['Źródło (' + unitLabel('rev') + ')', NAMES[m], same ? '' : NAMES[c]],
      rows: rows.concat([tot]).map((r) => [r.label, fmtUnit(r.a, u), same ? '' : fmtUnit(r.b, u)])
    });
  }

  // ---------- Wydatki ----------
  function renderExpenditure() {
    const y = cofogYear(), m = state.main, c = state.comp, u = state.unit;
    const same = m === c;
    const totM = cof(m, y, 'TOTAL'), totC = cof(c, y, 'TOTAL');
    // wniosek: z każdych 100 jednostek
    const sh = (code) => { const v = cof(m, y, code); return v == null || !totM ? null : (v / totM) * 100; };
    const n100 = (code) => nf(0).format(sh(code) ?? 0) + ' ' + cur(m);
    $('#exp-insight').textContent =
      `Z każdych 100 ${cur(m)} wydatków publicznych ${LOC[m]} ${n100('GF10')} idzie na ochronę socjalną (głównie emerytury), ` +
      `${n100('GF07')} na zdrowie, ${n100('GF09')} na edukację, a ${n100('GF02')} na obronność. ` +
      `Odsetki od długu pochłaniają ${n100('GF0107')}.`;

    const parts = (geo) => EXP_GROUPS.map((gr) => {
      const v = gr.codes.reduce((a, code) => a + z(cof(geo, y, code)), 0);
      return { v, extra: () => [{ value: fmtMoney(v, geo), label: '' }] };
    });
    const lines = [{ name: NAMES[m], cls: 'main', parts: parts(m) }];
    if (!same) lines.push({ name: NAMES[c], cls: 'comp', parts: parts(c) });
    segBars($('#exp-seg'), { lines, groups: EXP_GROUPS.map((g) => g.label) });

    const rowFor = (code, totA, totB, isSub) => {
      const vm = cof(m, y, code), vc = cof(c, y, code);
      return {
        key: code,
        label: isSub ? SUB[code] : FN[code],
        a: conv(vm, m, y, u, totA),
        b: same ? null : conv(vc, c, y, u, totB),
        extra: () => [{ value: fmtMoney(vm, m), label: NAMES[m] + ', kwota' }].concat(same ? [] : [{ value: fmtMoney(vc, c), label: NAMES[c] + ', kwota' }])
      };
    };
    const rows = FUNCS.map((code) => {
      const r = rowFor(code, totM, totC, false);
      r.sortV = conv(cof(m, y, code), m, y, 'gdp') ?? -1;
      r.children = subsOf(code)
        .filter((sc) => notTiny(sc, y))
        .map((sc) => rowFor(sc, totM, totC, true));
      return r;
    }).sort((a, b) => b.sortV - a.sortV);
    pairedBars($('#exp-bars'), { rows, fmt: (v) => fmtUnit(v, u), aName: NAMES[m], bName: same ? '—' : NAMES[c] });
    const flat = [];
    rows.forEach((r) => { flat.push([r.label, fmtUnit(r.a, u), same ? '' : fmtUnit(r.b, u)]); r.children.forEach((ch) => flat.push(['   ' + ch.label, fmtUnit(ch.a, u), same ? '' : fmtUnit(ch.b, u)])); });
    flat.push(['Wydatki ogółem', fmtUnit(conv(totM, m, y, u, totM), u), same ? '' : fmtUnit(conv(totC, c, y, u, totC), u)]);
    tableView($('#exp-table'), 'exp', { head: ['Funkcja (' + unitLabel('exp') + ')', NAMES[m], same ? '' : NAMES[c]], rows: flat });
  }

  /** Pomija podkategorie bliskie zeru w obu krajach (< 0,005% PKB). */
  function notTiny(code, y) {
    const a = Math.abs(conv(cof(state.main, y, code), state.main, y, 'gdp') ?? 0);
    const b = Math.abs(conv(cof(state.comp, y, code), state.comp, y, 'gdp') ?? 0);
    return Math.max(a, b) >= 0.005;
  }

  // =====================================================================
  // Dziedziny: wspólne narzędzia
  // =====================================================================
  const role = (r) => $(`[data-role="${r}"]`);
  const pctGdp = (v, g, y) => conv(v, g, y, 'gdp');
  const mldZl = (mln) => (mln == null || !isFinite(mln) ? '—' : nf(1).format(mln / 1000) + ' mld zł');
  const yearsOf = (block) => [...new Set(Object.values(block || {}).flatMap((o) => Object.keys(o)))].sort();
  /** Najnowszy rok nie późniejszy niż maxY, dla którego ok(rok) jest prawdą. */
  function latestYear(years, maxY, ok) {
    return years.filter((y) => +y <= +maxY).sort((a, b) => b - a).find(ok) ?? null;
  }
  /** „a, b i c” */
  const joinPl = (arr) => (arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' i ' + arr[arr.length - 1]);

  function natoVal(g, yr) {
    const n = X.nato, i = n.years.indexOf(+yr);
    if (i < 0) return null;
    return n.values[g]?.[i] ?? null;
  }

  /** Karty „liczb z dyskusji” (strona główna i strony dziedzin). */
  function claimCards(box, claims) {
    box.replaceChildren(...claims.filter(Boolean).map((cl) => h('article', { class: 'claim', id: cl.id },
      h('h3', null, h('span', { text: cl.q + ' ' }), h('a', { class: 'claim-anchor', href: '#' + cl.id, title: 'Link do tej liczby', 'aria-label': 'Link do tej liczby', text: '#' })),
      h('dl', { class: 'claim-nums' }, cl.nums.map(([v, t]) => h('div', null, h('dt', { text: v }), h('dd', { text: t })))),
      h('p', { text: cl.text }),
      cl.src ? h('p', { class: 'claim-src' }, 'Źródło: ', h('a', { href: cl.src[0], text: cl.src[1] })) : null,
      h('p', { class: 'claim-more' }, h('a', { href: cl.link[0], 'data-keepq': cl.link[0].startsWith('#') ? null : true, text: cl.link[1] + ' →' })))));
  }

  /** NATO a Eurostat: ta sama karta na stronie głównej i na stronie obronności. */
  function natoClaim(id, link) {
    const cy = lastCofog(), ny = X.nato.years[X.nato.years.length - 1];
    const nLast = natoVal('PL', ny), nCof = natoVal('PL', cy);
    const cofDef = pctGdp(cof('PL', cy, 'GF02'), 'PL', cy);
    if (nLast == null || cofDef == null) return null;
    return {
      id, q: `Obronność: ${fmtPct(nLast, 1)} czy ${fmtPct(cofDef, 1)} PKB?`,
      nums: [[fmtPct(nLast, 2) + ' PKB', `szacunek NATO na ${ny} r.`], [fmtPct(cofDef, 2) + ' PKB', `Eurostat (COFOG), najnowsze dane: ${cy} r.`]]
        .concat(nCof != null ? [[fmtPct(nCof, 2) + ' PKB', `NATO za ten sam ${cy} r.`]] : []),
      text: 'Najpierw porównaj ten sam rok. Potem zostaje różnica definicji: NATO wlicza m.in. emerytury wojskowe i liczy płatności za sprzęt, także zaliczki, a Eurostat księguje sprzęt w roku dostawy.',
      link
    };
  }

  // --- rodzaje wydatków (klasyfikacja ekonomiczna ESA w ramach funkcji COFOG) ---
  // TE = D1 + P2_D29_D5_D8 + D3 + D4 + D62 + D632 + D7 + D9 + OP5ANP
  const ECO_GROUPS = [
    { label: 'Wynagrodzenia', note: 'Pensje pracowników sektora publicznego razem ze składkami płaconymi przez pracodawcę (D.1).', f: (r) => r.D1 },
    { label: 'Zakupy towarów i usług', note: 'Materiały, energia, usługi zewnętrzne, bieżące remonty i utrzymanie (zużycie pośrednie, P.2, oraz drobne podatki płacone przez jednostki publiczne).', f: (r) => r.P2_D29_D5_D8 },
    { label: 'Usługi kupione dla ludzi', note: 'Świadczenia w naturze: towary i usługi, które instytucja publiczna kupuje od innych i przekazuje mieszkańcom, np. refundowane leki czy leczenie w placówkach spoza sektora publicznego (D.632).', f: (r) => r.D632 },
    { label: 'Świadczenia pieniężne', note: 'Emerytury, renty, zasiłki i inne wypłaty w pieniądzu (D.62).', f: (r) => r.D62 },
    { label: 'Inwestycje i sprzęt', note: 'Budynki, drogi, urządzenia, sprzęt wojskowy (księgowany w roku dostawy) i grunty (P.5 i zakup aktywów nieprodukowanych).', f: (r) => r.OP5ANP },
    { label: 'Dotacje i inne transfery', note: 'Dopłaty do produkcji, transfery bieżące i kapitałowe dla firm, gospodarstw domowych, organizacji i zagranicy oraz odsetki (D.3, D.7, D.9 i D.4).', f: (r) => (r.D3 == null && r.D4 == null && r.D7 == null && r.D9 == null ? null : z(r.D3) + z(r.D4) + z(r.D7) + z(r.D9)) }
  ];
  function ecoParts(g, y, code) {
    const r = E.cofogEco?.[g]?.[y]?.[code];
    if (!r || r.TE == null) return null;
    const vals = ECO_GROUPS.map((gr) => gr.f(r));
    let residual = false;
    if (vals[1] == null) {
      // Dla UE-27 Eurostat nie podaje zakupów osobno: liczymy je jako resztę.
      residual = true;
      vals[1] = Math.max(0, r.TE - vals.reduce((a, v, i) => (i === 1 ? a : a + z(v)), 0));
    }
    return { te: r.TE, vals, residual };
  }
  const ecoShare = (g, y, code, i) => { const p = ecoParts(g, y, code); return p && p.te ? (p.vals[i] / p.te) * 100 : null; };

  // =====================================================================
  // Dziedziny: konfiguracja
  // =====================================================================
  const p_ = (...kids) => h('p', null, ...kids);
  const b_ = (t) => h('strong', { text: t });

  const DOMAINS = [
    {
      slug: 'emerytury-i-swiadczenia', cardId: 'socjalna', code: 'GF10', nav: 'Emerytury i świadczenia', noun: 'ochronę socjalną',
      teaser: 'Kto wypłaca emerytury, dlaczego dotacji do ZUS nie dolicza się do ich kosztu i jak szybko przybywa osób starszych.',
      intro: 'Ochrona socjalna według Eurostatu: emerytury i renty, świadczenia chorobowe i dla osób z niepełnosprawnościami, renty rodzinne, świadczenia na dzieci i rodziny (np. 800+), zasiłki dla bezrobotnych, dodatki mieszkaniowe i pomoc społeczna. Pomoc społeczna w potocznym rozumieniu to tylko mała część tej kategorii.',
      ecoNote: (y) => {
        const s = ecoShare('PL', y, 'GF10', 3);
        return s == null ? null : `W Polsce ${fmtPct(s, 0)} tych wydatków to świadczenia wypłacane w pieniądzu. Koszty obsługi (np. pensje pracowników ZUS) to niewielka część.`;
      },
      flows: (s, fl) => `Przepływy (${nf(1).format(fl)} mld zł) to pieniądze, które jedne instytucje publiczne przekazują innym na wypłatę świadczeń, np. dotacje z budżetu państwa do funduszy ZUS i KRUS` +
        (X.plBudgetDetail ? ` (w ${X.plBudgetDetail.year} r. dotacja do FUS wyniosła ${mldZl(X.plBudgetDetail.fusSubsidy)})` : '') +
        '. Budżet liczy je jako swój wydatek, a fundusz wypłaca z nich emerytury. W sumie sektora liczą się raz.',
      notes: () => [
        p_(b_('Kto płaci w Polsce. '), 'Emerytury i renty wypłaca głównie ZUS z Funduszu Ubezpieczeń Społecznych (ze składek i dotacji z budżetu), rolnikom KRUS, a byłym żołnierzom i funkcjonariuszom budżet państwa. Świadczenia rodzinne i pomoc społeczną finansują budżet państwa i samorządy.'),
        p_(b_('Skąd różnice między krajami. '), 'Najwięcej zależy od demografii, czyli liczby emerytów, i od organizacji systemu emerytalnego. Tam, gdzie dużą część emerytur wypłacają prywatne fundusze pracownicze (np. w Holandii), te wypłaty nie są wydatkiem publicznym i ta kategoria wychodzi niższa.'),
        p_(b_('Demografia a wydatki. '), 'Emerytury z FUS są wypłacane z bieżących składek osób pracujących, a brakującą część dopłaca budżet. Gdy przybywa emerytów w relacji do osób w wieku produkcyjnym, rosną wydatki albo spada wysokość świadczeń w relacji do płac. W polskim systemie zdefiniowanej składki emerytura zależy od zebranego kapitału i dalszej długości życia, więc część ciężaru przechodzi na niższe przyszłe emerytury.')
      ],
      extra: {
        id: 'starzenie', nav: 'Starzenie się', title: 'Ile osób starszych na 100 osób w wieku produkcyjnym',
        build: (fig) => [h('p', { class: 'insight', 'data-role': 'old-insight' }),
          h('div', { class: 'grid-2' }, fig('W kolejnych latach', 'old-trend', { chart: true }), fig('Jak szybko rośnie', 'old-rank'))],
        render: () => {
          const m = state.main, c = state.comp, same = m === c;
          const od = (g, y) => E.oldDep?.[g]?.[y] ?? null;
          const yrs = yearsOf(E.oldDep);
          const yL = latestYear(yrs, state.year, (yy) => od(m, yy) != null);
          if (!yL) return;
          const y0 = String(Math.max(+yrs[0], +yL - 10));
          role('extra-badge').textContent = 'Dane za ' + yL;
          const f1 = (v) => (v == null ? '—' : nf(1).format(v));
          let t = `${cap(LOC[m])} na 100 osób w wieku 15–64 lat przypadało w ${yL} r. ${f1(od(m, yL))} osób w wieku 65 lat i więcej, a w ${y0} r. ${f1(od(m, y0))}.`;
          if (!same && od(c, yL) != null) t += ` ${cap(LOC[c])}: ${f1(od(c, yL))} (w ${y0} r. ${f1(od(c, y0))}).`;
          role('old-insight').textContent = t;
          role('old-trend-sub').textContent = 'Osoby w wieku 65+ na 100 osób w wieku 15–64 lat.';
          const ser = (g, cls, prio) => ({ name: NAMES[g], cls, prio, pts: yrs.map((yy) => [+yy, od(g, yy)]) });
          lineChart(role('old-trend'), {
            series: same ? [ser(m, 'main', 0)] : [ser(m, 'main', 0), ser(c, 'comp', 1)],
            fmt: f1, tickFmt: (v) => nf(0).format(v), ariaLabel: 'Osoby w wieku 65+ na 100 osób w wieku 15–64 lat w kolejnych latach'
          });
          role('old-rank-sub').textContent = `Zmiana ${y0}–${yL}: o ile osób w wieku 65+ na 100 osób w wieku 15–64 lat.`;
          const rows = E.geos.map((g) => ({ geo: g, v: od(g, yL) != null && od(g, y0) != null ? od(g, yL) - od(g, y0) : null }));
          const sg = (v) => (v > 0 ? '+' : '') + minus(nf(1).format(v));
          rankBars(role('old-rank'), { rows, fmt: sg, extraTip: (r) => [{ value: `${f1(od(r.geo, y0))} → ${f1(od(r.geo, yL))}`, label: `${y0} → ${yL}` }] });
          tableView(role('old-rank-table'), 'old', {
            head: ['Kraj', y0, yL, 'Zmiana'],
            rows: rows.slice().sort((a, b) => (b.v ?? -99) - (a.v ?? -99)).map((r) => [NAMES[r.geo], f1(od(r.geo, y0)), f1(od(r.geo, yL)), r.v == null ? '—' : sg(r.v)])
          });
        }
      },
      claims: () => {
        const out = [], cy = lastCofog(), bd = X.plBudgetDetail;
        const old = cof('PL', cy, 'GF1002');
        if (bd && old != null) out.push({
          id: 'dotacja-do-zus', q: `Dotacja do ZUS: ${nf(1).format(bd.fusSubsidy / 1000)} mld zł. Dodatkowy koszt emerytur?`,
          nums: [[mldZl(bd.fusSubsidy), `dotacja z budżetu państwa do Funduszu Ubezpieczeń Społecznych w ${bd.year} r. (MF)`], [mldZl(old), `wydatki sektora na świadczenia na starość w ${cy} r. (Eurostat)`]],
          text: 'Nie. Dotacja to przelew z budżetu do FUS, z którego ZUS wypłaca emerytury i renty. Uzupełnia wpływy ze składek, gdy nie wystarczają na wypłaty. W danych całego sektora te pieniądze liczą się raz, jako wypłacone świadczenia. Doliczenie dotacji do wydatków na emerytury liczyłoby je dwa razy.',
          link: ['#kto-wydaje', 'Kto wydaje te pieniądze']
        });
        const od = (g, y) => E.oldDep?.[g]?.[y] ?? null;
        const yrs = yearsOf(E.oldDep), yL = yrs[yrs.length - 1], y0 = String(+yL - 10);
        const inc = countries().map((g) => ({ g, v: od(g, yL) != null && od(g, y0) != null ? od(g, yL) - od(g, y0) : null })).filter((r) => r.v != null).sort((a, b) => b.v - a.v);
        const pos = inc.findIndex((r) => r.g === 'PL');
        if (pos >= 0 && od(EU, yL) != null) {
          const lower = od('PL', yL) < od(EU, yL);
          out.push({
            id: 'starzenie-sie', q: 'Czy Polska starzeje się szybciej niż reszta Europy?',
            nums: [[nf(1).format(od('PL', yL)), `osób w wieku 65+ na 100 osób w wieku 15–64 lat w Polsce w ${yL} r. (${y0}: ${nf(1).format(od('PL', y0))})`],
              [nf(1).format(od(EU, yL)), 'w UE-27 łącznie'],
              ['+' + nf(1).format(inc[pos].v), `wzrost w Polsce od ${y0} r.: ${pos === 0 ? 'najwyższy' : pos + 1 + '. miejsce'} wśród ${inc.length} porównywanych krajów`]],
            text: (lower ? 'Osób starszych jest u nas jeszcze mniej niż przeciętnie w UE, ale ich liczba w relacji do osób w wieku produkcyjnym rośnie ' : 'Wskaźnik rośnie ') +
              (pos === 0 ? 'najszybciej wśród porównywanych krajów.' : 'szybciej niż w większości porównywanych krajów.') +
              ' Więcej emerytów na osobę w wieku produkcyjnym oznacza większe wypłaty z FUS w relacji do wpływów ze składek. W systemie zdefiniowanej składki część tego ciężaru przechodzi na niższe przyszłe emerytury w relacji do płac.',
            link: ['#starzenie', 'Porównanie krajów']
          });
        }
        return out;
      }
    },
    {
      slug: 'zdrowie', cardId: 'zdrowie', code: 'GF07', nav: 'Zdrowie', noun: 'ochronę zdrowia',
      teaser: 'Ile za leczenie płaci państwo, a ile pacjenci z własnej kieszeni, i kto w Polsce naprawdę wydaje te pieniądze.',
      intro: 'Publiczne pieniądze na leczenie: szpitale, przychodnie i specjalistów, refundowane leki i sprzęt, zdrowie publiczne (np. szczepienia i profilaktykę). Nie obejmują pieniędzy wydawanych przez pacjentów z własnej kieszeni ani prywatnych ubezpieczeń. Te pokazujemy osobno, w części „Kto płaci za leczenie”.',
      ecoNote: (y) => {
        const pl = ecoShare('PL', y, 'GF07', 2), de = ecoShare('DE', y, 'GF07', 2);
        if (pl == null || de == null) return null;
        return `Rodzaje wydatków zależą od organizacji systemu. W Niemczech ${fmtPct(de, 0)} publicznych wydatków na zdrowie to „usługi kupione dla ludzi”: kasy chorych płacą szpitalom i lekarzom spoza sektora publicznego. W Polsce to ${fmtPct(pl, 0)}, bo dużą część leczenia zapewniają placówki należące do sektora publicznego i ich koszty widać jako wynagrodzenia i zakupy. To różnica w organizacji, a nie w tym, na co idą pieniądze.`;
      },
      flows: (s, fl) => `Przepływy (${nf(1).format(fl)} mld zł) to przede wszystkim pieniądze NFZ dla szpitali i przychodni, które same należą do sektora publicznego (prowadzą je m.in. samorządy). NFZ liczy je jako swój wydatek, szpital jako swój, a w sumie sektora liczą się raz. Dlatego samorządy mają w tej statystyce wysokie wydatki na zdrowie: to w dużej części wydatki prowadzonych przez nie szpitali, opłacane z pieniędzy NFZ.`,
      notes: () => [
        p_(b_('Kto płaci w Polsce. '), 'Większość tych pieniędzy wydaje Narodowy Fundusz Zdrowia. Jego dochody to głównie składka zdrowotna (w danych o dochodach jest wśród składek) i dotacje z budżetu państwa. Część wydatków, np. inwestycje szpitali, finansują budżet państwa i samorządy.'),
        p_(b_('Ostrożnie z podkategoriami. '), 'Kraje różnie przypisują wydatki do podkategorii. Na przykład w danych dla Polski pozycja „leki, wyroby medyczne i sprzęt” jest bardzo mała, choć NFZ wydaje na refundację leków ponad 10 mld zł rocznie. Te pieniądze są w całości ochrony zdrowia, ale przypisano je do innych podkategorii. Porównanie całych wydatków na zdrowie jest pewniejsze.'),
        p_(b_('Dwa źródła danych. '), 'Wydatki według funkcji (COFOG) obejmują wszystkie wydatki sektora publicznego na zdrowie, z inwestycjami. Rachunki zdrowia (SHA) liczą bieżące wydatki na leczenie wszystkich płatników, publicznych i prywatnych, bez inwestycji. Dlatego część publiczna w SHA nie równa się kwocie z COFOG.'),
        p_(b_('Dlaczego to inna liczba niż „ustawowe 7% PKB”. '), 'Wskaźnik z ustawy o świadczeniach opieki zdrowotnej (art. 131c) jest liczony według własnych zasad, m.in. odnosi nakłady do PKB sprzed dwóch lat. Dlatego nie pokrywa się z danymi Eurostatu i nie nadaje się do porównań z innymi krajami.')
      ],
      extra: {
        id: 'finansowanie', nav: 'Kto płaci', title: 'Kto płaci za leczenie: państwo czy pacjent',
        build: (fig) => [h('p', { class: 'insight', 'data-role': 'hf-insight' }),
          h('div', { class: 'grid-2' }, fig('Źródła finansowania bieżących wydatków na zdrowie', 'hf'), fig('Z własnej kieszeni pacjentów', 'oop'))],
        render: () => {
          const m = state.main, c = state.comp, same = m === c;
          const hv = (g, y, unit, k) => E.health?.[g]?.[y]?.[unit]?.[k] ?? null;
          const yrs = yearsOf(E.health);
          const y = latestYear(yrs, state.year, (yy) => hv(m, yy, 'PC_CHE', 'HF3') != null);
          if (!y) { role('hf').replaceChildren(h('p', { class: 'sub', text: 'Brak danych dla wybranego kraju.' })); return; }
          role('extra-badge').textContent = 'Dane za ' + y;
          const KEYS = ['HF1', 'HF2', 'HF3'];
          const groups = ['Państwo i ubezpieczenie obowiązkowe', 'Dobrowolne ubezpieczenia i inne prywatne', 'Z własnej kieszeni pacjentów'];
          const line = (g, cls) => ({
            name: NAMES[g], cls,
            parts: KEYS.map((k) => ({ v: hv(g, y, 'PC_CHE', k) ?? 0, extra: () => [{ value: fmtPct(hv(g, y, 'PC_GDP', k)) + ' PKB', label: '' }] }))
          });
          const lines = [line(m, 'main')];
          if (!same && hv(c, y, 'PC_CHE', 'HF3') != null) lines.push(line(c, 'comp'));
          segBars(role('hf'), { lines, groups });
          role('hf-sub').textContent = `${y} r. 100% = bieżące wydatki na zdrowie w kraju, publiczne i prywatne (rachunki zdrowia SHA).`;
          tableView(role('hf-table'), 'hf', {
            head: ['Płatnik', NAMES[m] + ', % wydatków', NAMES[m] + ', % PKB'].concat(lines.length > 1 ? [NAMES[c] + ', % wydatków', NAMES[c] + ', % PKB'] : []),
            rows: KEYS.concat(['TOT_HF']).map((k, i) => [i < 3 ? groups[i] : 'Razem', fmtPct(hv(m, y, 'PC_CHE', k)), fmtPct(hv(m, y, 'PC_GDP', k))]
              .concat(lines.length > 1 ? [fmtPct(hv(c, y, 'PC_CHE', k)), fmtPct(hv(c, y, 'PC_GDP', k))] : []))
          });
          role('hf-notes').replaceChildren(h('p', { class: 'sub', text: 'Ubezpieczenie obowiązkowe to w Polsce NFZ. Dobrowolne i inne prywatne to m.in. prywatne ubezpieczenia i abonamenty medyczne opłacane przez pracodawców. Z własnej kieszeni: dopłaty do leków w aptece, leki bez recepty, prywatne wizyty i zabiegi opłacane bezpośrednio.' }));
          const rows = E.geos.map((g) => ({ geo: g, v: hv(g, y, 'PC_CHE', 'HF3') }));
          role('oop-sub').textContent = `${y} r., % bieżących wydatków na zdrowie.`;
          rankBars(role('oop'), { rows, fmt: (v) => fmtPct(v, 1), extraTip: (r) => [{ value: fmtPct(hv(r.geo, y, 'PC_GDP', 'HF3')) + ' PKB', label: '' }] });
          tableView(role('oop-table'), 'oop', { head: ['Kraj', '% wydatków na zdrowie', '% PKB'], rows: rows.slice().sort((a, b) => (b.v ?? -1) - (a.v ?? -1)).map((r) => [NAMES[r.geo], fmtPct(r.v), fmtPct(hv(r.geo, y, 'PC_GDP', 'HF3'))]) });
          let t = `Bieżące wydatki na zdrowie ${LOC[m]}, publiczne i prywatne, wyniosły w ${y} r. ${fmtPct(hv(m, y, 'PC_GDP', 'TOT_HF'))} PKB. Państwo i ubezpieczenie obowiązkowe pokryły ${fmtPct(hv(m, y, 'PC_CHE', 'HF1'), 0)} tej kwoty, a pacjenci z własnej kieszeni ${fmtPct(hv(m, y, 'PC_CHE', 'HF3'), 0)}.`;
          if (lines.length > 1) t += ` ${cap(LOC[c])}: wydatki ${fmtPct(hv(c, y, 'PC_GDP', 'TOT_HF'))} PKB, z własnej kieszeni ${fmtPct(hv(c, y, 'PC_CHE', 'HF3'), 0)}.`;
          role('hf-insight').textContent = t;
        }
      },
      claims: () => {
        const out = [], cy = lastCofog();
        const hv = (g, y, unit, k) => E.health?.[g]?.[y]?.[unit]?.[k] ?? null;
        const yh = latestYear(yearsOf(E.health), '9999', (yy) => hv('PL', yy, 'PC_GDP', 'HF1') != null);
        const cofPct = pctGdp(cof('PL', cy, 'GF07'), 'PL', cy);
        if (yh && cofPct != null) out.push({
          id: 'ile-na-zdrowie', q: `Na zdrowie: ${fmtPct(cofPct, 1)} czy ${fmtPct(hv('PL', yh, 'PC_GDP', 'TOT_HF'), 1)} PKB?`,
          nums: [[fmtPct(cofPct) + ' PKB', `wydatki sektora publicznego na zdrowie w ${cy} r. (Eurostat, COFOG)`],
            [fmtPct(hv('PL', yh, 'PC_GDP', 'TOT_HF')) + ' PKB', `wszystkie bieżące wydatki na leczenie w ${yh} r., także prywatne (rachunki zdrowia SHA)`],
            [fmtPct(hv('PL', yh, 'PC_GDP', 'HF2') + hv('PL', yh, 'PC_GDP', 'HF3')) + ' PKB', 'z tego prywatne: z własnej kieszeni pacjentów i z dobrowolnych ubezpieczeń']],
          text: 'Pierwsza liczba to tylko pieniądze publiczne, druga to wszystko, co wydaje się w kraju na leczenie, także z prywatnych kieszeni. Część publiczna w rachunkach zdrowia jest zbliżona do liczby z COFOG, choć nie obejmuje inwestycji. Wskaźnik z ustawy (art. 131c) ma jeszcze inną definicję, m.in. odnosi nakłady do PKB sprzed dwóch lat.',
          link: ['#finansowanie', 'Kto płaci za leczenie']
        });
        if (yh) {
          const list = countries().map((g) => ({ g, v: hv(g, yh, 'PC_CHE', 'HF3') })).filter((r) => r.v != null).sort((a, b) => b.v - a.v);
          const pos = list.findIndex((r) => r.g === 'PL'), pl = hv('PL', yh, 'PC_CHE', 'HF3'), eu = hv(EU, yh, 'PC_CHE', 'HF3');
          if (pos >= 0 && eu != null) {
            const diff = pl - eu;
            out.push({
              id: 'z-wlasnej-kieszeni', q: 'Czy Polacy płacą za leczenie z własnej kieszeni więcej niż inni?',
              nums: [[fmtPct(pl), `bieżących wydatków na zdrowie w Polsce w ${yh} r. pokryli pacjenci bezpośrednio`], [fmtPct(eu), 'w UE-27 łącznie'], [fmtPct(list[0].v), `najwięcej wśród porównywanych krajów (${NAMES[list[0].g]})`]],
              text: (Math.abs(diff) < 2.5 ? 'Polska jest blisko średniej UE' : diff > 0 ? 'Polska jest powyżej średniej UE' : 'Polska jest poniżej średniej UE') +
                `: ${pos + 1}. miejsce wśród ${list.length} krajów. Najwięcej dopłacają pacjenci ${joinPl(list.filter((r) => r.g !== 'PL').slice(0, 3).map((r) => LOC[r.g]))}. Z własnej kieszeni to dopłaty do leków, leki bez recepty, prywatne wizyty i zabiegi. Prywatne ubezpieczenia i abonamenty to osobna pozycja.`,
              link: ['#finansowanie', 'Porównanie krajów']
            });
          }
        }
        return out;
      }
    },
    {
      slug: 'edukacja', cardId: 'edukacja', code: 'GF09', nav: 'Edukacja', noun: 'edukację',
      teaser: 'Wydatki na ucznia: mało czy dużo, zależy, z czym porównać. I skąd wzrost o ponad 30 mld zł w 2024 r.',
      intro: 'Przedszkola, szkoły podstawowe i średnie, uczelnie, a także usługi pomocnicze (dowozy, stołówki, internaty) i administracja oświaty. Liczą się tylko pieniądze publiczne: korepetycje czy czesne w prywatnych szkołach nie są tu wliczone.',
      ecoNote: (y) => {
        const s = ecoShare('PL', y, 'GF09', 0);
        return s == null ? null : `W Polsce ${fmtPct(s, 0)} wydatków na edukację to wynagrodzenia, głównie nauczycieli. Dlatego poziom tych wydatków zależy przede wszystkim od liczby nauczycieli i ich pensji.`;
      },
      flows: (s, fl) => `Przepływy (${nf(1).format(fl)} mld zł) to głównie pieniądze z budżetu państwa dla samorządów na szkoły i przedszkola (do 2024 r. subwencja oświatowa). Budżet liczy je jako swój wydatek, samorząd jako swój, a w sumie sektora liczą się raz. Szkoły i przedszkola prowadzą samorządy, uczelnie publiczne finansuje głównie budżet państwa.`,
      notes: () => [
        p_(b_('Kto płaci w Polsce. '), 'Przedszkola i szkoły prowadzą samorządy. Do 2024 r. dostawały na to subwencję oświatową z budżetu państwa i dokładały własne pieniądze. Od 2025 r. osobnej subwencji oświatowej nie ma: potrzeby oświatowe to jeden ze składników, z których państwo wylicza, ile pieniędzy powinien mieć samorząd. Pokrywa je udział w PIT i CIT, a gdy nie wystarcza, subwencja ogólna. Uczelnie publiczne finansuje głównie budżet państwa.'),
        p_(b_('Ostrożnie z poziomami kształcenia. '), 'Podział na poziomy opiera się na międzynarodowej klasyfikacji ISCED, a systemy szkolne krajów się różnią. Na przykład klasy 7–8 polskiej szkoły podstawowej odpowiadają w ISCED poziomowi średniemu. Dlatego porównania podkategorii są mniej pewne niż porównanie całej edukacji.'),
        p_(b_('Wydatki na ucznia. '), 'Eurostat dzieli publiczne wydatki na instytucje edukacyjne przez liczbę uczniów i studentów w przeliczeniu na pełny etat nauki. Dane są publikowane później niż pozostałe, dlatego zwykle dotyczą wcześniejszego roku. Relację do PKB na mieszkańca liczymy sami: wydatek na ucznia w PPS dzielimy przez PKB na mieszkańca w PPS z tego samego roku.')
      ],
      extra: {
        id: 'na-ucznia', nav: 'Na ucznia', title: 'Ile na jednego ucznia lub studenta',
        build: (fig) => [h('p', { class: 'insight', 'data-role': 'pp-insight' }),
          h('div', { class: 'grid-2' }, fig('Według poziomu kształcenia', 'pp'), fig('W relacji do PKB na mieszkańca', 'pprel'))],
        render: () => {
          const m = state.main, c = state.comp, same = m === c;
          const pv = (g, y, k) => E.perPupil?.[g]?.[y]?.PPS?.[k] ?? null;
          const yrs = yearsOf(E.perPupil);
          const y = latestYear(yrs, state.year, (yy) => pv(m, yy, 'ED02-8') != null || pv(m, yy, 'ED1_2') != null);
          if (!y) { role('pp').replaceChildren(h('p', { class: 'sub', text: 'Brak danych dla wybranego kraju.' })); return; }
          role('extra-badge').textContent = 'Dane za ' + y;
          const gpc = (g) => conv(gdpNac(g, y), g, y, 'pps');
          const rel = (g) => { const a = pv(g, y, 'ED02-8'), b = gpc(g); return a != null && b ? (a / b) * 100 : null; };
          const LV = [['ED02-8', 'Wszystkie poziomy'], ['ED02', 'Przedszkola (ISCED 02)'], ['ED1_2', 'Szkoła podstawowa (ISCED 1–2)'], ['ED3_4', 'Szkoły ponadpodstawowe i policealne (ISCED 3–4)'], ['ED5-8', 'Studia (ISCED 5–8)']];
          const fmt = (v) => fmtPerCap(v, 'pps');
          const rows = LV.map(([k, label]) => ({ label, a: pv(m, y, k), b: same ? null : pv(c, y, k) }));
          role('pp-sub').textContent = `${y} r. Wydatki publiczne na ucznia lub studenta, w PPS (euro wg siły nabywczej).`;
          pairedBars(role('pp'), { rows, fmt, aName: NAMES[m], bName: same ? '—' : NAMES[c] });
          tableView(role('pp-table'), 'pp', { head: ['Poziom (PPS na ucznia)', NAMES[m], same ? '' : NAMES[c]], rows: rows.map((r) => [r.label, fmt(r.a), same ? '' : fmt(r.b)]) });
          role('pprel-sub').textContent = `${y} r. Wydatek na ucznia (wszystkie poziomy) jako % PKB na mieszkańca, oba w PPS.`;
          const rr = E.geos.map((g) => ({ geo: g, v: rel(g) }));
          rankBars(role('pprel'), { rows: rr, fmt: (v) => fmtPct(v, 1), extraTip: (r) => [{ value: fmt(pv(r.geo, y, 'ED02-8')), label: 'na ucznia' }, { value: fmt(gpc(r.geo)), label: 'PKB na mieszkańca' }] });
          tableView(role('pprel-table'), 'pprel', { head: ['Kraj', 'Na ucznia, PPS', 'PKB na mieszkańca, PPS', 'Relacja'], rows: rr.slice().sort((a, b) => (b.v ?? -1) - (a.v ?? -1)).map((r) => [NAMES[r.geo], fmt(pv(r.geo, y, 'ED02-8')), fmt(gpc(r.geo)), fmtPct(r.v, 1)]) });
          role('pprel-notes').replaceChildren(h('p', { class: 'sub', text: 'Brak wartości oznacza, że Eurostat nie podał wydatków łącznie dla wszystkich poziomów.' }));
          // Na mieszkańca (COFOG) i na ucznia (UOE) wychodzą różne proporcje: wyjaśniamy to na tym samym roku.
          const capM = conv(cof(m, y, 'GF09'), m, y, 'pps'), capC = same ? null : conv(cof(c, y, 'GF09'), c, y, 'pps');
          const ppM = pv(m, y, 'ED02-8'), ppC = same ? null : pv(c, y, 'ED02-8');
          role('pp-notes').replaceChildren(...[
            capM != null && capC != null && ppM != null && ppC != null
              ? h('p', { class: 'sub', text: `W przeliczeniu na mieszkańca (dane COFOG) wydatki na edukację ${LOC[m]} wyniosły w ${y} r. ${nf(0).format((capM / capC) * 100)}% poziomu ${GEN[c]}, a na ucznia ${nf(0).format((ppM / ppC) * 100)}%. Proporcje się różnią, bo kraje mają różną liczbę uczniów i studentów w relacji do liczby mieszkańców, a dane o wydatkach na ucznia mają nieco inny zakres.` + (cofogYear() !== y ? ` Część „W skrócie” pokazuje ${cofogYear()} r.` : '') })
              : null].filter(Boolean));
          const a = pv(m, y, 'ED02-8'), b = same ? null : pv(c, y, 'ED02-8');
          let t = a != null ? `${cap(LOC[m])} sektor publiczny wydał w ${y} r. na jednego ucznia lub studenta średnio ${fmt(a)}` : `${cap(LOC[m])} brak danych łącznie dla wszystkich poziomów.`;
          if (a != null && b != null) t += `, czyli ${nf(0).format((a / b) * 100)}% poziomu ${GEN[c]}`;
          if (a != null) t += '.';
          const rm = rel(m), rc = same ? null : rel(c);
          if (rm != null) {
            t += ` W relacji do PKB na mieszkańca to ${fmtPct(rm, 1)}` + (rc != null ? ` wobec ${fmtPct(rc, 1)} ${LOC[c]}.` : '.');
            if (rc != null && a < b * 0.9 && Math.abs(rm - rc) <= 1.5) t += ' Różnica w kwotach wynika więc głównie z niższego poziomu dochodów w całej gospodarce: pensje nauczycieli, największa część tych wydatków, są niższe razem z innymi płacami.';
          }
          role('pp-insight').textContent = t;
        }
      },
      claims: () => {
        const out = [];
        const pv = (g, y, k) => E.perPupil?.[g]?.[y]?.PPS?.[k] ?? null;
        const y = latestYear(yearsOf(E.perPupil), '9999', (yy) => pv('PL', yy, 'ED02-8') != null && pv(EU, yy, 'ED02-8') != null);
        if (y) {
          const rel = (g) => { const a = pv(g, y, 'ED02-8'), b = conv(gdpNac(g, y), g, y, 'pps'); return a != null && b ? (a / b) * 100 : null; };
          const pl = pv('PL', y, 'ED02-8'), eu = pv(EU, y, 'ED02-8'), rp = rel('PL'), re = rel(EU);
          if (rp != null && re != null) out.push({
            id: 'wydatki-na-ucznia', q: 'Czy Polska wydaje na ucznia mało?',
            nums: [[fmtPerCap(pl, 'pps'), `na ucznia lub studenta w ${y} r., czyli ${nf(0).format((pl / eu) * 100)}% poziomu UE-27 (w euro wg siły nabywczej)`],
              [fmtPct(rp, 1), `PKB na mieszkańca: tyle wynosi ta kwota w relacji do zamożności kraju. UE-27: ${fmtPct(re, 1)}`]],
            text: 'Obie odpowiedzi mają podstawy. W kwotach o tej samej sile nabywczej Polska wydaje na ucznia wyraźnie mniej niż przeciętnie w UE. ' +
              (Math.abs(rp - re) <= 1.5 ? 'W relacji do PKB na mieszkańca różnica prawie znika: wydatki na edukację to głównie pensje, a te są niższe razem z całą gospodarką.' : 'W relacji do PKB na mieszkańca różnica jest mniejsza, bo wydatki na edukację to głównie pensje, a te są niższe razem z całą gospodarką.'),
            link: ['#na-ucznia', 'Wydatki na ucznia według poziomu']
          });
        }
        const e3 = E.cofogEco?.PL?.['2023']?.GF09, e4 = E.cofogEco?.PL?.['2024']?.GF09, tr = X.plTeacherRaise2024;
        if (e3 && e4) {
          const dTE = e4.TE - e3.TE, dD1 = e4.D1 - e3.D1;
          out.push({
            id: 'wzrost-2024', q: `Skąd wzrost wydatków na edukację o ${nf(0).format(dTE / 1000)} mld zł w 2024 r.?`,
            nums: [[`${mldZl(e3.TE)} → ${mldZl(e4.TE)}`, 'wydatki sektora na edukację w 2023 i 2024 r. (Eurostat)'],
              [`${mldZl(e3.D1)} → ${mldZl(e4.D1)}`, `w tym wynagrodzenia: +${nf(0).format((dD1 / e3.D1) * 100)}%`]],
            text: `Wynagrodzenia dały ${nf(0).format((dD1 / dTE) * 100)}% wzrostu.` +
              (tr ? ` Od stycznia 2024 r. pensje nauczycieli wzrosły o ${tr.raiseExperienced}%, a początkujących o ${tr.raiseBeginners}%. Subwencja oświatowa dla samorządów na 2024 r. była wyższa o ${nf(1).format(tr.eduSubsidyGrowth)}% niż rok wcześniej.` : ''),
            src: tr ? [tr.url, 'MEN, rozporządzenie płacowe 2024'] : null,
            link: ['#na-co', 'Wydatki według rodzaju']
          });
        }
        return out;
      }
    },
    {
      slug: 'obronnosc', cardId: 'obronnosc', code: 'GF02', nav: 'Obronność', noun: 'obronność', nato: true,
      teaser: 'Dlaczego NATO podaje więcej niż Eurostat, skąd skok w 2024 r. i jaka część finansowania jest poza budżetem państwa.',
      intro: 'Wojsko (żołnierze i pracownicy cywilni, sprzęt, infrastruktura, utrzymanie), obrona cywilna, pomoc wojskowa dla innych krajów i badania wojskowe, według klasyfikacji Eurostatu (COFOG). Dane NATO, które są wyższe, pokazujemy w części „Eurostat a NATO”.',
      ecoNote: (y) => {
        const s = ecoShare('PL', y, 'GF02', 4);
        return s == null ? null : `W Polsce ${fmtPct(s, 0)} wydatków na obronność w ${y} r. to inwestycje i sprzęt. Eurostat księguje sprzęt wojskowy w roku dostawy, więc ta część skacze, gdy przychodzą duże zamówienia.`;
      },
      flows: (s, fl) => `Prawie wszystko wydaje rząd centralny: MON, podległe mu jednostki i Fundusz Wsparcia Sił Zbrojnych w BGK. Przepływy (${nf(1).format(fl)} mld zł) to pieniądze przekazane w ramach obronności innym instytucjom publicznym.`,
      notes: () => [
        h('h4', { text: 'Dlaczego NATO podaje więcej niż Eurostat?' }),
        p_(b_('Moment zaksięgowania sprzętu. '), 'Eurostat (COFOG, zasady rachunków narodowych) księguje zakup sprzętu wojskowego, gdy sprzęt zostaje dostarczony. NATO liczy płatności w danym roku, łącznie z zaliczkami na sprzęt, który dopiero przyjedzie. Kraj, który dużo zamawia i płaci z góry, ma w danych NATO wyższe wydatki. Różnica wyrównuje się, gdy sprzęt jest dostarczany.'),
        p_(b_('Zakres. '), 'NATO wlicza emerytury wojskowe, które w COFOG są w ochronie socjalnej, i opiekę zdrowotną żołnierzy, która w COFOG jest w zdrowiu. Do NATO trafiają też wydatki na niektóre formacje spoza MON, jeśli są szkolone i wyposażone jak wojsko. W drugą stronę: NATO nie wlicza obrony cywilnej, którą COFOG zalicza do obronności.'),
        p_(b_('Porównuj ten sam rok. '), 'Eurostat publikuje podział wydatków według funkcji z ponadrocznym opóźnieniem, a NATO podaje też szacunki na bieżący i przyszły rok. Zestawienie najnowszej liczby NATO z najnowszą liczbą Eurostatu porównuje więc różne lata. Dla Polski w 2024 r. to 2,93% PKB według Eurostatu i 3,75% według NATO.'),
        p_(b_('PKB to nie jest źródło różnicy. '), 'NATO podaje udział w PKB „w cenach z 2021 r.”, ale wynik praktycznie nie różni się od udziału w cenach bieżących. Kwota NATO dla Polski za 2025 r. (166,0 mld zł) podzielona przez PKB z Eurostatu daje 4,24% PKB, a NATO podaje 4,25%. Różnica bierze się z definicji i momentu zaksięgowania, opisanych wyżej.'),
        h('blockquote', null, '„Defence expenditure data published by NATO are broadly similar in scope to COFOG Defence but are defined as payments made by national governments […]. In contrast, COFOG defence data follow national accounts (accrual) definition of the time of recording, which typically implies the recording of the impact of military equipment upon its delivery.” ',
          h('a', { href: X?.eurostatDefenceNote?.url || '#', text: 'Eurostat, Statistics Explained' })),
        h('h4', { text: 'Fundusz Wsparcia Sił Zbrojnych' }),
        p_('Część zakupów uzbrojenia finansuje Fundusz Wsparcia Sił Zbrojnych w BGK. Fundusz pożycza sam, m.in. przez obligacje, więc jego wydatki nie są wydatkami budżetu państwa ani budżetu MON. Należy jednak do sektora publicznego, więc jest w danych Eurostatu, a jego dług wlicza się do długu według definicji UE.')
      ],
      extra: {
        id: 'nato', nav: 'Eurostat a NATO', title: 'Eurostat a NATO',
        build: (fig) => [h('div', { class: 'grid-2' }, fig('Według NATO', 'nato-rank'), fig('', 'nvc', { chart: true, titleRole: 'nvc-title' }))],
        render: () => {
          const n = X.nato, m = state.main;
          const ny = Math.min(Math.max(+state.year, n.years[0]), n.years[n.years.length - 1]);
          role('extra-badge').textContent = 'Dane za ' + ny + (ny >= n.estimateFrom ? ' (szacunek)' : '');
          role('nato-rank-sub').textContent = `${ny} r.${ny >= n.estimateFrom ? ' (szacunek NATO)' : ''}, % PKB. Wydatki obronne według definicji NATO („core defence expenditure”). Brak wartości dla UE-27, bo nie wszystkie kraje UE są w NATO.`;
          const nrows = Object.keys(n.values).map((g) => ({ geo: g, v: natoVal(g, ny) }));
          rankBars(role('nato-rank'), { rows: nrows, fmt: (v) => fmtPct(v, 2) });
          tableView(role('nato-rank-table'), 'nato', {
            head: ['Kraj'].concat(n.years.map((yy) => String(yy) + (yy >= n.estimateFrom ? ' (szac.)' : ''))),
            rows: Object.keys(n.values).map((g) => [NAMES[g]].concat(n.values[g].map((v) => fmtPct(v, 2))))
          });
          role('nvc-title').textContent = `${NAMES[m]}: Eurostat a NATO`;
          role('nvc-sub').textContent = '% PKB. Jaśniejszy odcinek i pusta kropka oznaczają szacunki NATO.';
          if (n.values[m]) {
            const cofSer = { name: 'Eurostat (COFOG)', cls: 'main', prio: 1, pts: E.yearsCofog.map((yy) => [+yy, pctGdp(cof(m, yy, 'GF02'), m, yy)]) };
            const natoSer = { name: 'NATO', cls: 'alt', prio: 0, estFrom: n.estimateFrom, pts: n.years.map((yy, i) => [yy, n.values[m][i]]) };
            lineChart(role('nvc'), { series: [cofSer, natoSer], fmt: (v) => fmtPct(v, 2), tickFmt: pctTick, ariaLabel: 'Wydatki na obronność w % PKB według Eurostatu i NATO' });
          } else {
            role('nvc').replaceChildren(h('p', { class: 'sub', text: 'NATO nie publikuje tej wartości dla UE-27. Wybierz kraj.' }));
          }
        }
      },
      claims: () => {
        const out = [natoClaim('nato-a-eurostat', ['#nato', 'Porównanie w kolejnych latach'])];
        const e3 = E.cofogEco?.PL?.['2023']?.GF02, e4 = E.cofogEco?.PL?.['2024']?.GF02;
        if (e3 && e4) {
          const dTE = e4.TE - e3.TE, dI = e4.OP5ANP - e3.OP5ANP;
          out.push({
            id: 'skok-2024', q: `Skąd skok wydatków na obronność z ${nf(1).format(e3.TE / 1000)} do ${nf(1).format(e4.TE / 1000)} mld zł w 2024 r.?`,
            nums: [[`${mldZl(e3.OP5ANP)} → ${mldZl(e4.OP5ANP)}`, 'inwestycje i sprzęt, 2023 → 2024 (Eurostat)'], [`${mldZl(e3.D1)} → ${mldZl(e4.D1)}`, 'wynagrodzenia żołnierzy i pracowników']],
            text: `Inwestycje i sprzęt dały ${nf(0).format((dI / dTE) * 100)}% wzrostu. Eurostat księguje sprzęt wojskowy w roku dostawy, więc ten skok pokazuje, ile zamówionego wcześniej sprzętu dotarło w 2024 r. Płatności z góry, np. zaliczki, widać wcześniej w danych NATO.`,
            link: ['#na-co', 'Wydatki według rodzaju']
          });
        }
        const d = X.plDebt, fw = d?.gap?.find((i) => /Sił Zbrojnych/.test(i.label));
        if (fw) out.push({
          id: 'poza-budzetem', q: 'Czy wszystkie wydatki na wojsko są w budżecie państwa?',
          nums: [[mldZl(fw.v), `dług Funduszu Wsparcia Sił Zbrojnych na koniec ${d.year} r. (MF)`]],
          text: 'Nie. Część zakupów finansuje Fundusz Wsparcia Sił Zbrojnych w BGK, który pożycza sam. Jego wydatków nie ma w budżecie państwa, ale są w danych Eurostatu o całym sektorze. Jego dług liczy się do długu według definicji UE, a nie do państwowego długu publicznego, od którego liczy się limit konstytucyjny.',
          link: [ROOT + '#deficyt-i-dlug', 'Dwa deficyty i dwa długi']
        });
        return out;
      }
    },
    {
      slug: 'srodowisko', cardId: 'srodowisko', code: 'GF05', nav: 'Środowisko', noun: 'ochronę środowiska',
      teaser: 'Dlaczego wpływy z podatków ekologicznych nie muszą się równać wydatkom na ochronę środowiska i gdzie są wydatki na energię.',
      intro: 'Gospodarka odpadami i ściekami, ograniczanie zanieczyszczeń powietrza, wody i gleby, ochrona przyrody i krajobrazu oraz badania w tych dziedzinach. Wydatki na energetykę czy transport publiczny są w innej kategorii (sprawy gospodarcze), nawet jeśli mają cele ekologiczne.',
      ecoNote: () => 'Duża część tych wydatków to inwestycje (np. oczyszczalnie, kanalizacja) oraz dotacje i transfery kapitałowe, czyli pieniądze przekazywane innym na ich inwestycje.',
      flows: (s, fl) => `Większość wydatków ponoszą samorządy: gminy odpowiadają m.in. za odbiór odpadów i kanalizację. Przepływy (${nf(1).format(fl)} mld zł) to pieniądze przekazane w ramach tej funkcji innym instytucjom publicznym, np. dotacje rządu centralnego dla samorządów. W sumie sektora liczą się raz.`,
      notes: () => [
        p_(b_('Podatki ekologiczne. '), 'Eurostat uznaje podatek za ekologiczny ze względu na podstawę opodatkowania: paliwa i energię, pojazdy i transport, zanieczyszczenia i zasoby naturalne. Nie ma znaczenia, na co idą wpływy. Większość tych pieniędzy to podatki od energii, m.in. akcyza na paliwa.'),
        p_(b_('Wydatki proekologiczne w innych kategoriach. '), 'COFOG przypisuje wydatek do jednego, głównego celu. Dopłaty do odnawialnych źródeł energii, sieci energetyczne czy transport publiczny są w sprawach gospodarczych (paliwa i energia, transport). Nie wszystko tam służy środowisku: w tych podkategoriach mogą być też np. dopłaty do cen energii czy budowa dróg.'),
        p_(b_('Kto płaci w Polsce. '), 'Najwięcej wydają gminy (odpady, ścieki). Rząd centralny finansuje m.in. programy ograniczania zanieczyszczeń i ochronę przyrody, także przez fundusze ochrony środowiska.')
      ],
      extra: {
        id: 'podatki-a-wydatki', nav: 'Podatki a wydatki', title: 'Podatki ekologiczne a wydatki na środowisko',
        build: (fig) => [h('p', { class: 'insight', 'data-role': 'env-insight' }),
          h('div', { class: 'grid-2' }, fig('Wpływy i wydatki', 'env', { hint: 'Kliknij podatki, żeby zobaczyć ich rodzaje.' }), fig('Podatki ekologiczne na tle Europy', 'envrank'))],
        render: () => {
          const m = state.main, c = state.comp, same = m === c;
          const tv = (g, y, unit, k) => E.envTax?.[g]?.[y]?.[unit]?.[k] ?? null;
          const y = latestYear(yearsOf(E.envTax), cofogYear(), (yy) => tv(m, yy, 'PC_GDP', 'ENV') != null);
          if (!y) { role('env').replaceChildren(h('p', { class: 'sub', text: 'Brak danych dla wybranego kraju.' })); return; }
          role('extra-badge').textContent = 'Dane za ' + y;
          const cp = (g, code) => pctGdp(cof(g, y, code), g, y);
          const row = (label, fa, key, children) => ({ key, label, a: fa(m), b: same ? null : fa(c), children });
          const rows = [
            row('Podatki ekologiczne (wpływy)', (g) => tv(g, y, 'PC_GDP', 'ENV'), 'env-tax', [
              row('od energii (m.in. akcyza na paliwa)', (g) => tv(g, y, 'PC_GDP', 'NRG')),
              row('od transportu (np. od pojazdów)', (g) => tv(g, y, 'PC_GDP', 'TRA')),
              row('od zanieczyszczeń i zasobów', (g) => tv(g, y, 'PC_GDP', 'POL_RES'))]),
            row('Ochrona środowiska (wydatki)', (g) => cp(g, 'GF05')),
            row('Paliwa i energia (wydatki, sprawy gospodarcze)', (g) => cp(g, 'GF0403')),
            row('Transport (wydatki, sprawy gospodarcze)', (g) => cp(g, 'GF0405'))
          ];
          role('env-sub').textContent = `${y} r., % PKB.`;
          const fmt = (v) => fmtPct(v);
          pairedBars(role('env'), { rows, fmt, aName: NAMES[m], bName: same ? '—' : NAMES[c] });
          const flat = [];
          rows.forEach((r) => { flat.push([r.label, fmt(r.a), same ? '' : fmt(r.b)]); (r.children || []).forEach((ch) => flat.push(['   ' + ch.label, fmt(ch.a), same ? '' : fmt(ch.b)])); });
          tableView(role('env-table'), 'env', { head: ['% PKB', NAMES[m], same ? '' : NAMES[c]], rows: flat });
          const rr = E.geos.map((g) => ({ geo: g, v: tv(g, y, 'PC_GDP', 'ENV') }));
          role('envrank-sub').textContent = `${y} r., wpływy z podatków ekologicznych w % PKB.`;
          rankBars(role('envrank'), { rows: rr, fmt, extraTip: (r) => [{ value: fmtPct(tv(r.geo, y, 'PC_TSCO', 'ENV')), label: 'wszystkich podatków i składek' }, { value: fmtPct(cp(r.geo, 'GF05')) + ' PKB', label: 'wydatki na środowisko' }] });
          tableView(role('envrank-table'), 'envrank', { head: ['Kraj', 'Podatki ekologiczne, % PKB', '% podatków i składek', 'Wydatki na środowisko, % PKB'], rows: rr.slice().sort((a, b) => (b.v ?? -1) - (a.v ?? -1)).map((r) => [NAMES[r.geo], fmt(r.v), fmtPct(tv(r.geo, y, 'PC_TSCO', 'ENV')), fmt(cp(r.geo, 'GF05'))]) });
          let t = `${cap(LOC[m])} podatki zaliczane przez Eurostat do ekologicznych dały w ${y} r. ${fmtPct(tv(m, y, 'PC_GDP', 'ENV'))} PKB (${fmtPct(tv(m, y, 'PC_TSCO', 'ENV'))} wszystkich podatków i składek), z czego ${fmtPct(tv(m, y, 'PC_GDP', 'NRG'))} PKB to podatki od energii. Wydatki na ochronę środowiska wyniosły ${fmtPct(cp(m, 'GF05'))} PKB.`;
          if (!same && tv(c, y, 'PC_GDP', 'ENV') != null) t += ` ${cap(LOC[c])}: podatki ${fmtPct(tv(c, y, 'PC_GDP', 'ENV'))} PKB, wydatki ${fmtPct(cp(c, 'GF05'))} PKB.`;
          role('env-insight').textContent = t;
        }
      },
      claims: () => {
        const out = [];
        const tv = (g, y, unit, k) => E.envTax?.[g]?.[y]?.[unit]?.[k] ?? null;
        const y = latestYear(yearsOf(E.envTax), lastCofog(), (yy) => tv('PL', yy, 'PC_GDP', 'ENV') != null && cof('PL', yy, 'GF05') != null);
        if (!y) return out;
        const cp = (code) => pctGdp(cof('PL', y, code), 'PL', y);
        out.push({
          id: 'podatki-ekologiczne', q: `Podatki ekologiczne ${fmtPct(tv('PL', y, 'PC_GDP', 'ENV'), 1)} PKB, wydatki na środowisko ${fmtPct(cp('GF05'), 1)}. Gdzie reszta?`,
          nums: [[fmtPct(tv('PL', y, 'PC_GDP', 'ENV')) + ' PKB', `wpływy z podatków zaliczanych do ekologicznych w ${y} r. (Eurostat)`],
            [fmtPct(tv('PL', y, 'PC_GDP', 'NRG')) + ' PKB', 'w tym podatki od energii, m.in. akcyza na paliwa'],
            [fmtPct(cp('GF05')) + ' PKB', 'wydatki sektora na ochronę środowiska']],
          text: 'Eurostat uznaje podatek za ekologiczny ze względu na to, od czego jest pobierany (paliwa, energia, pojazdy, zanieczyszczenia), a nie na co idą pieniądze. Wpływy zasilają budżet albo fundusze celowe, np. opłata paliwowa idzie na drogi i kolej. Te dwie liczby nie muszą się więc równać, a ich porównanie nie pokazuje, czy pieniądze „zniknęły”.',
          link: ['#podatki-a-wydatki', 'Wpływy i wydatki na tle Europy']
        });
        out.push({
          id: 'wydatki-na-klimat', q: 'Czy to wszystkie publiczne wydatki związane z klimatem i energią?',
          nums: [[fmtPct(cp('GF05')) + ' PKB', `ochrona środowiska w ${y} r.`], [fmtPct(cp('GF0403')) + ' PKB', 'paliwa i energia (sprawy gospodarcze)'], [fmtPct(cp('GF0405')) + ' PKB', 'transport, w tym drogi, kolej i komunikacja publiczna']],
          text: 'Nie. COFOG przypisuje wydatek do jednego, głównego celu, więc wsparcie energetyki czy transport publiczny są w sprawach gospodarczych. Nie wszystko tam służy środowisku: w „paliwach i energii” mogą być też dopłaty do cen energii, a w transporcie budowa dróg.',
          link: ['#podatki-a-wydatki', 'Porównanie z innymi krajami']
        });
        return out;
      }
    }
  ];
  const domainBySlug = (slug) => DOMAINS.find((d) => d.slug === slug);

  // =====================================================================
  // Strona główna: karty dziedzin
  // =====================================================================
  function renderDomainCards() {
    const box = $('#domain-cards');
    if (!box) return;
    const y = cofogYear(), m = state.main, c = state.comp, same = m === c;
    box.replaceChildren(...DOMAINS.map((D) => {
      const a = pctGdp(cof(m, y, D.code), m, y), b = pctGdp(cof(c, y, D.code), c, y);
      return h('a', { class: 'dcard', id: D.cardId, href: ROOT + D.slug + '/', 'data-keepq': true },
        h('h3', { text: D.nav }),
        h('div', { class: 'dcard-val' },
          h('span', { class: 'key main' }), h('strong', { text: fmtPct(a) }), h('span', { text: 'PKB' }),
          same ? null : h('span', { class: 'dcard-comp' }, h('span', { class: 'key comp' }), `${NAMES[c]}: ${fmtPct(b)}`)),
        h('p', { text: D.teaser }),
        h('span', { class: 'dcard-more', text: 'Otwórz stronę →' }));
    }));
  }

  // =====================================================================
  // Strona dziedziny
  // =====================================================================
  function buildDomainPage(D) {
    const sec = (id, title, badge, ...kids) => h('section', { id, class: 'section' },
      h('div', { class: 'wrap' }, h('header', { class: 'sec-head' }, h('h2', { text: title }), badge), ...kids));
    const badgeC = () => h('span', { class: 'badge', 'data-year': 'cofog' });
    const fig = (title, r, o = {}) => h('figure', { class: 'card' },
      h('figcaption', null, h('h3', { text: title, 'data-role': o.titleRole || null }), h('p', { class: 'sub', 'data-role': r + '-sub' }),
        o.hint ? h('p', { class: 'hint', text: o.hint }) : null),
      h('div', { class: o.chart ? 'chart' : null, 'data-role': r }), h('div', { 'data-role': r + '-table' }), h('div', { class: 'notes', 'data-role': r + '-notes' }));
    $('#app').append(
      sec('w-skrocie', 'W skrócie', badgeC(),
        h('p', { class: 'notice', 'data-cofog-notice': true, hidden: true }),
        h('div', { class: 'area-intro' }, h('p', { text: D.intro })),
        h('p', { class: 'insight', 'data-role': 'insight' }),
        h('div', { class: 'tiles', 'data-role': 'tiles' })),
      sec('liczby', 'Liczby z dyskusji', h('span', { class: 'badge', text: 'Polska' }),
        h('p', { class: 'insight', text: 'Sprzeczne liczby w sporach zwykle wynikają z różnych definicji albo różnych lat. Każda karta ma własny link (znak #).' }),
        h('div', { class: 'claims', 'data-role': 'claims' })),
      sec(D.extra.id, D.extra.title, h('span', { class: 'badge', 'data-role': 'extra-badge' }), ...D.extra.build(fig)),
      sec('na-tle-europy', 'Na tle Europy', badgeC(),
        h('div', { class: 'grid-2' }, fig('Wszystkie porównywane kraje', 'rank'), fig('W kolejnych latach', 'trend', { chart: true }))),
      sec('na-co', 'Na co idą te pieniądze', badgeC(),
        h('div', { class: 'grid-2' }, fig('Według celu', 'subs'), fig('Według rodzaju wydatku', 'eco'))),
      sec('kto-wydaje', 'Kto wydaje te pieniądze w Polsce', h('span', { class: 'badge', text: 'Polska' }),
        fig('Od instytucji do całego sektora', 'who')),
      sec('jak-czytac', 'Jak czytać te dane', null, h('div', { class: 'notes', 'data-role': 'notes' })),
      h('section', { id: 'zrodla', class: 'section' }, h('div', { class: 'wrap prose' },
        h('header', { class: 'sec-head' }, h('h2', { text: 'Źródła i metodologia' })), h('div', { id: 'sources' }))));
  }

  function renderDomain(D) {
    const y = cofogYear(), m = state.main, c = state.comp, u = state.unit;
    const same = m === c;
    const vm = cof(m, y, D.code), vc = cof(c, y, D.code);
    const tm = cof(m, y, 'TOTAL'), tc = cof(c, y, 'TOTAL');
    const pctM = pctGdp(vm, m, y), pctC = pctGdp(vc, c, y);
    const ppsM = conv(vm, m, y, 'pps'), ppsC = conv(vc, c, y, 'pps');

    // --- w skrócie ---
    const rankList = countries().map((g) => ({ g, v: pctGdp(cof(g, y, D.code), g, y) })).filter((r) => r.v != null).sort((p, q2) => q2.v - p.v);
    const pos = rankList.findIndex((r) => r.g === m);
    let txt = `${cap(LOC[m])} publiczne wydatki na ${D.noun} wyniosły w ${y} r. ${fmtMoney(vm, m)}, czyli ${fmtPct(pctM)} PKB`;
    txt += same ? '.' : `. ${cap(LOC[c])}: ${fmtPct(pctC)} PKB.`;
    if (!same && ppsM != null && ppsC != null) {
      txt += ` Na mieszkańca, po uwzględnieniu różnic w cenach, to ${fmtPerCap(ppsM, 'pps')} wobec ${fmtPerCap(ppsC, 'pps')}, czyli ${nf(0).format((ppsM / ppsC) * 100)}% poziomu ${GEN[c]}.`;
    }
    if (pos >= 0 && m !== EU) txt += ` Pod względem udziału w PKB to ${pos + 1}. miejsce wśród ${rankList.length} porównywanych krajów.`;
    if (D.code === 'GF10') {
      const old = cof(m, y, 'GF1002'), excl = cof(m, y, 'GF1007'), fam = cof(m, y, 'GF1004');
      if (old != null && vm) txt += ` Największa część to emerytury i inne świadczenia na starość: ${fmtPct(pctGdp(old, m, y))} PKB, czyli ${nf(0).format((old / vm) * 100)}% całej kategorii. Rodzina i dzieci to ${fmtPct(pctGdp(fam, m, y))} PKB, a pomoc społeczna w wąskim sensie (wykluczenie społeczne) ${fmtPct(pctGdp(excl, m, y))} PKB.`;
    }
    if (D.nato) {
      // Najpierw ten sam rok co Eurostat, dopiero potem najnowsza wartość NATO.
      const nSame = natoVal(m, y);
      if (nSame != null) txt += ` Według definicji NATO w tym samym ${y} r.: ${fmtPct(nSame, 2)} PKB.`;
      const ny = Math.min(Math.max(+state.year, X.nato.years[0]), X.nato.years[X.nato.years.length - 1]);
      const nv = natoVal(m, ny);
      if (nv != null && ny !== +y) {
        txt += ny >= X.nato.estimateFrom
          ? ` Szacunek NATO na ${ny} r.: ${fmtPct(nv, 2)} PKB (Eurostat nie podał jeszcze danych za ten rok).`
          : ` Według NATO w ${ny} r.: ${fmtPct(nv, 2)} PKB.`;
      }
    }
    role('insight').textContent = txt;
    role('tiles').replaceChildren(
      // Bez porównania: kwoty różnych krajów (i sumy UE-27 w euro) nie są porównywalne.
      tile('Wydatki publiczne', fmtMoney(vm, m), m === EU ? 'suma wszystkich krajów UE' : null, null),
      tile('Udział w PKB', fmtPct(pctM), null, same ? null : fmtPct(pctC)),
      tile('Na mieszkańca, wg siły nabywczej', fmtPerCap(ppsM, 'pps'), m === EU ? null : fmtNatPerCap(vm, m, y) + ' rocznie', same ? null : fmtPerCap(ppsC, 'pps')),
      tile('Udział we wszystkich wydatkach', fmtPct(tm ? (vm / tm) * 100 : null), null, same ? null : fmtPct(tc ? (vc / tc) * 100 : null)));

    // --- liczby z dyskusji ---
    claimCards(role('claims'), D.claims());

    // --- część właściwa dziedzinie ---
    D.extra.render();

    // --- na tle Europy ---
    role('rank-sub').textContent = `${y} r. Jednostka: ${unitLabel('exp')}.`;
    const rrows = E.geos.map((g) => ({ geo: g, v: conv(cof(g, y, D.code), g, y, u, cof(g, y, 'TOTAL')) }));
    rankBars(role('rank'), { rows: rrows, fmt: (v) => fmtUnit(v, u), extraTip: (r) => [{ value: fmtMoney(cof(r.geo, y, D.code), r.geo), label: 'kwota' }] });
    tableView(role('rank-table'), D.slug + '-rank', {
      head: ['Kraj', unitLabel('exp')],
      rows: rrows.slice().sort((p, q2) => (q2.v ?? -1) - (p.v ?? -1)).map((r) => [NAMES[r.geo], fmtUnit(r.v, u)])
    });
    role('trend-sub').textContent = `Jednostka: ${unitLabel('exp')}.` + (u === 'eur' || u === 'pps' ? ' Wartości nominalne (bez korekty o inflację).' : '');
    const ser = (g, cls, prio) => ({ name: NAMES[g], cls, prio, pts: E.yearsCofog.map((yy) => [+yy, conv(cof(g, yy, D.code), g, yy, u, cof(g, yy, 'TOTAL'))]) });
    lineChart(role('trend'), {
      series: same ? [ser(m, 'main', 0)] : [ser(m, 'main', 0), ser(c, 'comp', 1)],
      fmt: (v) => fmtUnit(v, u), tickFmt: unitTick(), ariaLabel: `${D.nav}: ${unitLabel('exp')} w kolejnych latach`
    });

    // --- na co: podkategorie ---
    role('subs-sub').textContent = `${y} r. Jednostka: ${unitLabel('sub')}.`;
    const subRows = subsOf(D.code).filter((sc) => notTiny(sc, y)).map((sc) => {
      const a1 = cof(m, y, sc), b1 = cof(c, y, sc);
      return {
        label: SUB[sc], a: conv(a1, m, y, u, vm), b: same ? null : conv(b1, c, y, u, vc),
        extra: () => [{ value: fmtMoney(a1, m), label: NAMES[m] + ', kwota' }].concat(same ? [] : [{ value: fmtMoney(b1, c), label: NAMES[c] + ', kwota' }])
      };
    });
    pairedBars(role('subs'), { rows: subRows, fmt: (v) => fmtUnit(v, u), aName: NAMES[m], bName: same ? '—' : NAMES[c] });
    tableView(role('subs-table'), D.slug + '-subs', {
      head: ['Podkategoria (' + unitLabel('sub') + ')', NAMES[m], same ? '' : NAMES[c]],
      rows: subRows.map((r) => [r.label, fmtUnit(r.a, u), same ? '' : fmtUnit(r.b, u)])
    });

    // --- na co: rodzaje wydatków ---
    renderEco(D, y);
    // --- kto wydaje ---
    renderWho(D);
    role('notes').replaceChildren(...D.notes());
  }

  function renderEco(D, y) {
    const m = state.main, c = state.comp, same = m === c;
    const pm = ecoParts(m, y, D.code), pc = same ? null : ecoParts(c, y, D.code);
    role('eco-sub').textContent = `${y} r. 100% = wydatki sektora na tę dziedzinę.`;
    const line = (p, g, cls) => ({ name: NAMES[g], cls, parts: p.vals.map((v) => ({ v, extra: () => [{ value: fmtMoney(v, g), label: '' }] })) });
    const lines = [pm ? line(pm, m, 'main') : null, pc ? line(pc, c, 'comp') : null].filter(Boolean);
    if (!lines.length) {
      role('eco').replaceChildren(h('p', { class: 'sub', text: 'Brak danych dla wybranych krajów.' }));
      role('eco-table').replaceChildren(); role('eco-notes').replaceChildren();
      return;
    }
    segBars(role('eco'), { lines, groups: ECO_GROUPS.map((g) => g.label) });
    const sh = (p, i) => (p ? fmtPct((p.vals[i] / p.te) * 100, 0) : '—');
    tableView(role('eco-table'), D.slug + '-eco', {
      head: ['Rodzaj (% wydatków na tę dziedzinę)', NAMES[m], same ? '' : NAMES[c]],
      rows: ECO_GROUPS.map((g, i) => [g.label, sh(pm, i), same ? '' : sh(pc, i)])
    });
    const note = D.ecoNote ? D.ecoNote(y) : null;
    role('eco-notes').replaceChildren(...[
      note ? h('p', { text: note }) : null,
      (pm?.residual || pc?.residual) ? h('p', { class: 'sub', text: 'Dla UE-27 Eurostat nie podaje zakupów towarów i usług osobno. Liczymy je jako różnicę między wydatkami ogółem a pozostałymi rodzajami.' }) : null,
      h('details', { class: 'explain' }, h('summary', { text: 'Co oznaczają rodzaje wydatków' }),
        h('dl', null, ECO_GROUPS.map((g) => [h('dt', { text: g.label }), h('dd', { text: g.note })])))
    ].filter(Boolean));
  }

  function renderWho(D) {
    const years = Object.keys(E.plCofogSub || {}).sort();
    const y = latestYear(years, cofogYear(), (yy) => E.plCofogSub[yy]?.[D.code]?.S13 != null);
    if (!y) { role('who').replaceChildren(h('p', { class: 'sub', text: 'Brak danych.' })); return; }
    const s = E.plCofogSub[y][D.code];
    const fmtB = (v) => nf(1).format(v) + ' mld zł';
    const fl = (z(s.S1311) + z(s.S1313) + z(s.S1314) - s.S13) / 1000;
    const steps = [
      { kind: 'add', label: 'Rząd centralny (budżet państwa, fundusze celowe, agencje i inne jednostki)', v: z(s.S1311) / 1000 },
      { kind: 'add', label: 'Samorządy', v: z(s.S1313) / 1000 },
      { kind: 'add', label: 'Fundusze ZUS i KRUS oraz NFZ', v: z(s.S1314) / 1000 },
      { kind: fl >= 0 ? 'sub' : 'add', label: 'Przepływy między nimi (liczone tylko raz)', v: Math.abs(fl), note: 'Suma trzech części minus cały sektor.' },
      { kind: 'total', label: 'Cały sektor publiczny', v: s.S13 / 1000 }
    ].filter((st) => st.kind === 'total' || st.v >= 0.05);
    role('who-sub').textContent = `Polska, ${y} r., mld zł. Każda część sektora jest liczona osobno, razem z pieniędzmi, które przekazuje pozostałym.`;
    const rows = waterfall(role('who'), { steps, fmt: fmtB });
    tableView(role('who-table'), D.slug + '-who', {
      head: [`${y}, mld zł`, 'Kwota', 'Narastająco'],
      rows: rows.map((r) => [r.label, (r.kind === 'sub' ? '−' : r.kind === 'add' ? '+' : '') + nf(1).format(r.v), nf(1).format(r.kind === 'sub' ? r.l : r.l + r.v)])
    });
    role('who-notes').replaceChildren(...[
      h('p', { text: D.flows(s, fl) }),
      state.main !== 'PL' ? h('p', { class: 'sub', text: 'Ten wykres zawsze dotyczy Polski, niezależnie od wybranego kraju.' }) : null
    ].filter(Boolean));
  }

  // ---------- Duża tabela ----------
  const TABLE_COLS = [
    ['TOTAL', 'Wydatki ogółem'], ['GF10', 'Ochrona socjalna'], ['GF07', 'Zdrowie'], ['GF09', 'Edukacja'],
    ['GF02', 'Obronność'], ['GF04', 'Sprawy gospodarcze'], ['GF01', 'Administracja i odsetki'], ['GF0107', 'w tym odsetki'],
    ['GF03', 'Bezpieczeństwo'], ['GF06', 'Mieszkalnictwo'], ['GF05', 'Środowisko'], ['GF08', 'Kultura i sport']
  ];
  function renderBigTable() {
    const y = cofogYear(), u = state.unit;
    $('[data-unit-label="table"]').textContent = `Jednostka: ${unitLabel('exp')}. Kliknij nagłówek, żeby posortować.`;
    const val = (g, code) => conv(cof(g, y, code), g, y, u, cof(g, y, 'TOTAL'));
    const rows = E.geos.map((g) => ({ g, vals: TABLE_COLS.map(([code]) => val(g, code)) }));
    const ci = TABLE_COLS.findIndex(([code]) => code === tableSort.key);
    rows.sort((a, b) => {
      if (tableSort.key === 'name') return NAMES[a.g].localeCompare(NAMES[b.g], 'pl') * tableSort.dir;
      return ((a.vals[ci] ?? -Infinity) - (b.vals[ci] ?? -Infinity)) * tableSort.dir;
    });
    const sortBtn = (key, label) => {
      const active = tableSort.key === key;
      return h('button', {
        type: 'button', 'aria-label': `Sortuj według: ${label}`,
        onclick: () => { tableSort.dir = active ? -tableSort.dir : key === 'name' ? 1 : -1; tableSort.key = key; renderBigTable(); }
      }, label + (active ? (tableSort.dir < 0 ? ' ↓' : ' ↑') : ''));
    };
    const t = h('table', null,
      h('thead', null, h('tr', null,
        h('th', { scope: 'col', 'aria-sort': tableSort.key === 'name' ? (tableSort.dir > 0 ? 'ascending' : 'descending') : null }, sortBtn('name', 'Kraj')),
        TABLE_COLS.map(([code, label]) => h('th', { scope: 'col', 'aria-sort': tableSort.key === code ? (tableSort.dir > 0 ? 'ascending' : 'descending') : null }, sortBtn(code, label))))),
      h('tbody', null, rows.map((r) => h('tr', { class: r.g === state.main ? 'is-main' : r.g === state.comp ? 'is-comp' : null },
        h('th', { scope: 'row', text: NAMES[r.g] }),
        r.vals.map((v) => h('td', { text: fmtUnit(v, u) }))))));
    $('#big-table').replaceChildren(t);
  }

  // ---------- Źródła ----------
  function renderSources() {
    const up = E.updated;
    const d = (iso) => (iso ? new Date(iso).toLocaleDateString('pl-PL', { year: 'numeric', month: 'long', day: 'numeric' }) : '—');
    const ds = (code, desc) => h('li', null, h('a', { href: `https://ec.europa.eu/eurostat/databrowser/view/${code}/default/table?lang=en`, text: code }), ` – ${desc} (aktualizacja Eurostatu: ${d(up[code])})`);
    const li = (href, label, rest) => h('li', null, h('a', { href, text: label }), rest);
    const b = X.plStateBudget.items;
    const nato = li(X.nato.url, 'NATO, ' + X.nato.title, ` – ${X.nato.table}. Stan danych na ${d(X.nato.cutoff)}. ${X.nato.note}`);
    const debt = X.plDebt ? li(X.plDebt.url, X.plDebt.source, ` – dług Polski wg definicji krajowej i UE, koniec ${X.plDebt.year} r. (dane wstępne).`) : null;
    const bdet = X.plBudgetDetail ? li(X.plBudgetDetail.url, X.plBudgetDetail.source, ` – koszty obsługi długu Skarbu Państwa, dotacje do FUS i KRUS, subwencje ogólne dla samorządów (${X.plBudgetDetail.year} r.).`) : null;
    const M = {
      s13: 'Wszystkie porównania dotyczą sektora instytucji rządowych i samorządowych (S.13) według ESA 2010. Dane są skonsolidowane, czyli przepływy między instytucjami publicznymi nie są liczone podwójnie.',
      gdp: '% PKB liczymy z kwot Eurostatu i najnowszego PKB (nama_10_gdp). Dlatego wartości mogą się różnić o 0,1–0,2 pkt proc. od tabel Eurostatu, liczonych z wcześniejszą wersją PKB.',
      eur: 'Na mieszkańca w euro: kwota w walucie krajowej przeliczona po średnim kursie roku (z relacji PKB w walucie krajowej do PKB w euro) i podzielona przez liczbę ludności.',
      pps: 'PPS (standard siły nabywczej) to umowna waluta, która usuwa różnice w poziomie cen między krajami. 1000 PPS kupuje w każdym kraju tyle samo. Przeliczamy parytetem dla całego PKB.',
      eu: 'UE-27 to wszystkie kraje Unii liczone łącznie, a nie średnia 27 krajów. Jej % PKB to suma wydatków podzielona przez sumę PKB, więc najwięcej ważą największe gospodarki (Niemcy, Francja, Włochy). Kwoty dla UE-27 są sumą, w euro.',
      cofog: 'Podział wydatków według funkcji (COFOG) Eurostat publikuje z dłuższym opóźnieniem niż sumy. Najnowszy dostępny rok to ' + lastCofog() + '. Suma funkcji może się nieznacznie różnić od wydatków ogółem w gov_10a_main, bo kraje przekazują oba zestawy danych w różnych terminach.',
      subs: 'Kraje różnie przypisują niektóre wydatki do podkategorii COFOG. Porównania głównych funkcji (zdrowie, edukacja itd.) są pewniejsze niż porównania podkategorii.',
      sectors: 'Podsektory sektora publicznego w Polsce: rząd centralny (S.1311), samorządy (S.1313) i fundusze zabezpieczenia społecznego (S.1314: fundusze ZUS i KRUS oraz NFZ). Dane podsektorów są skonsolidowane wewnątrz podsektora, ale nie między podsektorami, dlatego suma podsektorów minus cały sektor to przepływy między nimi.'
    };
    let data, method;
    if (PAGE === 'main') {
      data = [
        ds('gov_10a_exp', 'wydatki sektora według funkcji (COFOG)'),
        ds('gov_10a_main', 'dochody i wydatki ogółem, deficyt, struktura dochodów, odsetki'),
        ds('gov_10dd_edpt1', 'dług publiczny'),
        ds('nama_10_gdp', 'PKB w cenach bieżących'),
        ds('nama_10_pe', 'liczba ludności'),
        ds('prc_ppp_ind', 'parytety siły nabywczej (PPS)'),
        nato,
        b.map((i) => li(i.url, i.source, ` – budżet państwa ${i.year} (${i.kind}).`)),
        debt,
        X.plJstReform2025 ? li(X.plJstReform2025.url, X.plJstReform2025.source, ' – skutki reformy dochodów samorządów dla budżetu państwa; środki z budżetu na spłatę obligacji PFR i Funduszu Przeciwdziałania COVID-19.') : null,
        bdet,
        X.cbosCuts ? li(X.cbosCuts.url, X.cbosCuts.title, ` – badanie ${X.cbosCuts.fieldwork}.`) : null];
      method = [M.s13, M.gdp, M.eur, M.pps, M.eu, M.cofog, M.subs,
        'Budżet państwa (MF) liczony jest kasowo, według krajowej metodologii, a dane sektora (Eurostat) memoriałowo, według ESA 2010. Pomost od budżetu do sektora pokazuje skalę, ale nie jest pełnym uzgodnieniem jednych danych z drugimi: pozycję „pozostałe jednostki rządowe i inne zasady liczenia” liczymy jako różnicę.',
        M.sectors.replace('Polsce:', 'Polsce (Eurostat, gov_10a_main):'),
        'Kategorie z sondażu CBOS nie mają ścisłych odpowiedników w klasyfikacji COFOG. Przypisanie jest przybliżone i opisane pod tabelą w sekcji „Co ludzie chcą ciąć”.'];
    } else {
      const extra = {
        zdrowie: [ds('hlth_sha11_hf', 'wydatki na zdrowie według źródła finansowania (rachunki zdrowia, SHA 2011)')],
        edukacja: [ds('educ_uoe_fine09', 'publiczne wydatki na ucznia lub studenta według poziomu kształcenia'),
          X.plTeacherRaise2024 ? li(X.plTeacherRaise2024.url, X.plTeacherRaise2024.source, ' – podwyżki dla nauczycieli od 2024 r. i subwencja oświatowa na 2024 r.') : null],
        obronnosc: [nato, debt],
        srodowisko: [ds('env_ac_tax', 'podatki ekologiczne')],
        'emerytury-i-swiadczenia': [ds('demo_pjanind', 'wskaźniki struktury ludności: osoby w wieku 65+ na 100 osób w wieku 15–64 lat'), bdet]
      }[PAGE] || [];
      data = [
        ds('gov_10a_exp', 'wydatki sektora według funkcji (COFOG), także według rodzaju wydatku i, dla Polski, według podsektorów'),
        ...extra,
        ds('nama_10_gdp', 'PKB w cenach bieżących'),
        ds('nama_10_pe', 'liczba ludności'),
        ds('prc_ppp_ind', 'parytety siły nabywczej (PPS)')];
      method = [M.s13, M.gdp, M.pps, M.eu, M.cofog, M.subs,
        'Rodzaje wydatków to klasyfikacja ekonomiczna ESA 2010 w ramach jednej funkcji COFOG: wynagrodzenia (D.1), zakupy (P.2 z drobnymi podatkami), świadczenia w naturze (D.632), świadczenia pieniężne (D.62), inwestycje (P.5 i zakup aktywów nieprodukowanych) oraz dotacje, transfery i odsetki (D.3, D.7, D.9, D.4). Razem dają wydatki ogółem tej funkcji.',
        M.sectors + ' Wykres „Kto wydaje” korzysta z danych COFOG dla podsektorów (gov_10a_exp).',
        'Strona główna zawiera przegląd całych finansów publicznych: dochody, wydatki, deficyt, dług i różnicę między budżetem państwa a całym sektorem.'];
    }
    $('#sources').replaceChildren(
      h('h3', { text: 'Dane' }),
      h('ul', null, data),
      h('h3', { text: 'Jak liczone są wartości' }),
      h('ul', null, method.map((t) => h('li', { text: t }))),
      h('p', { class: 'sub', text: `Dane pobrano z API Eurostatu ${d(E.generated)}. Skrypt: scripts/fetch_data.py.` }));
  }

  // =====================================================================
  // Sterowanie
  // =====================================================================
  function readUrl() {
    const p = new URLSearchParams(location.search);
    const g = (k) => p.get(k);
    if (E.geos.includes(g('kraj'))) state.main = g('kraj');
    if (E.geos.includes(g('vs'))) state.comp = g('vs');
    if (E.yearsMain.includes(g('rok'))) state.year = g('rok');
    if (['gdp', 'share', 'pps', 'eur'].includes(g('j'))) state.unit = g('j');
  }
  function writeUrl() {
    const p = new URLSearchParams();
    p.set('kraj', state.main); p.set('vs', state.comp); p.set('rok', state.year); p.set('j', state.unit);
    history.replaceState(null, '', '?' + p.toString() + location.hash);
    syncLinks();
  }
  /** Linki między stronami zachowują wybrany kraj, rok i jednostkę. */
  function syncLinks() {
    $$('a[data-keepq]').forEach((a) => {
      if (a.dataset.base == null) a.dataset.base = a.getAttribute('href');
      const [path, hash] = a.dataset.base.split('#');
      a.setAttribute('href', path + location.search + (hash ? '#' + hash : ''));
    });
  }
  function setupControls() {
    const opts = (sel, geos) => sel.replaceChildren(...geos.map((g) => h('option', { value: g, text: NAMES[g] })));
    const order = ['PL', EU].concat(E.geos.filter((g) => g !== 'PL' && g !== EU).sort((a, b) => NAMES[a].localeCompare(NAMES[b], 'pl')));
    opts($('#sel-main'), order);
    opts($('#sel-comp'), order);
    $('#sel-year').replaceChildren(...E.yearsMain.slice().reverse().map((y) => h('option', { value: y, text: y })));
    const sync = () => {
      $('#sel-main').value = state.main; $('#sel-comp').value = state.comp;
      $('#sel-year').value = state.year; $('#sel-unit').value = state.unit;
    };
    sync();
    const on = (id, key) => $(id).addEventListener('change', (e) => { state[key] = e.target.value; writeUrl(); render(); });
    on('#sel-main', 'main'); on('#sel-comp', 'comp'); on('#sel-year', 'year'); on('#sel-unit', 'unit');

    const btn = $('#theme-toggle');
    const curTheme = () => document.documentElement.getAttribute('data-theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const label = () => { btn.textContent = curTheme() === 'dark' ? '☀ Jasny' : '☾ Ciemny'; };
    label();
    btn.addEventListener('click', () => {
      const next = curTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* tryb prywatny */ }
      label();
    });
  }

  function render() {
    hideTip();
    setBadges();
    if (PAGE === 'main') {
      renderScale();
      renderClaims();
      renderBudget();
      renderRevenue();
      renderExpenditure();
      renderOpinion();
      renderDomainCards();
      renderBigTable();
    } else {
      renderDomain(domainBySlug(PAGE));
    }
    syncLinks();
  }

  let resizeTimer = null;
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastWidth) return; // pomijamy zmiany wysokości (mobilne paski)
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 150);
  });

  async function init() {
    try {
      const [e, x] = await Promise.all([
        fetch(ROOT + 'data/eurostat.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
        fetch(ROOT + 'data/extra.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      ]);
      E = e; X = x;
    } catch (err) {
      $('#loading').replaceWith(h('div', { class: 'error' },
        h('p', null, h('strong', { text: 'Nie udało się wczytać danych. ' }), 'Jeśli otwierasz plik lokalnie, uruchom prosty serwer, np. ', h('code', { text: 'python3 -m http.server' }), ' w katalogu projektu.'),
        h('p', { class: 'sub', text: String(err) })));
      return;
    }
    state.year = E.yearsMain[E.yearsMain.length - 1];
    readUrl();
    $('#loading').remove();
    if (PAGE === 'main') $$('main > section').forEach((sct) => { sct.hidden = false; });
    else buildDomainPage(domainBySlug(PAGE));
    setupControls();
    renderSources();
    render();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }
  init();
})();
