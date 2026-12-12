<?
$formato_rif = (isset($_POST["formato_rif"])?$_POST["formato_rif"]:"xx");
if ($formato_rif=="xx")
  $formato_rif = isset($_GET["formato_rif"])?$_GET["formato_rif"]:"xx";
if ($formato_rif=="xx")
  $formato_rif = isset($_REQUEST["formato_rif"])?$_REQUEST["formato_rif"]:"auto";

$riferimento = (isset($_REQUEST["riferimento"])?$_REQUEST["riferimento"]:"");
if (!mb_check_encoding($riferimento, "UTF-8"))   // old Latin-1 link (e.g. Giosu%E8 from berea.js)
  $riferimento = mb_convert_encoding($riferimento, "UTF-8", "ISO-8859-1");
if (isset($_REQUEST["versioni"]))
  $versioni = $_REQUEST["versioni"];
else
  $versioni[] = "Nuova Riveduta";

    include("conn.php");
    include("vistesto.php");
    vistesto($riferimento, $versioni, $formato_rif);
    echo "<p>Da <a href='https://www.laparola.net/'>LaParola</a></p>\n";
?>
