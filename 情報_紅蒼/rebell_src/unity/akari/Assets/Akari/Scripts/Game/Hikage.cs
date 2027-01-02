using UnityEngine;
using UnityEngine.Rendering;

namespace Akari
{
    /// <summary>夕日のかげ。家・目じるし・近くの木を、日の側から見た奥ゆきの絵にする。見る人の前 1.2 km の幅だけ。日がすこし下がるか、場所がずれた時だけ描き直す</summary>
    public sealed class Hikage
    {
        public const float R = 620, RV = 300, RZ = 2600; readonly int px; readonly RenderTexture rt; readonly CommandBuffer cb = new CommandBuffer { name = "hikage" }; Vector3 mae; float hi0 = 999; int ver0 = -1, matsu; public bool on = true;
        public Hikage(int px)
        {
            this.px = px; var d = new RenderTextureDescriptor(px, px, UnityEngine.Experimental.Rendering.GraphicsFormat.None, UnityEngine.Experimental.Rendering.GraphicsFormatUtility.GetDepthStencilFormat(24, 0)) { shadowSamplingMode = ShadowSamplingMode.CompareDepths, dimension = TextureDimension.Tex2D, volumeDepth = 1, msaaSamples = 1 };
            rt = new RenderTexture(d) { name = "hikage", filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; rt.Create(); cb.SetRenderTarget(rt); cb.ClearRenderTarget(true, false, Color.clear); Graphics.ExecuteCommandBuffer(cb); Shader.SetGlobalTexture("_KzT", rt); Shader.SetGlobalVector("_KzX", Vector4.zero);
        }
        public void Tick(Vector3 cam, Vector3 muki, Chiri ch, MachiView machi, ShizenView shizen)
        {
            if (!on || Tenki.hi < 0.12f || cam.y - ch.Takasa(cam.x, cam.z) > 1000) { Shader.SetGlobalVector("_KzX", Vector4.zero); hi0 = 999; return; }
            var Z = -Tenki.mukiHi; var X = Vector3.Cross(Vector3.up, Z).normalized; var Y = Vector3.Cross(Z, X); var c = cam + new Vector3(muki.x, 0, muki.z) * (R * 0.55f); c.y = ch.Takasa(c.x, c.z) + 30;
            // 1 点の大きさの 64 倍ずつ動かす（影のふちが、ちらつかないように）
            float tx = 2 * R / px * 64, ty = 2 * RV / px * 64; c = X * (Mathf.Round(Vector3.Dot(c, X) / tx) * tx) + Y * (Mathf.Round(Vector3.Dot(c, Y) / ty) * ty) + Z * (Mathf.Round(Vector3.Dot(c, Z) / 64) * 64);
            Shader.SetGlobalVector("_KzC", c); Vector4 V(Vector3 v, float k, float w) { return new Vector4(v.x * k, v.y * k, v.z * k, w); } Shader.SetGlobalVector("_KzX", V(X, 0.5f / R, 1)); Shader.SetGlobalVector("_KzY", V(Y, 0.5f / RV, 1f / px)); Shader.SetGlobalVector("_KzZ", V(Z, 0.5f / RZ, 0.9f / (2 * RZ)));
            if ((c - mae).sqrMagnitude < 1 && Mathf.Abs(Tenki.hi - hi0) < 0.02f && ver0 == machi.ver && --matsu > 0) return; mae = c; hi0 = Tenki.hi; ver0 = machi.ver; matsu = 90;
            cb.Clear(); cb.SetRenderTarget(rt); cb.ClearRenderTarget(true, false, Color.clear); machi.Kage(cb, c, R + 900); shizen.Kage(cb); Graphics.ExecuteCommandBuffer(cb);
        }
    }
}
