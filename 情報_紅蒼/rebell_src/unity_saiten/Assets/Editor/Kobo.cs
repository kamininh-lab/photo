using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using Saiten;
using UnityEditor;
using UnityEditor.Media;
using UnityEditor.SceneManagement;
using UnityEngine;

/// <summary>
/// 工房：騎兵と浜を、Unity の画面（Scene）の中で、1 つずつ組み立てて見せる。命令は、プロジェクトの Kobo/cmd.json を読む（置きかえると、つぎの仕事が始まる）。
/// ふつうに見たい時は、メニュー「真夜中の採点 → 工房 → はじめから組み立てる」
/// </summary>
[InitializeOnLoad]
public static class Kobo
{
    static readonly string D = Path.Combine(Directory.GetCurrentDirectory(), "Kobo"); static double last, look, stateT; static DateTime seen; static List<Js> ops = new List<Js>(); static int at; static float t, time; static string id = "", now = "", komaOf = ""; static KyoView kv; static UmiView uv; static Kyohei kyo; static Vector3[] home; static float[] when, spin; static float toru; static int koma; static readonly StringBuilder log = new StringBuilder(); static string fuda = "", sub = ""; static float fudaT; static Camera me; static Vector3 e0, a0; static float f0; static bool began; static float fps = 30; static Ugoki ug; static double hima, rep; static Atari ata; static Otoko oto; static OtokoView ov; static Te te; static Vector3 miAt; static bool miOn; static Js miO; static float miT; static Shirube shi;
    static Kobo() { last = EditorApplication.timeSinceStartup; EditorApplication.update += Tick; SceneView.duringSceneGui += Gui; Application.logMessageReceived += (m, s, k) => { if (log.Length < 60000) log.Append('[').Append(k).Append("] ").Append(m).Append('\n').Append(k == LogType.Exception || k == LogType.Error ? s + "\n" : ""); }; id = SessionState.GetString("Kobo.id", ""); AssemblyReloadEvents.beforeAssemblyReload += Tojiru; EditorApplication.playModeStateChanged += c => { if (c == PlayModeStateChange.ExitingPlayMode) { toruA = 0; TojiruA(); } }; }

    [MenuItem("真夜中の採点/工房/はじめから組み立てる")] public static void Hajime() { Run("{\"id\":\"menu" + DateTime.Now.Ticks + "\",\"ops\":[{\"k\":\"atarashi\"},{\"k\":\"me\",\"e\":[62,8,140],\"a\":[0,40,0],\"sec\":0.1},{\"k\":\"kumi\",\"sec\":0.35}]}"); }
    [MenuItem("真夜中の採点/工房/組み上がった姿を見る")] public static void Sugata() { Run("{\"id\":\"menu" + DateTime.Now.Ticks + "\",\"ops\":[{\"k\":\"atarashi\"},{\"k\":\"zen\"},{\"k\":\"me\",\"e\":[62,8,150],\"a\":[0,58,0],\"sec\":0.1}]}"); }
    static void Run(string s) { var j = Js.Parse(s); id = j.S("id"); SessionState.SetString("Kobo.id", id); ops.Clear(); var a = j["ops"]; for (int i = 0; i < a.Count; i++) ops.Add(a[i]); at = 0; t = 0; began = false; Kaki("はじめ " + id + " 仕事 " + ops.Count); }

    static void Tick()
    {
        double n = EditorApplication.timeSinceStartup; float dt = Mathf.Clamp((float)(n - last), 0, 0.1f); if (n - last < 1 / 72.0) return; last = n; fps = Mathf.Lerp(fps, 1 / Mathf.Max(dt, 1e-3f), 0.05f); if (EditorApplication.isCompiling || EditorApplication.isUpdating) { State(n, "compile"); return; }
        if (n - look > 0.5) { look = n; try { var f = Path.Combine(D, "cmd.json"); if (File.Exists(f)) { var w = File.GetLastWriteTimeUtc(f); if (w != seen) { var s = File.ReadAllText(f); var j = Js.Parse(s); if (j.S("id") != "") { seen = w; if (j.S("id") != id) Run(s); } } } } catch (Exception e) { Kaki("命令が読めない " + e.Message); } }
        float h = toru > 0 ? 1 / toru : dt; time += h; if (at < ops.Count) { try { t += h; if (Do(ops[at])) { at++; t = 0; began = false; if (at >= ops.Count) Kaki("おわり " + id); } } catch (Exception e) { Kaki("だめ " + ops[at].S("k") + " " + e); at++; t = 0; began = false; } }
        if (at < ops.Count) hima = n; bool nemu = n - hima > 20 && n - rep < 0.25;     // 仕事が無い時は、画面の描きなおしを減らす（ほかの仕事のじゃまをしない）
        if (kv != null && kv.root != null && !EditorApplication.isPlaying && !nemu) { rep = n; Yoru.Tick(h); Yoru.Set(time); Kumu(); Aruku(h); SceneView.RepaintAll(); if (toru > 0 && at < ops.Count) Utsusu("", 1280, 720); }
        if (toruA > 0 && EditorApplication.isPlaying && Boot.I != null && Boot.I.b != null) try { KomaA(); } catch (Exception e) { Kaki("写せない " + e); toruA = 0; TojiruA(); }
        State(n, "ok");
    }
    static void State(double n, string s) { if (n - stateT < 1) return; stateT = n; try { Directory.CreateDirectory(D); File.WriteAllText(Path.Combine(D, "state.json"), "{\"s\":\"" + s + "\",\"id\":\"" + id + "\",\"at\":" + at + ",\"of\":" + ops.Count + ",\"t\":" + t.ToString("0.0") + ",\"now\":\"" + now + "\",\"fps\":" + fps.ToString("0") + ",\"koma\":" + koma + ",\"play\":" + (EditorApplication.isPlaying ? 1 : 0) + ",\"asobi\":\"" + (Boot.I != null && Boot.I.b != null ? Boot.I.b.ex.dan + " " + Boot.I.b.w.yoyu + " " + Boot.I.b.w.o.j + " " + Boot.I.b.w.jikan.ToString("0") + (Boot.I.b.ex.owatta ? " owari" : "") : "") + "\",\"bad\":" + (EditorUtility.scriptCompilationFailed ? 1 : 0) + ",\"time\":\"" + DateTime.Now.ToString("HH:mm:ss") + "\"}"); if (log.Length > 0) { File.AppendAllText(Path.Combine(D, "log.txt"), log.ToString()); log.Length = 0; } } catch (Exception) { } }
    static void Kaki(string s) { log.Append("― ").Append(DateTime.Now.ToString("HH:mm:ss ")).Append(s).Append('\n'); }
    static Vector3 V(Js a) { return new Vector3(a[0].Num, a[1].Num, a[2].Num); }
    static Shader Sh(string n) { foreach (var g in AssetDatabase.FindAssets("t:Shader", new[] { "Assets/Saiten/Shaders" })) { var s = AssetDatabase.LoadAssetAtPath<Shader>(AssetDatabase.GUIDToAssetPath(g)); if (s != null && s.name == n) return s; } return Shader.Find(n); }

    /// <summary>1 つの仕事。終わったら true</summary>
    static bool Do(Js o)
    {
        string k = o.S("k"); float sec = o.F("sec", 1); now = k; switch (k)
        {
            case "atarashi": Atarashi(o); return true;                                             // 何もない所から
            case "umi": if (uv != null) uv.root.SetActive(o.F("on", 1) > 0.5f); return true;         // 浜と海
            case "zen": if (home != null) for (int i = 0; i < when.Length; i++) when[i] = time - 9; return true;
            case "kumi":                                                                            // 部品を from から to まで、順に
            {
                int a = o.I("from"), b = o.Has("to") ? o.I("to") : kyo.parts.Count - 1; b = Mathf.Min(b, kyo.parts.Count - 1); if (!began) { began = true; for (int i = a; i <= b; i++) when[i] = time + (i - a) * sec; }
                for (int i = a; i <= b; i++) if (time >= when[i] && time < when[i] + sec && kyo.parts[i].fuda != "") { fuda = kyo.parts[i].fuda; sub = (i + 1) + " / " + kyo.parts.Count + "　" + kyo.parts[i].name; fudaT = time + 3; } if (o.B("oi")) Oi(Mathf.Clamp(a + (int)((time - when[a]) / Mathf.Max(sec, 1e-3f)), a, b), o); return time > when[b] + 0.9f;
            }
            case "me": miO = null; { var sv = SceneView.lastActiveSceneView; if (sv == null) return true; Vector3 of = Of(o), e1 = V(o["e"]) + of, a1 = V(o["a"]) + of; float f1 = o.F("f", 50); if (!began) { began = true; Ima(sv); } float u = Mathf.SmoothStep(0, 1, sec <= 0 ? 1 : t / sec); Mado(sv, Vector3.Lerp(e0, e1, u), Vector3.Lerp(a0, a1, u), Mathf.Lerp(f0, f1, u)); return t >= sec; }
            case "mawaru": miO = null; { var sv = SceneView.lastActiveSceneView; if (sv == null) return true; var a1 = V(o["a"]) + Of(o); float y = (o.F("y0") + (o.F("y1") - o.F("y0")) * Mathf.SmoothStep(0, 1, t / sec)) * Mathf.Deg2Rad, r = Mathf.Lerp(o.F("r0", 150), o.F("r1", 150), t / sec), hh = Mathf.Lerp(o.F("h0", 20), o.F("h1", 20), t / sec); Mado(sv, a1 + new Vector3(Mathf.Sin(y) * r, 0, Mathf.Cos(y) * r) + Vector3.up * (hh - a1.y), a1, o.F("f", 50)); return t >= sec; }
            case "matsu": return t >= sec;
            case "oku": ug = new Ugoki(); ug.Oku(new V3(o.F("x"), 0, o.F("z")), o.F("y")); return true;       // 動く騎兵にする
            case "aruke": if (ug != null) ug.Aruke(o.F("v")); return true;
            case "yare": if (ug != null) { var q = o.Has("p") ? o["p"].V : V3.zero; if (o.B("oi")) q += ug.pos; ug.Yare((Ugoki.Waza)Enum.Parse(typeof(Ugoki.Waza), o.S("w")), o.I("i"), q, o.F("n")); } return true;
            // ---- 採点する人（？？？） ----
            case "hito": { if (ug == null) { ug = new Ugoki(); ug.Oku(V3.zero, 0); } if (ata == null || ata.u != ug) ata = new Atari(ug, kyo); if (oto == null || oto.u != ug) { oto = new Otoko(ug, ata); if (ov != null) ov.Release(); ov = null; } if (ov == null) ov = new OtokoView(oto, Sh("Saiten/Hero")); te = default; ata.sou = Atari.SOTO | Atari.SHIMA; var q = new V3(o.F("x"), o.F("y"), o.F("z")); if (o.B("oi")) q += ug.pos; oto.Oku(q, o.F("yaw") * Mathf.Deg2Rad, o.Has("j") ? (Otoko.J)Enum.Parse(typeof(Otoko.J), o.S("j")) : Otoko.J.Tatsu); if (q.y < 0.5f) oto.p.y = Shima.Take(q.x, q.z); ov.s.Reset(); ov.Tick(1 / 60f); return true; }
            case "te": te.x = o.F("x"); te.y = o.F("y"); te.camYaw = o.F("cam") * Mathf.Deg2Rad; { var f = o.S("f"); te.tobu = f.IndexOf('t') >= 0 || f.IndexOf('T') >= 0; te.tobuJ = f.IndexOf('T') >= 0; te.nigi = f.IndexOf('n') >= 0 || f.IndexOf('N') >= 0; te.nigiJ = f.IndexOf('N') >= 0; te.uke = f.IndexOf('u') >= 0; } return true;
            case "tsuka": if (oto != null) { bool ok = oto.Tsukamaru(oto.p + V3.up * 1.0f, o.F("rad", 2.5f), o["d"].V, -0.6f, true); if (!ok) Kaki("つかめない " + oto.p); ov.s.Reset(); } return true;
            case "nage": if (oto != null) { oto.nageT = 0; oto.nageP = o["p"].V; oto.busou = 0; } return true;
            case "tsuku": if (oto != null) oto.HajimeTsuku(o["d"].V, o.F("len", 0.5f)); return true;
            case "clip": if (oto != null) { oto.Set(Otoko.J.Engi); ov.s.engi = o.S("id"); ov.s.engiRate = o.F("rate", 1); } return true;
            case "kaoiro": if (ov != null) ov.s.kaoE = o.S("id"); return true;
            case "kesu": if (ov != null) ov.Release(); ov = null; oto = null; return true;
            case "miru": if (!began) { began = true; if (!o.B("tsugi")) miOn = false; miO = o; miT = 0; } return o.B("nagara") || t >= sec;      // 人を追うカメラ（nagara = 動かしながら、つぎの仕事へ）
            case "michi": if (oto == null) return true; if (!began) { began = true; if (shi == null || shi.o != oto) shi = new Shirube(oto); shi.Iku((int)(Kyohei.B)Enum.Parse(typeof(Kyohei.B), o.S("b")), o["p"].V, o.F("r", 1)); } if (!shi.on || t > o.F("max", 20) || oto.j == Otoko.J.Ochita) { if (shi.on) Kaki("道が切れた " + o.S("b") + " " + oto.p + " " + oto.j); shi.on = false; te = default; return true; } return false;
            case "kuchi": if (ug != null) { ug.tobiraTo = o.F("to"); ug.hashigoTo = o.F("ha"); if (o.B("sugu")) { ug.tobira = ug.tobiraTo; ug.hashigo = ug.hashigoTo; } } return true;
            case "tomaru": ug = null; if (ov != null) ov.Release(); ov = null; oto = null; ata = null; for (int i = 0; i < kv.hone.Length; i++) { kv.hone[i].localRotation = Quaternion.identity; int p = (int)Kyohei.Par[i]; kv.hone[i].localPosition = i == 0 ? Vector3.zero : KyoView.U(Kyohei.Rest[i] - Kyohei.Rest[p]); } return true;
            case "iu": fuda = o.S("s"); sub = o.S("sub"); fudaT = time + sec; return true;
            case "toru": toru = o.F("fps"); komaOf = o.Has("name") ? o.S("name") : "k"; if (toru <= 0) Tojiru(); return true;
            case "utsusu": Utsusu(Path.Combine(D, o.S("name") + ".jpg"), o.I("w", 1600), o.I("h", 900)); return true;
            case "yomu": AssetDatabase.Refresh(); return true;
            case "ba": if (!EditorApplication.isPlaying) EditorSceneManager.OpenScene(Builder.SCENE); return true;
            case "asobu": Owari(); EditorApplication.isPlaying = o.F("on", 1) > 0.5f; return true;
            case "kaku": Owari(); Kaki(Builder.Run(o.B("quick"))); return true;
            case "game": ScreenCapture.CaptureScreenshot(Path.Combine(D, o.S("name") + ".png")); return true;
            case "tojiru": Owari(); return true;
            // ---- ▶ で動いている、本物の遊び ----
            case "gamen": { var gw = EditorWindow.GetWindow(typeof(EditorWindow).Assembly.GetType("UnityEditor.GameView")); gw.Focus(); gw.maximized = o.F("on", 1) > 0.5f; return true; }     // Game の画面を大きく
            case "yobu": if (Boot.I == null || Boot.I.b == null) return t > 60; Boot.I.Call(o.S("s")); return true;
            case "made": { if (Boot.I == null || Boot.I.b == null) return t > 60; var w = Boot.I.b.w; if (!began) { began = true; made0 = w.time; } return t > o.F("max", 900) || w.ex.dan >= o.I("dan") && (!o.B("owari") || w.ex.owatta) && w.time - made0 >= o.F("byou"); }
            case "toruA": if (o.F("fps") > 0 && (Boot.I == null || Boot.I.b == null)) return t > 60; toruA = o.F("fps"); if (toruA > 0) { naA = o.S("name"); wA = o.I("w", 1280); } else TojiruA(); return true;
        }
        Kaki("知らない仕事 " + k); return true;
    }
    static UnityEditor.Media.MediaEncoder enc; static string encN = "", jimaku;
    /// <summary>動画へ 1 コマ足す。名が変わったら、前のを閉じて、新しく始める</summary>
    static void Douga(string name, Texture2D x, float f)
    {
        if (encN != name) { Tojiru(); Directory.CreateDirectory(Path.Combine(D, "koma")); enc = new UnityEditor.Media.MediaEncoder(Path.Combine(D, "koma", name + ".mp4"), new VideoTrackEncoderAttributes(new H264EncoderAttributes { gopSize = 30, numConsecutiveBFrames = 2, profile = VideoEncodingProfile.H264High }) { frameRate = new MediaRational(Mathf.RoundToInt(f)), width = (uint)x.width, height = (uint)x.height, includeAlpha = false, targetBitRate = 9000000 }); encN = name; koma = 0; jimaku = null; File.WriteAllText(Path.Combine(D, "koma", name + ".tsv"), ""); } enc.AddFrame(x); { var c = !EditorApplication.isPlaying && time <= fudaT ? fuda + "\t" + sub : ""; if (c != jimaku) { jimaku = c; File.AppendAllText(Path.Combine(D, "koma", name + ".tsv"), koma + "\t" + c + "\n"); } } koma++;
    }
    static void Tojiru() { if (enc != null) { enc.Dispose(); Kaki("動画を閉じた " + encN + " " + koma); } enc = null; encN = ""; }
    static float toruA, made0;
    static StreamWriter jsA; static string naA = ""; static int wA = 1280, cA; static RenderTexture rtA, qA; static Texture2D xA; static readonly StringBuilder sayA = new StringBuilder(); static readonly float[] hudA = new float[56];
    /// <summary>遊びを 1 コマずつ進めながら写す。Unity の窓がたたまれていても写り、機械が重くても、こまは欠けない。字幕は入れない（ページの画面と音は、あとから重ねる）</summary>
    static void KomaA()
    {
        var bt = Boot.I; var ci = System.Globalization.CultureInfo.InvariantCulture; if (jsA == null)
        {
            Directory.CreateDirectory(Path.Combine(D, "koma")); jsA = new StreamWriter(Path.Combine(D, "koma", naA + ".jsonl"), false, new UTF8Encoding(false)); cA = 0; sayA.Length = 0; bt.manual = true; bt.Call("{\"k\":\"quality\",\"v\":1}"); Host.heard = m => { if (m.Length > 2) { if (sayA.Length > 0) sayA.Append(','); sayA.Append(m, 1, m.Length - 2); } }; Host.hudKiku = a => Array.Copy(a, hudA, 56);
            int W = wA * 3 / 2, H = wA * 9 / 16; rtA = new RenderTexture(W, W * 9 / 16, 24, RenderTextureFormat.ARGB32) { hideFlags = HideFlags.HideAndDontSave, filterMode = FilterMode.Bilinear }; qA = new RenderTexture(wA, H, 0, RenderTextureFormat.ARGB32) { hideFlags = HideFlags.HideAndDontSave }; xA = new Texture2D(wA, H, TextureFormat.RGBA32, false) { hideFlags = HideFlags.HideAndDontSave }; Kaki("写しはじめ " + naA + " " + W + " → " + wA + "x" + H);
        }
        var cam = bt.cam; cam.aspect = 16f / 9; bt.Call("{\"k\":\"step\",\"n\":" + Mathf.Max(1, Mathf.RoundToInt(60 / toruA)) + ",\"dt\":0.0166667}");
        jsA.Write("{\"t\":"); jsA.Write((cA++ / toruA).ToString("0.###", ci)); jsA.Write(",\"h\":["); for (int i = 0; i < 56; i++) { if (i > 0) jsA.Write(','); jsA.Write((float.IsNaN(hudA[i]) || float.IsInfinity(hudA[i]) ? 0 : hudA[i]).ToString("0.####", ci)); } jsA.Write("],\"s\":["); jsA.Write(sayA.ToString()); jsA.Write("]}\n"); sayA.Length = 0;
        var ot = cam.targetTexture; cam.targetTexture = rtA; cam.Render(); cam.targetTexture = ot; Graphics.Blit(rtA, qA); var old = RenderTexture.active; RenderTexture.active = qA; xA.ReadPixels(new Rect(0, 0, qA.width, qA.height), 0, 0); xA.Apply(); RenderTexture.active = old; Douga(naA, xA, toruA);
    }
    static void TojiruA() { if (jsA == null) return; jsA.Dispose(); jsA = null; Host.heard = null; Host.hudKiku = null; if (Boot.I != null) { Boot.I.manual = false; Boot.I.cam.ResetAspect(); } Tojiru(); if (rtA != null) rtA.Release(); if (qA != null) qA.Release(); Kaki("写しおわり " + naA + " " + cA); }
    static Vector3 Of(Js o) { return o.B("oi") && ug != null ? new Vector3(ug.pos.x, 0, ug.pos.z) : Vector3.zero; }
    static void Aruku(float h)
    {
        if (ug == null) return; int n = Mathf.Clamp(Mathf.CeilToInt(h * 60 - 0.01f), 1, 8); for (int i = 0; i < n; i++) { ug.Tsuzuki(); ug.Tick(h / n); if (oto != null) { if (shi != null && shi.o == oto && (shi.on || oto.u.yure > 0.2f && shi.shigamu)) te = shi.Te(h / n); oto.Tick(ref te, h / n); te.tobuJ = te.nigiJ = te.tsukuJ = te.nageJ = false; foreach (var e in oto.koto) if (e.k == "chakuchi" || e.k == "chakuchi_o") { if (oto.umi) Yoru.Hamon(KyoView.U(oto.p), 0.16f); } else if (e.k == "ochita") Kaki("海へ落ちた " + oto.p); oto.koto.Clear(); ov.s.Tick(h / n); } }
        kv.Sugata(ug); if (ov != null) { ov.Utsusu(); var sv = SceneView.lastActiveSceneView; if (sv != null) { if (miO != null) { miT += h; Miru(sv, miO, miT); } if (sv.camera != null) Yoru.Fuchi(sv.camera); } } Kageboshi.mid = new Vector3(ug.pos.x, 52, ug.pos.z + 6); foreach (var e in ug.koto) if (e.k <= 4 && e.k != 3 || e.k == 8) Yoru.Hamon(KyoView.U(e.p), e.k == 0 ? 0.6f * e.v : 1.4f); ug.koto.Clear();
    }
    static void Miru(SceneView sv, Js o, float t)
    {
        float sec = o.F("sec", 1), u = Mathf.SmoothStep(0, 1, sec <= 0 ? 1 : t / sec), dd = Mathf.Lerp(o.F("d0", 6), o.F("d1", o.F("d0", 6)), u), ya = Mathf.Lerp(o.F("y0"), o.F("y1", o.F("y0")), u) * Mathf.Deg2Rad, pi = Mathf.Lerp(o.F("p0", 10), o.F("p1", o.F("p0", 10)), u) * Mathf.Deg2Rad; var c = KyoView.U(oto.j == Otoko.J.Noboru ? oto.cTen + oto.cN * 0.4f : oto.p + V3.up * 1.0f) + Vector3.up * o.F("dy", 0.2f);
        miAt = miOn ? Vector3.Lerp(miAt, c, 0.16f) : c; miOn = true; var e = miAt + new Vector3(Mathf.Sin(ya) * Mathf.Cos(pi), Mathf.Sin(pi), Mathf.Cos(ya) * Mathf.Cos(pi)) * dd; if (e.y < 0.9f) e.y = 0.9f; Mado(sv, e, miAt + Vector3.up * Mathf.Lerp(o.F("u0"), o.F("u1", o.F("u0")), u), o.F("f", 45));
    }
    static void Owari() { miO = null; shi = null; ug = null; if (ov != null) ov.Release(); ov = null; oto = null; ata = null; Kageboshi.mid = new Vector3(0, 52, 6); if (kv != null && kv.root != null) UnityEngine.Object.DestroyImmediate(kv.root); if (uv != null && uv.root != null) UnityEngine.Object.DestroyImmediate(uv.root); foreach (var n in new[] { "巨大騎兵_試作一号", "与論の西の浜", "工房のカメラ" }) for (var g = GameObject.Find(n); g != null; g = GameObject.Find(n)) UnityEngine.Object.DestroyImmediate(g); kv = null; uv = null; me = null; Kageboshi.r.Clear(); }
    static void Atarashi(Js o)
    {
        if (EditorApplication.isPlaying) { Kaki("遊びの最中は、工房を開けない"); return; } Owari(); if (!o.B("ba")) EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single); kyo = new Kyohei(); var mon = new Texture2D(2, 2, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, hideFlags = HideFlags.HideAndDontSave }; mon.LoadImage(File.ReadAllBytes(Path.Combine(Directory.GetCurrentDirectory(), "Packs/mon.png")));
        uv = new UmiView(Sh("Saiten/Umi")); kv = new KyoView(kyo, Sh("Saiten/Tetsu"), mon, false); home = new Vector3[kv.r.Count]; when = new float[kv.r.Count]; for (int i = 0; i < home.Length; i++) { home[i] = kv.r[i].transform.localPosition; when[i] = 1e9f; } Yoru.akegata = 0; time = 0; var sv = SceneView.lastActiveSceneView; if (sv == null) sv = EditorWindow.GetWindow<SceneView>(); sv.in2DMode = false; sv.showGrid = false; sv.drawGizmos = false; sv.orthographic = false; sv.sceneLighting = true; var c = sv.cameraSettings; c.dynamicClip = false; c.nearClip = 0.3f; c.farClip = 3000; c.fieldOfView = 50; sv.cameraSettings = c; var st = sv.sceneViewState; st.alwaysRefresh = true; sv.sceneViewState = st; Kaki("組み立て 部品 " + kv.r.Count);
    }
    /// <summary>部品を、時刻にあわせて動かす。遠くから飛んできて、はまると紅く光る</summary>
    static readonly MaterialPropertyBlock mp = new MaterialPropertyBlock();
    static void Kumu()
    {
        for (int i = 0; i < kv.r.Count; i++)
        {
            var r = kv.r[i]; if (r == null) continue; float u = time - when[i]; bool on = u > 0; if (r.enabled != on) r.enabled = on; if (!on) continue; float s = Mathf.Clamp01(u / 0.62f), e = 1 - (1 - s) * (1 - s) * (1 - s) * (1 - s), g = u < 0.62f ? 0.9f : Mathf.Clamp01(1 - (u - 0.62f) / 0.9f); var from = Kara(i); r.transform.localPosition = home[i] + from * (1 - e); r.transform.localRotation = Quaternion.AngleAxis((1 - e) * 24, new Vector3(from.z, 0.2f, -from.x).normalized);
            if (g > 0) { mp.SetVector(KyoView.KYO, new Vector4(time, 1, 1, g * g)); r.SetPropertyBlock(mp); } else r.SetPropertyBlock(null);
        }
        kv.Hikari(time, 1, 1, 0, 0.35f);
    }
    /// <summary>どちらから来るか：部品の中心から見て、騎兵の芯の外がわ</summary>
    static Vector3 Kara(int i) { var b = kv.r[i].GetComponent<MeshFilter>().sharedMesh.bounds.center + KyoView.U(Kyohei.Rest[(int)kyo.parts[i].bone]); var o = new Vector3(b.x, 0, b.z - 4); o = o.sqrMagnitude < 4 ? new Vector3(0, 0, 1) : o.normalized; return o * 46 + Vector3.up * 26; }
    static void Oi(int i, Js o) { var sv = SceneView.lastActiveSceneView; if (sv == null) return; var c = kv.r[i].GetComponent<MeshFilter>().sharedMesh.bounds.center + KyoView.U(Kyohei.Rest[(int)kyo.parts[i].bone]); float r = o.F("r", 74), y = (o.F("y0", 40) + time * o.F("w", 2.5f)) * Mathf.Deg2Rad; if (!began) return; Ima(sv); var a1 = Vector3.Lerp(a0, new Vector3(c.x * 0.35f, Mathf.Max(8, c.y * 0.94f), c.z * 0.5f), 0.025f); var e1 = a1 + new Vector3(Mathf.Sin(y) * r, 0, Mathf.Cos(y) * r); e1.y = Mathf.Max(3, a1.y * o.F("h", 0.55f)); Mado(sv, Vector3.Lerp(e0, e1, 0.03f), a1, 50); }
    static void Ima(SceneView sv) { f0 = sv.cameraSettings.fieldOfView; var q = sv.rotation; float d = sv.size / Mathf.Sin(f0 * 0.5f * Mathf.Deg2Rad); a0 = sv.pivot; e0 = a0 - q * Vector3.forward * d; }
    static void Mado(SceneView sv, Vector3 e, Vector3 a, float f) { var c = sv.cameraSettings; if (Mathf.Abs(c.fieldOfView - f) > 0.01f) { c.fieldOfView = f; sv.cameraSettings = c; } var v = a - e; sv.LookAt(a, Quaternion.LookRotation(v), v.magnitude * Mathf.Sin(f * 0.5f * Mathf.Deg2Rad), false, true); }
    static GUIStyle big, small; static void Gui(SceneView sv)
    {
        if (time > fudaT || fuda == "" || kv == null) return; if (big == null) { big = new GUIStyle(EditorStyles.boldLabel) { fontSize = 26, alignment = TextAnchor.MiddleCenter, wordWrap = true }; big.normal.textColor = Color.white; small = new GUIStyle(EditorStyles.label) { fontSize = 13, alignment = TextAnchor.MiddleCenter }; small.normal.textColor = new Color(0.8f, 0.85f, 1f); }
        Handles.BeginGUI(); float w = sv.position.width, h = sv.position.height; var r = new Rect(0, h - 118, w, 74); EditorGUI.DrawRect(r, new Color(0.03f, 0.02f, 0.08f, 0.62f)); GUI.Label(new Rect(20, h - 114, w - 40, 40), fuda, big); GUI.Label(new Rect(20, h - 74, w - 40, 24), sub, small); Handles.EndGUI();
    }
    static RenderTexture rt; static Texture2D px;
    /// <summary>Scene の画面と同じ所から、絵を 1 枚とる</summary>
    static void Utsusu(string file, int w, int h)
    {
        var sv = SceneView.lastActiveSceneView; if (sv == null || kv == null) return; if (me == null) { var g = new GameObject("工房のカメラ") { hideFlags = HideFlags.HideAndDontSave }; me = g.AddComponent<Camera>(); me.enabled = false; me.nearClipPlane = 0.3f; me.farClipPlane = 3000; me.clearFlags = CameraClearFlags.SolidColor; me.backgroundColor = new Color(0.03f, 0.05f, 0.16f); }
        Ima(sv); me.transform.SetPositionAndRotation(e0, sv.rotation); me.fieldOfView = f0; if (rt == null || rt.width != w || rt.height != h) { if (rt != null) rt.Release(); rt = new RenderTexture(w, h, 24, RenderTextureFormat.ARGB32) { hideFlags = HideFlags.HideAndDontSave }; px = new Texture2D(w, h, TextureFormat.RGBA32, false) { hideFlags = HideFlags.HideAndDontSave }; }
        me.targetTexture = rt; me.Render(); var old = RenderTexture.active; RenderTexture.active = rt; px.ReadPixels(new Rect(0, 0, w, h), 0, 0); px.Apply(); RenderTexture.active = old; if (file == "") Douga(komaOf, px, toru); else File.WriteAllBytes(file, px.EncodeToJPG(90));
    }
}
