// Snapshot of the pages that use the reference parser (vistesto.php) and the
// phrase parser (ricfrase.php), to compare the site before and after a change.
//
//   node snapshot.mjs https://laparola-pipeline.mpero.net before.json   record
//   node snapshot.mjs --compare before.json after.json                   compare
//
// For each page it records: valid UTF-8 or not, title, description, headings,
// number of verses and results, search boxes, links and messages. The compare
// lists every page where one of these changed. Node 18 or later, no packages.

import {readFileSync, writeFileSync} from 'node:fs';

const refs = [
  // book names, abbreviations, accents and case
  'Giovanni 3:16', 'Gv 3:16', 'gv3:16', 'GV 3:16', 'Giosuè 1:1', 'Giosue 1:1', 'GIOSUÈ 1:1', 'giosuè1:1', 'Gios. 1:1',
  'Gs 1:1-3', 'Gen 1:1', 'Gn 1', 'Es 20:1-17', 'Lv 19:18', 'Nm 6:24-26', 'Dt 6:4-5', 'Gdc 6:11', 'Giudici 6', 'Rt 1:16',
  '1Sam 17', '1 Sam 17:45', '2Sam 7', '1Re 19:12', '2Re 2:11', '1Cr 16', '2Cr 7:14', 'Esd 1', 'Ne 1', 'Tb 1', 'Gdt 8', 'Giuditta 8',
  'Est 4:14', '1Mac 1', '2Mac 7', 'Gb 1:1', 'Giobbe 1', 'Sal 23', 'Sl 23:1', 'Salmi 119:105', 'Pr 3:5-6', 'Qo 3:1', 'Ec 3:1',
  'Ecclesiaste 3:1', 'Ct 2:1', 'Cantico 2:1', 'Sap 1', 'Sir 1:1', 'Siracide 1', 'Is 53', 'Ger 29:11', 'Lam 3:22', 'Bar 3',
  'Ez 37', 'Dn 3', 'Os 1', 'Gl 2:28', 'Am 5:24', 'Abd 3', 'Gio 1', 'Giona 1', 'Mi 6:8', 'Na 1', 'Ab 2:4', 'Sof 1', 'Ag 1',
  'Zc 9:9', 'Ml 3:10', 'Mt 5:3', 'Mt 5-7', 'Mc 16:15', 'Lc 2:1-14', 'At 2:38', 'Atti 2:38', 'Rm 8:28', 'Romani 8',
  '1Cor 13', '1Co 13:4-7', '2Cor 5:17', 'Gal 5:22', 'Ef 2:8', 'Fil 4', 'Fil 1,4', 'Col 3', '1Ts 5:16', '2Ts 3', '1Tm 2:5',
  '2Tm 3:16', 'Tt 2', 'Fm 4', 'Eb 11:1', 'Ebrei 11', 'Gc 1:5', '1Pt 5:7', '2Pt 3:9', '1Gv 1:9', '1 Gv 1:9', '2Gv 5', '3Gv 2',
  'Gd 3', 'Ap 22:21', 'Apocalisse 22:20-21',
  // chapter and verse formats
  'Gv 3', 'Gv 3-4', 'Gv 3,16', 'Gv 3,16-18', 'Gv 3:16-18', 'Gv 3:16-4:2', 'Gv 3:16.18', 'Gv 3:16,18', 'Gv 3:16; 4:1',
  'Gv 3:16; Rm 8:28', 'Is 7,1-10;12', 'Is 7:1-10;12', 'Gen 1:1; Es 20:1-3; Mt 5:3', 'Gv 3:16–18', 'Gv 3:16 - 18',
  '  Gv  3 : 16 ', 'Gv 3:16a', '3:16', 'Giovanni 99:1', 'Pippo 1:1', '«Giovanni 3:16»', 'Giosuè.1',
];
const enc = s => encodeURIComponent(s);
const latin1 = s => [...s].map(c => c.charCodeAt(0) < 128 ? encodeURIComponent(c) : '%' + c.charCodeAt(0).toString(16).toUpperCase()).join('');
const pages = [
  ...refs.map(r => '/testo.php?riferimento=' + enc(r)),
  ...['Giosuè 1:1', 'Gv 3:16'].map(r => '/testo.php?riferimento=' + latin1(r)),
  '/testo.php?riferimento=Gv+3,16&formato_rif=vp', '/testo.php?riferimento=Gv+3:16&formato_rif=dv',
  ...['Giosuè 1:1-2', 'Gv 3:16'].flatMap(r => ['testom', 'wiki', 'wikip', 'testop', 'inserire_testo'].map(p => `/${p}.php?riferimento=${enc(r)}`)),
  ...['testom', 'wiki', 'wikip', 'inserire_testo'].map(p => `/${p}.php?riferimento=${latin1('Giosuè 1:1-2')}`),
  '/testojsonp.php?cb=f&riferimento=' + enc('Giosuè 1:1-2'), '/testojsonp.php?cb=f&riferimento=' + latin1('Giosuè 1:1-2'),
  // search
  ...['amore', 'Amore', 'AMORE', 'perché', 'Perché', 'PERCHÉ', 'più', 'Mosè', 'Mosè Aaronne', 'Mosè|Aaronne', 'Mosè~Aaronne',
      'Mosè 3 Aaronne', '(Mosè|Aaronne) Faraone', '*Mos', '#osè', '/amare', '\\amato', "l'uomo", "dell'uomo", 'l’uomo', 'è', 'e',
      'città', 'Città', 'virtù', 'Gesù', 'Gesù Cristo', 'Gesù|Cristo', '(amore', '|amore', 'amore|~odio', '1amore', 'amore&',
      '«amore»', 'perché ', ' perché'].map(f => '/ricerca.php?frase=' + enc(f)),
  '/ricerca.php?frase=' + latin1('perché') + '&homepage=s', '/ricerca.php?frase=' + latin1('perché'),
  '/ricerca.php?frase=' + enc('perché') + '&utf8=1', '/ricerca.php?frase=' + enc('perché') + '&homepage=s',
  ...['Giosuè', 'Gs', 'vt', 'nt', 'Gv 3', 'Pippo'].map(b => '/ricerca.php?frase=' + enc('perché') + '&brano=' + enc(b)),
  '/ricerca.php?frase=Gerico&brano=' + latin1('Giosuè'), '/ricerca.php?frase=Gerico&brano=' + latin1('Giosuè') + '&homepage=s',
  '/ricerca.php?frase=Gerico&brano=' + enc('Giosuè'), '/ricerca.php?frase=Gerico&brano=' + enc('Giosuè') + '&homepage=s',
  '/ricerca.php?frase=' + enc('perché') + '&nBraniInizio=51', '/ricerca.php?frase=' + enc('perché') + '&versione=C.E.I.',
  ...['amore', 'perché'].flatMap(f => ['ricercap', 'ricercam', 'inserire_ricerca'].map(p => `/${p}.php?frase=${enc(f)}`)),
  ...['ricercap', 'ricercam', 'inserire_ricerca'].map(p => `/${p}.php?frase=${latin1('perché')}`),
  '/ricercap.php?frase=' + enc('perché') + '&brano=' + enc('Giosuè'), '/ricercam.php?frase=Gerico&brano=' + enc('Giosuè'),
  // dictionary
  ...['Belzebù', 'Belzeb', 'Abaddon', 'Bel', 'Mosè'].map(n => '/nomi/nomi.php?nome=' + enc(n)),
  '/nomi/nomi.php?nome=' + latin1('Belzebù'), '/nomi/nomi.php?i=1&nome=Belz',
];

const ENT = {amp: '&', lt: '<', gt: '>', quot: '"', laquo: '«', raquo: '»', egrave: 'è', eacute: 'é', agrave: 'à',
  ograve: 'ò', ugrave: 'ù', igrave: 'ì', Egrave: 'È', Eacute: 'É', nbsp: ' '};
const plain = h => h.replace(/<[^>]*>/g, ' ').replace(/&([a-zA-Z]+);/g, (m, n) => ENT[n] ?? m).replace(/\s+/g, ' ').trim();
const all = (t, re) => [...t.matchAll(re)].map(m => plain(m[1]));
const one = (t, re) => (t.match(re) || [, null])[1];

async function record(base, out) {
  const res = {};
  for (const path of pages) {
    let r;
    for (let attempt = 0; attempt < 3; attempt++) {
      try { r = await fetch(base + path, {redirect: 'manual'}); break; } catch (e) { if (attempt === 2) throw e; }
    }
    const bytes = new Uint8Array(await r.arrayBuffer());
    let utf8 = true;
    try { new TextDecoder('utf-8', {fatal: true}).decode(bytes); } catch { utf8 = false; }
    const t = new TextDecoder().decode(bytes);
    res[path] = {
      status: r.status, utf8,
      title: one(t, /<title>([\s\S]*?)<\/title>/),
      description: one(t, /name="description" content="([^"]*)"/),
      keywords: one(t, /name="keywords" content="([^",]*)/),
      h1: all(t, /<h1[^>]*>([\s\S]*?)<\/h1>/g).slice(0, 12),
      h2: all(t, /<h2[^>]*>([\s\S]*?)<\/h2>/g).slice(0, 4),
      h3: all(t, /<h3[^>]*>([\s\S]*?)<\/h3>/g).slice(0, 4),
      verses: (t.match(/<strong>\d+<\/strong>/g) || []).length,
      results: (t.match(/<!-- RESULT ITEM START -->/g) || []).length,
      count: one(t, /(Questa espressione [^<]*)/),
      messages: all(t, /((?:Non capisco|Non ci sono versetti|Errore di sintassi|Nessun nome)[^<]*(?:<\/strong><br \/>[^<]*)?)/g),
      boxes: all(t, /<input[^>]*name="(?:riferimento|frase|brano)"[^>]*value="([^"]*)"/g),
      links: [...t.matchAll(/Indirizzo [^<]*<\/i><br \/><a href="([^"]*)"/g)].map(m => m[1]),
      pageLinks: [...t.matchAll(/href="[^"]*\?frase=([^"]*)"/g)].map(m => m[1]).slice(0, 3),
      nameLinks: [...t.matchAll(/<a href="\/nomi\/nomi\.php\?nome=([^"]*)">([^<]*)<\/a>/g)].map(m => m[1] + ' ' + m[2]).slice(0, 8),
      start: path.includes('testojsonp') ? t.slice(0, 120) : undefined,
      bytes: bytes.length,
    };
    process.stdout.write('.');
  }
  writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(`\n${Object.keys(res).length} pages recorded in ${out}`);
}

function compare(a, b) {
  const A = JSON.parse(readFileSync(a, 'utf8')), B = JSON.parse(readFileSync(b, 'utf8'));
  let changed = 0;
  for (const path of Object.keys(A)) {
    if (!B[path]) { console.log(`${path}\n  only in ${a}`); changed++; continue; }
    const diffs = Object.keys(A[path]).filter(k => k !== 'bytes' && JSON.stringify(A[path][k]) !== JSON.stringify(B[path][k]));
    if (!diffs.length) continue;
    changed++;
    console.log(decodeURIComponentSafe(path));
    for (const k of diffs) console.log(`  ${k}:\n    before: ${JSON.stringify(A[path][k])}\n    after:  ${JSON.stringify(B[path][k])}`);
  }
  console.log(`\n${changed} of ${Object.keys(A).length} pages changed`);
}
const decodeURIComponentSafe = s => { try { return decodeURIComponent(s); } catch { return s; } };

if (process.argv[2] === '--compare') compare(process.argv[3], process.argv[4]);
else if (process.argv[2] && process.argv[3]) await record(process.argv[2].replace(/\/$/, ''), process.argv[3]);
else console.log('usage: node snapshot.mjs BASE_URL out.json | node snapshot.mjs --compare before.json after.json');
