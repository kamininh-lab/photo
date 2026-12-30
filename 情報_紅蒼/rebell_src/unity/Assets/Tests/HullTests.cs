using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>沈んだ機亀の甲羅の中。外の日なたと同じ明るさの砂では、船の中に見えない。暗くて、赤い光や、穴からさす光だけが目立つ</summary>
    public sealed class HullTests
    {
        static float Light(Color c) { return c.r * 0.3f + c.g * 0.59f + c.b * 0.11f; }
        [Test] public void 甲羅の下の砂は暗く_灯はそのまま照らす()
        {
            Prop.toon = Shader.Find("Ryugu/Toon"); var at = new Vector3(4, -40, 322); var go = new GameObject("hull"); var P = new Vector4[8]; var C = new Vector4[8]; var rt = new RenderTexture(128, 32, 24); var pic = new Texture2D(128, 32, TextureFormat.RGB24, false); try
            {
                var w = new Wreck(go.transform, at, 0); w.root.gameObject.SetActive(false); const int N = 33; var ve = new Vector3[N * 5]; var no = new Vector3[N * 5]; var co = new Color[N * 5]; var tr = new System.Collections.Generic.List<int>(); for (int i = 0; i < N; i++) for (int j = 0; j < 5; j++) { int k = i * 5 + j; ve[k] = new Vector3(i - 2, 0, j - 2); no[k] = Vector3.up; co[k] = new Color(1, 1, 0.5f, 0); if (i > 0 && j > 0) tr.AddRange(new[] { k - 6, k - 5, k, k - 6, k, k - 1 }); } var m = new Mesh { vertices = ve, normals = no, colors = co, triangles = tr.ToArray() };    // 灯の光は点ごとに計算するので、海底と同じ 1 m ごとの面で
                var f = new GameObject("floor"); f.transform.SetParent(go.transform, false); f.transform.position = at + Vector3.up * 0.2f; f.AddComponent<MeshFilter>().sharedMesh = m; f.AddComponent<MeshRenderer>().sharedMaterial = new Material(Shader.Find("Ryugu/Rock"));
                Shader.SetGlobalVector("_SeaOn", Vector4.zero); Shader.SetGlobalVector("_SeaSun", new Vector4(0, 1, 0, 0)); Shader.SetGlobalVector("_SeaLit", Vector4.one);
                var c = new GameObject("eye"); c.transform.SetParent(go.transform, false); var cam = c.AddComponent<Camera>(); cam.enabled = false; cam.orthographic = true; cam.orthographicSize = 2; cam.aspect = 4; cam.farClipPlane = 30; cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = Color.black; cam.targetTexture = rt;
                Color See(float x) { c.transform.SetPositionAndRotation(at + new Vector3(x, 9, 0), Quaternion.Euler(90, 0, 0)); cam.Render(); RenderTexture.active = rt; pic.ReadPixels(new Rect(0, 0, 128, 32), 0, 0); pic.Apply(); RenderTexture.active = null; Color a = Color.clear; for (int i = 0; i < 40; i++) a += pic.GetPixel(44 + i, 16) / 40; return a; }
                Shader.SetGlobalVectorArray("_LampP", P); Shader.SetGlobalVectorArray("_LampC", C); Color dark = See(4), sun = See(22); P[0] = new Vector4(at.x + 4, at.y + 1.5f, at.z, 9); C[0] = new Vector4(1.5f, 0.32f, 0.16f, 0); Shader.SetGlobalVectorArray("_LampP", P); Shader.SetGlobalVectorArray("_LampC", C); Color red = See(4);
                string s = "中 " + dark + "　外 " + sun + "　赤い灯の下 " + red; TestContext.WriteLine(s); Assert.Greater(Light(sun), 0.35f, s); Assert.Less(Light(dark), Light(sun) * 0.45f, s); Assert.Greater(red.r, dark.r + 0.25f, s); Assert.Greater(red.r, red.b * 1.3f, s);
            }
            finally { Shader.SetGlobalVectorArray("_LampP", new Vector4[8]); Shader.SetGlobalVectorArray("_LampC", new Vector4[8]); Object.DestroyImmediate(go); rt.Release(); }
        }
    }
}
