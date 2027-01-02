using System.Linq;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEngine;

/// <summary>Web 用に書き出す。画面の中からはメニュー「吹上浜 → Web に書き出す」</summary>
public static class Builder
{
    public const string OUT = "Builds/web", SCENE = "Assets/Hama/Scenes/Hama.unity", SH = "Assets/Hama/Shaders";

    [MenuItem("吹上浜/Web に書き出す")]
    public static void Web() { Debug.Log(Run(false)); }

    /// <summary>quick = ためし（組み立ての速さを優先）</summary>
    public static string Run(bool quick)
    {
        Settings(); UnityEditor.WebGL.UserBuildSettings.codeOptimization = quick ? UnityEditor.WebGL.WasmCodeOptimization.BuildTimes : UnityEditor.WebGL.WasmCodeOptimization.DiskSize;
        var o = new BuildPlayerOptions { scenes = new[] { SCENE }, locationPathName = OUT, target = BuildTarget.WebGL, targetGroup = BuildTargetGroup.WebGL, options = BuildOptions.None }; var r = BuildPipeline.BuildPlayer(o); var s = r.summary;
        return (s.result == BuildResult.Succeeded ? "OK" : "ERROR") + " build " + s.result + " " + s.totalTime + " size " + s.totalSize + " errors " + s.totalErrors + "\n" + string.Join("\n", r.steps.OrderByDescending(x => x.duration).Take(12).Select(x => x.duration.TotalSeconds.ToString("F1") + " s  " + x.name)) + "\n" + string.Join("\n", r.steps.SelectMany(x => x.messages).Where(x => x.type == LogType.Error || x.type == LogType.Exception).Select(x => x.content).Distinct().Take(20));
    }

    static string Nuri() { var s = ""; foreach (var f in System.IO.Directory.GetFiles(SH, "*.shader")) { var sh = AssetDatabase.LoadAssetAtPath<Shader>(f.Replace('\\', '/')); if (sh == null) { s += f + " が読めない\n"; continue; } foreach (var m in ShaderUtil.GetShaderMessages(sh)) s += m.severity + " " + f + ":" + m.line + " " + m.message + " " + m.platform + "\n"; } return s; }

    sealed class Kara : Hama.IPage { public void Oto(string na, float p, float v, float w, float at) { } public void Kyoku(string na, int dan) { } public string Yomu(string k) { return ""; } public void Kaku(string k, string v) { } public void Yobu(string na) { } }

    /// <summary>Unity の画面の中（▶ と同じ描き方）で 1 枚写して、Builds/miru.png に置く。上下がさかさでないか、色が合っているかを見る</summary>
    [MenuItem("吹上浜/1枚写して確かめる")]
    public static void Miru()
    {
        const string R = "Assets/Hama/Resources/"; System.Func<string, bool, Texture2D> yomu = (n, m) => Hama.Boot.E1(System.IO.File.ReadAllBytes(R + n), m); System.Func<string, Shader> nu = n => AssetDatabase.LoadAssetAtPath<Shader>(SH + "/" + n + ".shader");
        var go = new GameObject("miru"); var rt = new RenderTexture(1280, 720, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear); var cam = go.AddComponent<Camera>(); cam.targetTexture = rt; Hama.E.VW = 640; Hama.E.VH = 360; Hama.Koma.W = 1280; Hama.Koma.H = 720; Hama.E.Load(System.IO.File.ReadAllText(R + "e.txt"));
        var g = new Hama.Gamen(cam, nu("Hako"), nu("Ato"), nu("Shikaku"), yomu("e0.bytes", false), yomu("e1.bytes", true), yomu("e2.bytes", false)); var app = new Hama.App(new Kara()); app.ki.ba = 1; app.He(Hama.Maku.Tukuru(1)); app.Susumu(.1f, new Hama.Te()); ((Hama.Aruku)app.ima).Oku(12, 4); for (int i = 0; i < 120; i++) app.Susumu(1 / 60f, new Hama.Te()); app.Kaku(); g.Kaku(); cam.Render();
        RenderTexture.active = rt; var p = new Texture2D(1280, 720, TextureFormat.RGB24, false); p.ReadPixels(new Rect(0, 0, 1280, 720), 0, 0); p.Apply(); RenderTexture.active = null; System.IO.Directory.CreateDirectory("Builds"); System.IO.File.WriteAllBytes("Builds/miru.png", p.EncodeToPNG()); cam.targetTexture = null; Object.DestroyImmediate(go);
    }
    /// <summary>画面つきで 1 枚写すだけ：-batchmode -executeMethod Builder.MiruBatch（-nographics は付けない）</summary>
    public static void MiruBatch() { try { Miru(); EditorApplication.Exit(0); } catch (System.Exception e) { System.IO.Directory.CreateDirectory("Builds"); System.IO.File.WriteAllText("Builds/miru.txt", e.ToString()); EditorApplication.Exit(1); } }

    /// <summary>画面なしの書き出し用：-executeMethod Builder.Batch（-quick で、ためし）。結果は Builds/result.txt</summary>
    public static void Batch()
    {
        string res; try { res = Nuri() + Run(System.Environment.GetCommandLineArgs().Contains("-quick")) + "\n" + Nuri(); } catch (System.Exception e) { res = "ERROR " + e; }
        System.IO.Directory.CreateDirectory("Builds"); System.IO.File.WriteAllText("Builds/result.txt", res); EditorApplication.Exit(res.Contains("OK build") ? 0 : 1);
    }

    /// <summary>書き出しの決まり。小さく・速く。圧縮は、あとで 1 つの HTML にまとめるときに自分でかける</summary>
    public static void Settings()
    {
        var W = NamedBuildTarget.WebGL; PlayerSettings.companyName = "REBELL"; PlayerSettings.productName = "KienaiHi"; PlayerSettings.colorSpace = ColorSpace.Gamma; PlayerSettings.stripEngineCode = true; PlayerSettings.SetManagedStrippingLevel(W, ManagedStrippingLevel.High); PlayerSettings.SetIl2CppCodeGeneration(W, Il2CppCodeGeneration.OptimizeSize);
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Disabled; PlayerSettings.WebGL.dataCaching = false; PlayerSettings.WebGL.nameFilesAsHashes = false; PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.None; PlayerSettings.WebGL.debugSymbolMode = WebGLDebugSymbolMode.Off; PlayerSettings.WebGL.initialMemorySize = 64; PlayerSettings.WebGL.maximumMemorySize = 512; PlayerSettings.WebGL.powerPreference = WebGLPowerPreference.Default; PlayerSettings.WebGL.template = "APPLICATION:Minimal";
        PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.WebGL, false); PlayerSettings.SetGraphicsAPIs(BuildTarget.WebGL, new[] { UnityEngine.Rendering.GraphicsDeviceType.OpenGLES3 }); PlayerSettings.runInBackground = true; PlayerSettings.SplashScreen.show = false;
    }
}
