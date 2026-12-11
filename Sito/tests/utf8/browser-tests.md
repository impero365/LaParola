# UTF-8 conversion: tests to run in the browser

For the four files converted by hand from Latin-1 to UTF-8: `greco/font.php`,
`testojsonp.php`, `greco/parola.php` and `vistesto.php` (which shows the Bible
text on `testo.php` and on the other pages listed below), for the Berea script
(`berea.js`) and for the reference of `testo.php` and `testop.php`
(`tabella_var.php`), which now accepts Latin-1 references.

Run them after the commit is deployed. The links point to the pipeline site;
for another copy of the site, change the address.

## Fastest: run every test at once

1. Open https://laparola-pipeline.mpero.net/ (or any page of the site to test).
2. Open the console: F12, tab "Console".
3. Paste the whole content of `browser-tests.js` and press Enter
   (Firefox may ask you to type `allow pasting` first).

It runs the 63 tests below and prints a table with PASS, FAIL or NEEDS DATA
(the test needs database tables that are not imported on that site), then a
summary line. The tests below have the same IDs, to check a single one by hand.

Before the deploy, on the old code, 6 tests fail: F1, F2, P1, P2, V14, V23 (the
problems this conversion fixes) and P5 needs the Greek data. After the deploy,
all should pass except P5 until the Greek tables are imported.

The Berea and reference tests (B, R) were added with the fix for Latin-1
references. Before that fix is deployed, 18 of them fail: B3, B5–B8, R1–R4, R7–R10,
R13–R16, R19. The other R tests check cases that must not change.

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
| B6 | [berea_codice.js](https://laparola-pipeline.mpero.net/berea_codice.js) (readable source of berea.js), lines 44 and 187 | same as B5 | **fails**: `escape(riferimento)` |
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

## Reference of testo.php and testop.php (tabella_var.php)

`tabella_var.php` reads the reference for `testo.php`, `testop.php`, `ricerca.php`
and `ricercap.php`. It now turns a Latin-1 reference into UTF-8. Latin-1
references come from old copies of Berea (`escape()`), from the Latin-1 home
pages (`index.html` and the others: their form sends `homepage=s`) and from old
links. Before, they made the page invalid UTF-8.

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
| R2 | [Latin-1 from the home page form](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%E8+1&homepage=s) | same title; box `Giosuè 1`; link `Giosu%C3%A8+1` | title "Giosu� 1" |
| R3 | [UTF-8, normal link](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%C3%A8+1) | same title; box `Giosu&egrave; 1`; link `Giosu%C3%A8+1` | box `GiosuÃ¨ 1` |
| R4 | [UTF-8 with homepage=s](https://laparola-pipeline.mpero.net/testo.php?riferimento=Giosu%C3%A8+1&homepage=s) | same title; box `Giosuè 1`; link `Giosu%C3%A8+1` | box `GiosuÃ¨ 1`; link `Giosu%C3%83%C2%A8+1` |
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

## Known differences

- `vistesto.php` still converts a UTF-8 reference to Latin-1 before parsing it
  (lines 43-46). It works (V3) and was left as is.
- `testojsonp.php` and `js.php` read the reference themselves, not through
  `tabella_var.php`. `testojsonp.php` already handles Latin-1 references (B1).
- The search phrase and passage of `ricerca.php` (`frase`, `brano` in
  `tabella_var.php`) still use `homepage=s` and `utf8=1` as before: not changed.
