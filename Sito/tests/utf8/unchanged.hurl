# UTF-8 conversion: pages whose output does NOT change.
# In these files the only accented characters are in PHP comments (mostly
# "// affinché tag HTML non possono essere inseriti nella pagina"), so the page
# must look exactly as before. Each entry checks that the page has its usual
# title and is valid UTF-8 (Hurl decodes the body for every check below; invalid
# bytes fail with "could not decode"), and that it shows no PHP error: "Parse error"
# would mean the converted file no longer parses; "Fatal error" (e.g. a missing
# database table), "Warning", "Notice" and "Deprecated" are reported too, even when
# they don't come from the conversion.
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
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# bibbia/bibbia.php
GET {{base}}/bibbia/bibbia.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - La Sacra Bibbia"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# commentario/index.php (not converted: htmlentities on the book names now reads UTF-8)
GET {{base}}/commentario/index.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Commentari sulla Bibbia"
body contains "<a href=\"libro.php?n=47\" title=\"Matteo\">Matteo</a>"
body not contains "&Atilde;"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# commentario/commentario.php (not converted: same htmlentities change)
GET {{base}}/commentario/commentario.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Commentari sulla Bibbia"
body contains "<a href=\"libro.php?n=47\" title=\"Matteo\">Matteo</a>"
body not contains "&Atilde;"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# --- greco/ ----------------------------------------------------------------

# greco/bibleworks.php
GET {{base}}/greco/bibleworks.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Bibleworks"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# greco/concordanza.php
GET {{base}}/greco/concordanza.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "Greek New Testament - Concordance"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# greco/idee.php: "cioè" (line 67) is inside a /* ... */ comment, not printed
GET {{base}}/greco/idee.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Ideas for the Future"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# greco/istruzioni.php
GET {{base}}/greco/istruzioni.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Instructions and Explanations"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# greco/logos.php
GET {{base}}/greco/logos.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Logos"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# greco/louwnida.php
GET {{base}}/greco/louwnida.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "Greek New Testament - Louw-Nida lexicon"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# greco/manoscritti.php
GET {{base}}/greco/manoscritti.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# greco/manuscritti.php (not linked from the site, docker/unused-files.md)
GET {{base}}/greco/manuscritti.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# greco/sigle.php
GET {{base}}/greco/sigle.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "New Testament Manuscripts - Manuscript codes"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# --- pages without the site header -----------------------------------------

# inserire_ricerca.php: a fragment, no <title>
GET {{base}}/inserire_ricerca.php
HTTP 200
[Asserts]
body contains "L'espressione da ricercare &egrave; vuota."
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# sinossi_testo.php: a fragment, no <title>
GET {{base}}/sinossi_testo.php
HTTP 200
[Asserts]
body contains "<div id=\"brano\"></div>"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# ricercam.php (not linked from the site)
GET {{base}}/ricercam.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia -"
body contains "L'espressione da ricercare &egrave; vuota."
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# testom.php (not linked from the site)
GET {{base}}/testom.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Genesi 1:1"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# wiki.php (not linked from the site)
GET {{base}}/wiki.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Genesi 1:1 (C.E.I., Nuova Riveduta, Nuova Diodati, Riveduta 2020)"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# wikip.php (not linked from the site)
GET {{base}}/wikip.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "Genesi 1:1"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# --- nomi/ and studi/ (without parameters: nothing is written or sent) ------

# nomi/nomi.php: without a name it redirects to /nomi/, so look up a name
GET {{base}}/nomi/nomi.php?i=1&nome=a
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - a"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/autori.php
GET {{base}}/studi/autori.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Autori"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/canrego.php
GET {{base}}/studi/canrego.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Cancellazione iscrizione"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/index.php
GET {{base}}/studi/index.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Studi"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/modstud.php
GET {{base}}/studi/modstud.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Modifica studi"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/nonrego.php
GET {{base}}/studi/nonrego.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Iscrizione cancellata"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/pwspedita.php: without "nome" no user matches, so no email is sent.
# The email itself (line 19-20, now charset=utf-8) cannot be checked from the website.
GET {{base}}/studi/pwspedita.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Password spedita"
xpath "normalize-space(//h1)" == "Password non spedita"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/rego.php
GET {{base}}/studi/rego.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Dati personali"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/regonst.php
GET {{base}}/studi/regonst.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Inserimento di multipli studi"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/regostud.php
GET {{base}}/studi/regostud.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Studio"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# studi/studi.php
GET {{base}}/studi/studi.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Nessuno trovato"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists
