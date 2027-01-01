using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.Universal;

namespace Kaeri
{
    /// <summary>仕上げの決まり。場面が書きかえる</summary>
    public static class Look
    {
        public static float glow = 0.55f, threshold = 1.0f, vignette = 0.28f, saturation = 1.06f, exposure = 1, hayasa, zure; public static Vector2 mannaka = new Vector2(0.5f, 0.5f);
        public static Color fade = Color.clear, shadow = new Color(0.02f, 0.03f, 0.07f), high = new Color(1.03f, 1.0f, 0.95f);
    }

    /// <summary>にじみ → 速さの流れ → 明るさの丸め → 色合い</summary>
    public sealed class KaeriFeature : ScriptableRendererFeature
    {
        public Shader finalShader; Material mat; Finish pass;
        public override void Create() { pass = new Finish { renderPassEvent = RenderPassEvent.BeforeRenderingPostProcessing }; }
        protected override void Dispose(bool disposing) { CoreUtils.Destroy(mat); mat = null; }
        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData data)
        {
            var t = data.cameraData.cameraType; if (t == CameraType.Preview || t == CameraType.Reflection || finalShader == null) return; if (mat == null) mat = CoreUtils.CreateEngineMaterial(finalShader); pass.mat = mat; renderer.EnqueuePass(pass);
        }

        sealed class Finish : ScriptableRenderPass
        {
            public Material mat; const int LEVELS = 6; readonly MaterialPropertyBlock[] mp = new MaterialPropertyBlock[14];
            static readonly int SRC = Shader.PropertyToID("_Src"), GLOW = Shader.PropertyToID("_Glow"), PX = Shader.PropertyToID("_Px"), GR = Shader.PropertyToID("_Gr"), MV = Shader.PropertyToID("_Mv"), FA = Shader.PropertyToID("_Fade"), SH = Shader.PropertyToID("_Sh"), HI = Shader.PropertyToID("_Hi");
            public Finish() { requiresIntermediateTexture = true; for (int i = 0; i < mp.Length; i++) mp[i] = new MaterialPropertyBlock(); }
            sealed class D { public Material mat; public int pass; public MaterialPropertyBlock mp; public TextureHandle src, glow; public bool two; }
            public override void RecordRenderGraph(RenderGraph g, ContextContainer fd)
            {
                var r = fd.Get<UniversalResourceData>(); if (r.isActiveTargetBackBuffer) return; var src = r.activeColorTexture; var sd = g.GetTextureDesc(src); int w = sd.width, h = sd.height, W = w, H = h, n = 0; var mip = new TextureHandle[LEVELS]; var from = src;
                for (int i = 0; i < LEVELS; i++) { int pw = W, ph = H; W = Mathf.Max(2, W >> 1); H = Mathf.Max(2, H >> 1); mip[i] = g.CreateTexture(new TextureDesc(W, H) { colorFormat = GraphicsFormat.B10G11R11_UFloatPack32, filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, name = "_KaeriGlow" + i }); mp[n].SetVector(PX, new Vector4(1f / pw, 1f / ph, i == 0 ? Look.threshold : 0)); Add(g, "Glow down", 0, mp[n++], from, mip[i], AccessFlags.WriteAll); from = mip[i]; }
                for (int i = LEVELS - 1; i > 0; i--) { mp[n].SetVector(PX, new Vector4(1f / Mathf.Max(2, w >> (i + 1)), 1f / Mathf.Max(2, h >> (i + 1)), 0.82f)); Add(g, "Glow up", 1, mp[n++], mip[i], mip[i - 1], AccessFlags.ReadWrite); }
                var od = sd; od.name = "_KaeriFinal"; od.clearBuffer = false; od.msaaSamples = MSAASamples.None; od.bindTextureMS = false; od.colorFormat = GraphicsFormat.R8G8B8A8_SRGB; od.filterMode = FilterMode.Bilinear; var o = g.CreateTexture(od); var m = mp[n];
                m.SetVector(GR, new Vector4(Look.glow, Look.vignette, Look.saturation, Look.exposure)); m.SetVector(MV, new Vector4(Look.hayasa, Look.zure, Look.mannaka.x, Look.mannaka.y)); m.SetVector(FA, Look.fade); m.SetVector(SH, Look.shadow); m.SetVector(HI, Look.high);
                using (var b = g.AddRasterRenderPass<D>("Finish", out var d)) { d.mat = mat; d.mp = m; d.src = src; d.glow = mip[0]; d.pass = 2; b.UseTexture(src); b.UseTexture(mip[0]); b.SetRenderAttachment(o, 0, AccessFlags.WriteAll); b.SetRenderFunc(static (D q, RasterGraphContext c) => { q.mp.SetTexture(SRC, q.src); q.mp.SetTexture(GLOW, q.glow); c.cmd.DrawProcedural(Matrix4x4.identity, q.mat, q.pass, MeshTopology.Triangles, 3, 1, q.mp); }); }
                r.cameraColor = o;
            }
            void Add(RenderGraph g, string name, int p, MaterialPropertyBlock m, TextureHandle src, TextureHandle dst, AccessFlags acc)
            {
                using (var b = g.AddRasterRenderPass<D>(name, out var d)) { d.mat = mat; d.pass = p; d.mp = m; d.src = src; b.UseTexture(src); b.SetRenderAttachment(dst, 0, acc); b.SetRenderFunc(static (D q, RasterGraphContext c) => { q.mp.SetTexture(SRC, q.src); c.cmd.DrawProcedural(Matrix4x4.identity, q.mat, q.pass, MeshTopology.Triangles, 3, 1, q.mp); }); }
            }
        }
    }
}
