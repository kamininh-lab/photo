using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Tsuru
{
    /// <summary>霊のむれと折り鶴を描く。同じ形を何体ぶんも並べた面を作っておき、場所と動きは絵で渡す（1 組を 1 回で描ける）</summary>
    public sealed class CrowdView
    {
        sealed class Lod { public Mesh mesh; public int copies; public int[] size; public bool hull; public float far; }
        sealed class KindV { public string id; public Lod[] lods; public Texture2D anim; public Vector4[] clip; public Material body, line; public bool paper; public readonly List<int>[] rows = { new List<int>(), new List<int>(), new List<int>() }; }
        readonly KindV[] kinds; const int ROWS = 1400; readonly Texture2D inst; readonly Vector4[] data = new Vector4[ROWS * 4]; int used; readonly List<MaterialPropertyBlock> pool = new List<MaterialPropertyBlock>(); int poolAt; public Vector4 light = new Vector4(0.3f, 0.8f, -0.5f, 0); public Color key = Color.white, rim = new Color(0.4f, 0.5f, 0.9f);
        /// <summary>折り鶴 1 羽。view の側だけで動かす</summary>
        public struct Crane { public Vector3 p, v; public float yaw, pitch, roll, t, life, scale, fold, glow, phase; public int k; public Vector3 to; }
        public readonly List<Crane> cranes = new List<Crane>(256); public int drawn, draws;

        public CrowdView(Pack p, Shader s, Texture2D tex)
        {
            var K = p.head["kinds"]; kinds = new KindV[K.Count]; var cp = p.F("cp"); var cn = p.B("cn"); var cc = p.B("cc"); var cu = p.F("cu"); var cb = p.B("cb"); var ci = p.I("ci"); inst = new Texture2D(4, ROWS, TextureFormat.RGBAFloat, false, true) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave };
            for (int k = 0; k < kinds.Length; k++)
            {
                var j = K[k]; var o = kinds[k] = new KindV { id = j.S("id"), paper = j.B("paper") }; var a = p.F("an" + k); int w = j.I("bones") * 3, h = a.Length / 4 / w; o.anim = new Texture2D(w, h, TextureFormat.RGBAFloat, false, true) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; o.anim.SetPixelData(a, 0); o.anim.Apply(false, true); var C = j["clips"]; o.clip = new Vector4[C.Count]; for (int i = 0; i < C.Count; i++) o.clip[i] = new Vector4(C[i][0].Num, C[i][1].Num, C[i][2].Num, C[i][3].Num);
                Material M(float hull) { var m = new Material(s) { hideFlags = HideFlags.HideAndDontSave }; m.SetTexture("_Tex", tex); m.SetTexture("_Anim", o.anim); m.SetTexture("_Inst", inst); m.SetFloat("_Hull", hull); m.SetFloat("_Cull", hull > 0 ? 1 : 0); m.SetFloat("_Paper", o.paper ? 1 : 0); return m; } o.body = M(0); o.line = M(0.0016f); var L = j["lods"]; o.lods = new Lod[L.Count]; for (int i = 0; i < L.Count; i++) { var l = L[i]; var z = Sizes(l.I("copies")); o.lods[i] = new Lod { copies = l.I("copies"), size = z, hull = l.B("hull"), far = l.F("far"), mesh = Build(o.id + i, l, z, cp, cn, cc, cu, cb, ci) }; }
            }
        }
        /// <summary>1 回で描く体の数の段。足りない段は、次に大きい段で描いて、余りを画面の外へ出す</summary>
        static int[] Sizes(int max) { var z = new List<int>(); foreach (var n in new[] { 1, 2, 4, 6, 8, 12, 16, 24, 32, 40, 48, 64 }) if (n < max) z.Add(n); z.Add(max); return z.ToArray(); }
        static Mesh Build(string name, Js l, int[] size, float[] cp, byte[] cn, byte[] cc, float[] cu, byte[] cb, int[] ci)
        {
            int v0 = l["v"][0].Int, nv = l["v"][1].Int, i0 = l["i"][0].Int, ni = l["i"][1].Int, N = l.I("copies"); var P = new Vector3[nv * N]; var M = new Vector3[nv * N]; var C = new Color32[nv * N]; var U = new Vector2[nv * N]; var B = new Vector4[nv * N]; int all = 0; foreach (var z in size) all += z; var I = new int[ni * all]; for (int c = 0; c < N; c++)
            {
                for (int i = 0; i < nv; i++) { int j = v0 + i, k = c * nv + i; P[k] = new Vector3(cp[j * 3], cp[j * 3 + 1], cp[j * 3 + 2]); M[k] = new Vector3((sbyte)cn[j * 4], (sbyte)cn[j * 4 + 1], (sbyte)cn[j * 4 + 2]) / 127f; C[k] = new Color32(cc[j * 4], cc[j * 4 + 1], cc[j * 4 + 2], cc[j * 4 + 3]); U[k] = new Vector2(cu[j * 2], cu[j * 2 + 1]); B[k] = new Vector4(cb[j * 4], cb[j * 4 + 1] / 255f, cb[j * 4 + 2] / 255f, c); }
            }
            int at = 0; foreach (var z in size) for (int c = 0; c < z; c++) for (int i = 0; i < ni; i++) I[at++] = ci[i0 + i] - v0 + c * nv;
            var m = new Mesh { name = name, hideFlags = HideFlags.DontSave, indexFormat = nv * N > 65000 ? IndexFormat.UInt32 : IndexFormat.UInt16 }; m.SetVertices(P); m.SetNormals(M); m.SetColors(C); m.SetUVs(0, U); m.SetUVs(1, B); m.SetIndexBufferParams(I.Length, m.indexFormat); if (m.indexFormat == IndexFormat.UInt32) m.SetIndexBufferData(I, 0, 0, I.Length); else { var S = new ushort[I.Length]; for (int i = 0; i < I.Length; i++) S[i] = (ushort)I[i]; m.SetIndexBufferData(S, 0, 0, S.Length); }
            // 段ごとに、べつの区切り（区切りどうしが重なると、Unity が 1 つずつ注意を出す）
            var big = new Bounds(Vector3.zero, Vector3.one * 4000); m.subMeshCount = size.Length; at = 0; for (int c = 0; c < size.Length; c++) { m.SetSubMesh(c, new SubMeshDescriptor(at, ni * size[c]) { bounds = big, firstVertex = 0, vertexCount = nv * size[c] }, MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices); at += ni * size[c]; } m.bounds = big; m.UploadMeshData(true); return m;
        }
        float Row(KindV k, int clip, float t) { var c = k.clip[Mathf.Min(clip, k.clip.Length - 1)]; float f = t * c.z; int n = (int)c.y; if (c.w > 0.5f) f -= Mathf.Floor(f / n) * n; else f = Mathf.Min(f, n - 0.001f); return c.x + Mathf.Clamp(f, 0, n - 0.001f); }
        int Put(Vector4 a, Vector4 b, Vector4 c, Vector4 d) { if (used >= ROWS) return -1; int i = used++ * 4; data[i] = a; data[i + 1] = b; data[i + 2] = c; data[i + 3] = d; return used - 1; }
        readonly List<Vector4[]> tmp = new List<Vector4[]>(); struct Rec { public int k, lod; public Vector4 a, b, c, d; } readonly List<Rec> recs = new List<Rec>(512);

        /// <summary>動き 14 種の長さは、決まりの側の時間に合わせて引きのばす（構え = 0〜1 など）</summary>
        public void Draw(World w, StageView st, Camera cam, float dt, float time)
        {
            recs.Clear(); used = 0; poolAt = 0; draws = 0; var eye = cam.transform.position; var f = w.crowd.f; var baseA = st.Probe(Hero.U(w.hero.p)); for (int i = 0; i < Crowd.MAX; i++)
            {
                var o = f[i]; if (!o.on) continue; var p = Hero.U(o.p); float d = Vector3.Distance(p, eye); if (!See(cam, p + Vector3.up * 0.9f, 1.8f)) continue; var kv = kinds[o.kind]; float at = o.at, was = o.wasAt; if (o.st == Foe.St.Rest) at = o.t; int lod = 0; while (lod < kv.lods.Length - 1 && d > kv.lods[lod].far) lod++;
                float gone = o.dying ? Mathf.Clamp01((o.t - o.aim * 0.35f) / Mathf.Max(0.05f, o.aim * 0.65f)) : o.st == Foe.St.Rise ? Mathf.Clamp01(1 - o.t / 0.55f) : 0; var am = st.Probe(p) - baseA; float hot = o.captain || o.kind == 8 ? 1 : 0; if (o.st == Foe.St.Wind) hot = Mathf.Max(hot, 0.5f + 0.5f * Mathf.Sin(o.t * 26)); float y = p.y; if (o.st == Foe.St.Rise && kv.id != "hi") y -= (1 - Mathf.Clamp01(o.t / 0.5f)) * 0.55f;
                recs.Add(new Rec { k = o.kind, lod = lod, a = new Vector4(p.x, y, p.z, o.yaw), b = new Vector4(Row(kv, o.anim, at), Row(kv, o.was, was), o.into, o.scale), c = new Vector4(-o.tilt, o.flash, gone, hot), d = new Vector4(am.r, am.g, am.b, (o.seed & 255) / 255f) });
            }
            int CR = kinds.Length - 1; var kc = kinds[CR]; for (int i = 0; i < cranes.Count; i++) { var c = cranes[i]; if (!See(cam, c.p, c.scale)) continue; float d = Vector3.Distance(c.p, eye); recs.Add(new Rec { k = CR, lod = d > kc.lods[0].far * c.scale && kc.lods.Length > 1 ? 1 : 0, a = new Vector4(c.p.x, c.p.y, c.p.z, c.yaw), b = new Vector4(c.fold < 1 ? Row(kc, 0, Mathf.Max(0, c.fold) * kc.clip[0].y / kc.clip[0].z) : Row(kc, 1, c.t + c.phase), 0, 1, c.scale), c = new Vector4(c.pitch, 0, 0, 0), d = new Vector4(c.roll, c.glow, 0, 0) }); }
            drawn = recs.Count; for (int k = 0; k < kinds.Length; k++) for (int l = 0; l < kinds[k].lods.Length; l++) { int from = used; for (int i = 0; i < recs.Count; i++) { var r = recs[i]; if (r.k == k && r.lod == l) Put(r.a, r.b, r.c, r.d); } if (used > from) Emit(kinds[k], kinds[k].lods[l], from, used - from); }
            inst.SetPixelData(data, 0); inst.Apply(false, false); Shader.SetGlobalVector("_Kl", baseA); Shader.SetGlobalVector("_CrowdL", light); Shader.SetGlobalVector("_CrowdRim", rim); float hd = Vector3.Distance(eye, Hero.U(w.hero.p) + Vector3.up * 1.3f); Shader.SetGlobalVector("_NearFade", new Vector4(w.cam.cine ? Mathf.Clamp(hd - 0.35f, 0.8f, 2.6f) : 1.9f, 1.7f, 0, 0));
        }
        void Emit(KindV k, Lod l, int from, int n)
        {
            if (Batch.mute) return;
            while (n > 0) { int c = Mathf.Min(n, l.copies), z = 0; while (l.size[z] < c) z++; var mp = Prop(); mp.SetFloat("_Base", from); mp.SetFloat("_Num", c); var rp = new RenderParams(k.body) { matProps = mp, worldBounds = new Bounds(Vector3.zero, Vector3.one * 4000), shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false }; Graphics.RenderMesh(rp, l.mesh, z, Matrix4x4.identity); draws++; if (l.hull) { rp.material = k.line; Graphics.RenderMesh(rp, l.mesh, z, Matrix4x4.identity); draws++; } from += c; n -= c; }
        }
        MaterialPropertyBlock Prop() { if (poolAt >= pool.Count) pool.Add(new MaterialPropertyBlock()); return pool[poolAt++]; }
        static bool See(Camera c, Vector3 p, float r) { var q = c.worldToCameraMatrix.MultiplyPoint(p); float z = -q.z; if (z < -r || z > c.farClipPlane + r) return false; float t = Mathf.Tan(c.fieldOfView * Mathf.Deg2Rad / 2), a = t * c.aspect; z = Mathf.Max(z, 0); return Mathf.Abs(q.y) < z * t + r * 1.3f && Mathf.Abs(q.x) < z * a + r * 1.5f; }

        /// <summary>折り鶴を動かす：紙が折れて、ひと息あがって、うずを巻いて空へ</summary>
        public void Fly(float dt, float time)
        {
            for (int i = cranes.Count - 1; i >= 0; i--)
            {
                var c = cranes[i]; c.t += dt; if (c.fold < 1) c.fold = Mathf.Min(1, c.fold + dt / 0.42f); if (c.t > c.life) { cranes.RemoveAt(i); continue; } if (c.k == 0) { float u = Mathf.Clamp01((c.t - 0.35f) / 0.8f); var want = new Vector3(Mathf.Sin(c.yaw) * 2.6f, 1.1f + 4.6f * u, Mathf.Cos(c.yaw) * 2.6f) * (0.35f + 0.65f * u); c.v = Vector3.Lerp(c.v, want, 1 - Mathf.Exp(-3.2f * dt)); c.yaw += dt * (1.1f + Mathf.Sin(c.phase * 7) * 0.8f); c.pitch = -0.35f * u; c.roll = Mathf.Sin(time * 2 + c.phase) * 0.2f; if (c.t > c.life - 0.5f) c.scale *= Mathf.Exp(-4 * dt); }
                else if (c.k == 2) { if (c.fold < 1) { c.fold = Mathf.Min(1, c.fold - dt / 0.42f + dt / 1.6f); c.v = Vector3.up * 0.22f; } else { float u = Mathf.Clamp01((c.t - 3.2f) / 4); u = u * u * (3 - 2 * u); var g2 = c.to - c.p; var want = g2.normalized * Mathf.Lerp(0.35f, 5.2f, u) + Vector3.up * (0.5f + 0.5f * Mathf.Sin(c.t * 2.2f)) * 0.5f; c.v = Vector3.Lerp(c.v, want, 1 - Mathf.Exp(-1.3f * dt)); if (u > 0.05f) c.yaw = Mathf.LerpAngle(c.yaw * Mathf.Rad2Deg, Mathf.Atan2(c.v.x, c.v.z) * Mathf.Rad2Deg, 1 - Mathf.Exp(-1.6f * dt)) * Mathf.Deg2Rad; c.pitch = -0.12f * u; c.roll = Mathf.Sin(time * 1.4f) * 0.08f; } }
                else if (c.k == 1) { var g = c.to - c.p; float l = g.magnitude; var want = l > 0.01f ? g / l * Mathf.Min(l * 1.4f, 9) : Vector3.zero; c.v = Vector3.Lerp(c.v, want, 1 - Mathf.Exp(-2.4f * dt)); if (c.v.sqrMagnitude > 0.05f) c.yaw = Mathf.LerpAngle(c.yaw * Mathf.Rad2Deg, Mathf.Atan2(c.v.x, c.v.z) * Mathf.Rad2Deg, 1 - Mathf.Exp(-3 * dt)) * Mathf.Deg2Rad; c.pitch = Mathf.Clamp(-c.v.y * 0.10f, -0.7f, 0.5f); }
                c.p += c.v * dt; cranes[i] = c;
            }
        }
    }
}
