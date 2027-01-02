using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Hama
{
    /// <summary>Koma が組んだ「描く順」（Koma.D と Koma.U）を、そのまま Unity の命令に直す。何をどう描くかは、ここでは決めない</summary>
    public sealed class Gamen
    {
        const MeshUpdateFlags F = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices | MeshUpdateFlags.DontNotifyMeshUsers | MeshUpdateFlags.DontResetBoneBounds;
        static readonly VertexAttributeDescriptor[] KATA = { new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Normal, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.Float32, 2), new VertexAttributeDescriptor(VertexAttribute.TexCoord1, VertexAttributeFormat.UNorm8, 4) };
        sealed class Mono { public Mesh m; public int kap, ban = -1; }
        sealed class Nuri { public Material m; public readonly Dictionary<string, int> ban = new Dictionary<string, int>(); }
        readonly CommandBuffer cb = new CommandBuffer { name = "Hama" }; readonly Camera cam; readonly Dictionary<string, Nuri> nuri = new Dictionary<string, Nuri>(); readonly Dictionary<Kata, Mono> mono = new Dictionary<Kata, Mono>(); readonly Dictionary<string, RenderTexture> kami = new Dictionary<string, RenderTexture>(); readonly Dictionary<string, Texture> e = new Dictionary<string, Texture>(); readonly Dictionary<string, int> id = new Dictionary<string, int>(); readonly Dictionary<string, Vector4[]> retu = new Dictionary<string, Vector4[]>(); readonly Mesh men;

        public Gamen(Camera cam, Shader hako, Shader ato, Shader shikaku, Texture e0, Texture e1, Texture e2)
        {
            this.cam = cam; var s = new[] { hako, ato, shikaku }; var n = new[] { "Hako", "Ato", "Shikaku" }; for (int i = 0; i < 3; i++) nuri[n[i]] = new Nuri { m = new Material(s[i]) { hideFlags = HideFlags.HideAndDontSave } };
            var k = new Texture2D(1, 1, TextureFormat.RGBA32, false, true) { hideFlags = HideFlags.HideAndDontSave }; k.SetPixels32(new[] { new Color32(0, 0, 0, 0) }); k.Apply(false, true); e["@bu"] = e0; e["@ita"] = e1; e["@hi"] = e2; e["@kuro"] = k;
            men = new Mesh { hideFlags = HideFlags.HideAndDontSave }; men.vertices = new[] { new Vector3(0, 0, 0), new Vector3(2, 0, 0), new Vector3(0, 2, 0) }; men.triangles = new[] { 0, 1, 2 }; men.bounds = new Bounds(Vector3.zero, Vector3.one * 9999);
            cam.cullingMask = 0; cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = Color.black; cam.allowHDR = false; cam.allowMSAA = false; cam.AddCommandBuffer(CameraEvent.AfterEverything, cb);
        }

        int Id(string n) { int i; if (!id.TryGetValue(n, out i)) id[n] = i = Shader.PropertyToID(n); return i; }
        RenderTexture Kami(Kami3 k)
        {
            RenderTexture r; if (kami.TryGetValue(k.na, out r)) { if (r.width == k.w && r.height == k.h && r.antiAliasing == Mathf.Max(1, k.ms) && r.IsCreated()) return r; r.Release(); Object.DestroyImmediate(r); }
            r = new RenderTexture(k.w, k.h, k.fuka > 0 ? 24 : 0, k.fmt == 1 ? RenderTextureFormat.ARGBHalf : RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear) { name = k.na, filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, useMipMap = false, antiAliasing = Mathf.Max(1, k.ms), hideFlags = HideFlags.HideAndDontSave }; r.Create(); return kami[k.na] = r;
        }
        Mesh Ageru(Kata k)
        {
            Mono q; if (!mono.TryGetValue(k, out q)) mono[k] = q = new Mono(); if (q.m != null && !k.ugoku && q.ban == k.ban) return q.m; if (q.m != null && q.ban == k.ban) return q.m;
            if (q.m == null || q.kap < k.n)
            {
                if (q.m == null) { q.m = new Mesh { name = k.na, hideFlags = HideFlags.HideAndDontSave, bounds = new Bounds(Vector3.zero, Vector3.one * 9999) }; if (k.ugoku) q.m.MarkDynamic(); } q.kap = k.ugoku ? Mathf.NextPowerOfTwo(Mathf.Max(1024, k.n)) : k.n; int n = q.kap / 4; var ix = new uint[n * 6]; for (int i = 0; i < n; i++) { uint a = (uint)i * 4; int b = i * 6; ix[b] = a; ix[b + 1] = a + 1; ix[b + 2] = a + 2; ix[b + 3] = a; ix[b + 4] = a + 2; ix[b + 5] = a + 3; }
                q.m.SetVertexBufferParams(q.kap, KATA); q.m.SetIndexBufferParams(n * 6, IndexFormat.UInt32); q.m.SetIndexBufferData(ix, 0, 0, ix.Length, F); q.m.subMeshCount = 1;
            }
            q.m.SetVertexBufferData(k.t, 0, 0, k.n, 0, F); q.m.SetSubMesh(0, new SubMeshDescriptor(0, k.n / 4 * 6), F); q.ban = k.ban; if (!k.ugoku) q.m.UploadMeshData(true); return q.m;
        }

        /// <summary>この 1 こまの描き方を組む。じっさいに描くのは、カメラが絵を出す時</summary>
        public void Kaku()
        {
            cb.Clear(); var I = Matrix4x4.identity;
            foreach (var u in Koma.U) { var v = u.Value; if (v.Length <= 4) { cb.SetGlobalVector(Id(u.Key), new Vector4(v[0], v.Length > 1 ? v[1] : 0, v.Length > 2 ? v[2] : 0, v.Length > 3 ? v[3] : 0)); continue; } Vector4[] a; if (!retu.TryGetValue(u.Key, out a)) retu[u.Key] = a = new Vector4[v.Length / 4]; for (int i = 0; i < a.Length; i++) a[i] = new Vector4(v[i * 4], v[i * 4 + 1], v[i * 4 + 2], v[i * 4 + 3]); cb.SetGlobalVectorArray(Id(u.Key), a); }
            foreach (var d in Koma.D) if (d.to != null) Kami(d.to);
            foreach (var d in Koma.D)
            {
                if (d.to == null) cb.SetRenderTarget(BuiltinRenderTextureType.CameraTarget); else cb.SetRenderTarget(kami[d.to.na], !d.kesu && d.k.Count > 0 && d.k[0].pass == "Ue" ? RenderBufferLoadAction.Load : RenderBufferLoadAction.DontCare, RenderBufferStoreAction.Store); if (d.kesu) cb.ClearRenderTarget(d.to != null && d.to.fuka > 0, true, new Color(d.iro[0], d.iro[1], d.iro[2], d.iro[3]), 1);
                foreach (var k in d.k)
                {
                    for (int i = 0; i + 1 < k.tex.Length; i += 2) { Texture t; RenderTexture r; if (e.TryGetValue(k.tex[i + 1], out t)) cb.SetGlobalTexture(Id(k.tex[i]), t); else if (kami.TryGetValue(k.tex[i + 1], out r)) cb.SetGlobalTexture(Id(k.tex[i]), r); } if (k.sz != null) cb.SetGlobalVector(Id("_Sz"), new Vector4(k.sz[0], k.sz[1], k.sz[2], k.sz[3]));
                    var n = nuri[k.sh]; int p; if (!n.ban.TryGetValue(k.pass, out p)) { p = n.m.FindPass(k.pass); if (p < 0) Debug.LogError("塗りが無い " + k.pass); n.ban[k.pass] = p; } if (p >= 0) cb.DrawMesh(k.m == null ? men : Ageru(k.m), I, n.m, 0, p);
                }
            }
        }
    }
}
