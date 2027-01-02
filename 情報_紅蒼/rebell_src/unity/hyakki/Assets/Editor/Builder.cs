using System;
using System.IO;
using System.Linq;
using System.Text;
using Hyakki;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;

/// <summary>読みこみの決まり：人の形は、昔ながらの動き（Legacy）で、材料は作らない</summary>
public sealed class Yomikomi : AssetPostprocessor
{
    void OnPreprocessModel() { var m = (ModelImporter)assetImporter; m.animationType = ModelImporterAnimationType.Legacy; m.materialImportMode = ModelImporterMaterialImportMode.None; m.importNormals = ModelImporterNormals.Import; m.importTangents = ModelImporterTangents.None; m.meshCompression = ModelImporterMeshCompression.Medium; m.animationCompression = ModelImporterAnimationCompression.KeyframeReduction; m.importBlendShapes = false; m.importCameras = m.importLights = false; m.isReadable = false; m.weldVertices = true; }
    void OnPreprocessTexture() { var t = (TextureImporter)assetImporter; t.maxTextureSize = 1024; t.mipmapEnabled = true; t.anisoLevel = 4; t.textureCompression = TextureImporterCompression.CompressedHQ; t.sRGBTexture = true; }
}

/// <summary>Web への書き出しと、画面なしの撮影</summary>
public static class Builder
{
    public const string OUT = "Builds/web", SCENE = "Assets/Hyakki/Scenes/Hyakki.unity";
    [MenuItem("百鬼一矢/Web に書き出す")] public static void Web() { Run(false); }
    static string Nuri() { var b = new StringBuilder(); foreach (var f in Directory.GetFiles("Assets/Hyakki", "*.shader", SearchOption.AllDirectories)) { var sh = AssetDatabase.LoadAssetAtPath<Shader>(f.Replace('\\', '/')); if (sh == null) { b.Append(f + " が読めない\n"); continue; } foreach (var m in ShaderUtil.GetShaderMessages(sh)) b.Append(m.severity + " " + f + " " + m.file + ":" + m.line + " " + m.message + " " + m.platform + "\n"); } return b.ToString(); }
    public static string Run(bool quick)
    {
        Settings(); UnityEditor.WebGL.UserBuildSettings.codeOptimization = quick ? UnityEditor.WebGL.WasmCodeOptimization.BuildTimes : UnityEditor.WebGL.WasmCodeOptimization.RuntimeSpeed; var o = new BuildPlayerOptions { scenes = new[] { SCENE }, locationPathName = OUT, target = BuildTarget.WebGL, targetGroup = BuildTargetGroup.WebGL, options = BuildOptions.None }; var r = BuildPipeline.BuildPlayer(o); var s = r.summary;
        return (s.result == BuildResult.Succeeded ? "OK" : "ERROR") + " build " + s.result + " " + s.totalTime + " size " + s.totalSize + " errors " + s.totalErrors + "\n" + string.Join("\n", r.steps.SelectMany(x => x.messages).Where(x => x.type == LogType.Error || x.type == LogType.Exception).Select(x => x.content).Distinct().Take(20));
    }
    public static void Batch() { string res; try { res = Run(Environment.GetCommandLineArgs().Contains("-quick")) + "\n" + Nuri(); } catch (Exception e) { res = "ERROR " + e; } Directory.CreateDirectory("Builds"); File.WriteAllText("Builds/result.txt", res); EditorApplication.Exit(res.Contains("OK build") ? 0 : 1); }
    public static void Settings()
    {
        var W = NamedBuildTarget.WebGL; PlayerSettings.companyName = "REBELL"; PlayerSettings.productName = "HyakkiIsshi"; PlayerSettings.colorSpace = ColorSpace.Gamma; PlayerSettings.stripEngineCode = true; PlayerSettings.SetManagedStrippingLevel(W, ManagedStrippingLevel.High); PlayerSettings.SetIl2CppCodeGeneration(W, Il2CppCodeGeneration.OptimizeSize);
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Disabled; PlayerSettings.WebGL.dataCaching = false; PlayerSettings.WebGL.nameFilesAsHashes = false; PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.None; PlayerSettings.WebGL.debugSymbolMode = WebGLDebugSymbolMode.Off; PlayerSettings.WebGL.initialMemorySize = 128; PlayerSettings.WebGL.maximumMemorySize = 1024; PlayerSettings.WebGL.powerPreference = WebGLPowerPreference.HighPerformance; PlayerSettings.WebGL.template = "APPLICATION:Minimal";
        PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.WebGL, false); PlayerSettings.SetGraphicsAPIs(BuildTarget.WebGL, new[] { UnityEngine.Rendering.GraphicsDeviceType.OpenGLES3 }); PlayerSettings.runInBackground = true; PlayerSettings.SplashScreen.show = false;
    }

    // ---------- 撮影（遊びを、画面なしで進めて絵にとる） ----------
    /// <summary>Kobo/shot.json の命令を順に行う。{call:"…"} ページからの命令と同じ、{step:秒}、{shot:"名"}、{every:秒,n:枚,name:"名"}</summary>
    public static void Toru()
    {
        var log = new StringBuilder(); Application.logMessageReceived += (m, s, k) => { if (k != LogType.Log && log.Length < 30000) log.Append(k + " " + m + "\n" + (k == LogType.Exception ? s : "") + "\n"); }; Directory.CreateDirectory("Kobo/out"); foreach (var f in Directory.GetFiles("Kobo/out")) File.Delete(f);
        try
        {
            ShaderUtil.allowAsyncCompilation = false;
            EditorSceneManager.OpenScene(SCENE); var b = UnityEngine.Object.FindFirstObjectByType<Boot>(); Host.heard = m => log.Append(m + "\n"); b.manual = true; b.Hajimeru(); log.Append("UGOKI " + b.g.hito.Ichiran + "\n"); var j = Js.Parse(File.ReadAllText("Kobo/shot.json")); int w = j.I("w", 960), h = j.I("h", 540); var rt = new RenderTexture(w, h, 24, RenderTextureFormat.ARGB32) { antiAliasing = 4 }; var tx = new Texture2D(w, h, TextureFormat.RGB24, false); b.cam.targetTexture = rt; var a = j["ops"]; float ima = 0;
            void Susumu(float s) { int n = Mathf.RoundToInt(s * 60); for (int i = 0; i < n; i++) b.Frame(1 / 60f); ima += s; }
            void Utsusu(string n) { b.cam.Render(); var old = RenderTexture.active; RenderTexture.active = rt; tx.ReadPixels(new Rect(0, 0, w, h), 0, 0); tx.Apply(); RenderTexture.active = old; File.WriteAllBytes("Kobo/out/" + n + ".jpg", tx.EncodeToJPG(88)); log.Append("SHOT " + n + " t=" + ima.ToString("0.0") + "\n"); b.Call("{\"k\":\"state\"}"); }
            for (int i = 0; i < a.Count; i++) { var o = a[i]; if (o.Has("call")) b.Call(o.S("call").Replace('\'', '"')); if (o.Has("step")) Susumu(o.F("step")); if (o.Has("shot")) { b.Frame(1 / 60f); Utsusu(o.S("shot")); } if (o.Has("every")) { int n = o.I("n"); for (int q = 0; q < n; q++) { Susumu(o.F("every")); Utsusu(o.S("name") + q.ToString("00")); } } if (o.Has("made")) { float q = 0; while (q < o.F("max", 300) && b.g.dan < o.I("made")) { Susumu(0.5f); q += 0.5f; } b.Call("{\"k\":\"state\"}"); } }
        }
        catch (Exception e) { log.Append("DAME " + e + "\n"); }
        log.Append(Nuri()); log.Append("OWARI\n"); File.WriteAllText("Kobo/out/log.txt", log.ToString()); EditorApplication.Exit(0);
    }
}
