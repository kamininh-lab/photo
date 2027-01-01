using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Rendering;

namespace Akari
{
    /// <summary>景色の点。どの形も、この 28 バイトの並びで GPU へわたす</summary>
    [StructLayout(LayoutKind.Sequential)] public struct Ten { public Vector3 p; public Color32 n, c; public ushort u, v, s, t; }

    /// <summary>形を組む道具</summary>
    public sealed class Kata
    {
        public Ten[] v = new Ten[1024]; public int[] i = new int[3072]; public int nv, ni;
        static readonly VertexAttributeDescriptor[] L = { new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Normal, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.Float16, 4) };
        const MeshUpdateFlags F = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices | MeshUpdateFlags.DontNotifyMeshUsers | MeshUpdateFlags.DontResetBoneBounds;
        public static ushort H(float x) { return Mathf.FloatToHalf(x); }
        public static Color32 N(Vector3 n) { return new Color32((byte)(n.x * 127 + 127.5f), (byte)(n.y * 127 + 127.5f), (byte)(n.z * 127 + 127.5f), 255); }
        public void Clear() { nv = ni = 0; }
        public int Add(Vector3 p, Color32 n, Color32 c, float a = 0, float b = 0, float s = 0, float t = 0) { if (nv == v.Length) System.Array.Resize(ref v, nv * 2); v[nv] = new Ten { p = p, n = n, c = c, u = H(a), v = H(b), s = H(s), t = H(t) }; return nv++; }
        public void Tri(int a, int b, int c) { if (ni + 3 > i.Length) System.Array.Resize(ref i, i.Length * 2); i[ni++] = a; i[ni++] = b; i[ni++] = c; }
        public void Quad(int a, int b, int c, int d) { Tri(a, b, c); Tri(a, c, d); }
        /// <summary>四角（表から見て時計回り）。uv は角ごと</summary>
        public void Men(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Color32 col, Vector4 ua = default, Vector4 ub = default, Vector4 uc = default, Vector4 ud = default)
        {
            var n = N(Vector3.Cross(b - a, c - a).normalized); int k = Add(a, n, col, ua.x, ua.y, ua.z, ua.w); Add(b, n, col, ub.x, ub.y, ub.z, ub.w); Add(c, n, col, uc.x, uc.y, uc.z, uc.w); Add(d, n, col, ud.x, ud.y, ud.z, ud.w); Quad(k, k + 1, k + 2, k + 3);
        }
        public Mesh Make(string name, Bounds b, Mesh m = null)
        {
            if (m == null) m = new Mesh { name = name, hideFlags = HideFlags.HideAndDontSave }; m.SetVertexBufferParams(Mathf.Max(nv, 1), L); m.SetVertexBufferData(v, 0, 0, Mathf.Max(nv, 1), 0, F); m.SetIndexBufferParams(Mathf.Max(ni, 3), IndexFormat.UInt32); if (ni == 0) { i[0] = i[1] = i[2] = 0; } m.SetIndexBufferData(i, 0, 0, Mathf.Max(ni, 3), F); m.subMeshCount = 1; m.SetSubMesh(0, new SubMeshDescriptor(0, Mathf.Max(ni, 3), MeshTopology.Triangles) { firstVertex = 0, vertexCount = Mathf.Max(nv, 1), bounds = b }, F); m.bounds = b; return m;
        }
        public static readonly Bounds ZENBU = new Bounds(Vector3.zero, Vector3.one * 400000);
        /// <summary>色（0〜1）→ 点の色。a は種類の印</summary>
        public static Color32 C(float r, float g, float b, float a = 0) { return new Color(r, g, b, a); }
        /// <summary>場面に置く物を作る</summary>
        public static MeshRenderer Oku(string name, Mesh m, Material mat, Transform oya = null)
        {
            var g = new GameObject(name); if (oya != null) g.transform.SetParent(oya, false); g.AddComponent<MeshFilter>().sharedMesh = m; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = LightProbeUsage.Off; r.reflectionProbeUsage = ReflectionProbeUsage.Off; return r;
        }
    }
}
