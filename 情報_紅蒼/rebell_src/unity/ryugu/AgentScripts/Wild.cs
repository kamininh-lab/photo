using System.Collections.Generic;
using System.IO;
using Ryugu;
using UnityEditor;
using UnityEngine;

// でたらめに泳ぐ遊び手。はさまる・岩にもぐる・道から遠くへ出てもどれない・エラーが出る、を探す（絵は撮らない）
public static class Wild
{
    static StreamWriter log; static int me, cp, frame = -1, errors, sent, saves, last; static double t, all; static float SEC = 45; static System.Random r; static Vector2 stick; static Vector3 look; static float turn, beat, act, swap, up; static Vector3 mark; static float still, worstStill, deepest, farthest, from; static Vector3 stillAt, deepAt, farAt; static bool acting; static int upKey; static float shotAt;
    static float R(float a, float b) { return a + (float)r.NextDouble() * (b - a); }
    public static string Begin()
    {
        if (!Application.isPlaying || Game.I == null) return "not playing"; me = SessionState.GetInt("ryugu.play", 0) + 1; SessionState.SetInt("ryugu.play", me); var o = File.Exists("AgentScripts/wild.txt") ? File.ReadAllText("AgentScripts/wild.txt").Split(' ') : new[] { "1", "7", "45", "7" }; cp = int.Parse(o[0]); last = int.Parse(o[1]); SEC = float.Parse(o[2]); r = new System.Random(int.Parse(o[3])); Directory.CreateDirectory("Shots/wild"); log = new StreamWriter(new FileStream("Shots/wild/log" + me + ".txt", FileMode.Create, FileAccess.Write, FileShare.ReadWrite)) { AutoFlush = true };
        Web.Fake = Drive; Time.captureDeltaTime = 1f / 30; Application.runInBackground = true; Game.I.cam.enabled = false; Web.Sent.Clear(); all = 0; Web.I.Call("{\"c\":\"auto\",\"n\":2,\"v\":1,\"w\":1}"); Go(); Application.logMessageReceived += Logged; EditorApplication.update += Tick; return "wild from cp " + cp + " log" + me;
    }
    static void Go() { Web.Sent.Clear(); sent = 0; saves = 0; errors = 0; t = 0; worstStill = still = 0; deepest = 9; farthest = 0; shotAt = 8; from = -1; Web.I.Call("{\"c\":\"start\",\"n\":" + cp + ",\"s\":\"" + (cp > 5 ? "131071,31,3,0,0,120" : "") + "\"}"); }
    static Controls Drive(float dt)
    {
        var c = new Controls(); turn -= dt; beat -= dt; act -= dt; swap -= dt; up -= dt; if (turn <= 0) { turn = R(0.4f, 3.5f); float a = R(0, 6.283f); stick = r.NextDouble() < 0.6 ? new Vector2(R(-0.4f, 0.4f), 1) : new Vector2(Mathf.Cos(a), Mathf.Sin(a)); look = new Vector3(R(-1.6f, 1.6f), R(-0.7f, 0.7f), 0) * (r.NextDouble() < 0.5 ? 1 : 0); acting = r.NextDouble() < 0.3; }
        if (up <= 0) { up = R(0.5f, 2.5f); upKey = r.Next(5); } c.stick = stick; c.look = look * dt; if (upKey == 0) c.hold |= 1 << (int)Key.Up; if (upKey == 1) c.hold |= 1 << (int)Key.Down; if (beat <= 0) { beat = R(0.2f, 1.6f); c.hit |= 1 << (int)Key.Stroke; } if (acting) { c.hold |= 1 << (int)Key.Act; if (act <= 0) { act = R(0.3f, 1.5f); c.hit |= 1 << (int)Key.Act; } } if (swap <= 0) { swap = R(1, 9); c.hit |= 1 << (int)Key.Swap; } return c;
    }
    static void Logged(string m, string st, LogType k) { if (k == LogType.Error || k == LogType.Exception || k == LogType.Assert) { if (errors++ < 6) log?.WriteLine("!! " + m + " | " + st.Replace('\n', '|')); } }
    static void Shoot(Camera cam, int w, int h, string file) { var rt = new RenderTexture(w, h, 24, RenderTextureFormat.ARGB32) { antiAliasing = 4 }; var was = cam.targetTexture; cam.targetTexture = rt; cam.Render(); RenderTexture.active = rt; var t2 = new Texture2D(w, h, TextureFormat.RGB24, false); t2.ReadPixels(new Rect(0, 0, w, h), 0, 0); t2.Apply(); cam.targetTexture = was; RenderTexture.active = null; File.WriteAllBytes(file, t2.EncodeToPNG()); Object.DestroyImmediate(t2); rt.Release(); Object.DestroyImmediate(rt); }
    static void Stop() { EditorApplication.update -= Tick; Application.logMessageReceived -= Logged; Web.Fake = null; Time.captureDeltaTime = 0; if (Game.I != null) Game.I.cam.enabled = true; log?.Dispose(); log = null; }
    static void Tick()
    {
        if (SessionState.GetInt("ryugu.play", 0) != me || !Application.isPlaying) { Stop(); return; } if (Game.I == null || Time.frameCount == frame) return; frame = Time.frameCount; t += Time.deltaTime; all += Time.deltaTime; var g = Game.I; SeaWorld.I.Work(Sea.I.under ? g.cam.transform.position : SeaWorld.I.ahead, 8);
        for (; sent < Web.Sent.Count; sent++) { var s = Web.Sent[sent]; if (s.Contains("\"saved\"")) saves++; if (s.Contains("\"talk\"") || s.Contains("\"saved\"") || s.Contains("\"result\"") || s.Contains("\"free\"") || s.Contains("\"save\"")) log.WriteLine("   " + t.ToString("F1") + " >> " + s); if (s.Contains("\"result\"")) { t = SEC + 1; break; } }
        if (g.control && !g.director.Cut) { var p = g.duo.Pos; if (from < 0) from = g.At; float d = g.world.Dist(p); if (d < deepest) { deepest = d; deepAt = p; } float s = g.route.Nearest(p, g.At), off = (g.route.At(s) - p).magnitude - g.route.Radius(s); if (off > farthest) { farthest = off; farAt = p; } if (off > shotAt) { shotAt = off + 4; Shoot(g.cam, 960, 540, "Shots/wild/m" + me + "_cp" + cp + "_off" + off.ToString("F0") + ".png"); } if ((p - mark).magnitude > 0.7f) { mark = p; still = 0; } else { still += Time.deltaTime; if (still > worstStill) { worstStill = still; stillAt = p; } } if (float.IsNaN(p.x)) { log.WriteLine("NaN position"); t = SEC + 1; } } else still = 0;
        if (t > SEC) { log.WriteLine("cp " + cp + "  from " + from.ToString("F0") + " to " + g.At.ToString("F0") + "  saved " + saves + "  errors " + errors + "  rock distance min " + deepest.ToString("F2") + " " + deepAt.ToString("F1") + "  outside the route by " + farthest.ToString("F1") + " " + farAt.ToString("F1") + "  stood still " + worstStill.ToString("F1") + " s " + stillAt.ToString("F1") + "  scene " + g.Scene + " wreck " + g.wreck.step); cp++; if (cp > last) { log.WriteLine("END " + all.ToString("F0")); Stop(); return; } Go(); }
    }
}
