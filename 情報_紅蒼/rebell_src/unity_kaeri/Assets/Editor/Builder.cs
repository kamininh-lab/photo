using System;
using System.IO;
using System.Linq;
using System.Text;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;

/// <summary>Web 用に書き出す。画面の中からはメニュー「ふたつの空席 → Web に書き出す」</summary>
public static class Builder
{
    public const string OUT = "Builds/web", SCENE = "Assets/Kaeri/Scenes/Kaeri.unity", SH = "Assets/Kaeri/Shaders";
    [MenuItem("ふたつの空席/Web に書き出す")] public static void Web() { Debug.Log(Run(false)); }
    static string[] Args { get { return Environment.GetCommandLineArgs(); } }
    public static string Arg(string k, string d = "") { var a = Args; int i = Array.IndexOf(a, k); return i >= 0 && i + 1 < a.Length ? a[i + 1] : d; }

    public static string Run(bool quick)
    {
        Settings(); Soroeru(); UnityEditor.WebGL.UserBuildSettings.codeOptimization = quick ? UnityEditor.WebGL.WasmCodeOptimization.BuildTimes : UnityEditor.WebGL.WasmCodeOptimization.RuntimeSpeed;
        var r = BuildPipeline.BuildPlayer(new BuildPlayerOptions { scenes = new[] { SCENE }, locationPathName = OUT, target = BuildTarget.WebGL, targetGroup = BuildTargetGroup.WebGL, options = BuildOptions.None }); var s = r.summary;
        return (s.result == BuildResult.Succeeded ? "OK" : "ERROR") + " build " + s.result + " " + s.totalTime + " size " + s.totalSize + " errors " + s.totalErrors + "\n" + string.Join("\n", r.steps.SelectMany(x => x.messages).Where(x => x.type == LogType.Error || x.type == LogType.Exception).Select(x => x.content).Distinct().Take(20));
    }

    /// <summary>場面を用意し、Shaders の塗りを、もれなく持たせる</summary>
    public static void Soroeru()
    {
        var sc = File.Exists(SCENE) ? EditorSceneManager.OpenScene(SCENE) : EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single); var b = Object.FindFirstObjectByType<Kaeri.Boot>(); if (b == null)
        {
            b = new GameObject("Boot").AddComponent<Kaeri.Boot>(); var c = new GameObject("Camera").AddComponent<Camera>(); c.tag = "MainCamera"; c.gameObject.AddComponent<UniversalAdditionalCameraData>().renderShadows = true; b.cam = c; var l = new GameObject("Hi").AddComponent<Light>(); l.type = LightType.Directional; l.gameObject.AddComponent<UniversalAdditionalLightData>(); l.shadows = LightShadows.Soft; b.hi = l;
        }
        b.shaders = Directory.GetFiles(SH, "*.shader").OrderBy(f => f).Select(f => AssetDatabase.LoadAssetAtPath<Shader>(f.Replace('\\', '/'))).Where(x => x != null).ToArray(); EditorUtility.SetDirty(b); EditorSceneManager.MarkSceneDirty(sc); EditorSceneManager.SaveScene(sc, SCENE); EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(SCENE, true) };
    }
    static string Warui() { var t = new StringBuilder(); foreach (var f in Directory.GetFiles(SH, "*.shader")) { var sh = AssetDatabase.LoadAssetAtPath<Shader>(f.Replace('\\', '/')); if (sh == null) { t.Append(f + " が読めない\n"); continue; } foreach (var m in ShaderUtil.GetShaderMessages(sh)) t.Append(m.severity + " " + Path.GetFileName(f) + " " + m.file + ":" + m.line + " " + m.message + " " + m.platform + "\n"); } return t.ToString(); }

    /// <summary>画面なしの書き出し。結果は Builds/result.txt</summary>
    public static void Batch() { string res; try { res = Run(Args.Contains("-quick")); res = Warui() + res; } catch (Exception e) { res = "ERROR " + e; } Directory.CreateDirectory("Builds"); File.WriteAllText("Builds/result.txt", res); EditorApplication.Exit(res.Contains("OK build") ? 0 : 1); }

    /// <summary>
    /// 絵と遊びの確かめ。-toru "場面:道のり,場面:道のり…" で、自動の飛び手で飛ばして写す（cut を付けると、始まりの映画）。-tobu で、全部の場面を通して、当たった所を書く
    /// </summary>
    public static void Shots()
    {
        string log = ""; Directory.CreateDirectory("Shots"); try
        {
            Settings(); Soroeru(); var b = Object.FindFirstObjectByType<Kaeri.Boot>(); b.Init(); b.manual = true; var w = b.b.w; int W = int.Parse(Arg("-w", "1280")), H = W * 9 / 16; var rt = new RenderTexture(W, H, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB); b.cam.targetTexture = rt; var sb = new StringBuilder(); Kaeri.Host.heard = s => { }; string q = Arg("-toru"); int lv = int.Parse(Arg("-level", "1"));
            if (Args.Contains("-tobu")) for (int n = 0; n < 6; n++)
                {
                    b.Call("{\"k\":\"start\",\"shin\":1,\"level\":" + lv + ",\"n\":" + n + ",\"cut\":0}"); b.Call("{\"k\":\"bot\",\"on\":1,\"muteki\":0}"); int i = 0; sb.Append("== " + n + " 長さ " + w.b.owari + "\n"); Kiten(w, sb); int mae = w.nuno; for (; i < 60 * 240 && w.j != Kaeri.Sekai.J.Owari; i++) { b.Frame(1 / 60f, false); foreach (var t in w.tayori) if (t.Contains("uteta") || t.Contains("ochita") && !t.Contains("taosu")) sb.Append("  s " + w.s.ToString("F0") + " x " + w.x.ToString("F0") + " y " + w.y.ToString("F0") + " " + t + "\n"); w.tayori.Clear(); w.oto.Clear(); w.nuno = Math.Max(w.nuno, 3); if (w.j == Kaeri.Sekai.J.Ochita) w.j = Kaeri.Sekai.J.Asobu; } sb.Append("  時間 " + w.bJikan.ToString("F1") + " すれすれ " + w.surete + " 返し " + w.kaeshi + " 灯 " + w.tomoN + " " + w.j + "\n");
                }
            int now = -1; if (q != "") foreach (var a in q.Split(','))
                {
                    var p = a.Split(':'); int n = int.Parse(p[0]); bool cut = p[1].StartsWith("c"); float s = float.Parse(p[1].TrimStart('c')); if (cut) { b.Call("{\"k\":\"start\",\"shin\":1,\"n\":" + n + ",\"cut\":1}"); b.Call("{\"k\":\"bot\",\"on\":1,\"muteki\":1}"); int k = (int)(s * 60); for (int i = 0; i < k; i++) b.Frame(1 / 60f, false); now = -1; }
                    else { if (now != n || w.s > s) { b.Call("{\"k\":\"start\",\"shin\":1,\"n\":" + n + ",\"cut\":0,\"s\":" + Mathf.Max(0, s - 900) + "}"); b.Call("{\"k\":\"bot\",\"on\":1,\"muteki\":1}"); now = n; } for (int i = 0; i < 4000 && w.s < s; i++) b.Frame(1 / 60f, false); }
                    b.Frame(1 / 60f, true); b.cam.Render(); b.cam.Render(); var was = RenderTexture.active; RenderTexture.active = rt; var t = new Texture2D(W, H, TextureFormat.RGB24, false); t.ReadPixels(new Rect(0, 0, W, H), 0, 0); t.Apply(); RenderTexture.active = was; File.WriteAllBytes("Shots/" + n + "_" + p[1] + ".jpg", t.EncodeToJPG(88)); sb.Append("写 " + a + " v " + w.v.ToString("F0") + " 板 " + b.b.fx.Kazu + " nuno " + w.nuno + "\n");
                }
            log = Warui() + sb + "OK";
        }
        catch (Exception e) { log = "ERROR " + e; } File.WriteAllText("Shots/result" + Arg("-na") + ".txt", log); EditorApplication.Exit(log.EndsWith("OK") ? 0 : 1);
    }
    /// <summary>道しるべの上を、ずっと通れるか（動かずに測る）</summary>
    static void Kiten(Kaeri.Sekai w, StringBuilder sb)
    {
        var b = w.b; foreach (var m in b.mono) { if (!m.atari) continue; float min = 99, at = 0; for (float s = m.s - m.han; s <= m.s + m.han; s += m.han > 60 ? 6 : 1.5f) { m.Sugata((m.s - s) / (b.haya * 1.1f), 0); b.m.At(s, out _, out var r); float d = w.Ma(m, b.m.W(s, b.g.At(s)), r); if (d < min) { min = d; at = s; } } if (min < 1.6f) sb.Append("  せまい " + (m.m != null ? m.m.name : "光") + " s " + m.s.ToString("F0") + " 所 " + at.ToString("F0") + " あき " + min.ToString("F1") + "\n"); }
        if (b.no == 5) for (float s = 0; s < b.owari; s += 600) { var p = b.m.W(s, 0, 0); sb.Append("  高さ s " + s + " 船 " + p.y.ToString("F0") + " 地面 " + b.Riku(p).ToString("F0") + "\n"); }
        if (b.kabe == Kaeri.Bamen.Kabe.Tani) for (float s = 0; s < b.owari; s += 10) { var g = b.g.At(s); float h = g.y - b.Takasa(s, g.x); if (h < 7) sb.Append("  地面 s " + s + " あき " + h.ToString("F1") + "\n"); }
    }

    public static void Settings()
    {
        var W = NamedBuildTarget.WebGL; PlayerSettings.companyName = "REBELL"; PlayerSettings.productName = "FutatsuNoKuseki"; PlayerSettings.colorSpace = ColorSpace.Linear; PlayerSettings.stripEngineCode = true; PlayerSettings.SetManagedStrippingLevel(W, ManagedStrippingLevel.High); PlayerSettings.SetIl2CppCodeGeneration(W, Il2CppCodeGeneration.OptimizeSize);
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Disabled; PlayerSettings.WebGL.dataCaching = false; PlayerSettings.WebGL.nameFilesAsHashes = false; PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.None; PlayerSettings.WebGL.debugSymbolMode = WebGLDebugSymbolMode.Off; PlayerSettings.WebGL.initialMemorySize = 256; PlayerSettings.WebGL.maximumMemorySize = 2048; PlayerSettings.WebGL.powerPreference = WebGLPowerPreference.HighPerformance; PlayerSettings.WebGL.template = "APPLICATION:Minimal";
        PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.WebGL, false); PlayerSettings.SetGraphicsAPIs(BuildTarget.WebGL, new[] { UnityEngine.Rendering.GraphicsDeviceType.OpenGLES3 }); PlayerSettings.runInBackground = true; PlayerSettings.SplashScreen.show = false;
    }
}
