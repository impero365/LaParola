# UTF-8 conversion: pages whose OUTPUT changes.
# Each entry names the converted file(s) it checks (paths relative to Sito/Pagine).
#
# Before the conversion these pages contain Latin-1 bytes, so they are not valid UTF-8:
# Hurl fails with "could not decode" on the first body/xpath check.
# After it, the page decodes and the accented text is there as real UTF-8.
# "Ã" or "&Atilde;" would mean double conversion (UTF-8 bytes read as Latin-1).


# ---------------------------------------------------------------------------
# capo.php: page header of the whole site. Keyword "gesù" (meta keywords),
# and the <meta> charset (commit 1972e8d2c). Any page that uses capo.php shows it.
GET {{base}}/novita.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Novità"
xpath "string(//meta[@http-equiv='Content-Type']/@content)" == "text/html; charset=utf-8"
body contains "bibbia di gerusalemme,gesù,ges&ugrave;cristo,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# ---------------------------------------------------------------------------
# keywords.php: the same keyword list, on its own (not linked from the site).
GET {{base}}/keywords.php
HTTP 200
[Asserts]
body contains "bibbia di gerusalemme,gesù,ges&ugrave;cristo,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# ---------------------------------------------------------------------------
# bibbia/libro.php: "Giosuè" is written in the file (line 14) and goes through
# htmlentities(), now with "UTF-8". With "ISO-8859-1" it would be "GiosuÃ¨".
GET {{base}}/bibbia/libro.php?n=6
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Giosuè"
xpath "normalize-space(//h1)" == "Giosuè"
body contains "<h1>Giosu&egrave;</h1>"
body not contains "&Atilde;"
body not contains "Ã"
# The links to the text now carry the name URL-encoded as UTF-8 (was Giosu%E8)
xpath "string((//a[contains(@href,'/testo.php?riferimento=Giosu')])[1]/@href)" contains "riferimento=Giosu%C3%A81&"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# bibbia/libro.php (continued): the UTF-8 link above must still open Joshua 1.
# testo.php is not converted yet (vistesto.php), so check raw bytes, not text:
# <h1>Giosu&egrave; 1</h1>
GET {{base}}/testo.php?riferimento=Giosu%C3%A81&versioni[]=C.E.I.
HTTP 200
[Asserts]
bytes contains hex,3c68313e47696f7375266567726176653b20313c2f68313e;
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# ---------------------------------------------------------------------------
# bibbia/capitolo.php: same as libro.php (line 14 + htmlentities "UTF-8").
GET {{base}}/bibbia/capitolo.php?libro=6&capitolo=1
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Giosuè"
xpath "normalize-space(//h1)" == "Giosuè 1"
body contains "<h1>Giosu&egrave; 1</h1>"
body not contains "&Atilde;"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# ---------------------------------------------------------------------------
# bibbia/index.php: same (line 19 + htmlentities "UTF-8"), in the list of books.
GET {{base}}/bibbia/index.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - La Sacra Bibbia"
body contains "<a href=\"libro.php?n=6\" title=\"Giosu&egrave;\">Giosu&egrave;</a>"
body not contains "&Atilde;"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# ---------------------------------------------------------------------------
# commentario/libro.php: htmlentities "UTF-8" on the book name from the database.
# The name comes from Database/libri.txt, now UTF-8 (it was Latin-1 and was cut
# short to "Giosu" on import).
GET {{base}}/commentario/libro.php?n=6
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Commentario su Giosuè"
xpath "normalize-space(//h1)" == "Giosuè"
body not contains "&Atilde;"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# commentario/libro.php (continued): a book with a plain ASCII name.
GET {{base}}/commentario/libro.php?n=47
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Commentario su Matteo"
xpath "normalize-space(//h1)" == "Matteo"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# ---------------------------------------------------------------------------
# abbrev.php: str_replace("è", "&egrave;", Nome) now looks for UTF-8 "è",
# which is what the database returns. Joshua's name comes from libri.txt (see above).
GET {{base}}/abbrev.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Abbreviazioni"
body contains "<tr><td>Genesi</td><td>Gen</td>"
body contains "<tr><td>Giosu&egrave;</td><td>Gios</td>"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# ---------------------------------------------------------------------------
# riassunti/riassunto.php: "Giosuè" in the list of books (line 90), used for meta keywords.
GET {{base}}/riassunti/riassunto.php?libro=6&capitolo=1
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Un riassunto di Giosuè 1, generato dall'intelligenza artificiale"
body contains "<meta name=\"keywords\" content=\"Giosuè, riassunto,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# ---------------------------------------------------------------------------
# panoramica/chiesa.php: "tribù" in the page text (line 51).
GET {{base}}/panoramica/chiesa.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - La chiesa (Atti e Lettere)"
body contains "Anche in alcune tribù, dove"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists


# ---------------------------------------------------------------------------
# intro/*.php: description and keywords set at the top of each file, printed by capo.php.

# intro/che-cose-la-bibbia.php: description (line 2) and image alt text (line 20)
GET {{base}}/intro/che-cose-la-bibbia.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Che cos'è la Bibbia"
body contains "<meta name=\"description\" content=\"Che cos'è la Bibbia\" />"
xpath "string(//img[contains(@src,'bibbia_aperta.jpg')]/@alt)" == "Cosa è la Bibbia?"
body contains "alt=\"Cosa è la Bibbia?\""
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/come_ricevuto_bibbia.php: keywords (line 3)
GET {{base}}/intro/come_ricevuto_bibbia.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Come abbiamo ricevuto la Bibbia"
body contains "<meta name=\"keywords\" content=\"macarthur,rivelazione,ispirazione,canonicità,preservazione,trasmissione,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/croce.php: keywords (line 3)
GET {{base}}/intro/croce.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Che cosa è successo alla croce?"
body contains "<meta name=\"keywords\" content=\"croce,Ges&ugrave;,gesù,teologia,dottrina,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/eventi_vita_cristo.php: keywords (line 3)
GET {{base}}/intro/eventi_vita_cristo.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Guida allo studio della Bibbia Appendice 5. Eventi importanti nella vita di Cristo"
body contains "<meta name=\"keywords\" content=\"cristo,gesù cristo,gesù,vita,eventi,cronologia,studio,studio biblico,guida,McGarvey,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/fidando.php: keywords (line 3)
GET {{base}}/intro/fidando.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Fidandomi di Gesù sono..."
body contains "<meta name=\"keywords\" content=\"fede,fidarsi,Ges&ugrave;,gesù,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/parabole.php: keywords (line 3). Not linked from the site (docker/unused-files.md).
GET {{base}}/intro/parabole.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Le parabole di Gesù"
body contains "<meta name=\"keywords\" content=\"parabola,parabole,Ges&ugrave;,gesù,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/parabole_gesu_cristo.php: keywords (line 3)
GET {{base}}/intro/parabole_gesu_cristo.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Le parabole di Gesù Cristo"
body contains "<meta name=\"keywords\" content=\"parabola,parabole,Ges&ugrave; Cristo,Ges&ugrave;,gesù,gesù cristo,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/profezie.php: keywords (line 3)
GET {{base}}/intro/profezie.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Profezie che riguardano Gesù"
body contains "<meta name=\"keywords\" content=\"profezia,profezie,Ges&ugrave;,gesù,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/titoli_cristo_gesu.php: keywords (line 3)
GET {{base}}/intro/titoli_cristo_gesu.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Alcuni titoli di Cristo Gesù"
body contains "<meta name=\"keywords\" content=\"cristo gesù,gesù,cristo ges&ugrave;,ges&ugrave;,teologia,dottrina,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/titoli_gesu.php: keywords (line 3). Not linked from the site (docker/unused-files.md).
GET {{base}}/intro/titoli_gesu.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - Alcuni titoli di Gesù"
body contains "<meta name=\"keywords\" content=\"gesù,ges&ugrave;,teologia,dottrina,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists

# intro/verita_della_bibbia.php: keywords (line 3)
GET {{base}}/intro/verita_della_bibbia.php
HTTP 200
[Asserts]
xpath "normalize-space(//title)" == "La Sacra Bibbia - 10 motivi per credere nella Bibbia"
body contains "<meta name=\"keywords\" content=\"affidabilità, verità, apologetica,bibbia,"
body not contains "Ã"
regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists
regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists
