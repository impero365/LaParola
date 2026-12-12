# UTF-8 conversion tests

Checks, on the website, the conversion of 50 PHP files in `Sito/Pagine` from
Latin-1 (ISO-8859-1) to UTF-8. They are written for [Hurl](https://hurl.dev),
like the smoke tests, and run the same way.

They live in their own folder because `tests/smoke/generate.py` deletes every
`*.hurl` in `tests/smoke/` when it runs.

## What changed in the site

- The 50 files were converted with `iconv -f ISO-8859-1 -t UTF-8` (no BOM).
  Converting them back gives the original files byte for byte.
- `htmlentities(..., 0, "ISO-8859-1")` became
  `htmlentities(..., ENT_QUOTES | ENT_SUBSTITUTE, "UTF-8")` in `bibbia/libro.php`,
  `bibbia/capitolo.php`, `bibbia/index.php`, `commentario/libro.php`,
  `commentario/index.php` and `commentario/commentario.php`. Without this,
  "Giosuè" (now UTF-8) would show as "GiosuÃ¨".
- The two emails now say `charset=utf-8`: `quotcron.php` (daily reading) and
  `studi/pwspedita.php` (password reminder).

Later, four more files were converted by hand; they are tested in the browser
(`browser-tests.md`, `browser-tests.js`):
- `greco/font.php`: only its 3 Latin-1 bytes (the rest was already UTF-8).
- `testojsonp.php`.
- `greco/parola.php`: the default word `"aßßa"` (Abba in an old Greek font)
  became `αββα`, as in the Greek vocabulary.
- `vistesto.php` (converted as Windows-1252, for the `’` in a commented-out line):
  its `§`, `«`, `»`, `î` replacements now match the UTF-8 text from the database.

Not converted yet (needs a rewrite of the Greek search): `greco/index.php`.

Latin-1 references (`Giosu%E8`, from old copies of `berea.js` and from the Latin-1
home pages) are now turned into UTF-8 by `tabella_var.php`, and `berea.js` sends
UTF-8: see "Berea" and "Reference of testo.php and testop.php" in `browser-tests.md`.

The search (`ricfrase.php`), the reference parser (`vistesto.php`) and the
dictionary of names (`nomi/nomi.php`) now work in UTF-8, with no conversion to
Latin-1 inside: accented words are found ("perché", "Belzebù"). Latin-1 input is
converted only where the pages read it (`tabella_var.php`, `ricercam.php`,
`inserire_ricerca.php`, `testom.php`, `wiki.php`, `wikip.php`, `inserire_testo.php`,
`testojsonp.php`, `nomi/nomi.php`). See "Search", "The reference parser works on
UTF-8" and "Dictionary of names" in `browser-tests.md`.

No page declares `iso-8859-1` any more: the 5 home pages, the 1,402 static pages
of `nomi/AG` (15 of them converted from Latin-1) and 10 PHP pages now say `utf-8`.
See "Pages that declared iso-8859-1" in `browser-tests.md`.

`popup.js` (`popup()` and `popupr()`, the links written by hand) now encodes the
reference, phrase, versions and passage as UTF-8 with `encodeURIComponent()`, like
Berea: see "popup.js" in `browser-tests.md`.

## Files

- `visible.hurl`: pages whose output changes. They contain the accented text as
  real UTF-8 (`gesù`, `Giosuè`, `canonicità`, ...) and no double conversion (`Ã`).
- `unchanged.hurl`: pages where the accented characters were only in PHP comments.
  The page must look the same as before: same title, valid UTF-8.
- Every entry of both files also fails if the page shows a PHP error: `Fatal error`,
  `Parse error`, `Warning`, `Notice` or `Deprecated`, as in the smoke tests.
- `browser-tests.md`: tests to run in the browser for `greco/font.php`,
  `testojsonp.php`, `greco/parola.php` and `vistesto.php`, one by one.
- `browser-tests.js`: the same 163 tests, all at once: paste it in the browser
  console on the site to test; it prints a table of PASS / FAIL. Every page a test
  loads is also checked for PHP errors: a `Fatal error`, `Parse error`, `Warning`,
  `Notice` or `Deprecated` makes the test FAIL, and the column `problem` gives the
  message, the file, the line and the page (e.g. `PHP Warning: Undefined variable
  $video in /program/videotemplate.php on line 22 (/program/videotemplate.php)`).
- `utf8-test-cases.xlsx`: the 160 browser tests and 52 page checks of 2026-12-12 with
  the problem, the steps to reproduce it by hand, the URL and the result on
  laparola-pipeline.mpero.net and on www.laparola.net (and where the error shows
  there). Results of 2026-12-12; it is not updated when the tests change.
- `snapshot.mjs`: records 212 pages of the search and the reference parser and
  compares two recordings (Node 18 or later); `snapshots/before-utf8-parsers.json`
  is the pipeline site before the parsers moved to UTF-8.

Every body or xpath check makes Hurl decode the page as UTF-8, so any Latin-1
byte left in a page fails with `could not decode response body with charset 'UTF-8'`.

## Run

Against the pipeline site:

```sh
cd Sito/tests/utf8
hurl --test --continue-on-error --variable base=https://laparola-pipeline.mpero.net *.hurl
```

On the VM, inside the stack's network (like the smoke tests):

```sh
docker run --rm --network laparola-pipeline_default -v "$PWD":/t -w /t \
  ghcr.io/orange-opensource/hurl:8.1.0 --test --continue-on-error --variable base=http://web --glob '*.hurl'
```

Before the conversion is deployed, 41 of the 52 requests fail with
`could not decode` (the other 11 pages were already valid UTF-8).
After it, all of them should pass.

## Which test covers which file

| Converted file | Test | File |
|---|---|---|
| `capo.php` | `/novita.php`: keyword `gesù`, meta charset | visible |
| `keywords.php` | `/keywords.php`: keyword `gesù` | visible |
| `bibbia/libro.php` | `/bibbia/libro.php?n=6`: `Giosuè`, link `Giosu%C3%A81` that still opens Joshua 1 | visible |
| `bibbia/capitolo.php` | `/bibbia/capitolo.php?libro=6&capitolo=1`: `Giosuè 1` | visible |
| `bibbia/index.php` | `/bibbia/index.php`: `Giosuè` in the list | visible |
| `commentario/libro.php` | `/commentario/libro.php?n=6` and `?n=47` | visible |
| `abbrev.php` | `/abbrev.php` | visible |
| `riassunti/riassunto.php` | `?libro=6&capitolo=1`: keyword `Giosuè` | visible |
| `panoramica/chiesa.php` | `tribù` in the text | visible |
| `intro/*.php` (11 files) | description, keywords, image alt text | visible |
| `funzioni.php` | `/letture.php` (includes it) | unchanged |
| `bibbia/bibbia.php`, `greco/*` (9 files), `inserire_ricerca.php`, `sinossi_testo.php`, `ricercam.php`, `testom.php`, `wiki.php`, `wikip.php`, `nomi/nomi.php`, `studi/*` (10 files) | the page itself | unchanged |
| `greco/zhubert.php` | not tested: already broken on PHP 8 (curly-brace string offsets) | |
| `quotcron.php` | not tested: requesting it sends the daily email to all subscribers | |

The two emails (`quotcron.php`, `studi/pwspedita.php`) cannot be checked from the website.

## Known differences

- `Database/libri.txt` was Latin-1, so "Giosuè" was cut short to "Giosu" when it
  was imported into the `utf8mb4` database (`commentario/libro.php?n=6`, `abbrev.php`).
  It is now UTF-8 (converted with `iconv -f ISO-8859-1 -t UTF-8`, only that line
  changed), and the checks expect "Giosuè".
