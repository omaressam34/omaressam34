param(
    [string]$InputImage = (Join-Path $PSScriptRoot 'avatar.jpg'),
    [string]$OutputJson = (Join-Path $PSScriptRoot 'avatar-grid.json')
)

Add-Type -AssemblyName System.Drawing
$source = [System.Drawing.Bitmap]::new($InputImage)
$sample = [System.Drawing.Bitmap]::new(40, 40)
$graphics = [System.Drawing.Graphics]::FromImage($sample)
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

# Tight square crop from the public GitHub avatar: hair, face, shoulders, and upper torso.
$crop = [System.Drawing.Rectangle]::new(125, 90, 220, 220)
$target = [System.Drawing.Rectangle]::new(0, 0, 40, 40)
$graphics.DrawImage($source, $target, $crop, [System.Drawing.GraphicsUnit]::Pixel)

$pixels = [System.Collections.Generic.List[string]]::new()
for ($y = 0; $y -lt 40; $y++) {
    for ($x = 0; $x -lt 40; $x++) {
        $pixel = $sample.GetPixel($x, $y)
        $pixels.Add(('#{0:X2}{1:X2}{2:X2}' -f $pixel.R, $pixel.G, $pixel.B))
    }
}

ConvertTo-Json -InputObject @($pixels.ToArray()) -Depth 3 | Set-Content -LiteralPath $OutputJson -Encoding utf8
$graphics.Dispose()
$sample.Dispose()
$source.Dispose()
Write-Output "Wrote a 40x40 avatar square grid to $OutputJson"
