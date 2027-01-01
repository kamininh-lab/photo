using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using Unity.Collections;
using UnityEngine;
using UnityEngine.Rendering;

namespace Kaeri
{
    /// <summary>光・炎・けむり。つぶと、その場かぎりの板・線を、奥から順に 1 つの面へまとめる</summary>
    public sealed class Fx
    {
        public const int HIKARI = 0, SEN = 1, KEMURI = 2, BAKUHA = 3, WA = 4, BEAM = 5, MAKU = 6, HONOO = 7;
        [StructLayout(LayoutKind.Sequential)] struct T { public Vector3 p; public Vector4 c, uv; }
        struct Ita { public Vector3 a, b, c, d; public Vector4 col, k; public float z; }
        public struct Tsubu { public Vector3 p, v; public float r0, r1, t, life, rot, rv, drag, heat; public int kind, koma; public Color c; }
        const int MAX = 2400; readonly Ita[] it = new Ita[MAX]; readonly float[] key = new float[MAX]; readonly int[] ord = new int[MAX]; int n; public readonly List<Tsubu> ts = new List<Tsubu>(1200);
        readonly Mesh mesh; NativeArray<T> buf; Vector3 eye, R, U, F; public Material mat; System.Random rn = new System.Random(5); public int Kazu { get { return n; } }
        public float R01 { get { return (float)rn.NextDouble(); } }
        public Vector3 RS { get { float z = R01 * 2 - 1, a = R01 * 6.2832f, r = Mathf.Sqrt(1 - z * z); return new Vector3(Mathf.Cos(a) * r, Mathf.Sin(a) * r, z); } }

        public Fx(Material m, Transform oya)
        {
            mat = m; mesh = new Mesh { name = "fx", hideFlags = HideFlags.HideAndDontSave }; mesh.MarkDynamic(); mesh.SetVertexBufferParams(MAX * 4, new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.Float32, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.Float32, 4));
            var ix = new ushort[MAX * 6]; for (int i = 0; i < MAX; i++) { int o = i * 6, v = i * 4; ix[o] = (ushort)v; ix[o + 1] = (ushort)(v + 1); ix[o + 2] = (ushort)(v + 2); ix[o + 3] = (ushort)v; ix[o + 4] = (ushort)(v + 2); ix[o + 5] = (ushort)(v + 3); }
            mesh.SetIndexBufferParams(ix.Length, IndexFormat.UInt16); mesh.SetIndexBufferData(ix, 0, 0, ix.Length); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 1e6f); buf = new NativeArray<T>(MAX * 4, Allocator.Persistent);
            var g = new GameObject("fx") { hideFlags = HideFlags.DontSave }; g.transform.SetParent(oya, false); g.AddComponent<MeshFilter>().sharedMesh = mesh; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = m; r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false;
        }
        public void Kesu() { ts.Clear(); n = 0; }
        public void Hajime(Camera c) { n = 0; eye = c.transform.position; R = c.transform.right; U = c.transform.up; F = c.transform.forward; }

        // ---------- その場かぎり ----------
        void Put(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Vector4 col, Vector4 k, float z) { if (n >= MAX) return; it[n] = new Ita { a = a, b = b, c = c, d = d, col = col, k = k, z = z }; key[n] = -z; ord[n] = n; n++; }
        /// <summary>こちらを向いた板</summary>
        public void Hi(int kind, Vector3 p, float r, Color c, float w = 0, float rot = 0)
        {
            var q = p - eye; float z = Vector3.Dot(q, F); if (z < -r || q.sqrMagnitude > 3.6e7f) return; float cs = Mathf.Cos(rot) * r, sn = Mathf.Sin(rot) * r; Vector3 x = R * cs + U * sn, y = U * cs - R * sn; Put(p - x - y, p - x + y, p + x + y, p + x - y, c, new Vector4(kind, w), z);
        }
        /// <summary>a から b への線（幅は半分の太さ）</summary>
        public void Sen(int kind, Vector3 a, Vector3 b, float r, Color c, float w = 0.5f, float r2 = -1)
        {
            if (r2 < 0) r2 = r; var m = (a + b) * 0.5f; var s = Vector3.Cross(b - a, m - eye); float l = s.magnitude; if (l < 1e-5f) return; s /= l; Put(a - s * r, a + s * r, b + s * r2, b - s * r2, c, new Vector4(kind, w), Mathf.Max(0.1f, Vector3.Dot(m - eye, F)));
        }
        /// <summary>向きの決まった板（輪など）</summary>
        public void Ita4(int kind, Vector3 p, Vector3 x, Vector3 y, Color c, float w = 0) { Put(p - x - y, p - x + y, p + x + y, p + x - y, c, new Vector4(kind, w), Vector3.Dot(p - eye, F)); }

        // ---------- つぶ ----------
        public void Tsu(Tsubu t) { if (ts.Count < 1150) ts.Add(t); }
        public void Bakuha(Vector3 p, float r, Vector3 v, float life = 1.1f, int kemu = 3)
        {
            Tsu(new Tsubu { kind = BAKUHA, p = p, v = v, r0 = r * 1.15f, r1 = r * 1.5f, life = life, rot = R01 * 6.28f, rv = (R01 - 0.5f) * 0.5f, c = new Color(1, 1, 1, 0.95f) }); Tsu(new Tsubu { kind = HIKARI, p = p, v = v, r0 = r * 3.4f, r1 = r * 1.2f, life = 0.32f, c = new Color(3.6f, 1.7f, 0.65f, 0) });
            for (int i = 0; i < kemu; i++) { var d = RS; Tsu(new Tsubu { kind = BAKUHA, p = p + d * r * 0.6f, v = v + d * r * 0.5f, r0 = r * 0.6f, r1 = r * 1.0f, t = -0.05f * i, life = life * (0.8f + R01 * 0.5f), rot = R01 * 6.28f, c = new Color(1, 1, 1, 0.9f) }); } Hibana(p, v, 10 + (int)(r * 0.5f), r * 3.5f, 0.9f);
        }
        public void Hibana(Vector3 p, Vector3 v, int k, float sp, float life) { for (int i = 0; i < k; i++) Tsu(new Tsubu { kind = SEN, p = p, v = v + RS * sp * (0.35f + R01), r0 = 0.10f + 0.10f * R01, r1 = 0.02f, life = life * (0.4f + R01 * 0.8f), drag = 0.8f, c = new Color(6f, 2.4f, 0.6f, 0) }); }
        public void Kemuri(Vector3 p, Vector3 v, float r0, float r1, float life, Color c, float heat = 0) { Tsu(new Tsubu { kind = KEMURI, p = p, v = v, r0 = r0, r1 = r1, life = life, rot = R01 * 6.28f, rv = (R01 - 0.5f) * 0.6f, koma = (int)(R01 * 15.99f), c = c, heat = heat }); }
        public void Wa(Vector3 p, Vector3 v, float r0, float r1, float life, Color c) { Tsu(new Tsubu { kind = WA, p = p, v = v, r0 = r0, r1 = r1, life = life, c = c }); }

        public void Tick(float dt)
        {
            for (int i = ts.Count - 1; i >= 0; i--) { var t = ts[i]; t.t += dt; if (t.t >= t.life) { ts[i] = ts[ts.Count - 1]; ts.RemoveAt(ts.Count - 1); continue; } if (t.t > 0) { t.p += t.v * dt; if (t.drag > 0) t.v *= Mathf.Exp(-t.drag * dt); t.rot += t.rv * dt; } ts[i] = t; }
        }
        public void Owari()
        {
            foreach (var t in ts)
            {
                if (t.t < 0) continue; float u = t.t / t.life, r = Mathf.Lerp(t.r0, t.r1, 1 - (1 - u) * (1 - u)); var c = t.c; if (t.kind == HIKARI || t.kind == BAKUHA) { float e = Mathf.Clamp01(((t.p - eye).magnitude - r * 0.5f) / (r * 2.2f)); if (e <= 0.02f) continue; c *= e; } switch (t.kind)
                {
                    case BAKUHA: Hi(BAKUHA, t.p, r, c, u * 0.985f, t.rot); break;
                    case KEMURI: c.a *= Mathf.Min(1, u * 8) * (1 - u) * (1 - u); Hi(KEMURI, t.p, r, c, t.koma + Mathf.Min(0.95f, t.heat * (1 - u) * (1 - u)), t.rot); break;
                    case SEN: { c *= 1 - u; var d = t.v * 0.028f; Sen(SEN, t.p - d, t.p + d, r + 0.03f, c, 0.3f); break; }
                    default: c *= (1 - u) * (1 - u); Hi(t.kind, t.p, r, c, 0, t.rot); break;
                }
            }
            Array.Sort(key, ord, 0, n); for (int i = 0; i < n; i++)
            {
                var q = it[ord[i]]; int o = i * 4; var k = q.k; buf[o] = new T { p = q.a, c = q.col, uv = new Vector4(0, 0, k.x, k.y) }; buf[o + 1] = new T { p = q.b, c = q.col, uv = new Vector4(0, 1, k.x, k.y) }; buf[o + 2] = new T { p = q.c, c = q.col, uv = new Vector4(1, 1, k.x, k.y) }; buf[o + 3] = new T { p = q.d, c = q.col, uv = new Vector4(1, 0, k.x, k.y) };
            }
            if (n > 0) mesh.SetVertexBufferData(buf, 0, 0, n * 4, 0, MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices); mesh.SetSubMesh(0, new SubMeshDescriptor(0, n * 6) { bounds = new Bounds(Vector3.zero, Vector3.one * 1e6f) }, MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices);
        }
        public void Dispose() { if (buf.IsCreated) buf.Dispose(); }
    }
}
