Add-Type -AssemblyName System.Drawing

$brandDir = Join-Path $PSScriptRoot "..\public\brand"
New-Item -ItemType Directory -Force -Path $brandDir | Out-Null

function Fill-RoundRect($g, $brush, $x, $y, $w, $h, $r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $path.AddArc($x, $y, $r, $r, 180, 90)
  $path.AddArc($x + $w - $r, $y, $r, $r, 270, 90)
  $path.AddArc($x + $w - $r, $y + $h - $r, $r, $r, 0, 90)
  $path.AddArc($x, $y + $h - $r, $r, $r, 90, 90)
  $path.CloseFigure()
  $g.FillPath($brush, $path)
  $path.Dispose()
}

$width = 1920
$height = 1080
$bmp = New-Object System.Drawing.Bitmap $width, $height
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.Clear([System.Drawing.Color]::FromArgb(255, 16, 24, 38))

$wall = New-Object System.Drawing.Drawing2D.LinearGradientBrush (
  (New-Object System.Drawing.Point 0, 0),
  (New-Object System.Drawing.Point 0, $height),
  [System.Drawing.Color]::FromArgb(255, 16, 24, 38),
  [System.Drawing.Color]::FromArgb(255, 26, 20, 15)
)
$g.FillRectangle($wall, 0, 0, $width, $height)

$blueGlow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(70, 33, 85, 196))
$orangeGlow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(64, 244, 123, 32))
$g.FillEllipse($blueGlow, -80, -40, 720, 440)
$g.FillEllipse($orangeGlow, 1280, -20, 760, 480)

$floor = New-Object System.Drawing.Drawing2D.LinearGradientBrush (
  (New-Object System.Drawing.Point 0, 760),
  (New-Object System.Drawing.Point 0, 1080),
  [System.Drawing.Color]::FromArgb(255, 42, 45, 49),
  [System.Drawing.Color]::FromArgb(255, 20, 22, 24)
)
$g.FillRectangle($floor, 0, 760, $width, 320)

$shelf = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 44, 49, 56))
$blue = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 31, 79, 168))
$bright = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 33, 85, 196))
$orange = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 244, 123, 32))
$steel = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 181, 184, 188))
$dark = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 60, 63, 65))
$panel = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 23, 28, 36))
$sign = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 14, 19, 26))
$white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)

foreach ($y in 150, 310, 470, 630) {
  $g.FillRectangle($shelf, 80, $y, 520, 18)
  $g.FillRectangle($shelf, 1320, $y, 520, 18)
}

Fill-RoundRect $g $blue 110 188 70 110 12
Fill-RoundRect $g $steel 200 208 54 90 10
Fill-RoundRect $g $bright 274 176 86 122 12
Fill-RoundRect $g $orange 380 214 48 84 10
Fill-RoundRect $g $dark 448 196 110 102 12
Fill-RoundRect $g $orange 110 348 96 110 12
Fill-RoundRect $g $blue 226 368 60 90 10
Fill-RoundRect $g $dark 306 338 120 120 14
Fill-RoundRect $g $bright 446 360 112 98 12
Fill-RoundRect $g $steel 118 508 80 110 36
Fill-RoundRect $g $blue 220 528 140 90 12
Fill-RoundRect $g $orange 382 500 70 118 12
Fill-RoundRect $g $dark 470 520 90 98 12

Fill-RoundRect $g $orange 1360 186 120 112 14
Fill-RoundRect $g $steel 1500 206 70 92 10
Fill-RoundRect $g $dark 1590 176 90 122 12
Fill-RoundRect $g $orange 1700 198 100 100 12
Fill-RoundRect $g $dark 1368 348 86 110 12
Fill-RoundRect $g $orange 1474 338 130 120 16
Fill-RoundRect $g $steel 1624 360 64 98 10
Fill-RoundRect $g $dark 1708 346 96 112 12
Fill-RoundRect $g $orange 1370 510 150 108 14
Fill-RoundRect $g $dark 1540 528 80 90 10
Fill-RoundRect $g $dark 1640 500 160 118 14

Fill-RoundRect $g $panel 760 290 400 470 18
foreach ($y in 328, 438, 548, 658) { $g.FillRectangle($shelf, 788, $y, 344, 18) }
Fill-RoundRect $g $blue 808 362 70 66 10
Fill-RoundRect $g $orange 896 372 54 56 10
Fill-RoundRect $g $steel 968 358 90 70 10
Fill-RoundRect $g $bright 808 472 100 66 10
Fill-RoundRect $g $orange 926 480 60 58 10
Fill-RoundRect $g $dark 1004 468 96 70 10
Fill-RoundRect $g $steel 816 582 80 66 28
Fill-RoundRect $g $blue 916 590 110 58 10
Fill-RoundRect $g $orange 1044 578 70 70 10

Fill-RoundRect $g $sign 700 78 520 86 12
$font = New-Object System.Drawing.Font "Arial", 32, ([System.Drawing.FontStyle]::Bold)
$format = New-Object System.Drawing.StringFormat
$format.Alignment = [System.Drawing.StringAlignment]::Center
$g.DrawString("ADEGSO ORIENTAL", $font, $white, (New-Object System.Drawing.RectangleF 700, 96, 520, 50), $format)
$g.FillRectangle($orange, 860, 148, 200, 6)

$bmp.Save((Join-Path $brandDir "store-bg.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose()
$bmp.Dispose()
Write-Output "STORE_BG_READY"
