using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Rendering;

namespace Raji
{
    /// <summary>四角の列（E.bg・E.hikari・E.fg）を、Unity の絵にする。小さい画面（640×360 など）に描いてから、ドットの形をくずさずに引きのばす</summary>
    public sealed class Gamen
    {
        [StructLayout(LayoutKind.Sequential)] struct V { public float x, y, z; public uint c; public float u, v; public uint k; }
        const int SAI = 8192; const MeshUpdateFlags F = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices | MeshUpdateFlags.DontNotifyMeshUsers | MeshUpdateFlags.DontResetBoneBounds;
        readonly CommandBuffer cb = new CommandBuffer { name = "Raji" }; readonly Camera cam; readonly int[] kazu = new int[3]; readonly Mesh[] m = new Mesh[3]; readonly Mesh ita; readonly V[] v = new V[SAI * 4]; readonly Material shi, kas; RenderTexture sc, li, ou; int w, h; readonly Texture2D ji; readonly byte[] jb = new byte[Jimen.P.Length];

        public Gamen(Camera cam, Shader shikaku, Shader kasane, Texture2D e0, Texture2D e1, Texture2D e2)
        {
            this.cam = cam;
            shi = new Material(shikaku) { hideFlags = HideFlags.HideAndDontSave }; kas = new Material(kasane) { hideFlags = HideFlags.HideAndDontSave }; shi.SetTexture("_T0", e0); shi.SetTexture("_T1", e1); shi.SetTexture("_T2", e2); ji = new Texture2D(Ban.W, Ban.H, TextureFormat.RGBA32, false, true) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; shi.SetTexture("_T3", ji);
            var ix = new ushort[SAI * 6]; for (int i = 0; i < SAI; i++) { int a = i * 4, b = i * 6; ix[b] = (ushort)a; ix[b + 1] = (ushort)(a + 1); ix[b + 2] = (ushort)(a + 2); ix[b + 3] = (ushort)a; ix[b + 4] = (ushort)(a + 2); ix[b + 5] = (ushort)(a + 3); }
            var kata = new[] { new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.Float32, 2), new VertexAttributeDescriptor(VertexAttribute.TexCoord1, VertexAttributeFormat.UNorm8, 4) };
            for (int i = 0; i < 3; i++) { var q = m[i] = new Mesh { hideFlags = HideFlags.HideAndDontSave, bounds = new Bounds(Vector3.zero, Vector3.one * 9999) }; q.MarkDynamic(); q.SetVertexBufferParams(SAI * 4, kata); q.SetIndexBufferParams(SAI * 6, IndexFormat.UInt16); q.SetIndexBufferData(ix, 0, 0, ix.Length, F); q.subMeshCount = 1; q.SetSubMesh(0, new SubMeshDescriptor(0, 0), F); }
            ita = new Mesh { hideFlags = HideFlags.HideAndDontSave }; ita.vertices = new[] { new Vector3(0, 0, 0), new Vector3(1, 0, 0), new Vector3(1, 1, 0), new Vector3(0, 1, 0) }; ita.triangles = new[] { 0, 1, 2, 0, 2, 3 }; ita.bounds = new Bounds(Vector3.zero, Vector3.one * 9999);
            cam.cullingMask = 0; cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = Color.black; cam.allowHDR = false; cam.allowMSAA = false; cam.AddCommandBuffer(CameraEvent.AfterEverything, cb);
        }

        static RenderTexture Kami(int w, int h, FilterMode f) { var r = new RenderTexture(w, h, 0, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear) { filterMode = f, wrapMode = TextureWrapMode.Clamp, useMipMap = false, antiAliasing = 1, hideFlags = HideFlags.HideAndDontSave }; r.Create(); return r; }
        void Ageru(int i, Kami k)
        {
            int n = Mathf.Min(k.n, SAI * 4); var t = k.t; for (int j = 0; j < n; j++) { v[j].x = t[j].x; v[j].y = t[j].y; v[j].z = 0; v[j].c = t[j].c; v[j].u = t[j].u; v[j].v = t[j].v; v[j].k = t[j].k; } kazu[i] = n; if (n == 0) return; m[i].SetVertexBufferData(v, 0, 0, n, 0, F); m[i].SetSubMesh(0, new SubMeshDescriptor(0, n / 4 * 6), F);
        }

        /// <summary>けずれた地面を、絵の紙へ写す（下の行から並べる）</summary>
        void JimenAgeru() { if (!Jimen.kawatta) return; Jimen.kawatta = false; const int L = Ban.W * 4; for (int y = 0; y < Ban.H; y++) System.Buffer.BlockCopy(Jimen.P, y * L, jb, (Ban.H - 1 - y) * L, L); ji.LoadRawTextureData(jb); ji.Apply(false); }

        /// <summary>この 1 こまの描き方を組む。じっさいに描くのは、カメラが絵を出す時</summary>
        public void Kaku(bool sousa)
        {
            int W = Mathf.Max(16, (int)E.VW), H = Mathf.Max(16, (int)E.VH); if (sc == null || w != W || h != H || !sc.IsCreated()) { if (sc != null) { sc.Release(); li.Release(); ou.Release(); } w = W; h = H; sc = Kami(W, H, FilterMode.Point); li = Kami(W, H, FilterMode.Point); ou = Kami(W, H, FilterMode.Bilinear); }
            JimenAgeru(); Ageru(0, E.bg); Ageru(1, E.hikari); Ageru(2, E.fg); var I = Matrix4x4.identity; cb.Clear(); cb.SetGlobalVector("_Waku", new Vector4(2f / W, 2f / H, W, H));
            cb.SetRenderTarget(sc); cb.ClearRenderTarget(false, true, Color.black); if (kazu[0] > 0) cb.DrawMesh(m[0], I, shi, 0, 0);
            cb.SetRenderTarget(li); cb.ClearRenderTarget(false, true, Color.black); if (kazu[1] > 0) cb.DrawMesh(m[1], I, shi, 0, 0);
            cb.SetGlobalTexture("_Sc", sc); cb.SetGlobalTexture("_Li", li); cb.SetRenderTarget(ou); cb.ClearRenderTarget(false, true, Color.black); cb.DrawMesh(ita, I, kas, 0, 0); if (kazu[2] > 0) cb.DrawMesh(m[2], I, shi, 0, 0);
            cb.SetGlobalTexture("_Ou", ou); cb.SetGlobalVector("_De", new Vector4(W, H, cam.pixelHeight / (float)H, sousa ? 1 : 0)); cb.SetRenderTarget(BuiltinRenderTextureType.CameraTarget); cb.DrawMesh(ita, I, kas, 0, 1);
        }
    }
}
