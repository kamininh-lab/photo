using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Saiten
{
    /// <summary>騎兵の見える形。骨ごとに GameObject を置き、部品の面を付ける。工房（Kobo）では部品ごと、遊びでは骨ごとにまとめる</summary>
    public sealed class KyoView
    {
        public readonly Kyohei g; public readonly GameObject root; public readonly Transform[] hone = new Transform[(int)Kyohei.B.N]; public readonly Material mat; public readonly List<MeshRenderer> r = new List<MeshRenderer>(); public readonly List<Kyohei.Buhin> of = new List<Kyohei.Buhin>();
        public static readonly int KYO = Shader.PropertyToID("_Kyo"), KYO2 = Shader.PropertyToID("_Kyo2"), IRO = Shader.PropertyToID("_Iro");
        public KyoView(Kyohei g, Shader s, Texture2D mon, bool merge)
        {
            this.g = g; mat = new Material(s) { name = "鋼" }; mat.SetTexture("_Tex", mon); mat.SetVector(IRO, new Vector4(1, 1, 1, 0)); root = new GameObject("巨大騎兵_試作一号"); int n = (int)Kyohei.B.N; for (int i = 0; i < n; i++) { var o = i == 0 ? root : new GameObject("骨_" + (Kyohei.B)i); hone[i] = o.transform; if (i > 0) { int p = (int)Kyohei.Par[i]; o.transform.SetParent(hone[p], false); o.transform.localPosition = U(Kyohei.Rest[i] - Kyohei.Rest[p]); } }
            if (merge) { for (int i = 0; i < n; i++) { var k = new Kata(); foreach (var q in g.parts) if ((int)q.bone == i) k.Add(q.k); if (k.t.Count > 0) Put("形_" + (Kyohei.B)i, hone[i], k, null); } } else foreach (var q in g.parts) Put(q.name, hone[(int)q.bone], q.k, q);
        }
        MeshRenderer Put(string name, Transform p, Kata k, Kyohei.Buhin b) { var o = new GameObject(name); o.transform.SetParent(p, false); o.AddComponent<MeshFilter>().sharedMesh = Men(k, name); var m = o.AddComponent<MeshRenderer>(); m.sharedMaterial = mat; m.shadowCastingMode = ShadowCastingMode.Off; m.receiveShadows = false; m.lightProbeUsage = LightProbeUsage.Off; m.reflectionProbeUsage = ReflectionProbeUsage.Off; r.Add(m); of.Add(b); if (b == null || (b.f & Kyohei.F.Kage) != 0) Kageboshi.r.Add(m); return m; }
        public static Vector3 U(V3 v) { return new Vector3(v.x, v.y, v.z); }
        /// <summary>Kata を Unity の面へ。uv = 場所（m）とふち、uv2 = 種類・光・種、uv3 = 輪かくの線を太らせる向き</summary>
        public static Mesh Men(Kata k, string name)
        {
            int n = k.p.Count; var m = new Mesh { name = name, hideFlags = HideFlags.DontSave, indexFormat = n > 65000 ? IndexFormat.UInt32 : IndexFormat.UInt16 }; var p = new List<Vector3>(n); var q = new List<Vector3>(n); var c = new List<Color>(n); var u = new List<Vector4>(n); var w = new List<Vector4>(n); var s = new List<Vector3>(n);
            for (int i = 0; i < n; i++) { p.Add(U(k.p[i])); q.Add(U(k.n[i])); c.Add(new Color(k.c[i].r, k.c[i].g, k.c[i].b, k.c[i].a)); u.Add(new Vector4(k.u[i], k.v[i], k.e[i], 0)); w.Add(new Vector4(k.k[i].x, k.k[i].y, k.k[i].z, 0)); s.Add(U(k.s[i])); }
            m.SetVertices(p); m.SetNormals(q); m.SetColors(c); m.SetUVs(0, u); m.SetUVs(1, w); m.SetUVs(2, s); m.SetTriangles(k.t, 0, false); m.RecalculateBounds(); return m;
        }
        /// <summary>いまの姿（Ugoki）を、骨へうつす</summary>
        public void Sugata(Ugoki u) { for (int i = 0; i < hone.Length; i++) { var q = u.G[i]; hone[i].SetPositionAndRotation(U(u.W[i]), new Quaternion(q.x, q.y, q.z, q.w)); } }
        /// <summary>時刻と光（ひび・目）、こわれ具合、風</summary>
        public void Hikari(float time, float hibi, float me, float koware, float kaze) { mat.SetVector(KYO, new Vector4(time, hibi, me, 0)); mat.SetVector(KYO2, new Vector4(koware, 0, kaze, 0)); }
    }
}
