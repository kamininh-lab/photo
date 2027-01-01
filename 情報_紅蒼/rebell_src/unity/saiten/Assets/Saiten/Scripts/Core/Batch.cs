using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Rendering;

namespace Saiten
{
    /// <summary>1 コマごとに組み立てなおす、板のまとまり（光・けむり・しぶき・チョークの線）</summary>
    public sealed class Batch
    {
        [StructLayout(LayoutKind.Sequential)] struct V { public Vector3 p; public Color32 c; public Vector3 uv; }
        /// <summary>描かずに、時間だけ進める（検査で、何こまも一度に進めるとき）</summary>
        public static bool mute;
        readonly V[] v; readonly Mesh mesh; int n; readonly int max; public readonly Material mat; readonly RenderParams rp; public int Count { get { return n / 4; } }
        public Batch(int quads, Material m)
        {
            max = quads * 4; v = new V[max]; mat = m; mesh = new Mesh { name = "光の板", hideFlags = HideFlags.DontSave }; mesh.MarkDynamic(); mesh.SetVertexBufferParams(max, new VertexAttributeDescriptor(VertexAttribute.Position), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0)); var I = new ushort[quads * 6]; for (int i = 0; i < quads; i++) { int a = i * 4, b = i * 6; I[b] = (ushort)a; I[b + 1] = (ushort)(a + 1); I[b + 2] = (ushort)(a + 2); I[b + 3] = (ushort)a; I[b + 4] = (ushort)(a + 2); I[b + 5] = (ushort)(a + 3); }
            mesh.SetIndexBufferParams(I.Length, IndexFormat.UInt16); mesh.SetIndexBufferData(I, 0, 0, I.Length); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 6000); rp = new RenderParams(m) { worldBounds = mesh.bounds, shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false };
        }
        public void Begin() { n = 0; }
        /// <summary>角の順は、左下・左上・右上・右下。t = 絵の場所（u0 v0 u1 v1）、k = 明るさ</summary>
        public void Quad(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Vector4 t, Color32 ca, Color32 cb, Color32 cc, Color32 cd, float k)
        {
            if (n + 4 > max) return; v[n] = new V { p = a, c = ca, uv = new Vector3(t.x, t.y, k) }; v[n + 1] = new V { p = b, c = cb, uv = new Vector3(t.x, t.w, k) }; v[n + 2] = new V { p = c, c = cc, uv = new Vector3(t.z, t.w, k) }; v[n + 3] = new V { p = d, c = cd, uv = new Vector3(t.z, t.y, k) }; n += 4;
        }
        public void Quad(Vector3 o, Vector3 r, Vector3 u, Vector4 t, Color32 c, float k) { Quad(o - r - u, o - r + u, o + r + u, o + r - u, t, c, c, c, c, k); }
        const MeshUpdateFlags F = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices | MeshUpdateFlags.DontNotifyMeshUsers | MeshUpdateFlags.DontResetBoneBounds;
        public void End() { if (n == 0 || mute) return; mesh.SetVertexBufferData(v, 0, 0, n, 0, F); mesh.SetSubMesh(0, new SubMeshDescriptor(0, n / 4 * 6) { bounds = mesh.bounds, vertexCount = n }, F); Graphics.RenderMesh(rp, mesh, 0, Matrix4x4.identity); }
    }

    /// <summary>
    /// 毎コマ場所の変わる小さな物（鋲、しぼりの羽根、紅い月、チョーク、とび散る破片）。形（Kata）を CPU で置いて 1 つの面にまとめ、鋼の塗りで描く。
    /// 点の並びは KyoView.Men と同じ（84 バイト）
    /// </summary>
    public sealed class Komono
    {
        [StructLayout(LayoutKind.Sequential)] struct V { public Vector3 p, n; public Vector4 c, u, k; public Vector3 s; }
        sealed class M { public V[] v; public ushort[] t; }
        readonly List<M> kata = new List<M>(); readonly V[] v; readonly ushort[] t; int nv, nt; readonly Mesh mesh; public readonly Material mat; readonly RenderParams rp; public int Count { get { return nv; } }
        public Komono(int verts, Shader s, Texture2D tex)
        {
            v = new V[verts]; t = new ushort[verts * 3]; mat = new Material(s) { name = "小さな物" }; mat.SetTexture("_Tex", tex); mat.SetVector(KyoView.IRO, new Vector4(1, 1, 1, 0)); mesh = new Mesh { name = "小さな物", hideFlags = HideFlags.DontSave }; mesh.MarkDynamic();
            mesh.SetVertexBufferParams(verts, new VertexAttributeDescriptor(VertexAttribute.Position), new VertexAttributeDescriptor(VertexAttribute.Normal), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.Float32, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.Float32, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord1, VertexAttributeFormat.Float32, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord2, VertexAttributeFormat.Float32, 3));
            mesh.SetIndexBufferParams(t.Length, IndexFormat.UInt16); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 6000); rp = new RenderParams(mat) { worldBounds = mesh.bounds, shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false };
        }
        /// <summary>形を 1 つ覚える。返り値は、置くときの番号</summary>
        public int Oboeru(Kata k)
        {
            int n = k.p.Count; var m = new M { v = new V[n], t = new ushort[k.t.Count] }; for (int i = 0; i < n; i++) m.v[i] = new V { p = KyoView.U(k.p[i]), n = KyoView.U(k.n[i]), c = new Vector4(k.c[i].r, k.c[i].g, k.c[i].b, k.c[i].a), u = new Vector4(k.u[i], k.v[i], k.e[i], 0), k = new Vector4(k.k[i].x, k.k[i].y, k.k[i].z, 0), s = KyoView.U(k.s[i]) }; for (int i = 0; i < m.t.Length; i++) m.t[i] = (ushort)k.t[i]; kata.Add(m); return kata.Count - 1;
        }
        public void Begin() { nv = nt = 0; }
        /// <summary>置く。q = 向き、s = 大きさ、hikari = 光る所（種類 4 と 10）の強さ、iro = 光る所の色</summary>
        public void Oku(int id, Vector3 p, Quaternion q, float s, float hikari = 1, Color? iro = null) { Oku(id, p, q * Vector3.right * s, q * Vector3.up * s, q * Vector3.forward * s, hikari, iro); }
        public void Oku(int id, Vector3 p, Vector3 X, Vector3 Y, Vector3 Z, float hikari = 1, Color? iro = null)
        {
            var m = kata[id]; int n = m.v.Length, b = nv; if (b + n > v.Length || nt + m.t.Length > t.Length || b + n > 65000) return; Vector3 x = X.normalized, y = Y.normalized, z = Z.normalized; for (int i = 0; i < n; i++)
            {
                var a = m.v[i]; a.p = p + X * a.p.x + Y * a.p.y + Z * a.p.z; a.n = x * a.n.x + y * a.n.y + z * a.n.z; a.s = x * a.s.x + y * a.s.y + z * a.s.z; if (a.k.x > 3.5f && a.k.x < 4.5f || a.k.x > 9.5f && a.k.x < 10.5f) { a.k.y *= hikari; if (iro.HasValue && a.k.x < 5) { var c = iro.Value; a.c = new Vector4(c.r, c.g, c.b, 1); } } v[b + i] = a;
            }
            for (int i = 0; i < m.t.Length; i++) t[nt + i] = (ushort)(m.t[i] + b); nv += n; nt += m.t.Length;
        }
        const MeshUpdateFlags F = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices | MeshUpdateFlags.DontNotifyMeshUsers | MeshUpdateFlags.DontResetBoneBounds;
        public void End(float time) { if (nt == 0 || Batch.mute) return; mat.SetVector(KyoView.KYO, new Vector4(time, 1, 1, 0)); mat.SetVector(KyoView.KYO2, Vector4.zero); mesh.SetVertexBufferData(v, 0, 0, nv, 0, F); mesh.SetIndexBufferData(t, 0, 0, nt, F); mesh.SetSubMesh(0, new SubMeshDescriptor(0, nt) { bounds = mesh.bounds, vertexCount = nv }, F); Graphics.RenderMesh(rp, mesh, 0, Matrix4x4.identity); }
    }
}
