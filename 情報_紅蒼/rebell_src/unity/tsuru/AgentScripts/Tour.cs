using System.Collections;
using System.Globalization;
using System.IO;
using System.Text;
using UnityEngine;
using Tsuru;

// 注文（AgentScripts/tour.txt）どおりに動かして、絵と記録をとる。1 枚写すごとに 1 こま進める（前の絵の物が重ならないように）
public static class Tour
{
    static readonly StringBuilder log = new StringBuilder(); static readonly float[] key = new float[12]; static string dir = "Shots/first"; static int W = 1280, H = 720; static int press; static RenderTexture rt; static Texture2D tex;
    static float F(string s, float d = 0) { return float.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out var v) ? v : d; }
    public static string Begin()
    {
        if (!Application.isPlaying) return "not playing"; if (Boot.I == null) return "no boot"; log.Length = 0; press = 0; System.Array.Clear(key, 0, 12); Application.logMessageReceived -= Log; Application.logMessageReceived += Log;
        Host.bot = to => { System.Array.Copy(key, to, 12); to[5] = press; press = 0; }; Host.heard = s => { if (log.Length < 60000) log.Append("ev ").Append(s).Append('\n'); }; Boot.I.StartCoroutine(Run(File.ReadAllLines("AgentScripts/tour.txt"))); return "started " + SystemInfo.graphicsDeviceName;
    }
    static void Log(string c, string s, LogType t) { if (t != LogType.Log && log.Length < 60000) log.Append(t).Append(": ").Append(c).Append('\n').Append(t == LogType.Warning ? "" : s).Append('\n'); }
    static void Shot(string n)
    {
        var c = Boot.I.cam; if (rt == null || rt.width != W || rt.height != H) { rt = new RenderTexture(W, H, 24, RenderTextureFormat.ARGB32) { antiAliasing = 4 }; tex = new Texture2D(W, H, TextureFormat.RGB24, false); }
        c.targetTexture = rt; c.Render(); RenderTexture.active = rt; tex.ReadPixels(new Rect(0, 0, W, H), 0, 0); tex.Apply(); c.targetTexture = null; RenderTexture.active = null; File.WriteAllBytes(dir + "/" + n + ".jpg", tex.EncodeToJPG(88));
        var w = Boot.I.w; log.Append("shot ").Append(n).Append(" hp ").Append(w.hero.hp.ToString("0")).Append(" p ").Append(w.hero.p.x.ToString("0.0")).Append(',').Append(w.hero.p.z.ToString("0.0")).Append(" clip ").Append(w.hero.clip).Append(" count ").Append(w.count).Append(" pc ").Append(w.dir.pc).Append(" drawn ").Append(Boot.I.crowd.drawn).Append(" draws ").Append(Boot.I.crowd.draws).Append('\n'); Keep();
    }
    static void Keep() { File.WriteAllText(dir + "/log.txt", log.ToString()); }
    /// <summary>つまずいても、記録に残して先へ進む</summary>
    static void Do(string json) { try { Boot.I.Call(json); } catch (System.Exception e) { if (log.Length < 60000) log.Append("つまずき: ").Append(json).Append('\n').Append(e).Append('\n'); Keep(); } }
    /// <summary>いちばん近い霊へ寄って、弱 n 回 → 強 をくり返す（写すための、ゆるい自動）</summary>
    static int beat; static void Fight(int lights)
    {
        var w = Boot.I.w; var o = w.crowd.Nearest(w.hero.p, 40, false); key[0] = key[1] = 0; if (o != null) { var d = o.p - w.hero.p; float yaw = Mathf.Atan2(w.cam.look.x - w.cam.pos.x, w.cam.look.z - w.cam.pos.z); float l = Mathf.Sqrt(d.x * d.x + d.z * d.z); if (l > 1.6f) { float a = Mathf.Atan2(d.x, d.z) - yaw; key[0] = Mathf.Sin(a); key[1] = Mathf.Cos(a); } }
        if (beat++ % 14 == 0) press |= (beat / 14) % (lights + 1) == lights ? 2 : 1;
    }
    static IEnumerator Run(string[] L)
    {
        foreach (var raw in L)
        {
            var s = raw.Trim(); if (s.Length == 0 || s[0] == '#') continue; int q = s.IndexOf(' '); string c = q < 0 ? s : s.Substring(0, q), r = q < 0 ? "" : s.Substring(q + 1).Trim(); var a = r.Split(' ');
            switch (c)
            {
                case "out": dir = "Shots/" + r; Directory.CreateDirectory(dir); if (File.Exists(dir + "/log.txt")) File.Delete(dir + "/log.txt"); break;
                case "size": W = (int)F(a[0]); H = (int)F(a[1]); break;
                case "call": Do(r); break;
                case "press": press |= (int)F(r); break;
                case "key": key[(int)F(a[0])] = F(a[1]); break;
                case "step": Do("{\"k\":\"step\",\"n\":" + (int)F(a[0], 1) + ",\"dt\":" + (a.Length > 1 ? a[1] : "0.016667") + "}"); break;
                case "fight": { int n = (int)F(a[0], 60), li = a.Length > 1 ? (int)F(a[1]) : 3; for (int i = 0; i < n; i++) { Fight(li); Do("{\"k\":\"step\",\"n\":1,\"dt\":0.016667}"); if (i % 6 == 5) yield return null; } key[0] = key[1] = 0; break; }
                case "wait": for (int i = 0; i < (int)F(r, 1); i++) yield return null; break;
                case "shot": yield return null; Do("{\"k\":\"step\",\"n\":1,\"dt\":0.0001}"); Shot(a[0]); yield return null; break;
                case "cam": { var t = Boot.I.cam.transform; Boot.I.camOver = a.Length < 6 ? null : new float[] { F(a[0]), F(a[1]), F(a[2]), F(a[3]), F(a[4]), F(a[5]), a.Length > 6 ? F(a[6]) : 45 }; break; }
                case "say": log.Append(r).Append('\n'); break;
            }
        }
        log.Append("END"); File.WriteAllText(dir + "/log.txt", log.ToString()); Application.logMessageReceived -= Log;
    }
}
