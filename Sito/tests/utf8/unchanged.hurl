# UTF-8 conversion: pages whose output does NOT change.
# In these files the only accented characters are in PHP comments (mostly
# "// affinché tag HTML non possono essere inseriti nella pagina"), so the page
# must look exactly as before. Each entry checks that the converted file still
# parses (no "Parse error"), the page has its usual title, and the page is valid
# UTF-8 (Hurl decodes the body for every check below; invalid bytes fail with
# "could not decode").
#
# Other PHP errors (Fatal error from a missing database table, Warning) are not
# checked here: they don't come from the conversion, and the smoke tests
# (tests/smoke) already report them.
#
# Not tested on purpose:
# - greco/zhubert.php: already broken on PHP 8 before the conversion
#   ("Array and string offset access syntax with curly braces is no longer supported").
# - quotcron.php: requesting it sends the daily-reading email to every subscriber.


# funzioni.php: included by many pages, e.g. letture.php
GET {{base}}/letture.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Letture quotidiane"
body not matches /<b>Parse error<\/b>:/

# bibbia/bibbia.php
GET {{base}}/bibbia/bibbia.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - La Sacra Bibbia"
body not matches /<b>Parse error<\/b>:/

# commentario/index.php (not converted: htmlentities on the book names now reads UTF-8)
GET {{base}}/commentario/index.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Commentari sulla Bibbia"
body contains "<a href=\"libro.php?n=47\" title=\"Matteo\">Matteo</a>"
body not contains "&Atilde;"
body not matches /<b>Parse error<\/b>:/

# commentario/commentario.php (not converted: same htmlentities change)
GET {{base}}/commentario/commentario.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Commentari sulla Bibbia"
body contains "<a href=\"libro.php?n=47\" title=\"Matteo\">Matteo</a>"
body not contains "&Atilde;"
body not matches /<b>Parse error<\/b>:/


# --- greco/ ----------------------------------------------------------------

# greco/bibleworks.php
GET {{base}}/greco/bibleworks.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Bibleworks"
body not matches /<b>Parse error<\/b>:/

# greco/concordanza.php
GET {{base}}/greco/concordanza.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "Greek New Testament - Concordance"
body not matches /<b>Parse error<\/b>:/

# greco/idee.php: "cioè" (line 67) is inside a /* ... */ comment, not printed
GET {{base}}/greco/idee.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Ideas for the Future"
body not matches /<b>Parse error<\/b>:/

# greco/istruzioni.php
GET {{base}}/greco/istruzioni.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Instructions and Explanations"
body not matches /<b>Parse error<\/b>:/

# greco/logos.php
GET {{base}}/greco/logos.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Logos"
body not matches /<b>Parse error<\/b>:/

# greco/louwnida.php
GET {{base}}/greco/louwnida.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "Greek New Testament - Louw-Nida lexicon"
body not matches /<b>Parse error<\/b>:/

# greco/manoscritti.php
GET {{base}}/greco/manoscritti.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts"
body not matches /<b>Parse error<\/b>:/

# greco/manuscritti.php (not linked from the site, docker/unused-files.md)
GET {{base}}/greco/manuscritti.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts"
body not matches /<b>Parse error<\/b>:/

# greco/sigle.php
GET {{base}}/greco/sigle.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Manuscript codes"
body not matches /<b>Parse error<\/b>:/


# --- pages without the site header -----------------------------------------

# inserire_ricerca.php: a fragment, no <title>
GET {{base}}/inserire_ricerca.php
HTTP 200
[Asserts]
body contains "L'espressione da ricercare &egrave; vuota."
body not matches /<b>Parse error<\/b>:/

# sinossi_testo.php: a fragment, no <title>
GET {{base}}/sinossi_testo.php
HTTP 200
[Asserts]
body contains "<div id=\"brano\"></div>"
body not matches /<b>Parse error<\/b>:/

# ricercam.php (not linked from the site)
GET {{base}}/ricercam.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia -"
body contains "L'espressione da ricercare &egrave; vuota."
body not matches /<b>Parse error<\/b>:/

# testom.php (not linked from the site)
GET {{base}}/testom.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Genesi 1:1"
body not matches /<b>Parse error<\/b>:/

# wiki.php (not linked from the site)
GET {{base}}/wiki.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Genesi 1:1 (C.E.I., Nuova Riveduta, Nuova Diodati, Riveduta 2020)"
body not matches /<b>Parse error<\/b>:/

# wikip.php (not linked from the site)
GET {{base}}/wikip.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "Genesi 1:1"
body not matches /<b>Parse error<\/b>:/


# --- nomi/ and studi/ (without parameters: nothing is written or sent) ------

# nomi/nomi.php: without a name it redirects to /nomi/, so look up a name
GET {{base}}/nomi/nomi.php?i=1&nome=a
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - a"
body not matches /<b>Parse error<\/b>:/

# studi/autori.php
GET {{base}}/studi/autori.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Autori"
body not matches /<b>Parse error<\/b>:/

# studi/canrego.php
GET {{base}}/studi/canrego.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Cancellazione iscrizione"
body not matches /<b>Parse error<\/b>:/

# studi/index.php
GET {{base}}/studi/index.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Studi"
body not matches /<b>Parse error<\/b>:/

# studi/modstud.php
GET {{base}}/studi/modstud.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Modifica studi"
body not matches /<b>Parse error<\/b>:/

# studi/nonrego.php
GET {{base}}/studi/nonrego.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Iscrizione cancellata"
body not matches /<b>Parse error<\/b>:/

# studi/pwspedita.php: without "nome" no user matches, so no email is sent.
# The email itself (line 19-20, now charset=utf-8) cannot be checked from the website.
GET {{base}}/studi/pwspedita.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Password spedita"
xpath "normalize-space(//h1)" == "Password non spedita"
body not matches /<b>Parse error<\/b>:/

# studi/rego.php
GET {{base}}/studi/rego.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Dati personali"
body not matches /<b>Parse error<\/b>:/

# studi/regonst.php
GET {{base}}/studi/regonst.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Inserimento di multipli studi"
body not matches /<b>Parse error<\/b>:/

# studi/regostud.php
GET {{base}}/studi/regostud.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Studio"
body not matches /<b>Parse error<\/b>:/

# studi/studi.php
GET {{base}}/studi/studi.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Nessuno trovato"
body not matches /<b>Parse error<\/b>:/
