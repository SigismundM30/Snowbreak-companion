using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using Windows.Globalization;
using Windows.Graphics.Imaging;
using Windows.Media.Ocr;

namespace Snowbreak.Live
{
    internal sealed class Observation
    {
        public string[] Lines = new string[0];
        // Geometry-filtered candidates for exact local event matching only.
        // Privacy checks see both passes, including words hidden by the merge.
        public string[] Notices = new string[0], Hud = new string[0], Gear = new string[0];
        public string[] PrivacyLines = new string[0];
        public bool Dark, TextAvailable, UidMasked, UncertainId;
    }

    // The caller owns the in-memory capture. In game mode only, a confirmed
    // corner UID is painted out before the caller creates any model frame.
    // No window handle, desktop access or image files are needed here.
    internal sealed class Sight : IDisposable
    {
        private readonly OcrEngine chinese;
        private readonly OcrEngine english;
        private readonly SemaphoreSlim gate = new SemaphoreSlim(1, 1);
        private readonly CancellationTokenSource lifetime = new CancellationTokenSource();
        private readonly object sync = new object();
        private bool closed;
        private int users;

        // Accessed only while the gate is held. Reuse the large arrays on the
        // next observation, but never retain pixels or recognized text in them.
        private byte[] grayBuffer, expandedBuffer;
        private static byte[] BufferFor(ref byte[] buffer, int size)
        {
            if (buffer == null || buffer.Length < size) buffer = new byte[size];
            return buffer;
        }

        public string Languages { get; private set; }

        public Sight()
        {
            chinese = Engine("zh-Hans-CN") ?? Engine("zh-CN");
            english = Engine("en-US");
            var found = new List<string>();
            if (chinese != null) found.Add(chinese.RecognizerLanguage.LanguageTag);
            if (english != null) found.Add(english.RecognizerLanguage.LanguageTag);
            Languages = string.Join(", ", found);
        }

        private static OcrEngine Engine(string code)
        {
            try { return OcrEngine.TryCreateFromLanguage(new Language(code)); }
            catch (COMException) { return null; }
            catch (ArgumentException) { return null; }
        }

        public async Task<Observation> InspectAsync(Bitmap input, bool game, CancellationToken stop)
        {
            if (input == null) throw new ArgumentNullException("input");
            stop.ThrowIfCancellationRequested();
            CancellationTokenSource linked;
            lock (sync)
            {
                if (closed) throw new ObjectDisposedException("Sight");
                linked = CancellationTokenSource.CreateLinkedTokenSource(stop, lifetime.Token);
                users++;
            }
            try
            {
                var token = linked.Token;
                await gate.WaitAsync(token).ConfigureAwait(false);
                try
                {
                    // Keep GDI conversion and WinRT calls off the window thread.
                    return await Task.Run(() => InspectCore(input, game, token), token).ConfigureAwait(false);
                }
                finally { gate.Release(); }
            }
            finally
            {
                linked.Dispose();
                lock (sync)
                {
                    users--;
                    if (closed && users == 0) Release();
                }
            }
        }

        private async Task<Observation> InspectCore(Bitmap input, bool game, CancellationToken token)
        {
            token.ThrowIfCancellationRequested();
            int width = input.Width, height = input.Height;
            int limit = (int)OcrEngine.MaxImageDimension;
            if (width > limit || height > limit) throw new ArgumentOutOfRangeException("input");
            var obs = new Observation();
            int count = checked(width * height), used = count;
            var gray = BufferFor(ref grayBuffer, count);
            var pixels = gray;
            SoftwareBitmap image;
            Rectangle area;
            bool expand;
            try
            {
                obs.Dark = ConvertPixels(input, width, height, gray, token);
                if (obs.Dark || (chinese == null && english == null)) return obs;
                token.ThrowIfCancellationRequested();
                // Preserve fine text, including small dialog/privacy notices.
                // Do not spend both OCR passes on empty page margins/letterboxing.
                area = TextArea(gray, width, height, token);
                if (area.IsEmpty) { obs.TextAvailable = true; return obs; }
                int w = area.Width * 5 / 4, h = area.Height * 5 / 4;
                expand = w <= limit && h <= limit && w * h <= 4200000;
                if (expand)
                {
                    used = w * h;
                    pixels = BufferFor(ref expandedBuffer, used);
                    Enlarge(gray, pixels, width, area, w, h, game, token);
                }
                image = SoftwareBitmap.CreateCopyFromBuffer(pixels.AsBuffer(0, used), BitmapPixelFormat.Gray8,
                    expand ? w : width, expand ? h : height);
            }
            finally
            {
                if (pixels != gray) Array.Clear(pixels, 0, used);
                Array.Clear(gray, 0, count);
            }
            using (image)
            {
                token.ThrowIfCancellationRequested();
                var a = Read(chinese, image, !game, token);
                var b = Read(english, image, !game, token);
                await Task.WhenAll(a, b).ConfigureAwait(false);
                token.ThrowIfCancellationRequested();
                obs.TextAvailable = a.Result != null || b.Result != null;
                var zh = a.Result ?? new List<Row>();
                var en = b.Result ?? new List<Row>();
                var all = new List<Row>(zh);
                all.AddRange(en);
                if (game) MaskUid(input, expand ? area : Rectangle.Empty, all, obs);
                zh.RemoveAll(r => r.Masked);
                en.RemoveAll(r => r.Masked);
                all.RemoveAll(r => r.Masked);
                obs.PrivacyLines = all.ConvertAll(r => r.Text).ToArray();
                var merged = Merge(zh, en, token);
                obs.Lines = merged.ConvertAll(r => r.Text).ToArray();
                obs.Notices = Notices(merged, game, width, height, expand ? area : Rectangle.Empty);
                if(game){
                    var hud=new List<string>();var gear=new List<string>();
                    foreach(var r in all){
                        double scale=expand?.8:1.0;
                        double x=((expand?area.X:0)+scale*.5*(r.X0+r.X1))/width;
                        double y=((expand?area.Y:0)+scale*.5*(r.Y0+r.Y1))/height;
                        if(x>.30 && x<.76 && y>.09 && y<.94)hud.Add(r.Text);
                        if(x>.64 && y>.62)gear.Add(r.Text);
                    }
                    obs.Hud=hud.ToArray();obs.Gear=gear.ToArray();
                }
                return obs;
            }
        }

        // Crop only completely uniform outer rows/columns. A single differing
        // pixel keeps the entire scan line. Leave padding for OCR word grouping.
        private static Rectangle TextArea(byte[] gray, int width, int height, CancellationToken token)
        {
            int left = 0, right = width, top = 0, bottom = height;
            while (top < bottom && Uniform(gray, top * width, width, 1)) top++;
            if (top == bottom) return Rectangle.Empty;
            while (bottom > top && Uniform(gray, (bottom - 1) * width, width, 1)) bottom--;
            token.ThrowIfCancellationRequested();
            while (left < right && Uniform(gray, top * width + left, bottom - top, width)) left++;
            while (right > left && Uniform(gray, top * width + right - 1, bottom - top, width)) right--;
            if (left == right) return Rectangle.Empty;
            left = Math.Max(0, (left - 24) & ~3);
            top = Math.Max(0, (top - 24) & ~3);
            right = Math.Min(width, right + 24);
            bottom = Math.Min(height, bottom + 24);
            return Rectangle.FromLTRB(left, top, right, bottom);
        }

        private static bool Uniform(byte[] gray, int start, int count, int step)
        {
            byte first = gray[start];
            for (int i = start + step; i < start + count * step; i += step)
                if (gray[i] != first) return false;
            return true;
        }

        private static void Enlarge(byte[] src, byte[] dst, int stride, Rectangle region, int w, int h, bool game, CancellationToken token)
        {
            int width = region.Width, height = region.Height;
            var curve = new byte[256];
            for (int i = 0; i < 256; i++)
                curve[i] = (byte)(game ? Math.Max(0, Math.Min(255, (i - 128) * 13 / 10 + 128)) : i);
            var xs = new int[w];
            var blend = new int[w];
            for (int i = 0; i < w; i++)
            {
                int x = Math.Max(0, Math.Min(8 * i - 1, (width - 1) * 10));
                xs[i] = Math.Min(x / 10, Math.Max(0, width - 2));
                blend[i] = x - 10 * xs[i];
            }
            int k = 0;
            int next = width > 1 ? 1 : 0;
            for (int j = 0; j < h; j++)
            {
                if ((j & 31) == 0) token.ThrowIfCancellationRequested();
                int y = Math.Max(0, Math.Min(8 * j - 1, (height - 1) * 10));
                int fy = y % 10, top = (region.Y + y / 10) * stride + region.X;
                int low = y / 10 + 1 < height ? top + stride : top;
                for (int i = 0; i < w; i++)
                {
                    int a = top + xs[i], b = low + xs[i], fx = blend[i];
                    int u = src[a] * (10 - fx) + src[a + next] * fx;
                    int v = src[b] * (10 - fx) + src[b + next] * fx;
                    dst[k++] = curve[(u * (10 - fy) + v * fy + 50) / 100];
                }
            }
        }

        private static async Task<List<Row>> Read(OcrEngine engine, SoftwareBitmap image, bool split, CancellationToken token)
        {
            var rows = new List<Row>();
            if (engine == null) return null;
            try
            {
                var result = await engine.RecognizeAsync(image).AsTask(token).ConfigureAwait(false);
                foreach (var line in result.Lines)
                {
                    token.ThrowIfCancellationRequested();
                    var value = Dot.Replace(Tighten.Replace(line.Text.Trim(), ""), ".");
                    if (value.Length == 0 || line.Words.Count == 0) continue;
                    var row = new Row { Text = value };
                    int start = 0, index = 0;
                    foreach (var word in line.Words)
                    {
                        var r = word.BoundingRect;
                        // Office often reports several fields in a single status
                        // row. Split only on wide gaps, never inside a sentence.
                        if (split && index != 0 && r.X - row.X1 > Math.Max(18, 1.6 * r.Height))
                        {
                            row.Field(line, start, index);
                            start = index;
                        }
                        index++;
                        row.X0 = Math.Min(row.X0, r.X);
                        row.Y0 = Math.Min(row.Y0, r.Y);
                        row.X1 = Math.Max(row.X1, r.X + r.Width);
                        row.Y1 = Math.Max(row.Y1, r.Y + r.Height);
                    }
                    if (start != 0) row.Field(line, start, index);
                    rows.Add(row);
                }
            }
            catch (COMException)
            {
                token.ThrowIfCancellationRequested();
                // If one language pack becomes unavailable, keep the other.
                return null;
            }
            return rows;
        }

        private static bool ConvertPixels(Bitmap image, int w, int h, byte[] dst, CancellationToken token)
        {
            var rect = new Rectangle(0, 0, w, h);
            var format = image.PixelFormat;
            // The foreground capture is BGR24. Asking GDI+ for ARGB32 first
            // would allocate and convert an entire frame on every observation.
            int step = format == PixelFormat.Format24bppRgb ? 3 : 4;
            var row = new byte[w * step];
            if (step != 3 && format != PixelFormat.Format32bppArgb && format != PixelFormat.Format32bppPArgb &&
                format != PixelFormat.Format32bppRgb) format = PixelFormat.Format32bppArgb;
            var bits = image.LockBits(rect, ImageLockMode.ReadOnly, format);
            long total = 0;
            int k = 0;
            try
            {
                for (int y = 0; y < h; y++)
                {
                    if ((y & 31) == 0) token.ThrowIfCancellationRequested();
                    Marshal.Copy(IntPtr.Add(bits.Scan0, y * bits.Stride), row, 0, row.Length);
                    for (int j = 0; j < row.Length; j += step)
                    {
                        int light = (29 * row[j] + 150 * row[j + 1] + 77 * row[j + 2]) >> 8;
                        dst[k++] = (byte)light;
                        total += light;
                    }
                }
            }
            finally
            {
                image.UnlockBits(bits);
                Array.Clear(row, 0, row.Length);
            }
            bool black = total < k * 24L && !HasDetail(dst, w, h);
            if (!black && total < k * 112L)
            {
                // Dark windows and bright subtitles read more consistently
                // on a light background. Keep the normal document range intact.
                for (int i = 0; i < k; i++) dst[i] = (byte)(255 - dst[i]);
            }
            return black;
        }

        // Only the near-black path pays for this second look. Preserve dim
        // textured scenes and central notices. A cursor or corner widget alone
        // cannot make an otherwise black, unavailable capture usable.
        private static bool HasDetail(byte[] gray, int width, int height)
        {
            int tiles = 0, center = 0, first = 160, lastX = -1;
            for (int top = 0; top < 90; top += 18)
            for (int left = 0; left < 160; left += 20)
            {
                int lit = 0, edges = 0;
                for (int y = top; y < top + 18; y++)
                {
                    int start = (2*y + 1) * height / 180 * width;
                    int last = -1;
                    for (int x = left; x < left + 20; x++)
                    {
                        int value = gray[start + (2*x + 1) * width / 320];
                        if (value >= 21) lit++;
                        if (value >= 50 && x >= 46 && x < 114 && y >= 14 && y < 67)
                        {
                            center++;
                            first = Math.Min(first, x);
                            lastX = Math.Max(lastX, x);
                        }
                        if (last >= 0 && Math.Max(last, value) >= 11 && Math.Abs(last - value) >= 4) edges++;
                        last = value;
                    }
                }
                if (lit >= 21 || edges >= 12) tiles++;
                if (tiles >= 8 || (center >= 8 && lastX - first >= 8)) return true;
            }
            return false;
        }

        private const string East = @"[\u2e80-\u9fff\uf900-\ufaff\uff01-\uff60]";
        private static readonly Regex Tighten = new Regex(@"(?<=" + East + @")\s+(?=" + East + ")", RegexOptions.Compiled);
        private static readonly Regex Dot = new Regex(@"(?<=\d)\s*[.．]\s*(?=\d)", RegexOptions.Compiled);
        private static readonly Regex Han = new Regex(@"[\u3400-\u9fff\uf900-\ufaff]", RegexOptions.Compiled);
        private sealed class Row
        {
            public string Text;
            public bool Masked;
            public double X0 = double.MaxValue, Y0 = double.MaxValue, X1, Y1;
            public List<string> Fields;
            public void Field(OcrLine line, int first, int end)
            {
                if (Fields == null) Fields = new List<string>();
                var value = new System.Text.StringBuilder();
                var words = line.Words;
                for (int i = first; i < end; i++) value.Append(words[i].Text);
                Fields.Add(value.ToString());
            }
        }

        private static readonly Regex Uid = new Regex(@"^UID[:：]?([0-9]{8,15})$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant | RegexOptions.Compiled);
        // Only a second OCR pass can use this pattern. An exact UID label,
        // exact matching digits and the same screen region are still required.
        private static readonly Regex UidTwin = new Regex(@"^(?:(?:[IL]J|U)[I\]\|《]D[:：]?)?([0-9]{8,15})$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant | RegexOptions.Compiled);
        private static readonly Regex Space = new Regex(@"\s+", RegexOptions.Compiled);
        private static readonly Regex Mobile = new Regex(@"^1[3-9][0-9]{9}$", RegexOptions.Compiled);

        // Accept one isolated, explicitly labelled game HUD identifier. Never
        // exempt a bare number, a second label, phone-like text, or a row with
        // additional words. Conflicting OCR stays available to the privacy gate.
        private static void MaskUid(Bitmap input, Rectangle crop, List<Row> rows, Observation obs)
        {
            Row anchor = null;
            string digits = null;
            foreach (var row in rows)
            {
                if (row.Text.IndexOf('U') < 0 && row.Text.IndexOf('u') < 0) continue;
                string compact = Space.Replace(row.Text, "");
                var match = Uid.Match(compact);
                if (!match.Success)
                {
                    if (compact.StartsWith("UID", StringComparison.OrdinalIgnoreCase) &&
                        Regex.IsMatch(compact, @"[0-9]{4}")) obs.UncertainId = true;
                    continue;
                }
                string number = match.Groups[1].Value;
                if (Mobile.IsMatch(number) || (anchor != null &&
                    (digits != number || !SameArea(anchor, row))))
                {
                    obs.UncertainId = true;
                    return;
                }
                anchor = row;
                digits = number;
            }
            if (anchor == null || obs.UncertainId) return;

            double scale = crop.IsEmpty ? 1 : .8;
            double x0 = anchor.X0, y0 = anchor.Y0, x1 = anchor.X1, y1 = anchor.Y1;
            var matches = new List<Row>();
            foreach (var row in rows)
            {
                if (!SameArea(anchor, row)) continue;
                string text = Space.Replace(row.Text, "");
                // A second recognizer sometimes misses "UID". Only an exact
                // matching sequence in the same rectangle can share the mask.
                if (UidTwin.Match(text).Groups[1].Value != digits)
                {
                    obs.UncertainId = true;
                    return;
                }
                matches.Add(row);
                x0 = Math.Min(x0, row.X0); y0 = Math.Min(y0, row.Y0);
                x1 = Math.Max(x1, row.X1); y1 = Math.Max(y1, row.Y1);
            }
            double width = input.Width, height = input.Height;
            double x = (crop.X + scale * (x0 + x1) * .5) / width;
            double y = (crop.Y + scale * (y0 + y1) * .5) / height;
            double h = scale * (y1 - y0);
            if (matches.Count == 0 || (x > .32 && x < .68) || (y > .22 && y < .78) ||
                h > .08 * height || h < 3 || scale * (x1 - x0) > .43 * width)
            {
                obs.UncertainId = true;
                return;
            }
            int pad = Math.Max(4, (int)Math.Ceiling(.55 * h));
            var mask = Rectangle.FromLTRB(crop.X + (int)(x0 * scale) - pad,
                crop.Y + (int)(y0 * scale) - pad,
                crop.X + (int)Math.Ceiling(x1 * scale) + pad,
                crop.Y + (int)Math.Ceiling(y1 * scale) + pad);
            using (Graphics g = Graphics.FromImage(input))
                g.FillRectangle(Brushes.Black, mask);
            foreach (Row row in matches) row.Masked = true;
            obs.UidMasked = true;
        }

        private static string[] Notices(List<Row> rows, bool game, int width, int height, Rectangle area)
        {
            var candidates = new List<string>();
            double scale = area.IsEmpty ? 1 : .8;
            foreach (Row row in rows)
            {
                double y = (area.Y + .5 * (row.Y0 + row.Y1) * scale) / height;
                if (game)
                {
                    // Prefer central result banners over side chats and kill feeds.
                    double x = (area.X + .5 * (row.X0 + row.X1) * scale) / width;
                    if (x >= .23 && x <= .77 && y >= .035 && y <= .965)
                        candidates.Add(row.Text);
                }
                else if (y <= .105 || y >= .895)
                {
                    if (row.Fields == null) candidates.Add(row.Text);
                    else candidates.AddRange(row.Fields);
                }
                else if (row.Text.StartsWith("#", StringComparison.Ordinal))
                {
                    // An error such as #DIV/0! appears inside the grid.
                    candidates.Add(row.Text);
                }
            }
            return candidates.ToArray();
        }

        private static bool SameArea(Row a, Row b)
        {
            double y = Math.Min(a.Y1, b.Y1) - Math.Max(a.Y0, b.Y0);
            if (y < .52 * Math.Min(a.Y1 - a.Y0, b.Y1 - b.Y0)) return false;
            double x = Math.Min(a.X1, b.X1) - Math.Max(a.X0, b.X0);
            return x >= .50 * Math.Min(a.X1 - a.X0, b.X1 - b.X0);
        }

        private static List<Row> Merge(List<Row> zh, List<Row> en, CancellationToken token)
        {
            if (zh.Count != 0 && en.Count != 0)
            {
                // Prefer the Chinese engine where it found Chinese characters.
                // Elsewhere prefer the English engine's word boundaries.
                var chosen = new List<Row>();
                foreach (var a in zh)
                {
                    token.ThrowIfCancellationRequested();
                    if (Han.IsMatch(a.Text) || !en.Exists(b => SameArea(a, b))) chosen.Add(a);
                }
                var merged = new List<Row>(chosen);
                foreach (var b in en)
                {
                    token.ThrowIfCancellationRequested();
                    if (!chosen.Exists(a => SameArea(a, b))) merged.Add(b);
                }
                zh = merged;
            }
            else if (zh.Count == 0) zh = en;
            zh.Sort((a, b) => a.Y0 == b.Y0 ? a.X0.CompareTo(b.X0) : a.Y0.CompareTo(b.Y0));
            return zh;
        }

        private void Release()
        {
            grayBuffer = expandedBuffer = null;
            gate.Dispose();
        }

        public void Dispose()
        {
            lock (sync)
            {
                if (closed) return;
                closed = true;
                if (users == 0) Release();
            }
            lifetime.Cancel();
            lifetime.Dispose();
        }
    }
}

