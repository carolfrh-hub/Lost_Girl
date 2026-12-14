<#
  SINCRONIZAR NEOCITIES
  ---------------------
  Genera/actualiza la carpeta "Neocities/" a partir de la version de desarrollo
  (index.html, style.css, src/*). La version de desarrollo NO se modifica.

  - Audios y videos -> enlaces de files.catbox.moe (Neocities gratis no permite mp3/wav/mp4).
  - Imagenes locales -> se copian a Neocities/img/ con nombres sin espacios ni acentos.

  Uso (desde la raiz del proyecto):
      powershell -ExecutionPolicy Bypass -File .\sincronizar-neocities.ps1
#>
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$out  = Join-Path $root 'Neocities'
$utf8 = New-Object System.Text.UTF8Encoding($false)

# ---------- Medios remotos (catbox) ----------
$CAT = @{
  cowardPreacher = 'https://files.catbox.moe/rpnzil.mp3'
  coward         = 'https://files.catbox.moe/xxjdze.wav'
  findMe         = 'https://files.catbox.moe/hdsocv.wav'
  findHer        = 'https://files.catbox.moe/gicdy8.wav'
  findHerPreach  = 'https://files.catbox.moe/drrrcy.mp3'
  gente          = 'https://files.catbox.moe/xzbe7q.mp3'
  huesosCorto    = 'https://files.catbox.moe/v9vapu.mp3'
  huesosLargo    = 'https://files.catbox.moe/68lm4h.mp3'
  iSeeYouPreach  = 'https://files.catbox.moe/d1q7st.mp3'
  noMeDejes      = 'https://files.catbox.moe/eue0ob.mp3'
  nivel          = 'https://files.catbox.moe/umn6w8.wav'
  presentacion   = 'https://files.catbox.moe/9of1bq.wav'
  pleaseFindMe   = 'https://files.catbox.moe/aol5qa.mp3'
  idiotVideo     = 'https://files.catbox.moe/8r0ojn.mp4'
  preacherSfx    = 'https://files.catbox.moe/l8b6r7.mp3'
  tienesQue      = 'https://files.catbox.moe/qviiws.mp3'
  vuelve         = 'https://files.catbox.moe/69czay.mp3'
}

# ---------- Imagenes locales a copiar (origen -> destino dentro de Neocities/) ----------
$IMAGES = [ordered]@{
  'Recursos\Bienvenida\Ojos sin pupila.png'                 = 'img\ojos-sin-pupila.png'
  'Recursos\Bienvenida\Sonrisa.png'                         = 'img\sonrisa.png'
  'Recursos\Bienvenida\Dess lago.jpg'                       = 'img\dess-lago.jpg'
  'Recursos\Bienvenida\Screamer_1.jpg'                      = 'img\screamer-1.jpg'
  'Recursos\Bienvenida\Screamer_2.jpg'                      = 'img\screamer-2.jpg'
  'Recursos\Game\Folder.png'                                = 'img\folder.png'
  'Recursos\Game\Notepad.png'                               = 'img\notepad.png'
  'Recursos\Game\Imagen.png'                                = 'img\imagen.png'
  'Recursos\Game\Video.png'                                 = 'img\video.png'
  'Recursos\Game\Entrada\Connected.gif'                     = 'img\connected.gif'
  'Recursos\Game\Entrada\Alma.png'                          = 'img\alma.png'
  'Recursos\Game\Pistas\Missing.jpg'                        = 'img\missing.jpg'
  'Recursos\Game\Pistas\random_1.jpg'                       = 'img\random_1.jpg'
  'Recursos\Game\Pistas\random_2.jpg'                       = 'img\random_2.jpg'
  'Recursos\Game\Pistas\random_3.jpg'                       = 'img\random_3.jpg'
  'Recursos\Game\Pistas\random_4.jpg'                       = 'img\random_4.jpg'
  'Recursos\Game\Signo de interrogación\202X\lost.jpg'      = 'img\lost.jpg'
  'Recursos\Menu y terminal\Jack.png'                       = 'img\jack.png'
  'Recursos\Eventos especiales\Mike bailando.gif'           = 'img\eventos\mike-bailando.gif'
  'Recursos\Eventos especiales\Mike bailando 2.gif'         = 'img\eventos\mike-bailando-2.gif'
  'Recursos\Eventos especiales\Friend asomandose.gif'       = 'img\eventos\friend-asomandose.gif'
  'Recursos\Eventos especiales\Gatito asustado.gif'         = 'img\eventos\gatito-asustado.gif'
  'Recursos\Eventos especiales\Gaster.gif'                  = 'img\eventos\gaster.gif'
  'Recursos\Eventos especiales\Nocturno.gif'                = 'img\eventos\nocturno.gif'
  'Recursos\Eventos especiales\Foto undertale.jpeg'         = 'img\eventos\foto-undertale.jpeg'
  'Recursos\Eventos especiales\Conejo con cuchillo.jpg'     = 'img\eventos\conejo-con-cuchillo.jpg'
  'Recursos\Eventos especiales\Gato asustado 2.jpg'         = 'img\eventos\gato-asustado-2.jpg'
  'Recursos\Eventos especiales\Conejos mensos.jpg'          = 'img\eventos\conejos-mensos.jpg'
  'Recursos\Eventos especiales\Nooooo.jpeg'                 = 'img\eventos\nooooo.jpeg'
}

# ---------- Reemplazos literales por archivo ----------
$EV = 'Recursos/Principal/Eventos especiales/'
$REPLACE = @{
  'index.html' = [ordered]@{
    "src=`"${EV}Mike bailando.gif`""        = 'src="img/eventos/mike-bailando.gif"'
    "src=`"${EV}Friend asomandose.gif`""    = 'src="img/eventos/friend-asomandose.gif"'
    "src=`"${EV}Gatito asustado.gif`""      = 'src="img/eventos/gatito-asustado.gif"'
    "src=`"${EV}Foto undertale.jpg`""       = 'src="img/eventos/foto-undertale.jpeg"'
    "src=`"${EV}Conejo con cuchillo.jpg`""  = 'src="img/eventos/conejo-con-cuchillo.jpg"'
    "src=`"${EV}Gato asustado 2.jpg`""      = 'src="img/eventos/gato-asustado-2.jpg"'
    "src=`"${EV}Conejos mensos.jpg`""       = 'src="img/eventos/conejos-mensos.jpg"'
    "src=`"${EV}Nooooo.jpg`""               = 'src="img/eventos/nooooo.jpeg"'
    "src=`"Recursos/Menu%20y%20terminal/Jack.png`" onerror=`"if(this.src.indexOf('Recursos/Jack.png')===-1){this.src='Recursos/Jack.png';}else if(this.src.indexOf('Jack.png')===-1){this.src='Jack.png';}`"" = 'src="img/jack.png"'
  }
  'manifest.json' = [ordered]@{
    'Recursos/Principal/Jack.png' = 'img/jack.png'
  }
  'src\script.js' = [ordered]@{
    "${EV}Mike bailando 2.gif" = 'img/eventos/mike-bailando-2.gif'
    "${EV}Gaster.gif"          = 'img/eventos/gaster.gif'
    "${EV}Foto undertale.jpg"  = 'img/eventos/foto-undertale.jpeg'
    "${EV}Nocturno.gif"        = 'img/eventos/nocturno.gif'
  }
  'src\intro.js' = [ordered]@{
    'BASE + "Gente%20hablando.mp3"'          = "`"$($CAT.gente)`""
    'BASE + "Huesos%20largo.mp3"'            = "`"$($CAT.huesosLargo)`""
    'BASE + "Huesos%20corto.mp3"'            = "`"$($CAT.huesosCorto)`""
    'BASE + "Presentaci%C3%B3n.wav"'         = "`"$($CAT.presentacion)`""
    'BASE + "Nivel%20de%20dificultad.wav"'   = "`"$($CAT.nivel)`""
    'BASE + "Coward.wav"'                    = "`"$($CAT.coward)`""
    'BASE + "Coward%20preacher.mp3"'         = "`"$($CAT.cowardPreacher)`""
    'BASE + "FIND%20ME.wav"'                 = "`"$($CAT.findMe)`""
    'BASE + "FIND%20HER.wav"'                = "`"$($CAT.findHer)`""
    'BASE + "Please%20find%20me.mp3"'        = "`"$($CAT.pleaseFindMe)`""
    'BASE + "Find%20her%20preacher.mp3"'     = "`"$($CAT.findHerPreach)`""
    'BASE + "I%20see%20you%20preacher.mp3"'  = "`"$($CAT.iSeeYouPreach)`""
    'BASE + "No%20me%20dejes.mp3"'           = "`"$($CAT.noMeDejes)`""
    'BASE + "Tienes%20que%20encontrarme.mp3"'= "`"$($CAT.tienesQue)`""
    'BASE + "Vuelve.mp3"'                    = "`"$($CAT.vuelve)`""
    'BASE + "Ojos%20sin%20pupila.png"'       = '"img/ojos-sin-pupila.png"'
    'BASE + "Sonrisa.png"'                   = '"img/sonrisa.png"'
    'Recursos/Bienvenida/You%20are%20an%20idiot!!.mp4'          = $CAT.idiotVideo
    'Recursos/Bienvenida/The%20Preacher%20Sound%20Effect.mp3'   = $CAT.preacherSfx
    'Recursos/Bienvenida/Dess%20lago.jpg'    = 'img/dess-lago.jpg'
    'Recursos/Bienvenida/Screamer_1.jpg'     = 'img/screamer-1.jpg'
    'Recursos/Bienvenida/Screamer_2.jpg'     = 'img/screamer-2.jpg'
    'Recursos/Game/Folder.png'               = 'img/folder.png'
    'Recursos/Game/Notepad.png'              = 'img/notepad.png'
    'Recursos/Game/Imagen.png'               = 'img/imagen.png'
    'Recursos/Game/Video.png'                = 'img/video.png'
    'Recursos/Game/Entrada/Connected.gif'    = 'img/connected.gif'
    'Recursos/Game/Entrada/Alma.png'         = 'img/alma.png'
    'Recursos/Game/Pistas/Missing.jpg'       = 'img/missing.jpg'
    'Recursos/Game/Pistas/random_1.jpg'      = 'img/random_1.jpg'
    'Recursos/Game/Pistas/random_2.jpg'      = 'img/random_2.jpg'
    'Recursos/Game/Pistas/random_3.jpg'      = 'img/random_3.jpg'
    'Recursos/Game/Pistas/random_4.jpg'      = 'img/random_4.jpg'
    'Recursos/Game/Open-close.mp3'           = ''
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/200X/latest_record.mp4'       = ''
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/200X/unknown_1.mp4'           = ''
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/201X/first_occurrence.mp4'    = ''
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/201X/occurrence_1.mp4'        = ''
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/201X/occurrence_2.mp4'        = ''
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/hallucination_.mp4'      = ''
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/hallucination_1.mp4'     = ''
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/hallucination_2.mp4'     = ''
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/lost.jpg'                = 'img/lost.jpg'
    'Recursos/Game/Signo%20de%20interrogaci%C3%B3n/202X/selfperception_1.mp4'    = ''
    'Recursos/Game/Memories/Normal/Lost_sideA.mp4'                               = ''
    'Recursos/Game/Memories/Dif%C3%ADcil/Her.mov'                                = ''
    'Recursos/Game/Memories/Dif%C3%ADcil/Lost_sideB.mp4'                         = ''
    'Recursos/Game/Wasd/hideandseek.mov'                                         = ''
    'Recursos/Game/Entrada/62.%2013am%20(DELTARUNE%20Chapter%203%2B4%20Soundtrack)%20-%20Toby%20Fox.mp3' = ''
    'Recursos/Game/Entrada/%5BDoctor%20Nowhere%5D%20THE%20BOILED%20ONE%20PHENOMENON%20-%20PHEN-228%20final%20message%20with%20subtitles.mp3' = ''
  }
}
$REGEX = @{}

# ---------- Preparar carpeta ----------
New-Item -ItemType Directory -Force -Path $out | Out-Null
foreach ($d in 'img','img\eventos','src') { New-Item -ItemType Directory -Force -Path (Join-Path $out $d) | Out-Null }

# ---------- Copiar y transformar archivos de texto ----------
$TEXT_FILES = 'index.html','entradas.html','style.css','manifest.json','src\intro.css','src\intro.js','src\script.js','src\redesign.css','src\entries.css','src\left-widgets.css','src\right-widgets.css','src\portal-extras.css','src\global-widgets.css','src\horror.js','src\entries.js','src\left-widgets.js','src\right-widgets.js','src\portal-extras.js','src\global-widgets.js'
foreach ($f in $TEXT_FILES) {
  $txt = [IO.File]::ReadAllText((Join-Path $root $f), [Text.Encoding]::UTF8)
  if ($REPLACE.ContainsKey($f)) {
    foreach ($k in $REPLACE[$f].Keys) {
      if (-not $txt.Contains($k)) { Write-Warning "[$f] no se encontro: $k" }
      $txt = $txt.Replace($k, $REPLACE[$f][$k])
    }
  }
  if ($REGEX.ContainsKey($f)) {
    foreach ($k in $REGEX[$f].Keys) { $txt = [regex]::Replace($txt, $k, $REGEX[$f][$k]) }
  }
  [IO.File]::WriteAllText((Join-Path $out $f), $txt, $utf8)
  Write-Host "OK  $f"
}

# ---------- Copiar imagenes ----------
foreach ($src in $IMAGES.Keys) {
  $from = Join-Path $root $src
  if (Test-Path -LiteralPath $from) {
    Copy-Item -LiteralPath $from -Destination (Join-Path $out $IMAGES[$src]) -Force
  } else { Write-Warning "Imagen no encontrada: $src" }
}
Write-Host "OK  imagenes ($($IMAGES.Count))"

# ---------- Pagina 404 de Neocities ----------
$nf = Join-Path $out 'not_found.html'
if (-not (Test-Path $nf)) {
  $html = @'
<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>404 · LOST GIRL</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000;color:#ddd;font-family:monospace;display:flex;align-items:center;justify-content:center;text-align:center}a{color:#ff2a2a}</style>
</head><body><div><h1>404</h1><p>No deberias estar aqui.</p><p><a href="/">volver</a></p></div></body></html>
'@
  [IO.File]::WriteAllText($nf, $html, $utf8)
}

# ---------- Verificacion: no deben quedar rutas locales de medios ----------
$left = Select-String -Path (Join-Path $out '*.html'),(Join-Path $out '*.json'),(Join-Path $out 'src\*') -Pattern 'Recursos/|\.(mp3|wav|mp4)"' |
        Where-Object { $_.Line -notmatch 'catbox\.moe|const BASE|name:\s*"' }   # nombres ficticios de archivos del juego
if ($left) { Write-Warning 'Referencias locales restantes:'; $left | ForEach-Object { Write-Host "  $($_.Filename):$($_.LineNumber)" } }
else { Write-Host 'Verificacion OK: sin rutas locales de audio/video.' }
