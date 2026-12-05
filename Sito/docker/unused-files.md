# Files in `Pagine/` that the image does not need

Generated 2026-12-04 from commit `07264e527` (branch `improvements`).
`Pagine/` holds about 83,000 files and 3.1 GB. This list covers two groups of files
that could be left out of the image (for example in `docker/Dockerfile.test.dockerignore`)
without breaking any page of the site.

Nothing has been removed yet: this is a reference for deciding.

## How this was found

- A file counts as **referenced** when its name (plain, URL-encoded or as an HTML entity)
  appears in another page, script, stylesheet or XML file, and that file can be reached
  from the home page or from the programs' update lists (`aggiorna*.xml`).
- Matching is by file name, not full path, so it errs on the side of keeping files.
- `app/content/` (the Bible reader's texts, 1.2 GB) was checked separately: all 62 text
  folders are listed in its `texts.json`, so all of it is needed.

**Limits:** this is a static analysis of the code. It cannot see visits that arrive from
outside (search engines, old bookmarks, links from other sites). A few weeks of web server
access logs would confirm the uncertain cases, mostly the small pages in group 1.

## Summary

| Group | Files | Size |
|---|---:|---:|
| 1. Not referenced by anything | 363 | 260.1 MB |
| 2. Downloads only fetched by the desktop/mobile programs from laparola.net | 164 | 716.9 MB |
| **Total that could be left out** | **527** | **977.0 MB** |

## 1. Not referenced by anything (260.1 MB)

Notable items:

- `nomi/AG/Assets/`: videos and audio (landscape and night-sky clips, a VLC screen recording),
  about 175 MB, with web-editor leftovers (`_notes/dwsync.xml`, `Thumbs.db`).
- Flash videos (`*.swf`) in `programma/` and `v7/`: no browser has played Flash since 2021,
  and the video page loads them from `www.laparola.net` anyway.
- Old app versions (`file/laparola1.1.64.apk`, `file/laparola1.2.0.apk`), `app/index.old.html`,
  old JavaScript libraries in `stili/` (prototype, scriptaculous), Word source documents (`*.doc`).
- `interlineare/sbl_interlineare.csv` (13 MB) and `panoramica/panoramica.jpg` (9.8 MB):
  look like source material; worth a glance before removing.
- Small PHP pages that nothing links to (old FAQ entries, `quotcron.php`, `sinossi_tutta.php`, ...).
  They save no space and may still get visitors from search engines.
- `app/api.php` is **not** in this list (its name appears in the reader's config comments),
  but it is already excluded from the image for security reasons: see the dockerignore file.

### `nomi` (175.4 MB)

| Path | Size | Note |
|---|---:|---|
| `nomi/Enciclopedia biblica (libro).doc` | 1.4 MB |  |
| `nomi/Enciclopedia biblica.doc` | 1.4 MB |  |
| `nomi/AG/Assets/Cielo Notturno visto in Time-lapse Vicino all'Osservatorio Paranal, a 2635m di Altitudine - HD (256kbit).m4a` | 1.7 MB |  |
| `nomi/AG/Assets/Cielo Notturno visto in Time-lapse Vicino all'Osservatorio Paranal, a 2635m di Altitudine - HD (BQ).jpg` | 122 KB |  |
| `nomi/AG/Assets/Cielo stellato (480p).mp4` | 27.0 MB |  |
| `nomi/AG/Assets/New Zealand, Nature Landscapes (1080p).mp4` | 65.6 MB |  |
| `nomi/AG/Assets/New Zealand, Nature Landscapes (256kbit).m4a` | 6.3 MB |  |
| `nomi/AG/Assets/New Zealand, Nature Landscapes (BQ).jpg` | 105 KB |  |
| `nomi/AG/Assets/cielo.css` | 3 KB |  |
| `nomi/AG/Assets/cielo16gen2015.css` | 2 KB |  |
| `nomi/AG/Assets/cielonotturnogiorno.mp4` | 8.5 MB |  |
| `nomi/AG/Assets/commenti.css` | 1 KB |  |
| `nomi/AG/Assets/santorosariovvv.css` | 12 KB |  |
| `nomi/AG/Assets/testoverdana16APR14.css` | 2 KB |  |
| `nomi/AG/Assets/testoverdana17GEN2015.css` | 2 KB |  |
| `nomi/AG/Assets/vlc-record-2015-01-26-18h23m59s-Elementi multimediali1.mp4-.mp4` | 62.7 MB |  |
| `nomi/AG/Assets/_notes/` | 1 KB | whole folder, 1 files |
| `nomi/AG/img/A001.JPG` | 29 KB |  |
| `nomi/AG/img/O181.JPG` | 22 KB |  |
| `nomi/AG/img/O181.htm` | 7 KB |  |
| `nomi/AG/img/Z109.JPG` | 30 KB |  |
| `nomi/AG/img/cronologia dei nomi.txt` | 3 KB |  |
| `nomi/AG/img/nomi/Abdi.html` | 2 KB |  |
| `nomi/AG/img/nomi/Abdia.html` | 2 KB |  |
| `nomi/AG/img/nomi/Abia.html` | 2 KB |  |
| `nomi/AG/img/nomi/Abiail.html` | 3 KB |  |
| `nomi/AG/img/nomi/Abigail.html` | 3 KB |  |
| `nomi/AG/img/nomi/Abimelec.html` | 3 KB |  |
| `nomi/AG/img/nomi/Abramo.html` | 5 KB |  |
| `nomi/AG/img/nomi/Acab.html` | 4 KB |  |
| `nomi/AG/img/nomi/Acan.html` | 2 KB |  |
| `nomi/AG/img/nomi/Acan1.html` | 1 KB |  |
| `nomi/AG/img/nomi/Acazia.html` | 2 KB |  |
| `nomi/AG/img/nomi/Accub.html` | 2 KB |  |
| `nomi/AG/img/nomi/Adad.html` | 2 KB |  |
| `nomi/AG/img/nomi/Adaia.html` | 1 KB |  |
| `nomi/AG/img/nomi/Aiia.html` | 2 KB |  |
| `nomi/AG/img/nomi/Aitub.html` | 2 KB |  |
| `nomi/AG/img/nomi/Alvan.html` | 1 KB |  |
| `nomi/AG/img/nomi/Amaria.html` | 3 KB |  |
| `nomi/AG/img/nomi/Amaria3.html` | 1 KB |  |
| `nomi/AG/img/nomi/Amasai.html` | 2 KB |  |
| `nomi/AG/img/nomi/Amasia.html` | 4 KB |  |
| `nomi/AG/img/nomi/Ammon.html` | 6 KB |  |
| `nomi/AG/img/nomi/Amon.html` | 2 KB |  |
| `nomi/AG/img/nomi/Amos.html` | 2 KB |  |
| `nomi/AG/img/nomi/Amram.html` | 3 KB |  |
| `nomi/AG/img/nomi/Amsi.html` | 2 KB |  |
| `nomi/AG/img/nomi/Ana.html` | 2 KB |  |
| `nomi/AG/img/nomi/Anani.html` | 2 KB |  |
| `nomi/AG/img/nomi/Anania.html` | 6 KB |  |
| `nomi/AG/img/nomi/Appaim.html` | 1 KB |  |
| `nomi/AG/img/nomi/Asaf.html` | 3 KB |  |
| `nomi/AG/img/nomi/Asaia.html` | 2 KB |  |
| `nomi/AG/img/nomi/Ascer.html` | 3 KB |  |
| `nomi/AG/img/nomi/Assir.html` | 2 KB |  |
| `nomi/AG/img/nomi/Avila.html` | 2 KB |  |
| `nomi/AG/img/nomi/Avila2.html` | 1 KB |  |
| `nomi/AG/img/nomi/Azareel.html` | 2 KB |  |
| `nomi/AG/img/nomi/Azareel5.html` | 1 KB |  |
| `nomi/AG/img/nomi/Bani.html` | 4 KB |  |
| `nomi/AG/img/nomi/Berechia3.html` | 1 KB |  |
| `nomi/AG/img/nomi/Betuel.html` | 2 KB |  |
| `nomi/AG/img/nomi/Bunni.html` | 2 KB |  |
| `nomi/AG/img/nomi/Canani5.html` | 2 KB |  |
| `nomi/AG/img/nomi/Cori1.html` | 1 KB |  |
| `nomi/AG/img/nomi/Ebal3.html` | 1 KB |  |
| `nomi/AG/img/nomi/Edsdra2.html` | 2 KB |  |
| `nomi/AG/img/nomi/Eleazaro1.html` | 1 KB |  |
| `nomi/AG/img/nomi/Elioenai3.html` | 1 KB |  |
| `nomi/AG/img/nomi/Eliud.html` | 1 KB |  |
| `nomi/AG/img/nomi/Eman1.html` | 1 KB |  |
| `nomi/AG/img/nomi/Er.html` | 2 KB |  |
| `nomi/AG/img/nomi/Er3.html` | 1 KB |  |
| `nomi/AG/img/nomi/Esban.html` | 1 KB |  |
| `nomi/AG/img/nomi/Ghilalai.html` | 2 KB |  |
| `nomi/AG/img/nomi/Giuda4.html` | 1 KB |  |
| `nomi/AG/img/nomi/Ibsam.html` | 1 KB |  |
| `nomi/AG/img/nomi/Iecameam.html` | 1 KB |  |
| `nomi/AG/img/nomi/Ioa2.html` | 1 KB |  |
| `nomi/AG/img/nomi/Lotan.html` | 2 KB |  |
| `nomi/AG/img/nomi/Maai.html` | 2 KB |  |
| `nomi/AG/img/nomi/Maat2.html` | 1 KB |  |
| `nomi/AG/img/nomi/Manaat.html` | 1 KB |  |
| `nomi/AG/img/nomi/Mattan3.html` | 1 KB |  |
| `nomi/AG/img/nomi/Mattat1.html` | 1 KB |  |
| `nomi/AG/img/nomi/Mattatia2.html` | 1 KB |  |
| `nomi/AG/img/nomi/Mibsam.html` | 1 KB |  |
| `nomi/AG/img/nomi/Micael8.html` | 1 KB |  |
| `nomi/AG/img/nomi/Milalai.html` | 2 KB |  |
| `nomi/AG/img/nomi/Molid.html` | 1 KB |  |
| `nomi/AG/img/nomi/Mosa1.html` | 1 KB |  |
| `nomi/AG/img/nomi/Naara.html` | 2 KB |  |
| `nomi/AG/img/nomi/Naggai.html` | 1 KB |  |
| `nomi/AG/img/nomi/Nebadia.html` | 2 KB |  |
| `nomi/AG/img/nomi/Netaneel7.html` | 2 KB |  |
| `nomi/AG/img/nomi/Onam1.html` | 1 KB |  |
| `nomi/AG/img/nomi/Reabia.html` | 2 KB |  |
| `nomi/AG/img/nomi/Safufan.html` | 1 KB |  |
| `nomi/AG/img/nomi/Sefo2.html` | 1 KB |  |
| `nomi/AG/img/nomi/Semaia26.html` | 1 KB |  |
| `nomi/AG/img/nomi/Sidon.html` | 2 KB |  |
| `nomi/AG/img/nomi/Sobal1.html` | 2 KB |  |
| `nomi/AG/img/nomi/Ur1.html` | 2 KB |  |
| `nomi/AG/img/nomi/Zaccaria32.html` | 1 KB |  |
| `nomi/AG/img/nomi/Zimra.html` | 1 KB |  |
| `nomi/AG/img/nomi/Zitan.html` | 1 KB |  |
| `nomi/AG/img/nomi/corei.htm` | 2 KB |  |
| `nomi/AG/img/nomi/discussione errori.xls` | 37 KB |  |
| `nomi/AG/img/nomi/elam.htm` | 4 KB |  |
| `nomi/AG/img/nomi/gimirrai.htm` | 1 KB |  |
| `nomi/AG/img/nomi/iberi.htm` | 2 KB |  |
| `nomi/AG/img/nomi/muski.htm` | 2 KB |  |
| `nomi/AG/mappe/BOSCO-550x357pxl.JPG` | 22 KB |  |
| `nomi/AG/mappe/FONDO-BOSCO.JPG` | 19 KB |  |
| `nomi/AG/mappe/FONDO-BOSCO650.JPG` | 22 KB |  |
| `nomi/AG/mappe/PULSANTE-ON.GIF` | 1 KB |  |
| `nomi/AG/mappe/PULSANTE.GIF` | 1 KB |  |
| `nomi/AG/mappe/PalestinaNT.gif` | 27 KB |  |
| `nomi/AG/mappe/PalestinaNT.html` | 1 KB |  |
| `nomi/AG/mappe/TavolaGenti.html` | 1 KB |  |
| `nomi/AG/mappe/Thumbs.db` | 78 KB |  |
| `nomi/AG/mappe/cartina2.gif` | 9 KB |  |
| `nomi/AG/mappe/_notes/` | 5 KB | whole folder, 1 files |

### `file` (24.2 MB)

| Path | Size | Note |
|---|---:|---|
| `file/bibdos.zip` | 3.6 MB |  |
| `file/interlin.zip` | 1.8 MB |  |
| `file/laparola1.1.64.apk` | 3.9 MB |  |
| `file/laparola1.2.0.apk` | 10.6 MB |  |
| `file/nomigda.zip` | 1.4 MB |  |
| `file/nomirtf.zip` | 313 KB |  |
| `file/preghiera.rtf` | 130 KB |  |
| `file/vocabgda.zip` | 1.9 MB |  |
| `file/vocabrtf.zip` | 667 KB |  |

### `v7` (17.7 MB)

| Path | Size | Note |
|---|---:|---|
| `v7/01 Introduction.swf` | 3.9 MB |  |
| `v7/01 Introduzione.swf` | 2.9 MB |  |
| `v7/10 Leggere la Bibbia.swf` | 1.7 MB |  |
| `v7/10 Read the Bible.swf` | 2.2 MB |  |
| `v7/20 Ricercare la Bibbia.swf` | 2.1 MB |  |
| `v7/20 Search the Bible.swf` | 1.5 MB |  |
| `v7/CCAT MorphGNT transliterated.laparola.gz` | 846 KB |  |
| `v7/CCAT MorphGNT.laparola.gz` | 974 KB |  |
| `v7/LaParola.resources.dll.gz` | 37 KB |  |
| `v7/LaParola.resources.es.dll.gz` | 36 KB |  |
| `v7/Light.exe.gz` | 15 KB |  |
| `v7/Light.resources.dll.gz` | 2 KB |  |
| `v7/Light.resources.es.dll.gz` | 2 KB |  |
| `v7/Update.exe` | 23 KB |  |
| `v7/Update.resources.dll` | 6 KB |  |
| `v7/Update.resources.es.dll` | 6 KB |  |
| `v7/Versioni italiane.txt` | 1 KB |  |
| `v7/ZHubert.png` | 1 KB |  |
| `v7/ZHubert.xml` | 1 KB |  |
| `v7/laparola.chm.gz` | 465 KB |  |
| `v7/laparola.es.chm.gz` | 537 KB |  |
| `v7/laparola.it.chm.gz` | 447 KB |  |
| `v7/testi.dll.gz` | 51 KB |  |
| `v7/testi.tlb.gz` | 1 KB |  |

### `interlineare` (13.1 MB)

| Path | Size | Note |
|---|---:|---|
| `interlineare/book.php` | 15 KB |  |
| `interlineare/sbl_interlineare.csv` | 13.1 MB |  |

### `panoramica` (9.8 MB)

| Path | Size | Note |
|---|---:|---|
| `panoramica/apocalissebn.png` | 9 KB |  |
| `panoramica/panoramica.jpg` | 9.8 MB |  |

### `javafile` (8.1 MB)

| Path | Size | Note |
|---|---:|---|
| `javafile/manoscritti_del_nt.lpj` | 8.1 MB |  |

### `programma` (6.7 MB)

| Path | Size | Note |
|---|---:|---|
| `programma/01 Introduzione.swf` | 2.9 MB |  |
| `programma/10 Leggere la Bibbia.swf` | 1.7 MB |  |
| `programma/20 Ricercare la Bibbia.swf` | 2.1 MB |  |
| `programma/descrizione.php` | 1 KB |  |
| `programma/messaggi.json` | 4 KB |  |
| `programma/videotemplate.php` | 1 KB |  |

### `racconti_giustizia` (2.0 MB)

| Path | Size | Note |
|---|---:|---|
| `racconti_giustizia/Assistente.doc` | 108 KB |  |
| `racconti_giustizia/Detective PM.doc` | 142 KB |  |
| `racconti_giustizia/Direttore della Giustizia.doc` | 132 KB |  |
| `racconti_giustizia/Mercenario della Giustizia.doc` | 91 KB |  |
| `racconti_giustizia/Propiziatore.doc` | 89 KB |  |
| `racconti_giustizia/Racconti della Giustizia (libro).doc` | 489 KB |  |
| `racconti_giustizia/Racconti della Giustizia (tutti).doc` | 487 KB |  |
| `racconti_giustizia/Racconti della Giustizia.doc` | 29 KB |  |
| `racconti_giustizia/detective pm e assistente.jpg` | 508 KB |  |

### `brani` (986 KB)

| Path | Size | Note |
|---|---:|---|
| `brani/brani.sql` | 984 KB |  |
| `brani/updatebrani.php` | 1 KB |  |

### `immagini` (864 KB)

| Path | Size | Note |
|---|---:|---|
| `immagini/apri.gif` | 1 KB |  |
| `immagini/banner.gif` | 1 KB |  |
| `immagini/banner1.gif` | 185 KB |  |
| `immagini/banner2.jpg` | 14 KB |  |
| `immagini/banner3.png` | 28 KB |  |
| `immagini/banner_animato.gif` | 12 KB |  |
| `immagini/bannerc.jpg` | 2 KB |  |
| `immagini/bibbia.png` | 1 KB |  |
| `immagini/bibbiaLaParola.gif` | 1 KB |  |
| `immagini/bibbia_aperta_grande.jpg` | 308 KB |  |
| `immagini/bibbia_esempio.jpg` | 158 KB |  |
| `immagini/bibbia_esempio_piccolo.jpg` | 52 KB |  |
| `immagini/cerca.gif` | 1 KB |  |
| `immagini/cerca.png` | 1 KB |  |
| `immagini/cerca19.gif` | 1 KB |  |
| `immagini/chiudi.gif` | 1 KB |  |
| `immagini/chiudi.png` | 1 KB |  |
| `immagini/chiudi2.gif` | 1 KB |  |
| `immagini/fb_laparola.avif` | 10 KB |  |
| `immagini/fb_laparola.png` | 16 KB |  |
| `immagini/grad.gif` | 1 KB |  |
| `immagini/grad.png` | 1 KB |  |
| `immagini/la_parola.old.png` | 8 KB |  |
| `immagini/la_parola.webp` | 6 KB |  |
| `immagini/la_parola200.png` | 9 KB |  |
| `immagini/la_parola200.webp` | 7 KB |  |
| `immagini/la_parola300.png` | 16 KB |  |
| `immagini/la_parola300.webp` | 13 KB |  |
| `immagini/pulsante.gif` | 4 KB |  |
| `immagini/stampa.gif` | 1 KB |  |
| `immagini/xml.gif` | 1 KB |  |

### `app` (644 KB)

| Path | Size | Note |
|---|---:|---|
| `app/feedback.php` | 1 KB |  |
| `app/index-build.html` | 1 KB |  |
| `app/index-buildcdn.html` | 1 KB |  |
| `app/index.old.html` | 9 KB |  |
| `app/search.ashx` | 5 KB |  |
| `app/search.php` | 7 KB |  |
| `app/todo.txt` | 3 KB |  |
| `app/css/colors.css` | 1 KB |  |
| `app/css/images/add-document.svg` | 1 KB |  |
| `app/css/images/arrow-left-black.svg` | 1 KB |  |
| `app/css/images/arrow-left.svg` | 1 KB |  |
| `app/css/images/arrow-right-black.svg` | 1 KB |  |
| `app/css/images/audio.svg` | 1 KB |  |
| `app/css/images/dbs-logo-full.svg` | 2 KB |  |
| `app/css/images/dbs-logo-half.svg` | 1 KB |  |
| `app/css/images/dbs-logo.png` | 2 KB |  |
| `app/css/images/earth-black.svg` | 1 KB |  |
| `app/css/images/earth-gray-light.svg` | 2 KB |  |
| `app/css/images/faviconold.png` | 3 KB |  |
| `app/css/images/home-black.svg` | 1 KB |  |
| `app/css/images/home-gray-dark.svg` | 2 KB |  |
| `app/css/images/home-gray-light.svg` | 2 KB |  |
| `app/css/images/home-white.svg` | 2 KB |  |
| `app/css/images/languages-black.svg` | 1 KB |  |
| `app/css/images/languages-white.svg` | 2 KB |  |
| `app/css/images/mobile.fw.png` | 49 KB |  |
| `app/css/images/mobile.png` | 1 KB |  |
| `app/css/images/mobile.svg` | 1 KB |  |
| `app/css/images/openbook-black.svg` | 1 KB |  |
| `app/css/images/resize-icon.svg` | 1 KB |  |
| `app/js/bible/bible.data.ansi.js` | 32 KB |  |
| `app/js/bible/bible.data.json` | 15 KB |  |
| `app/js/bible/referencefinder.js` | 1 KB |  |
| `app/js/core/config-customx.js` | 1 KB |  |
| `app/js/lib/base32.js` | 6 KB |  |
| `app/js/lib/jquery.js` | 241 KB |  |
| `app/js/lib/jquery.mobile.min.js` | 12 KB |  |
| `app/js/lib/jquery-ui/` | 66 KB | whole folder, 10 files |
| `app/js/pagereader/pager.js` | 10 KB |  |
| `app/js/pagereader/readerapp.js` | 5 KB |  |
| `app/js/resources/az.js` | 2 KB |  |
| `app/js/resources/be.js` | 2 KB |  |
| `app/js/resources/bg.js` | 2 KB |  |
| `app/js/resources/bs.js` | 2 KB |  |
| `app/js/resources/ca.js` | 2 KB |  |
| `app/js/resources/ceb.js` | 2 KB |  |
| `app/js/resources/cs.js` | 2 KB |  |
| `app/js/resources/cy.js` | 2 KB |  |
| `app/js/resources/da.js` | 2 KB |  |
| `app/js/resources/el.js` | 3 KB |  |
| `app/js/resources/eo.js` | 2 KB |  |
| `app/js/resources/et.js` | 2 KB |  |
| `app/js/resources/eu.js` | 2 KB |  |
| `app/js/resources/fa.js` | 2 KB |  |
| `app/js/resources/fi.js` | 2 KB |  |
| `app/js/resources/ga.js` | 2 KB |  |
| `app/js/resources/gl.js` | 2 KB |  |
| `app/js/resources/gu.js` | 3 KB |  |
| `app/js/resources/hmn.js` | 2 KB |  |
| `app/js/resources/hr.js` | 2 KB |  |
| `app/js/resources/ht.js` | 2 KB |  |
| `app/js/resources/hu.js` | 2 KB |  |
| `app/js/resources/is.js` | 2 KB |  |
| `app/js/resources/iw.js` | 2 KB |  |
| `app/js/resources/jw.js` | 2 KB |  |
| `app/js/resources/ka.js` | 3 KB |  |
| `app/js/resources/km.js` | 3 KB |  |
| `app/js/resources/kn.js` | 3 KB |  |
| `app/js/resources/ko.js` | 2 KB |  |
| `app/js/resources/la.js` | 2 KB |  |
| `app/js/resources/lo.js` | 3 KB |  |
| `app/js/resources/lt.js` | 2 KB |  |
| `app/js/resources/lv.js` | 2 KB |  |
| `app/js/resources/mk.js` | 2 KB |  |
| `app/js/resources/mr.js` | 3 KB |  |
| `app/js/resources/ms.js` | 2 KB |  |
| `app/js/resources/mt.js` | 2 KB |  |
| `app/js/resources/nl.js` | 2 KB |  |
| `app/js/resources/no.js` | 2 KB |  |
| `app/js/resources/pl.js` | 2 KB |  |
| `app/js/resources/sk.js` | 2 KB |  |
| `app/js/resources/sl.js` | 2 KB |  |
| `app/js/resources/sq.js` | 2 KB |  |
| `app/js/resources/sr.js` | 2 KB |  |
| `app/js/resources/sv.js` | 2 KB |  |
| `app/js/resources/ta.js` | 3 KB |  |
| `app/js/resources/te.js` | 3 KB |  |
| `app/js/resources/th.js` | 3 KB |  |
| `app/js/resources/tl.js` | 2 KB |  |
| `app/js/resources/ur.js` | 2 KB |  |
| `app/js/resources/vi.js` | 2 KB |  |
| `app/js/resources/yi.js` | 2 KB |  |

### `stili` (243 KB)

| Path | Size | Note |
|---|---:|---|
| `stili/builder.js` | 4 KB |  |
| `stili/controls.js` | 34 KB |  |
| `stili/dragdrop.js` | 30 KB |  |
| `stili/effects.js` | 38 KB |  |
| `stili/prototype.js` | 121 KB |  |
| `stili/scriptaculous.js` | 2 KB |  |
| `stili/slider.js` | 10 KB |  |
| `stili/stampa_originale.css` | 1 KB |  |
| `stili/stilebase6book.css` | 1 KB |  |

### `(top level)` (239 KB)

| Path | Size | Note |
|---|---:|---|
| `README.md` | 1 KB |  |
| `android-chrome-192x192.png` | 11 KB |  |
| `android-chrome-512x512.png` | 33 KB |  |
| `apple-touch-icon-120x120.png` | 7 KB |  |
| `apple-touch-icon-152x152.png` | 10 KB |  |
| `berea_codice.js` | 14 KB |  |
| `bibbia1.html` | 33 KB |  |
| `cltreq.asp` | 1 KB |  |
| `favicon-32x32.old.png` | 1 KB |  |
| `greek.ttf` | 54 KB |  |
| `insbib.php` | 1 KB |  |
| `inserire_link.php` | 2 KB |  |
| `inserisci_testo.php` | 1 KB |  |
| `json_demo.htm` | 1 KB |  |
| `keywords.php` | 1 KB |  |
| `min.html` | 2 KB |  |
| `mstile-150x150.png` | 9 KB |  |
| `mstile-310x310.png` | 22 KB |  |
| `mstile-70x70.png` | 6 KB |  |
| `quotcron.php` | 3 KB |  |
| `ricercam.php` | 2 KB |  |
| `sinossi_tutta.php` | 15 KB |  |
| `testojsonp.php` | 1 KB |  |
| `testom.php` | 2 KB |  |
| `wiki.php` | 2 KB |  |
| `wikip.php` | 1 KB |  |

### `riflessioni` (113 KB)

| Path | Size | Note |
|---|---:|---|
| `riflessioni/filippesi/filippesi0.php` | 1 KB |  |
| `riflessioni/salmi/salmi.txt` | 112 KB |  |

### `greco` (33 KB)

| Path | Size | Note |
|---|---:|---|
| `greco/manuscritti.php` | 5 KB |  |
| `greco/text.txt` | 10 KB |  |
| `greco/zhubert.php` | 17 KB |  |

### `faq` (5 KB)

| Path | Size | Note |
|---|---:|---|
| `faq/dati_non_trovati.php` | 1 KB |  |
| `faq/ebraico_spazi.php` | 1 KB |  |
| `faq/hp1100.php` | 1 KB |  |
| `faq/icone.php` | 1 KB |  |
| `faq/palmare.php` | 1 KB |  |
| `faq/template domanda.php` | 1 KB |  |
| `faq/windows3.php` | 1 KB |  |

### `intro` (3 KB)

| Path | Size | Note |
|---|---:|---|
| `intro/parabole.php` | 2 KB |  |
| `intro/titoli_gesu.php` | 1 KB |  |

### `program` (1 KB)

| Path | Size | Note |
|---|---:|---|
| `program/videotemplate.php` | 1 KB |  |

### `commentario` (1 KB)

| Path | Size | Note |
|---|---:|---|
| `commentario/commentario.php` | 1 KB |  |

### `bibbia` (1 KB)

| Path | Size | Note |
|---|---:|---|
| `bibbia/bibbia.php` | 1 KB |  |

## 2. Downloads only fetched by the programs (716.9 MB)

`v7/`, `javafile/`, `programma/` and `file/` also serve modules and installers for the LaParola
Windows, Java and Android programs. The programs find them through update lists
(`programma/aggiorna*.xml`, `javafile/aggiorna*.xml`) whose URLs all point to
`https://www.laparola.net/...`, so they download from the original site, never from this server.

The files below are used **only** that way: no page of this site links to them with a local link.
They are only needed to run a full mirror of laparola.net.

**Keep the rest of these folders.** About 690 MB of them is linked locally by pages, mainly:

| Page | Linked files | Size |
|---|---:|---:|
| `program/addins.php` | 135 | 574.8 MB |
| `programma/windowsbeta.php` | 2 | 81.5 MB |
| `program/index.php` | 4 | 16.4 MB |
| `programma/linux.php` | 2 | 10.2 MB |
| `programma/windows.php` | 5 | 6.3 MB |
| `programma/android.php` | 1 | 3.7 MB |
| `programma/ios.php` | 6 | 2.5 MB |
| `greco/index.php` | 2 | 2.1 MB |

Removing those files would break the download links on those pages
(for example the English add-ins page `program/addins.php` links 135 modules in `v7/`).

Note: the `javafile/*.lpj` files are not even what the update lists point to
(they list `*.lpj.lzma` on laparola.net, which do not exist here).

| Path | Size | Note |
|---|---:|---|
| `javafile/aggiorna2.xml` | 37 KB |  |
| `javafile/aggiorna3.xml` | 38 KB |  |
| `javafile/bibbia_in_volgare.lpj` | 11.1 MB |  |
| `javafile/biblia_hebraica_stuttgartensia.lpj` | 19.1 MB |  |
| `javafile/c.e.i..lpj` | 10.3 MB |  |
| `javafile/commentario_abbreviato_di_matthew_henry.lpj` | 9.8 MB |  |
| `javafile/commentario_completo_di_matthew_henry.lpj` | 82.0 MB |  |
| `javafile/commentario_del_nuovo_testamento.lpj` | 33.7 MB |  |
| `javafile/commentario_di_giovanni_calvino.lpj` | 34.5 MB |  |
| `javafile/commentario_sul_testo_greco_delle_epistole_di_paolo.lpj` | 9.2 MB |  |
| `javafile/commento_di_frederick_brotherton_meyer.lpj` | 6.6 MB |  |
| `javafile/cornilescu.lpj` | 9.9 MB |  |
| `javafile/darby.lpj` | 8.9 MB |  |
| `javafile/diodati.lpj` | 9.7 MB |  |
| `javafile/enciclopedia_biblica.lpj` | 3.6 MB |  |
| `javafile/french_darby.lpj` | 9.9 MB |  |
| `javafile/hitchcock's_bible_names_dictionary.lpj` | 280 KB |  |
| `javafile/interlineare_nuova_riveduta.lpj` | 10.3 MB |  |
| `javafile/interlineare_nuova_riveduta_(1994).lpj` | 10.3 MB |  |
| `javafile/interlineare_riveduta_2020.lpj` | 10.3 MB |  |
| `javafile/joao_ferreira_de_almeida_atualizada.lpj` | 9.0 MB |  |
| `javafile/lexham_english_bible.lpj` | 9.8 MB |  |
| `javafile/literal_standard_version.lpj` | 9.0 MB |  |
| `javafile/martini.lpj` | 10.9 MB |  |
| `javafile/note_della_bibbia_di_ginevra.lpj` | 10.3 MB |  |
| `javafile/note_di_albert_barnes_sulla_bibbia.lpj` | 80.1 MB |  |
| `javafile/nuova_diodati.lpj` | 9.5 MB |  |
| `javafile/nuova_riveduta.lpj` | 9.3 MB |  |
| `javafile/nuova_riveduta_(1994).lpj` | 9.5 MB |  |
| `javafile/reina_valera.lpj` | 9.1 MB |  |
| `javafile/riassunti.lpj` | 7.2 MB |  |
| `javafile/ricciotti.lpj` | 10.5 MB |  |
| `javafile/riveduta_(luzzi).lpj` | 9.4 MB |  |
| `javafile/riveduta_2020.lpj` | 9.5 MB |  |
| `javafile/sbl_greek_new_testament.lpj` | 5.6 MB |  |
| `javafile/sbl_greek_new_testament_transliterated.lpj` | 2.4 MB |  |
| `javafile/sicilianu.lpj` | 406 KB |  |
| `javafile/tesoro_di_davide.lpj` | 30.3 MB |  |
| `javafile/tintori.lpj` | 10.2 MB |  |
| `javafile/updated_gdansk_bible.lpj` | 9.1 MB |  |
| `javafile/vincent's_word_studies.lpj` | 13.4 MB |  |
| `javafile/westminster_leningrad_codex_morphological.lpj` | 29.1 MB |  |
| `javafile/world_english_bible.lpj` | 8.8 MB |  |
| `programma/Harmony of the Gospels.xml` | 63 KB |  |
| `programma/aggiorna.xml` | 75 KB |  |
| `programma/aggiorna8.xml` | 76 KB |  |
| `programma/aggiorna_it.xml` | 76 KB |  |
| `v7/4 English translations search.xml` | 1 KB |  |
| `v7/7 Sections, 1 for Every Day of the Week.xml` | 17 KB |  |
| `v7/Albero genealogico di Erode.image_link` | 1 KB |  |
| `v7/Albert Barnes' Notes.laparola.gz` | 31.4 MB |  |
| `v7/Aleppo Codex.xml` | 48 KB |  |
| `v7/Alexandrinus.xml` | 28 KB |  |
| `v7/All the Bible in a Year, 4 Readings per Day.xml` | 42 KB |  |
| `v7/Bible with Apocrypha in a Year, 2 Readings per Day.xml` | 25 KB |  |
| `v7/BibleGateway 5 English translations.xml` | 1 KB |  |
| `v7/Brenton's English Septuagint Additional.laparola.gz` | 167 KB |  |
| `v7/Brenton's English Septuagint.laparola.gz` | 3.4 MB |  |
| `v7/Calvin Hymnary Project.xml` | 1 KB |  |
| `v7/Christian Classics Etheral Library.xml` | 1 KB |  |
| `v7/Codex Bezae Greek.xml` | 45 KB |  |
| `v7/Codex Bezae Latin.xml` | 45 KB |  |
| `v7/Commentari italiani` | 1 KB |  |
| `v7/Commentario di Lutero su Galati.laparola.gz` | 411 KB |  |
| `v7/Crosswalk NIV search.xml` | 1 KB |  |
| `v7/Crosswalk NIV.xml` | 1 KB |  |
| `v7/DeMauro.xml` | 1 KB |  |
| `v7/Dictionary.xml` | 1 KB |  |
| `v7/Dizionari italiani` | 1 KB |  |
| `v7/Doré Bible Illustrations.laparola.gz` | 24 KB |  |
| `v7/Doré Bible Illustrations.lptar` | 5.8 MB |  |
| `v7/Easton's Bible Dictionary.laparola.gz` | 2.8 MB |  |
| `v7/Encyclopedia.xml` | 1 KB |  |
| `v7/English Bibles` | 1 KB |  |
| `v7/English Commentaries` | 1 KB |  |
| `v7/English Dictionaries` | 1 KB |  |
| `v7/Esodo.image_link` | 2 KB |  |
| `v7/Esposizione del libro di Proverbi.laparola.gz` | 1.3 MB |  |
| `v7/FreeTranslation en-it.xml` | 1 KB |  |
| `v7/FreeTranslation it-en.xml` | 1 KB |  |
| `v7/From the Beginning to the End.xml` | 17 KB |  |
| `v7/Gerusalemme nel NT.image_link` | 1 KB |  |
| `v7/Gerusalemme nel VT.image_link` | 1 KB |  |
| `v7/Google Books.xml` | 1 KB |  |
| `v7/Google en-it.xml` | 1 KB |  |
| `v7/Google it-en.xml` | 1 KB |  |
| `v7/Google.xml` | 1 KB |  |
| `v7/Great Isaiah Scroll.xml` | 5 KB |  |
| `v7/Greek New Testament` | 1 KB |  |
| `v7/Greek audio.xml` | 3 KB |  |
| `v7/Harmony of the Gospels.xml` | 63 KB |  |
| `v7/Hebrew audio.xml` | 1 KB |  |
| `v7/Hitchcock's Bible Names Dictionary.laparola.gz` | 121 KB |  |
| `v7/HyperDictionary.xml` | 1 KB |  |
| `v7/Illustrazioni bibliche di Doré.laparola.gz` | 29 KB |  |
| `v7/Illustrazioni bibliche di Doré.lptar` | 5.8 MB |  |
| `v7/In Chronological Order.xml` | 20 KB |  |
| `v7/Jesus' Parables.xml` | 4 KB |  |
| `v7/Jewish Encyclopedia.xml` | 1 KB |  |
| `v7/João Ferreira de Almeida Atualizada.laparola.gz` | 3.5 MB |  |
| `v7/Kata Biblon Greek word.xml` | 1 KB |  |
| `v7/Kata Biblon.xml` | 1 KB |  |
| `v7/La Parola è vita ricerca.xml` | 1 KB |  |
| `v7/La Parola è vita.xml` | 1 KB |  |
| `v7/LaParola Greek word.xml` | 1 KB |  |
| `v7/LaParola Greek.xml` | 1 KB |  |
| `v7/LaParola studi.xml` | 1 KB |  |
| `v7/LaParola.exe.gz` | 567 KB |  |
| `v7/LaParola.xml` | 1 KB |  |
| `v7/Liturgical Calendar 2004.xml` | 38 KB |  |
| `v7/Liturgical Calendar 2005.xml` | 39 KB |  |
| `v7/Logos Bible.xml` | 1 KB |  |
| `v7/Logos Dictionary.xml` | 1 KB |  |
| `v7/Logos Greek Strongs.xml` | 1 KB |  |
| `v7/Logos Search Topic.xml` | 1 KB |  |
| `v7/Logos Word Study.xml` | 1 KB |  |
| `v7/Manuscript Comparator.xml` | 1 KB |  |
| `v7/Matthew Henry's Commentary.laparola.gz` | 27.9 MB |  |
| `v7/Matthew Henry's Concise Commentary.laparola.gz` | 3.7 MB |  |
| `v7/Message of the Gospel.xml` | 1 KB |  |
| `v7/Miracles.xml` | 15 KB |  |
| `v7/Mondo dei patriarchi.image_link` | 3 KB |  |
| `v7/Münster.xml` | 1 KB |  |
| `v7/Nave's Topical Bible.laparola.gz` | 2.5 MB |  |
| `v7/NeXt Bible Study Dictionary.xml` | 1 KB |  |
| `v7/NeXt Bible.xml` | 1 KB |  |
| `v7/Notepad.xml` | 1 KB |  |
| `v7/OT once, NT and Psalms twice (McCheyne).xml` | 39 KB |  |
| `v7/OT, NT, Psalm, Proverb.xml` | 44 KB |  |
| `v7/OpenBible.xml` | 1 KB |  |
| `v7/Palestina nel NT.image_link` | 2 KB |  |
| `v7/Palestina nel VT.image_link` | 4 KB |  |
| `v7/People's New Testament.laparola.gz` | 2.5 MB |  |
| `v7/Prayers.xml` | 2 KB |  |
| `v7/Prophecies Fulfilled by Jesus.xml` | 11 KB |  |
| `v7/Prophecies about Jesus.xml` | 19 KB |  |
| `v7/Quotations.xml` | 50 KB |  |
| `v7/Regni di Israele.image_link` | 4 KB |  |
| `v7/Samuel-Kings-Chronicles.xml` | 14 KB |  |
| `v7/SermonAudio.xml` | 1 KB |  |
| `v7/SermonCentral.xml` | 1 KB |  |
| `v7/Sicilianu.laparola.gz` | 139 KB |  |
| `v7/Sinaiticus.xml` | 26 KB |  |
| `v7/Smith's Bible Dictionary.laparola.gz` | 2.9 MB |  |
| `v7/Strong's Greek Dictionary.laparola.gz` | 1.1 MB |  |
| `v7/Strong's Hebrew Dictionary.laparola.gz` | 1.5 MB |  |
| `v7/Tempio nel NT.image_link` | 1 KB |  |
| `v7/The Pilgrim's Progress.laparola.gz` | 528 KB |  |
| `v7/Tischendorf.xml` | 223 KB |  |
| `v7/Torrey's New Topical Textbook.laparola.gz` | 1.4 MB |  |
| `v7/Uniformità alla Volontà di Dio.laparola.gz` | 62 KB |  |
| `v7/Updated Gdansk Bible.laparola.gz` | 3.1 MB |  |
| `v7/Vaticanus.xml` | 30 KB |  |
| `v7/Viaggi di Paolo.image_link` | 5 KB |  |
| `v7/Vincent's Word Studies.laparola.gz` | 4.4 MB |  |
| `v7/Vocabolario greco-italiano.laparola.gz` | 2.1 MB |  |
| `v7/Washingtonensis.xml` | 38 KB |  |
| `v7/Well-known Passages.xml` | 3 KB |  |
| `v7/Weymouth's New Testament in Modern Speech.laparola.gz` | 1003 KB |  |
| `v7/Wikipedia (en).xml` | 1 KB |  |
| `v7/Wikipedia (it).xml` | 1 KB |  |
| `v7/Young's Literal Translation.laparola.gz` | 3.6 MB |  |
| `v7/e-sword.xml` | 1 KB |  |
| `v7/p46.xml` | 15 KB |  |
