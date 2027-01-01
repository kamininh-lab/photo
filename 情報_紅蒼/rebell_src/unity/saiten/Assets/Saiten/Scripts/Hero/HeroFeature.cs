using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.Universal;

namespace Saiten
{
    /// <summary>絵の仕上げの決まり（光の向き・ふちの光・にじみ）。場面ごとに Sea やカメラが書きかえる</summary>
    public static class Look
    {
        public static Vector3 light = new Vector3(0.45f, 0.80f, -0.6f).normalized;
        public static Color rim = new Color(1.0f, 0.985f, 1.02f); /// <summary>月の光のふち：外がわの、すみれ色のにじみ（a = 強さ）</summary>
        public static Color rimGlow = new Color(0.62f, 0.34f, 0.95f, 0.46f);
        public static Vector2 rimDir = new Vector2(-0.995f, 0.10f), rimDir2 = new Vector2(0.995f, 0.10f);
        public static float rimK = 1, rimHair = 0.11f, rimUp = 0.34f, rimThr = 0.045f, ink = 0.92f, glow = 0.42f, threshold = 0.96f, vignette = 0.12f, saturation = 1, lineK = 0.00115f;
        public static Color flash = Color.clear, add = Color.black;
        /// <summary>線画の絵を 2 倍の細かさで作る（会話の大写しなど）</summary>
        public static bool fine;
        /// <summary>検査用：線画を、人の写る四角だけでなく、画面の全部で計算する（絵は同じになるはず）</summary>
        public static bool whole;
        /// <summary>影の絵の細かさ（体・頭）</summary>
        public static int shadowSize = 1024, headSize = 768;
    }

    /// <summary>
    /// 紅と蒼を描く順番：影の絵（体・頭）→ 景色のあとに体と輪かく線 → 線画のための絵（部品の番号と奥ゆき）→ にじみ → 仕上げ。
    /// もとは rebell_src/stages/hiroba/kv.js の K.shadowPass・K.draw・K.end
    /// </summary>
    public sealed class HeroFeature : ScriptableRendererFeature
    {
        public Shader finalShader;
        Material final; KagePass kage; ShadowPass shadow; MirrorPass mirror; BodyPass body; FinalPass finish;
        const int BODY = 0, LINE = 1, DEPTH = 2, ID = 3, OVER = 4, MIRROR = 5;

        public override void Create()
        {
            kage = new KagePass { renderPassEvent = RenderPassEvent.BeforeRenderingOpaques }; shadow = new ShadowPass { renderPassEvent = RenderPassEvent.BeforeRenderingOpaques }; mirror = new MirrorPass { renderPassEvent = RenderPassEvent.BeforeRenderingOpaques }; body = new BodyPass { renderPassEvent = RenderPassEvent.AfterRenderingOpaques }; finish = new FinalPass { renderPassEvent = RenderPassEvent.BeforeRenderingPostProcessing };
        }
        protected override void Dispose(bool disposing) { CoreUtils.Destroy(final); final = null; for (int i = 0; i < 2; i++) { if (ground[i] != null) ground[i].Release(); ground[i] = null; if (groundTex[i] != null) { groundTex[i].Release(); CoreUtils.Destroy(groundTex[i]); } groundTex[i] = null; } if (oki != null) oki.Release(); oki = null; if (okiTex != null) { okiTex.Release(); CoreUtils.Destroy(okiTex); } okiTex = null; if (mir != null) mir.Release(); mir = null; if (mirTex != null) { mirTex.Release(); CoreUtils.Destroy(mirTex); } mirTex = null; }
        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData data)
        {
            var t = data.cameraData.cameraType; if (t == CameraType.Preview || t == CameraType.Reflection || finalShader == null) return; if (final == null) final = CoreUtils.CreateEngineMaterial(finalShader);
            Ground(); Ookage(); renderer.EnqueuePass(kage); Mirror(data.cameraData.cameraTargetDescriptor); Prepare(data.cameraData.camera); Floor(); renderer.EnqueuePass(mirror); if (Views.count > 0) { renderer.EnqueuePass(shadow); renderer.EnqueuePass(body); } finish.mat = final; renderer.EnqueuePass(finish);
        }

        // ---------- 1 人ぶんの、この 1 コマの数字 ----------
        sealed class View
        {
            public Hero h; public Vector3 mid; public float dist, px; public Matrix4x4 lvp, hvp, lvpG, hvpG; public Hero.HeadFrame head; public MaterialPropertyBlock[] body = New(0), depth = New(0), hair = New(0);
            /// <summary>部品の数だけ用意する（人によって、部品の数がちがう）</summary>
            public void Need(int n) { if (body.Length >= n) return; body = New(n); depth = New(n); hair = New(n); }
            static MaterialPropertyBlock[] New(int n) { var a = new MaterialPropertyBlock[n]; for (int i = 0; i < n; i++) a[i] = new MaterialPropertyBlock(); return a; }
        }
        static class Views { public static readonly View[] v = { new View(), new View() }; public static int count; }
        // 体の影の絵：床にも落とすので、1 コマごとに借りず、自分の物を 2 枚持つ。人がいないときも、つないだままにする（影の絵の無い所を読むと、止まるブラウザーがある）
        static readonly RTHandle[] ground = new RTHandle[2]; static readonly RenderTexture[] groundTex = new RenderTexture[2]; static readonly Vector4[] heroAt = new Vector4[2]; static readonly Matrix4x4[] heroM = new Matrix4x4[2];
        static readonly int AT = Shader.PropertyToID("_HeroAt"), SHM = Shader.PropertyToID("_HeroShM"); static readonly int[] SH = { Shader.PropertyToID("_HeroSh0"), Shader.PropertyToID("_HeroSh1") };
        static void Ground()
        {
            for (int i = 0; i < 2; i++) if (groundTex[i] == null || groundTex[i].width != Look.shadowSize)
            {
                if (ground[i] != null) ground[i].Release(); var d = new RenderTextureDescriptor(Look.shadowSize, Look.shadowSize, GraphicsFormat.None, GraphicsFormatUtility.GetDepthStencilFormat(24, 0)) { shadowSamplingMode = ShadowSamplingMode.CompareDepths, dimension = TextureDimension.Tex2D, volumeDepth = 1, msaaSamples = 1 };
                groundTex[i] = new RenderTexture(d) { name = "Saiten ground shadow " + i, filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; groundTex[i].Create(); ground[i] = RTHandles.Alloc(groundTex[i]); Shader.SetGlobalTexture(SH[i], groundTex[i]);
            }
        }
        static void Floor()
        {
            for (int i = 0; i < 2; i++) { bool on = i < Views.count; var v = Views.v[i]; heroAt[i] = on ? new Vector4(v.mid.x, v.mid.y, v.mid.z, v.h.gone > 0.5f ? 0 : 1) : Vector4.zero; heroM[i] = on ? v.lvp : Matrix4x4.identity; Shader.SetGlobalTexture(SH[i], groundTex[i]); }
            Shader.SetGlobalVectorArray(AT, heroAt); Shader.SetGlobalMatrixArray(SHM, heroM);
        }
        // 騎兵の落とす、大きな影の絵。自分の物を 1 枚持つ
        static RTHandle oki; static RenderTexture okiTex; static readonly int KT = Shader.PropertyToID("_KageT"), KM = Shader.PropertyToID("_KageM"), KVP = Shader.PropertyToID("_KageVP"); static Matrix4x4 kageG;
        static void Ookage()
        {
            int n = Kageboshi.size; if (okiTex == null || okiTex.width != n) { if (oki != null) oki.Release(); if (okiTex != null) { okiTex.Release(); CoreUtils.Destroy(okiTex); } okiTex = new RenderTexture(new RenderTextureDescriptor(n, n, GraphicsFormat.None, GraphicsFormatUtility.GetDepthStencilFormat(24, 0)) { shadowSamplingMode = ShadowSamplingMode.CompareDepths, dimension = TextureDimension.Tex2D, volumeDepth = 1, msaaSamples = 1 }) { name = "Saiten big shadow", filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; okiTex.Create(); oki = RTHandles.Alloc(okiTex); }
            Kageboshi.Mado(out var v, out var p); Shader.SetGlobalMatrix(KM, ToShadow(p, v)); kageG = GL.GetGPUProjectionMatrix(p, true) * v; Shader.SetGlobalMatrix(KVP, kageG); Shader.SetGlobalTexture(KT, okiTex);
        }
        // ---------- 0. 騎兵の大きな影 ----------
        sealed class KagePass : ScriptableRenderPass
        {
            sealed class D { }
            public override void RecordRenderGraph(RenderGraph g, ContextContainer fd) { var t = g.ImportTexture(oki); using (var b = g.AddRasterRenderPass<D>("Giant shadow", out var d)) { b.SetRenderAttachmentDepth(t, AccessFlags.Write); b.AllowPassCulling(false); b.SetRenderFunc(static (D q, RasterGraphContext c) => { c.cmd.ClearRenderTarget(RTClearFlags.Depth, Color.clear, 1, 0); if (!Kageboshi.on) return; c.cmd.SetGlobalDepthBias(1.5f, 2.5f); foreach (var r in Kageboshi.r) if (r != null && r.enabled && r.gameObject.activeInHierarchy) c.cmd.DrawRenderer(r, r.sharedMaterial, 0, Kageboshi.pass); c.cmd.SetGlobalDepthBias(0, 0); }); } }
        }
        // 水にうつる姿の絵：画面の半分の細かさ。自分の物を 1 枚持つ
        static RTHandle mir; static RenderTexture mirTex; static readonly int MT = Shader.PropertyToID("_MirrorT");
        static void Mirror(RenderTextureDescriptor c)
        {
            int w = Mathf.Max(16, c.width / 2), h = Mathf.Max(16, c.height / 2); if (mirTex == null || mirTex.width != w || mirTex.height != h) { if (mir != null) mir.Release(); if (mirTex != null) { mirTex.Release(); CoreUtils.Destroy(mirTex); } mirTex = new RenderTexture(new RenderTextureDescriptor(w, h, GraphicsFormat.R8G8B8A8_UNorm, 0) { msaaSamples = 1 }) { name = "Saiten mirror", filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; mirTex.Create(); mir = RTHandles.Alloc(mirTex); }
            Shader.SetGlobalTexture(MT, mirTex);
        }
        // ---------- 0. 水にうつる、さかさの姿 ----------
        sealed class MirrorPass : ScriptableRenderPass
        {
            sealed class D { public RendererListHandle solid, fx; } static readonly ShaderTagId SOLID = new ShaderTagId("SaitenMirror"), LIGHT = new ShaderTagId("SaitenMirrorFx");
            public override void RecordRenderGraph(RenderGraph g, ContextContainer fd)
            {
                var cd = fd.Get<UniversalCameraData>(); var rd = fd.Get<UniversalRenderingData>(); var t = g.ImportTexture(mir); var z = g.CreateTexture(new TextureDesc(mirTex.width, mirTex.height) { format = GraphicsFormatUtility.GetDepthStencilFormat(24, 0), name = "_SaitenMirrorDepth" });
                using (var b = g.AddRasterRenderPass<D>("Water mirror", out var d))
                {
                    d.solid = g.CreateRendererList(new RendererListParams(rd.cullResults, new DrawingSettings(SOLID, new SortingSettings(cd.camera) { criteria = SortingCriteria.CommonOpaque }), new FilteringSettings(RenderQueueRange.opaque))); d.fx = g.CreateRendererList(new RendererListParams(rd.cullResults, new DrawingSettings(LIGHT, new SortingSettings(cd.camera) { criteria = SortingCriteria.CommonTransparent }), new FilteringSettings(RenderQueueRange.all)));
                    b.UseRendererList(d.solid); b.UseRendererList(d.fx); b.SetRenderAttachment(t, 0, AccessFlags.WriteAll); b.SetRenderAttachmentDepth(z, AccessFlags.WriteAll); b.AllowPassCulling(false); b.SetRenderFunc(static (D q, RasterGraphContext c) => Draw(q, c.cmd));
                }
            }
            static void Draw(D q, RasterCommandBuffer cmd)
            {
                cmd.ClearRenderTarget(RTClearFlags.ColorDepth, Color.clear, 1, 0); cmd.DrawRendererList(q.solid); for (int i = 0; i < Views.count; i++) { var v = Views.v[i]; if (v.h.gone > 0.5f) continue; var M = v.h.Model; for (int k = 0; k < M.parts.Length; k++) if (v.h.Visible(M.parts[k])) foreach (var d in M.parts[k].draws) if (!d.line && !d.blend) cmd.DrawMesh(M.parts[k].mesh, Matrix4x4.identity, d.mat, d.lod >= 0 ? d.lod : d.all, MIRROR, v.body[k]); } cmd.DrawRendererList(q.fx);
            }
        }
        static class P
        {
            static int I(string s) { return Shader.PropertyToID(s); }
            public static readonly int joint = I("_Joint"), matT = I("_MatT"), node = I("_Node"), skin = I("_Skin"), vp = I("_VP"), lvp = I("_LVP"), hvp = I("_HVP"), sh = I("_ShT"), hm = I("_HmT"), sp = I("_Sp"), amb = I("_Amb"), hot = I("_Hot"), ln = I("_Ln"), kk = I("_Kk"), dr = I("_Dr"), ib = I("_Ib"),
                L = I("_L"), Lh = I("_Lh"), hc = I("_Hc"), up = I("_Up"), fwd = I("_Fwd"), rt = I("_Rt"), faceW = I("_FaceW"), gone = I("_Gone"), src = I("_Src"), glow = I("_Glow"), id = I("_IdT"), px = I("_Px"), sz = I("_Sz"), ls = I("_Ls"), rl = I("_Rl"), rm = I("_Rm"), rc = I("_Rc"), rd = I("_Rd"), fl = I("_Fl"), ad = I("_Ad"), gr = I("_Gr"), mv = I("_Mv"), rh = I("_Rh"), rg = I("_Rg"), wa = I("_Wa");
        }

        const float REACH = 1.18f;
        static Matrix4x4 Ortho(float r, float n, float f) { return Matrix4x4.Ortho(-r, r, -r, r, n, f); }
        static Matrix4x4 LookAt(Vector3 eye, Vector3 at, Vector3 up) { var m = Matrix4x4.TRS(eye, Quaternion.LookRotation(at - eye, up), new Vector3(1, 1, -1)); return m.inverse; }
        // 影の絵のどこにあたるか（0〜1）。奥ゆきは、その機械の決まり（手前が 1 か 0 か）に合わせる
        static Matrix4x4 ToShadow(Matrix4x4 proj, Matrix4x4 view)
        {
            if (SystemInfo.usesReversedZBuffer) for (int i = 0; i < 4; i++) proj[2, i] = -proj[2, i]; var b = Matrix4x4.identity; b.m00 = b.m11 = b.m22 = 0.5f; b.m03 = b.m13 = b.m23 = 0.5f; return b * (proj * view);
        }

        static void Prepare(Camera cam)
        {
            Views.count = 0; var eye = cam.transform.position; float hpx = cam.pixelHeight, ps = Mathf.Max(1, hpx / 900f), pm = hpx / (2 * Mathf.Tan(cam.fieldOfView * Mathf.Deg2Rad / 2)) / ps; var L = Look.light;
            foreach (var h in Hero.All)
            {
                if (h == null || h.Model == null || !h.shown || Views.count >= 2) continue; var v = Views.v[Views.count]; v.h = h; v.mid = h.Hip; v.dist = Mathf.Max(0.3f, Vector3.Distance(h.Hip, eye)); if (!Seen(cam, v.mid)) continue; Views.count++;
                h.far = v.dist > 9; h.near = pm / v.dist > 420; h.ink = Mathf.Clamp(Mathf.Pow(pm / v.dist / 230, 0.8f), 0.12f, 1); h.rimK = Mathf.Clamp(Mathf.Pow(pm / v.dist / 200, 0.7f), 0.2f, 1); v.px = v.dist / (pm * ps);
                var lv = LookAt(v.mid + L * 3, v.mid, Mathf.Abs(L.y) > 0.98f ? Vector3.forward : Vector3.up); var lp = Ortho(REACH, 0.5f, 6); v.lvp = ToShadow(lp, lv); v.lvpG = GL.GetGPUProjectionMatrix(lp, true) * lv;
                var q = v.head = h.Head(L); float r = 0.215f * q.scale; var hv = LookAt(q.center + q.shadow * 0.6f, q.center, q.up); var hp = Ortho(r, 0.05f, 1.2f); v.hvp = ToShadow(hp, hv); v.hvpG = GL.GetGPUProjectionMatrix(hp, true) * hv;
            }
            for (int i = 0; i < Views.count; i++)
            {
                var v = Views.v[i]; var h = v.h; var q = v.head; var M = h.Model; v.Need(M.parts.Length); for (int k = 0; k < M.parts.Length; k++)
                {
                    var p = M.parts[k]; var node = h.NodeMatrix(p.node); foreach (var b in new[] { v.body[k], v.depth[k], v.hair[k] }) { b.SetTexture(P.joint, h.JointTexture); b.SetFloat(P.skin, p.skinned ? 1 : 0); b.SetMatrix(P.node, node); }
                    var m = v.body[k]; m.SetTexture(P.matT, M.matTable); m.SetMatrix(P.lvp, v.lvp); m.SetMatrix(P.hvp, v.hvp); m.SetVector(P.sp, new Vector4(1f / Look.shadowSize, 1f / Look.headSize)); m.SetVector(P.amb, h.ambient); m.SetVector(P.hot, h.hot); m.SetVector(P.L, L); m.SetVector(P.Lh, q.light); m.SetVector(P.hc, q.center); m.SetVector(P.up, q.up); m.SetVector(P.fwd, q.fwd); m.SetVector(P.rt, q.right); m.SetFloat(P.faceW, Hero.FaceShift(eye, q)); m.SetFloat(P.rh, Look.rimHair); foreach (var b in new[] { m, v.depth[k], v.hair[k] }) b.SetVector(P.mv, Hero.Morph(eye, q, Hero.U(h.rig.W[h.rig.d.head])));
                    m.SetVector(P.ln, new Vector4(Look.lineK, 0.0004f, 0.0042f)); m.SetVector(P.kk, new Vector4(h.ink, 1)); m.SetFloat(P.ib, h.Aoi ? -1 : 1); m.SetFloat(P.gone, h.gone); v.hair[k].SetMatrix(P.vp, v.hvpG);
                }
            }
        }
        static bool Seen(Camera c, Vector3 p) { var q = c.worldToCameraMatrix.MultiplyPoint(p); float z = -q.z; if (z < -1.6f) return false; float t = Mathf.Tan(c.fieldOfView * Mathf.Deg2Rad / 2), e = 1.7f; return Mathf.Abs(q.y) < Mathf.Max(z, 0) * t + e * Mathf.Sqrt(1 + t * t) && Mathf.Abs(q.x) < Mathf.Max(z, 0) * t * c.aspect + e * Mathf.Sqrt(1 + t * t * c.aspect * c.aspect); }

        sealed class Frame : ContextItem { public readonly TextureHandle[] sh = new TextureHandle[2], hm = new TextureHandle[2]; public override void Reset() { for (int i = 0; i < 2; i++) sh[i] = hm[i] = TextureHandle.nullHandle; } }

        // ---------- 1. 影の絵 ----------
        sealed class ShadowPass : ScriptableRenderPass
        {
            sealed class D { public int i; public bool head; }
            public override void RecordRenderGraph(RenderGraph g, ContextContainer fd)
            {
                var f = fd.GetOrCreate<Frame>(); for (int i = 0; i < Views.count; i++) for (int k = 0; k < 2; k++)
                {
                    int n = k == 0 ? Look.shadowSize : Look.headSize; if (k == 1 && Views.v[i].h.far) n = 16; var desc = new RenderTextureDescriptor(n, n, GraphicsFormat.None, GraphicsFormatUtility.GetDepthStencilFormat(24, 0)) { shadowSamplingMode = ShadowSamplingMode.CompareDepths, dimension = TextureDimension.Tex2D, volumeDepth = 1, msaaSamples = 1 };
                    var t = k == 0 ? g.ImportTexture(ground[i]) : UniversalRenderer.CreateRenderGraphTexture(g, desc, "_SaitenHeadShadow", true, FilterMode.Bilinear); if (k == 0) f.sh[i] = t; else f.hm[i] = t;
                    using (var b = g.AddRasterRenderPass<D>(k == 0 ? "Hero body shadow" : "Hero head shadow", out var d)) { d.i = i; d.head = k == 1; b.SetRenderAttachmentDepth(t, AccessFlags.Write); b.SetRenderFunc(static (D q, RasterGraphContext c) => Draw(q, c.cmd)); }
                }
            }
            static void Draw(D q, RasterCommandBuffer cmd)
            {
                cmd.ClearRenderTarget(RTClearFlags.Depth, Color.clear, 1, 0); var me = Views.v[q.i]; if (q.head)
                {
                    if (me.h.far) return; var M = me.h.Model; for (int k = 0; k < M.parts.Length; k++) if (me.h.Visible(M.parts[k])) foreach (var d in M.parts[k].draws) if (!d.line && d.kind == 2) cmd.DrawMesh(M.parts[k].mesh, Matrix4x4.identity, d.mat, me.px > 0.0022f && d.lod >= 0 ? d.lod : d.all, DEPTH, me.hair[k]); return;
                }
                for (int i = 0; i < Views.count; i++)
                {
                    var v = Views.v[i]; if (v != me && Vector3.Distance(v.mid, me.mid) > REACH + 0.55f) continue; var M = v.h.Model; for (int k = 0; k < M.parts.Length; k++) { if (!v.h.Visible(M.parts[k])) continue; v.depth[k].SetMatrix(P.vp, me.lvpG); foreach (var d in M.parts[k].draws) if (d.shadow && d.sil >= 0) cmd.DrawMesh(M.parts[k].mesh, Matrix4x4.identity, d.mat, d.sil, DEPTH, v.depth[k]); }
                }
            }
        }

        // ---------- 2. 体と、輪かくの線 ----------
        sealed class BodyPass : ScriptableRenderPass
        {
            sealed class D { public readonly TextureHandle[] sh = new TextureHandle[2], hm = new TextureHandle[2]; }
            public override void RecordRenderGraph(RenderGraph g, ContextContainer fd)
            {
                var r = fd.Get<UniversalResourceData>(); var f = fd.GetOrCreate<Frame>(); using (var b = g.AddRasterRenderPass<D>("Hero body and outline", out var d))
                {
                    for (int i = 0; i < Views.count; i++) { d.sh[i] = f.sh[i]; d.hm[i] = f.hm[i]; b.UseTexture(f.sh[i]); b.UseTexture(f.hm[i]); }
                    b.SetRenderAttachment(r.activeColorTexture, 0); b.SetRenderAttachmentDepth(r.activeDepthTexture); b.SetRenderFunc(static (D q, RasterGraphContext c) => Draw(q, c.cmd));
                }
            }
            static void Draw(D q, RasterCommandBuffer cmd)
            {
                for (int i = 0; i < Views.count; i++)
                {
                    var v = Views.v[i]; var M = v.h.Model; for (int pass = 0; pass < 3; pass++) for (int k = 0; k < M.parts.Length; k++)
                    {
                        if (!v.h.Visible(M.parts[k])) continue; if (pass == 0) { v.body[k].SetTexture(P.sh, q.sh[i]); v.body[k].SetTexture(P.hm, q.hm[i]); }
                        foreach (var d in M.parts[k].draws) if (d.blend ? pass == 2 : d.line ? pass == 1 : pass == 0) cmd.DrawMesh(M.parts[k].mesh, Matrix4x4.identity, d.mat, v.h.near || d.lod < 0 ? d.all : d.lod, pass == 0 ? BODY : pass == 1 ? LINE : OVER, v.body[k]);
                    }
                }
            }
        }

        // ---------- 3. 線画の絵・にじみ・仕上げ ----------
        sealed class FinalPass : ScriptableRenderPass
        {
            public Material mat; static readonly ShaderTagId OCC = new ShaderTagId("SaitenOcc");      // 線画の前をふさぐ物（岩・カメなど）は、塗り方の中に この名前の段を持つ
            readonly MaterialPropertyBlock[] mp = new MaterialPropertyBlock[12]; const int LEVELS = 5;
            public FinalPass() { requiresIntermediateTexture = true; for (int i = 0; i < mp.Length; i++) mp[i] = new MaterialPropertyBlock(); }
            sealed class IdD { public Vector4 row; public RendererListHandle rocks; public Rect box; }
            sealed class Blit { public Material mat; public int pass; public MaterialPropertyBlock mp; public TextureHandle src, glow, id; public bool lines; public Rect box, all; }

            public override void RecordRenderGraph(RenderGraph g, ContextContainer fd)
            {
                var r = fd.Get<UniversalResourceData>(); var cd = fd.Get<UniversalCameraData>(); if (r.isActiveTargetBackBuffer) return; var src = r.activeColorTexture; var sd = g.GetTextureDesc(src); int w = sd.width, h = sd.height; float ps = Mathf.Max(1, h / 900f); bool lines = Views.count > 0; Rect box = !lines ? default : Look.whole ? new Rect(0, 0, w, h) : Box(cd.camera, w, h); lines &= box.width > 1 && box.height > 1; int fine = Look.fine && w * h <= 1200000 ? 2 : 1; TextureHandle id = default;
                if (lines)
                {
                    id = g.CreateTexture(new TextureDesc(w * fine, h * fine) { colorFormat = GraphicsFormat.R16G16B16A16_SFloat, filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, name = "_SaitenId" }); var dep = g.CreateTexture(new TextureDesc(w * fine, h * fine) { format = GraphicsFormatUtility.GetDepthStencilFormat(24, 0), name = "_SaitenIdDepth" });
                    using (var b = g.AddRasterRenderPass<IdD>("Hero line data", out var d))
                    {
                        var vm = cd.GetViewMatrix(); float near = 9e9f; for (int i = 0; i < Views.count; i++) near = Mathf.Min(near, -vm.MultiplyPoint(Views.v[i].mid).z); d.row = -(Vector4)vm.GetRow(2) - new Vector4(0, 0, 0, near); d.box = new Rect(box.x * fine, box.y * fine, box.width * fine, box.height * fine);
                        var rd = fd.Get<UniversalRenderingData>(); d.rocks = g.CreateRendererList(new RendererListParams(rd.cullResults, new DrawingSettings(OCC, new SortingSettings(cd.camera) { criteria = SortingCriteria.CommonOpaque }), new FilteringSettings(RenderQueueRange.opaque))); b.UseRendererList(d.rocks);
                        b.SetRenderAttachment(id, 0); b.SetRenderAttachmentDepth(dep); b.AllowGlobalStateModification(true); b.SetRenderFunc(static (IdD q, RasterGraphContext c) => DrawId(q, c.cmd));
                    }
                }
                // にじみ：明るい所を取り出して、小さな絵へ 5 段。もどりながら重ねる
                var mip = new TextureHandle[LEVELS]; int W = w, H = h; var from = src; int n = 0; for (int i = 0; i < LEVELS; i++)
                {
                    int pw = W, ph = H; W = Mathf.Max(2, W >> 1); H = Mathf.Max(2, H >> 1); mip[i] = g.CreateTexture(new TextureDesc(W, H) { colorFormat = GraphicsFormat.B10G11R11_UFloatPack32, filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, name = "_SaitenGlow" + i }); mp[n].SetVector(P.px, new Vector4(1f / pw, 1f / ph, i == 0 ? Look.threshold : 0)); Add(g, "Glow down", 0, mp[n++], from, mip[i], AccessFlags.WriteAll); from = mip[i];
                }
                for (int i = LEVELS - 1; i > 0; i--) { mp[n].SetVector(P.px, new Vector4(1f / Mathf.Max(2, w >> (i + 1)), 1f / Mathf.Max(2, h >> (i + 1)), 0.85f)); Add(g, "Glow up", 1, mp[n++], mip[i], mip[i - 1], AccessFlags.ReadWrite); }
                var od = sd; od.name = "_SaitenFinal"; od.clearBuffer = false; od.msaaSamples = MSAASamples.None; od.bindTextureMS = false; od.colorFormat = GraphicsFormat.R8G8B8A8_UNorm; od.filterMode = FilterMode.Bilinear; var o = g.CreateTexture(od); var m = mp[n];
                m.SetVector(P.sz, new Vector4(w, h, w * fine, h * fine)); m.SetVector(P.ls, new Vector4(LineR(h) * ps, Look.ink, fine, HairK() * (fine > 1 ? 1 : 0.35f))); m.SetVector(P.rl, new Vector4(Look.rimDir.x, Look.rimDir.y, RimW(h), Look.rimK)); m.SetVector(P.rm, new Vector4(Look.rimDir2.x, Look.rimDir2.y, 1, Look.rimThr)); m.SetVector(P.rg, Look.rimGlow); m.SetVector(P.wa, new Vector4(Look.rimUp, 0, 0, 0)); m.SetVector(P.rc, Look.rim); m.SetVector(P.fl, Look.flash); m.SetVector(P.ad, Look.add); m.SetVector(P.gr, new Vector4(Look.glow, Look.vignette, Look.saturation, 0));
                using (var b = g.AddRasterRenderPass<Blit>("Finish", out var d)) { d.mat = mat; d.mp = m; d.src = src; d.glow = mip[0]; d.lines = lines; d.id = id; d.pass = fine > 1 ? 4 : 3; d.box = box; d.all = new Rect(0, 0, w, h); b.UseTexture(src); b.UseTexture(mip[0]); if (lines) b.UseTexture(id); b.SetRenderAttachment(o, 0, AccessFlags.WriteAll); b.SetRenderFunc(static (Blit q, RasterGraphContext c) => DrawFinal(q, c.cmd)); }
                r.cameraColor = o;
            }
            void Add(RenderGraph g, string name, int pass, MaterialPropertyBlock m, TextureHandle src, TextureHandle dst, AccessFlags acc)
            {
                using (var b = g.AddRasterRenderPass<Blit>(name, out var d)) { d.mat = mat; d.pass = pass; d.mp = m; d.src = src; b.UseTexture(src); b.SetRenderAttachment(dst, 0, acc); b.SetRenderFunc(static (Blit q, RasterGraphContext c) => { q.mp.SetTexture(P.src, q.src); c.cmd.DrawProcedural(Matrix4x4.identity, q.mat, q.pass, MeshTopology.Triangles, 3, 1, q.mp); }); }
            }
            static float Near() { float d = 9e9f; for (int i = 0; i < Views.count; i++) d = Mathf.Min(d, Views.v[i].px); return 1 / Mathf.Max(1e-5f, d); }      // いちばん近い人の、1 m が何画素か
            static float LineR(int h) { return Mathf.Clamp(1.5f * Mathf.Pow(Near() / Mathf.Max(1, h / 900f) / 1400, 0.4f), 0.95f, 2.2f); }
            static float RimW(int h) { return Mathf.Clamp(0.0059f * Near(), 1.15f * Mathf.Max(1, h / 900f), 9); }
            static float HairK() { return Mathf.Clamp(Near() / 640, 0.26f, 1); }
            // 人の写る四角（画素）。この中だけ、線画とふちの光を重ねる
            static Rect Box(Camera c, int w, int h)
            {
                var vp = c.projectionMatrix * c.worldToCameraMatrix; float x0 = 9, y0 = 9, x1 = -9, y1 = -9; for (int i = 0; i < Views.count; i++)
                {
                    var p = Views.v[i].mid; var q = vp * new Vector4(p.x, p.y, p.z, 1); float z = q.w; if (z < 1.9f) return new Rect(0, 0, w, h); float e = 1.75f / (z - 1.75f * 0.5f), sx = Mathf.Abs(c.projectionMatrix.m00), sy = Mathf.Abs(c.projectionMatrix.m11); x0 = Mathf.Min(x0, q.x / z - e * sx); x1 = Mathf.Max(x1, q.x / z + e * sx); y0 = Mathf.Min(y0, q.y / z - e * sy); y1 = Mathf.Max(y1, q.y / z + e * sy);
                }
                float X0 = Mathf.Clamp(Mathf.Floor((x0 * 0.5f + 0.5f) * w) - 8, 0, w), X1 = Mathf.Clamp(Mathf.Ceil((x1 * 0.5f + 0.5f) * w) + 8, 0, w), Y0 = Mathf.Clamp(Mathf.Floor((y0 * 0.5f + 0.5f) * h) - 8, 0, h), Y1 = Mathf.Clamp(Mathf.Ceil((y1 * 0.5f + 0.5f) * h) + 8, 0, h); return new Rect(X0, Y0, X1 - X0, Y1 - Y0);      // 中間の絵は、どの機械でも「下が 0」
            }
            static void DrawId(IdD q, RasterCommandBuffer cmd)
            {
                cmd.ClearRenderTarget(RTClearFlags.ColorDepth, new Color(0, 1000, 0, 0), 1, 0); cmd.EnableScissorRect(q.box); cmd.SetGlobalVector(P.dr, q.row); cmd.DrawRendererList(q.rocks);
                for (int i = 0; i < Views.count; i++) { var v = Views.v[i]; var M = v.h.Model; for (int k = 0; k < M.parts.Length; k++) { if (!v.h.Visible(M.parts[k])) continue; foreach (var d in M.parts[k].draws) { if (d.line || d.blend) continue; int s = v.px > 0.0017f && d.lod >= 0 ? d.lod : d.all; cmd.DrawMesh(M.parts[k].mesh, Matrix4x4.identity, d.mat, s, ID, v.body[k]); } } } cmd.DisableScissorRect();
            }
            static void DrawFinal(Blit q, RasterCommandBuffer cmd)
            {
                q.mp.SetTexture(P.src, q.src); q.mp.SetTexture(P.glow, q.glow); if (!q.lines) { cmd.DrawProcedural(Matrix4x4.identity, q.mat, 2, MeshTopology.Triangles, 3, 1, q.mp); return; } q.mp.SetTexture(P.id, q.id); Rect a = q.all, b = q.box;
                void Part(Rect r, int pass) { if (r.width < 1 || r.height < 1) return; cmd.EnableScissorRect(r); cmd.DrawProcedural(Matrix4x4.identity, q.mat, pass, MeshTopology.Triangles, 3, 1, q.mp); }
                Part(b, q.pass); Part(new Rect(0, 0, a.width, b.y), 2); Part(new Rect(0, b.yMax, a.width, a.height - b.yMax), 2); Part(new Rect(0, b.y, b.x, b.height), 2); Part(new Rect(b.xMax, b.y, a.width - b.xMax, b.height), 2); cmd.DisableScissorRect();
            }
        }
    }
}
