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

  // PHP errors printed in a page ("<b>Warning</b>:  Undefined variable $x in <b>file</b>
  // on line <b>12</b>"), also inside JSON (where "/" is written "\/"). Every page a test
  // loads is checked, and the errors are reported with the test's result.
  let phpErrors = [];
  const PHP_ERROR = /<b>(Fatal error|Parse error|Warning|Notice|Deprecated)<\\?\/b>:([\s\S]*?)(?:<br ?\\?\/?>|\n|$)/g;
  const findPhpErrors = (text, path) => [...text.matchAll(PHP_ERROR)].map(m =>
    `PHP ${m[1]}:${m[2].replace(/\\\//g, '/').replace(/<[^>]*>/g, '').replace(/\/var\/www\/html/g, '').replace(/\s+/g, ' ').trimEnd()} (${path})`);

  // Download a page as raw bytes; check it is valid UTF-8.
  async function load(path) {
    const r = await fetch(BASE + path, {cache: 'no-store'});
    const bytes = await r.arrayBuffer();
    let utf8 = true, text;
    try { text = new TextDecoder('utf-8', {fatal: true}).decode(bytes); }
    catch (e) { utf8 = false; text = new TextDecoder('utf-8').decode(bytes); }
    for (const e of findPhpErrors(text, path)) if (!phpErrors.includes(e)) phpErrors.push(e);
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
  // mout() runs when the mouse leaves a reference link. When it leaves the window (for
  // example back on the page after Indietro), relatedTarget is null and mout() stopped
  // with "Cannot read properties of null (reading 'nodeName')". It must close the box.
  const bereaMout = code => {
    const div = {innerHTML: 'passage', style: {zIndex: '1'}};
    const node = () => ({setAttribute() {}, appendChild() {}, style: {}});
    const fakeDocument = {createElement: node, createTextNode: t => ({nodeValue: t}), getElementsByTagName: () => [node()]};
    const f = new Function('LPNnoscript', 'LPNversione', 'LPNDivRif', 'document', 'window',
      code + '\n;return {mout, chiuso: () => LPNmout};')(true, '', div, fakeDocument, {});
    try { f.mout({relatedTarget: null, toElement: null}); }
    catch (e) { return 'mout() with relatedTarget null: ' + e.message; }
    return all(expect(div.innerHTML === '', 'box not emptied'), expect(f.chiuso() === true, 'LPNmout not set'));
  };
  T('B9', 'berea.js: mouse leaving the window closes the box', '/berea.js', p => {
    let code;
    try { code = new Function('return ' + p.text.trim().replace(/^eval/, ''))(); }
    catch (e) { return 'cannot unpack berea.js: ' + e.message; }
    return bereaMout(code);
  });
  T('B10', 'berea_codice.js: mouse leaving the window closes the box', '/berea_codice.js', p => bereaMout(p.text));

  // --- popup.js: popup() and popupr(), called by hand in links ----------------
  // javascript:popup('Gv 3:16') opens testop.php, popupr('abba') opens ricercap.php.
  // They put their arguments in the URL as they were: on a Latin-1 site "Giosuè"
  // became Giosu%E8. Now they encode them as UTF-8, like popupRif() in Berea.
  // Run the real functions with a fake window and look at the URLs they open.
  const popupUrls = (code, calls) => {
    const urls = [], fakeWindow = {open(u) { urls.push(u); return {focus() {}}; }};
    const f = new Function('window', 'finpopup', code + '\n;return {popup, popupr};')(fakeWindow, null);
    calls(f);
    return urls;
  };
  const popupCase = (id, what, calls, want) => T(id, 'popup.js: ' + what, '/popup.js', p => {
    let urls;
    try { urls = popupUrls(p.text, calls); } catch (e) { return 'cannot run popup.js: ' + e.message; }
    return all(...want.map((w, i) => expect(urls[i] === w, `URL ${i + 1}: ${urls[i]}`)));
  });
  const TP = 'https://www.laparola.net/testop.php?riferimento=', RP = 'https://www.laparola.net/ricercap.php?frase=';
  popupCase('PJ1', "popup('Giosuè 1:1')", f => f.popup('Giosuè 1:1'), [TP + 'Giosu%C3%A8%201%3A1']);
  popupCase('PJ2', "popup('gv3:16', 'C.E.I.') and with two versions", f => {
    f.popup('gv3:16', 'C.E.I.'); f.popup('gv 3:16', 'Nuova Riveduta', 'Commentario');
  }, [TP + 'gv3%3A16&versioni[]=C.E.I.', TP + 'gv%203%3A16&versioni[]=Nuova%20Riveduta&versioni[]=Commentario']);
  popupCase('PJ3', "popup('1Cr 9:14; Ne 11:15') (nomi/AG pages)", f => f.popup('1Cr 9:14; Ne 11:15'),
    [TP + '1Cr%209%3A14%3B%20Ne%2011%3A15']);
  popupCase('PJ4', "popupr('perché', 'C.E.I.', 'Giosuè')", f => { f.popupr('perché', 'C.E.I.', 'Giosuè'); f.popupr('abba'); },
    [RP + 'perch%C3%A9&versione=C.E.I.&brano=Giosu%C3%A8', RP + 'abba']);
  // The URL built by popup() opens the right passage.
  T('PJ5', 'popup.js: the URL of popup() opens Giosuè 1:1', '/testop.php?riferimento=Giosu%C3%A8%201%3A1',
    p => all(isUtf8(p), expect(title(p.text) === 'Giosuè 1:1', 'title: ' + title(p.text))));
  T('PJ6', 'popup.js: the URL of popupr() finds perché in Giosuè', '/ricercap.php?frase=perch%C3%A9&versione=Nuova%20Riveduta&brano=Giosu%C3%A8',
    p => all(isUtf8(p), expect(searchPage(p.text).h3 === 'in Giosuè (Nuova Riveduta)', 'h3: ' + searchPage(p.text).h3)));

  // --- tabella_var.php: the reference of testo.php and testop.php -------------
  // It now turns a Latin-1 reference (Berea's escape(), old links, also those made by
  // the old Latin-1 home pages with homepage=s) into UTF-8. Checked: title, search box, "Indirizzo di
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
  reference('R2', 'testo: Latin-1, old home page link (homepage=s is ignored)', '/testo.php?riferimento=Giosu%E8+1&homepage=s',
    {...giosue1, title: 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', box: 'Giosu&egrave; 1', link: '/testo.php?riferimento=Giosu%C3%A8+1' + NR});
  reference('R3', 'testo: UTF-8 reference (normal link)', '/testo.php?riferimento=Giosu%C3%A8+1',
    {...giosue1, title: 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', box: 'Giosu&egrave; 1', link: '/testo.php?riferimento=Giosu%C3%A8+1' + NR});
  reference('R4', 'testo: UTF-8 with homepage=s (ignored)', '/testo.php?riferimento=Giosu%C3%A8+1&homepage=s',
    {...giosue1, title: 'La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)', box: 'Giosu&egrave; 1', link: '/testo.php?riferimento=Giosu%C3%A8+1' + NR});
  reference('R5', 'testo: ASCII reference (unchanged)', '/testo.php?riferimento=Giovanni+3:16',
    {title: 'La Sacra Bibbia - Giovanni 3:16 (Nuova Riveduta)', h1: ['Giovanni 3:16'], box: 'Giovanni 3:16',
     link: '/testo.php?riferimento=Giovanni+3%3A16' + NR, app: 'w1=bible&t1=local%3Anr&v1=JN3_16'});
  reference('R6', 'testo: ASCII with homepage=s (ignored, unchanged)', '/testo.php?riferimento=Giovanni+3:16&homepage=s',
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
  // The box printed the reference after a second urldecode(): "+" became a space.
  // PHP has already decoded the request, so the box shows the reference as received.
  reference('R20', 'testo: the box keeps a "+" (no second urldecode)', '/testo.php?riferimento=Giovanni+3%3A16%2B17',
    {box: 'Giovanni 3:16+17'});

  // --- Search (ricerca.php, ricercap.php -> ricfrase.php) --------------------
  // The word index (Parole, Radici) is UTF-8; the search used to query it in Latin-1,
  // so no accented word was found. The database ignores accents and case, like the
  // live site: "perche" also finds "perché". Expected counts for accented words are
  // those of www.laparola.net. The ASCII searches must not change.
  // These tests do not check that the page is valid UTF-8: the phrase in the title,
  // description and heading is still Latin-1 in some cases (next change).
  const searchFields = html => ({
    count: +((html.match(/Questa espressione appare in (\d+) versett/) || [, 0])[1]),
    first: h1s(html).slice(0, 3),
  });
  const search = (id, what, path, count, first) => T(id, what, path, p => {
    const got = searchFields(p.text);
    return all(expect(got.count === count, `found in ${got.count} verses, not ${count}`),
      first && expect(JSON.stringify(got.first.slice(0, first.length)) === JSON.stringify(first), 'first results: ' + JSON.stringify(got.first)));
  });
  search('S1', 'search: amore (unchanged)', '/ricerca.php?frase=amore', 223, ['Genesi 12:16', 'Genesi 18:24', 'Genesi 18:29']);
  search('S2', 'search: Gerico in Gs (unchanged)', '/ricerca.php?frase=Gerico&brano=Gs', 26, ['Giosuè 2:1', 'Giosuè 2:2', 'Giosuè 2:3']);
  search('S3', 'search: *amor, words starting with (unchanged)', '/ricerca.php?frase=*amor', 328, ['Genesi 10:16', 'Genesi 12:13', 'Genesi 12:16']);
  search('S4', 'search: #mor, words containing (unchanged)', '/ricerca.php?frase=%23mor', 2032, ['Genesi 2:17', 'Genesi 3:3', 'Genesi 3:4']);
  search('S5', 'search: /amare, root (unchanged)', '/ricerca.php?frase=/amare', 577, ['Genesi 12:13', 'Genesi 12:16', 'Genesi 18:24']);
  search('S6', 'search: \\amato, root of a word (unchanged)', '/ricerca.php?frase=%5Camato', 577, ['Genesi 12:13', 'Genesi 12:16', 'Genesi 18:24']);
  search('S7', 'search: amore|pace (unchanged)', '/ricerca.php?frase=amore%7Cpace', 493, ['Genesi 12:16', 'Genesi 15:15', 'Genesi 18:24']);
  search('S8', 'search: amore pace (unchanged)', '/ricerca.php?frase=amore+pace', 10, ['Salmi 122:8', 'Isaia 38:17', 'Isaia 54:10']);
  search('S9', 'search: amore ~odio (unchanged)', '/ricerca.php?frase=amore~odio', 218, ['Genesi 12:16', 'Genesi 18:24', 'Genesi 18:29']);
  search('S10', 'search: (amore|pace) dio (unchanged)', '/ricerca.php?frase=(amore%7Cpace)+dio', 100, ['Genesi 26:24', 'Genesi 43:23', 'Genesi 44:17']);
  search('S11', 'search: perche, no accent (unchanged)', '/ricerca.php?frase=perche', 3307, ['Genesi 2:3', 'Genesi 2:5', 'Genesi 2:15']);
  search('S12', 'search: e (unchanged)', '/ricerca.php?frase=e', 21346, ['Genesi 1:1', 'Genesi 1:2', 'Genesi 1:3']);
  search('S13', 'search: *perch (unchanged)', '/ricerca.php?frase=*perch', 3307, ['Genesi 2:3', 'Genesi 2:5', 'Genesi 2:15']);
  search('S14', 'search: perché (UTF-8)', '/ricerca.php?frase=perch%C3%A9', 3307, ['Genesi 2:3', 'Genesi 2:5', 'Genesi 2:15']);
  search('S15', 'search: perché from the home page (Latin-1)', '/ricerca.php?frase=perch%E9&homepage=s', 3307, ['Genesi 2:3', 'Genesi 2:5', 'Genesi 2:15']);
  search('S16', 'search: perché with utf8=1', '/ricerca.php?frase=perch%C3%A9&utf8=1', 3307, ['Genesi 2:3', 'Genesi 2:5', 'Genesi 2:15']);
  search('S17', 'search: più', '/ricerca.php?frase=pi%C3%B9', 1350, ['Genesi 3:1', 'Genesi 4:12']);
  search('S18', 'search: Mosè', '/ricerca.php?frase=Mos%C3%A8', 806, ['Esodo 2:10', 'Esodo 2:11']);
  search('S19', 'search: è (same as e: accents ignored)', '/ricerca.php?frase=%C3%A8', 21346, ['Genesi 1:1', 'Genesi 1:2', 'Genesi 1:3']);
  search('S20', 'search: Mosè Aaronne', '/ricerca.php?frase=Mos%C3%A8+Aaronne', 148, ['Esodo 4:14', 'Esodo 4:27']);
  search('S21', 'search: Gerico|Mosè in Gs', '/ricerca.php?frase=Gerico%7CMos%C3%A8&brano=Gs', 77, ['Giosuè 1:1', 'Giosuè 1:2']);
  search('S22', 'search popup (ricercap): amore (unchanged)', '/ricercap.php?frase=amore', 223, ['Genesi 12:16', 'Genesi 18:24', 'Genesi 18:29']);
  search('S23', 'search popup (ricercap): perché', '/ricercap.php?frase=perch%C3%A9', 3307, ['Genesi 2:3', 'Genesi 2:5', 'Genesi 2:15']);

  // --- Search page text (ricerca.php, ricercap.php, ricercam.php, inserire_ricerca.php) --
  // The phrase and passage are UTF-8 everywhere now (tabella_var.php, ricercam.php and
  // inserire_ricerca.php convert the Latin-1 ones when they read them): the page is valid
  // UTF-8 and shows "perché" and "Giosuè" in the title, description, headings and boxes.
  const searchPage = html => ({
    title: title(html), descr: field(html, /name="description" content="([^",]*)/),
    h2: plain(field(html, /<h2[^>]*>([\s\S]*?)<\/h2>/) || ''), h3: plain(field(html, /<h3[^>]*>([\s\S]*?)<\/h3>/) || ''),
    boxes: [...html.matchAll(/<input[^>]*name="(?:frase|brano)"[^>]*value="([^"]*)"/g)].map(m => plain(m[1])),
    count: +((html.match(/Questa espressione appare in (\d+) versett/) || [, 0])[1]),
  });
  // want: the fields to check, e.g. {title: 'perché', count: 3307}
  const searchText = (id, what, path, want) => T(id, what, path, p => {
    const got = searchPage(p.text);
    return all(isUtf8(p), noReplacement(p), ...Object.keys(want).map(k =>
      expect(JSON.stringify(got[k]) === JSON.stringify(want[k]), `${k}: ${JSON.stringify(got[k])}`)));
  });
  const perche = {h2: 'perché', count: 3307};
  searchText('Q1', 'search page: perché', '/ricerca.php?frase=perch%C3%A9',
    {...perche, title: 'La Sacra Bibbia - perché', descr: 'perché', boxes: ['perché', '']});
  searchText('Q2', 'search page: perché from the home page (Latin-1)', '/ricerca.php?frase=perch%E9&homepage=s',
    {...perche, title: 'La Sacra Bibbia - perché', descr: 'perché', boxes: ['perché', '']});
  searchText('Q3', 'search page: perché, old Latin-1 link', '/ricerca.php?frase=perch%E9',
    {...perche, title: 'La Sacra Bibbia - perché', descr: 'perché', boxes: ['perché', '']});
  searchText('Q4', 'search page: PERCHÉ (capitals)', '/ricerca.php?frase=PERCH%C3%89', {h2: 'PERCHÉ', count: 3307});
  searchText('Q5', 'search page: Gerico in Giosuè', '/ricerca.php?frase=Gerico&brano=Giosu%C3%A8',
    {h2: 'Gerico', h3: 'in Giosuè (Nuova Riveduta)', boxes: ['Gerico', 'Giosuè'], count: 26});
  searchText('Q6', 'search page: Gerico in Giosuè (Latin-1, old link)', '/ricerca.php?frase=Gerico&brano=Giosu%E8',
    {h2: 'Gerico', h3: 'in Giosuè (Nuova Riveduta)', boxes: ['Gerico', 'Giosuè'], count: 26});
  searchText('Q7', 'search page: Gerico in Giosuè (Latin-1, home page)', '/ricerca.php?frase=Gerico&brano=Giosu%E8&homepage=s',
    {h2: 'Gerico', h3: 'in Giosuè (Nuova Riveduta)', boxes: ['Gerico', 'Giosuè'], count: 26});
  searchText('Q8', 'search page: perché in Giosuè', '/ricerca.php?frase=perch%C3%A9&brano=Giosu%C3%A8',
    {h2: 'perché', h3: 'in Giosuè (Nuova Riveduta)', boxes: ['perché', 'Giosuè']});
  searchText('Q9', 'search page: amore (unchanged)', '/ricerca.php?frase=amore',
    {title: 'La Sacra Bibbia - amore', descr: 'amore', h2: 'amore', boxes: ['amore', ''], count: 223});
  searchText('Q10', 'search popup (ricercap): perché', '/ricercap.php?frase=perch%C3%A9', {title: 'perché', ...perche});
  searchText('Q11', 'search popup (ricercap): perché in Giosuè', '/ricercap.php?frase=perch%C3%A9&brano=Giosu%C3%A8',
    {title: 'perché', h2: 'perché', h3: 'in Giosuè (Nuova Riveduta)'});
  searchText('Q12', 'search popup (ricercap): perché, Latin-1', '/ricercap.php?frase=perch%E9', {title: 'perché', ...perche});
  searchText('Q13', 'mobile search (ricercam): perché', '/ricercam.php?frase=perch%C3%A9', {title: 'La Sacra Bibbia - perché', ...perche});
  searchText('Q14', 'mobile search (ricercam): perché, Latin-1', '/ricercam.php?frase=perch%E9',
    {title: 'La Sacra Bibbia - perché', ...perche, boxes: ['perché', '']});
  searchText('Q15', 'mobile search (ricercam): Gerico in Giosuè', '/ricercam.php?frase=Gerico&brano=Giosu%C3%A8',
    {h2: 'Gerico', h3: 'in Giosuè (Nuova Riveduta)', boxes: ['Gerico', 'Giosuè'], count: 26});
  searchText('Q16', 'inserire_ricerca: perché', '/inserire_ricerca.php?frase=perch%C3%A9', perche);
  searchText('Q17', 'inserire_ricerca: perché, Latin-1', '/inserire_ricerca.php?frase=perch%E9', perche);
  // The phrase parser reads whole characters: an unknown one is shown whole in the error.
  T('Q18', 'search: l’uomo (curly apostrophe): error names the character', '/ricerca.php?frase=l%E2%80%99uomo',
    p => all(isUtf8(p), expect(plain(p.text).includes("Non riconosco il carattere '’'"), 'no error naming ’')));
  T('Q19', "search: l'uomo (unchanged)", '/ricerca.php?frase=l%27uomo',
    p => expect(!/Errore di sintassi/.test(p.text), 'syntax error'));
  searchText('Q20', 'search: città', '/ricerca.php?frase=citt%C3%A0', {h2: 'città'});
  T('Q21', 'search: città is found', '/ricerca.php?frase=citt%C3%A0',
    p => expect(searchPage(p.text).count > 0, 'not found'));

  // --- The reference parser (vistesto.php) works on UTF-8 ------------------------
  // Capitals with accents, and the pages that read the reference directly (testom,
  // wiki, wikip, inserire_testo, testojsonp): an old Latin-1 link ("Giosu%E8") is
  // converted when the page reads it, so the title and boxes are UTF-8 too.
  const refPage = (id, what, path, h1, verses) => T(id, what, path, p => {
    const got = h1s(p.text);
    return all(isUtf8(p), noReplacement(p), expect(got[0] === h1, 'first heading: ' + JSON.stringify(got[0])),
      verses !== undefined && expect(verseNumbers(p.text) === verses, `${verseNumbers(p.text)} verse numbers, not ${verses}`));
  });
  refPage('U1', 'testo: GIOSUÈ 1:1 (capitals)', '/testo.php?riferimento=GIOSU%C3%88%201%3A1', 'Giosuè 1:1');
  refPage('U2', 'testo: giosuè1:1 (no space)', '/testo.php?riferimento=giosu%C3%A81%3A1', 'Giosuè 1:1');
  refPage('U3', 'testo: Giosuè.1 (unchanged)', '/testo.php?riferimento=Giosu%C3%A8.1', 'Giosuè 1', 18);
  refPage('U4', 'testo: Gv 3:16–18 (dash, unchanged)', '/testo.php?riferimento=Gv%203%3A16%E2%80%9318', 'Giovanni 3:16');
  for (const [i, pg] of ['testom', 'wiki', 'wikip', 'inserire_testo'].entries()) {
    refPage('U' + (5 + 2 * i), pg + ': Giosuè 1:1-2', `/${pg}.php?riferimento=Giosu%C3%A8%201%3A1-2`, 'Giosuè 1:1-2');
    refPage('U' + (6 + 2 * i), pg + ': Giosuè 1:1-2, old Latin-1 link', `/${pg}.php?riferimento=Giosu%E8%201%3A1-2`, 'Giosuè 1:1-2');
  }
  T('U13', 'testom: title and box of an old Latin-1 link', '/testom.php?riferimento=Giosu%E8%201%3A1-2',
    p => all(isUtf8(p), expect(title(p.text) === 'La Sacra Bibbia - Giosuè 1:1-2', 'title: ' + title(p.text))));
  T('U14', 'testojsonp: Giosuè 1:1-2, old Latin-1 link', '/testojsonp.php?cb=f&riferimento=Giosu%E8%201%3A1-2',
    p => all(isUtf8(p), expect(p.text.startsWith('f(') && p.text.includes('Giosu'), 'not a JSONP answer with the passage')));

  // --- Pages that declared iso-8859-1 in their <meta> ---------------------------
  // The home pages and the static pages of nomi/AG are served without a charset in
  // the HTTP header, so the browser follows their <meta>: it must say utf-8, and the
  // page must be valid UTF-8. The PHP pages already had a UTF-8 header; their <meta>
  // said iso-8859-1 and now agrees with it.
  const metaCharset = html => ((html.match(/<meta[^>]*charset=["']?([\w-]+)/i) || [, ''])[1]).toLowerCase();
  const declaresUtf8 = (id, what, path, text) => T(id, what, path, p => all(isUtf8(p), noReplacement(p),
    expect(metaCharset(p.text) === 'utf-8', 'meta charset: ' + metaCharset(p.text)),
    text && expect(plain(p.text).includes(text) || p.text.includes(text), `no "${text}"`)));   // text, or in an attribute
  declaresUtf8('H1', 'home page /', '/');
  declaresUtf8('H2', 'home page index.html', '/index.html');
  declaresUtf8('H3', 'home page default.htm', '/default.htm');
  declaresUtf8('H4', 'home page default.html', '/default.html');
  declaresUtf8('H5', 'home page bibbia1.html', '/bibbia1.html');
  declaresUtf8('H6', 'home page english.html', '/english.html');
  T('H7', 'home page: the forms no longer send homepage=s', '/',
    p => expect(!/name="homepage"/.test(p.text), 'the page still has the homepage field'));
  // Links made by the home page form before homepage was removed: UTF-8 with homepage=s.
  // The parameter is now ignored, so they must keep working.
  searchText('H8', 'search: old home page link, UTF-8 with homepage=s', '/ricerca.php?frase=perch%C3%A9&homepage=s',
    {h2: 'perché', count: 3307, boxes: ['perché', '']});
  T('H9', 'testo: old home page link, UTF-8 with homepage=s', '/testo.php?riferimento=Giosu%C3%A8+1&homepage=s',
    p => all(isUtf8(p), expect(h1s(p.text)[0] === 'Giosuè 1', 'first heading: ' + h1s(p.text)[0])));
  declaresUtf8('H10', 'nomi/AG: Saul3.html (was Latin-1)', '/nomi/AG/img/nomi/Saul3.html', 'tribù');
  declaresUtf8('H11', 'nomi/AG: Zaccaria2.html (was Latin-1)', '/nomi/AG/img/nomi/Zaccaria2.html', 'tribù');
  declaresUtf8('H12', 'nomi/AG: Amalec.html (was Latin-1)', '/nomi/AG/img/nomi/Amalec.html');
  declaresUtf8('H13', 'nomi/AG: M001.htm (was UTF-8 labelled Latin-1)', '/nomi/AG/img/M001.htm', 'alt="Vai giù"');
  declaresUtf8('H14', 'nomi/AG: index.htm', '/nomi/AG/index.htm');
  declaresUtf8('H15', 'nomi/AG: Abramo.html (ASCII)', '/nomi/AG/img/nomi/Abramo.html');
  for (const [i, pg] of ['testop.php?riferimento=Giosu%C3%A8+1', 'testom.php?riferimento=Giosu%C3%A8+1', 'ricercap.php?frase=amore',
      'ricercam.php?frase=amore', 'inserisci_testo.php', 'program/index.php', 'program/addins.php', 'program/video.php',
      'program/videotemplate.php', 'program/video_tutorial.php'].entries())
    declaresUtf8('H' + (16 + i), 'meta charset of ' + pg.split('?')[0], '/' + pg);

  // --- Dictionary of names (nomi/nomi.php) -------------------------------------
  const nameFields = html => ({
    h1: h1s(html)[0], descr: field(html, /<\/h1><p>([^<]{0,40})/),
    links: [...html.matchAll(/<a href="\/nomi\/nomi\.php\?nome=([^"]*)">([^<]*)<\/a>/g)].map(m => m[1] + ' ' + m[2]),
  });
  const name = (id, what, path, check) => T(id, what, path, p => all(isUtf8(p), noReplacement(p), check(nameFields(p.text))));
  const belzebu = f => all(expect(f.h1 === 'Belzebù', 'heading: ' + f.h1),
    expect(f.descr === 'La traduzione greca di Baal-Zebub, il di', 'description: ' + f.descr));   // first 40 characters
  name('N1', 'names: Belzebù (UTF-8)', '/nomi/nomi.php?nome=Belzeb%C3%B9', belzebu);
  name('N2', 'names: Belzebù (old Latin-1 link)', '/nomi/nomi.php?nome=Belzeb%F9', belzebu);
  name('N3', 'names: Belzeb, start of the name (unchanged)', '/nomi/nomi.php?nome=Belzeb', belzebu);
  name('N4', 'names: Abaddon (unchanged)', '/nomi/nomi.php?nome=Abaddon',
    f => all(expect(f.h1 === 'Abaddon', 'heading: ' + f.h1), expect(f.descr === "L'angelo satanico dell'abisso (Ap 9:11).", 'description: ' + f.descr)));
  name('N5', 'names: list for Bel, link to Belzebù', '/nomi/nomi.php?nome=Bel',
    f => all(expect(f.h1 === 'Bel', 'heading: ' + f.h1),
      expect(JSON.stringify(f.links.slice(0, 3)) === JSON.stringify(['Bela Bela', 'Belbaim Belbaim', 'Beliar Beliar']), 'first links: ' + JSON.stringify(f.links.slice(0, 3))),
      expect(f.links.includes('Belzeb%C3%B9 Belzebù'), 'no link "Belzeb%C3%B9 Belzebù": ' + JSON.stringify(f.links.filter(l => l.startsWith('Belz'))))));
  name('N6', 'names: initial Belz (unchanged)', '/nomi/nomi.php?i=1&nome=Belz', belzebu);
  // The name was decoded a second time with urldecode() before the query, so a quote
  // sent as %2522 reached the SQL ("SQL syntax" Fatal error). Now it stays "%22".
  name('N7', 'names: no second urldecode (a quote sent as %2522)', '/nomi/nomi.php?nome=Bel%2522',
    f => all(expect(f.h1 === 'Bel%22', 'heading: ' + f.h1)));
  T('N8', 'names: no SQL error with %2522', '/nomi/nomi.php?nome=Bel%2522',
    p => expect(!/Fatal error|SQL syntax/.test(p.text), 'the page shows a PHP or SQL error'));

  // --- run -------------------------------------------------------------------
  const results = [];
  for (const t of tests) {
    let result, problem = '';
    phpErrors = [];
    try {
      const p = await load(t.path);
      problem = p.status !== 200 ? 'HTTP ' + p.status : await t.check(p);
    } catch (e) { problem = 'error: ' + e.message; }
    result = problem === 'NEEDS DATA' ? 'NEEDS DATA' : problem || phpErrors.length ? 'FAIL' : 'PASS';
    problem = [problem === 'NEEDS DATA' ? '' : problem, ...phpErrors].filter(Boolean).join('; ');
    results.push({test: t.id, what: t.what, result, problem, url: BASE + t.path});
  }
  const count = r => results.filter(x => x.result === r).length;
  console.table(results);
  console.log(`UTF-8 tests on ${BASE}: ${count('PASS')} PASS, ${count('FAIL')} FAIL, ${count('NEEDS DATA')} NEEDS DATA`);
  return results;
})();
