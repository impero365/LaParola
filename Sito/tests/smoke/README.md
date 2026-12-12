# Smoke tests

A quick check of every PHP page of the site after a deploy: each page must answer
with the expected status code and page title, and must not show a PHP error
(`Fatal error`, `Parse error`, `Warning`, `Notice`, `Deprecated`).

In Jenkins:
- a PHP `Fatal error` or `Parse error` (the page is broken) makes the build **red**;
- any other failed check (status, title, `Warning`, `Notice`, `Deprecated`, page not valid
  UTF-8) makes it **yellow**.

The tests are written for [Hurl](https://hurl.dev): plain-text HTTP requests with checks.
One entry looks like this:

```hurl
# /testo.php?riferimento=Giovanni+3:16
GET {{base}}/testo.php?riferimento=Giovanni+3:16
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Giovanni 3:16 (Nuova Riveduta)"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists      # page broken: build red
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists  # page works: build yellow
```

## Files

- `pages.txt`: the PHP pages to test (paths relative to `Sito/Pagine`).
- `generate.py`: writes the `.hurl` files. The expected status and title of each page
  come from the original site, www.laparola.net.
- `*.hurl`: the generated tests, one file per site folder. Files run in parallel.

## Regenerate the tests

When pages are added or removed, update `pages.txt`, then run (Python 3, no packages needed):

```sh
cd Sito/tests/smoke
python3 generate.py
```

It makes one request per second to www.laparola.net (about 10-15 minutes).
Review the changes with `git diff` and commit them.

## Run the tests

The pipeline (stage "Smoke tests" in `Sito/Jenkinsfile`) runs them on docker-external-vm,
inside the stack's Docker network, against `http://web`. By hand, on the VM:

```sh
cd ~/docker-containers/LaParola-pipeline/smoke
docker run --rm --network laparola-pipeline_default -v "$PWD":/smoke -w /smoke \
  ghcr.io/orange-opensource/hurl:8.1.0 --test --continue-on-error --jobs 8 --variable base=http://web --glob '*.hurl'
```

Against any other copy of the site, change `base`, e.g. `--variable base=https://laparola-test.mpero.net`.
