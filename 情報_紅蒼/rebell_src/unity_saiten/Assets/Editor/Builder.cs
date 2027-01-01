using System.Linq;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;

/// <summary>Web 用に書き出す。画面の中からはメニュー「真夜中の採点 → Web に書き出す」</summary>
public static class Builder
{
    public const string OUT = "Builds/web", SCENE = "Assets/Saiten/Scenes/Saiten.unity";

    [MenuItem("真夜中の採点/Web に書き出す")]
    public static void Web() { Run(false); }

    /// <summary>quick = ためし（組み立ての速さを優先。動きは少しおそい）</summary>
    public static string Run(bool quick)
    {
        Settings(); Soroeru(); UnityEditor.WebGL.UserBuildSettings.codeOptimization = quick ? UnityEditor.WebGL.WasmCodeOptimization.BuildTimes : UnityEditor.WebGL.WasmCodeOptimization.RuntimeSpeed;
        var o = new BuildPlayerOptions { scenes = new[] { SCENE }, locationPathName = OUT, target = BuildTarget.WebGL, targetGroup = BuildTargetGroup.WebGL, options = BuildOptions.None }; var r = BuildPipeline.BuildPlayer(o); var s = r.summary;
        return (s.result == BuildResult.Succeeded ? "OK" : "ERROR") + " build " + s.result + " " + s.totalTime + " size " + s.totalSize + " errors " + s.totalErrors + "\n" + string.Join("\n", r.steps.OrderByDescending(x => x.duration).Take(12).Select(x => x.duration.TotalSeconds.ToString("F1") + " s  " + x.name)) + "\n" + string.Join("\n", r.steps.SelectMany(x => x.messages).Where(x => x.type == LogType.Error || x.type == LogType.Exception).Select(x => x.content).Distinct().Take(20));
    }

    /// <summary>場面の Boot に、Shaders の塗りを、もれなく持たせる（持たせ忘れると、書き出した物だけ絵が出ない）</summary>
    public static void Soroeru()
    {
        var sc = EditorSceneManager.OpenScene(SCENE); var L = System.IO.Directory.GetFiles("Assets/Saiten/Shaders", "*.shader").OrderBy(f => f).Select(f => AssetDatabase.LoadAssetAtPath<Shader>(f.Replace('\\', '/'))).Where(x => x != null).ToArray(); var b = Object.FindFirstObjectByType<Saiten.Boot>();
        if (b.shaders == null || b.shaders.Length != L.Length || L.Any(x => !b.shaders.Contains(x))) { b.shaders = L; EditorUtility.SetDirty(b); EditorSceneManager.MarkSceneDirty(sc); EditorSceneManager.SaveScene(sc); }
    }

    /// <summary>画面なしの書き出し用：-executeMethod Builder.Batch（-quick で、ためし）。結果は Builds/result.txt</summary>
    public static void Batch()
    {
        string res; try { var bad = ""; foreach (var f in System.IO.Directory.GetFiles("Assets/Saiten/Shaders", "*.shader")) { var sh = AssetDatabase.LoadAssetAtPath<Shader>(f.Replace('\\', '/')); if (sh == null) { bad += f + " が読めない\n"; continue; } foreach (var m in ShaderUtil.GetShaderMessages(sh)) bad += m.severity + " " + f + " " + m.file + ":" + m.line + " " + m.message + " " + m.platform + "\n"; } res = bad + Run(System.Environment.GetCommandLineArgs().Contains("-quick")); foreach (var f in System.IO.Directory.GetFiles("Assets/Saiten/Shaders", "*.shader")) { var sh = AssetDatabase.LoadAssetAtPath<Shader>(f.Replace('\\', '/')); if (sh != null) foreach (var m in ShaderUtil.GetShaderMessages(sh)) res += "\n" + m.severity + " " + f + " " + m.file + ":" + m.line + " " + m.message + " " + m.platform; } } catch (System.Exception e) { res = "ERROR " + e; }
        System.IO.Directory.CreateDirectory("Builds"); System.IO.File.WriteAllText("Builds/result.txt", res); EditorApplication.Exit(res.Contains("OK build") ? 0 : 1);
    }

    /// <summary>書き出しの決まり。小さく・速く。圧縮は、あとで 1 つの HTML にまとめるときに自分でかける</summary>
    public static void Settings()
    {
        var W = NamedBuildTarget.WebGL; PlayerSettings.companyName = "REBELL"; PlayerSettings.productName = "MayonakaNoSaiten"; PlayerSettings.colorSpace = ColorSpace.Gamma; PlayerSettings.stripEngineCode = true; PlayerSettings.SetManagedStrippingLevel(W, ManagedStrippingLevel.High); PlayerSettings.SetIl2CppCodeGeneration(W, Il2CppCodeGeneration.OptimizeSize);
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Disabled; PlayerSettings.WebGL.dataCaching = false; PlayerSettings.WebGL.nameFilesAsHashes = false; PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.None; PlayerSettings.WebGL.debugSymbolMode = WebGLDebugSymbolMode.Off; PlayerSettings.WebGL.initialMemorySize = 128; PlayerSettings.WebGL.maximumMemorySize = 1024; PlayerSettings.WebGL.powerPreference = WebGLPowerPreference.HighPerformance; PlayerSettings.WebGL.template = "APPLICATION:Minimal";
        PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.WebGL, false); PlayerSettings.SetGraphicsAPIs(BuildTarget.WebGL, new[] { UnityEngine.Rendering.GraphicsDeviceType.OpenGLES3 }); PlayerSettings.runInBackground = true; PlayerSettings.SplashScreen.show = false;
    }
}
