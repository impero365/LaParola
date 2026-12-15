<?
function sanitizeVariabile($v) {
    $v = preg_replace_callback('/%[0-9A-F]{2}/i', function($match) {
        return strtolower($match[0]);
    }, $v);
    $v = str_replace(['<', '>', '"'], '', $v);
    $v = str_replace(['%3c', '%3e', '%22'], '', $v);
    return $v;
}

$parametri = "";
$utf8 = (isset($_REQUEST["utf8"])?(int)($_REQUEST["utf8"]):0);

$brano = (isset($_REQUEST["brano"])?$_REQUEST["brano"]:"");
$brano = sanitizeVariabile($brano);
if (!mb_check_encoding($brano, "UTF-8"))   // Latin-1: old links
  $brano = mb_convert_encoding($brano, "UTF-8", "ISO-8859-1");
if ($brano!="")
	$parametri .= "&brano=".urlencode($brano);

$frase = (isset($_REQUEST["frase"])?$_REQUEST["frase"]:"");
$frase = str_replace("\\\"", "&quot;", $frase);
$frase = sanitizeVariabile($frase);
$frase = str_replace("\'", "' ", $frase);
$frase = str_replace("  ", " ", $frase);
if (!mb_check_encoding($frase, "UTF-8"))   // Latin-1: old links
  $frase = mb_convert_encoding($frase, "UTF-8", "ISO-8859-1");
if ($frase!="")
	$parametri .= "&frase=".urlencode(str_replace("\\\\","\\",$frase));

$riferimento_predefinito = "Genesi 1:1";
$riferimento = (isset($_REQUEST["riferimento"])?$_REQUEST["riferimento"]:"");
$riferimento = sanitizeVariabile($riferimento);
// $brano, $frase and $riferimento are UTF-8 from here on, like the rest of the site.
// Latin-1 still arrives from old links (also those made by the old Latin-1 home pages)
// and from old copies of berea.js, which use escape() ("Giosu%E8" instead of "Giosu%C3%A8").
if (!mb_check_encoding($riferimento, "UTF-8"))
  $riferimento = mb_convert_encoding($riferimento, "UTF-8", "ISO-8859-1");
if ($riferimento=="")
	$riferimento = $riferimento_predefinito;
else
	$parametri .= "&riferimento=".urlencode($riferimento);
	
$formato_rif = (isset($_POST["formato_rif"])?$_POST["formato_rif"]:"xx");
if ($formato_rif=="xx")
  $formato_rif = isset($_GET["formato_rif"])?$_GET["formato_rif"]:"xx";
if ($formato_rif=="xx")
  $formato_rif = isset($_REQUEST["formato_rif"])?$_REQUEST["formato_rif"]:"xx";
if ($formato_rif=="xx")
  $formato_rif = isset($_COOKIE["formato_rif"])?$_COOKIE["formato_rif"]:"auto";
  
$formatiPermessi = ['auto', 'nn', 'dv', 'vp'];
if (!is_string($formato_rif) ||
    !in_array($formato_rif, $formatiPermessi, true)) {
    $formato_rif = 'auto';
}

if ($formato_rif!="auto" && $formato_rif!="nn") {
  SetCookie("formato_rif", $formato_rif, time()+3600000);
  $parametri .= "&formato_rif=$formato_rif";
}

if ($utf8==1)
  $parametri .= "&utf8=1";
?>
