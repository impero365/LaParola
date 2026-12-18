# Data tests

The smoke tests (`tests/smoke/`) check that every page loads: status, title, no PHP
error. A page whose table is empty passes them, so they did not notice that the
Greek import (`Database/ntmss/import.txt`) stopped early. These tests check that
the pages show the data.

They are written by hand: `tests/smoke/generate.py` deletes every `*.hurl` in
`tests/smoke/` when it runs, so they live here.

- `greco.hurl`: the Greek tables. Manuscripts list (`Mss`), Greek text of a passage
  (`GVersetti`), concordance and vocabulary (`GVocab`, `GParole`), variants of
  1 Corinthians 6:14 (`Varianti`, `Sostegno`). Expected values come from
  www.laparola.net. Every entry also fails if the page shows a PHP error
  (`Fatal error`, `Parse error`, `Warning`, `Notice`, `Deprecated`).

Run them like the smoke tests:

```sh
cd Sito/tests/data
hurl --test --variable base=https://laparola-pipeline.mpero.net *.hurl
```

## Known failures

- On the pipeline site the import stops at `GVocab`: `gvocab.sql` has the old Greek
  font in the `RadiceFont` column, which is not valid UTF-8. The concordance,
  `parola.php` and the variants fail until it is imported.
- The variants check also looks for `(c1)` and `(c2)`, the codes `¢` and `ç` of
  `sostegno.sql`. `greco/index.php` is still Latin-1 and looks for them as single
  bytes: it finds `(c1)` by chance, but `(c2)` fails until the page is fixed.
- On www.laparola.net `manoscritti.php` is not valid UTF-8 (Latin-1 data in its
  database), so its checks fail there.
