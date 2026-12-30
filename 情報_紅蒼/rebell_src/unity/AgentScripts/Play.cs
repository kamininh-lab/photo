using System.Collections.Generic;
using System.IO;
using System.Linq;
using Ryugu;
using UnityEditor;
using UnityEngine;

// 自動の遊び手で、はじめから（または途中から）遊ばせて、記録と写真を残す。遊びの画面（Play）に入ってから呼ぶ
//   AgentScripts/play.txt … 1 行に 1 つ「名前 値」: cp 始める場所 / every 何秒ごとに写すか / fps 1 秒のコマ数 / limit 何秒で打ち切るか / skill うまさ / box 0 か 1 / out 書き出すフォルダー / at 道の何 m へ飛ぶか / manual 1 = 遊び手なし
public static class Play
{
    static StreamWriter log; static float nextShot, nextLog, limit, every; static int sent, n, errors; static double t; static string dir; static bool done; static int me; static Dictionary<string, string> cf; static readonly List<string> want = new List<string>();
    static string V(string k, string d) { return cf.TryGetValue(k, out var v) ? v : d; } static float F(string k, float d) { return float.Parse(V(k, d.ToString()), System.Globalization.CultureInfo.InvariantCulture); }
    public static string Begin()
    {
        if (!Application.isPlaying || Game.I == null) return "not playing"; me = SessionState.GetInt("ryugu.play", 0) + 1; SessionState.SetInt("ryugu.play", me); Stop(); cf = File.ReadAllLines("AgentScripts/play.txt").Select(x => x.Trim()).Where(x => x.Length > 0 && x[0] != '#').Select(x => x.Split(new[] { ' ' }, 2)).ToDictionary(x => x[0], x => x.Length > 1 ? x[1].Trim() : "");
        dir = "Shots/" + V("out", "play"); Directory.CreateDirectory(dir); foreach (var f in Directory.GetFiles(dir, "*.png")) File.Delete(f); log = new StreamWriter(new FileStream(dir + "/log" + me + ".txt", FileMode.Create, FileAccess.Write, FileShare.ReadWrite)) { AutoFlush = true }; every = F("every", 10); limit = F("limit", 60); t = 0; n = 0; errors = 0; nextShot = F("from", 0.05f); nextLog = 0; done = false; Web.Sent.Clear(); sent = seen = gone = close = 0; wasOff = wasClose = false; Time.captureDeltaTime = 1f / F("fps", 30); Application.runInBackground = true; Game.I.cam.enabled = V("live", "0") == "1";
        if (V("manual", "0") == "0") Web.I.Call("{\"c\":\"auto\",\"n\":1,\"v\":" + V("skill", "1") + ",\"w\":" + V("box", "0") + "}"); Web.I.Call("{\"c\":\"start\",\"n\":" + V("cp", "0") + ",\"s\":\"" + V("state", "") + "\"}"); if (cf.ContainsKey("at")) Web.I.Call("{\"c\":\"at\",\"v\":" + cf["at"] + "}"); Application.logMessageReceived += Logged; EditorApplication.update += Tick; return "started cp " + V("cp", "0") + " log" + me;
    }
    public static string End() { SessionState.SetInt("ryugu.play", SessionState.GetInt("ryugu.play", 0) + 1); return "asked to stop"; }
    public static string Stop() { EditorApplication.update -= Tick; Application.logMessageReceived -= Logged; if (log != null) { log.Dispose(); log = null; } Time.captureDeltaTime = 0; if (Game.I != null) Game.I.cam.enabled = true; return "stopped at " + t.ToString("F1") + " s, pictures " + n + ", errors " + errors; }
    public static string State() { return (done ? "END " : "RUN ") + t.ToString("F1") + " s, pictures " + n + ", errors " + errors + ", frame " + Time.frameCount; }
    static void Logged(string m, string st, LogType k) { if (k == LogType.Error || k == LogType.Exception || k == LogType.Assert) { if (errors++ < 12) log?.WriteLine("!! " + m + " @ " + st.Split('\n').FirstOrDefault(x => x.Contains("Ryugu")) + " | " + st.Replace('\n', '|')); } }
    static string Name(Hero h) { return h.Motion; }
    static int frame = -1, seen, gone, close; static bool wasOff, wasClose;
    static void Tick()
    {
        if (SessionState.GetInt("ryugu.play", 0) != me || !Application.isPlaying) { Stop(); done = true; return; } if (done || !Application.isPlaying || Game.I == null || Time.frameCount == frame) return; frame = Time.frameCount; t += Time.deltaTime; var g = Game.I; if (g.bot != null) g.bot.want = (int)F("enter", -1); if (!g.cam.enabled) SeaWorld.I.Work(Sea.I.under ? g.cam.transform.position : SeaWorld.I.ahead, 8);
        for (; sent < Web.Sent.Count; sent++) { var s = Web.Sent[sent]; if (s.Contains("\"stroke\"")) continue; log.WriteLine(t.ToString("F1") + " >> " + s); if (s.Contains("\"talk\"") || s.Contains("\"title\"") || s.Contains("\"ask\"")) if (t > F("from", 0)) nextShot = Mathf.Min(nextShot, (float)t + 1.6f); if (s.Contains("\"result\"")) { done = true; } }
        { var vp = g.cam.WorldToViewportPoint(g.duo.Pos); bool off = vp.z < 0 || vp.x < 0.05f || vp.x > 0.95f || vp.y < 0.08f || vp.y > 0.95f; if (!g.director.Cut) { seen++; if (off) { gone++; if (!wasOff) log.WriteLine(t.ToString("F1") + " OUT " + vp.ToString("F2") + " pitch " + g.rig.pitch.ToString("F0")); } wasOff = off; float gap = (g.duo.hero[0].HeadPos - g.duo.hero[1].HeadPos).magnitude; if (gap < 0.55f) { close++; if (!wasClose) log.WriteLine(t.ToString("F1") + " CLOSE " + gap.ToString("F2") + " " + g.duo.rest); } wasClose = gap < 0.55f; } }
        if (F("trace", 0) > 0 && t >= F("from", 0)) { var T0 = g.duo.turtle; log.WriteLine("TT " + t.ToString("F2") + " tur " + (T0.pos - g.palace.boxAt).ToString("F2") + " vel " + T0.vel.ToString("F2") + " eye " + (g.cam.transform.position - g.palace.boxAt).ToString("F2") + " lead " + (g.duo.Pos - g.palace.boxAt).ToString("F2") + " wait " + (T0.waitAt - g.palace.boxAt).ToString("F2") + " see " + T0.see + " free " + g.level.world.Dist(T0.pos).ToString("F2")); }
        if (t >= nextLog) { nextLog = (float)t + 1; var d = g.duo; log.WriteLine(t.ToString("F1") + " at " + g.At.ToString("F1") + " sc " + g.Scene + " lead " + d.Lead + " br " + d.pair.Of(0).Level.ToString("F2") + "/" + d.pair.Of(1).Level.ToString("F2") + " v " + d.Vel.magnitude.ToString("F1") + " p " + d.Pos.ToString("F1") + " tur " + (d.turtle.pos - d.Pos).magnitude.ToString("F1") + " " + d.turtle.mode + " " + (g.bot != null ? g.bot.Doing : "-") + " near " + g.near + " " + g.part.ToString("F2") + " wr " + g.wreck.step + " talk " + g.director.Talk + " cut " + g.director.Cut + " ctl " + g.control + " rocks " + SeaWorld.I.rocks.Missing(g.cam.transform.position, 40) + " m " + Name(d.hero[0]) + "," + Name(d.hero[1])); }
        if (t >= nextShot) { nextShot = (float)t + every; Shoot(g.cam, 960, 540, dir + "/" + n.ToString("000") + "_" + t.ToString("F0") + "s_at" + g.At.ToString("F0") + ".png"); n++; } if (t > limit) { log.WriteLine("LIMIT"); done = true; } if (done) { log.WriteLine("FRAMES " + seen + " lead out of view " + gone + " heads touching " + close); log.WriteLine("END " + t.ToString("F1") + " rocks " + SeaWorld.I.rocks.Made + " points " + SeaWorld.I.rocks.Points + " mesh MB " + (UnityEngine.Profiling.Profiler.GetTotalAllocatedMemoryLong() / 1048576)); Stop(); }
    }
    static void Shoot(Camera cam, int w, int h, string file) { var rt = new RenderTexture(w, h, 24, RenderTextureFormat.ARGB32) { antiAliasing = 4 }; var was = cam.targetTexture; float a = cam.aspect; cam.targetTexture = rt; cam.Render(); RenderTexture.active = rt; var t2 = new Texture2D(w, h, TextureFormat.RGB24, false); t2.ReadPixels(new Rect(0, 0, w, h), 0, 0); t2.Apply(); cam.targetTexture = was; RenderTexture.active = null; File.WriteAllBytes(file, t2.EncodeToPNG()); Object.DestroyImmediate(t2); rt.Release(); Object.DestroyImmediate(rt); }
}
