using System.Drawing.Imaging;
using System.Globalization;
using System.Text;
using System.Text.Json;

namespace ArtTool;

/// <summary>
/// Cuts Wilson into puppet parts (head, torso, legs, upper arm, forearm) from Marco's character sheet,
/// so the engine can animate the drawn character on its skeleton, cut-out animation style.
/// </summary>
internal static class Character
{
    public static string Cut(string artDir, JsonElement ch, string? previewDir)
    {
        var sheet = Img.Load(Path.Combine(artDir, ch.GetProperty("source").GetString()!));
        var scale = ch.GetProperty("scale").GetDouble();
        float[] alpha;
        if (ch.TryGetProperty("sandY", out var sy))
        {
            // A drawing on paper: find the figure by removing the paper and sand around it.
            var keep = ch.TryGetProperty("keepWhite", out var kw) ? kw.EnumerateArray().Select(b => b.EnumerateArray().Select(v => v.GetInt32()).ToArray()).ToArray() : [];
            alpha = FigureAlpha(sheet, sy.GetInt32(), keep);
        }
        else
        {
            // A transparent PNG: its own alpha is the figure.
            alpha = new float[sheet.W * sheet.H];
            for (var k = 0; k < alpha.Length; k++) alpha[k] = sheet.Px[k * 4 + 3] / 255f;
        }

        var inv = CultureInfo.InvariantCulture;
        var js = new StringBuilder("castawayCharacter({\n");
        js.Append(string.Create(inv, $"  \"scale\": {scale},\n"));
        var all = new List<Img>();
        var first = true;
        foreach (var part in ch.GetProperty("parts").EnumerateObject())
        {
            var poly = part.Value.GetProperty("poly").EnumerateArray().Select(p => p.EnumerateArray().Select(v => v.GetDouble()).ToArray()).ToArray();
            double? mirrorX = part.Value.TryGetProperty("mirrorX", out var mx) ? mx.GetDouble() : null;
            var (img, x0, y0) = CutPart(sheet, alpha, poly, mirrorX);
            if (part.Value.TryGetProperty("tint", out var tints))
                foreach (var t in tints.EnumerateArray())
                    Tint(img, x0, y0, t.EnumerateArray().Select(v => v.GetDouble()).ToArray());
            var small = Downscale(img, scale);
            all.Add(small);
            previewDir?.Let(d => small.Save(Path.Combine(d, $"wilson-{part.Name}.png"), ImageFormat.Png));

            var anchors = string.Join(", ", part.Value.GetProperty("anchors").EnumerateObject().Select(a =>
            {
                var v = a.Value.EnumerateArray().Select(e => e.GetDouble()).ToArray();
                return string.Create(inv, $"\"{a.Name}\": [{(v[0] - x0) * scale:0.#}, {(v[1] - y0) * scale:0.#}]");
            }));
            if (!first) js.Append(",\n");
            first = false;
            js.Append($"  \"{part.Name}\": {{ \"w\": {small.W}, \"h\": {small.H}, {anchors}, \"src\": \"{small.DataUri(ImageFormat.Png)}\" }}");
            Console.WriteLine($"wilson {part.Name}: {small.W}x{small.H}");
        }
        var palette = Palette(all, ch.GetProperty("paletteSize").GetInt32());
        js.Append($",\n  \"palette\": [{string.Join(", ", palette.Select(h => $"\"{h}\""))}]");
        js.Append("\n});\n");
        return js.ToString();
    }

    private static void Let<T>(this T v, Action<T> a) => a(v);

    /// <summary>
    /// Recolours near-white cloth inside a box (source pixels): t = [x0, y0, x1, y1, r, g, b].
    /// Shading and dirt keep their light and dark; outlines and skin are left alone.
    /// </summary>
    private static void Tint(Img img, int ox, int oy, double[] t)
    {
        for (var y = 0; y < img.H; y++)
            for (var x = 0; x < img.W; x++)
            {
                int sx = ox + x, sy = oy + y;
                if (sx < t[0] || sx > t[2] || sy < t[1] || sy > t[3]) continue;
                var i = img.I(x, y);
                if (img.Px[i + 3] <= 0) continue;
                float r = img.Px[i], g = img.Px[i + 1], b = img.Px[i + 2];
                float mn = Math.Min(r, Math.Min(g, b)), mx = Math.Max(r, Math.Max(g, b));
                var lum = r * 0.3f + g * 0.59f + b * 0.11f;
                // How much of this pixel is cloth: grey-ish and not an ink line.
                var k = Math.Clamp((lum - 60) / 50f, 0, 1) * Math.Clamp((70 - (mx - mn)) / 30f, 0, 1);
                if (k <= 0) continue;
                img.Px[i] = r * (float)(1 - k + k * t[4]);
                img.Px[i + 1] = g * (float)(1 - k + k * t[5]);
                img.Px[i + 2] = b * (float)(1 - k + k * t[6]);
            }
    }

    private static bool IsBackground(Img img, int x, int y, int sandY)
    {
        var i = img.I(x, y);
        float r = img.Px[i], g = img.Px[i + 1], b = img.Px[i + 2];
        float mn = Math.Min(r, Math.Min(g, b)), mx = Math.Max(r, Math.Max(g, b));
        if (mn > 200 && mx - mn < 45) return true;                       // paper
        if (y < sandY) return false;
        var lum = r * 0.3f + g * 0.59f + b * 0.11f;
        if (mx - mn < 32 && lum > 95) return true;                       // pebbles
        return r > 165 && g > 135 && b > 85 && g >= 0.74f * r && r - b < 135 && lum > 130; // sand and its shadow
    }

    /// <summary>Everything not reachable from the sheet's border through paper or sand is the figure.</summary>
    private static float[] FigureAlpha(Img img, int sandY, int[][] keepWhite)
    {
        int w = img.W, h = img.H;
        var bg = new bool[w * h];
        var q = new Queue<int>();
        void Try(int x, int y) { var k = y * w + x; if (!bg[k] && IsBackground(img, x, y, sandY)) { bg[k] = true; q.Enqueue(k); } }
        for (var x = 0; x < w; x++) { Try(x, 0); Try(x, h - 1); }
        for (var y = 0; y < h; y++) { Try(0, y); Try(w - 1, y); }
        while (q.Count > 0)
        {
            var k = q.Dequeue(); int x = k % w, y = k / w;
            if (x > 0) Try(x - 1, y);
            if (x < w - 1) Try(x + 1, y);
            if (y > 0) Try(x, y - 1);
            if (y < h - 1) Try(x, y + 1);
        }
        // Paper enclosed by the figure (between hair strands, between the legs) is background too,
        // except in the boxes that hold eye whites and teeth.
        for (var y = 0; y < h; y++)
            for (var x = 0; x < w; x++)
            {
                var i = img.I(x, y);
                float mn = Math.Min(img.Px[i], Math.Min(img.Px[i + 1], img.Px[i + 2])), mx = Math.Max(img.Px[i], Math.Max(img.Px[i + 1], img.Px[i + 2]));
                var sandLike = y >= sandY && img.Px[i + 1] >= 0.74f * img.Px[i] && img.Px[i] - img.Px[i + 2] < 110 && mn > 120;
                if (!sandLike && (mn < 222 || mx - mn > 30)) continue;
                if (keepWhite.Any(b => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3])) continue;
                bg[y * w + x] = true;
            }
        var a = new float[w * h];
        for (var y = 0; y < h; y++)
            for (var x = 0; x < w; x++)
            {
                var k = y * w + x;
                if (bg[k]) continue;
                var nearBg = false;
                for (var oy = -1; oy <= 1 && !nearBg; oy++)
                    for (var ox = -1; ox <= 1; ox++)
                    {
                        int nx = x + ox, ny = y + oy;
                        if (nx >= 0 && ny >= 0 && nx < w && ny < h && bg[ny * w + nx]) { nearBg = true; break; }
                    }
                a[k] = 1;
                if (!nearBg || y >= sandY) continue;
                // Anti-aliased edge against white paper: take the paper out of the colour.
                var i = img.I(x, y);
                var mn = Math.Min(img.Px[i], Math.Min(img.Px[i + 1], img.Px[i + 2]));
                var white = Math.Clamp((mn - 140) / 115f, 0, 1);
                var al = 1 - white;
                if (al <= 0.02f) { a[k] = 0; continue; }
                a[k] = al;
                for (var ch = 0; ch < 3; ch++) img.Px[i + ch] = Math.Clamp((img.Px[i + ch] - 255 * (1 - al)) / al, 0, 255);
            }
        return a;
    }

    private static bool Inside(double[][] poly, double x, double y)
    {
        var inside = false;
        for (int i = 0, j = poly.Length - 1; i < poly.Length; j = i++)
        {
            double xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
            if ((yi > y) != (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
    }

    /// <summary>
    /// Pixels of the figure inside the polygon. With mirrorX, the polygon describes the right half and
    /// the left half is its mirror image (used for the torso, whose left side is covered by an arm).
    /// Only the biggest connected piece is kept, which drops pebbles and grass.
    /// </summary>
    private static (Img img, int x0, int y0) CutPart(Img sheet, float[] alpha, double[][] poly, double? mirrorX)
    {
        double minX = poly.Min(p => p[0]), maxX = poly.Max(p => p[0]), minY = poly.Min(p => p[1]), maxY = poly.Max(p => p[1]);
        if (mirrorX is double m) minX = Math.Min(minX, 2 * m - maxX);
        int x0 = (int)Math.Floor(minX), y0 = (int)Math.Floor(minY), w = (int)Math.Ceiling(maxX) - x0 + 1, h = (int)Math.Ceiling(maxY) - y0 + 1;
        var img = new Img(w, h);
        for (var y = 0; y < h; y++)
            for (var x = 0; x < w; x++)
            {
                double sx = x0 + x, sy = y0 + y;
                if (mirrorX is double mm && sx < mm) sx = 2 * mm - sx;
                int ix = (int)Math.Round(sx), iy = (int)sy;
                if (!sheet.In(ix, iy) || !Inside(poly, sx + 0.5, sy + 0.5)) continue;
                var a = alpha[iy * sheet.W + ix];
                if (a <= 0) continue;
                var i = sheet.I(ix, iy); var o = img.I(x, y);
                for (var ch = 0; ch < 3; ch++) img.Px[o + ch] = sheet.Px[i + ch];
                img.Px[o + 3] = a * 255;
            }
        KeepLargest(img);
        return (img, x0, y0);
    }

    private static void KeepLargest(Img img)
    {
        int w = img.W, h = img.H;
        var label = new int[w * h];
        var sizes = new List<int> { 0 };
        for (var s = 0; s < w * h; s++)
        {
            if (label[s] != 0 || img.Px[s * 4 + 3] < 128) continue;
            var id = sizes.Count; var n = 0;
            var q = new Queue<int>(); q.Enqueue(s); label[s] = id;
            while (q.Count > 0)
            {
                var k = q.Dequeue(); n++;
                int x = k % w, y = k / w;
                foreach (var (nx, ny) in new[] { (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1) })
                {
                    if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
                    var nk = ny * w + nx;
                    if (label[nk] != 0 || img.Px[nk * 4 + 3] < 128) continue;
                    label[nk] = id; q.Enqueue(nk);
                }
            }
            sizes.Add(n);
        }
        var best = sizes.IndexOf(sizes.Max());
        for (var y = 0; y < h; y++)
            for (var x = 0; x < w; x++)
            {
                var k = y * w + x;
                if (label[k] == best || img.Px[k * 4 + 3] <= 0) continue;
                // Keep soft edge pixels that touch the main piece.
                var touches = false;
                for (var oy = -2; oy <= 2 && !touches; oy++)
                    for (var ox = -2; ox <= 2; ox++)
                    {
                        int nx = x + ox, ny = y + oy;
                        if (nx >= 0 && ny >= 0 && nx < w && ny < h && label[ny * w + nx] == best) { touches = true; break; }
                    }
                if (label[k] != 0 || !touches) img.Px[k * 4 + 3] = 0;
            }
    }

    /// <summary>Area-average downscale with premultiplied alpha.</summary>
    private static Img Downscale(Img src, double scale)
    {
        int w = Math.Max(1, (int)Math.Round(src.W * scale)), h = Math.Max(1, (int)Math.Round(src.H * scale));
        var o = new Img(w, h);
        for (var y = 0; y < h; y++)
            for (var x = 0; x < w; x++)
            {
                int sx0 = (int)(x / scale), sx1 = Math.Min(src.W, (int)Math.Ceiling((x + 1) / scale));
                int sy0 = (int)(y / scale), sy1 = Math.Min(src.H, (int)Math.Ceiling((y + 1) / scale));
                double r = 0, g = 0, b = 0, a = 0; var n = 0;
                for (var yy = sy0; yy < sy1; yy++)
                    for (var xx = sx0; xx < sx1; xx++)
                    {
                        var i = src.I(xx, yy); var al = src.Px[i + 3] / 255.0;
                        r += src.Px[i] * al; g += src.Px[i + 1] * al; b += src.Px[i + 2] * al; a += al; n++;
                    }
                var k = o.I(x, y);
                if (a > 0) { o.Px[k] = (float)(r / a); o.Px[k + 1] = (float)(g / a); o.Px[k + 2] = (float)(b / a); }
                o.Px[k + 3] = n > 0 ? (float)(a / n * 255) : 0;
            }
        return o;
    }

    private static List<string> Palette(List<Img> parts, int count)
    {
        // Reuse the scene median cut on a strip made of the opaque pixels of all parts.
        var px = new List<float>();
        foreach (var p in parts)
            for (var i = 0; i < p.Px.Length; i += 4)
                if (p.Px[i + 3] > 200) { px.Add(p.Px[i]); px.Add(p.Px[i + 1]); px.Add(p.Px[i + 2]); px.Add(255); }
        var n = px.Count / 4;
        var strip = new Img(n, 1);
        px.CopyTo(strip.Px);
        return Program.MedianCutPublic(strip, count);
    }
}
