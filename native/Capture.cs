using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
using System.Text;

namespace Snowbreak.Live
{
    // No title, path, UI text, clipboard, input hooks, or image files. Only a
    // foreground client area may be sampled. The caller owns each returned bitmap.
    internal sealed class Target
    {
        public IntPtr Handle;
        public int Pid;
        public string Name;
        public bool Game, Document;

        private IntPtr selected;
        private int processId;
        private uint threadId;
        private int identifiedAt;
        private string appKey, windowClass;
        private View view;
        private static volatile Target recent;

        private static HashSet<string> Set(string spaceSeparated)
        {
            return new HashSet<string>(spaceSeparated.Split(new[] { ' ' },
                        StringSplitOptions.RemoveEmptyEntries), StringComparer.OrdinalIgnoreCase);
        }

        private static readonly HashSet<string> Shell = Set(
            "explorer sihost shellexperiencehost startmenuexperiencehost searchhost searchui " +
            "searchapp applicationframehost textinputhost lockapp logonui winlogon lsass " +
            "consent credentialuibroker credentialmanager windowssecurity securityhealthsystray " +
            "microsoft.aad.brokerplugin accountscontrol microsoft.accountscontrol accountcontrolhost " +
            "systemsettings systemsettingsadminflows rundll32 dllhost taskmgr dwm runtimebroker " +
            "openwith taskhostw fontdrvhost snippingtool screensketch scrnsave mstsc msrdc " +
            "keepass keepassxc bitwarden enpass lastpass keeper dashlane protonpass nordpass " +
            "1password roboform authy steamwebhelperlogin paypal alipay tenpay wechatpay " +
            "coopanion snowbreak.live 切换角色 启动桌宠 实时陪伴 看屏反馈 liveverify streamverify");

        private static readonly string[] Sensitive = {
            "coopanion", "桌宠", "实时陪伴", "snowbreakchat", "password", "passkey", "keepass", "bitwarden",
            "lastpass", "dashlane", "enpass", "protonpass", "nordpass", "roboform",
            "authenticator", "credential", "credui", "securitykey", "login", "logon",
            "signin", "oauth", "webauth", "payment", "alipay", "wechatpay", "weixinpay",
            "tenpay", "paypal", "unionpay", "onlinebank", "banking", "wallet", "支付",
            "密码", "口令", "登录", "登陆", "钱包", "银行", "网银", "验证码", "密钥", "凭据"
        };

        private static readonly HashSet<string> Documents = Set(
            "winword excel powerpnt onenote onenoteim visio msaccess mspub winproj " +
            "wps wpsoffice wpspdf wpswriter wpspresentation wpsspreadsheets et wpp " +
            "soffice swriter scalc simpress libreoffice onlyoffice desktopeditors " +
            "acrobat acrord32 foxitreader foxitpdfreader sumatrapdf pdfxcview pdfxedit " +
            "notepad notepad++ wordpad typora obsidian winmerge notion yuque " +
            "wpspdfeditor foxitpdfeditor sumatrapdf64 xmind draw.io");

        private static readonly HashSet<string> Games = Set(
            "cod codsp codmp codmw codmwr codwarzone callofduty modernwarfare modernwarfareii " +
            "modernwarfareiii blackops blackopsmp blackopsii blackopsiii blackopscoldwar " +
            "iw3mp iw3sp iw4mp iw4sp iw5mp iw5sp t6mp t6zm t6sp hl hl2 left4dead left4dead2 " +
            "csgo cs2 cstrike dota2 portal portal2 tf2 gmod r5apex r5apex_dx12 destiny2 " +
            "overwatch valorant tslgame rainbowSix rainbowSix_vulkan escapefromtarkov " +
            "leagueoflegends fortniteclient snowbreak yuanshen genshinimpact starrail " +
            "zenlesszonezero bh3 wutheringwaves warframe wow gta5 gta5_enhanced rdr2 " +
            "eldenring cyberpunk2077 witcher3 bg3 bg3_dx11 sekiro terraria stardewvalley " +
            "minecraft minecraft.windows robloxplayerbeta forzaHorizon5 helldivers2 " +
            "r6siege rainbowsix_dx11 battlefield2042 bf2042 bf1 bf4 bfv " +
            "pathofexile pathofexile_x64 pathofexile2 diabloiv lostark monsterhunterworld " +
            "monsterhunterrise monsterhunterwilds balatro hades hades2 hollowknight " +
            "mecharashi poe2 honkaiimpact3rd relink granbluefantasyrelink narakabladepoint naraka " +
            "d2r ffxiv_dx11 ffxiv dota hon counterstrike2 " +
            "deltaforce dfgame warthunder corekeeper factorio rimworldwin64 " +
            "hollowknightsilksong silksong satisfactory palworld vrchat");

        private static readonly HashSet<string> NonGames = Set(
            "chrome msedge firefox opera brave vivaldi browser 360chrome 360se qqbrowser " +
            "vlc potplayermini64 potplayermini mpv obs64 steam steamwebhelper epicgameslauncher " +
            "discord wechat weixin qq code codex unity unrealEditor blender blender-launcher");

        private static string Key(string process)
        {
            return (process ?? "").Replace(" ", "").ToLowerInvariant();
        }

        private static bool Blocked(string key)
        {
            if (key.Length == 0 || Shell.Contains(key)) return true;
            string run = key.Replace("-", "").Replace("_", "").Replace(".", "");
            foreach (string word in Sensitive)
                if (run.IndexOf(word, StringComparison.Ordinal) >= 0) return true;
            return false;
        }

        private static bool IsGame(string key)
        {
            return GameHud.Supports(key) || Games.Contains(key) || key.EndsWith("-win64-shipping", StringComparison.Ordinal)
                || key.EndsWith("-win32-shipping", StringComparison.Ordinal)
                || key.EndsWith("-wingdk-shipping", StringComparison.Ordinal)
                || (key.Length > 3 && key.StartsWith("cod", StringComparison.Ordinal)
                    && key[3] >= '0' && key[3] <= '9');
        }

        private static bool GameWindow(string key, string windowClass, bool coversDisplay)
        {
            if (Documents.Contains(key) || NonGames.Contains(key)) return false;
            if (IsGame(key)) return true;
            // The engine's class works for localized builds and unknown executable
            // names, including borderless and windowed games. Never read the title.
            if (windowClass == "unitywndclass" || windowClass == "unrealwindow" ||
                windowClass == "valve001" || windowClass == "valvesdl") return true;
            if (windowClass == "glfw30" || windowClass == "lwjgl")
                return coversDisplay || key == "javaw" || key == "java";
            return coversDisplay && (windowClass == "sdl_app" || windowClass == "sdl3_app");
        }

        // Store the geometry of the last accepted observation. A move on the
        // same display need not invalidate history. Cropping or a resize can.
        private struct View
        {
            public Rectangle Client, Bounds;
            public uint Dpi;
            public bool Full;

            public bool Similar(View other)
            {
                int tolerance = Math.Max(4, Math.Min(12, Math.Min(Bounds.Width, Bounds.Height) / 100));
                return (Dpi == other.Dpi || Dpi == 0 || other.Dpi == 0) &&
                    Math.Abs(Client.Width - other.Client.Width) <= tolerance &&
                    Math.Abs(Client.Height - other.Client.Height) <= tolerance &&
                    Math.Abs(Bounds.Width - other.Bounds.Width) <= tolerance &&
                    Math.Abs(Bounds.Height - other.Bounds.Height) <= tolerance &&
                    Math.Abs((Bounds.X - Client.X) - (other.Bounds.X - other.Client.X)) <= tolerance &&
                    Math.Abs((Bounds.Y - Client.Y) - (other.Bounds.Y - other.Client.Y)) <= tolerance;
            }
        }

        public bool SameView(Target other)
        {
            return other != null && Handle == other.Handle && Pid == other.Pid &&
                threadId == other.threadId && Game == other.Game && view.Similar(other.view);
        }

        [ThreadStatic] internal static string LastGate;
        public static Target Current()
        {
            try
            {
                LastGate="等待可用的前台窗口";IntPtr hwnd = Native.GetForegroundWindow();
                Target known = recent;
                if (known != null && known.selected != hwnd) recent = null;
                if (hwnd == IntPtr.Zero || hwnd == Native.GetDesktopWindow() ||
                    hwnd == Native.GetShellWindow()) return null;
                int pid;
                uint tid = Native.GetWindowThreadProcessId(hwnd, out pid);
                if (tid == 0 || pid <= 4 || pid == Native.GetCurrentProcessId()) return null;
                // On .NET Framework, resolving ProcessName can enumerate system
                // processes. Cache only the application identity for a short
                // interval. Always re-check foreground, focus, desktop and bounds.
                int now = Environment.TickCount;
                Target t;
                if (known != null && known.selected == hwnd && known.processId == pid &&
                    known.threadId == tid && unchecked((uint)(now - known.identifiedAt)) < 2000)
                {
                    // Never mutate the original view held by the lock or inference.
                    t = (Target)known.MemberwiseClone();
                }
                else
                {
                    recent = null;
                    string name;
                    using (Process p = Process.GetProcessById(pid)) name = p.ProcessName;
                    string key = Key(name);
                    if (Blocked(key)) { LastGate="前台窗口不在可观察范围";return null; }
                    t = new Target {
                        Handle = hwnd, selected = hwnd, Pid = pid, processId = pid, threadId = tid,
                        Name = name, appKey = key, windowClass = ClassOf(hwnd),
                        Document = Documents.Contains(key), identifiedAt = now
                    };
                }
                if (!t.TryView(out t.view)) {
                    LastGate=IsGame(t.appKey)?"游戏窗口未通过可见性或保护检查":"前台窗口暂不可观察";
                    return null;
                }
                t.Game = GameWindow(t.appKey, t.windowClass, t.view.Full);
                recent = t;
                return t;
            }
            catch (Exception) { LastGate="切换中或窗口不可用";return null; }
        }

        // This check remains valid even if a caller reuses an old Target instance.
        public bool Active()
        {
            View current;
            return TryView(out current) && view.Similar(current);
        }

        private bool TryView(out View current)
        {
            current = new View();
            IntPtr previous = IntPtr.Zero;
            try
            {
                if (!Ready()) return false;
                previous = PhysicalPixels();
                List<Rectangle> pieces;
                return previous != IntPtr.Zero && Visible(out current, out pieces) &&
                    selected == Native.GetForegroundWindow();
            }
            catch (Exception) { return false; }
            finally { if (previous != IntPtr.Zero) Native.SetThreadDpiAwarenessContext(previous); }
        }

        private static IntPtr PhysicalPixels()
        {
            IntPtr previous = Native.SetThreadDpiAwarenessContext(new IntPtr(-4)); // Per-monitor v2
            return previous != IntPtr.Zero ? previous : Native.SetThreadDpiAwarenessContext(new IntPtr(-3));
        }

        private static bool OnUserDesktop()
        {
            IntPtr desktop = Native.OpenInputDesktop(0, false, 1); // DESKTOP_READOBJECTS
            if (desktop == IntPtr.Zero) return false;
            try
            {
                int needed;
                var name = new StringBuilder(128);
                return Native.GetUserObjectInformationW(desktop, 2, name, name.Capacity * 2, out needed)
                    && string.Equals(name.ToString(), "Default", StringComparison.OrdinalIgnoreCase);
            }
            finally { Native.CloseDesktop(desktop); }
        }

        private static string ClassOf(IntPtr hwnd)
        {
            var s = new StringBuilder(256);
            return Native.GetClassNameW(hwnd, s, s.Capacity) > 0 ? s.ToString().ToLowerInvariant() : "";
        }

        private static bool UnsafeControl(IntPtr hwnd)
        {
            string name = ClassOf(hwnd);
            if (name.Length == 0 || name == "#32770" || name == "progman" || name == "workerw"
                || name == "shell_traywnd" || name == "shell_secondarytraywnd"
                || name == "multitaskingviewframe" || name == "taskswitcherwnd"
                || name.Contains("password") || name.Contains("credential")
                || name.Contains("login") || name.Contains("payment")) return true;
            // ES_PASSWORD only has this meaning for edit controls.
            return (name == "edit" || name.Contains("richedit") || name.Contains(".edit.")
                || name.Contains("textbox")) && (Native.GetWindowLongPtrW(hwnd, -16).ToInt64() & 0x20) != 0;
        }

        private bool Ready()
        {
            if (selected == IntPtr.Zero || Handle != selected || Pid != processId ||
                selected != Native.GetForegroundWindow() || Native.IsIconic(selected) ||
                !Native.IsWindowVisible(selected) || !OnUserDesktop()) return false;
            int pid, cloaked;
            uint affinity;
            if (Native.GetWindowThreadProcessId(selected, out pid) != threadId || pid != processId ||
                Native.DwmGetWindowAttribute(selected, 14, out cloaked, 4) != 0 || cloaked != 0 ||
                (Native.GetWindowDisplayAffinity(selected, out affinity) && affinity != 0)) return false;
            var gui = new GuiInfo();
            gui.Size = Marshal.SizeOf(typeof(GuiInfo));
            if (!Native.GetGUIThreadInfo(threadId, ref gui) || gui.Active != selected ||
                (gui.Flags & 0x1e) != 0 || UnsafeControl(selected)) return false;
            if (gui.Focus != IntPtr.Zero && gui.Focus != selected && UnsafeControl(gui.Focus)) return false;
            return selected == Native.GetForegroundWindow();
        }

        // A window crossing a monitor gap may have several disjoint visible pieces.
        // Use physical pixels. Negative desktop coordinates are intentional.
        private bool Visible(out View result, out List<Rectangle> parts)
        {
            result = new View();
            var pieces = new List<Rectangle>(1);
            parts = pieces;
            Rect client;
            Point origin = new Point();
            if (!Native.GetClientRect(selected, out client) ||
                !Native.ClientToScreen(selected, ref origin)) return false;
            Rectangle area = new Rectangle(origin.X, origin.Y, client.Right, client.Bottom);
            if (area.Width <= 0 || area.Height <= 0) return false;
            result.Client = area;
            result.Dpi = Native.GetDpiForWindow(selected);
            // Most captures, including regular maximized and borderless games,
            // fit one monitor. Avoid enumerating every display in this case.
            IntPtr monitor = Native.MonitorFromWindow(selected, 0);
            var info = new MonitorInfo { Size = Marshal.SizeOf(typeof(MonitorInfo)) };
            if (monitor != IntPtr.Zero && Native.GetMonitorInfoW(monitor, ref info))
            {
                var display = info.Monitor.Box();
                result.Full = area.Contains(display);
                if (display.Contains(area))
                {
                    pieces.Add(area);
                    result.Bounds = area;
                    return area.Width >= 72 && area.Height >= 48;
                }
            }
            Native.MonitorCallback visit = delegate(IntPtr mon, IntPtr dc, ref Rect rect, IntPtr data) {
                Rectangle r = Rectangle.Intersect(area, rect.Box());
                if (r.Width > 0 && r.Height > 0) pieces.Add(r);
                return true;
            };
            if (!Native.EnumDisplayMonitors(IntPtr.Zero, IntPtr.Zero, visit, IntPtr.Zero) ||
                pieces.Count == 0) return false;
            var bounds = pieces[0];
            for (int i = 1; i < pieces.Count; i++) bounds = Rectangle.Union(bounds, pieces[i]);
            result.Bounds = bounds;
            return bounds.Width >= 72 && bounds.Height >= 48;
        }

        private static Size Scaled(Size src, int maxWidth)
        {
            if (src.Width <= 0 || src.Height <= 0 || maxWidth <= 0) return Size.Empty;
            double k = Math.Min(1, Math.Min(Math.Min(maxWidth, 4096) / (double)src.Width,
                                            1440.0 / src.Height));
            // A narrow/rotated game window must not cost several times as many
            // pixels as landscape capture. Keep a 4:3 budget and aspect ratio.
            double budget = 0.75 * maxWidth * maxWidth;
            if (k * src.Width * k * src.Height > budget)
                k = Math.Sqrt(budget / ((double)src.Width * src.Height));
            int w = (int)Math.Round(k * src.Width), h = (int)Math.Round(k * src.Height);
            return w < 1 || h < 1 ? Size.Empty : new Size(w, h);
        }

        private static bool Blit(Bitmap bitmap, IntPtr screen, Rectangle rect)
        {
            int w = bitmap.Width, h = bitmap.Height;
            using (Graphics g = Graphics.FromImage(bitmap))
            {
                IntPtr dest = g.GetHdc();
                try
                {
                    // SRCCOPY only, without CAPTUREBLT. Keep anti-aliasing on
                    // resized captures so thin text and HUD strokes survive.
                    const uint copy = 0x00cc0020;
                    if (w == rect.Width && h == rect.Height)
                        return Native.BitBlt(dest, 0, 0, w, h, screen, rect.X, rect.Y, copy);
                    if (Native.SetStretchBltMode(dest, 4) == 0 ||
                        !Native.SetBrushOrgEx(dest, 0, 0, IntPtr.Zero)) return false;
                    return Native.StretchBlt(dest, 0, 0, w, h, screen,
                        rect.X, rect.Y, rect.Width, rect.Height, copy);
                }
                finally { g.ReleaseHdc(dest); }
            }
        }

        private static void ClearGaps(Bitmap image, Rectangle bounds, List<Rectangle> pieces)
        {
            if (pieces.Count == 1) return;
            using (var g = Graphics.FromImage(image))
            using (var holes = new Region(new Rectangle(0, 0, image.Width, image.Height)))
            {
                double sx = image.Width / (double)bounds.Width, sy = image.Height / (double)bounds.Height;
                foreach (Rectangle piece in pieces)
                    holes.Exclude(Rectangle.FromLTRB((int)Math.Round((piece.Left - bounds.Left) * sx),
                        (int)Math.Round((piece.Top - bounds.Top) * sy),
                        (int)Math.Round((piece.Right - bounds.Left) * sx),
                        (int)Math.Round((piece.Bottom - bounds.Top) * sy)));
                g.FillRegion(Brushes.Black, holes);
            }
        }

        public Bitmap Grab(int maxWidth)
        {
            IntPtr previous = IntPtr.Zero;
            Bitmap frame = null;
            try
            {
                if (maxWidth <= 0 || !Ready()) return null;
                previous = PhysicalPixels();
                if (previous == IntPtr.Zero) return null;
                View before, after;
                List<Rectangle> pieces, check;
                if (!Visible(out before, out pieces) || !view.Similar(before)) return null;
                Rectangle bounds = before.Bounds;
                Size size = Scaled(bounds.Size, maxWidth);
                if (size.IsEmpty) return null;
                frame = new Bitmap(size.Width, size.Height, PixelFormat.Format24bppRgb);
                IntPtr screen = Native.GetDC(IntPtr.Zero);
                if (screen == IntPtr.Zero) return null;
                try
                {
                    if (!Ready() || !Blit(frame, screen, bounds)) return null;
                }
                finally { Native.ReleaseDC(IntPtr.Zero, screen); }

                // Drop a frame if focus, client geometry or monitor layout changed mid-copy.
                if (!Ready() || !Visible(out after, out check) || after.Bounds != bounds ||
                    after.Client != before.Client || after.Dpi != before.Dpi || check.Count != pieces.Count) return null;
                for (int i = 0; i < check.Count; i++) if (check[i] != pieces[i]) return null;
                ClearGaps(frame, bounds, pieces);
                if (selected != Native.GetForegroundWindow()) return null;
                Bitmap result = frame;
                frame = null;
                return result;
            }
            catch (Exception) { return null; }
            finally
            {
                if (previous != IntPtr.Zero) Native.SetThreadDpiAwarenessContext(previous);
                if (frame != null) frame.Dispose();
            }
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct Rect
        {
            public int Left, Top, Right, Bottom;
            public Rectangle Box() { return Rectangle.FromLTRB(Left, Top, Right, Bottom); }
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct MonitorInfo
        {
            public int Size;
            public Rect Monitor, Work;
            public uint Flags;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct GuiInfo
        {
            public int Size, Flags;
            public IntPtr Active, Focus, Capture, MenuOwner, MoveSize, Caret;
            public Rect CaretRect;
        }

        private static class Native
        {
            private const string U = "user32.dll", G = "gdi32.dll";
            internal delegate bool MonitorCallback(IntPtr monitor, IntPtr dc, ref Rect region, IntPtr data);
            [DllImport("kernel32.dll")] internal static extern int GetCurrentProcessId();
            [DllImport(U)] internal static extern IntPtr GetForegroundWindow();
            [DllImport(U)] internal static extern IntPtr GetShellWindow();
            [DllImport(U)] internal static extern IntPtr GetDesktopWindow();
            [DllImport(U)] internal static extern bool IsIconic(IntPtr hwnd);
            [DllImport(U)] internal static extern bool IsWindowVisible(IntPtr hwnd);
            [DllImport(U)] internal static extern uint GetWindowThreadProcessId(IntPtr hwnd, out int pid);
            [DllImport(U)] internal static extern bool GetWindowDisplayAffinity(IntPtr hwnd, out uint value);
            [DllImport(U)] internal static extern bool GetGUIThreadInfo(uint tid, ref GuiInfo info);
            [DllImport(U)] internal static extern IntPtr OpenInputDesktop(uint flags, bool inherit, uint access);
            [DllImport(U)] internal static extern bool CloseDesktop(IntPtr desktop);
            [DllImport(U, CharSet=CharSet.Unicode, ExactSpelling=true)]
            internal static extern bool GetUserObjectInformationW(IntPtr h, int index, StringBuilder info,
                int bytes, out int needed);
            [DllImport(U, CharSet=CharSet.Unicode, ExactSpelling=true)]
            internal static extern int GetClassNameW(IntPtr hwnd, StringBuilder buffer, int capacity);
            [DllImport(U, ExactSpelling=true)] internal static extern IntPtr GetWindowLongPtrW(IntPtr hwnd, int index);
            [DllImport("dwmapi.dll")] internal static extern int DwmGetWindowAttribute(IntPtr hwnd,
                int attribute, out int value, int bytes);
            [DllImport(U)] internal static extern bool GetClientRect(IntPtr hwnd, out Rect area);
            [DllImport(U)] internal static extern IntPtr MonitorFromWindow(IntPtr hwnd, uint flags);
            [DllImport(U, ExactSpelling=true)] internal static extern bool GetMonitorInfoW(IntPtr monitor, ref MonitorInfo info);
            [DllImport(U)] internal static extern uint GetDpiForWindow(IntPtr hwnd);
            [DllImport(U)] internal static extern bool ClientToScreen(IntPtr hwnd, ref Point location);
            [DllImport(U)] internal static extern bool EnumDisplayMonitors(IntPtr dc, IntPtr clip,
                MonitorCallback visit, IntPtr data);
            [DllImport(U)] internal static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
            [DllImport(U)] internal static extern IntPtr GetDC(IntPtr hwnd);
            [DllImport(U)] internal static extern int ReleaseDC(IntPtr hwnd, IntPtr dc);
            [DllImport(G)] internal static extern int SetStretchBltMode(IntPtr dc, int mode);
            [DllImport(G)] internal static extern bool SetBrushOrgEx(IntPtr dc, int x, int y, IntPtr previous);
            [DllImport(G)] internal static extern bool BitBlt(IntPtr dest, int dx, int dy, int dw, int dh,
                IntPtr src, int sx, int sy, uint rasterOp);
            [DllImport(G)] internal static extern bool StretchBlt(IntPtr dest, int dx, int dy, int dw, int dh,
                IntPtr src, int sx, int sy, int sw, int sh, uint rasterOp);
        }
    }
}
