# UTF-8 conversion: tests to run in the browser

For the four files converted by hand from Latin-1 to UTF-8: `greco/font.php`,
`testojsonp.php`, `greco/parola.php` and `vistesto.php` (which shows the Bible
text on `testo.php` and on the other pages listed below), for the Berea script
(`berea.js`), for `popup.js` and for the reference of `testo.php` and `testop.php`
(`tabella_var.php`), which now accepts Latin-1 references, and for the search,
the reference parser and the dictionary of names, which now work in UTF-8.

Run them after the commit is deployed. The links point to the pipeline site;
for another copy of the site, change the address.

## Fastest: run every test at once

1. Open https://laparola-pipeline.mpero.net/ (or any page of the site to test).
2. Open the console: F12, tab "Console".
3. Paste the whole content of `browser-tests.js` and press Enter
   (Firefox may ask you to type `allow pasting` first).

It runs the 163 tests below and prints a table with PASS, FAIL or NEEDS DATA
(the test needs database tables that are not imported on that site), then a
summary line. The tests below have the same IDs, to check a single one by hand.

Every page a test loads (also the pages a test opens from a link, as in R19) is
checked for PHP errors: a `Fatal error`, `Parse error`, `Warning`, `Notice` or
`Deprecated` makes the test FAIL, and the problem column gives the message, the
file and line, and the page. A NEEDS DATA test stays NEEDS DATA but still shows them.

Before the deploy, on the old code, 6 tests fail: F1, F2, P1, P2, V14, V23 (the
problems this conversion fixes) and P5 needs the Greek data. After the deploy,
all should pass except P5 until the Greek tables are imported.

The Berea and reference tests (B, R) were added with the fix for Latin-1
references. Before that fix is deployed, 18 of them fail: B3, B5–B8, R1–R4, R7–R10,
R13–R16, R19. The other R tests check cases that must not change.

The search, parser and names tests (S, Q, U, N) were added with the UTF-8 parsers.
On the code before them, 33 fail: S14–S21, S23, N1, N2, N5, Q1–Q4, Q6, Q8, Q10–Q18,
Q20, Q21, U6, U8, U10, U13. The others check cases that must not change.

The H tests were added when the pages that declared `iso-8859-1` moved to UTF-8.
On the code before, all fail except H7 and H9.

The popup.js tests (PJ) were added with its fix: on the code before, PJ1–PJ4 fail.

R20, N7 and N8 were added when the second `urldecode()` was removed from
`tabella.php` and `nomi/nomi.php`: on the code before, all three fail.

## Checking one page by hand

**Is the page valid UTF-8?** Open the page, paste this in the console:

```js
fetch(location.href).then(r => r.arrayBuffer()).then(b => {
  try { new TextDecoder('utf-8', {fatal: true}).decode(b); console.log('OK: valid UTF-8'); }
  catch (e) { console.log('FAIL: NOT valid UTF-8'); }
});
```

**Broken accents** look like `�` (a byte that is not UTF-8) or `Ã¨`, `Ã©`
(UTF-8 read twice). Search the page and the source (Ctrl+U) with Ctrl+F.

---

## greco/font.php

What changed: three `é`/`è` were Latin-1. Two are in PHP comments. The third is
in an HTML comment (`<!-- da fare da canc se capo.php è inserito -->`) that is
sent to the browser: it was the only byte that made this page invalid UTF-8.
The rest of the file (the Greek) was already UTF-8 and is unchanged.

| ID | Open | Check | Expected | Before |
|---|---|---|---|---|
| F1 | [font.php](https://laparola-pipeline.mpero.net/greco/font.php?greco_lingua=en) | console check | `OK: valid UTF-8` | `FAIL` |
| F2 | same | source (Ctrl+U), search `da canc` | `<!-- da fare da canc se capo.php è inserito -->` | `capo.php � inserito` |
| F3 | same | the table of fonts | heading "How to see the Greek letters"; each row shows `βίβλος γενέσεως Ἰησοῦ Χριστοῦ` in Greek letters with accents (boxes only for fonts you don't have) | same |
| F4 | [font.php in Italian](https://laparola-pipeline.mpero.net/greco/font.php?greco_lingua=it) | tab title | "La Sacra Bibbia - Manoscritti del Nuovo Testamento - Font" | same |
| F5 | [with greco_fontuni=`<b>Cardo</b>`](https://laparola-pipeline.mpero.net/greco/font.php?greco_lingua=en&greco_fontuni=%3Cb%3ECardo%3C/b%3E) | source, search `font-family:` | `font-family: bCardo/b,Galatia SIL,...` (`<` `>` removed, line 4) | same |

## testojsonp.php

What changed: two `é` in comments, and `«` `»` in the replacement on line 28.
The text that reaches line 28 already uses `&laquo;`/`&raquo;`, so the output
is the same as before. The page returns JSONP (`f({"Testo":"..."});`), shown as plain text.

| ID | Open | Expected | Before |
|---|---|---|---|
| J1 | [Giovanni 3:16](https://laparola-pipeline.mpero.net/testojsonp.php?cb=f&riferimento=Giovanni+3:16) | starts with `f({"Testo":"<!-- RESULT LIST START -->`, ends with `"});`, contains `<h1>Giovanni 3:16</h1>`; console check `OK` | same |
| J2 | [Giosuè 1:1-9](https://laparola-pipeline.mpero.net/testojsonp.php?cb=f&riferimento=Giosu%C3%A8+1:1-9) | contains `<h1>Giosu&egrave; 1:1-9</h1>` and `&laquo;`; no `«`, `»`, `Ã`, `�` as characters | same |
| J3 | [callback `<b>f`](https://laparola-pipeline.mpero.net/testojsonp.php?cb=%3Cb%3Ef&riferimento=Giovanni+3:16) | starts with `bf({"Testo":` (`<` `>` removed, line 23) | same |

## greco/parola.php

What changed: an `è` and a `ù` in a comment, and the default word (line 14).
The default, shown when no word is given, was `"aßßa"`: the word Abba written for
an old Greek font, where `ß` is shown as β. On a UTF-8 page it appeared as
`a��a` and it never matched the Greek vocabulary (`GVocab.Radice` is UTF-8 Greek).
It is now `αββα`, the same word as in the vocabulary data.

| ID | Open | Expected | Before |
|---|---|---|---|
| P1 | [parola.php, no word](https://laparola-pipeline.mpero.net/greco/parola.php?greco_lingua=en) | tab title "Greek New Testament - αββα"; heading "αββα in the New Testament"; console check `OK` | `a��a`; `FAIL` |
| P2 | [parola.php, no word, Italian](https://laparola-pipeline.mpero.net/greco/parola.php?greco_lingua=it) | tab title "La Sacra Bibbia - Nuovo Testamento greco - αββα"; heading "αββα nel Nuovo Testamento" | `a��a` |
| P3 | [word Ἀαρών](https://laparola-pipeline.mpero.net/greco/parola.php?greco_lingua=en&p=%E1%BC%88%CE%B1%CF%81%E1%BD%BD%CE%BD) | heading "Ἀαρών in the New Testament" | same |
| P4 | [word `<b>αββα`](https://laparola-pipeline.mpero.net/greco/parola.php?greco_lingua=en&p=%3Cb%3E%CE%B1%CE%B2%CE%B2%CE%B1) | heading "bαββα in the New Testament" (`<` `>` removed) | same |
| P5 | P1 link | below the heading: "Definitions", "Thayer" with `Abba = "father"` | needs the Greek tables (`import-tool.sh ntmss`); until then the page shows `Table '...GVocab' doesn't exist` |

## vistesto.php

What changed: comments, and three replacements that now look for UTF-8 characters:
`§` → `@` in the verse text (line 422), and `«` `»` `î` → entities (lines 577, 797).
The database returns UTF-8, so the old Latin-1 forms never matched it.
Everything else must look exactly as before.

### Through testo.php (the main Bible page)

| ID | Open | Expected | Before |
|---|---|---|---|
| V1 | [testo.php, no reference](https://laparola-pipeline.mpero.net/testo.php) | heading "Genesi 1:1"; "Nel principio Dio creò i cieli e la terra" | same |
| V2 | [Giovanni 3:16](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giovanni+3:16) | heading "Giovanni 3:16"; "Perché Dio ha tanto amato il mondo…" | same |
| V3 | [Giosuè 1](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%C3%A8+1) | tab title "La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)"; heading "Giosuè 1"; 18 verses; "il SIGNORE parlò a Giosuè, figlio di Nun" | same |
| V4 | [Giosue 1](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosue+1) (no accent) | heading "Giosuè 1"; 18 verses | same |
| V5 | [Giosu%E8 1](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%E8+1) (old Latin-1 link) | heading "Giosuè 1"; 18 verses (the title is checked by R1) | same |
| V6 | [Gs 1:1-3](https://laparola-pipeline.mpero.net/testo.php?riferimento=Gs+1:1-3) (abbreviation) | heading "Giosuè 1:1-3"; 3 verses | same |
| V7 | [Gv 3,16-18](https://laparola-pipeline.mpero.net/testo.php?riferimento=Gv+3,16-18) (comma format) | heading "Giovanni 3,16-18"; 3 verses | same |
| V8 | [Matteo 5:1-3](https://laparola-pipeline.mpero.net/testo.php?riferimento=Matteo+5:1-3) | section titles "Il sermone sul monte" and "Le beatitudini"; "«Beati i poveri in spirito, perché di loro è il regno dei cieli" with « » | same |
| V9 | [Matteo 5:3 in two versions](https://laparola-pipeline.mpero.net/testo.php?riferimento=Matteo+5:3&versioni[]=Nuova+Riveduta&versioni[]=C.E.I.) | two columns: "…perché di loro è il regno dei cieli" (Nuova Riveduta) and "…perché di essi è il regno dei cieli" (C.E.I.) | same |
| V10 | [Romani 8:28; Giovanni 3:16](https://laparola-pipeline.mpero.net/testo.php?riferimento=Romani+8:28;+Giovanni+3:16) | two headings: "Romani 8:28", "Giovanni 3:16" | same |
| V11 | [Salmi 23](https://laparola-pipeline.mpero.net/testo.php?riferimento=Salmi+23) (whole chapter) | heading "Salmi 23"; 6 verses | same |
| V12 | [Matteo 1:1, commentary](https://laparola-pipeline.mpero.net/testo.php?riferimento=Matteo+1:1&versioni[]=Commentario) | "Matteo, di nome Levi, prima della sua conversione…" | same |
| V13 | [Giovanni 99:1](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giovanni+99:1) | "Non ci sono versetti che hanno questo riferimento." | same |
| V14 | [«Giovanni 3:16»](https://laparola-pipeline.mpero.net/testo.php?riferimento=%C2%ABGiovanni+3:16%C2%BB) (reference in quotation marks) | "Non capisco il riferimento «Giovanni 3:16»." | "Non capisco il riferimento �«Giovanni 3:16�»." |

For every V test: no `�` or `Ã` on the page, and the console check says `OK`.

### Through the other pages that use vistesto.php

| ID | Open | Expected | Before |
|---|---|---|---|
| V15 | [testom.php](https://laparola-pipeline.mpero.net/testom.php?riferimento=Giosu%C3%A8+1:1-2) | heading "Giosuè 1:1-2", 2 verses | same |
| V16 | [wiki.php](https://laparola-pipeline.mpero.net/wiki.php?riferimento=Giosu%C3%A8+1:1-2) | 5 headings "Giosuè 1:1-2", one per version | same |
| V17 | [wikip.php](https://laparola-pipeline.mpero.net/wikip.php?riferimento=Giosu%C3%A8+1:1-2) | heading "Giosuè 1:1-2" | same |
| V18 | [testop.php](https://laparola-pipeline.mpero.net/testop.php?riferimento=Giosu%C3%A8+1:1-2) | heading "Giosuè 1:1-2" | same |
| V19 | [inserire_testo.php](https://laparola-pipeline.mpero.net/inserire_testo.php?riferimento=Giosu%C3%A8+1:1-2) | heading "Giosuè 1:1-2" (a fragment, no page layout) | same |
| V20 | [letoggi.php, 1 January](https://laparola-pipeline.mpero.net/letoggi.php?ogiorno=1&omese=1) | headings "Lettura del giorno", "Genesi 1", "Giobbe 1:1-12", "Isaia 1:1-15", "Matteo 1" | same |
| V21 | [letoggijs.php](https://laparola-pipeline.mpero.net/letoggijs.php) | today's readings, with headings; no `�` or `Ã` | same |
| V22 | [js.php, Giosuè 1:1-2](https://laparola-pipeline.mpero.net/js.php?q=%7B%22riferimento%22%3A%22Giosu%C3%A8%201%3A1-2%22%2C%22versione%22%3A%22Nuova%20Riveduta%22%7D) | a JSON string (the browser may show it formatted) containing `<h1>Giosu&egrave; 1:1-2</h1>` | same |
| V23 | [js.php, «Giovanni 3:16»](https://laparola-pipeline.mpero.net/js.php?q=%7B%22riferimento%22%3A%22%C2%ABGiovanni%203%3A16%C2%BB%22%2C%22versione%22%3A%22Nuova%20Riveduta%22%7D) | a JSON string with "Non capisco il riferimento &laquo;Giovanni 3:16&raquo;." | empty page: `json_encode()` failed on the invalid byte |

`testojsonp.php` (J1–J3 above) also uses vistesto.php.

## Berea (berea.js)

Other websites embed `berea.js` (see `berea.php`): it finds Bible references in
their pages and shows the passage, from `testojsonp.php` (popup in the page) or
`testop.php` (popup window). It builds those URLs with the old JavaScript
function `escape()`, which is not UTF-8:

| Text | `escape()` (what Berea sends) | UTF-8 (`encodeURIComponent()`) |
|---|---|---|
| Giosuè 1:1 | `Giosu%E8%201%3A1` (Latin-1 byte) | `Giosu%C3%A8%201%3A1` |

The fix is in two places: the script uses `encodeURIComponent()` (B5–B8), and
`testop.php` still accepts `escape()` links (B3), because copies of the old script
on other websites keep sending them (see "Reference of testo.php and testop.php").

| ID | Open | Expected | Before the fix |
|---|---|---|---|
| B1 | [testojsonp.php, as Berea calls it](https://laparola-pipeline.mpero.net/testojsonp.php?cb=scriptCallback&riferimento=Giosu%E8%201%3A1) | starts with `scriptCallback({"Testo":`, contains `<h1>Giosu&egrave; 1:1</h1>`; console check `OK` | passes |
| B2 | [testop.php, as Berea calls it](https://laparola-pipeline.mpero.net/testop.php?riferimento=Giosu%E8%201%3A1) | heading "Giosuè 1:1"; "il SIGNORE parlò a Giosuè, figlio di Nun" | passes |
| B3 | same as B2 | tab title "Giosuè 1:1"; console check `OK` | **fails**: title "Giosu� 1:1", page not valid UTF-8 (`testop.php` prints the reference as received) |
| B4 | [testop.php, UTF-8 link](https://laparola-pipeline.mpero.net/testop.php?riferimento=Giosu%C3%A8%201%3A1) | tab title "Giosuè 1:1"; heading "Giosuè 1:1" (what a fixed Berea would get) | passes |
| B5 | [berea.js](https://laparola-pipeline.mpero.net/berea.js) (packed: the file other sites load) | builds the URLs with `encodeURIComponent()`, no `escape()` | **fails**: `escape(a)` twice |
| B6 | [berea_codice.js](https://laparola-pipeline.mpero.net/berea_codice.js) (readable source of berea.js), lines 44 and 193 | same as B5 | **fails**: `escape(riferimento)` |
| B7 | berea.js | its `testoBrano("Giosuè 1:1")` and `popupRif("Giosuè 1:1")` build `…testojsonp.php?cb=scriptCallback&riferimento=Giosu%C3%A8%201%3A1` and `…testop.php?riferimento=Giosu%C3%A8%201%3A1` | **fails**: `Giosu%E8%201%3A1` |
| B8 | berea_codice.js | same as B7 | **fails**: `Giosu%E8%201%3A1` |

B5 reads the packed script without running it: the console script unpacks it to
text (`berea.js` is `eval(function(p,a,c,k,e,r){…})`) and searches the text.
B7 and B8 run the script's two functions with a fake page (`LPNnoscript` skips the
scan of the page) and record the URLs, without loading them. They can only be run
from the console script.

`berea.js` was changed by replacing the word `escape` in the packer's word list
with `encodeURIComponent`: that word is used only by the two calls. Unpacked, the
new file is the old one with exactly those two calls changed.

### Mouse leaving the window (B9–B10)

`mout()` runs when the mouse leaves a reference link. If it leaves the window, for
example when coming back to a page with Indietro while the pointer is on the browser
bar, the event has no `relatedTarget`, and `mout()` stopped with
`TypeError: Cannot read properties of null (reading 'nodeName')`. Now it closes the
box, like the `mouseout` handler of the whole page already did.

To see it by hand: [Tutta la Bibbia, Giosuè 3](https://laparola-pipeline.mpero.net/bibbia/capitolo.php?libro=6&capitolo=3),
move the mouse on a reference, click it, then go back: the console shows no error.

| ID | File | Expected | Before the fix |
|---|---|---|---|
| B9 | berea.js | `mout()` with `relatedTarget` null empties the box and sets `LPNmout` | **fails**: `Cannot read properties of null (reading 'nodeName')` |
| B10 | berea_codice.js | same as B9 | **fails**: same error |

B9 and B10 run the real `mout()` with a fake page, so they can only be run from the
console script. In the packed `berea.js` the check uses only words already in the
packer's word list (`if`, `LPNmout`, `true`, `svuotaDiv`, `return`).

## popup.js (popup() and popupr())

`popup.js` has the two functions that links call by hand:
`javascript:popup('Gv 3:16')` opens the passage in `testop.php`, and
`javascript:popupr('abba')` opens a search in `ricercap.php`. `capo.php` loads it in
almost every page; `funzioni.php`, `ricfrase.php` ("Mostra capitolo") and the
`nomi/AG` pages write such links, and `inserire_bibbia.php` tells other sites how
to use it. It put the reference, phrase, versions and passage in the URL as they
were, so on a Latin-1 site "Giosuè" became `Giosu%E8`. Now it encodes them with
`encodeURIComponent()`, like `popupRif()` in Berea. (Its `replace("/ /g", "+")`,
which did nothing, is gone.)

PJ1–PJ4 run the real functions from `/popup.js` with a fake `window.open` and check
the URLs they open; PJ5–PJ6 open those URLs.

| ID | Call | Expected URL | Before the fix |
|---|---|---|---|
| PJ1 | `popup('Giosuè 1:1')` | `testop.php?riferimento=Giosu%C3%A8%201%3A1` | `riferimento=Giosuè 1:1` |
| PJ2 | `popup('gv3:16', 'C.E.I.')`, `popup('gv 3:16', 'Nuova Riveduta', 'Commentario')` | `riferimento=gv3%3A16&versioni[]=C.E.I.`, `riferimento=gv%203%3A16&versioni[]=Nuova%20Riveduta&versioni[]=Commentario` | not encoded |
| PJ3 | `popup('1Cr 9:14; Ne 11:15')` (as in `nomi/AG`) | `riferimento=1Cr%209%3A14%3B%20Ne%2011%3A15` | not encoded |
| PJ4 | `popupr('perché', 'C.E.I.', 'Giosuè')`, `popupr('abba')` | `ricercap.php?frase=perch%C3%A9&versione=C.E.I.&brano=Giosu%C3%A8`, `ricercap.php?frase=abba` | `frase=perché&…&brano=Giosuè` |
| PJ5 | [the URL of PJ1](https://laparola-pipeline.mpero.net/testop.php?riferimento=Giosu%C3%A8%201%3A1) | title "Giosuè 1:1" | same |
| PJ6 | [a URL of popupr()](https://laparola-pipeline.mpero.net/ricercap.php?frase=perch%C3%A9&versione=Nuova%20Riveduta&brano=Giosu%C3%A8) | heading "in Giosuè (Nuova Riveduta)" | same |

## Reference of testo.php and testop.php (tabella_var.php)

`tabella_var.php` reads the reference for `testo.php`, `testop.php`, `ricerca.php`
and `ricercap.php`. It now turns a Latin-1 reference into UTF-8. Latin-1
references come from old copies of Berea (`escape()`) and from old links, also
those made by the old Latin-1 home pages (`index.html` and the others, whose form
sent `homepage=s`). Before, they made the page invalid UTF-8.

Also changed with it:
- the search box on `testo.php` (`tabella.php` line 13) now reads the reference as
  UTF-8: a normal link like `Giosu%C3%A8+1` showed `GiosuÃ¨ 1` there;
- the link "Indirizzo di questa pagina" is always UTF-8 (no more `utf8_encode()`
  with `homepage=s`, which gave `Giosu%C3%83%C2%A8` for a UTF-8 reference);
- `utf8=1` no longer turns the reference into Latin-1, and `vistesto.php`
  (line 43) converts it for its parser whatever `utf8` says.

Each test checks the tab title, the headings, the search box, the two links at
the bottom of `testo.php` ("Indirizzo di questa pagina", "Indirizzo del testo
continuo") and the "Non capisco" message, and that the page is valid UTF-8.

| ID | Open | Expected | Before the fix |
|---|---|---|---|
| R1 | [testo.php, Latin-1](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%E8+1) | title "La Sacra Bibbia - Giosuè 1 (Nuova Riveduta)"; box `Giosu&egrave; 1`; page link `riferimento=Giosu%C3%A8+1` | title "Giosu� 1"; link `Giosu%E8+1` |
| R2 | [Latin-1, old home page link](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%E8+1&homepage=s) (`homepage=s` is ignored) | same title; box `Giosu&egrave; 1`; link `Giosu%C3%A8+1` | title "Giosu� 1" |
| R3 | [UTF-8, normal link](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%C3%A8+1) | same title; box `Giosu&egrave; 1`; link `Giosu%C3%A8+1` | box `GiosuÃ¨ 1` |
| R4 | [UTF-8 with homepage=s](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%C3%A8+1&homepage=s) (ignored) | same title; box `Giosu&egrave; 1`; link `Giosu%C3%A8+1` | box `GiosuÃ¨ 1`; link `Giosu%C3%83%C2%A8+1` |
| R5 | [ASCII](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giovanni+3:16) | title "La Sacra Bibbia - Giovanni 3:16 (Nuova Riveduta)"; box `Giovanni 3:16`; link `Giovanni+3%3A16`; app link `v1=JN3_16` | same |
| R6 | [ASCII with homepage=s](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giovanni+3:16&homepage=s) | same as R5 | same |
| R7 | [UTF-8 with utf8=1](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%C3%A8+1&utf8=1) | title with "Giosuè 1"; heading "Giosuè 1"; link `riferimento=Giosu%C3%A8+1&utf8=1` | title "Giosu� 1"; link `Giosu%E8+1` |
| R8 | [as escape() sends it](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%E8%201%3A1) | title "La Sacra Bibbia - Giosuè 1:1 (Nuova Riveduta)"; link `Giosu%C3%A8+1%3A1` | title "Giosu� 1:1" |
| R9 | [Latin-1 « »](https://laparola-pipeline.mpero.net/testo.php?riferimento=%ABGiovanni+3:16%BB) | title "La Sacra Bibbia - «Giovanni 3:16» (Nuova Riveduta)"; "Non capisco il riferimento «Giovanni 3:16»." | `�Giovanni 3:16�` |
| R10 | [UTF-8 « »](https://laparola-pipeline.mpero.net/testo.php?riferimento=%C2%ABGiovanni+3:16%C2%BB) | same as R9; box `&laquo;Giovanni 3:16&raquo;` | box `&Acirc;&laquo;…` |
| R11 | [`<b>Giovanni 3:16`](https://laparola-pipeline.mpero.net/testo.php?riferimento=%3Cb%3EGiovanni+3:16) | `<` `>` removed: title "…bGiovanni 3:16…", heading "Baruc 3:16" (the `b` is read as Baruc) | same |
| R12 | [no reference](https://laparola-pipeline.mpero.net/testo.php) | title "La Sacra Bibbia - Genesi 1:1 (Nuova Riveduta)"; box empty; link `/testo.php?versioni[]=Nuova+Riveduta` | same |
| R13 | [Latin-1, two versions](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%E8+1:1&versioni[]=Nuova+Riveduta&versioni[]=C.E.I.) | title "La Sacra Bibbia - Giosuè 1:1 (Nuova Riveduta, C.E.I.)"; two headings; both versions in both links | title "Giosu� 1:1" |
| R14 | [testop.php, Latin-1](https://laparola-pipeline.mpero.net/testop.php?riferimento=Giosu%E8+1) | title "Giosuè 1" | "Giosu� 1" |
| R15 | [testop.php, utf8=1](https://laparola-pipeline.mpero.net/testop.php?riferimento=Giosu%C3%A8+1&utf8=1) | title "Giosuè 1"; heading "Giosuè 1" | "Giosu� 1" |
| R16 | [testop.php, Latin-1 « »](https://laparola-pipeline.mpero.net/testop.php?riferimento=%ABGiovanni+3:16%BB) | title "«Giovanni 3:16»"; "Non capisco il riferimento «Giovanni 3:16»." | `�Giovanni 3:16�` |
| R17 | [testop.php, ASCII](https://laparola-pipeline.mpero.net/testop.php?riferimento=Giovanni+3:16) | title "Giovanni 3:16" | same |
| R18 | [testop.php, no reference](https://laparola-pipeline.mpero.net/testop.php) | title "Genesi 1:1" | same |
| R19 | [old link with utf8=1](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%E8+1&utf8=1), then its "Indirizzo di questa pagina" | the link opens "Giosuè 1" with the right title | the link page shows "Giosu? 1" |
| R20 | [Giovanni 3:16+17](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giovanni+3%3A16%2B17) | search box `Giovanni 3:16+17` (the reference as received) | box `Giovanni 3:16 17`: a second `urldecode()` turned `+` into a space |

## Search (ricerca.php, ricercap.php, ricercam.php, inserire_ricerca.php -> ricfrase.php)

The word index (`Parole`, `Radici`) is UTF-8. The search used to turn the phrase
into Latin-1 and query the index with it, so no word with an accent was found:
"perché" gave "Questa espressione non appare". Now the phrase stays UTF-8 from the
request to the database:
- `tabella_var.php` (for `ricerca.php` and `ricercap.php`), `ricercam.php` and
  `inserire_ricerca.php` convert a Latin-1 phrase or passage (old links, also
  those of the old home pages with `homepage=s`) to UTF-8 when they read it; `utf8`
  no longer changes the encoding, and `homepage` was removed;
- the phrase parser (`trova_frase()` in `ricfrase.php`) reads UTF-8: a word is a
  run of letters, read whole with `lunghezza_lettera()` (`funzioni.php`), and it
  lowercases with `mb_strtolower()`, so "PERCHÉ" works too;
- the title, description, headings and boxes of the page print the phrase and
  passage as UTF-8.

The database ignores accents and case, like the live site: "perche" also finds
"perché", "è" finds the same verses as "e". The expected counts for accented
words are those of www.laparola.net.

### Number of verses found (S)

| ID | Open | Expected |
|---|---|---|
| S1 | [amore (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=amore) | 223 verses; first: Genesi 12:16, Genesi 18:24, Genesi 18:29 |
| S2 | [Gerico in Gs (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=Gerico&brano=Gs) | 26 verses; first: Giosuè 2:1, Giosuè 2:2, Giosuè 2:3 |
| S3 | [*amor, words starting with (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=*amor) | 328 verses; first: Genesi 10:16, Genesi 12:13, Genesi 12:16 |
| S4 | [#mor, words containing (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=%23mor) | 2032 verses; first: Genesi 2:17, Genesi 3:3, Genesi 3:4 |
| S5 | [/amare, root (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=/amare) | 577 verses; first: Genesi 12:13, Genesi 12:16, Genesi 18:24 |
| S6 | [\amato, root of a word (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=%5Camato) | 577 verses; first: Genesi 12:13, Genesi 12:16, Genesi 18:24 |
| S7 | [amore\|pace (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=amore%7Cpace) | 493 verses; first: Genesi 12:16, Genesi 15:15, Genesi 18:24 |
| S8 | [amore pace (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=amore+pace) | 10 verses; first: Salmi 122:8, Isaia 38:17, Isaia 54:10 |
| S9 | [amore ~odio (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=amore~odio) | 218 verses; first: Genesi 12:16, Genesi 18:24, Genesi 18:29 |
| S10 | [(amore\|pace) dio (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=(amore%7Cpace)+dio) | 100 verses; first: Genesi 26:24, Genesi 43:23, Genesi 44:17 |
| S11 | [perche, no accent (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=perche) | 3307 verses; first: Genesi 2:3, Genesi 2:5, Genesi 2:15 |
| S12 | [e (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=e) | 21346 verses; first: Genesi 1:1, Genesi 1:2, Genesi 1:3 |
| S13 | [*perch (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=*perch) | 3307 verses; first: Genesi 2:3, Genesi 2:5, Genesi 2:15 |
| S14 | [perché (UTF-8)](https://laparola-pipeline.mpero.net/ricerca.php?frase=perch%C3%A9) | 3307 verses; first: Genesi 2:3, Genesi 2:5, Genesi 2:15 |
| S15 | [perché from the home page (Latin-1)](https://laparola-pipeline.mpero.net/ricerca.php?frase=perch%E9&homepage=s) | 3307 verses; first: Genesi 2:3, Genesi 2:5, Genesi 2:15 |
| S16 | [perché with utf8=1](https://laparola-pipeline.mpero.net/ricerca.php?frase=perch%C3%A9&utf8=1) | 3307 verses; first: Genesi 2:3, Genesi 2:5, Genesi 2:15 |
| S17 | [più](https://laparola-pipeline.mpero.net/ricerca.php?frase=pi%C3%B9) | 1350 verses; first: Genesi 3:1, Genesi 4:12 |
| S18 | [Mosè](https://laparola-pipeline.mpero.net/ricerca.php?frase=Mos%C3%A8) | 806 verses; first: Esodo 2:10, Esodo 2:11 |
| S19 | [è (same as e: accents ignored)](https://laparola-pipeline.mpero.net/ricerca.php?frase=%C3%A8) | 21346 verses; first: Genesi 1:1, Genesi 1:2, Genesi 1:3 |
| S20 | [Mosè Aaronne](https://laparola-pipeline.mpero.net/ricerca.php?frase=Mos%C3%A8+Aaronne) | 148 verses; first: Esodo 4:14, Esodo 4:27 |
| S21 | [Gerico\|Mosè in Gs](https://laparola-pipeline.mpero.net/ricerca.php?frase=Gerico%7CMos%C3%A8&brano=Gs) | 77 verses; first: Giosuè 1:1, Giosuè 1:2 |
| S22 | [ricercap: amore (unchanged)](https://laparola-pipeline.mpero.net/ricercap.php?frase=amore) | 223 verses; first: Genesi 12:16, Genesi 18:24, Genesi 18:29 |
| S23 | [ricercap: perché](https://laparola-pipeline.mpero.net/ricercap.php?frase=perch%C3%A9) | 3307 verses; first: Genesi 2:3, Genesi 2:5, Genesi 2:15 |

### Page text (Q)

Each test also checks that the page is valid UTF-8 with no `�` or `Ã`.

| ID | Open | Expected |
|---|---|---|
| Q1 | [perché](https://laparola-pipeline.mpero.net/ricerca.php?frase=perch%C3%A9) | h2: "perché", count: 3307, title: "La Sacra Bibbia - perché", descr: "perché", boxes: ["perché", ""] |
| Q2 | [perché from the home page (Latin-1)](https://laparola-pipeline.mpero.net/ricerca.php?frase=perch%E9&homepage=s) | h2: "perché", count: 3307, title: "La Sacra Bibbia - perché", descr: "perché", boxes: ["perché", ""] |
| Q3 | [perché, old Latin-1 link](https://laparola-pipeline.mpero.net/ricerca.php?frase=perch%E9) | h2: "perché", count: 3307, title: "La Sacra Bibbia - perché", descr: "perché", boxes: ["perché", ""] |
| Q4 | [PERCHÉ (capitals)](https://laparola-pipeline.mpero.net/ricerca.php?frase=PERCH%C3%89) | h2: "PERCHÉ", count: 3307 |
| Q5 | [Gerico in Giosuè](https://laparola-pipeline.mpero.net/ricerca.php?frase=Gerico&brano=Giosu%C3%A8) | h2: "Gerico", h3: "in Giosuè (Nuova Riveduta)", boxes: ["Gerico", "Giosuè"], count: 26 |
| Q6 | [Gerico in Giosuè (Latin-1, old link)](https://laparola-pipeline.mpero.net/ricerca.php?frase=Gerico&brano=Giosu%E8) | h2: "Gerico", h3: "in Giosuè (Nuova Riveduta)", boxes: ["Gerico", "Giosuè"], count: 26 |
| Q7 | [Gerico in Giosuè (Latin-1, home page)](https://laparola-pipeline.mpero.net/ricerca.php?frase=Gerico&brano=Giosu%E8&homepage=s) | h2: "Gerico", h3: "in Giosuè (Nuova Riveduta)", boxes: ["Gerico", "Giosuè"], count: 26 |
| Q8 | [perché in Giosuè](https://laparola-pipeline.mpero.net/ricerca.php?frase=perch%C3%A9&brano=Giosu%C3%A8) | h2: "perché", h3: "in Giosuè (Nuova Riveduta)", boxes: ["perché", "Giosuè"] |
| Q9 | [amore (unchanged)](https://laparola-pipeline.mpero.net/ricerca.php?frase=amore) | title: "La Sacra Bibbia - amore", descr: "amore", h2: "amore", boxes: ["amore", ""], count: 223 |
| Q10 | [search popup (ricercap): perché](https://laparola-pipeline.mpero.net/ricercap.php?frase=perch%C3%A9) | title: "perché", h2: "perché", count: 3307 |
| Q11 | [search popup (ricercap): perché in Giosuè](https://laparola-pipeline.mpero.net/ricercap.php?frase=perch%C3%A9&brano=Giosu%C3%A8) | title: "perché", h2: "perché", h3: "in Giosuè (Nuova Riveduta)" |
| Q12 | [search popup (ricercap): perché, Latin-1](https://laparola-pipeline.mpero.net/ricercap.php?frase=perch%E9) | title: "perché", h2: "perché", count: 3307 |
| Q13 | [mobile search (ricercam): perché](https://laparola-pipeline.mpero.net/ricercam.php?frase=perch%C3%A9) | title: "La Sacra Bibbia - perché", h2: "perché", count: 3307 |
| Q14 | [mobile search (ricercam): perché, Latin-1](https://laparola-pipeline.mpero.net/ricercam.php?frase=perch%E9) | title: "La Sacra Bibbia - perché", h2: "perché", count: 3307, boxes: ["perché", ""] |
| Q15 | [mobile search (ricercam): Gerico in Giosuè](https://laparola-pipeline.mpero.net/ricercam.php?frase=Gerico&brano=Giosu%C3%A8) | h2: "Gerico", h3: "in Giosuè (Nuova Riveduta)", boxes: ["Gerico", "Giosuè"], count: 26 |
| Q16 | [inserire_ricerca: perché](https://laparola-pipeline.mpero.net/inserire_ricerca.php?frase=perch%C3%A9) | h2: "perché", count: 3307 |
| Q17 | [inserire_ricerca: perché, Latin-1](https://laparola-pipeline.mpero.net/inserire_ricerca.php?frase=perch%E9) | h2: "perché", count: 3307 |
| Q18 | [l’uomo, curly apostrophe](https://laparola-pipeline.mpero.net/ricerca.php?frase=l%E2%80%99uomo) | error "Non riconosco il carattere '’'" (the whole character); valid UTF-8 |
| Q19 | [l'uomo](https://laparola-pipeline.mpero.net/ricerca.php?frase=l%27uomo) | no syntax error (unchanged) |
| Q20 | [search: città](https://laparola-pipeline.mpero.net/ricerca.php?frase=citt%C3%A0) | h2: "città" |
| Q21 | [città](https://laparola-pipeline.mpero.net/ricerca.php?frase=citt%C3%A0) | found in at least one verse |

## The reference parser works on UTF-8 (vistesto.php)

`converti_rif()` and `converti_versetto()` no longer convert the reference to
Latin-1: they read letters with `lunghezza_lettera()` and `lettera_prima()`
(`funzioni.php`) and lowercase with `mb_strtolower()`. The pages that read the
reference themselves (`testom.php`, `wiki.php`, `wikip.php`, `inserire_testo.php`,
`testojsonp.php`) convert an old Latin-1 link to UTF-8, as `tabella_var.php` does.
The V and R tests above check the reference formats; these add capitals with
accents and the pages above.

| ID | Open | Expected |
|---|---|---|
| U1 | [GIOSUÈ 1:1](https://laparola-pipeline.mpero.net/testo.php?riferimento=GIOSU%C3%88%201%3A1) | heading "Giosuè 1:1" (capitals with accents) |
| U2 | [giosuè1:1](https://laparola-pipeline.mpero.net/testo.php?riferimento=giosu%C3%A81%3A1) | heading "Giosuè 1:1" |
| U3 | [Giosuè.1](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%C3%A8.1) | heading "Giosuè 1", 18 verses (unchanged) |
| U4 | [Gv 3:16–18](https://laparola-pipeline.mpero.net/testo.php?riferimento=Gv%203%3A16%E2%80%9318) | heading "Giovanni 3:16" (unchanged: `–` is not `-`) |
| U5 | [testom: Giosuè 1:1-2](https://laparola-pipeline.mpero.net/testom.php?riferimento=Giosu%C3%A8%201%3A1-2) | heading "Giosuè 1:1-2", valid UTF-8 |
| U6 | [testom: old Latin-1 link](https://laparola-pipeline.mpero.net/testom.php?riferimento=Giosu%E8%201%3A1-2) | same as U5 |
| U7 | [wiki: Giosuè 1:1-2](https://laparola-pipeline.mpero.net/wiki.php?riferimento=Giosu%C3%A8%201%3A1-2) | heading "Giosuè 1:1-2", valid UTF-8 |
| U8 | [wiki: old Latin-1 link](https://laparola-pipeline.mpero.net/wiki.php?riferimento=Giosu%E8%201%3A1-2) | same as U7 |
| U9 | [wikip: Giosuè 1:1-2](https://laparola-pipeline.mpero.net/wikip.php?riferimento=Giosu%C3%A8%201%3A1-2) | heading "Giosuè 1:1-2", valid UTF-8 |
| U10 | [wikip: old Latin-1 link](https://laparola-pipeline.mpero.net/wikip.php?riferimento=Giosu%E8%201%3A1-2) | same as U9 |
| U11 | [inserire_testo: Giosuè 1:1-2](https://laparola-pipeline.mpero.net/inserire_testo.php?riferimento=Giosu%C3%A8%201%3A1-2) | heading "Giosuè 1:1-2", valid UTF-8 |
| U12 | [inserire_testo: old Latin-1 link](https://laparola-pipeline.mpero.net/inserire_testo.php?riferimento=Giosu%E8%201%3A1-2) | same as U11 |
| U13 | [testom: old Latin-1 link](https://laparola-pipeline.mpero.net/testom.php?riferimento=Giosu%E8%201%3A1-2) | title "La Sacra Bibbia - Giosuè 1:1-2" |
| U14 | [testojsonp: old Latin-1 link](https://laparola-pipeline.mpero.net/testojsonp.php?cb=f&riferimento=Giosu%E8%201%3A1-2) | answer `f(...)` with the passage, valid UTF-8 |

## Pages that declared iso-8859-1 (H)

These pages said `charset=iso-8859-1` in their `<meta>`:
- the 5 home pages (`index.html`, which is "/", its copies `default.htm`,
  `default.html`, `bibbia1.html`, and `english.html`). They are ASCII: only the
  `<meta>` changed. Their forms now send UTF-8, without the old hidden field
  `homepage=s` (see "The homepage parameter" below);
- the 1,402 static pages of `nomi/AG`: 1,386 ASCII, 15 real Latin-1 (converted with
  `iconv -f ISO-8859-1 -t UTF-8`; converting back gives the original byte for byte),
  and `img/M001.htm`, already UTF-8;
- 10 PHP pages, whose HTTP header already said UTF-8 (the header wins, so only
  the `<meta>` was wrong).

The `.html` pages are served without a charset in the HTTP header, so for them the
browser follows the `<meta>`.

| ID | Open | Expected |
|---|---|---|
| H1–H6 | [/](https://laparola-pipeline.mpero.net/), [index.html](https://laparola-pipeline.mpero.net/index.html), [default.htm](https://laparola-pipeline.mpero.net/default.htm), [default.html](https://laparola-pipeline.mpero.net/default.html), [bibbia1.html](https://laparola-pipeline.mpero.net/bibbia1.html), [english.html](https://laparola-pipeline.mpero.net/english.html) | `<meta>` says utf-8; valid UTF-8 |
| H7 | [/](https://laparola-pipeline.mpero.net/) | the forms no longer have the hidden field `homepage` (source, Ctrl+F `homepage`: not found) |
| H8 | [perché, old home page link, UTF-8](https://laparola-pipeline.mpero.net/ricerca.php?frase=perch%C3%A9&homepage=s) | heading and box "perché", 3307 verses (before: `perchÃ©`, 0 verses) |
| H9 | [Giosuè 1, old home page link, UTF-8](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%C3%A8+1&homepage=s) | heading "Giosuè 1" |
| H10–H11 | [Saul3.html](https://laparola-pipeline.mpero.net/nomi/AG/img/nomi/Saul3.html), [Zaccaria2.html](https://laparola-pipeline.mpero.net/nomi/AG/img/nomi/Zaccaria2.html) | utf-8, valid UTF-8, shows "tribù" (were Latin-1) |
| H12 | [Amalec.html](https://laparola-pipeline.mpero.net/nomi/AG/img/nomi/Amalec.html) | utf-8, valid UTF-8 (its `§` was Latin-1) |
| H13 | [M001.htm](https://laparola-pipeline.mpero.net/nomi/AG/img/M001.htm) | utf-8, image text `alt="Vai giù"` (was UTF-8 labelled Latin-1: showed `giÃ¹`) |
| H14–H15 | [AG/index.htm](https://laparola-pipeline.mpero.net/nomi/AG/index.htm), [Abramo.html](https://laparola-pipeline.mpero.net/nomi/AG/img/nomi/Abramo.html) | utf-8 (ASCII pages: only the `<meta>` changed) |
| H16–H25 | `testop.php`, `testom.php`, `ricercap.php`, `ricercam.php`, `inserisci_testo.php`, `program/index.php`, `addins.php`, `video.php`, `videotemplate.php`, `video_tutorial.php` | `<meta>` says utf-8, like their HTTP header |

### The homepage parameter

The home page forms sent the hidden field `homepage=s` ("sì": the text comes from the
Latin-1 home page), and `tabella_var.php`, `tabella.php` and `ricfrase.php` used it to
choose the conversion. Now the home pages are UTF-8 and a Latin-1 text is recognised
from its bytes, so the field and the parameter were removed. Old links that still
have `homepage=s` work: the parameter is ignored (R2, R4, R6, S15, Q2, Q7, H8, H9).
The only visible change: the reference box of `testo.php` now always prints the
reference through `htmlentities()` (`Giosu&egrave; 1` in the source, "Giosuè 1" on
screen), also with `homepage=s` (R2, R4).

## Dictionary of names (nomi/nomi.php)

The names were looked up in Latin-1 and the result was converted again with
`utf8_encode()`: "Belzebù" was not found, and the list showed `BelzebÃ¹`. The page
now converts an old Latin-1 link when it reads it and queries the database in UTF-8.
It also no longer decodes the name a second time with `urldecode()` (N7, N8).

| ID | Open | Expected |
|---|---|---|
| N1 | [Belzebù](https://laparola-pipeline.mpero.net/nomi/nomi.php?nome=Belzeb%C3%B9) | heading "Belzebù"; description "La traduzione greca di Baal-Zebub, il di…"; valid UTF-8 |
| N2 | [Belzebù, old Latin-1 link](https://laparola-pipeline.mpero.net/nomi/nomi.php?nome=Belzeb%F9) | same as N1 |
| N3 | [Belzeb](https://laparola-pipeline.mpero.net/nomi/nomi.php?nome=Belzeb) | same as N1 (unchanged) |
| N4 | [Abaddon](https://laparola-pipeline.mpero.net/nomi/nomi.php?nome=Abaddon) | heading "Abaddon"; "L'angelo satanico dell'abisso (Ap 9:11)." (unchanged) |
| N5 | [Bel](https://laparola-pipeline.mpero.net/nomi/nomi.php?nome=Bel) | list starting Bela, Belbaim, Beliar; link `Belzeb%C3%B9` with text "Belzebù" |
| N6 | [initial Belz](https://laparola-pipeline.mpero.net/nomi/nomi.php?i=1&nome=Belz) | same as N1 (unchanged) |
| N7 | [Bel%2522](https://laparola-pipeline.mpero.net/nomi/nomi.php?nome=Bel%2522) | heading "Bel%22", the name as received (before: decoded twice, the `"` went into the SQL query) |
| N8 | same as N7 | no "Fatal error", no "SQL syntax" (before: "You have an error in your SQL syntax") |

## Before and after: snapshot.mjs

`snapshot.mjs` records 212 pages of the two parsers (references, searches, names)
and compares two recordings. For each page it keeps: valid UTF-8 or not, title,
description, headings, verses and results, the count, error messages, boxes and
links.

```
node snapshot.mjs https://laparola-pipeline.mpero.net after.json
node snapshot.mjs --compare snapshots/before-utf8-parsers.json after.json
```

`snapshots/before-utf8-parsers.json` is the pipeline site before the change. The
compare lists every page that changed, with the value before and after: the
changes should be only the ones the tests above expect.

## Known differences

- Old links and old copies of `berea.js` still send Latin-1; the pages that read
  them convert it to UTF-8.
- `greco/index.php` (Greek search) is still Latin-1 and has its own parser, which
  uses `Lettera()` on bytes; `Lettera()` is kept for it.
