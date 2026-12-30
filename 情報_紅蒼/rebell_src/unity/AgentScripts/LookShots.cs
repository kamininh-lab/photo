using System.IO;
using Ryugu;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

// 紅と蒼の見た目を、いまの広場（WebGL）で撮った手本と見くらべるための 16 枚。海の色は切って、同じ明かり・同じカメラで撮る
public static class LookShots
{
    struct S { public string m; public float t, fov; public Vector3 eye, at; public S(string m, float t, float ex, float ey, float ez, float ax, float ay, float az, float fov) { this.m = m; this.t = t; this.fov = fov; eye = new Vector3(-ex, ey, ez); at = new Vector3(-ax, ay, az); } }
    static readonly S[] L = {
        new S("idle", .5f, 0, .95f, 4.2f, 0, .82f, 0, 26), new S("idle", .5f, .28f, 1.42f, 1.25f, 0, 1.36f, 0, 20), new S("idle", .5f, -1.6f, 1.3f, -3.7f, 0, .85f, 0, 26), new S("swim", .3f, 2.9f, 1.5f, 2.0f, 0, .85f, 0, 32),
        new S("swim", 1.2f, 2.9f, 1.5f, 2.0f, 0, .85f, 0, 32), new S("float", .8f, 2.2f, 1.3f, 3.0f, 0, .85f, 0, 32), new S("tech1", .5f, 2.4f, 1.2f, 3.0f, 0, .85f, 0, 32), new S("hang", .8f, 2.4f, 1.2f, 3.0f, 0, .85f, 0, 32) };

    public static string Take()
    {
        string dir = Path.Combine(Application.dataPath, "../Shots/look"); Directory.CreateDirectory(dir); var off = new System.Collections.Generic.List<GameObject>(); foreach (var r in UnityEngine.SceneManagement.SceneManager.GetActiveScene().GetRootGameObjects()) if (r.activeSelf) { r.SetActive(false); off.Add(r); } Shader.SetGlobalVector("_SeaOn", Vector4.zero);
        var cg = new GameObject("Look camera"); var cam = cg.AddComponent<Camera>(); cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = new Color(.55f, .60f, .70f); cam.nearClipPlane = .1f; cam.farClipPlane = 100; var ca = cg.AddComponent<UniversalAdditionalCameraData>(); ca.renderPostProcessing = false; ca.renderShadows = false;
        Look.light = new Vector3(-.42f, .80f, .80f).normalized; Look.rim = new Color(1.10f, .42f, .56f); Look.rim2 = new Color(.40f, .78f, 1.10f); Look.rimK = .75f; Look.rimK2 = .34f; Look.rimDir = new Vector2(.75f, .66f); Look.rimDir2 = new Vector2(-.75f, .66f); Look.glow = .42f; Look.vignette = 0; Look.saturation = 1; Look.flash = Color.clear; Look.fine = false; Shader.SetGlobalFloat("_ShoreY", -9999);      // 前に開いた磯の場面の水面の高さが残っていると、ふちの光が消えて写る
        var rep = new System.Text.StringBuilder();
        foreach (var id in new[] { "kurenai", "aoi" })
        {
            var g = new GameObject(id); g.SetActive(false); var h = g.AddComponent<Hero>(); h.data = AssetDatabase.LoadAssetAtPath<TextAsset>("Assets/Ryugu/Data/" + id + ".bytes"); h.shader = AssetDatabase.LoadAssetAtPath<Shader>("Assets/Ryugu/Shaders/Hero.shader"); g.SetActive(true); h.ambient = Color.white;
            for (int i = 0; i < L.Length; i++)
            {
                var s = L[i]; h.Play(s.m, 0); h.Clock = s.t; h.Pose(); cam.transform.position = s.eye; cam.transform.LookAt(s.at); cam.fieldOfView = s.fov; rep.AppendLine(id + " " + i + " " + s.m + " hip " + (-h.Hip.x).ToString("F3") + " " + h.Hip.y.ToString("F3") + " " + h.Hip.z.ToString("F3") + "  head " + (-h.HeadPos.x).ToString("F3") + " " + h.HeadPos.y.ToString("F3") + " " + h.HeadPos.z.ToString("F3")); Shoot(cam, 900, 1000, Path.Combine(dir, "unity_" + id + "_" + i + ".png"));
            }
            Object.DestroyImmediate(g);
        }
        Object.DestroyImmediate(cg); foreach (var r in off) r.SetActive(true); return rep.ToString();
    }

    // 線をのせる四角（人の写る所だけ）が、画面のどこでも合っているか：遠くの人を、上のはしと下のはしに置く
    public static string Far()
    {
        string dir = Path.Combine(Application.dataPath, "../Shots/look"); var off = new System.Collections.Generic.List<GameObject>(); foreach (var r in UnityEngine.SceneManagement.SceneManager.GetActiveScene().GetRootGameObjects()) if (r.activeSelf) { r.SetActive(false); off.Add(r); } Shader.SetGlobalVector("_SeaOn", Vector4.zero); Look.rimK2 = .34f; Look.fine = false; Look.vignette = 0;
        var cg = new GameObject("Look camera"); var cam = cg.AddComponent<Camera>(); cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = new Color(.55f, .60f, .70f); cam.nearClipPlane = .1f; cam.fieldOfView = 46; var g = new GameObject("kurenai"); g.SetActive(false); var h = g.AddComponent<Hero>(); h.data = AssetDatabase.LoadAssetAtPath<TextAsset>("Assets/Ryugu/Data/kurenai.bytes"); h.shader = AssetDatabase.LoadAssetAtPath<Shader>("Assets/Ryugu/Shaders/Hero.shader"); g.SetActive(true); h.ambient = Color.white; h.Play("idle", 0); h.Pose();
        int i = 0; foreach (var at in new[] { new Vector3(3.5f, 3.6f, 0), new Vector3(-3.5f, -2.2f, 0) }) { cam.transform.position = new Vector3(at.x, at.y, 10); cam.transform.rotation = Quaternion.Euler(0, 180, 0); Shoot(cam, 1280, 720, Path.Combine(dir, "far_" + i + ".png")); Look.whole = true; Shoot(cam, 1280, 720, Path.Combine(dir, "far_" + i++ + "_whole.png")); Look.whole = false; }
        Object.DestroyImmediate(g); Object.DestroyImmediate(cg); foreach (var r in off) r.SetActive(true); return "ok";
    }

    public static void Shoot(Camera cam, int w, int h, string file)
    {
        ShaderUtil.allowAsyncCompilation = false; var rt = new RenderTexture(w, h, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear) { antiAliasing = 4 }; rt.Create(); var was = cam.targetTexture; cam.targetTexture = rt; cam.Render(); var a = RenderTexture.active; RenderTexture.active = rt; var t = new Texture2D(w, h, TextureFormat.RGB24, false, true); t.ReadPixels(new Rect(0, 0, w, h), 0, 0); t.Apply(); RenderTexture.active = a; cam.targetTexture = was; File.WriteAllBytes(file, t.EncodeToPNG()); Object.DestroyImmediate(t); rt.Release(); Object.DestroyImmediate(rt);
    }
}
