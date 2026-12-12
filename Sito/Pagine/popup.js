// Riferimenti, frasi, versioni e brani sono codificati in UTF-8 con encodeURIComponent(),
// come in berea_codice.js: "Giosuè 1:1" diventa Giosu%C3%A8%201%3A1 anche sui siti
// in Latin-1 che usano questo file.

function popup(rif) {
// anche nel file per i riferimenti (berea_codice.js, popupRif)
var vers = "";
for (var i=1; i<arguments.length; i++)
  vers += '&versioni[]=' + encodeURIComponent(arguments[i]);
finpopup = window.open('https://www.laparola.net/testop.php?riferimento='+encodeURIComponent(rif)+vers,'popup','height=400,width=300,resizable=1,scrollbars=1,screenX=0,screenY=0,left=0,top=0,toolbar=0,location=0,directories=0,status=0,menubar=0');
finpopup.focus();
}

function popupr(frase) {
var arg = "";
if (arguments.length>1)
  arg += '&versione=' + encodeURIComponent(arguments[1]);
if (arguments.length>2)
  arg += '&brano=' + encodeURIComponent(arguments[2]);
finpopup = window.open('https://www.laparola.net/ricercap.php?frase='+encodeURIComponent(frase)+arg,'popup','height=400,width=300,resizable=1,scrollbars=1,screenX=0,screenY=0,left=0,top=0,toolbar=0,location=0,directories=0,status=0,menubar=0');
finpopup.focus();
}
