// Polo-wacht: haalt zwarte ID. Polo's 155 kW op bij de RDW en vergelijkt de prijs.
// RDW-tekst gaat alleen via textContent de pagina in.
const PRIJS = 35964, KEY = 'polo-monitor-1', DAG = 'datum_eerste_tenaamstelling_in_nederland',
  // De RDW keurt een auto goed voordat hij op naam staat. Op die datum kiezen we, anders mis je wat nog geen eigenaar heeft.
  GOED = 'registratie_datum_goedkeuring_afschrijvingsmoment_bpm', DATA = 'polo-monitor-2', PER_KEER = 20;
const $ = id => document.getElementById(id);
const gekozen = naam => document.querySelector('input[name="' + naam + '"]:checked').value;

// Vaste tekst staat in index.html, in beide talen. Hier staat wat de code zelf schrijft.
const TEKST = {
  nl: {
    code: 'nl-NL', titel: 'Polo-wacht', tabs: 'Onderdelen', taal: 'Taal', uitkomst: 'Uitkomst', context: 'Context',
    euro: n => '€ ' + n.toLocaleString('nl-NL'),
    kop: (n, ruim) => [n === 0 ? 'Nog geen' : n === 1 ? 'Eén' : String(n), (n > 1 ? ' zwarte Polo’s ' : ' zwarte Polo ') + (ruim ? 'rond' : 'met') + ' onze prijs.'],
    sub: (prijs, marge, dag) => prijs + (marge ? ', marge ' + marge : ', exact') + ', goedgekeurd vanaf ' + dag + '.',
    subNieuw: n => ' ' + n + ' nieuw.',
    nieuw: 'Nieuw', nuNaam: 'Nu op naam', goed: d => 'Goedgekeurd ' + d, naam: d => 'op naam ' + d, geenNaam: 'nog niet op naam', onbekend: 'Prijs onbekend', gelijk: 'gelijk', zoek: 'Zoek bij Pon', zoekLabel: k => 'Zoek bij Pon: ' + k,
    staaf: (dag, x, n) => dag + ': ' + x + ', waarvan ' + n + ' binnen marge',
    periode: (d, dag, n) => (d === 1 ? 'Alleen vandaag. ' : d ? 'Laatste ' + d + ' dagen. ' : 'Geen dagen in deze periode. ') + 'Totaal vanaf ' + dag + ': ' + n + '.',
    gezien: n => 'Markeer ' + n + ' als gezien', meer: n => 'Toon nog ' + n,
    leegZoek: q => 'Geen kenteken gevonden met ' + q + ' in deze selectie.',
    leegNieuw: 'Geen nieuwe kentekens binnen deze marge.', leeg: 'Nog niets goedgekeurd in deze selectie.',
    bezig: 'RDW controleren…', klaar: s => 'RDW gecontroleerd, ' + s, mislukt: s => 'Controle mislukt. Stand: ' + s,
    vol: ' Opslaan mislukt.', mee: '28 december 2026, meegeleverd'
  },
  en: {
    code: 'en-GB', titel: 'Polo watch', tabs: 'Sections', taal: 'Language', uitkomst: 'Result', context: 'Context',
    euro: n => '€' + n.toLocaleString('en-GB'),
    kop: (n, ruim) => [n === 0 ? 'No' : n === 1 ? 'One' : String(n), (n === 1 ? ' black Polo ' : ' black Polos ') + (ruim ? 'around' : 'at') + ' our price' + (n ? '.' : ' yet.')],
    sub: (prijs, marge, dag) => prijs + (marge ? ', margin ' + marge : ', exact') + ', approved from ' + dag + '.',
    subNieuw: n => ' ' + n + ' new.',
    nieuw: 'New', nuNaam: 'Now registered', goed: d => 'Approved ' + d, naam: d => 'registered ' + d, geenNaam: 'not registered yet', onbekend: 'Price unknown', gelijk: 'equal', zoek: 'Search Pon', zoekLabel: k => 'Search Pon: ' + k,
    staaf: (dag, x, n) => dag + ': ' + x + ', ' + n + ' within margin',
    periode: (d, dag, n) => (d === 1 ? 'Today only. ' : d ? 'Last ' + d + ' days. ' : 'No days in this period. ') + 'Total from ' + dag + ': ' + n + '.',
    gezien: n => 'Mark ' + n + ' as seen', meer: n => 'Show ' + n + ' more',
    leegZoek: q => 'No plate with ' + q + ' in this selection.',
    leegNieuw: 'No new plates within this margin.', leeg: 'Nothing approved in this selection yet.',
    bezig: 'Checking RDW…', klaar: s => 'RDW checked, ' + s, mislukt: s => 'Check failed. Data from: ' + s,
    vol: ' Could not save.', mee: '28 December 2026, bundled'
  }
};
let taal = document.documentElement.lang === 'en' ? 'en' : 'nl', t = TEKST[taal], fase = 'bezig', vol = false;

let data = {rows: seed, fresh: [], naam: []};
let shown = [], last = 0, busy = false, limiet = PER_KEER, binnen = new Set(), staafDagen = '';

try {
  data = JSON.parse(localStorage.getItem(DATA)) || data;
  $('since').value = localStorage.getItem(DATA + 'since') || $('since').value;
  const marge = document.querySelector('input[name="margin"][value="' + Number(localStorage.getItem(KEY + 'margin') ?? 50) + '"]');
  if (marge) marge.checked = true;
} catch {}

function save() {
  try { localStorage.setItem(DATA, JSON.stringify(data)); vol = false; }
  catch { vol = true; }
}

function tekenStand() {
  const stand = data.at ? new Date(data.at).toLocaleString(t.code, {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : data.time || t.mee;
  $('state').textContent = (fase === 'bezig' ? t.bezig : t[fase](stand)) + (vol ? t.vol : '');
}

function el(tag, klasse, ...inhoud) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  e.append(...inhoud);
  return e;
}
const datum = (s, opties) => new Date(s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6) + 'T12:00').toLocaleDateString(t.code, opties);
const lang = s => datum(s, {day: 'numeric', month: 'long', year: 'numeric'});
const peil = r => r[GOED] || r[DAG];
const price = r => Number(r.catalogusprijs) || 0;
const verschil = v => !v ? '' : v === PRIJS ? t.gelijk : (v > PRIJS ? '+' : '−') + ' ' + t.euro(Math.abs(v - PRIJS));
const streepjes = k => k.replace(/^([A-Z]{3})(\d\d)([A-Z])$/, '$1-$2-$3');

function rij(r) {
  const k = streepjes(r.kenteken), v = price(r);
  const plaat = el('span', 'plaat', el('i', '', 'NL'), el('b', '', k));
  plaat.firstChild.setAttribute('aria-hidden', 'true');
  const kort = s => datum(s, {day: 'numeric', month: 'short'});
  const wanneer = el('span', 'wanneer',
    el('span', '', r[GOED] ? t.goed(kort(r[GOED])) + ', ' : '', el('b', r[DAG] ? '' : 'open', r[DAG] ? t.naam(kort(r[DAG])) : t.geenNaam)));
  if (data.fresh.includes(r.kenteken)) wanneer.append(el('span', 'pil', data.naam.includes(r.kenteken) ? t.nuNaam : t.nieuw));
  const prijs = el('span', 'prijs', el('b', '', v ? t.euro(v) : t.onbekend), el('span', '', verschil(v)));
  const zoek = el('a', 'zoek', t.zoek);
  zoek.href = 'https://www.google.com/search?q=' + encodeURIComponent('site:poncenter.nl "' + k + '" OR "' + r.kenteken + '"');
  zoek.target = '_blank';
  zoek.rel = 'noreferrer';
  zoek.setAttribute('aria-label', t.zoekLabel(k));
  return el('li', 'rij' + (binnen.has(r.kenteken) ? ' binnen' : ''), plaat, wanneer, prijs, zoek);
}

function tekenKop(n, nieuw, marge, from) {
  const [aantal, rest] = t.kop(n, marge > 1);
  $('kop').replaceChildren(el('span', '', aantal), rest);
  $('sub').textContent = t.sub(t.euro(PRIJS), marge && t.euro(marge), lang(from)) + (nieuw ? t.subNieuw(nieuw) : '');
}

function tekenDagen(rows, match, from) {
  const dagen = [];
  for (let n = 13; n >= 0; n--) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    const s = d.toLocaleDateString('sv-SE').replaceAll('-', '');
    if (s >= from) dagen.push(s);
  }
  // Zelfde dagen: kolommen laten staan, zodat het groene deel naar zijn nieuwe hoogte schuift.
  const sleutel = taal + dagen.join();
  if (staafDagen !== sleutel) {
    staafDagen = sleutel;
    $('bars').replaceChildren(...dagen.map((s, j) => {
      const maand = j === 0 || s.endsWith('01') ? datum(s, {month: 'short'}) : '';
      const beeld = [
        el('div', 'kolom', el('span', ''), el('div', 'staaf', el('i', ''))),
        el('div', 'dag', String(Number(s.slice(6))), el('small', '', maand))];
      beeld.forEach(e => e.setAttribute('aria-hidden', 'true'));
      return el('li', '', el('span', 'voorlees', ''), ...beeld);
    }));
  }
  const perDag = dagen.map(s => rows.filter(r => peil(r) === s));
  const top = Math.max(1, ...perDag.map(x => x.length));
  perDag.forEach((x, j) => {
    const li = $('bars').children[j], n = x.filter(match).length;
    li.title = li.querySelector('.voorlees').textContent = t.staaf(lang(dagen[j]), x.length, n);
    li.querySelector('.kolom span').textContent = x.length || '';
    li.querySelector('.staaf').style.height = Math.round(120 * x.length / top) + 'px';
    li.querySelector('.staaf i').style.transform = 'scaleY(' + (x.length ? n / x.length : 0) + ')';
  });
  $('period').textContent = t.periode(dagen.length, lang(from), rows.length);
}

function tekenPrijzen(rows) {
  const groepen = new Map();
  for (const r of rows) groepen.set(price(r), (groepen.get(price(r)) || 0) + 1);
  const top = Math.max(1, ...groepen.values());
  $('prices').replaceChildren(...[...groepen].sort(([a], [b]) => a - b).map(([v, n]) => {
    const balk = el('span', 'balk', el('i', ''), String(n));
    balk.firstChild.style.width = 'calc((100% - 36px) * ' + n / top + ')';
    return el('li', v && Math.abs(v - PRIJS) <= 1 ? 'onze' : '',
      el('span', '', v ? t.euro(v) : t.onbekend), balk, el('span', 'versch', verschil(v)));
  }));
}

function render() {
  const from = $('since').value.replaceAll('-', '') || '20261211';
  const marge = Number(gekozen('margin')), mode = gekozen('mode');
  const q = $('search').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const match = r => Math.abs(price(r) - PRIJS) <= marge;
  const fresh = r => data.fresh.includes(r.kenteken);
  const rows = data.rows.filter(r => peil(r) >= from).sort((a, b) => peil(b).localeCompare(peil(a)));
  const treffers = rows.filter(match);

  tekenKop(treffers.length, treffers.filter(fresh).length, marge, from);
  tekenDagen(rows, match, from);
  tekenPrijzen(rows);

  shown = rows.filter(r => (mode === 'alle' || match(r)) && (mode !== 'nieuw' || fresh(r)) && r.kenteken.includes(q));
  $('count').textContent = shown.length;
  $('list').replaceChildren(...shown.slice(0, limiet).map(rij));
  binnen.clear();

  const nieuw = shown.filter(fresh).length, rest = shown.length - limiet;
  $('seen').hidden = !nieuw;
  $('seen').textContent = t.gezien(nieuw);
  $('more').hidden = rest <= 0;
  $('more').textContent = t.meer(Math.min(rest, PER_KEER));
  $('empty').hidden = shown.length > 0;
  $('empty').textContent = q ? t.leegZoek(q) : mode === 'nieuw' ? t.leegNieuw : t.leeg;
}

function opnieuw() { limiet = PER_KEER; render(); }
$('filters').onsubmit = e => e.preventDefault();
$('filters').oninput = e => {
  const naam = e.target.name === 'margin' ? 'margin' : e.target.id === 'since' ? 'since' : '';
  if (naam) try { localStorage.setItem((naam === 'since' ? DATA : KEY) + naam, e.target.value); } catch {}
  opnieuw();
};
$('more').onclick = () => {
  const eerste = limiet;
  limiet += PER_KEER;
  render();
  $('list').children[eerste]?.querySelector('a').focus({preventScroll: true});
};
$('seen').onclick = () => {
  const gezien = new Set(shown.map(r => r.kenteken));
  data.fresh = data.fresh.filter(k => !gezien.has(k));
  data.naam = data.naam.filter(k => !gezien.has(k));
  save();
  tekenStand();
  $('list').querySelectorAll('.pil').forEach(p => p.classList.add('weg'));
  setTimeout(() => {
    render();
    if ($('seen').hidden) $('h-lijst').focus({preventScroll: true});
  }, 160);
};
$('list').addEventListener('animationend', e => e.target.classList.remove('binnen'));
$('grogg').onanimationend = () => $('grogg').classList.remove('hop');

async function haal(pad) {
  const r = await fetch(pad, {cache: 'no-store', signal: AbortSignal.timeout(25000)});
  if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw Error();
  return r;
}

async function load() {
  if (busy) return;
  busy = true;
  last = Date.now();
  $('check').classList.add('bezig');
  fase = 'bezig';
  tekenStand();
  try {
    const url = new URL('https://opendata.rdw.nl/resource/m9d7-ebf2.json');
    url.search = new URLSearchParams({
      $where: "merk='VOLKSWAGEN' AND handelsbenaming='ID. POLO 155KW' AND eerste_kleur='ZWART'",
      $select: 'kenteken,' + DAG + ',' + GOED + ',catalogusprijs',
      $limit: 50000
    });
    let res;
    if (['127.0.0.1', 'localhost'].includes(location.hostname)) {
      try { res = await haal('/rdw'); } catch { res = await haal(url); }
    } else res = await haal(url);
    let rows = await res.json();
    if (!rows.length || rows.length >= 50000 || !rows.every(r => /^[A-Z0-9]{6}$/.test(r.kenteken))) throw Error();
    rows = rows.filter(r => /^\d{8}$/.test(peil(r)));
    if (!rows.length) throw Error();

    // nieuw in de lijst, of er al in en nu op naam gezet
    const bekend = new Map(data.rows.map(r => [r.kenteken, r]));
    const opNaam = r => bekend.has(r.kenteken) && r[DAG] && !bekend.get(r.kenteken)[DAG];
    const erbij = rows.filter(r => !bekend.has(r.kenteken) || opNaam(r));
    const erbijK = new Set(erbij.map(r => r.kenteken));
    const fresh = rows.map(r => r.kenteken).filter(k => erbijK.has(k) || data.fresh.includes(k));
    const naam = rows.filter(r => opNaam(r) || data.naam.includes(r.kenteken)).map(r => r.kenteken);
    data = {rows, fresh, naam, at: Date.now()};
    fase = 'klaar';
    save();
    tekenStand();
    binnen = new Set(erbij.map(r => r.kenteken));
    render();
    const from = $('since').value.replaceAll('-', ''), marge = Number(gekozen('margin'));
    if (erbij.some(r => peil(r) >= from && Math.abs(price(r) - PRIJS) <= marge)) $('grogg').classList.add('hop');
  } catch {
    fase = 'mislukt';
    tekenStand();
  } finally {
    busy = false;
    $('check').classList.remove('bezig');
  }
}

function zetTaal(nieuw) {
  taal = nieuw;
  t = TEKST[taal];
  document.documentElement.lang = taal;
  document.title = t.titel;
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === taal));
  document.querySelectorAll('[data-label]').forEach(e => e.setAttribute('aria-label', t[e.dataset.label]));
  tekenStand();
  render();
}
document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => {
  try { localStorage.setItem(KEY + 'lang', b.dataset.lang); } catch {}
  zetTaal(b.dataset.lang);
});

function zetTab() {
  const context = location.hash === '#context';
  $('monitor-tab').hidden = context;
  $('context-tab').hidden = !context;
  document.querySelectorAll('.tabs a').forEach(a => {
    if ((a.hash === '#context') === context) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('hashchange', () => { zetTab(); scrollTo(0, 0); });

$('check').onclick = load;
zetTab();
zetTaal(taal);
load();
setInterval(load, 3600000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && Date.now() - last >= 3600000) load();
});
