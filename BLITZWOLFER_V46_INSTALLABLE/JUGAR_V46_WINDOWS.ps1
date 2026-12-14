$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$pack = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host 'BEN 10 · MUNDO 3 + PANEL DE SALTOS F1 · V46' -ForegroundColor Green
$game = $null
foreach ($candidate in @((Join-Path $pack 'BEN10PROJECT-main'), (Join-Path $pack 'BEN10PROJECT'), (Join-Path (Split-Path -Parent $pack) 'BEN10PROJECT-main'), (Join-Path (Split-Path -Parent $pack) 'BEN10PROJECT'))) {
    if (Test-Path (Join-Path $candidate 'index.html')) { $game = $candidate; break }
}
if ($null -eq $game) {
    $download = Join-Path $pack 'BEN10PROJECT_V44_DESCARGA.zip'
    $uri = 'https://github.com/matiaskoc339-afk/BEN10PROJECT/archive/refs/heads/main.zip'
    Write-Host 'Buscando la V44 en GitHub...' -ForegroundColor Yellow
    Invoke-WebRequest -Uri $uri -OutFile $download -UseBasicParsing
    Expand-Archive -LiteralPath $download -DestinationPath $pack -Force
    Remove-Item $download -Force
    $game = Join-Path $pack 'BEN10PROJECT-main'
}
$index = Join-Path $game 'index.html'
if (-not (Test-Path $index)) {throw 'No encontre index.html en el repositorio.'}
$manifest = Get-Content -LiteralPath (Join-Path $game 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if (-not ([string]$manifest.version).StartsWith('0.44.')) { throw "Se requiere V44 (0.44.x). Encontrada: $($manifest.version)" }
$html = [IO.File]::ReadAllText($index,[Text.Encoding]::UTF8)
$utf8 = New-Object System.Text.UTF8Encoding($false)
if (-not $html.Contains('desierto-blitz/desierto.js')) {
    Write-Host 'Instalando el Mundo 3 sobre la V44...' -ForegroundColor Yellow
    $patchesA = @(
     @("['eternals','circus','hub'].includes(a.story)","['eternals','circus','desert','hub'].includes(a.story)"),
     @("['circus','entrance','mirror'].includes(a.mode)","['circus','entrance','mirror','desert'].includes(a.mode)"),
     @('zombozoDefeated:a.zombozoDefeated===true,mirrorIndex:', 'zombozoDefeated:a.zombozoDefeated===true,alphaDefeated:a.alphaDefeated===true,desertVisited:a.desertVisited===true,mirrorIndex:'),
     @('ghostfreak:record.unlocks?.ghostfreak===true}', 'ghostfreak:record.unlocks?.ghostfreak===true,blitzwolfer:record.unlocks?.blitzwolfer===true}'),
     @("'zombozo-victory'].includes(p.kind)","'zombozo-victory','alpha','alpha-reward','alpha-victory'].includes(p.kind)")
    )
    $patchesB = @(
     @("const boss=kingEncounter.boss,kind=adventure.hubOpen?'selection':", "const boss=kingEncounter.boss,kind=adventure.hubOpen?'selection':adventure.story==='desert'&&window.BlitzDesert?.bossAlive?'alpha':adventure.story==='desert'&&window.BlitzDesert?.rewardReady?'alpha-reward':adventure.story==='desert'&&adventure.alphaDefeated?'alpha-victory':"),
     @('ghostfreak:campaignUnlocks.ghostfreak},adventure:', 'ghostfreak:campaignUnlocks.ghostfreak,blitzwolfer:!!campaignUnlocks.blitzwolfer},adventure:'),
     @('campaignUnlocks.ghostfreak=record.unlocks.ghostfreak;evolutionLoad()', 'campaignUnlocks.ghostfreak=record.unlocks.ghostfreak;campaignUnlocks.blitzwolfer=!!record.unlocks.blitzwolfer;evolutionLoad()'),
     @("point.kind==='boss'&&adventure.story!=='circus'", "point.kind==='boss'&&adventure.story==='eternals'"),
     @("point.kind==='victory'&&adventure.story!=='circus'", "point.kind==='victory'&&adventure.story==='eternals'")
    )
    function Replace-Required([string]$text, [object[]]$patches) {
        foreach ($p in $patches) {
            if ($text.Contains([string]$p[1])) {continue}
            if (-not $text.Contains([string]$p[0])) {throw "Seccion no encontrada: $($p[0])"}
            $text = $text.Replace([string]$p[0], [string]$p[1])
        }
        return $text
    }
    $modified = Replace-Required (Replace-Required $html $patchesA) $patchesB
    $modified = $modified.Replace('</head>','<link rel="stylesheet" href="desierto-blitz/desierto.css">' + "`n" + '</head>')
    $modified = $modified.Replace('</body>', "`n" + '<script src="desierto-blitz/desierto.js"></script>' + "`n" + '</body>')
    $save = Join-Path $game 'systems\save-slots.js'
    $menu = Join-Path $game 'systems\main-menu-game.js'
    if (-not (Test-Path $save) -or -not (Test-Path $menu)) {throw 'No se encuentran los sistemas V44.'}
    $saveText = Replace-Required ([IO.File]::ReadAllText($save,[Text.Encoding]::UTF8)) $patchesA
    $menuText = Replace-Required ([IO.File]::ReadAllText($menu,[Text.Encoding]::UTF8)) $patchesB
    $backupV44 = Join-Path $game 'index.V44.antes-de-blitzwolfer.html'
    if (-not (Test-Path $backupV44)) {Copy-Item -LiteralPath $index -Destination $backupV44}
    Copy-Item -Path (Join-Path $pack 'desierto-blitz') -Destination $game -Recurse -Force
    [IO.File]::WriteAllText($index,$modified,$utf8)
    [IO.File]::WriteAllText($save,$saveText,$utf8)
    [IO.File]::WriteAllText($menu,$menuText,$utf8)
    $html = $modified
} else {
    Write-Host 'Mundo 3 detectado; conservando archivos actuales.' -ForegroundColor Green
}
$target = Join-Path $game 'desierto-blitz'
if (-not (Test-Path $target)) {New-Item -Path $target -ItemType Directory | Out-Null}
Copy-Item -LiteralPath (Join-Path $pack 'desierto-blitz\dev-travel.js') -Destination $target -Force
Copy-Item -LiteralPath (Join-Path $pack 'desierto-blitz\dev-travel.css') -Destination $target -Force
if (-not $html.Contains('desierto-blitz/dev-travel.js')) {
    $backupF1 = Join-Path $game 'index.antes-de-F1.html'
    if (-not (Test-Path $backupF1)) { Copy-Item -LiteralPath $index -Destination $backupF1 }
    $html = $html.Replace('</head>','<link rel="stylesheet" href="desierto-blitz/dev-travel.css">' + "`n" + '</head>')
    $html = $html.Replace('</body>', "`n" + '<script src="desierto-blitz/dev-travel.js"></script>' + "`n" + '</body>')
    [IO.File]::WriteAllText($index,$html,$utf8)
}
Write-Host 'V46 INSTALADA: F1 salta zonas, F9 sigue sumando puntos.' -ForegroundColor Green
Start-Process $index
