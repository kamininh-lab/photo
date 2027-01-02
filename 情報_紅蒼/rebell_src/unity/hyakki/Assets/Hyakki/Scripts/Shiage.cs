using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.Universal;

namespace Hyakki
{
    /// <summary>仕上げ：明るい所のにじみ、四すみの暗さ、色の濃さ、ひらめき</summary>
    public sealed class Shiage : ScriptableRendererFeature
    {
        public static float glow = 0.55f, threshold = 0.86f, vignette = 0.22f, saturation = 1.06f; public static Color flash = Color.clear, add = Color.black;
        public Shader finalShader; Material mat; P pass;
        public override void Create() { pass = new P { renderPassEvent = RenderPassEvent.BeforeRenderingPostProcessing }; }
        protected override void Dispose(bool d) { CoreUtils.Destroy(mat); mat = null; }
        public override void AddRenderPasses(ScriptableRenderer r, ref RenderingData data) { var t = data.cameraData.cameraType; if (t == CameraType.Preview || t == CameraType.Reflection || finalShader == null) return; if (mat == null) mat = CoreUtils.CreateEngineMaterial(finalShader); pass.mat = mat; r.EnqueuePass(pass); }
        sealed class P : ScriptableRenderPass
        {
            public Material mat; readonly MaterialPropertyBlock[] mp = new MaterialPropertyBlock[12]; const int LEVELS = 5; static int I(string s) { return Shader.PropertyToID(s); } static readonly int src = I("_Src"), gl = I("_Glow"), px = I("_Px"), fl = I("_Fl"), ad = I("_Ad"), gr = I("_Gr");
            public P() { requiresIntermediateTexture = true; for (int i = 0; i < mp.Length; i++) mp[i] = new MaterialPropertyBlock(); }
            sealed class D { public Material mat; public int pass; public MaterialPropertyBlock mp; public TextureHandle a, b; public bool two; }
            public override void RecordRenderGraph(RenderGraph g, ContextContainer fd)
            {
                var r = fd.Get<UniversalResourceData>(); if (r.isActiveTargetBackBuffer) return; var s = r.activeColorTexture; var sd = g.GetTextureDesc(s); int w = sd.width, h = sd.height; var mip = new TextureHandle[LEVELS]; int W = w, H = h, n = 0; var from = s;
                for (int i = 0; i < LEVELS; i++) { int pw = W, ph = H; W = Mathf.Max(2, W >> 1); H = Mathf.Max(2, H >> 1); mip[i] = g.CreateTexture(new TextureDesc(W, H) { colorFormat = GraphicsFormat.B10G11R11_UFloatPack32, filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, name = "_Glow" + i }); mp[n].SetVector(px, new Vector4(1f / pw, 1f / ph, i == 0 ? threshold : 0)); Add(g, "Glow down", 0, mp[n++], from, default, false, mip[i], AccessFlags.WriteAll); from = mip[i]; }
                for (int i = LEVELS - 1; i > 0; i--) { mp[n].SetVector(px, new Vector4(1f / Mathf.Max(2, w >> (i + 1)), 1f / Mathf.Max(2, h >> (i + 1)), 0.85f)); Add(g, "Glow up", 1, mp[n++], mip[i], default, false, mip[i - 1], AccessFlags.ReadWrite); }
                var od = sd; od.name = "_Shiage"; od.clearBuffer = false; od.msaaSamples = MSAASamples.None; od.bindTextureMS = false; od.colorFormat = GraphicsFormat.R8G8B8A8_UNorm; od.filterMode = FilterMode.Bilinear; var o = g.CreateTexture(od); var m = mp[n]; m.SetVector(fl, flash); m.SetVector(ad, add); m.SetVector(gr, new Vector4(glow, vignette, saturation, 0)); Add(g, "Finish", 2, m, s, mip[0], true, o, AccessFlags.WriteAll); r.cameraColor = o;
            }
            void Add(RenderGraph g, string name, int p, MaterialPropertyBlock m, TextureHandle a, TextureHandle b2, bool two, TextureHandle dst, AccessFlags acc)
            {
                using (var b = g.AddRasterRenderPass<D>(name, out var d)) { d.mat = mat; d.pass = p; d.mp = m; d.a = a; d.b = b2; d.two = two; b.UseTexture(a); if (two) b.UseTexture(b2); b.SetRenderAttachment(dst, 0, acc); b.SetRenderFunc(static (D q, RasterGraphContext c) => { q.mp.SetTexture(src, q.a); if (q.two) q.mp.SetTexture(gl, q.b); c.cmd.DrawProcedural(Matrix4x4.identity, q.mat, q.pass, MeshTopology.Triangles, 3, 1, q.mp); }); }
            }
        }
    }
}
