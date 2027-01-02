using System.Collections.Generic;
using UnityEngine;

namespace Hyakki
{
    /// <summary>矢に当たる玉。k = 0 急所、1 体、2 堅い所</summary>
    public struct Tama { public Vector3 c; public float r; public int k; public Tama(Vector3 c, float r, int k) { this.c = c; this.r = r; this.k = k; } }
    /// <summary>矢が当たる物の決まり</summary>
    public abstract class Mato
    {
        public bool ikiteru = true; public readonly List<Tama> tama = new List<Tama>(); public abstract Vector3 Kyusho { get; } public abstract float KyuR { get; } /// <summary>急所が、いま射ぬけるか</summary>
        public virtual bool Aki { get { return ikiteru; } } public abstract bool Ataru(Tama t, Vector3 p, Vector3 d, bool tsuyoi); public Color hi = new Color(1.15f, 0.16f, 0.60f, 1);
    }
    public enum Shu { Oni, Okami, Tori, Iwa, Cho, Hidama }

    /// <summary>魔物 1 体。形は箱から部品で組み、動きは式で付ける</summary>
    public sealed class Mamono : Mato
    {
        public readonly Shu shu; readonly Game g; public Vector3 pos, hito; public float yaw, t, deta = 1.8f, speed, michi; readonly float phase, yure; readonly Transform root; readonly List<Transform> bu = new List<Transform>(); readonly Material mat; float sini = -1, hirumi, flash; struct Tobu { public Vector3 v, w; } Tobu[] tobu; public float kuti, kutiT = 5; public bool agatta; public float hp = 2; Vector3 kyu, kazari; readonly float yobi;
        float S { get { return shu == Shu.Iwa ? 1.35f : shu == Shu.Cho ? 1.7f : shu == Shu.Tori ? 1.7f : 1.65f; } }
        public Mamono(Game g, Shu s, Vector3 p, float speed, Vector3 v0 = default)
        {
            this.g = g; shu = s; pos = p; this.speed = speed; phase = M.R(0, 6.28f); yure = M.R(0.8f, 1.2f); yobi = M.R(); var o = new GameObject(s.ToString()) { hideFlags = HideFlags.DontSave }; root = o.transform; root.localScale = Vector3.one * (s == Shu.Hidama ? 1 : S); mat = Hako.Mat("Toon"); mat.SetFloat("_Hibi", 1.1f); mat.SetFloat("_Akari", 1.18f); yaw = 180;
            void B(string n, bool h = false) { bu.Add(Hako.Oku(n, root, mat, h)); }
            switch (s)
            {
                case Shu.Oni: B("oni_do"); B("oni_atama"); B("oni_ude"); B("oni_ude", true); B("oni_asi"); B("oni_asi", true); hp = 2; break;
                case Shu.Okami: B("ook_do"); B("ook_atama"); for (int i = 0; i < 4; i++) { B("ook_asi", i % 2 == 1); var q = bu[bu.Count - 1]; q.localPosition += Vector3.forward * (i < 2 ? 1.15f : -1.55f); } hp = 1; break;
                case Shu.Tori: B("tori_do"); B("tori_hane"); B("tori_hane", true); hp = 1; deta = 0; break;
                case Shu.Iwa: B("iwa_do"); B("iwa_men"); for (int i = 0; i < 4; i++) { B("iwa_asi", i % 2 == 1); bu[bu.Count - 1].localPosition += Vector3.forward * (i < 2 ? 1.9f : -2.3f); } hp = 99; deta = 2.6f; mat.SetFloat("_Hibi", 0.5f); break;
                case Shu.Cho: B("cho_ue"); B("cho_sita"); hp = 2; deta = 0; mat.SetFloat("_Hibi", 0); mat.SetFloat("_Kagayaki", 0.8f); kutiT = M.R(4, 7); break;
                case Shu.Hidama: hito = v0; hp = 1; deta = 0; break;
            }
            Sugata(0);
        }
        public override Vector3 Kyusho { get { return kyu; } }
        public override float KyuR { get { return shu == Shu.Hidama ? 1.5f : S * (shu == Shu.Iwa ? 1.5f : shu == Shu.Cho ? 1.15f : shu == Shu.Okami ? 0.95f : 1.0f); } }
        public override bool Aki { get { return ikiteru && (shu != Shu.Cho || kuti > 0.35f); } }
        public bool Owari { get { return sini > 1.5f || agatta; } }
        public void Kesu() { if (root != null) Object.DestroyImmediate(root.gameObject); if (mat != null) Object.DestroyImmediate(mat); }
        Vector3 W(float x, float y, float z) { return root.TransformPoint(x, y, z); }

        public void Step(float dt)
        {
            t += dt; flash = Mathf.Max(0, flash - dt * 5); if (sini >= 0) { Shinu(dt); return; } hirumi = Mathf.Max(0, hirumi - dt); float sp = hirumi > 0 ? 0 : speed;
            switch (shu)
            {
                case Shu.Oni: case Shu.Okami: case Shu.Iwa:
                    if (t < deta) { pos.y = Mathf.Lerp(-11.5f, Soko(), M.Ss(0, deta, t)); if (yobi < 0.5f || t < 0.3f) { if (M.R() < dt * 14) g.fx.Sibuki(M.V(pos.x + M.R(-2, 2), 0, pos.z + M.R(-2, 2)), 1.0f); } break; }
                    michi += sp * dt; float zig = shu == Shu.Okami ? Mathf.Sin(t * 1.3f * yure + phase) * 7.5f : shu == Shu.Oni ? Mathf.Sin(t * 0.5f + phase) * 0.8f : 0; var d = M.V(hito.x - pos.x, 0, hito.z - pos.z).normalized; var e = (d * sp + M.V(1, 0, 0) * zig * (sp > 0 ? 1 : 0)); pos += e * dt; pos.y = Mathf.Lerp(pos.y, Soko(), M.K(8, dt)); if (e.sqrMagnitude > 0.1f) yaw = Mathf.LerpAngle(yaw, Mathf.Atan2(e.x, e.z) * Mathf.Rad2Deg, M.K(4, dt)); if (pos.y < 0.3f && M.R() < dt * (shu == Shu.Okami ? 9 : 3)) g.fx.Sibuki(M.V(pos.x, 0, pos.z), shu == Shu.Iwa ? 1.3f : 0.6f);
                    if (pos.z < hito.z + 1.5f) Agaru(); break;
                case Shu.Tori: { michi += sp * dt; var w = hito - pos; var f = w.normalized; var s = Vector3.Cross(Vector3.up, f); float a = Mathf.Sin(t * 0.9f * yure + phase), b = Mathf.Cos(t * 0.63f + phase); var v = f * sp + s * a * sp * 0.62f + Vector3.up * b * sp * 0.34f; pos += v * dt; yaw = Mathf.LerpAngle(yaw, Mathf.Atan2(v.x, v.z) * Mathf.Rad2Deg, M.K(3, dt)); if (w.magnitude < 9) Agaru(); break; }
                case Shu.Cho:
                    { var w = hito - pos; if (w.magnitude > 2) pos += w.normalized * sp * dt; pos.y += Mathf.Sin(t * 1.1f + phase) * 0.7f * dt; yaw = Mathf.LerpAngle(yaw, Mathf.Atan2(-pos.x, -pos.z) * Mathf.Rad2Deg, M.K(2, dt)); kutiT -= dt * (hirumi > 0 ? 0 : 1); float k = kutiT < 2.6f ? 1 : 0; kuti = Mathf.Lerp(kuti, k, M.K(3.2f, dt)); if (k > 0) { if (M.R() < dt * 30) { var q = M.Ball(3.4f); g.fx.Add(0, kyu + q, -q * 1.3f, 0.7f, 0.5f, 0.1f, new Color(1.5f, 0.55f, 0.15f, 0)); } } if (kutiT < 0) { kutiT = M.R(7.5f, 10) * g.Kankaku; g.HiwoHaku(this); } break; }
                case Shu.Hidama: { var w = g.hito.Mune - pos; float l = w.magnitude; hito = Vector3.Lerp(hito, w.normalized * speed, M.K(1.5f, dt)); pos += hito * dt; if (M.R() < dt * 50) g.fx.Add(5, pos + M.Ball(0.7f), M.Ball(1.5f) - hito * 0.05f, 0.7f, 1.3f, 0.3f, new Color(1.5f, 0.42f, 0.08f, 0), -2); if (l < 3.2f) { g.Utareta(pos); ikiteru = false; sini = 9; } break; }
            }
            Sugata(dt);
        }
        float Soko() { return shu == Shu.Iwa ? -1.6f + Mathf.Max(0, Game.Oka(pos.z) + 1.0f) : -1.0f + Mathf.Max(0, Game.Oka(pos.z) + 1.0f); }
        void Agaru() { if (agatta) return; agatta = true; ikiteru = false; g.Agatta(this); sini = 9; }
        void Sugata(float dt)
        {
            if (root == null) return;             root.localPosition = pos; root.localRotation = Quaternion.Euler(0, yaw, 0); tama.Clear(); mat.SetColor("_Flash", new Color(0.95f, 0.55f, 1.05f, flash * 0.45f)); float a = michi / S * (shu == Shu.Iwa ? 0.9f : shu == Shu.Okami ? 0.62f : 1.05f) + phase, s = Mathf.Sin(a), c = Mathf.Cos(a); float de = t < deta && deta > 0 ? 1 - t / deta : 0, hi = hirumi > 0 ? 1 : 0;
            switch (shu)
            {
                case Shu.Oni: bu[0].localRotation = Quaternion.Euler(4 + 2 * Mathf.Abs(c) - hi * 16, s * 7, s * 3); bu[0].localPosition = Vector3.up * (0.16f * Mathf.Abs(c)); bu[1].localPosition = Hako.Get("oni_atama").pv + Vector3.up * 0.16f * Mathf.Abs(c); bu[1].localRotation = Quaternion.Euler(-6 + 4 * c - hi * 25, -s * 9 + Mathf.Sin(t * 0.7f) * 8, 0); bu[2].localRotation = Quaternion.Euler(s * 34 - de * 150, 0, -6); bu[3].localRotation = Quaternion.Euler(-s * 34 - de * 150, 0, 6); bu[4].localRotation = Quaternion.Euler(-s * 30, 0, 0); bu[5].localRotation = Quaternion.Euler(s * 30, 0, 0); kyu = W(0, 4.15f + 0.16f * Mathf.Abs(c), 1.45f); Ta(kyu, 1.0f, 0); Ta(W(0, 3.5f, 0.1f), 1.7f, 1); Ta(W(0, 5.4f, 1.3f), 1.0f, 1); Ta(W(0, 1.5f, 0), 1.2f, 1); break;
                case Shu.Okami: { float j = Mathf.Sin(a * 2); bu[0].localRotation = Quaternion.Euler(j * 9, 0, 0); bu[0].localPosition = Vector3.up * 0.35f * Mathf.Abs(c); bu[1].localPosition = Hako.Get("ook_atama").pv + Vector3.up * (0.35f * Mathf.Abs(c) - j * 0.2f); bu[1].localRotation = Quaternion.Euler(-j * 8, 0, 0); for (int i = 0; i < 4; i++) bu[2 + i].localRotation = Quaternion.Euler((i < 2 ? 1 : -1) * Mathf.Sin(a * 2 + (i % 2) * 0.7f) * 52, 0, 0); kyu = W(0, 4.35f + 0.35f * Mathf.Abs(c), 1.3f); Ta(kyu, 1.05f, 0); Ta(W(0, 2.6f, 0.6f), 1.25f, 1); Ta(W(0, 2.4f, -1.4f), 1.0f, 1); Ta(W(0, 3.3f, 2.8f), 0.9f, 1); break; }
                case Shu.Tori: { float w = Mathf.Sin(t * 5.2f + phase); bu[1].localRotation = Quaternion.Euler(0, 0, w * 36 + 8); bu[2].localRotation = Quaternion.Euler(0, 0, -w * 36 - 8); bu[0].localPosition = Vector3.up * -w * 0.25f; kyu = W(0, -0.95f - w * 0.25f, 0.35f); Ta(kyu, 1.15f, 0); Ta(W(0, 0.2f, 0.3f), 1.15f, 1); Ta(W(2.6f, 0.5f + w * 1.3f, 0), 1.1f, 1); Ta(W(-2.6f, 0.5f + w * 1.3f, 0), 1.1f, 1); break; }
                case Shu.Iwa: bu[0].localPosition = Vector3.up * (0.2f * Mathf.Abs(c)); bu[0].localRotation = Quaternion.Euler(0, 0, s * 2.5f); bu[1].localPosition = Hako.Get("iwa_men").pv + Vector3.up * (0.2f * Mathf.Abs(c)); bu[1].localRotation = Quaternion.Euler(c * 2, s * 4, 0); for (int i = 0; i < 4; i++) bu[2 + i].localRotation = Quaternion.Euler(((i == 0 || i == 3) ? s : -s) * 22, 0, 0); kyu = W(0, 3.1f, -4.55f); Ta(kyu, 1.55f, 0); Ta(W(0, 2.9f, 0), 4.0f, 2); Ta(W(0, 2.6f, 3.6f), 2.5f, 2); break;
                case Shu.Cho: { float k = kuti; bu[0].localPosition = Hako.Get("cho_ue").pv; bu[1].localPosition = Hako.Get("cho_sita").pv; bu[0].localRotation = Quaternion.Euler(-34 * k + Mathf.Sin(t * 9) * k * 2, 0, 0); bu[1].localRotation = Quaternion.Euler(30 * k, 0, 0); root.localRotation = Quaternion.Euler(0, yaw, Mathf.Sin(t * 1.3f + phase) * 7); kyu = W(0, 0.25f, 0.2f); if (k > 0.35f) Ta(kyu, 1.25f, 0); Ta(W(0, 1.3f + k * 0.6f, -0.2f), 2.1f, 1); Ta(W(0, -1.3f - k * 0.6f, -0.2f), 2.1f, 1); break; }
                case Shu.Hidama: kyu = pos; Ta(pos, 1.6f, 0); break;
            }
            if (ikiteru && (t > deta * 0.6f)) { if (shu == Shu.Hidama) { g.fx.Now(0, pos, 4.2f, new Color(1.2f, 0.34f, 0.06f, 0)); g.fx.Now(6, pos, 2.6f, new Color(1.5f, 0.55f, 0.1f, 1)); } else { float pu = 1 + 0.06f * Mathf.Sin(t * 6 + phase); g.fx.Now(6, kyu, g.Ookisa(kyu, KyuR * 1.28f) * pu, Aki ? hi_ : hi_ * 0.4f); g.fx.Now(0, kyu, KyuR * 2.6f, new Color(0.62f, 0.07f, 0.34f, 0) * (Aki ? 1 : 0.2f)); } }
        }
        static readonly Color hi_ = new Color(1.25f, 0.14f, 0.62f, 1);
        void Ta(Vector3 c, float r, int k) { tama.Add(new Tama(c, shu == Shu.Hidama ? r : r * S, k)); }

        /// <summary>矢が当たった。true = 矢は貫いて進む</summary>
        public override bool Ataru(Tama q, Vector3 p, Vector3 d, bool tsuyoi)
        {
            if (!ikiteru) return true; if (q.k == 0) { Taosu(p, d, true); return true; } if (q.k == 2) { g.fx.Hajiku(p, d); g.Oto("katai", p); flash = 0.35f; return false; }
            hp -= tsuyoi ? 2 : 1; flash = 1; hirumi = 1.1f; g.Oto("karada", p); for (int i = 0; i < 8; i++) g.fx.Add(3, p, d * M.R(1, 8) + M.Ball(5), M.R(0.4f, 0.9f), 0.5f, 1.3f, new Color(0.035f, 0.015f, 0.06f, 0.9f), 6, 1); if (hp <= 0) Taosu(p, d, false); return false;
        }
        public void Taosu(Vector3 p, Vector3 d, bool kyusho)
        {
            if (!ikiteru) return; ikiteru = false; sini = 0; tobu = new Tobu[bu.Count]; for (int i = 0; i < bu.Count; i++) tobu[i] = new Tobu { v = d * M.R(3, 9) + M.Ball(5) + Vector3.up * M.R(1, 5), w = M.Ball(260) }; if (kyusho) g.fx.Nuku(kyu, d, shu == Shu.Iwa ? 1.9f : shu == Shu.Hidama ? 0.8f : 1.5f); else g.fx.Kemuri(kyu, 2); g.Taoreta(this, kyusho, p);
        }
        void Shinu(float dt) { sini += dt; if (tobu == null) return; mat.SetFloat("_Toke", Mathf.Clamp(0.12f + sini * 0.75f, 0, 1.02f)); mat.SetColor("_Flash", new Color(0.03f, 0.008f, 0.06f, Mathf.Clamp01(1.25f - sini * 2.6f))); for (int i = 0; i < bu.Count; i++) { tobu[i].v.y -= 7 * dt; bu[i].position += tobu[i].v * dt; bu[i].Rotate(tobu[i].w * dt, Space.World); } if (sini > 1.2f && root.gameObject.activeSelf) root.gameObject.SetActive(false); }
    }
}
