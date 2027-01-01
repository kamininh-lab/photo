using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using Unity.Collections;
using UnityEngine;
using UnityEngine.Rendering;

namespace Kaeri
{
    /// <summary>距離の箱。表面までの距離（中はマイナス）を、その場で読む</summary>
    public sealed class Sdf
    {
        public Vector3 lo; public float c; public int nx, ny, nz; public sbyte[] d;
        float G(int x, int y, int z) { return d[(z * ny + y) * nx + x] * 0.25f; }
        public float At(Vector3 p)
        {
            float fx = (p.x - lo.x) / c, fy = (p.y - lo.y) / c, fz = (p.z - lo.z) / c, ox = Mathf.Clamp(fx, 0, nx - 1.001f), oy = Mathf.Clamp(fy, 0, ny - 1.001f), oz = Mathf.Clamp(fz, 0, nz - 1.001f);
            float far = new Vector3(fx - ox, fy - oy, fz - oz).magnitude * c; int x = (int)ox, y = (int)oy, z = (int)oz; float u = ox - x, v = oy - y, w = oz - z;
            float a = Mathf.Lerp(Mathf.Lerp(G(x, y, z), G(x + 1, y, z), u), Mathf.Lerp(G(x, y + 1, z), G(x + 1, y + 1, z), u), v), b = Mathf.Lerp(Mathf.Lerp(G(x, y, z + 1), G(x + 1, y, z + 1), u), Mathf.Lerp(G(x, y + 1, z + 1), G(x + 1, y + 1, z + 1), u), v); return Mathf.Lerp(a, b, w) + far;
        }
    }

    public sealed class Model { public string name; public Mesh mesh; public Sdf sdf; public Bounds b; public float maru; }

    [StructLayout(LayoutKind.Sequential)] public struct Ten { public Vector3 p; public uint n, c; public Ten(Vector3 p, Vector3 n, float ao, Color32 c) { this.p = p; this.n = Kata.N8(n, ao); this.c = (uint)(c.r | c.g << 8 | c.b << 16 | c.a << 24); } }

    /// <summary>Blender で作った形（入れ物）を、Unity の形にする</summary>
    public static class Kata
    {
        public static readonly VertexAttributeDescriptor[] V = { new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Normal, VertexAttributeFormat.SNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4) };
        static readonly Dictionary<string, Model> all = new Dictionary<string, Model>();
        public static Model M(string k) { if (all.TryGetValue(k, out var m)) return m; throw new Exception("形がありません " + k); }
        static uint B(float v) { return (uint)(byte)(sbyte)Mathf.RoundToInt(Mathf.Clamp(v, -1, 1) * 127); }
        public static uint N8(Vector3 n, float ao) { return B(n.x) | B(n.y) << 8 | B(n.z) << 16 | B(ao) << 24; }

        public static void Load(string file)
        {
            var raw = Host.Pack(file); if (raw == null) { Debug.LogError("入れ物がありません " + file); return; } var pk = new Pack(raw); foreach (var k in new List<string>(pk.head.Keys)) { if (k == "$") continue; all[k] = One(pk, k); }
        }
        static Model One(Pack pk, string k)
        {
            var h = pk.head[k]; float[] lo = h["lo"].Floats, sc = h["sc"].Floats; int n = h.I("n"); var p = pk.B(k + ".p"); var nn = pk.B(k + ".n"); var c = pk.B(k + ".c"); var ix = pk.I(k + ".i"); var v = new NativeArray<Ten>(n, Allocator.Temp); for (int i = 0; i < n; i++)
            {
                int o = i * 6, q = i * 4; v[i] = new Ten { p = new Vector3(lo[0] + (p[o] | p[o + 1] << 8) * sc[0], lo[1] + (p[o + 2] | p[o + 3] << 8) * sc[1], lo[2] + (p[o + 4] | p[o + 5] << 8) * sc[2]), n = (uint)(nn[q] | nn[q + 1] << 8 | nn[q + 2] << 16 | nn[q + 3] << 24), c = (uint)(c[q] | c[q + 1] << 8 | c[q + 2] << 16 | c[q + 3] << 24) };
            }
            var m = new Model { name = k, mesh = Make(k, v, ix) }; m.b = m.mesh.bounds; var d = h["d"]; if (!d.IsNull) { var l = d["lo"].Floats; var g = d["n"]; var by = pk.B(k + ".d"); var s = new Sdf { lo = new Vector3(l[0], l[1], l[2]), c = d.F("c"), nx = g[0].Int, ny = g[1].Int, nz = g[2].Int, d = new sbyte[by.Length] }; Buffer.BlockCopy(by, 0, s.d, 0, by.Length); m.sdf = s; }
            if (k.StartsWith("rock")) { m.sdf = null; m.maru = 0.98f; } return m;
        }
        public static Mesh Make(string name, NativeArray<Ten> v, int[] ix)
        {
            var m = new Mesh { name = name, hideFlags = HideFlags.HideAndDontSave }; m.SetVertexBufferParams(v.Length, V); m.SetVertexBufferData(v, 0, 0, v.Length); v.Dispose(); m.indexFormat = m.vertexCount > 65535 ? IndexFormat.UInt32 : IndexFormat.UInt16; m.SetIndices(ix, MeshTopology.Triangles, 0, true); m.RecalculateBounds(); m.UploadMeshData(true); return m;
        }

        /// <summary>星砂号（絵つき。1 つ目 = 船体、2 つ目 = 布）</summary>
        public static Mesh Fune()
        {
            var pk = new Pack(Host.Pack("ship.pack")); var p = pk.F("p"); var n = pk.B("n"); var uv = pk.F("uv"); int c = p.Length / 3; var P = new Vector3[c]; var N = new Vector3[c]; var U = new Vector2[c]; for (int i = 0; i < c; i++) { P[i] = new Vector3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); N[i] = new Vector3((sbyte)n[i * 3], (sbyte)n[i * 3 + 1], (sbyte)n[i * 3 + 2]) / 127f; U[i] = new Vector2(uv[i * 2] / 65535f, uv[i * 2 + 1] / 65535f); }
            var m = new Mesh { name = "hoshizuna", hideFlags = HideFlags.HideAndDontSave, indexFormat = IndexFormat.UInt32 }; m.vertices = P; m.normals = N; m.uv = U; m.subMeshCount = 2; m.SetIndices(pk.I("i0"), MeshTopology.Triangles, 0); m.SetIndices(pk.I("i1"), MeshTopology.Triangles, 1); m.RecalculateBounds(); m.UploadMeshData(true); return m;
        }
    }
}
