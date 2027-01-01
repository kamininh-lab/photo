using System.Linq;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEngine;

/// <summary>Web 用に書き出す。画面の中からはメニュー「鶴丸城 → Web に書き出す」</summary>
public static class Builder
{
    public const string OUT = "Builds/web", SCENE = "Assets/Tsuru/Scenes/Tsuru.unity";

    [MenuItem("鶴丸城/Web に書き出す")]
    public static void Web() { Run(false); }

    /// <summary>quick = ためし（組み立ての速さを優先。動きは少しおそい）</summary>
    public static string Run(bool quick)
    {
        Settings(); UnityEditor.WebGL.UserBuildSettings.codeOptimization = quick ? UnityEditor.WebGL.WasmCodeOptimization.BuildTimes : UnityEditor.WebGL.WasmCodeOptimization.RuntimeSpeed;
        var o = new BuildPlayerOptions { scenes = new[] { SCENE }, locationPathName = OUT, target = BuildTarget.WebGL, targetGroup = BuildTargetGroup.WebGL, options = BuildOptions.None }; var r = BuildPipeline.BuildPlayer(o); var s = r.summary;
        return (s.result == BuildResult.Succeeded ? "OK" : "ERROR") + " build " + s.result + " " + s.totalTime + " size " + s.totalSize + " errors " + s.totalErrors + "\n" + string.Join("\n", r.steps.OrderByDescending(x => x.duration).Take(12).Select(x => x.duration.TotalSeconds.ToString("F1") + " s  " + x.name)) + "\n" + string.Join("\n", r.steps.SelectMany(x => x.messages).Where(x => x.type == LogType.Error || x.type == LogType.Exception).Select(x => x.content).Distinct().Take(20));
    }

    /// <summary>書き出しの決まり。小さく・速く。圧縮は、あとで 1 つの HTML にまとめるときに自分でかける</summary>
    public static void Settings()
    {
        var W = NamedBuildTarget.WebGL; PlayerSettings.companyName = "REBELL"; PlayerSettings.productName = "Tsurumaru"; PlayerSettings.colorSpace = ColorSpace.Gamma; PlayerSettings.stripEngineCode = true; PlayerSettings.SetManagedStrippingLevel(W, ManagedStrippingLevel.High); PlayerSettings.SetIl2CppCodeGeneration(W, Il2CppCodeGeneration.OptimizeSize);
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Disabled; PlayerSettings.WebGL.dataCaching = false; PlayerSettings.WebGL.nameFilesAsHashes = false; PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.None; PlayerSettings.WebGL.debugSymbolMode = WebGLDebugSymbolMode.Off; PlayerSettings.WebGL.initialMemorySize = 128; PlayerSettings.WebGL.maximumMemorySize = 1024; PlayerSettings.WebGL.powerPreference = WebGLPowerPreference.HighPerformance; PlayerSettings.WebGL.template = "APPLICATION:Minimal";
        PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.WebGL, false); PlayerSettings.SetGraphicsAPIs(BuildTarget.WebGL, new[] { UnityEngine.Rendering.GraphicsDeviceType.OpenGLES3 }); PlayerSettings.runInBackground = true; PlayerSettings.SplashScreen.show = false;
    }
}
