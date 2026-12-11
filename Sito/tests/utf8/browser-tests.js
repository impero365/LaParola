// UTF-8 conversion: automatic checks to run in the browser.
//
// Covers greco/font.php, testojsonp.php, greco/parola.php and vistesto.php
// (with the pages that use it). See browser-tests.md for the same tests by hand.
//
// How to run: open any page of the site to test (e.g. the pipeline site),
// open the console (F12 > Console), paste this whole file and press Enter.
// (Firefox may ask you to type "allow pasting" first.)
// The results are printed as a table: PASS, FAIL or NEEDS DATA (the check needs
// database tables that are not imported on that site, e.g. the Greek ones).

(async () => {
  const BASE = (typeof location !== 'undefined' && location.protocol.startsWith('http'))
    ? location.origin : globalThis.TEST_BASE;

  // --- helpers --------------------------------------------------------------

  // Download a page as raw bytes; check it is valid UTF-8.
  async function load(path) {
    const r = await fetch(BASE + path, {cache: 'no-store'});
    const bytes = await r.arrayBuffer();
    let utf8 = true, text;
    try { text = new TextDecoder('utf-8', {fatal: true}).decode(bytes); }
    catch (e) { utf8 = false; text = new TextDecoder('utf-8').decode(bytes); }
    return {status: r.status, utf8, text, type: r.headers.get('content-type') || ''};
  }
  const ENTITIES = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»',
    agrave: 'à', egrave: 'è', eacute: 'é', igrave: 'ì', ograve: 'ò', ugrave: 'ù', icirc: 'î',
    Agrave: 'À', Egrave: 'È', Eacute: 'É', sect: '§'};
  // Text as the reader sees it: tags removed, entities decoded, spaces collapsed.
  function plain(html) {
    return html.replace(/<[^>]*>/g, ' ')
      .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n))
      .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&([a-zA-Z]+);/g, (m, n) => ENTITIES[n] ?? m)
      .replace(/\s+/g, ' ').trim();
  }
  const title = html => plain((html.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1]);
  const h1s = html => [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m => plain(m[1]));
  const verseNumbers = html => (html.match(/<strong>\d+<\/strong>/g) || []).length;
  const missingTable = html => /Table '[^']+' doesn't exist/.test(html);

  // Each test: [id, page, path, function(page) returning '' (pass) or the problem].
  const tests = [];
  const T = (id, what, path, check) => tests.push({id, what, path, check});
  const expect = (cond, msg) => cond ? '' : msg;
  const all = (...msgs) => msgs.filter(Boolean).join('; ');
  const isUtf8 = p => expect(p.utf8, 'page is NOT valid UTF-8');
  const noReplacement = p => expect(!p.text.includes('�') && !p.text.includes('Ã'),
    'contains "�" or "Ã" (broken accents)');

  // --- greco/font.php -------------------------------------------------------
  T('F1', 'font.php: valid UTF-8', '/greco/font.php?greco_lingua=en', p => isUtf8(p));
  T('F2', 'font.php: HTML comment with "è"', '/greco/font.php?greco_lingua=en',
    p => expect(p.utf8 && p.text.includes('<!-- da fare da canc se capo.php è inserito -->'), 'comment is not "capo.php è inserito"'));
  T('F3', 'font.php: Greek sample text', '/greco/font.php?greco_lingua=en',
    // "βίβλος ... Χριστοῦ" (Matthew 1:1); the page writes ί as U+1F77 (with oxia)
    p => all(expect(p.text.includes('\u03b2\u1f77\u03b2\u03bb\u03bf\u03c2') && p.text.includes('Χριστοῦ'), 'Greek sample missing'),
             expect(h1s(p.text)[0] === 'How to see the Greek letters', 'heading: ' + h1s(p.text)[0])));
  T('F4', 'font.php: Italian title', '/greco/font.php?greco_lingua=it',
    p => expect(title(p.text) === 'La Sacra Bibbia - Manoscritti del Nuovo Testamento - Font', 'title: ' + title(p.text)));
  T('F5', 'font.php: < > removed from greco_fontuni', '/greco/font.php?greco_lingua=en&greco_fontuni=%3Cb%3ECardo%3C/b%3E',
    p => expect(p.text.includes('font-family: bCardo/b,'), 'parameter not filtered'));

  // --- testojsonp.php -------------------------------------------------------
  const jsonp = p => {
    const m = p.text.match(/^([\s\S]*?)\(([\s\S]*)\);\s*$/);
    if (!m) return null;
    try { return {callback: m[1], data: JSON.parse(m[2])}; } catch (e) { return null; }
  };
  T('J1', 'testojsonp: Giovanni 3:16', '/testojsonp.php?cb=f&riferimento=Giovanni+3:16', p => {
    const j = jsonp(p);
    return all(isUtf8(p), expect(j, 'not valid JSONP'),
      j && expect(j.callback === 'f', 'callback: ' + j.callback),
      j && expect(h1s(j.data.Testo)[0] === 'Giovanni 3:16', 'heading: ' + h1s(j.data.Testo)[0]));
  });
  T('J2', 'testojsonp: Giosuè 1:1-9, quotation marks', '/testojsonp.php?cb=f&riferimento=Giosu%C3%A8+1:1-9', p => {
    const j = jsonp(p);
    return all(isUtf8(p), expect(j, 'not valid JSONP'),
      j && expect(h1s(j.data.Testo)[0] === 'Giosuè 1:1-9', 'heading: ' + h1s(j.data.Testo)[0]),
      j && expect(j.data.Testo.includes('&laquo;'), 'no &laquo;'),
      expect(!/[«»]/.test(p.text), 'raw « or » in the output'));
  });
  T('J3', 'testojsonp: < > removed from cb', '/testojsonp.php?cb=%3Cb%3Ef&riferimento=Giovanni+3:16',
    p => expect(p.text.startsWith('bf({"Testo":'), 'starts with: ' + p.text.slice(0, 15)));

  // --- greco/parola.php -----------------------------------------------------
  T('P1', 'parola.php: default word is αββα (English)', '/greco/parola.php?greco_lingua=en',
    p => all(isUtf8(p), noReplacement(p),
      expect(title(p.text) === 'Greek New Testament - αββα', 'title: ' + title(p.text)),
      expect(h1s(p.text)[0] === 'αββα in the New Testament', 'heading: ' + h1s(p.text)[0])));
  T('P2', 'parola.php: default word is αββα (Italian)', '/greco/parola.php?greco_lingua=it',
    p => all(isUtf8(p),
      expect(title(p.text) === 'La Sacra Bibbia - Nuovo Testamento greco - αββα', 'title: ' + title(p.text)),
      expect(h1s(p.text)[0] === 'αββα nel Nuovo Testamento', 'heading: ' + h1s(p.text)[0])));
  T('P3', 'parola.php: word given in the URL', '/greco/parola.php?greco_lingua=en&p=%E1%BC%88%CE%B1%CF%81%E1%BD%BD%CE%BD',
    p => all(isUtf8(p), expect(h1s(p.text)[0] === 'Ἀαρών in the New Testament', 'heading: ' + h1s(p.text)[0])));
  T('P4', 'parola.php: < > " removed from p', '/greco/parola.php?greco_lingua=en&p=%3Cb%3E%CE%B1%CE%B2%CE%B2%CE%B1',
    p => expect(h1s(p.text)[0] === 'bαββα in the New Testament', 'heading: ' + h1s(p.text)[0]));
  T('P5', 'parola.php: definition of αββα (needs Greek data)', '/greco/parola.php?greco_lingua=en',
    p => missingTable(p.text) ? 'NEEDS DATA'
      : expect(plain(p.text).includes('Abba = "father"'), 'definition "Abba = father" missing'));

  // --- vistesto.php, through testo.php --------------------------------------
  const passage = (path, id, what, h1list, extra = () => '') => T(id, what, path,
    p => all(isUtf8(p), noReplacement(p),
      expect(JSON.stringify(h1s(p.text)) === JSON.stringify(h1list), 'headings: ' + JSON.stringify(h1s(p.text))),
      extra(p)));

  passage('/testo.php', 'V1', 'testo: default passage', ['Genesi 1:1'],
    p => expect(plain(p.text).includes('Nel principio Dio creò i cieli e la terra'), 'verse text missing'));
  passage('/testo.php?riferimento=Giovanni+3:16', 'V2', 'testo: Giovanni 3:16', ['Giovanni 3:16'],
    p => expect(plain(p.text).includes('Perché Dio ha tanto amato il mondo'), 'verse text missing'));
  passage('/testo.php?riferimento=Giosu%C3%A8+1', 'V3', 'testo: Giosuè 1 (UTF-8 link)', ['Giosuè 1'],
    p => all(expect(verseNumbers(p.text) === 18, 'verses: ' + verseNumbers(p.text)),
      expect(title(p.text) === 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', 'title: ' + title(p.text)),
      expect(plain(p.text).includes('il SIGNORE parlò a Giosuè, figlio di Nun'), 'verse text missing')));
  passage('/testo.php?riferimento=Giosue+1', 'V4', 'testo: Giosue 1 (no accent)', ['Giosuè 1'],
    p => expect(verseNumbers(p.text) === 18, 'verses: ' + verseNumbers(p.text)));
  T('V5', 'testo: Giosu%E8 1 (old Latin-1 link): passage still found', '/testo.php?riferimento=Giosu%E8+1',
    // The <title> of this page is not UTF-8 (testo.php prints the reference as received): known, not checked.
    p => all(expect(h1s(p.text)[0] === 'Giosuè 1', 'heading: ' + h1s(p.text)[0]),
      expect(verseNumbers(p.text) === 18, 'verses: ' + verseNumbers(p.text))));
  passage('/testo.php?riferimento=Gs+1:1-3', 'V6', 'testo: abbreviation Gs 1:1-3', ['Giosuè 1:1-3'],
    p => expect(verseNumbers(p.text) === 3, 'verses: ' + verseNumbers(p.text)));
  passage('/testo.php?riferimento=Gv+3,16-18', 'V7', 'testo: comma format Gv 3,16-18', ['Giovanni 3,16-18'],
    p => expect(verseNumbers(p.text) === 3, 'verses: ' + verseNumbers(p.text)));
  passage('/testo.php?riferimento=Matteo+5:1-3', 'V8', 'testo: section titles and « »', ['Matteo 5:1-3'],
    p => all(expect(plain(p.text).includes('Il sermone sul monte'), 'section title missing'),
      expect(plain(p.text).includes('Le beatitudini'), 'section title missing'),
      expect(plain(p.text).includes('«Beati i poveri in spirito, perché di loro è il regno dei cieli'), 'verse 3 missing')));
  passage('/testo.php?riferimento=Matteo+5:3&versioni[]=Nuova+Riveduta&versioni[]=C.E.I.', 'V9', 'testo: two versions',
    ['Matteo 5:3', 'Matteo 5:3'],
    p => all(expect(plain(p.text).includes('perché di loro è il regno dei cieli'), 'Nuova Riveduta text missing'),
      expect(plain(p.text).includes('perché di essi è il regno dei cieli'), 'C.E.I. text missing')));
  passage('/testo.php?riferimento=Romani+8:28;+Giovanni+3:16', 'V10', 'testo: two references', ['Romani 8:28', 'Giovanni 3:16']);
  passage('/testo.php?riferimento=Salmi+23', 'V11', 'testo: whole chapter', ['Salmi 23'],
    p => expect(verseNumbers(p.text) === 6, 'verses: ' + verseNumbers(p.text)));
  passage('/testo.php?riferimento=Matteo+1:1&versioni[]=Commentario', 'V12', 'testo: commentary', ['Matteo 1:1'],
    p => expect(plain(p.text).includes('Matteo, di nome Levi'), 'commentary text missing'));
  passage('/testo.php?riferimento=Giovanni+99:1', 'V13', 'testo: verse that does not exist', ['Giovanni 99:1'],
    p => expect(plain(p.text).includes('Non ci sono versetti che hanno questo riferimento.'), 'message missing'));
  T('V14', 'testo: reference in « » (UTF-8)', '/testo.php?riferimento=%C2%ABGiovanni+3:16%C2%BB',
    p => all(isUtf8(p), noReplacement(p),
      expect(plain(p.text).includes('Non capisco il riferimento «Giovanni 3:16».'), 'message is not "Non capisco il riferimento «Giovanni 3:16»."')));

  // --- vistesto.php, through the other pages that use it ---------------------
  const g = '?riferimento=Giosu%C3%A8+1:1-2';
  passage('/testom.php' + g, 'V15', 'testom.php', ['Giosuè 1:1-2']);
  passage('/wiki.php' + g, 'V16', 'wiki.php (several versions)', Array(5).fill('Giosuè 1:1-2'));
  passage('/wikip.php' + g, 'V17', 'wikip.php', ['Giosuè 1:1-2']);
  passage('/testop.php' + g, 'V18', 'testop.php', ['Giosuè 1:1-2']);
  passage('/inserire_testo.php' + g, 'V19', 'inserire_testo.php', ['Giosuè 1:1-2']);
  passage('/letoggi.php?ogiorno=1&omese=1', 'V20', 'letoggi.php (reading of 1 January)',
    ['Lettura del giorno', 'Genesi 1', 'Giobbe 1:1-12', 'Isaia 1:1-15', 'Matteo 1']);
  T('V21', 'letoggijs.php (today\'s reading)', '/letoggijs.php',
    p => all(isUtf8(p), noReplacement(p), expect(h1s(p.text).length >= 1, 'no passage')));
  const jsq = q => '/js.php?q=' + encodeURIComponent(JSON.stringify(q));
  T('V22', 'js.php: Giosuè 1:1-2 as JSON', jsq({riferimento: 'Giosuè 1:1-2', versione: 'Nuova Riveduta'}), p => {
    let v = null; try { v = JSON.parse(p.text); } catch (e) {}
    return all(isUtf8(p), expect(typeof v === 'string', 'not a JSON string'),
      v && expect(h1s(v)[0] === 'Giosuè 1:1-2', 'heading: ' + h1s(v)[0]));
  });
  T('V23', 'js.php: reference in « » gives valid JSON', jsq({riferimento: '«Giovanni 3:16»', versione: 'Nuova Riveduta'}), p => {
    let v = null; try { v = JSON.parse(p.text); } catch (e) {}
    return all(expect(typeof v === 'string', 'empty or not JSON (json_encode failed)'),
      v && expect(plain(v).includes('Non capisco il riferimento «Giovanni 3:16».'), 'message: ' + plain(v || '').slice(0, 60)));
  });

  // --- Berea (berea.js): the script other sites embed to show Bible passages --
  // It builds its URLs with escape(), which is not UTF-8: "Giosuè 1:1" becomes
  // "Giosu%E8%201%3A1" (Latin-1 byte), instead of "Giosu%C3%A8%201%3A1".
  const bereaRef = 'Giosuè 1:1';
  T('B1', 'Berea popup (testojsonp) with escape()', '/testojsonp.php?cb=scriptCallback&riferimento=' + escape(bereaRef), p => {
    const j = jsonp(p);
    return all(isUtf8(p), expect(j, 'not valid JSONP'),
      j && expect(h1s(j.data.Testo)[0] === 'Giosuè 1:1', 'heading: ' + h1s(j.data.Testo)[0]));
  });
  T('B2', 'Berea window (testop) with escape(): passage found', '/testop.php?riferimento=' + escape(bereaRef),
    p => all(expect(h1s(p.text)[0] === 'Giosuè 1:1', 'heading: ' + h1s(p.text)[0]),
      expect(plain(p.text).includes('il SIGNORE parlò a Giosuè, figlio di Nun'), 'verse text missing')));
  T('B3', 'Berea window (testop) with escape(): title and UTF-8', '/testop.php?riferimento=' + escape(bereaRef),
    p => all(isUtf8(p), expect(title(p.text) === 'Giosuè 1:1', 'title: ' + title(p.text))));
  T('B4', 'Berea window (testop) with UTF-8 URL', '/testop.php?riferimento=' + encodeURIComponent(bereaRef),
    p => all(isUtf8(p), expect(title(p.text) === 'Giosuè 1:1', 'title: ' + title(p.text)),
      expect(h1s(p.text)[0] === 'Giosuè 1:1', 'heading: ' + h1s(p.text)[0])));
  // The script must encode references as UTF-8 (encodeURIComponent), not with escape().
  const bereaScript = code => all(
    expect(!/[^.\w]escape\(/.test(code), 'uses escape()'),
    expect((code.match(/encodeURIComponent\(/g) || []).length >= 2, 'does not use encodeURIComponent()'));
  T('B5', 'berea.js (packed, loaded by other sites) encodes as UTF-8', '/berea.js', p => {
    // Unpack the eval(function(p,a,c,k,e,r){...}) wrapper to text, without running the script.
    let code;
    try { code = new Function('return ' + p.text.trim().replace(/^eval/, ''))(); }
    catch (e) { return 'cannot unpack berea.js: ' + e.message; }
    return bereaScript(code);
  });
  T('B6', 'berea_codice.js (source of berea.js) encodes as UTF-8', '/berea_codice.js',
    p => bereaScript(p.text.replace(/^\s*\/\/.*$/gm, '')));   // commented-out lines do not count
  // Run the real testoBrano() and popupRif() of the script, with a fake page, and look at
  // the URLs they build. LPNnoscript skips the scan of the page; nothing is loaded or opened.
  const bereaUrls = code => {
    const urls = [], node = () => ({setAttribute(k, v) { if (k === 'src') urls.push(v); }, appendChild() {}, style: {}});
    const fakeDocument = {createElement: node, createTextNode: t => ({nodeValue: t}), getElementsByTagName: () => [node()]};
    const fakeWindow = {open(u) { urls.push(u); return {focus() {}}; }};
    const f = new Function('LPNnoscript', 'LPNversione', 'document', 'window', 'finpopup',
      code + '\n;return {testoBrano, popupRif};')(true, '', fakeDocument, fakeWindow, null);
    f.testoBrano(bereaRef); f.popupRif(bereaRef);
    return urls;
  };
  const bereaCalls = urls => all(
    expect(urls[0] === 'https://www.laparola.net/testojsonp.php?cb=scriptCallback&riferimento=Giosu%C3%A8%201%3A1', 'popup URL: ' + urls[0]),
    expect(urls[1] === 'https://www.laparola.net/testop.php?riferimento=Giosu%C3%A8%201%3A1', 'window URL: ' + urls[1]));
  T('B7', 'berea.js: the URLs it builds are UTF-8', '/berea.js', p => {
    try { return bereaCalls(bereaUrls(new Function('return ' + p.text.trim().replace(/^eval/, ''))())); }
    catch (e) { return 'cannot run berea.js: ' + e.message; }
  });
  T('B8', 'berea_codice.js: the URLs it builds are UTF-8', '/berea_codice.js', p => {
    try { return bereaCalls(bereaUrls(p.text)); }
    catch (e) { return 'cannot run berea_codice.js: ' + e.message; }
  });

  // --- tabella_var.php: the reference of testo.php and testop.php -------------
  // It now turns a Latin-1 reference (Berea's escape(), the Latin-1 home pages with
  // homepage=s, old links) into UTF-8. Checked: title, search box, "Indirizzo di
  // questa pagina" link, "testo continuo" link, headings, message. The ASCII,
  // empty and <b> cases must stay exactly as before.
  const field = (html, re) => (html.match(re) || [, null])[1];
  const pageFields = html => ({
    title: title(html), h1: h1s(html),
    box: field(html, /name="riferimento" id="libri"[^>]*value="([^"]*)"/),
    link: field(html, /Indirizzo di questa pagina:<\/i><br \/><a href="https:\/\/www\.laparola\.net([^"]*)"/),
    app: field(html, /Indirizzo del testo continuo:<\/i><br \/><a href="https:\/\/www\.laparola\.net\/app\/\?([^"]*)"/),
    message: field(html, /(Non capisco il riferimento [^<]*)/),
  });
  const reference = (id, what, path, want) => T(id, what, path, p => {
    const got = pageFields(p.text);
    return all(isUtf8(p), noReplacement(p), ...Object.entries(want).map(([k, v]) =>
      expect(JSON.stringify(got[k]) === JSON.stringify(v), `${k}: ${JSON.stringify(got[k])}`)));
  });
  const NR = '&versioni[]=Nuova+Riveduta', giosue1 = {h1: ['Giosuè 1'], app: 'w1=bible&t1=local%3Anr&v1=JS1_1'};
  reference('R1', 'testo: Latin-1 reference (old link)', '/testo.php?riferimento=Giosu%E8+1',
    {...giosue1, title: 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', box: 'Giosu&egrave; 1', link: '/testo.php?riferimento=Giosu%C3%A8+1' + NR});
  reference('R2', 'testo: Latin-1, from the home page form', '/testo.php?riferimento=Giosu%E8+1&homepage=s',
    {...giosue1, title: 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', box: 'Giosuè 1', link: '/testo.php?riferimento=Giosu%C3%A8+1' + NR});
  reference('R3', 'testo: UTF-8 reference (normal link)', '/testo.php?riferimento=Giosu%C3%A8+1',
    {...giosue1, title: 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', box: 'Giosu&egrave; 1', link: '/testo.php?riferimento=Giosu%C3%A8+1' + NR});
  reference('R4', 'testo: UTF-8 with homepage=s', '/testo.php?riferimento=Giosu%C3%A8+1&homepage=s',
    {...giosue1, title: 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', box: 'Giosuè 1', link: '/testo.php?riferimento=Giosu%C3%A8+1' + NR});
  reference('R5', 'testo: ASCII reference (unchanged)', '/testo.php?riferimento=Giovanni+3:16',
    {title: 'La Sacra Bibbia - Giovanni 3:16 (Nuova Riveduta)', h1: ['Giovanni 3:16'], box: 'Giovanni 3:16',
     link: '/testo.php?riferimento=Giovanni+3%3A16' + NR, app: 'w1=bible&t1=local%3Anr&v1=JN3_16'});
  reference('R6', 'testo: ASCII with homepage=s (unchanged)', '/testo.php?riferimento=Giovanni+3:16&homepage=s',
    {title: 'La Sacra Bibbia - Giovanni 3:16 (Nuova Riveduta)', h1: ['Giovanni 3:16'], box: 'Giovanni 3:16',
     link: '/testo.php?riferimento=Giovanni+3%3A16' + NR, app: 'w1=bible&t1=local%3Anr&v1=JN3_16'});
  reference('R7', 'testo: UTF-8 with utf8=1', '/testo.php?riferimento=Giosu%C3%A8+1&utf8=1',
    {...giosue1, title: 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', box: 'Giosu&egrave; 1', link: '/testo.php?riferimento=Giosu%C3%A8+1&utf8=1' + NR});
  reference('R8', 'testo: as escape() sends it', '/testo.php?riferimento=Giosu%E8%201%3A1',
    {title: 'La Sacra Bibbia - Giosuè 1:1 (Nuova Riveduta)', h1: ['Giosuè 1:1'], box: 'Giosu&egrave; 1:1',
     link: '/testo.php?riferimento=Giosu%C3%A8+1%3A1' + NR, app: 'w1=bible&t1=local%3Anr&v1=JS1_1'});
  reference('R9', 'testo: Latin-1 « » (not a reference)', '/testo.php?riferimento=%ABGiovanni+3:16%BB',
    {title: 'La Sacra Bibbia - «Giovanni 3:16» (Nuova Riveduta)', h1: [], box: '&laquo;Giovanni 3:16&raquo;',
     link: '/testo.php?riferimento=%C2%ABGiovanni+3%3A16%C2%BB' + NR, message: 'Non capisco il riferimento &laquo;Giovanni 3:16&raquo;.'});
  reference('R10', 'testo: UTF-8 « » (not a reference)', '/testo.php?riferimento=%C2%ABGiovanni+3:16%C2%BB',
    {title: 'La Sacra Bibbia - «Giovanni 3:16» (Nuova Riveduta)', h1: [], box: '&laquo;Giovanni 3:16&raquo;',
     link: '/testo.php?riferimento=%C2%ABGiovanni+3%3A16%C2%BB' + NR, message: 'Non capisco il riferimento &laquo;Giovanni 3:16&raquo;.'});
  reference('R11', 'testo: < > removed (unchanged)', '/testo.php?riferimento=%3Cb%3EGiovanni+3:16',
    {title: 'La Sacra Bibbia - bGiovanni 3:16 (Nuova Riveduta)', h1: ['Baruc 3:16'], box: 'bGiovanni 3:16',
     link: '/testo.php?riferimento=bGiovanni+3%3A16' + NR});
  reference('R12', 'testo: no reference (unchanged)', '/testo.php',
    {title: 'La Sacra Bibbia - Genesi 1:1 (Nuova Riveduta)', h1: ['Genesi 1:1'], box: '', link: '/testo.php?versioni[]=Nuova+Riveduta',
     app: 'w1=bible&t1=local%3Anr&v1=GN1_1'});
  reference('R13', 'testo: Latin-1, two versions', '/testo.php?riferimento=Giosu%E8+1:1&versioni[]=Nuova+Riveduta&versioni[]=C.E.I.',
    {title: 'La Sacra Bibbia - Giosuè 1:1 (Nuova Riveduta, C.E.I.)', h1: ['Giosuè 1:1', 'Giosuè 1:1'], box: 'Giosu&egrave; 1:1',
     link: '/testo.php?riferimento=Giosu%C3%A8+1%3A1' + NR + '&versioni[]=C.E.I.',
     app: 'w1=bible&t1=local%3Anr&v1=JS1_1&w2=bible&t2=local%3Acei1974&v2=JS1_1'});
  reference('R14', 'testop: Latin-1 reference', '/testop.php?riferimento=Giosu%E8+1', {title: 'Giosuè 1', h1: ['Giosuè 1']});
  reference('R15', 'testop: UTF-8 with utf8=1', '/testop.php?riferimento=Giosu%C3%A8+1&utf8=1', {title: 'Giosuè 1', h1: ['Giosuè 1']});
  reference('R16', 'testop: Latin-1 « »', '/testop.php?riferimento=%ABGiovanni+3:16%BB',
    {title: '«Giovanni 3:16»', h1: [], message: 'Non capisco il riferimento &laquo;Giovanni 3:16&raquo;.'});
  reference('R17', 'testop: ASCII reference (unchanged)', '/testop.php?riferimento=Giovanni+3:16', {title: 'Giovanni 3:16', h1: ['Giovanni 3:16']});
  reference('R18', 'testop: no reference (unchanged)', '/testop.php', {title: 'Genesi 1:1', h1: ['Genesi 1:1']});
  T('R19', 'testo: the "Indirizzo di questa pagina" link opens the same passage', '/testo.php?riferimento=Giosu%E8+1&utf8=1', async p => {
    const link = pageFields(p.text).link;
    if (!link) return 'no link';
    const q = await load(link.replace(/&amp;/g, '&'));
    return all(isUtf8(q), expect(title(q.text) === 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', 'title of the link: ' + title(q.text)),
      expect(h1s(q.text)[0] === 'Giosuè 1', 'heading of the link: ' + h1s(q.text)[0]));
  });

  // --- run -------------------------------------------------------------------
  const results = [];
  for (const t of tests) {
    let result, problem = '';
    try {
      const p = await load(t.path);
      problem = p.status !== 200 ? 'HTTP ' + p.status : await t.check(p);
    } catch (e) { problem = 'error: ' + e.message; }
    result = problem === 'NEEDS DATA' ? 'NEEDS DATA' : problem ? 'FAIL' : 'PASS';
    results.push({test: t.id, what: t.what, result, problem: problem === 'NEEDS DATA' ? '' : problem, url: BASE + t.path});
  }
  const count = r => results.filter(x => x.result === r).length;
  console.table(results);
  console.log(`UTF-8 tests on ${BASE}: ${count('PASS')} PASS, ${count('FAIL')} FAIL, ${count('NEEDS DATA')} NEEDS DATA`);
  return results;
})();
