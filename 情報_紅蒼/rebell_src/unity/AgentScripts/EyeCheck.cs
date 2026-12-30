using System.Collections.Generic;
using System.IO;
using System.Linq;
using Ryugu;
using UnityEditor;
using UnityEngine;

// カメラの検査：自動の遊び手（bot）か、でたらめに泳ぐ人（wild）で、次の 3 つが続いたコマを数える
//   SLOW = 用もないのに、1.5 秒かけて 1.2 m も進まない（岩にこすれて、もたついている）
//   TUR = カメラと人のあいだに、カメがいて、人がかくれる
//   IN = カメラが岩の中（すぐ前の面が切れて、岩の裏がわが見える）／ HID = 人とカメラのあいだに岩がある ／ GONE = 近すぎて、人がすけて見えない
// AgentScripts/eye.txt : 「<bot か wild> <始めの場所> <終わりの場所> <1 か所の秒> <乱数の種>」（bot は、始めの場所から、終わりまで通す）
public static class EyeCheck
{
    static StreamWriter log; static int me, cp, last, frame = -1, frames, shots, errors; static double t, all; static float SEC; static bool wild; static System.Random r; static Vector2 stick; static Vector3 look; static float turn, beat, act, swap, up; static bool acting; static int upKey; static readonly List<Vector3> lately = new List<Vector3>();
    sealed class Run { public string name; public int need = 3; public string note = ""; public int total, now, worst, times; public float bad, at; public Vector3 pos; public List<string> list = new List<string>(); }
    static Run[] K;
    static float R(float a, float b) { return a + (float)r.NextDouble() * (b - a); }
    public static string Begin()
    {
        if (!Application.isPlaying || Game.I == null) return "not playing"; me = SessionState.GetInt("ryugu.play", 0) + 1; SessionState.SetInt("ryugu.play", me); var o = File.ReadAllText("AgentScripts/eye.txt").Trim().Split(' '); wild = o[0] == "wild"; cp = int.Parse(o[1]); last = int.Parse(o[2]); SEC = float.Parse(o[3]); r = new System.Random(int.Parse(o[4])); Directory.CreateDirectory("Shots/eye"); foreach (var f in Directory.GetFiles("Shots/eye", o[0] + "_*.png")) File.Delete(f);
        log = new StreamWriter(new FileStream("Shots/eye/" + o[0] + ".txt", FileMode.Create, FileAccess.Write, FileShare.ReadWrite)) { AutoFlush = true }; K = new[] { "IN", "HID", "GONE", "SLOW", "TUR" }.Select(n => new Run { name = n, need = n == "SLOW" ? 8 : 3 }).ToArray(); frames = shots = errors = 0; all = 0; frame = -1;
        Web.Fake = wild ? Drive : null; Time.captureDeltaTime = 1f / 30; Application.runInBackground = true; Game.I.cam.enabled = false; Web.Sent.Clear(); Web.I.Call("{\"c\":\"auto\",\"n\":" + (wild ? 2 : 1) + ",\"v\":1,\"w\":1}"); Go(); Application.logMessageReceived += Logged; EditorApplication.update += Tick; return o[0] + " from cp " + cp;
    }
    static void Go() { Web.Sent.Clear(); t = 0; Web.I.Call("{\"c\":\"start\",\"n\":" + cp + ",\"s\":\"" + (cp > 5 ? "131071,31,3,0,0,120" : "") + "\"}"); }
    static Controls Drive(float dt)
    {
        var c = new Controls(); turn -= dt; beat -= dt; act -= dt; swap -= dt; up -= dt; if (turn <= 0) { turn = R(0.6f, 3.5f); float a = R(0, 6.283f); stick = r.NextDouble() < 0.75 ? new Vector2(R(-0.4f, 0.4f), 1) : new Vector2(Mathf.Cos(a), Mathf.Sin(a)); look = new Vector3(R(-1.4f, 1.4f), R(-0.6f, 0.6f), 0) * (r.NextDouble() < 0.5 ? 1 : 0); acting = r.NextDouble() < 0.3; }
        if (up <= 0) { up = R(0.5f, 2.5f); upKey = r.Next(6); } c.stick = stick; c.look = look * dt; if (upKey == 0) c.hold |= 1 << (int)Key.Up; if (upKey == 1) c.hold |= 1 << (int)Key.Down; if (beat <= 0) { beat = R(0.4f, 1.6f); c.hit |= 1 << (int)Key.Stroke; } if (acting) { c.hold |= 1 << (int)Key.Act; if (act <= 0) { act = R(0.3f, 1.5f); c.hit |= 1 << (int)Key.Act; } } if (swap <= 0) { swap = R(1, 9); c.hit |= 1 << (int)Key.Swap; } return c;
    }
    static void Logged(string m, string st, LogType k) { if (k == LogType.Error || k == LogType.Exception || k == LogType.Assert) { if (errors++ < 6) log?.WriteLine("!! " + m + " | " + st.Replace('\n', '|')); } }
    static void Shoot(Camera cam, int w, int h, string file) { var rt = new RenderTexture(w, h, 24, RenderTextureFormat.ARGB32) { antiAliasing = 4 }; var was = cam.targetTexture; cam.targetTexture = rt; cam.Render(); RenderTexture.active = rt; var t2 = new Texture2D(w, h, TextureFormat.RGB24, false); t2.ReadPixels(new Rect(0, 0, w, h), 0, 0); t2.Apply(); cam.targetTexture = was; RenderTexture.active = null; File.WriteAllBytes(file, t2.EncodeToPNG()); Object.DestroyImmediate(t2); rt.Release(); Object.DestroyImmediate(rt); }
    static void Stop()
    {
        EditorApplication.update -= Tick; Application.logMessageReceived -= Logged; Web.Fake = null; Time.captureDeltaTime = 0; if (Game.I != null) Game.I.cam.enabled = true;
        if (log != null) { foreach (var k in K) { log.WriteLine(k.name + "  frames " + k.total + " / " + frames + " (" + (100f * k.total / Mathf.Max(1, frames)).ToString("F2") + " %)  times " + k.times + "  longest " + (k.worst / 30f).ToString("F2") + " s"); foreach (var s in k.list.Take(40)) log.WriteLine("     " + s); } log.WriteLine("END " + all.ToString("F0") + " s  errors " + errors); log.Dispose(); } log = null;
    }
    static void Mark(Run k, bool on, float v, Game g)
    {
        if (on) { if (k.now++ == 0) { k.bad = v; k.at = g.At; k.pos = g.duo.Pos; } k.bad = Mathf.Min(k.bad, v); k.total++; if (k.now == k.need + 1 && shots < 40) Shoot(g.cam, 960, 540, "Shots/eye/" + (wild ? "wild" : "bot") + "_" + (shots++).ToString("00") + "_" + k.name + "_" + g.At.ToString("F0") + ".png"); }
        else if (k.now > 0) { if (k.now >= k.need) { k.times++; k.list.Add("cp " + cp + " t " + t.ToString("F1") + " at " + k.at.ToString("F0") + "  " + (k.now / 30f).ToString("F2") + " s  worst " + k.bad.ToString("F2") + "  " + k.pos.ToString("F1") + " " + k.note); } k.worst = Mathf.Max(k.worst, k.now); k.now = 0; }
    }
    static void Tick()
    {
        if (SessionState.GetInt("ryugu.play", 0) != me || !Application.isPlaying) { Stop(); return; } if (Game.I == null || Time.frameCount == frame) return; frame = Time.frameCount; t += Time.deltaTime; all += Time.deltaTime; var g = Game.I; SeaWorld.I.Work(Sea.I.under ? g.cam.transform.position : SeaWorld.I.ahead, 8);
        bool end = Web.Sent.Any(s => s.Contains("\"result\"")); if (Web.Sent.Count > 400) Web.Sent.RemoveRange(0, 300);
        if (g.control && !g.director.Cut && Sea.I.under) { frames++; var e = g.cam.transform.position; var b = g.duo.Pos + Vector3.up * 0.3f; float d = g.world.Dist(e), o = g.world.Sweep(b, e, 0.02f); Mark(K[0], d < 0.10f, d, g); Mark(K[1], o < 0.97f, o, g); float q = g.duo.hero[g.duo.Lead].gone; Mark(K[2], q > 0.6f, -q, g); float v = lately.Count < 45 ? 9 : (lately[0] - g.duo.Pos).magnitude; if (g.near != Stage.Near.None || g.corePart >= 0 || g.show.HasValue) lately.Clear(); else { lately.Add(g.duo.Pos); if (lately.Count > 45) lately.RemoveAt(0); } bool slow = !wild && v < 1.2f; if (slow && K[3].now == 0) K[3].note = g.bot != null ? g.bot.Doing : ""; Mark(K[3], slow, v, g); { var ab = b - e; float L = ab.magnitude, u = Mathf.Clamp(Vector3.Dot(g.duo.turtle.pos - e, ab / L), 0, Mathf.Max(0, L - 0.7f)), c = (g.duo.turtle.pos - e - ab / L * u).magnitude; Mark(K[4], c < 0.75f, c, g); } } else { lately.Clear(); foreach (var k in K) Mark(k, false, 0, g); }
        if (end || t > SEC) { cp++; if (!wild || cp > last) { Stop(); return; } Go(); }
    }
}
