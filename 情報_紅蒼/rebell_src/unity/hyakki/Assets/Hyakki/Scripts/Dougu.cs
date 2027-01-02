using System;
using System.Collections.Generic;
using System.Globalization;
using System.Runtime.InteropServices;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering;

namespace Hyakki
{
    /// <summary>形の箱（mamono.bytes・keshiki.bytes）。Blender の台本が書き出した、形・向き・色</summary>
    public static class Hako
    {
        public sealed class K { public Mesh m; public Vector3 pv; }
        static readonly Dictionary<string, K> all = new Dictionary<string, K>(); [StructLayout(LayoutKind.Sequential)] struct Ten { public ushort x, y, z, w; public sbyte a, b, c, d; public Color32 col; }
        /// <summary>地面の点（高さを読むために、とっておく）</summary>
        public static Vector3[] chi;
        public static K Get(string n) { if (all.Count == 0 || !all.TryGetValue(n, out var q) || q.m == null) { all.Clear(); Yomu("mamono"); Yomu("keshiki"); } return all[n]; }
        static void Yomu(string f)
        {
            var ta = Resources.Load<TextAsset>(f); var b = ta.bytes; int p = 0; int I() { int v = BitConverter.ToInt32(b, p); p += 4; return v; } float F() { float v = BitConverter.ToSingle(b, p); p += 4; return v; } int n = I();
            for (int i = 0; i < n; i++)
            {
                int l = I(); string nm = Encoding.UTF8.GetString(b, p, l); p += l; var lo = new Vector3(F(), F(), F()); var ex = new Vector3(F(), F(), F()); var pv = new Vector3(F(), F(), F()); int nv = I(), ni = I(); bool big = I() != 0; var P = new Vector3[nv]; var N = new Vector3[nv]; var C = new Color32[nv]; int q = p, r = p + nv * 8, s = p + nv * 12;
                for (int k = 0; k < nv; k++) { P[k] = new Vector3(lo.x + ex.x * BitConverter.ToUInt16(b, q + k * 8) / 65535f, lo.y + ex.y * BitConverter.ToUInt16(b, q + k * 8 + 2) / 65535f, lo.z + ex.z * BitConverter.ToUInt16(b, q + k * 8 + 4) / 65535f); N[k] = new Vector3((sbyte)b[r + k * 4] / 127f, (sbyte)b[r + k * 4 + 1] / 127f, (sbyte)b[r + k * 4 + 2] / 127f); C[k] = new Color32(b[s + k * 4], b[s + k * 4 + 1], b[s + k * 4 + 2], b[s + k * 4 + 3]); }
                p = s + nv * 4; var m = new Mesh { name = nm, hideFlags = HideFlags.DontSave, indexFormat = big ? IndexFormat.UInt32 : IndexFormat.UInt16 }; m.vertices = P; m.normals = N; m.colors32 = C; if (big) { var T = new int[ni]; for (int k = 0; k < ni; k++) T[k] = BitConverter.ToInt32(b, p + k * 4); p += ni * 4; m.triangles = T; } else { var T = new ushort[ni]; for (int k = 0; k < ni; k++) T[k] = BitConverter.ToUInt16(b, p + k * 2); p += ni * 2 + (ni % 2) * 2; m.SetTriangles(T, 0); }
                if (nm == "chi") chi = P; m.RecalculateBounds(); m.UploadMeshData(true); all[nm] = new K { m = m, pv = pv };
            }
            Resources.UnloadAsset(ta);
        }
        public static Material Mat(string sh) { var s = Resources.Load<Shader>(sh); return new Material(s) { hideFlags = HideFlags.DontSave }; }
        /// <summary>形を 1 つ、親の下に置く（形は、つけ根が原点）。hidari = 左右をうらがえす</summary>
        public static Transform Oku(string n, Transform oya, Material m, bool hidari = false, bool kage = false)
        {
            var k = Get(n); var g = new GameObject(n) { hideFlags = HideFlags.DontSave }; var t = g.transform; t.SetParent(oya, false); t.localPosition = hidari ? new Vector3(-k.pv.x, k.pv.y, k.pv.z) : k.pv; if (hidari) t.localScale = new Vector3(-1, 1, 1); g.AddComponent<MeshFilter>().sharedMesh = k.m; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = m; r.shadowCastingMode = kage ? ShadowCastingMode.On : ShadowCastingMode.Off; r.receiveShadows = kage; r.lightProbeUsage = LightProbeUsage.Off; r.reflectionProbeUsage = ReflectionProbeUsage.Off; return t;
        }
    }

    public static class M
    {
        public static uint seed = 12345; public static float R() { seed ^= seed << 13; seed ^= seed >> 17; seed ^= seed << 5; return (seed & 0xffffff) / 16777216f; }
        public static float R(float a, float b) { return a + (b - a) * R(); }
        public static Vector3 V(float x, float y, float z) { return new Vector3(x, y, z); }
        public static Vector3 Ball(float r) { Vector3 v; do v = new Vector3(R(-1, 1), R(-1, 1), R(-1, 1)); while (v.sqrMagnitude > 1); return v * r; }
        public static float Ss(float a, float b, float x) { float t = Mathf.Clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
        public static float K(float rate, float dt) { return 1 - Mathf.Exp(-rate * dt); }
        /// <summary>線分 ab と点 c のいちばん近い所（0..1）</summary>
        public static float Near(Vector3 a, Vector3 b, Vector3 c, out float d) { var u = b - a; float t = Mathf.Clamp01(Vector3.Dot(c - a, u) / Mathf.Max(u.sqrMagnitude, 1e-6f)); d = Vector3.Distance(a + u * t, c); return t; }
        public static Vector3 Cr(Vector3 a, Vector3 b, Vector3 c, Vector3 d, float t) { return 0.5f * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
    }

    /// <summary>小さな JSON 読み</summary>
    public sealed class Js
    {
        enum K { Null, Bool, Num, Str, Arr, Obj }
        K k; double n; string s; List<Js> a; Dictionary<string, Js> o; public static readonly Js Null = new Js();
        public float Num { get { return (float)n; } } public int Count { get { return a != null ? a.Count : 0; } }
        public Js this[int i] { get { return a != null && i >= 0 && i < a.Count ? a[i] : Null; } } public Js this[string q] { get { return o != null && o.TryGetValue(q, out var v) ? v : Null; } }
        public bool Has(string q) { return o != null && o.ContainsKey(q); }
        public float F(string q, float d = 0) { var v = this[q]; return v.k == K.Num ? (float)v.n : d; } public int I(string q, int d = 0) { var v = this[q]; return v.k == K.Num ? (int)Math.Round(v.n) : d; } public string S(string q, string d = "") { var v = this[q]; return v.k == K.Str ? v.s : d; } public bool B(string q, bool d = false) { var v = this[q]; return v.k == K.Null ? d : v.n != 0; }
        public static Js Parse(string t) { int p = 0; return Read(t, ref p); }
        static void Skip(string t, ref int p) { while (p < t.Length && t[p] <= ' ') p++; }
        static Js Read(string t, ref int p)
        {
            Skip(t, ref p); if (p >= t.Length) return Null; char c = t[p]; if (c == '{') { var r = new Js { k = K.Obj, o = new Dictionary<string, Js>() }; p++; Skip(t, ref p); if (t[p] == '}') { p++; return r; } while (true) { Skip(t, ref p); string key = Text(t, ref p); Skip(t, ref p); p++; r.o[key] = Read(t, ref p); Skip(t, ref p); if (t[p++] == '}') return r; } }
            if (c == '[') { var r = new Js { k = K.Arr, a = new List<Js>() }; p++; Skip(t, ref p); if (t[p] == ']') { p++; return r; } while (true) { r.a.Add(Read(t, ref p)); Skip(t, ref p); if (t[p++] == ']') return r; } }
            if (c == '"') return new Js { k = K.Str, s = Text(t, ref p) }; if (c == 't') { p += 4; return new Js { k = K.Bool, n = 1 }; } if (c == 'f') { p += 5; return new Js { k = K.Bool, n = 0 }; } if (c == 'n') { p += 4; return Null; }
            int q = p; while (p < t.Length && "+-0123456789.eE".IndexOf(t[p]) >= 0) p++; if (p == q) throw new Exception("JSON"); return new Js { k = K.Num, n = double.Parse(t.Substring(q, p - q), CultureInfo.InvariantCulture) };
        }
        static string Text(string t, ref int p) { var b = new StringBuilder(); p++; while (t[p] != '"') { char c = t[p++]; if (c == '\\') { c = t[p++]; if (c == 'n') c = '\n'; } b.Append(c); } p++; return b.ToString(); }
    }

    /// <summary>ページとのやりとり。Unity の中（Editor）では、bot と heard が代わりをする</summary>
    public static class Host
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void HyakkiPoll(float[] to, int n, float dt); [DllImport("__Internal")] static extern void HyakkiHud(float[] a, int n); [DllImport("__Internal")] static extern void HyakkiOn(string s);
        public static void Poll(float[] to, float dt) { HyakkiPoll(to, to.Length, dt); } public static void Hud(float[] a) { HyakkiHud(a, a.Length); } public static void Say(string s) { HyakkiOn(s); }
#else
        public static Action<string> heard; public static void Poll(float[] to, float dt) { Array.Clear(to, 0, to.Length); } public static void Hud(float[] a) { } public static void Say(string s) { if (heard != null) heard(s); }
#endif
    }
}
