# ==============================================================================
# build-entradas.ps1
# Compila Blogger\Lost Girl blog.xml -> entradas.html (standalone fiel al XML)
# ==============================================================================
$ErrorActionPreference = 'Stop'

$root    = $PSScriptRoot
$xmlPath = Join-Path $root 'Blogger\Lost Girl blog.xml'
$outPath = Join-Path $root 'entradas.html'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

if (-not (Test-Path -LiteralPath $xmlPath)) {
  throw "No se encontro: $xmlPath"
}

$rawText = [IO.File]::ReadAllText($xmlPath, [Text.Encoding]::UTF8)
$lines   = $rawText -split "`r?`n"

# ------------------------------------------------------------------------------
# Helpers
# ------------------------------------------------------------------------------
$NON_VOID_TAGS = 'div|span|p|a|i|b|strong|em|h1|h2|h3|h4|h5|h6|ul|ol|li|table|tbody|thead|tr|td|th|section|header|footer|aside|main|nav|article|script|style|iframe|canvas|textarea|select|button|label|form|marquee|ws-widget|pre|code|blockquote'

function Expand-SelfClosingHtml([string]$html) {
  if ([string]::IsNullOrEmpty($html)) { return $html }
  $pattern = "<($NON_VOID_TAGS)(\s(?:[^`"'>/]|`"[^`"]*`"|'[^']*')*)?\s*/>"
  return [regex]::Replace($html, $pattern, '<$1$2></$1>', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
}

function Expand-HtmlOutsideScripts([string]$html) {
  if ([string]::IsNullOrEmpty($html)) { return $html }
  # Solo expande fuera de bloques <script>...</script> y <style>...</style>
  $sb = New-Object System.Text.StringBuilder
  $pos = 0
  $matches = [regex]::Matches($html, '<(script|style)\b[^>]*>[\s\S]*?</\1>', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
  foreach ($m in $matches) {
    if ($m.Index -gt $pos) {
      [void]$sb.Append((Expand-SelfClosingHtml $html.Substring($pos, $m.Index - $pos)))
    }
    [void]$sb.Append($m.Value)
    $pos = $m.Index + $m.Length
  }
  if ($pos -lt $html.Length) {
    [void]$sb.Append((Expand-SelfClosingHtml $html.Substring($pos)))
  }
  return $sb.ToString()
}

function Unwrap-WidgetContent([string]$raw) {
  if ([string]::IsNullOrEmpty($raw)) { return '' }
  $t = $raw.Trim()
  if ($t.StartsWith('<![CDATA[')) {
    $inner = $t.Substring(9)
    if ($inner.EndsWith(']]>')) {
      $inner = $inner.Substring(0, $inner.Length - 3)
    }
    $inner = $inner.Replace('//]]]]]]]]><![CDATA[><![CDATA[><![CDATA[>', '//]]>')
    $inner = $inner.Replace(']]]]><![CDATA[>', ']]>')
    return $inner
  }
  return [System.Net.WebUtility]::HtmlDecode($raw)
}

function Html-Escape([string]$s) {
  if ([string]::IsNullOrEmpty($s)) { return '' }
  return [System.Net.WebUtility]::HtmlEncode($s)
}

function Resolve-BloggerVars([string]$css, [hashtable]$vars) {
  for ($pass = 0; $pass -lt 3; $pass++) {
    $css = [regex]::Replace($css, '\$\(([a-zA-Z0-9._\-]+)\)', {
      param($m)
      $k = $m.Groups[1].Value
      if ($vars.ContainsKey($k)) { return $vars[$k] }
      return $m.Value
    })
  }
  return $css
}

# ------------------------------------------------------------------------------
# 1. Compilar <head> desde Blogger\Lost Girl blog.xml
# ------------------------------------------------------------------------------
$skinStart = -1; $skinEnd = -1
$tplStart  = -1; $tplEnd  = -1
$sysStart  = -1; $sysEnd  = -1
$headBootStart = -1; $headBootEnd = -1

for ($i = 0; $i -lt $lines.Count; $i++) {
  $l = $lines[$i]
  if ($headBootStart -lt 0 -and $i -lt 50 -and $l -match '^\s*<script\s+type=''text/javascript''>') { $headBootStart = $i }
  if ($headBootStart -ge 0 -and $headBootEnd -lt 0 -and $i -lt 186 -and $l -match '^\s*</script>') { $headBootEnd = $i }
  if ($skinStart -lt 0 -and $l -match '<b:skin>') { $skinStart = $i }
  if ($skinStart -ge 0 -and $skinEnd -lt 0 -and $l -match '</b:skin>') { $skinEnd = $i }
  if ($tplStart  -lt 0 -and $l -match '<b:template-skin>') { $tplStart = $i }
  if ($tplStart  -ge 0 -and $tplEnd  -lt 0 -and $l -match '</b:template-skin>') { $tplEnd = $i }
  if ($sysStart  -lt 0 -and $l -match "<style id='lg-theme-system'") { $sysStart = $i }
  if ($sysStart  -ge 0 -and $sysEnd  -lt 0 -and $l -match '^\s*</style>') { $sysEnd = $i; break }
}

if ($headBootStart -lt 0 -or $skinStart -lt 0 -or $tplStart -lt 0 -or $sysStart -lt 0) {
  throw "No se encontraron los bloques esperados en <head>."
}

$headBootScript = ($lines[$headBootStart..$headBootEnd]) -join "`r`n"

# Compilar <b:skin>
$skinRaw = ($lines[$skinStart..$skinEnd]) -join "`r`n"
$skinCdataMatch = [regex]::Match($skinRaw, '<b:skin><!\[CDATA\[([\s\S]*?)\]\]></b:skin>')
if (-not $skinCdataMatch.Success) { throw "No se pudo extraer el CDATA de <b:skin>." }
$skinBody = $skinCdataMatch.Groups[1].Value

$skinVars = @{
  'startSide' = 'left'
  'endSide'   = 'right'
  'color'     = '#000000'
}
$varMatches = [regex]::Matches($skinBody, '<Variable\s+([^>]+)/?>')
foreach ($vm in $varMatches) {
  $attrs = $vm.Groups[1].Value
  if ($attrs -match 'name="([^"]+)"') {
    $vName = $Matches[1]
    $vVal = ''
    if ($attrs -match 'value="([^"]*)"') {
      $vVal = $Matches[1]
    } elseif ($attrs -match 'default="([^"]*)"') {
      $vVal = $Matches[1]
    }
    $skinVars[$vName] = $vVal
  }
}

# Eliminar el bloque /* Variable definitions ... */
$skinCss = [regex]::Replace($skinBody, '/\*\s*Variable definitions[\s\S]*?\*/', '')
$skinCss = Resolve-BloggerVars $skinCss $skinVars

# Compilar <b:template-skin>
$tplRaw = ($lines[$tplStart..$tplEnd]) -join "`r`n"
$tplVars = @{}
foreach ($tvm in [regex]::Matches($tplRaw, "<b:variable\s+([^>]+)/?>")) {
  $attrs = $tvm.Groups[1].Value
  if ($attrs -match "name='([^']+)'") {
    $vn = $Matches[1]
    $vv = ''
    if ($attrs -match "value='([^']*)'") { $vv = $Matches[1] }
    elseif ($attrs -match "default='([^']*)'") { $vv = $Matches[1] }
    $tplVars[$vn] = $vv
  }
}
$tplCdataMatch = [regex]::Match($tplRaw, '<!\[CDATA\[([\s\S]*?)\]\]>')
if (-not $tplCdataMatch.Success) { throw "No se pudo extraer el CDATA de <b:template-skin>." }
$tplCss = Resolve-BloggerVars $tplCdataMatch.Groups[1].Value $tplVars

# Extraer <style id='lg-theme-system'>
$themeSysBlock = ($lines[$sysStart..$sysEnd]) -join "`r`n"

# ------------------------------------------------------------------------------
# 2. Extraer TODAS las secciones y widgets de Blogger\Lost Girl blog.xml
# ------------------------------------------------------------------------------
$sections = @{}
$currentSec = $null
$currentWidget = $null
$inSettingContent = $false
$settingLines = New-Object System.Collections.Generic.List[string]

for ($i = 7671; $i -lt $lines.Count; $i++) {
  $l = $lines[$i]

  if (-not $currentWidget -and $l -match "<b:section(?:-contents)?\b([^>]*)>") {
    $attrs = $Matches[1]
    $secId = ''
    if ($attrs -match "id='([^']*)'") { $secId = $Matches[1] }
    elseif ($attrs -match 'id="([^"]*)"') { $secId = $Matches[1] }
    if ($secId -and $secId -notmatch 'data:') {
      $currentSec = $secId
      if (-not $sections.ContainsKey($currentSec)) {
        $sections[$currentSec] = New-Object System.Collections.Generic.List[object]
      }
    }
    continue
  }

  if (-not $currentWidget -and $currentSec -and $l -match '</b:section(?:-contents)?>') {
    $currentSec = $null
    continue
  }

  if (-not $currentWidget -and $currentSec -and $l -match "<b:widget\s+([^>]+)>") {
    $attrs = $Matches[1]
    $wid = if ($attrs -match "id='([^']*)'") { $Matches[1] } else { '' }
    $wtype = if ($attrs -match "type='([^']*)'") { $Matches[1] } else { '' }
    $wtitle = if ($attrs -match "title='([^']*)'") { [System.Net.WebUtility]::HtmlDecode($Matches[1]) } else { '' }
    $currentWidget = [ordered]@{
      Id       = $wid
      Type     = $wtype
      Title    = $wtitle
      Settings = @{}
    }
    $inSettingContent = $false
    $settingLines.Clear()
    continue
  }

  if ($currentWidget) {
    if ($inSettingContent) {
      if ($l -match '^(.*)</b:widget-setting>\s*$') {
        [void]$settingLines.Add($Matches[1])
        $currentWidget.Settings['content'] = ($settingLines -join "`r`n")
        $inSettingContent = $false
        $settingLines.Clear()
      } else {
        [void]$settingLines.Add($l)
      }
      continue
    }

    if ($l -match "<b:widget-setting\s+name='content'/>") {
      $currentWidget.Settings['content'] = ''
      continue
    }
    if ($l -match "<b:widget-setting\s+name='content'>(.*)$") {
      $rest = $Matches[1]
      if ($rest -match '^(.*)</b:widget-setting>\s*$') {
        $currentWidget.Settings['content'] = $Matches[1]
      } else {
        $inSettingContent = $true
        $settingLines.Clear()
        [void]$settingLines.Add($rest)
      }
      continue
    }
    if ($l -match "<b:widget-setting\s+name='([^']+)'>([^<]*)</b:widget-setting>") {
      $currentWidget.Settings[$Matches[1]] = [System.Net.WebUtility]::HtmlDecode($Matches[2])
      continue
    }
    if ($l -match "</b:widget>") {
      [void]$sections[$currentSec].Add([pscustomobject]$currentWidget)
      $currentWidget = $null
      continue
    }
  }
}

function Apply-WidgetPatches([string]$id, [string]$html) {
  if ($id -eq 'HTML95') {
    $html = $html.Replace(
      'Array.prototype.forEach.call(posts,build);',
      "Array.prototype.forEach.call(posts,build);`r`n    if(!window.__lgReactBound){ window.__lgReactBound=true; window.addEventListener('lg:posts-rendered', init); }"
    )
  }
  elseif ($id -eq 'HTML73') {
    $html = $html.Replace(
      'window.location.href = posts[random];',
      'if (window.lgNavigateBlogUrl) { window.lgNavigateBlogUrl(posts[random]); } else { window.location.href = posts[random]; }'
    )
  }
  elseif ($id -eq 'HTML111') {
    $html = $html.Replace(
      'location.href=l.href;',
      'if(window.lgNavigateBlogUrl){ window.lgNavigateBlogUrl(l.href); } else { location.href=l.href; }'
    )
  }
  return $html
}

function Render-Widget($w) {
  $id    = $w.Id
  $type  = $w.Type
  $title = $w.Title
  $s     = $w.Settings

  switch ($type) {
    'Navbar' { return '' }
    'Header' {
      $url = if ($s.ContainsKey('displayUrl')) { $s['displayUrl'] } else { '' }
      $wPx = if ($s.ContainsKey('displayWidth')) { $s['displayWidth'] } else { '1049' }
      $hPx = if ($s.ContainsKey('displayHeight')) { $s['displayHeight'] } else { '315' }
      return @"
<div class='widget Header' data-version='1' id='$id'>
  <div id='header-inner'>
    <a href='https://lostgirl-wasd.blogspot.com/' style='display: block'>
      <img alt='$(Html-Escape $title)' height='$hPx' id='${id}_headerimg' src='$url' style='display: block' width='$wPx' />
    </a>
  </div>
</div>
"@
    }
    'HTML' {
      $rawC = if ($s.ContainsKey('content')) { $s['content'] } else { '' }
      $content = Unwrap-WidgetContent $rawC
      $content = Expand-HtmlOutsideScripts $content
      $content = Apply-WidgetPatches $id $content
      $titleHtml = if ($title -ne '') { "`r`n  <h2 class='title'>$(Html-Escape $title)</h2>" } else { '' }
      return "<div class='widget HTML' data-version='1' id='$id'>$titleHtml`r`n  <div class='widget-content'>$content</div>`r`n</div>"
    }
    'Text' {
      $rawC = if ($s.ContainsKey('content')) { $s['content'] } else { '' }
      $content = Unwrap-WidgetContent $rawC
      $content = Expand-HtmlOutsideScripts $content
      $titleHtml = if ($title -ne '') { "`r`n  <h2 class='title'>$(Html-Escape $title)</h2>" } else { '' }
      return "<div class='widget Text' data-version='1' id='$id'>$titleHtml`r`n  <div class='widget-content'>$content</div>`r`n</div>"
    }
    'Image' {
      $url    = if ($s.ContainsKey('displayUrl')) { $s['displayUrl'] } else { '' }
      $iw     = if ($s.ContainsKey('displayWidth')) { $s['displayWidth'] } else { '' }
      $ih     = if ($s.ContainsKey('displayHeight')) { $s['displayHeight'] } else { '' }
      $link   = if ($s.ContainsKey('link')) { $s['link'] } else { '' }
      $cap    = if ($s.ContainsKey('caption')) { $s['caption'] } else { '' }
      $shrink = ($s.ContainsKey('shrinkToFit') -and $s['shrinkToFit'] -eq 'true')
      $clsAttr = if ($shrink) { " class='image-widget-shrink-to-fit'" } else { '' }
      $wAttr   = if ($iw) { " width='$iw'" } else { '' }
      $hAttr   = if ($ih) { " height='$ih'" } else { '' }
      $imgTag  = "<img alt='$(Html-Escape $title)' id='${id}_img' src='$url'$wAttr$hAttr$clsAttr />"
      if ($link) {
        $imgTag = "<a href='$(Html-Escape $link)' target='_blank' rel='noopener'>$imgTag</a>"
      }
      $capHtml = if ($cap) { "<br /><span class='caption'>$(Html-Escape $cap)</span>" } else { '' }
      $titleHtml = if ($title -ne '') { "`r`n  <h2>$(Html-Escape $title)</h2>" } else { '' }
      return "<div class='widget Image' data-version='1' id='$id'>$titleHtml`r`n  <div class='widget-content'>$imgTag$capHtml</div>`r`n</div>"
    }
    'FeaturedPost' {
      $titleHtml = if ($title -ne '') { "<h2 class='title'>$(Html-Escape $title)</h2>" } else { '' }
      return @"
<div class='widget FeaturedPost' data-version='1' id='$id'>
  $titleHtml
  <div class='post-summary' id='lgFeaturedPostSummary'>
    <p style='opacity:.7;font-size:12px;'>[ cargando archivo fijado... ]</p>
  </div>
</div>
"@
    }
    'Followers' {
      $titleHtml = if ($title -ne '') { "<h2 class='title'>$(Html-Escape $title)</h2>" } else { '' }
      return @"
<div class='widget Followers' data-version='1' id='$id'>
  $titleHtml
  <div class='widget-content'>
    <div id='${id}-wrapper'>
      <div style='text-align:center;padding:8px 4px;font-size:12px;'>
        <p style='margin:0 0 8px;'>Seguidores de Gaster en Blogger</p>
        <a href='https://www.blogger.com/follow.g?view=FOLLOW&amp;blogID=6034208120033326559' target='_blank' rel='noopener' style='display:inline-block;padding:5px 10px;border:1px solid currentColor;text-decoration:none;'>&#10022; SEGUIR EN BLOGGER</a>
      </div>
    </div>
  </div>
</div>
"@
    }
    'Label' {
      $titleHtml = if ($title -ne '') { "<h2>$(Html-Escape $title)</h2>" } else { '' }
      return @"
<div class='widget Label' data-version='1' id='$id'>
  $titleHtml
  <div class='widget-content list-label-widget-content'>
    <ul id='lgLabelsList'><li style='opacity:.65;'>Cargando etiquetas...</li></ul>
  </div>
</div>
"@
    }
    'BlogArchive' {
      $titleHtml = if ($title -ne '') { "<h2>$(Html-Escape $title)</h2>" } else { '' }
      return @"
<div class='widget BlogArchive' data-version='1' id='$id'>
  $titleHtml
  <div class='widget-content'>
    <div id='ArchiveList'>
      <div id='${id}_ArchiveList' style='opacity:.75;font-size:12px;'>Cargando archivo...</div>
    </div>
  </div>
</div>
"@
    }
    'Attribution' {
      return @"
<div class='widget Attribution' data-version='1' id='$id'>
  <div class='widget-content' style='text-align: center;'>
    Con la tecnología de <a href='https://www.blogger.com' target='_blank' rel='noopener'>Blogger</a>.
  </div>
</div>
"@
    }
    'Blog' {
      return @"
<div class='widget Blog' data-version='1' id='$id'>
  <div class='blog-posts hfeed' id='lgBlogPostsContainer'>
    <div class='lg-blog-loading-msg' style='padding:26px 14px;text-align:center;opacity:.85;'>
      [ CONECTANDO CON lostgirl-wasd.blogspot.com... ]
    </div>
  </div>
  <div class='blog-pager' id='blog-pager'></div>
</div>
"@
    }
    default { return '' }
  }
}

function Render-Section([string]$secId, [string]$secClass) {
  $list = if ($sections.ContainsKey($secId)) { $sections[$secId] } else { @() }
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine("<div class='$secClass section' id='$secId'>")
  foreach ($w in $list) {
    $rendered = Render-Widget $w
    if ($rendered) {
      [void]$sb.AppendLine($rendered)
    }
  }
  [void]$sb.Append("</div>")
  return $sb.ToString()
}

# ------------------------------------------------------------------------------
# 3. Extraer scripts finales del body (L11135 - L16097) con parches mínimos
# ------------------------------------------------------------------------------
$bottomStart = -1; $bottomEnd = -1
for ($i = 11120; $i -lt $lines.Count; $i++) {
  if ($bottomStart -lt 0 -and $lines[$i] -match "<script type='text/javascript'>") { $bottomStart = $i }
  if ($lines[$i] -match '^\s*</body>') { $bottomEnd = $i - 1; break }
}
if ($bottomStart -lt 0 -or $bottomEnd -lt 0) {
  throw "No se encontraron los scripts finales del body."
}

$bottomBlock = ($lines[$bottomStart..$bottomEnd]) -join "`r`n"
# Fix HTML entity inside non-CDATA script on L11137
$bottomBlock = $bottomBlock.Replace("replace(&#39;loading&#39;, &#39;&#39;)", "replace('loading', '')")
# Expand self-closing non-void HTML tags inside the Ultimamente HTML block (outside <script>)
$bottomBlock = Expand-HtmlOutsideScripts $bottomBlock

# Patches quirúrgicos para el navegador central y el marcador de entradas no leídas
$bottomBlock = $bottomBlock.Replace(
  "backBtn.addEventListener('click', function () { window.history.back(); });",
  "backBtn.addEventListener('click', function () { if (typeof window.lgBlogHistoryBack === 'function') { window.lgBlogHistoryBack(); } else { window.history.back(); } });"
)
$bottomBlock = $bottomBlock.Replace(
  "fwdBtn.addEventListener('click', function () { window.history.forward(); });",
  "fwdBtn.addEventListener('click', function () { if (typeof window.lgBlogHistoryForward === 'function') { window.lgBlogHistoryForward(); } else { window.history.forward(); } });"
)
$bottomBlock = $bottomBlock.Replace(
  "homeBtn.addEventListener('click', function () { window.location.href = '/'; });",
  "homeBtn.addEventListener('click', function () { if (typeof window.lgNavigateBlogUrl === 'function') { window.lgNavigateBlogUrl('/'); } else { window.location.href = '/'; } });"
)
$bottomBlock = $bottomBlock.Replace(
  "initUnreadPostMarkers();`r`n      enhancePopupsAndEvents();",
  "initUnreadPostMarkers();`r`n      enhancePopupsAndEvents();"
)
$bottomBlock = $bottomBlock.Replace(
  "if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runPostLegacyEnhancements);",
  "window.addEventListener('lg:posts-rendered', initUnreadPostMarkers);`r`n    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runPostLegacyEnhancements);"
)

# ------------------------------------------------------------------------------
# 4. Shim JSONP de fetch(), CSS puente y Runtime dinámico de entradas
# ------------------------------------------------------------------------------
$fetchShim = @'
<script id="lg-jsonp-fetch-shim">
(function () {
  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  var jsonpCache = {};
  var seq = 0;

  function toBloggerFeedUrl(rawUrl) {
    var u = String(rawUrl || '');
    var m = u.match(/^(?:https?:\/\/lostgirl-wasd\.blogspot\.com)?(\/feeds\/posts\/[\s\S]*)$/i);
    if (!m) return null;
    var path = m[1];
    if (/[?&]alt=json-in-script/i.test(path)) {
      // ok
    } else if (/[?&]alt=json/i.test(path)) {
      path = path.replace(/([?&])alt=json\b/i, '$1alt=json-in-script');
    } else {
      path += (path.indexOf('?') === -1 ? '?' : '&') + 'alt=json-in-script';
    }
    path = path.replace(/([?&])callback=[^&]*/ig, '$1').replace(/\?&/, '?').replace(/&&+/, '&').replace(/[?&]$/, '');
    return 'https://lostgirl-wasd.blogspot.com' + path;
  }

  function makeJsonResponse(data) {
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: function () { return Promise.resolve(data); },
      text: function () { return Promise.resolve(JSON.stringify(data)); }
    };
  }

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    var feedUrl = toBloggerFeedUrl(url);
    if (feedUrl) {
      if (Object.prototype.hasOwnProperty.call(jsonpCache, feedUrl)) {
        return Promise.resolve(makeJsonResponse(jsonpCache[feedUrl]));
      }
      return new Promise(function (resolve, reject) {
        var cb = '__lgJsonpFetch_' + (++seq) + '_' + Date.now();
        var s = document.createElement('script');
        var done = false;
        var timer = setTimeout(function () {
          if (done) return;
          done = true;
          try { delete window[cb]; } catch (e) {}
          if (s.parentNode) s.parentNode.removeChild(s);
          reject(new Error('JSONP timeout: ' + feedUrl));
        }, 8000);

        window[cb] = function (data) {
          if (done) return;
          done = true;
          clearTimeout(timer);
          jsonpCache[feedUrl] = data;
          try { delete window[cb]; } catch (e) {}
          if (s.parentNode) s.parentNode.removeChild(s);
          resolve(makeJsonResponse(data));
        };

        s.src = feedUrl + (feedUrl.indexOf('?') === -1 ? '?' : '&') + 'callback=' + cb;
        s.async = true;
        s.onerror = function () {
          if (done) return;
          done = true;
          clearTimeout(timer);
          try { delete window[cb]; } catch (e) {}
          if (s.parentNode) s.parentNode.removeChild(s);
          reject(new Error('JSONP error: ' + feedUrl));
        };
        (document.head || document.documentElement).appendChild(s);
      });
    }
    if (origFetch) return origFetch(input, init);
    return Promise.reject(new Error('fetch no disponible'));
  };
})();
</script>
'@

$bridgeCss = @'
<style id="lg-entradas-bridge-css" type="text/css">
  /* Botón < Volver al menú en barra de navegador y respaldo flotante en tema clásico */
  .lg-browser-backmenu {
    background: #000;
    color: var(--lg-bright, #fff);
    border: 2px solid var(--lg-bright, #fff);
    font: bold 13px/1 var(--lg-font, 'VT323', monospace);
    padding: 3px 9px;
    cursor: pointer;
    flex-shrink: 0;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }
  .lg-browser-backmenu:hover {
    background: var(--lg-bright, #fff);
    color: #000;
  }
  .lg-floating-backmenu {
    position: fixed;
    top: 10px;
    left: 10px;
    z-index: 2147483640;
    background: #000;
    color: #fff;
    border: 2px solid #fff;
    padding: 5px 10px;
    font: bold 14px/1 'VT323', monospace;
    cursor: pointer;
    box-shadow: 3px 3px 0 rgba(255,255,255,0.22);
    display: none;
  }
  .lg-floating-backmenu:hover {
    background: #fff;
    color: #000;
  }
  html[data-theme="classic"] .lg-floating-backmenu,
  .lg-zone-collapsed .lg-floating-backmenu-fallback {
    display: inline-block;
  }
  html[data-theme="classic"] .lg-floating-backmenu {
    display: inline-block;
    border-color: #83242a;
    color: #ffffff;
    box-shadow: 0 0 12px rgba(255, 0, 30, 0.45);
  }
  /* Barra de admin y modales privados */
  .lg-admin-only { display: none !important; }
  body.lg-admin-active .lg-admin-only { display: inline-flex !important; }
  #lgBlogAdminToolbar {
    display: none;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
    padding: 8px 10px;
    border: 2px dashed var(--lg-accent, #fff);
    background: rgba(0, 0, 0, 0.85);
    font-family: var(--lg-font, monospace);
    font-size: 13px;
  }
  body.lg-admin-active #lgBlogAdminToolbar { display: flex; }
  .lg-adm-btn {
    background: #000;
    color: #fff;
    border: 2px solid var(--lg-bright, #fff);
    padding: 3px 9px;
    font: inherit;
    cursor: pointer;
  }
  .lg-adm-btn:hover { background: var(--lg-bright, #fff); color: #000; }
  .lg-filter-banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0 0 12px;
    padding: 7px 10px;
    border: 2px solid var(--lg-accent, #fff);
    background: rgba(0,0,0,0.75);
    font-family: var(--lg-font, monospace);
    font-size: 13px;
  }
  .lg-single-back-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px dashed rgba(255,255,255,0.3);
  }
  .lg-post-body-img-fix img { max-width: 100%; height: auto; }
  /* Editor admin modal */
  #lgLocalPostEditorModal {
    position: fixed;
    inset: 0;
    z-index: 2147483645;
    background: rgba(0, 0, 0, 0.86);
    display: none;
    align-items: center;
    justify-content: center;
    padding: 14px;
  }
  #lgLocalPostEditorModal.open { display: flex; }
  .lg-lpe-win {
    width: min(680px, 96vw);
    max-height: 90vh;
    overflow: auto;
    background: #000;
    color: #fff;
    border: 2px solid #fff;
    box-shadow: 6px 6px 0 rgba(255,255,255,0.22);
    font-family: var(--lg-font, 'VT323', monospace);
  }
  .lg-lpe-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 10px;
    border-bottom: 2px solid #fff;
    background: #111;
    font-weight: bold;
  }
  .lg-lpe-body { padding: 12px; display: flex; flex-direction: column; gap: 8px; }
  .lg-lpe-body input[type="text"],
  .lg-lpe-body textarea {
    width: 100%;
    box-sizing: border-box;
    background: #000;
    color: #fff;
    border: 2px solid #fff;
    padding: 6px 8px;
    font: 14px var(--lg-font, monospace);
  }
  .lg-lpe-body textarea { min-height: 170px; resize: vertical; }
  .lg-lpe-tags { display: flex; flex-wrap: wrap; gap: 8px; font-size: 13px; }
  .lg-lpe-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; margin-top: 6px; }
</style>
'@

$runtimeScript = @'
<script id="lg-entradas-runtime">
(function () {
  "use strict";

  var BLOG_HOME = "https://lostgirl-wasd.blogspot.com";
  var FEATURED_POST_ID = "1700728511231900100";
  var POSTS_PER_PAGE = 7;
  var STORAGE_LOCAL_POSTS = "lostGirlLocalPosts_v1";
  var STORAGE_ADMIN_KEY = "lostGirlAdminMode";
  var STORAGE_ADMIN_PASS = "lostGirlAdminPass";
  var DEFAULT_PASS = "01000011";
  var KNOWN_TAGS = ["Carografía", "CaroInvocación", "CaroTeoría", "Michgajero", "Copy", "Fanfic", "Yo merengues"];

  var state = {
    allPosts: [],
    loaded: false,
    mode: "list",     // "list" | "single"
    category: "",
    query: "",
    archiveYm: "",
    page: 1,
    postId: ""
  };

  var histStack = [];
  var histIndex = -1;
  var editingLocalId = null;

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripHtml(html) {
    var d = document.createElement("div");
    d.innerHTML = html || "";
    return (d.textContent || d.innerText || "").replace(/\s+/g, " ").trim();
  }

  function getLocalPosts() {
    try {
      var arr = JSON.parse(localStorage.getItem(STORAGE_LOCAL_POSTS) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveLocalPosts(arr) {
    try { localStorage.setItem(STORAGE_LOCAL_POSTS, JSON.stringify(arr)); } catch (e) {}
  }

  function getAdminPass() {
    try { return localStorage.getItem(STORAGE_ADMIN_PASS) || DEFAULT_PASS; } catch (e) { return DEFAULT_PASS; }
  }

  function isAdmin() {
    try { return localStorage.getItem(STORAGE_ADMIN_KEY) === "1"; } catch (e) { return false; }
  }

  function syncAdmin() {
    if (!document.body) return;
    document.body.classList.toggle("lg-admin-active", isAdmin());
  }

  window.enableWasdAdmin = function (pass) {
    if (String(pass || "").trim() === getAdminPass()) {
      try { localStorage.setItem(STORAGE_ADMIN_KEY, "1"); } catch (e) {}
      syncAdmin();
      renderCurrentView(false);
      return "Modo admin activado.";
    }
    return "Clave incorrecta.";
  };

  window.disableWasdAdmin = function () {
    try { localStorage.removeItem(STORAGE_ADMIN_KEY); } catch (e) {}
    syncAdmin();
    renderCurrentView(false);
    return "Modo admin desactivado.";
  };

  window.addEventListener("keydown", function (e) {
    if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
      e.preventDefault();
      if (isAdmin()) {
        if (confirm("Modo Admin activo. ¿Deseas ocultarlo ahora?")) window.disableWasdAdmin();
      } else {
        var inp = prompt("Lero lero :b");
        if (inp !== null) {
          if (window.enableWasdAdmin(inp) === "Modo admin activado.") {
            alert("Modo Editor activado.");
          } else {
            alert("Acceso denegado.");
          }
        }
      }
    }
  });

  function formatDateHeader(iso) {
    if (!iso) return "Archivo sin fecha";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    try {
      return d.toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    } catch (e) {
      return String(iso).slice(0, 10);
    }
  }

  function extractPostId(entry, idx) {
    var rawId = (entry.id && entry.id.$t) || "";
    var m = /post-(\d+)/.exec(rawId);
    if (m) return m[1];
    return "b" + idx;
  }

  function mapBloggerEntries(entries) {
    return (entries || []).map(function (entry, idx) {
      var pid = extractPostId(entry, idx);
      var title = (entry.title && entry.title.$t) || "Sin título";
      var html = (entry.content && entry.content.$t) || (entry.summary && entry.summary.$t) || "";
      var pub = (entry.published && entry.published.$t) || "";
      var dateIso = pub ? pub.slice(0, 10) : "";
      var tags = (entry.category || []).map(function (c) { return c.term; }).filter(Boolean);
      var altLink = "";
      (entry.link || []).forEach(function (l) { if (l.rel === "alternate" && l.href) altLink = l.href; });
      if (!altLink) altLink = BLOG_HOME;
      var thumb = "";
      if (entry.media$thumbnail && entry.media$thumbnail.url) {
        thumb = entry.media$thumbnail.url.replace(/\/s\d+(-c)?\//, "/s640/");
      } else {
        var im = html.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (im) thumb = im[1];
      }
      var author = (entry.author && entry.author[0] && entry.author[0].name && entry.author[0].name.$t) || "WASD";
      return {
        id: pid,
        source: "blogger",
        title: title,
        published: pub,
        dateIso: dateIso,
        tags: tags,
        thumb: thumb,
        html: html,
        snippet: stripHtml(html).slice(0, 220),
        url: altLink,
        author: author
      };
    });
  }

  function getMergedPosts() {
    var locals = getLocalPosts().map(function (p) {
      return {
        id: String(p.id || ("local_" + Date.now())),
        source: "local",
        title: p.title || "Sin título",
        published: p.date ? (p.date + "T12:00:00Z") : new Date().toISOString(),
        dateIso: p.date || new Date().toISOString().slice(0, 10),
        tags: Array.isArray(p.tags) ? p.tags : [],
        thumb: p.thumb || "",
        html: (p.thumb ? '<p><img src="' + escHtml(p.thumb) + '" alt="" /></p>' : "") + (p.html || ""),
        snippet: stripHtml(p.html || "").slice(0, 220),
        url: "",
        author: "WASD (local)"
      };
    });
    return locals.concat(state.allPosts);
  }

  /* ---------- HIDRATAR WIDGETS NATIVOS DE BLOGGER ---------- */
  function hydrateBloggerWidgets() {
    var posts = getMergedPosts();

    // 1. FeaturedPost1
    var fpBox = document.getElementById("lgFeaturedPostSummary");
    if (fpBox) {
      var fp = null;
      for (var i = 0; i < posts.length; i++) {
        if (posts[i].id === FEATURED_POST_ID) { fp = posts[i]; break; }
      }
      if (!fp && posts.length) fp = posts[0];
      if (fp) {
        var html = "";
        html += "<h3><a href='" + escHtml(fp.url || ("#post-" + fp.id)) + "' data-lg-pid='" + escHtml(fp.id) + "'>" + escHtml(fp.title) + "</a></h3>";
        if (fp.snippet) html += "<p>" + escHtml(fp.snippet) + (fp.snippet.length >= 218 ? "..." : "") + "</p>";
        if (fp.thumb) html += "<img alt='' class='image' src='" + escHtml(fp.thumb) + "' style='width:100%;height:auto;' />";
        fpBox.innerHTML = html;
      } else {
        fpBox.innerHTML = "<p style='opacity:.65;font-size:12px;'>Sin entradas fijadas.</p>";
      }
    }

    // 2. Label1 (etiquetas.dir)
    var lblList = document.getElementById("lgLabelsList");
    if (lblList) {
      var counts = {};
      posts.forEach(function (p) {
        (p.tags || []).forEach(function (t) {
          counts[t] = (counts[t] || 0) + 1;
        });
      });
      var names = Object.keys(counts).sort(function (a, b) { return a.localeCompare(b, "es"); });
      if (!names.length) {
        lblList.innerHTML = "<li style='opacity:.65;'>Sin etiquetas disponibles.</li>";
      } else {
        lblList.innerHTML = names.map(function (t) {
          var href = BLOG_HOME + "/search/label/" + encodeURIComponent(t);
          return "<li><a href='" + href + "'>" + escHtml(t) + "</a> <span dir='ltr'>(" + counts[t] + ")</span></li>";
        }).join("");
      }
    }

    // 3. BlogArchive2 (archivo_blog.dir)
    var archRoot = document.getElementById("BlogArchive2_ArchiveList");
    if (archRoot) {
      var byYear = {};
      var monthNames = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
      posts.forEach(function (p) {
        var dStr = p.dateIso || "";
        var y = dStr.slice(0, 4) || "2026";
        var m = dStr.slice(5, 7) || "01";
        if (!byYear[y]) byYear[y] = { count: 0, months: {} };
        byYear[y].count++;
        if (!byYear[y].months[m]) byYear[y].months[m] = [];
        byYear[y].months[m].push(p);
      });
      var years = Object.keys(byYear).sort(function (a, b) { return b.localeCompare(a); });
      if (!years.length) {
        archRoot.innerHTML = "<div style='opacity:.65;'>Sin archivo todavía.</div>";
      } else {
        var out = "";
        years.forEach(function (y, yIdx) {
          var yObj = byYear[y];
          var months = Object.keys(yObj.months).sort(function (a, b) { return b.localeCompare(a); });
          var openY = (yIdx === 0);
          out += "<ul class='hierarchy'><li class='archivedate " + (openY ? "expanded" : "collapsed") + "'>";
          out += "<a class='toggle' href='javascript:void(0)'><span class='zippy" + (openY ? " toggle-open" : "") + "'>" + (openY ? "&#9660;&#160;" : "&#9658;&#160;") + "</span></a>";
          out += "<a class='post-count-link' href='#archive-" + y + "' data-lg-ym='" + y + "'>" + y + "</a> <span class='post-count'>(" + yObj.count + ")</span>";
          out += "<ul class='hierarchy' style='display:" + (openY ? "block" : "none") + ";padding-left:12px;'>";
          months.forEach(function (m, mIdx) {
            var mPosts = yObj.months[m];
            var mIdxNum = parseInt(m, 10) - 1;
            var mName = monthNames[mIdxNum] || m;
            var openM = (yIdx === 0 && mIdx === 0);
            out += "<li class='archivedate " + (openM ? "expanded" : "collapsed") + "'>";
            out += "<a class='toggle' href='javascript:void(0)'><span class='zippy" + (openM ? " toggle-open" : "") + "'>" + (openM ? "&#9660;&#160;" : "&#9658;&#160;") + "</span></a>";
            out += "<a class='post-count-link' href='#archive-" + y + "-" + m + "' data-lg-ym='" + y + "-" + m + "'>" + mName + "</a> <span class='post-count'>(" + mPosts.length + ")</span>";
            out += "<ul class='posts' style='display:" + (openM ? "block" : "none") + ";padding-left:14px;'>";
            mPosts.forEach(function (mp) {
              out += "<li><a href='" + escHtml(mp.url || ("#post-" + mp.id)) + "' data-lg-pid='" + escHtml(mp.id) + "'>" + escHtml(mp.title) + "</a></li>";
            });
            out += "</ul></li>";
          });
          out += "</ul></li></ul>";
        });
        archRoot.innerHTML = out;
        archRoot.querySelectorAll("a.toggle").forEach(function (tg) {
          tg.addEventListener("click", function (ev) {
            ev.preventDefault();
            var li = tg.closest("li.archivedate");
            if (!li) return;
            var childUl = li.querySelector(":scope > ul");
            var zippy = tg.querySelector(".zippy");
            var isOpen = li.classList.contains("expanded");
            li.classList.toggle("expanded", !isOpen);
            li.classList.toggle("collapsed", isOpen);
            if (childUl) childUl.style.display = isOpen ? "none" : "block";
            if (zippy) {
              zippy.classList.toggle("toggle-open", !isOpen);
              zippy.innerHTML = isOpen ? "&#9658;&#160;" : "&#9660;&#160;";
            }
          });
        });
      }
    }
  }

  /* ---------- RENDER DE #Blog1 ---------- */
  function buildPostOuterHtml(post, isSingle) {
    var labelsHtml = (post.tags && post.tags.length)
      ? post.tags.map(function (t) {
          return "<a href='" + BLOG_HOME + "/search/label/" + encodeURIComponent(t) + "' rel='tag'>" + escHtml(t) + "</a>";
        }).join(", ")
      : "<span>Sin etiquetas</span>";

    var adminActions = "";
    if (post.source === "local") {
      adminActions =
        "<span class='lg-admin-only' style='gap:6px;margin-left:8px;'>" +
          "<button type='button' class='lg-adm-btn' data-lg-edit='" + escHtml(post.id) + "'>Editar</button>" +
          "<button type='button' class='lg-adm-btn' data-lg-del='" + escHtml(post.id) + "'>Borrar</button>" +
        "</span>";
    }

    var titleInner = isSingle
      ? escHtml(post.title)
      : "<a href='" + escHtml(post.url || ("#post-" + post.id)) + "' data-lg-pid='" + escHtml(post.id) + "'>" + escHtml(post.title) + "</a>";

    var commentHtml = post.url
      ? "<a class='comment-link' href='" + escHtml(post.url) + "#comments' target='_blank' rel='noopener'>Comentarios en Blogger &#8599;</a>"
      : "<span style='opacity:.7;'>Entrada local</span>";

    var singleNav = isSingle
      ? "<div class='lg-single-back-bar'>" +
          "<button type='button' class='lg-adm-btn' id='lgSingleBackToList'>&larr; Volver a entradas</button>" +
          (post.url ? "<a class='lg-adm-btn' href='" + escHtml(post.url) + "' target='_blank' rel='noopener' style='text-decoration:none;'>Ver en Blogger &#8599;</a>" : "") +
        "</div>"
      : "";

    var widgetsRow =
      "<div class='lg-ws-post-widgets'>" +
        "<div class='lg-ws-reactions-wrap'>" +
          "<ws-widget auto='auto' name='lg-post-" + escHtml(post.id) + "' type='reactions' wid='11'></ws-widget>" +
        "</div>" +
        "<div class='lg-ws-rating-wrap'>" +
          "<ws-widget auto='auto' name='lg-rate-" + escHtml(post.id) + "' type='rating' wid='10'></ws-widget>" +
        "</div>" +
      "</div>";

    return (
      "<div class='post-outer'>" +
        "<div class='post hentry uncustomized-post-template' itemprop='blogPost' itemscope='itemscope' itemtype='http://schema.org/BlogPosting'>" +
          "<meta itemprop='postId' content='" + escHtml(post.id) + "' />" +
          singleNav +
          "<h3 class='post-title entry-title' itemprop='name'>" + titleInner + adminActions + "</h3>" +
          "<div class='post-header'><div class='post-header-line-1'></div></div>" +
          "<div class='post-body entry-content lg-post-body-img-fix' id='post-body-" + escHtml(post.id) + "' itemprop='articleBody'>" +
            (post.html || "<p>(Entrada vacía)</p>") +
          "</div>" +
          "<div style='clear: both;'></div>" +
          "<div class='post-footer'>" +
            "<div class='post-footer-line post-footer-line-1'>" +
              "<span class='post-comment-link'>" + commentHtml + "</span>" +
            "</div>" +
            "<div class='post-footer-line post-footer-line-2'>" +
              "<span class='post-labels'>&#10556;(&#65377;&#707; &#7509; &#706; )&#10557;&#9825; : " + labelsHtml + "</span>" +
            "</div>" +
          "</div>" +
          widgetsRow +
        "</div>" +
      "</div>"
    );
  }

  function getFilteredPosts() {
    var posts = getMergedPosts();
    if (state.category) {
      var targetCat = state.category.toLowerCase();
      posts = posts.filter(function (p) {
        return (p.tags || []).some(function (t) { return t.toLowerCase() === targetCat; });
      });
    }
    if (state.archiveYm) {
      posts = posts.filter(function (p) {
        return (p.dateIso || "").indexOf(state.archiveYm) === 0;
      });
    }
    if (state.query) {
      var q = state.query.toLowerCase();
      posts = posts.filter(function (p) {
        return (p.title || "").toLowerCase().indexOf(q) !== -1 ||
               stripHtml(p.html || "").toLowerCase().indexOf(q) !== -1 ||
               (p.tags || []).some(function (t) { return t.toLowerCase().indexOf(q) !== -1; });
      });
    }
    return posts;
  }

  function syncBrowserChromeUi() {
    var pathPreview = "lostgirl-wasd.blogspot.com/";
    if (state.mode === "single" && state.postId) {
      var sp = getMergedPosts().filter(function (p) { return p.id === state.postId; })[0];
      if (sp && sp.url) pathPreview = sp.url.replace(/^https?:\/\//i, "");
      else pathPreview += "post/" + state.postId;
    } else if (state.category) {
      pathPreview += "search/label/" + encodeURIComponent(state.category);
    } else if (state.query) {
      pathPreview += "search?q=" + encodeURIComponent(state.query);
    } else if (state.archiveYm) {
      pathPreview += state.archiveYm.replace("-", "/") + "/";
    }

    var urlBox = document.querySelector(".lg-browser-url");
    if (urlBox) {
      urlBox.textContent = "\uD83D\uDD12 " + pathPreview;
    }

    var tabs = document.querySelectorAll("#lgFolderNav a.lg-ftab");
    var matched = false;
    tabs.forEach(function (a) {
      a.classList.remove("active");
      a.removeAttribute("aria-current");
      if (state.mode === "list" && !state.query && !state.archiveYm) {
        if (!state.category && a.getAttribute("data-home") === "1") {
          a.classList.add("active");
          a.setAttribute("aria-current", "page");
          matched = true;
        } else if (state.category && a.href) {
          var m = a.href.match(/\/search\/label\/([^/?#]+)/i);
          if (m && decodeURIComponent(m[1]).toLowerCase() === state.category.toLowerCase()) {
            a.classList.add("active");
            a.setAttribute("aria-current", "page");
            matched = true;
          }
        }
      }
    });
    if (!matched && !state.category) {
      var homeTab = document.querySelector("#lgFolderNav a.lg-ftab[data-home='1']");
      if (homeTab) homeTab.classList.add("active");
    }
  }

  function ensureVolverMenuButton() {
    // 1. Botón dentro de la barra de direcciones del navegador
    var addrBar = document.querySelector(".lg-browser-addrbar");
    if (addrBar && !document.getElementById("lgBrowserBackMenuBtn")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "lgBrowserBackMenuBtn";
      btn.className = "lg-browser-backmenu";
      btn.textContent = "< Volver al menú";
      btn.title = "Regresar a LOST_GIRL_OS / menú principal";
      btn.addEventListener("click", goBackToMainMenu);
      addrBar.insertBefore(btn, addrBar.firstChild);
    }

    // 2. Respaldo discreto para estética clásica o barra oculta
    if (!document.getElementById("lgFloatingBackMenuBtn")) {
      var fb = document.createElement("button");
      fb.type = "button";
      fb.id = "lgFloatingBackMenuBtn";
      fb.className = "lg-floating-backmenu";
      fb.textContent = "< Volver al menú";
      fb.addEventListener("click", goBackToMainMenu);
      document.body.appendChild(fb);
    }
  }

  function goBackToMainMenu() {
    try {
      if (window.lgAudioManager && typeof window.lgAudioManager.stopAll === "function") {
        window.lgAudioManager.stopAll();
      }
    } catch (e) {}
    if (window.parent && window.parent !== window) {
      try {
        window.parent.postMessage({ type: "lg-close-entries" }, "*");
        return;
      } catch (e) {}
    }
    window.location.href = "index.html";
  }

  function renderCurrentView(scrollTopAfter) {
    var container = document.getElementById("lgBlogPostsContainer");
    var pager = document.getElementById("blog-pager");
    if (!container) return;

    syncAdmin();
    ensureVolverMenuButton();

    var adminBarHtml =
      "<div id='lgBlogAdminToolbar'>" +
        "<span>[ MODO ADMIN // WASD ]</span>" +
        "<div style='display:flex;gap:6px;flex-wrap:wrap;'>" +
          "<button type='button' class='lg-adm-btn' id='lgAdmNewPostBtn'>+ Escribir Post</button>" +
          "<button type='button' class='lg-adm-btn' id='lgAdmExportBtn'>Exportar JSON</button>" +
          "<button type='button' class='lg-adm-btn' id='lgAdmLogoutBtn'>Salir Admin</button>" +
        "</div>" +
      "</div>";

    if (!state.loaded) {
      container.innerHTML = adminBarHtml + "<div style='padding:26px 14px;text-align:center;opacity:.85;'>[ CARGANDO ENTRADAS DESDE lostgirl-wasd.blogspot.com... ]</div>";
      if (pager) pager.innerHTML = "";
      wireAdminToolbar();
      return;
    }

    if (state.mode === "single") {
      var post = getMergedPosts().filter(function (p) { return p.id === state.postId; })[0];
      if (!post) {
        container.innerHTML = adminBarHtml +
          "<div class='lg-filter-banner'><span>No se encontró esa entrada en el feed reciente.</span>" +
          "<button type='button' class='lg-adm-btn' id='lgClearFilterBtn'>Ver todas</button></div>";
      } else {
        container.innerHTML = adminBarHtml +
          "<div class='date-outer'><h2 class='date-header'><span>" + escHtml(formatDateHeader(post.published || post.dateIso)) + "</span></h2>" +
          "<div class='date-posts'>" + buildPostOuterHtml(post, true) + "</div></div>";
      }
      if (pager) {
        pager.innerHTML = "<span id='blog-pager-home-link'><a class='home-link' href='" + BLOG_HOME + "/'>Página principal</a></span>";
      }
    } else {
      var filtered = getFilteredPosts();
      var totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE));
      if (state.page > totalPages) state.page = totalPages;
      if (state.page < 1) state.page = 1;

      var start = (state.page - 1) * POSTS_PER_PAGE;
      var pagePosts = filtered.slice(start, start + POSTS_PER_PAGE);

      var filterBanner = "";
      if (state.category || state.query || state.archiveYm) {
        var desc = state.category ? ("Etiqueta: " + state.category) : (state.query ? ("Búsqueda: " + state.query) : ("Archivo: " + state.archiveYm));
        filterBanner = "<div class='lg-filter-banner'><span>[ " + escHtml(desc) + " — " + filtered.length + " resultado(s) ]</span><button type='button' class='lg-adm-btn' id='lgClearFilterBtn'>Quitar filtro</button></div>";
      }

      if (!pagePosts.length) {
        container.innerHTML = adminBarHtml + filterBanner + "<div style='padding:24px;text-align:center;opacity:.8;'>No hay entradas que coincidan con este filtro.</div>";
      } else {
        var groups = [];
        var groupMap = {};
        pagePosts.forEach(function (p) {
          var key = p.dateIso || "0000-00-00";
          if (!groupMap[key]) {
            groupMap[key] = { dateLabel: formatDateHeader(p.published || key), posts: [] };
            groups.push(groupMap[key]);
          }
          groupMap[key].posts.push(p);
        });

        var html = adminBarHtml + filterBanner;
        groups.forEach(function (g) {
          html += "<div class='date-outer'><h2 class='date-header'><span>" + escHtml(g.dateLabel) + "</span></h2><div class='date-posts'>";
          g.posts.forEach(function (p) { html += buildPostOuterHtml(p, false); });
          html += "</div></div>";
        });
        container.innerHTML = html;
      }

      if (pager) {
        var newer = state.page > 1 ? "<span id='blog-pager-newer-link'><a class='blog-pager-newer-link' href='#page-" + (state.page - 1) + "' data-lg-page='" + (state.page - 1) + "'>&larr; Entradas más recientes</a></span>" : "";
        var homeL = "<a class='home-link' href='" + BLOG_HOME + "/'>Página principal (" + state.page + "/" + totalPages + ")</a>";
        var older = state.page < totalPages ? "<span id='blog-pager-older-link'><a class='blog-pager-older-link' href='#page-" + (state.page + 1) + "' data-lg-page='" + (state.page + 1) + "'>Entradas antiguas &rarr;</a></span>" : "";
        pager.innerHTML = newer + homeL + older;
      }
    }

    wireAdminToolbar();
    wirePostActions();
    syncBrowserChromeUi();

    try { window.dispatchEvent(new CustomEvent("lg:posts-rendered")); } catch (e) {}

    if (scrollTopAfter) {
      var m = document.getElementById("main") || document.querySelector(".column-center-outer");
      if (m && m.scrollIntoView) m.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function wireAdminToolbar() {
    var np = document.getElementById("lgAdmNewPostBtn");
    var ex = document.getElementById("lgAdmExportBtn");
    var lo = document.getElementById("lgAdmLogoutBtn");
    if (np) np.addEventListener("click", function () { openLocalEditor(null); });
    if (ex) ex.addEventListener("click", exportLocalPosts);
    if (lo) lo.addEventListener("click", function () { window.disableWasdAdmin(); });
  }

  function wirePostActions() {
    var cf = document.getElementById("lgClearFilterBtn");
    if (cf) cf.addEventListener("click", function () { navigateToState({ mode: "list", category: "", query: "", archiveYm: "", page: 1, postId: "" }); });
    var sb = document.getElementById("lgSingleBackToList");
    if (sb) sb.addEventListener("click", function () { navigateToState({ mode: "list", category: state.category, query: state.query, archiveYm: state.archiveYm, page: state.page, postId: "" }); });
    document.querySelectorAll("[data-lg-edit]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        ev.preventDefault();
        var id = b.getAttribute("data-lg-edit");
        var p = getLocalPosts().filter(function (x) { return String(x.id) === id; })[0];
        if (p) openLocalEditor(p);
      });
    });
    document.querySelectorAll("[data-lg-del]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        ev.preventDefault();
        if (!confirm("¿Eliminar esta entrada local?")) return;
        var id = b.getAttribute("data-lg-del");
        saveLocalPosts(getLocalPosts().filter(function (x) { return String(x.id) !== id; }));
        hydrateBloggerWidgets();
        renderCurrentView(false);
      });
    });
  }

  function pushStateSnapshot(s) {
    var snap = JSON.parse(JSON.stringify(s));
    histStack = histStack.slice(0, histIndex + 1);
    histStack.push(snap);
    histIndex = histStack.length - 1;
  }

  function navigateToState(next, skipHistory) {
    state.mode = next.mode || "list";
    state.category = next.category || "";
    state.query = next.query || "";
    state.archiveYm = next.archiveYm || "";
    state.page = next.page || 1;
    state.postId = next.postId || "";
    if (!skipHistory) pushStateSnapshot(state);
    renderCurrentView(true);
  }

  window.lgBlogHistoryBack = function () {
    if (histIndex > 0) {
      histIndex--;
      navigateToState(histStack[histIndex], true);
    }
  };
  window.lgBlogHistoryForward = function () {
    if (histIndex < histStack.length - 1) {
      histIndex++;
      navigateToState(histStack[histIndex], true);
    }
  };

  window.lgNavigateBlogUrl = function (rawUrl) {
    var u = String(rawUrl || "").trim();
    if (!u || u === "#") return false;

    // Etiqueta: /search/label/X
    var lm = u.match(/\/search\/label\/([^/?#]+)/i);
    if (lm) {
      navigateToState({ mode: "list", category: decodeURIComponent(lm[1].replace(/\+/g, " ")), query: "", archiveYm: "", page: 1, postId: "" });
      return true;
    }
    // Búsqueda: /search?q=X
    var qm = u.match(/\/search\?[^#]*\bq=([^&#]+)/i);
    if (qm) {
      navigateToState({ mode: "list", category: "", query: decodeURIComponent(qm[1].replace(/\+/g, " ")), archiveYm: "", page: 1, postId: "" });
      return true;
    }
    // Home exacta
    var clean = u.split("#")[0].split("?")[0].replace(/\/+$/, "");
    if (u === "/" || clean === "" || clean === BLOG_HOME || clean === "http://lostgirl-wasd.blogspot.com") {
      navigateToState({ mode: "list", category: "", query: "", archiveYm: "", page: 1, postId: "" });
      return true;
    }
    // Post permalink coincidente
    var posts = getMergedPosts();
    for (var i = 0; i < posts.length; i++) {
      if (posts[i].url && posts[i].url.replace(/\/+$/, "") === clean) {
        navigateToState({ mode: "single", category: state.category, query: state.query, archiveYm: state.archiveYm, page: state.page, postId: posts[i].id });
        return true;
      }
    }
    return false;
  };

  /* ---------- INTERCEPTAR CLICS Y SEARCH FORMS IN-PLACE ---------- */
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a") : null;
    if (!a) return;

    // Paginación interna
    var pageAttr = a.getAttribute("data-lg-page");
    if (pageAttr) {
      ev.preventDefault();
      navigateToState({ mode: "list", category: state.category, query: state.query, archiveYm: state.archiveYm, page: parseInt(pageAttr, 10) || 1, postId: "" });
      return;
    }

    // Filtro por archivo YYYY o YYYY-MM
    var ymAttr = a.getAttribute("data-lg-ym");
    if (ymAttr) {
      ev.preventDefault();
      navigateToState({ mode: "list", category: "", query: "", archiveYm: ymAttr, page: 1, postId: "" });
      return;
    }

    // Abrir entrada por pid directo (FeaturedPost, BlogArchive, títulos)
    var pidAttr = a.getAttribute("data-lg-pid");
    if (pidAttr) {
      ev.preventDefault();
      navigateToState({ mode: "single", category: state.category, query: state.query, archiveYm: state.archiveYm, page: state.page, postId: pidAttr });
      return;
    }

    var href = a.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#" || href.indexOf("javascript:") === 0 || href.indexOf("#comments") !== -1) return;
    if (a.getAttribute("target") === "_blank" && href.indexOf("lostgirl-wasd.blogspot.com") === -1) return;

    if (href.indexOf("lostgirl-wasd.blogspot.com") !== -1 || href.indexOf("/search") === 0 || href === "/") {
      if (window.lgNavigateBlogUrl(href)) {
        ev.preventDefault();
      }
    }
  });

  document.addEventListener("submit", function (ev) {
    var form = ev.target;
    if (!form || !form.getAttribute) return;
    var act = form.getAttribute("action") || "";
    if (act === "/search" || act.indexOf("lostgirl-wasd.blogspot.com/search") !== -1) {
      ev.preventDefault();
      var inp = form.querySelector("input[name='q']");
      var q = inp ? inp.value.trim() : "";
      navigateToState({ mode: "list", category: "", query: q, archiveYm: "", page: 1, postId: "" });
    }
  });

  /* ---------- EDITOR ADMIN LOCAL ---------- */
  function ensureLocalEditorModal() {
    if (document.getElementById("lgLocalPostEditorModal")) return;
    var m = document.createElement("div");
    m.id = "lgLocalPostEditorModal";
    m.innerHTML =
      "<div class='lg-lpe-win'>" +
        "<div class='lg-lpe-bar'><span id='lgLpeHeading'>[ ESCRIBIR POST // SOLO WASD ]</span><button type='button' class='lg-adm-btn' id='lgLpeClose'>X</button></div>" +
        "<div class='lg-lpe-body'>" +
          "<input type='text' id='lgLpeTitle' placeholder='Título de la entrada...' />" +
          "<input type='text' id='lgLpeThumb' placeholder='URL de imagen destacada (opcional)...' />" +
          "<div class='lg-lpe-tags' id='lgLpeTags'>" +
            KNOWN_TAGS.map(function (t) { return "<label><input type='checkbox' value='" + escHtml(t) + "' /> " + escHtml(t) + "</label>"; }).join("") +
          "</div>" +
          "<textarea id='lgLpeBody' placeholder='Contenido o HTML de la entrada...'></textarea>" +
          "<div class='lg-lpe-actions'>" +
            "<button type='button' class='lg-adm-btn' id='lgLpeCopy'>Copiar HTML para Blogger</button>" +
            "<button type='button' class='lg-adm-btn' id='lgLpeSave'>Publicar localmente</button>" +
          "</div>" +
        "</div>" +
      "</div>";
    document.body.appendChild(m);

    m.querySelector("#lgLpeClose").addEventListener("click", function () { m.classList.remove("open"); });
    m.querySelector("#lgLpeCopy").addEventListener("click", function () {
      var raw = m.querySelector("#lgLpeBody").value.trim();
      var html = /<(p|div|blockquote|h[1-6]|ul|ol|img|br)\b/i.test(raw) ? raw : raw.split(/\n{2,}/).map(function (p) { return "<p>" + escHtml(p).replace(/\n/g, "<br />") + "</p>"; }).join("\n");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(html).then(function () { alert("HTML copiado para Blogger."); });
      } else { prompt("Copia este HTML:", html); }
    });
    m.querySelector("#lgLpeSave").addEventListener("click", function () {
      var title = m.querySelector("#lgLpeTitle").value.trim();
      var raw = m.querySelector("#lgLpeBody").value.trim();
      var thumb = m.querySelector("#lgLpeThumb").value.trim();
      var tags = [];
      m.querySelectorAll("#lgLpeTags input:checked").forEach(function (c) { tags.push(c.value); });
      if (!title || !raw) { alert("Escribe título y contenido."); return; }
      var html = /<(p|div|blockquote|h[1-6]|ul|ol|img|br)\b/i.test(raw) ? raw : raw.split(/\n{2,}/).map(function (p) { return "<p>" + escHtml(p).replace(/\n/g, "<br />") + "</p>"; }).join("\n");
      var posts = getLocalPosts();
      if (editingLocalId) {
        for (var i = 0; i < posts.length; i++) {
          if (String(posts[i].id) === String(editingLocalId)) {
            posts[i] = { id: posts[i].id, title: title, date: posts[i].date, tags: tags, thumb: thumb, html: html };
            break;
          }
        }
      } else {
        posts.unshift({ id: "local_" + Date.now(), title: title, date: new Date().toISOString().slice(0, 10), tags: tags.length ? tags : ["Yo merengues"], thumb: thumb, html: html });
      }
      saveLocalPosts(posts);
      m.classList.remove("open");
      hydrateBloggerWidgets();
      renderCurrentView(false);
    });
  }

  function openLocalEditor(post) {
    if (!isAdmin()) return;
    ensureLocalEditorModal();
    var m = document.getElementById("lgLocalPostEditorModal");
    editingLocalId = post ? post.id : null;
    m.querySelector("#lgLpeHeading").textContent = post ? "[ EDITAR POST // SOLO WASD ]" : "[ ESCRIBIR POST // SOLO WASD ]";
    m.querySelector("#lgLpeTitle").value = post ? (post.title || "") : "";
    m.querySelector("#lgLpeThumb").value = post ? (post.thumb || "") : "";
    m.querySelector("#lgLpeBody").value = post ? (post.html || "") : "";
    m.querySelectorAll("#lgLpeTags input").forEach(function (c) {
      c.checked = post ? (post.tags || []).indexOf(c.value) !== -1 : false;
    });
    m.classList.add("open");
  }

  function exportLocalPosts() {
    var blob = new Blob([JSON.stringify(getLocalPosts(), null, 2)], { type: "application/json" });
    var u = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = u;
    a.download = "lostgirl-posts-backup.json";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }

  /* ---------- COMUNICACIÓN CON INDEX.HTML (POSTMESSAGE + HASH INICIAL) ---------- */
  function readInitialCategory() {
    var cat = "";
    try {
      var h = window.location.hash || "";
      var mh = h.match(/cat=([^&]+)/i);
      if (mh) cat = decodeURIComponent(mh[1]);
      if (!cat && window.location.search) {
        var sp = new URLSearchParams(window.location.search);
        cat = sp.get("cat") || "";
      }
    } catch (e) {}
    return cat;
  }

  window.addEventListener("message", function (ev) {
    var d = ev && ev.data;
    if (!d || typeof d !== "object") return;
    if (d.type === "lg-set-category") {
      var cat = d.category ? String(d.category) : "";
      navigateToState({ mode: "list", category: cat, query: "", archiveYm: "", page: 1, postId: "" });
    } else if (d.type === "lg-stop-audio") {
      try { if (window.lgAudioManager) window.lgAudioManager.stopAll(); } catch (e) {}
    }
  });

  /* ---------- ARRANQUE ---------- */
  function boot() {
    syncAdmin();
    ensureVolverMenuButton();
    setTimeout(ensureVolverMenuButton, 300);
    setTimeout(ensureVolverMenuButton, 1000);

    var initialCat = readInitialCategory();
    if (initialCat) state.category = initialCat;
    pushStateSnapshot(state);
    renderCurrentView(false);

    fetch(BLOG_HOME + "/feeds/posts/default?alt=json&max-results=150")
      .then(function (r) { return r.json(); })
      .then(function (data) {
        state.allPosts = mapBloggerEntries((data && data.feed && data.feed.entry) || []);
        state.loaded = true;
        hydrateBloggerWidgets();
        renderCurrentView(false);
      })
      .catch(function () {
        state.allPosts = [];
        state.loaded = true;
        hydrateBloggerWidgets();
        renderCurrentView(false);
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
</script>
'@

# ------------------------------------------------------------------------------
# 5. Ensamblar entradas.html completo
# ------------------------------------------------------------------------------
$headerSecHtml          = Render-Section 'header' 'header'
$crosscolSecHtml        = Render-Section 'crosscol' 'tabs'
$crosscolOverflowHtml   = Render-Section 'crosscol-overflow' 'tabs'
$mainSecHtml            = Render-Section 'main' 'main'
$sidebarLeftSecHtml     = Render-Section 'sidebar-left-1' 'sidebar'
$sidebarRightSecHtml    = Render-Section 'sidebar-right-1' 'sidebar'
$footer1SecHtml         = Render-Section 'footer-1' 'foot'
$footer21SecHtml        = Render-Section 'footer-2-1' 'foot'
$footer22SecHtml        = Render-Section 'footer-2-2' 'foot'
$footer23SecHtml        = Render-Section 'footer-2-3' 'foot'
$footer3SecHtml         = Render-Section 'footer-3' 'foot'

$finalHtml = @"
<!DOCTYPE html>
<html lang='es'>
  <head>
    <meta charset='UTF-8' />
    <meta content='width=device-width,initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0' name='viewport' />
    <meta content='93ada972a912e8b77b47ad430fb81e60179fd7ff74e8a518ca236985167755e3' name='kicya-site-verification' />
    <meta content='#000000' name='theme-color' />
    <title>☹︎⚐︎💧︎❄︎ ☝︎✋︎☼︎☹︎</title>

    $fetchShim

    <!-- NO QUITAR: script requerido para widget.st (likes, reacciones, rating, moon, steam-tools, migu, discord) -->
    <script src='https://u.widget.st/ar.js'></script>

    <!-- Fuentes y control central de estética (Pixel / Clásica) -->
    <link href='https://fonts.googleapis.com' rel='preconnect' />
    <link crossorigin='anonymous' href='https://fonts.gstatic.com' rel='preconnect' />
    <link href='https://fonts.cdnfonts.com' rel='preconnect' />
    <link href='https://fonts.googleapis.com/css2?family=VT323&amp;display=swap' rel='stylesheet' />
    <link href='https://fonts.cdnfonts.com/css/pixel-operator' rel='stylesheet' />

    $headBootScript

    <style id='lg-blogger-skin' type='text/css'>
$skinCss
    </style>

    <style id='lg-template-skin' type='text/css'>
$tplCss
    </style>

    $themeSysBlock

    $bridgeCss
  </head>

  <body class='loading'>
  <div class='navbar section' id='navbar'></div>

  <div class='body-fauxcolumns'>
    <div class='fauxcolumn-outer body-fauxcolumn-outer'>
      <div class='cap-top'>
        <div class='cap-left'></div>
        <div class='cap-right'></div>
      </div>
      <div class='fauxborder-left'>
        <div class='fauxborder-right'></div>
        <div class='fauxcolumn-inner'></div>
      </div>
      <div class='cap-bottom'>
        <div class='cap-left'></div>
        <div class='cap-right'></div>
      </div>
    </div>
  </div>

  <div class='content'>
  <div class='content-fauxcolumns'>
    <div class='fauxcolumn-outer content-fauxcolumn-outer'>
      <div class='cap-top'>
        <div class='cap-left'></div>
        <div class='cap-right'></div>
      </div>
      <div class='fauxborder-left'>
        <div class='fauxborder-right'></div>
        <div class='fauxcolumn-inner'></div>
      </div>
      <div class='cap-bottom'>
        <div class='cap-left'></div>
        <div class='cap-right'></div>
      </div>
    </div>
  </div>

  <div class='content-outer'>
  <div class='content-cap-top cap-top'>
    <div class='cap-left'></div>
    <div class='cap-right'></div>
  </div>
  <div class='fauxborder-left content-fauxborder-left'>
  <div class='fauxborder-right content-fauxborder-right'></div>
  <div class='content-inner'>

    <header>
    <div class='header-outer'>
    <div class='header-cap-top cap-top'>
      <div class='cap-left'></div>
      <div class='cap-right'></div>
    </div>
    <div class='fauxborder-left header-fauxborder-left'>
    <div class='fauxborder-right header-fauxborder-right'></div>
    <div class='region-inner header-inner'>
      $headerSecHtml
    </div>
    </div>
    <div class='header-cap-bottom cap-bottom'>
      <div class='cap-left'></div>
      <div class='cap-right'></div>
    </div>
    </div>
    </header>

    <div class='tabs-outer'>
    <div class='tabs-cap-top cap-top'>
      <div class='cap-left'></div>
      <div class='cap-right'></div>
    </div>
    <div class='fauxborder-left tabs-fauxborder-left'>
    <div class='fauxborder-right tabs-fauxborder-right'></div>
    <div class='region-inner tabs-inner'>
      $crosscolSecHtml
      $crosscolOverflowHtml
    </div>
    </div>
    <div class='tabs-cap-bottom cap-bottom'>
      <div class='cap-left'></div>
      <div class='cap-right'></div>
    </div>
    </div>

    <div class='main-outer'>
    <div class='main-cap-top cap-top'>
      <div class='cap-left'></div>
      <div class='cap-right'></div>
    </div>

    <div class='fauxborder-left main-fauxborder-left'>
    <div class='fauxborder-right main-fauxborder-right'></div>
    <div class='region-inner main-inner'>

      <div class='columns fauxcolumns'>

        <div class='fauxcolumn-outer fauxcolumn-center-outer'>
          <div class='cap-top'><div class='cap-left'></div><div class='cap-right'></div></div>
          <div class='fauxborder-left'><div class='fauxborder-right'></div><div class='fauxcolumn-inner'></div></div>
          <div class='cap-bottom'><div class='cap-left'></div><div class='cap-right'></div></div>
        </div>

        <div class='fauxcolumn-outer fauxcolumn-left-outer'>
          <div class='cap-top'><div class='cap-left'></div><div class='cap-right'></div></div>
          <div class='fauxborder-left'><div class='fauxborder-right'></div><div class='fauxcolumn-inner'></div></div>
          <div class='cap-bottom'><div class='cap-left'></div><div class='cap-right'></div></div>
        </div>

        <div class='fauxcolumn-outer fauxcolumn-right-outer'>
          <div class='cap-top'><div class='cap-left'></div><div class='cap-right'></div></div>
          <div class='fauxborder-left'><div class='fauxborder-right'></div><div class='fauxcolumn-inner'></div></div>
          <div class='cap-bottom'><div class='cap-left'></div><div class='cap-right'></div></div>
        </div>

        <div class='columns-inner'>

        <div class='column-center-outer'>
        <div class='column-center-inner'>
          $mainSecHtml
        </div>
        </div>

        <div class='column-left-outer'>
        <div class='column-left-inner'>
          <aside>
            $sidebarLeftSecHtml
          </aside>
        </div>
        </div>

        <div class='column-right-outer'>
        <div class='column-right-inner'>
          <aside>
            $sidebarRightSecHtml
          </aside>
        </div>
        </div>

        </div>

        <div style='clear: both'></div>
      </div>

    </div>
    </div>
    <div class='main-cap-bottom cap-bottom'>
      <div class='cap-left'></div>
      <div class='cap-right'></div>
    </div>
    </div>

    <footer>
    <div class='footer-outer'>
    <div class='footer-cap-top cap-top'>
      <div class='cap-left'></div>
      <div class='cap-right'></div>
    </div>
    <div class='fauxborder-left footer-fauxborder-left'>
    <div class='fauxborder-right footer-fauxborder-right'></div>
    <div class='region-inner footer-inner'>
      $footer1SecHtml
      <table border='0' cellpadding='0' cellspacing='0' class='section-columns columns-3'>
        <tbody>
          <tr>
            <td class='first columns-cell'>
              $footer21SecHtml
            </td>
            <td class='columns-cell'>
              $footer22SecHtml
            </td>
            <td class='columns-cell'>
              $footer23SecHtml
            </td>
          </tr>
        </tbody>
      </table>
      $footer3SecHtml
    </div>
    </div>
    <div class='footer-cap-bottom cap-bottom'>
      <div class='cap-left'></div>
      <div class='cap-right'></div>
    </div>
    </div>
    </footer>

  </div>
  </div>
  <div class='content-cap-bottom cap-bottom'>
    <div class='cap-left'></div>
    <div class='cap-right'></div>
  </div>
  </div>
  </div>

  $bottomBlock

  $runtimeScript
  </body>
</html>
"@

[IO.File]::WriteAllText($outPath, $finalHtml, $utf8NoBom)
Write-Host ("OK  entradas.html generado ({0:N0} bytes)" -f $finalHtml.Length)
