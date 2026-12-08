<#
.SYNOPSIS
    Cuts Marco's painted mermaid (art/source/mermaid.png) into the three mermaids the screensaver
    uses and writes them to web/art/mermaids.js as data URLs.

.DESCRIPTION
    - Keys out the checkerboard the source was saved with (flood fill from the border over light grey).
    - Splits the waving forearm off as its own layer, so she can wave around her elbow.
    - Makes three of her: copper hair with a violet tail, blonde with a sea-teal tail, and dark hair
      with a gold tail.
    - Scales each down to $Height pixels tall.

.EXAMPLE
    ./tools/make-mermaids.ps1
    ./tools/make-mermaids.ps1 -PreviewPath "$env:TEMP\mermaids"   # also writes the PNGs to look at
#>
[CmdletBinding()]
param(
    [int]$Height = 420,
    [string]$PreviewPath
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Add-Type -AssemblyName System.Drawing

Add-Type -ReferencedAssemblies System.Drawing, System.Drawing.Common, System.Drawing.Primitives, System.Collections, System.Runtime.InteropServices, System.Linq -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class MermaidCut {
    static int[] Read(Bitmap b) {
        var r = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        var a = new int[b.Width * b.Height]; Marshal.Copy(r.Scan0, a, 0, a.Length); b.UnlockBits(r); return a;
    }
    public static Bitmap Write(int[] a, int w, int h) {
        var b = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        var r = b.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        Marshal.Copy(a, 0, r.Scan0, a.Length); b.UnlockBits(r); return b;
    }
    static void Hsv(int c, out double hh, out double s, out double v) {
        double r = ((c >> 16) & 255) / 255.0, g = ((c >> 8) & 255) / 255.0, bl = (c & 255) / 255.0;
        double mx = Math.Max(r, Math.Max(g, bl)), mn = Math.Min(r, Math.Min(g, bl)), d = mx - mn;
        v = mx; s = mx > 0 ? d / mx : 0; hh = 0;
        if (d > 0) { if (mx == r) hh = 60 * (((g - bl) / d) % 6); else if (mx == g) hh = 60 * ((bl - r) / d + 2); else hh = 60 * ((r - g) / d + 4); }
        if (hh < 0) hh += 360;
    }
    static int FromHsv(int a, double hh, double s, double v) {
        hh = ((hh % 360) + 360) % 360; s = Math.Max(0, Math.Min(1, s)); v = Math.Max(0, Math.Min(1, v));
        double c = v * s, x = c * (1 - Math.Abs((hh / 60) % 2 - 1)), m = v - c, r = 0, g = 0, b = 0;
        if (hh < 60) { r = c; g = x; } else if (hh < 120) { r = x; g = c; } else if (hh < 180) { g = c; b = x; }
        else if (hh < 240) { g = x; b = c; } else if (hh < 300) { r = x; b = c; } else { r = c; b = x; }
        return (a << 24) | ((int)Math.Round((r + m) * 255) << 16) | ((int)Math.Round((g + m) * 255) << 8) | (int)Math.Round((b + m) * 255);
    }
    static bool Grey(int c, int minV, int maxSpread) {
        int r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
        return Math.Min(r, Math.Min(g, b)) >= minV && Math.Max(r, Math.Max(g, b)) - Math.Min(r, Math.Min(g, b)) <= maxSpread;
    }

    // The two greys of the checkerboard the picture was saved with (and the soft steps between them).
    static bool Checker(int c) { return Grey(c, 196, 10); }
    static bool CheckerStrict(int c) { return Grey(c, 205, 3); }

    // Takes the checkerboard out: returns the picture with real transparency.
    public static int[] Key(Bitmap src) {
        int w = src.Width, h = src.Height; var a = Read(src); var bg = new bool[w * h];
        var q = new Queue<int>();
        for (int x = 0; x < w; x++) { q.Enqueue(x); q.Enqueue((h - 1) * w + x); }
        for (int y = 0; y < h; y++) { q.Enqueue(y * w); q.Enqueue(y * w + w - 1); }
        while (q.Count > 0) {
            int i = q.Dequeue(); if (bg[i] || !(i / w > 950 ? CheckerStrict(a[i]) : Checker(a[i]))) continue; bg[i] = true;
            int x = i % w, y = i / w;
            if (x > 0) q.Enqueue(i - 1); if (x < w - 1) q.Enqueue(i + 1); if (y > 0) q.Enqueue(i - w); if (y < h - 1) q.Enqueue(i + w);
        }
        // pockets of checkerboard that the fill could not reach (between hair curls): big grey islands
        var seen = new bool[w * h];
        for (int s = 0; s < w * h; s++) {
            if (bg[s] || seen[s] || !Checker(a[s])) continue;
            var comp = new List<int>(); q.Enqueue(s); seen[s] = true;
            while (q.Count > 0) { int i = q.Dequeue(); comp.Add(i); int x = i % w, y = i / w;
                foreach (int j in new[] { x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1 })
                    if (j >= 0 && !seen[j] && !bg[j] && Checker(a[j])) { seen[j] = true; q.Enqueue(j); } }
            if (comp.Count > 400 && s / w < 700) foreach (int i in comp) bg[i] = true;
        }
        // The painting was blended onto white along its outline: drop the outermost pixel and un-mix the
        // white from the next two rings, so no pale halo shows against the sea or the night sky.
        var dist = new int[w * h];
        for (int i = 0; i < w * h; i++) dist[i] = bg[i] ? 0 : 99;
        for (int ring = 1; ring <= 3; ring++)
            for (int i = 0; i < w * h; i++) {
                if (dist[i] != 99) continue;
                int x = i % w, y = i / w; bool touch = false;
                for (int dy = -1; dy <= 1 && !touch; dy++) for (int dx = -1; dx <= 1; dx++) { int xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && dist[yy * w + xx] == ring - 1) { touch = true; break; } }
                if (touch) dist[i] = ring;
            }
        var o = new int[w * h];
        for (int i = 0; i < w * h; i++) {
            int d = dist[i];
            if (d <= 1) { o[i] = 0; continue; }
            if (d > 3) { o[i] = (255 << 24) | (a[i] & 0xFFFFFF); continue; }
            double al = d == 2 ? 0.55 : 0.85;
            int r = (a[i] >> 16) & 255, g = (a[i] >> 8) & 255, b = a[i] & 255;
            Func<int, int> un = c => (int)Math.Max(0, Math.Min(255, (c - 240 * (1 - al)) / al));
            o[i] = ((int)(al * 255) << 24) | (un(r) << 16) | (un(g) << 8) | un(b);
        }
        return o;
    }
    static bool InFace(int x, int y, double sx, double sy) {
        double fx = (x / sx - 292) / 64.0, fy = (y / sy - 212) / 66.0; return fx * fx + fy * fy < 1;
    }
    // Recolours her: hair (0 keep, 1 blonde, 2 dark) and tail (a hue shift in degrees, and saturation).
    public static int[] Recolour(int[] a, int w, int h, int hair, double tailShift, double tailSat, double tailVal) {
        var o = (int[])a.Clone(); double sx = w / 832.0, sy = h / 1248.0;
        for (int i = 0; i < a.Length; i++) {
            int c = a[i], al = (c >> 24) & 255; if (al == 0) continue;
            int x = i % w, y = i / w; double hh, s, v; Hsv(c, out hh, out s, out v);
            bool face = InFace(x, y, sx, sy);
            // the tail and fin: sea-green to aqua, below her waist
            if (hh > 140 && hh < 205 && s > 0.12 && y / sy > 480 && !face) {
                o[i] = FromHsv(al, hh + tailShift, s * tailSat, v * tailVal); continue;
            }
            if (hair == 0 || face) continue;
            // the hair: strong copper reds
            bool red = (hh < 21 || hh > 345) && s > 0.52 && v < 0.97;
            if (!red) continue;
            double L = Math.Min(1, v / 0.85), wgt = Math.Min(1, (s - 0.5) / 0.15);
            int r0 = (c >> 16) & 255, g0 = (c >> 8) & 255, b0 = c & 255;
            double r, g, b;
            if (hair == 1) { r = 92 + L * 163; g = 56 + L * 150; b = 18 + L * 78; }
            else { r = 14 + L * 92; g = 9 + L * 62; b = 7 + L * 44; }
            r = r0 + (r - r0) * wgt; g = g0 + (g - g0) * wgt; b = b0 + (b - b0) * wgt;
            o[i] = (al << 24) | ((int)Math.Min(255, r) << 16) | ((int)Math.Min(255, g) << 8) | (int)Math.Min(255, b);
        }
        return o;
    }

    // Splits off the raised forearm (a polygon in source pixels, x0,y0,x1,y1,...) into its own layer.
    static bool Inside(double[] p, double x, double y) {
        bool c = false; int n = p.Length / 2;
        for (int i = 0, j = n - 1; i < n; j = i++) {
            double xi = p[2 * i], yi = p[2 * i + 1], xj = p[2 * j], yj = p[2 * j + 1];
            if ((yi > y) != (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
    }
    public static int[][] Split(int[] a, int w, int h, double[] poly) {
        var body = new int[a.Length]; var arm = new int[a.Length];
        for (int i = 0; i < a.Length; i++) {
            int x = i % w, y = i / w, hits = 0;
            for (int s = 0; s < 4; s++) if (Inside(poly, x + 0.25 + 0.5 * (s & 1), y + 0.25 + 0.5 * (s >> 1))) hits++;
            int al = (a[i] >> 24) & 255, aa = al * hits / 4, ab = al - aa;
            arm[i] = (aa << 24) | (a[i] & 0xFFFFFF); body[i] = (ab << 24) | (a[i] & 0xFFFFFF);
        }
        return new[] { body, arm };
    }
    public static Rectangle Bounds(int[] a, int w, int h) {
        int x0 = w, y0 = h, x1 = 0, y1 = 0;
        for (int i = 0; i < a.Length; i++) if (((a[i] >> 24) & 255) > 20) { int x = i % w, y = i / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        return Rectangle.FromLTRB(x0, y0, x1 + 1, y1 + 1);
    }
}
'@

function Get-Scaled([System.Drawing.Bitmap]$src, [System.Drawing.Rectangle]$crop, [int]$outH) {
    $outW = [int][math]::Round($crop.Width * $outH / $crop.Height)
    $b = [System.Drawing.Bitmap]::new($outW, $outH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($b)
    $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingMode = 'SourceCopy'
    $g.DrawImage($src, [System.Drawing.Rectangle]::new(0, 0, $outW, $outH), $crop, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose(); $src.Dispose(); $b
}

function Get-DataUrl([System.Drawing.Bitmap]$bmp) {
    $ms = [System.IO.MemoryStream]::new(); $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    'data:image/png;base64,' + [Convert]::ToBase64String($ms.ToArray())
}

$src = [System.Drawing.Bitmap]::new((Join-Path $root 'art\source\mermaid.png'))
$w = $src.Width; $h = $src.Height
$keyed = [MermaidCut]::Key($src); $src.Dispose()
$crop = [MermaidCut]::Bounds($keyed, $w, $h)
$k = $Height / $crop.Height

# The raised forearm, from just below the elbow to the fingertips, and the pivot it waves around.
$arm = [double[]]@(30,120, 175,120, 160,215, 132,290, 128,372, 70,372, 64,290)

$elbow = @(98, 385); $waist = @(330, 560)

$variants = [ordered]@{
    copper = @{ hair = 0; shift = 110; sat = 0.95; val = 0.92 }   # copper hair, violet tail
    blonde = @{ hair = 1; shift = 0; sat = 1.0; val = 1.0 }       # blonde, sea-teal tail
    dark   = @{ hair = 2; shift = -135; sat = 0.9; val = 1.0 }    # dark hair, gold tail
}
$out = [ordered]@{
    size = @([int][math]::Round($crop.Width * $k), $Height)
    elbow = @([math]::Round(($elbow[0] - $crop.X) * $k, 1), [math]::Round(($elbow[1] - $crop.Y) * $k, 1))
    waist = @([math]::Round(($waist[0] - $crop.X) * $k, 1), [math]::Round(($waist[1] - $crop.Y) * $k, 1))
}
if ($PreviewPath) { New-Item -ItemType Directory -Force $PreviewPath | Out-Null }
foreach ($name in $variants.Keys) {
    $v = $variants[$name]
    $px = [MermaidCut]::Recolour($keyed, $w, $h, $v.hair, $v.shift, $v.sat, $v.val)
    $parts = [MermaidCut]::Split($px, $w, $h, $arm)
    $entry = [ordered]@{}
    foreach ($i in 0, 1) {
        $bmp = Get-Scaled ([MermaidCut]::Write($parts[$i], $w, $h)) $crop $Height
        $part = @('body', 'arm')[$i]
        $entry[$part] = Get-DataUrl $bmp
        if ($PreviewPath) { $bmp.Save((Join-Path $PreviewPath "$name-$part.png")) }
        $bmp.Dispose()
    }
    $out[$name] = $entry
}
$json = $out | ConvertTo-Json -Depth 4
$js = "'use strict';`n/* Generated by tools/make-mermaids.ps1 from art/source/mermaid.png. Do not edit: run the script instead. */`nconst MERMAID_ART = $json;`n"
$target = Join-Path $root 'web\art\mermaids.js'
[System.IO.File]::WriteAllText($target, $js, [System.Text.UTF8Encoding]::new($false))
"Wrote $target ($([math]::Round($js.Length / 1KB)) KB), size $($out.size -join 'x'), elbow $($out.elbow -join ','), waist $($out.waist -join ',')"
