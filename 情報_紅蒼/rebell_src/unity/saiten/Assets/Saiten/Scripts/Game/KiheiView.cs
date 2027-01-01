using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Rendering;

namespace Saiten
{
    /// <summary>小さな機兵の見える姿。骨の動きを読み、骨ごとの 3 行を塗りへわたす。近い物は細かい形、遠い物は軽い形</summary>
    public sealed class KiheiView
    {
        [StructLayout(LayoutKind.Sequential)] struct P { public Vector3 p, n; public Color32 c, b; }
        sealed class Clip { public int n; public float dur; public bool loop; public float[] q, t; }
        const int J = 29; static readonly int HONE = Shader.PropertyToID("_Hone"), HIKARI = Shader.PropertyToID("_Hikari"); static readonly Mesh[] mesh = new Mesh[2]; static readonly int[] par = new int[J]; static readonly Vector3[] rest = new Vector3[J]; static readonly Dictionary<string, Clip> clip = new Dictionary<string, Clip>();
        /// <summary>1 体ぶんの、いまの骨</summary>
        sealed class Ko { public readonly Quaternion[] q = new Quaternion[J], from = new Quaternion[J], G = new Quaternion[J]; public readonly Vector3[] W = new Vector3[J]; public readonly Vector4[] m = new Vector4[J * 3]; public readonly MaterialPropertyBlock b = new MaterialPropertyBlock(); public string clip = ""; public float fade = 1; public Vector3 t0, t1, f0, f1; public bool on; }
        readonly Ko[] ko = new Ko[8]; readonly Material mat; readonly KiheiTai tai;
        public KiheiView(KiheiTai tai, Shader s) { this.tai = tai; mat = new Material(s) { name = "機兵" }; for (int i = 0; i < ko.Length; i++) ko[i] = new Ko(); if (mesh[0] == null) Yomu(); }
        static void Yomu()
        {
            var p = new Pack(Host.Pack("kihei.tpk")); var B = p.head["bones"]; for (int i = 0; i < J; i++) { par[i] = B[i][1].Int; rest[i] = new Vector3(B[i][2].Num, B[i][3].Num, B[i][4].Num); } var C = p.head["clips"]; foreach (var k in C.Keys) clip[k] = new Clip { n = C[k].I("n"), dur = C[k].F("dur"), loop = C[k].I("loop") > 0, q = p.F("q_" + k), t = p.F("t_" + k) };
            for (int l = 0; l < 2; l++)
            {
                float[] a = p.F("p" + l), n = p.F("n" + l), w = p.F("w" + l), c = p.F("c" + l); byte[] b = p.B("b" + l), g = p.B("g" + l); int N = w.Length; var v = new P[N]; for (int i = 0; i < N; i++) v[i] = new P { p = new Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]), n = new Vector3(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]), c = new Color(c[i * 3], c[i * 3 + 1], c[i * 3 + 2], 1), b = new Color32(b[i * 2], b[i * 2 + 1], (byte)Mathf.RoundToInt(w[i] * 255), g[i]) }; var I = p.I("i" + l); var ix = new ushort[I.Length]; for (int i = 0; i < ix.Length; i++) ix[i] = (ushort)I[i];
                var m = new Mesh { name = "機兵_" + l, hideFlags = HideFlags.HideAndDontSave }; m.SetVertexBufferParams(N, new VertexAttributeDescriptor(VertexAttribute.Position), new VertexAttributeDescriptor(VertexAttribute.Normal), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.UNorm8, 4)); m.SetVertexBufferData(v, 0, 0, N); m.SetIndexBufferParams(ix.Length, IndexFormat.UInt16); m.SetIndexBufferData(ix, 0, 0, ix.Length); m.bounds = new Bounds(Vector3.zero, Vector3.one * 6000); m.SetSubMesh(0, new SubMeshDescriptor(0, ix.Length) { bounds = m.bounds, vertexCount = N }, MeshUpdateFlags.DontRecalculateBounds); mesh[l] = m;
            }
        }
        static void Toru(Clip c, float t, Quaternion[] q, out Vector3 a, out Vector3 b)
        {
            float x = c.loop ? Mathf.Repeat(t / c.dur, 1) : Mathf.Clamp01(t / c.dur); x *= c.n - 1; int i = Mathf.Min((int)x, c.n - 2); float f = x - i; Quaternion Q(int k) { return new Quaternion(c.q[k], c.q[k + 1], c.q[k + 2], c.q[k + 3]); } Vector3 T(int k) { return new Vector3(c.t[k], c.t[k + 1], c.t[k + 2]); } for (int j = 0; j < J; j++) q[j] = Quaternion.Slerp(Q((i * J + j) * 4), Q(((i + 1) * J + j) * 4), f); a = Vector3.Lerp(T(i * 6), T((i + 1) * 6), f); b = Vector3.Lerp(T(i * 6 + 3), T((i + 1) * 6 + 3), f);
        }
        /// <summary>胸の炉（弾の出る所）の、いまの場所</summary>
        public Vector3 Ro(int i) { return ko[i].on ? ko[i].W[28] : KyoView.U(tai.k[i].Ro); }
        public Vector3 Kao(int i) { return ko[i].on ? ko[i].W[5] + ko[i].G[5] * new Vector3(0, 0.12f, 0.2f) : KyoView.U(tai.k[i].Mune); }
        /// <summary>読みこみの間（題がひらく前の数こま）に、目の前へ、点より小さく描いておく。塗りの台本は、初めて描く時に組まれて画面が止まるので、機兵が出てくる時に止まらないように</summary>
        int atatame = 3; public void Atatameru(Vector3 at)
        {
            if (atatame <= 0 || Batch.mute) return; atatame--; var o = ko[0]; const float S = 0.01f; for (int j = 0; j < J; j++) { o.m[j * 3] = new Vector4(S, 0, 0, at.x); o.m[j * 3 + 1] = new Vector4(0, S, 0, at.y); o.m[j * 3 + 2] = new Vector4(0, 0, S, at.z); }
            o.b.SetVectorArray(HONE, o.m); o.b.SetVector(HIKARI, Vector4.zero); var rp = new RenderParams(mat) { matProps = o.b, worldBounds = new Bounds(at, Vector3.one * 2), shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false }; for (int l = 0; l < 2; l++) Graphics.RenderMesh(rp, mesh[l], 0, Matrix4x4.identity);
        }
        public void Tick(float time, float dt, Vector3 eye)
        {
            foreach (var h in tai.k)
            {
                var o = ko[h.id]; if (!h.on) { o.on = false; continue; } string id = h.clip == "" ? "daze" : h.clip; if (!clip.TryGetValue(id, out var c)) continue; if (!o.on) { o.on = true; o.clip = id; o.fade = 1; } else if (o.clip != id || h.ct < dt * 0.5f && !c.loop) { if (o.clip != id) { System.Array.Copy(o.q, o.from, J); o.f0 = o.t0; o.f1 = o.t1; o.fade = 0; } o.clip = id; }
                Toru(c, h.ct, o.q, out o.t0, out o.t1); if (o.fade < 1) { o.fade = Mathf.Min(1, o.fade + dt / 0.14f); float f = o.fade * o.fade * (3 - 2 * o.fade); for (int j = 0; j < J; j++) o.q[j] = Quaternion.Slerp(o.from[j], o.q[j], f); o.t0 = Vector3.Lerp(o.f0, o.t0, f); o.t1 = Vector3.Lerp(o.f1, o.t1, f); }
                var root = Quaternion.Euler(0, h.yaw * Mathf.Rad2Deg, 0); var at = KyoView.U(h.p); if (h.j == Kihei.J.Kowareru) { float k = h.jt; root = root * Quaternion.Euler(-Mathf.Min(k * 95, 82), 0, 0); at.y -= Mathf.Max(0, k - 0.9f) * 0.5f; } o.G[0] = root * o.q[0]; o.W[0] = at + root * o.t0; for (int j = 1; j < J; j++) { int p = par[j]; o.G[j] = o.G[p] * o.q[j]; o.W[j] = o.W[p] + o.G[p] * (j == 1 ? o.t1 : rest[j] - rest[p]); }
                for (int j = 0; j < J; j++) { Vector3 X = o.G[j] * Vector3.right, Y = o.G[j] * Vector3.up, Z = o.G[j] * Vector3.forward, r = rest[j], w = o.W[j] - (X * r.x + Y * r.y + Z * r.z); o.m[j * 3] = new Vector4(X.x, Y.x, Z.x, w.x); o.m[j * 3 + 1] = new Vector4(X.y, Y.y, Z.y, w.y); o.m[j * 3 + 2] = new Vector4(X.z, Y.z, Z.z, w.z); }
                float kie = h.j == Kihei.J.Kowareru ? Mathf.Clamp01((h.jt - 0.55f) / 0.95f) : 0, tame = h.j == Kihei.J.Tame ? Mathf.Clamp01(h.jt / Kihei.TAME) : 0; o.b.SetVectorArray(HONE, o.m); o.b.SetVector(HIKARI, new Vector4(h.hikari * 1.1f, kie, tame * 0.85f, time)); if (Batch.mute) continue; var rp = new RenderParams(mat) { matProps = o.b, worldBounds = new Bounds(at + Vector3.up * 1.3f, Vector3.one * 6), shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false }; Graphics.RenderMesh(rp, mesh[(at - eye).sqrMagnitude < 14 * 14 ? 0 : 1], 0, Matrix4x4.identity);
            }
        }
    }
}
