Add-Type -AssemblyName System.Drawing

function CreateIcon($size, $path) {
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::Transparent)

    # Draw rounded background
    $rect = New-Object System.Drawing.RectangleF 0, 0, $size, $size
    # Shrink a bit for padding
    $pad = $size * 0.05
    $rect = New-Object System.Drawing.RectangleF $pad, $pad, ($size - 2*$pad), ($size - 2*$pad)
    
    # Path for rounded rect
    $radius = $size * 0.2
    $gp = New-Object System.Drawing.Drawing2D.GraphicsPath
    $gp.AddArc($rect.X, $rect.Y, $radius*2, $radius*2, 180, 90)
    $gp.AddArc(($rect.Right - $radius*2), $rect.Y, $radius*2, $radius*2, 270, 90)
    $gp.AddArc(($rect.Right - $radius*2), ($rect.Bottom - $radius*2), $radius*2, $radius*2, 0, 90)
    $gp.AddArc($rect.X, ($rect.Bottom - $radius*2), $radius*2, $radius*2, 90, 90)
    $gp.CloseAllFigures()

    # Fill background with gradient
    $c1 = [System.Drawing.Color]::FromArgb(255, 30, 30, 45) # dark slate
    $c2 = [System.Drawing.Color]::FromArgb(255, 75, 50, 120) # deep purple
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, $c1, $c2, 45.0
    $g.FillPath($brush, $gp)
    
    # Draw a thin glowing border
    $borderPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(150, 0, 255, 128)), ($size * 0.03) # green neon
    $g.DrawPath($borderPen, $gp)

    # Draw Play/Fast-Forward symbol in the center (double triangle)
    $w = $size * 0.35
    $h = $size * 0.3
    $x = ($size - $w) / 2
    $y = ($size - $h) / 2
    
    # We will draw a double-arrow (fast forward)
    $w_half = $w / 2
    # Triangle 1
    $p1_1 = New-Object System.Drawing.PointF ($x + 0.1*$w), $y
    $p1_2 = New-Object System.Drawing.PointF ($x + $w_half + 0.05*$w), ($y + $h/2)
    $p1_3 = New-Object System.Drawing.PointF ($x + 0.1*$w), ($y + $h)
    # Triangle 2
    $p2_1 = New-Object System.Drawing.PointF ($x + $w_half), $y
    $p2_2 = New-Object System.Drawing.PointF ($x + $w), ($y + $h/2)
    $p2_3 = New-Object System.Drawing.PointF ($x + $w_half), ($y + $h)
    
    $playBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
    
    $g.FillPolygon($playBrush, @($p1_1, $p1_2, $p1_3))
    $g.FillPolygon($playBrush, @($p2_1, $p2_2, $p2_3))

    $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $bmp.Dispose()
    $gp.Dispose()
    $brush.Dispose()
    $borderPen.Dispose()
    $playBrush.Dispose()
}

CreateIcon 16 "d:\websites\customVideoPlayer\icon16.png"
CreateIcon 48 "d:\websites\customVideoPlayer\icon48.png"
CreateIcon 128 "d:\websites\customVideoPlayer\icon128.png"

Write-Output "Icons generated successfully!"
