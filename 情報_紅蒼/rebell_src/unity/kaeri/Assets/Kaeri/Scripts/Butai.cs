using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Kaeri
{
    /// <summary>舞台。絵の材料・船の姿・光・空・炎を受けもつ</summary>
    public sealed class Butai
    {
        public readonly Sekai w; public readonly Fx fx; public readonly Kame kame = new Kame(); readonly Camera cam; readonly Light hi; readonly Transform fune; readonly Material lit, hull, nuno, sora, fxm; readonly List<Vector3>[] ao = { new List<Vector3>(), new List<Vector3>(), new List<Vector3>() }; readonly Vector4[] tomo = new Vector4[4], tomoC = new Vector4[4]; float aoT, time, suiT; readonly Func<string, Shader> sh; Vector3 mae;
        static int I(string n) { return Shader.PropertyToID(n); }
        static readonly int SUNC = I("_SunC"), SUND = I("_SunD"), SU = I("_SoraU"), SD = I("_SoraD"), KA = I("_Kasumi"), KS = I("_KasumiS"), HORA = I("_Hora"), TO = I("_Tomo"), TC = I("_TomoC"), YA = I("_Yabu"), YA2 = I("_Yabu2"), HO = I("_Ho"), TS = I("_Tsuki"), CH = I("_Chikyu"), SK = I("_SoraK"), TM = I("_TsukiM"), CM = I("_ChikyuM"), HEAT = I("_Hi");

        public static Texture2D Pic(string name, bool linear, TextureWrapMode wr = TextureWrapMode.Repeat, int aniso = 4) { var t = new Texture2D(2, 2, TextureFormat.RGB24, true, linear) { wrapMode = wr, filterMode = FilterMode.Trilinear, anisoLevel = aniso, hideFlags = HideFlags.HideAndDontSave, name = name }; var q = Host.Pack(name + ".jpg"); if (q == null) { Debug.LogError("絵がありません " + name); return t; } t.LoadImage(q, true); return t; }
        public Butai(Camera cam, Light hi, Transform oya, Func<string, Shader> sh)
        {
            this.cam = cam; this.hi = hi; this.sh = sh; Shader.SetGlobalTexture("_Iwa", Pic("rock", true)); Shader.SetGlobalTexture("_Noi", Pic("noise", true)); Kata.Load("base.pack"); Kata.Load("valley.pack"); Kata.Load("fleet.pack"); Kata.Load("props.pack");
            lit = Mat("Kaeri/Lit"); hull = Mat("Kaeri/Fune"); hull.SetTexture("_Base", Pic("ship_base", false)); hull.SetTexture("_Mra", Pic("ship_mra", true)); hull.SetTexture("_Nrm", Pic("ship_nrm", true)); hull.SetTexture("_Emi", Pic("ship_emi", false)); nuno = new Material(hull) { hideFlags = HideFlags.HideAndDontSave }; nuno.SetFloat("_Nuno", 1); nuno.SetFloat("_Cull", 0);
            sora = Mat("Kaeri/Sora"); sora.SetTexture("_Neb", Pic("neb", false)); sora.SetTexture("_MoC", Pic("moon_col", false)); sora.SetTexture("_MoN", Pic("moon_nrm", true)); sora.SetTexture("_EaC", Pic("earth_col", false)); sora.SetTexture("_EaA", Pic("earth_aux", true)); RenderSettings.skybox = sora; RenderSettings.ambientMode = AmbientMode.Flat; RenderSettings.ambientLight = Color.black;
            fxm = Mat("Kaeri/Fx"); fxm.SetTexture("_Boom", Pic("boom", true, TextureWrapMode.Clamp)); fxm.SetTexture("_BoomA", Pic("boom_a", true, TextureWrapMode.Clamp)); fxm.SetTexture("_Kemu", Pic("smoke", true, TextureWrapMode.Clamp)); fxm.SetTexture("_KemuA", Pic("smoke_a", true, TextureWrapMode.Clamp)); Bamen.umi = Mat("Kaeri/Umi");
            fx = new Fx(fxm, oya); w = new Sekai(oya, lit, fx); var g = new GameObject("hoshizuna") { hideFlags = HideFlags.DontSave }; fune = g.transform; fune.SetParent(oya, false); g.AddComponent<MeshFilter>().sharedMesh = Kata.Fune(); g.AddComponent<MeshRenderer>().sharedMaterials = new[] { hull, nuno }; fune.gameObject.SetActive(false);
        }
        Material Mat(string n) { return new Material(sh(n)) { hideFlags = HideFlags.HideAndDontSave }; }

        public void Tick(ref Te t, float dt) { time += dt; w.Tick(ref t, dt); kame.Tick(w, dt); fx.Tick(dt); Ato(dt); }
        public void Hajime(int no, float at, bool cut) { w.Hajime(no, at, cut); kame.Modoru(); foreach (var a in ao) a.Clear(); }
        public void Modoru(float at) { w.Modoru(at); kame.Modoru(); fx.Kesu(); foreach (var a in ao) a.Clear(); }
        static readonly Vector3[] AT = { new Vector3(-7.6f, 0.3f, -3.4f), new Vector3(7.6f, 0.3f, -3.4f), new Vector3(0, 0.3f, -5.6f) };
        void Ato(float dt)
        {
            if (w.b == null) return; aoT -= dt; if (aoT > 0) return; aoT = 0.022f; for (int i = 0; i < 3; i++) { ao[i].Insert(0, w.pos + w.rot * AT[i]); if (ao[i].Count > 30) ao[i].RemoveAt(30); }
        }

        // ---------- 1 コマの絵 ----------
        public void Miru()
        {
            var b = w.b; if (b == null) return; cam.transform.SetPositionAndRotation(kame.pos, kame.rot); cam.fieldOfView = kame.fov; cam.nearClipPlane = b.no == 5 ? 4 : 0.6f; cam.farClipPlane = b.no == 5 ? 36000 : b.no == 2 ? 9000 : 4200; var ld = b.hi.normalized; float hk = 1; if (b.no == 0) hk = w.deta ? 0 : Mathf.Lerp(0.16f, 2.2f, 1 - w.heda / w.hedaMax) * (0.85f + 0.15f * Mathf.Sin(time * 17) * Mathf.Sin(time * 11));
            hi.transform.rotation = Quaternion.LookRotation(-ld); hi.color = Color.white; hi.intensity = 1; hi.shadows = b.no == 0 || b.no == 5 ? LightShadows.None : LightShadows.Soft; hi.shadowStrength = 1; var sc = b.hiC * hk; if (b.no == 0 && w.deta && w.s > 8130) { sc = new Color(1, 0.8f, 0.66f) * 3; ld = new Vector3(-0.5f, 0.6f, -0.35f).normalized; } Shader.SetGlobalVector(SUNC, sc); Shader.SetGlobalVector(SUND, ld); float h1 = Mathf.Clamp01((w.s - 2200) / 500), h2 = Mathf.Clamp01((w.s - 5000) / 600); Shader.SetGlobalVector("_HoraC", Color.Lerp(Color.Lerp(new Color(0.75f, 1.15f, 1.75f), new Color(1.0f, 0.56f, 0.24f), h1), new Color(1.0f, 0.34f, 0.12f), h2)); Shader.SetGlobalVector(SU, b.soraU); Shader.SetGlobalVector(SD, b.soraD); var k = b.kasumi; if (b.netsu) { float u = Mathf.Clamp01(w.s / 4000) * Mathf.Clamp01((b.owari + 1500 - w.s) / 2500); k.w *= u; } Shader.SetGlobalVector(KA, k); Shader.SetGlobalVector(KS, new Vector4(b.kasumi0, b.kasumiY, b.kasumiK, time % 3600));
            float pu = Mathf.Pow(0.5f + 0.5f * Mathf.Sin(time * 4.2f), 2); Shader.SetGlobalVector(HORA, new Vector4(0.55f, b.no == 0 ? Mathf.Lerp(0.30f, 0.10f, Mathf.Clamp01(w.s / 6000)) : 0, pu, b.no == 0 ? Mathf.Clamp01((w.s - 5000) / 900) * 0.38f + 0.06f : 0)); var tk = b.tsuki; var ck = b.chikyu; var sk = b.sora; float p = Mathf.Clamp01(w.s / Mathf.Max(1, b.owari));
            if (b.no == 2) { tk = Kyu(tk, Mathf.Lerp(1.10f, 2.1f, p)); ck = Kyu(ck, Mathf.Lerp(9.5f, 7f, p)); } if (b.no == 3) { float a = Mathf.Lerp(-15, 11, Mathf.SmoothStep(0, 1, p * 1.05f)); var v = Quaternion.Euler(-a, 3, 0) * Vector3.forward * Mathf.Lerp(5.4f, 4.3f, p); ck = new Vector4(v.x, v.y, v.z, 1.3f); } if (b.no == 4) { ck = Kyu(ck, Mathf.Lerp(1.060f, 1.010f, Mathf.Sqrt(p))); sk.x *= 1 - p; sk.y *= 1 - p; }
            sora.SetVector(TS, tk); sora.SetVector(CH, ck); sora.SetVector(SK, sk); sora.SetVector("_Yami", b.no == 0 && !w.deta ? new Vector4(0.050f, 0.012f, 0.010f, 1 - Mathf.SmoothStep(0, 1, (w.s - 6500) / 900)) : Vector4.zero); sora.SetMatrix(TM, Matrix4x4.Rotate(Quaternion.Euler(b.tsukiMawari))); sora.SetMatrix(CM, Matrix4x4.Rotate(Quaternion.Euler(b.chikyuMawari + new Vector3(0, time * 0.05f, 0)))); var q = w.rot; fune.gameObject.SetActive(w.j != Sekai.J.Ochita || w.ochiT < 1.0f); fune.SetPositionAndRotation(w.pos, q);
            float ne = b.netsu ? Mathf.Clamp01((w.s - 300) / 2200) * Mathf.Clamp01((b.owari + 400 - w.s) / 1800) : 0, ho = (w.kasoku ? 2.0f : 1) * w.Suishin * (b.no == 5 ? 0.45f : 1); Shader.SetGlobalVector(YA, new Vector4(w.yabu[0], w.yabu[1], w.yabu[2], w.yabu[3])); Shader.SetGlobalVector(YA2, new Vector4(w.yabu[4], 1 + w.hibiT * 2 + (w.kasoku ? 0.8f : 0), time % 600, 0)); float mk = w.Maku ? 1 : 0; Shader.SetGlobalVector(HO, new Vector4(ho, ne * (0.55f + w.netsuA), mk, w.mutekiT > 0 && !w.Cut && w.mutekiT % 0.34f > 0.22f && w.j == Sekai.J.Asobu ? 0.22f : 0)); lit.SetVector(HEAT, Vector4.zero);
            // 近くの光: 推進器・膜・うしろの炎・合図の光
            var fw = q * Vector3.forward; tomo[0] = V(w.pos - fw * 8, 46); tomoC[0] = new Color(1.0f, 0.46f, 0.30f) * (3.2f * ho); tomo[1] = V(w.pos, 40); tomoC[1] = new Color(0.3f, 0.8f, 1.5f) * (3 * mk); tomo[2] = V(w.pos - fw * Mathf.Max(20, w.heda * 0.6f), 190); tomoC[2] = b.honoo && !w.deta ? new Color(1.0f, 0.36f, 0.10f) * (7 * (1.25f - w.heda / w.hedaMax)) : Color.black; Vector4 hp = Vector4.zero; Color hc = Color.black; foreach (var t in fx.ts) if (t.kind == Fx.BAKUHA && t.t > 0 && t.r1 > 10) { float z = (1 - t.t / t.life) * t.r1; if (z > hc.a) { hp = V(t.p, t.r1 * 9); hc = new Color(1.0f, 0.5f, 0.2f) * Mathf.Min(9, z * 0.4f); hc.a = z; } } tomo[3] = hp; tomoC[3] = hc; Shader.SetGlobalVectorArray(TO, tomo); Shader.SetGlobalVectorArray(TC, tomoC);
            // 仕上げ
            float vv = Mathf.Clamp01((w.v - 190) / 190); Look.hayasa = w.Cut || b.shizuka ? 0 : 0.05f * vv + (w.kasoku ? 0.045f : 0) + 0.05f * w.dekaiT; Look.zure = 0.0007f + 0.005f * Mathf.Clamp01(w.flashT * 6) + (w.kasoku ? 0.0006f : 0); Look.glow = b.no == 5 ? 0.62f : 0.50f; Look.threshold = 1.05f; Look.exposure = b.no == 0 ? 1.25f : 1; Look.vignette = w.Cut ? 0.34f : 0.26f; Look.saturation = b.no == 3 ? 0.96f : 1.06f; var mp = cam.WorldToViewportPoint(w.pos + fw * 400); if (mp.z > 0) Look.mannaka = Vector2.Lerp(Look.mannaka, new Vector2(mp.x, mp.y), 0.3f);
            fx.Hajime(cam); E(ho, ne, mk); fx.Owari();
        }
        static Vector4 V(Vector3 p, float r) { return new Vector4(p.x, p.y, p.z, r); }
        static Vector4 Kyu(Vector4 a, float d) { var v = new Vector3(a.x, a.y, a.z).normalized * d; return new Vector4(v.x, v.y, v.z, a.w); }

        // ---------- 炎と光の線 ----------
        static readonly Vector3[] SUI = { new Vector3(-2.15f, 0.15f, -5.2f), new Vector3(2.15f, 0.15f, -5.2f) };
        void E(float ho, float ne, float mk)
        {
            var b = w.b; var q = w.rot; var fw = q * Vector3.forward; bool iru = w.j != Sekai.J.Ochita; float fl = 0.9f + 0.1f * Mathf.Sin(time * 61) * Mathf.Sin(time * 47); if (iru)
            {
                for (int i = 0; i < 2; i++) { var p = w.pos + q * SUI[i]; var c = i == 0 ? new Color(3.2f, 0.55f, 0.50f, 0) : new Color(0.55f, 1.35f, 3.6f, 0); if (w.kasoku) c = Color.Lerp(c, new Color(4.2f, 0.9f, 0.45f, 0), 0.65f); float l = (w.kasoku ? 17 : 7.5f) * fl * Mathf.Min(1, ho + 0.05f); fx.Sen(Fx.HONOO, p, p - fw * l, 1.15f, c * Mathf.Min(1.6f, ho), i * 3.1f); fx.Hi(Fx.HIKARI, p - fw * 0.5f, (w.kasoku ? 4.6f : 2.6f) * fl, c * 0.55f * Mathf.Min(1.5f, ho)); }
                if (w.dekaiT > 0) { float u = 1 - w.dekaiT; for (int i = 0; i < 3; i++) { float z = -8 - i * 9 - u * 10, r = (2 + u * 9) * (1 + i * 0.35f); fx.Ita4(Fx.WA, w.pos + fw * z, q * Vector3.right * r, q * Vector3.up * r, new Color(3.4f, 1.3f, 0.7f, 0) * (w.dekaiT * w.dekaiT)); } }
                if (w.makuT >= 0) { float u = w.makuT / 0.9f, r = Mathf.Lerp(7, 10.5f, Mathf.Min(1, w.makuT * 9)); fx.Hi(Fx.MAKU, w.pos, r, new Color(0.35f, 1.1f, 2.4f, 0) * (w.Maku ? 0.55f : 0.2f * (1 - u)), 1, time * 0.5f); }
                if (w.Mawari) { var c = new Color(0.8f, 1.4f, 2.4f, 0) * (1 - w.yokoT / Sekai.YOKO); for (int i = 0; i < 2; i++) { Vector3 o = Vector3.zero; for (int k = 0; k < 9; k++) { float a = -w.yokoMuki * k * 13; var p = w.pos + q * Quaternion.Euler(0, 0, -a) * AT[i] - fw * k * 1.7f; if (k > 0) fx.Sen(Fx.SEN, o, p, 0.45f, c * (1 - k / 9f), 1); o = p; } } }
                if (ne > 0.01f) { for (int i = 0; i < 7; i++) { float a = i * 0.9f + time * 0.7f; var d = q * new Vector3(Mathf.Cos(a) * 4.5f, Mathf.Sin(a) * 1.6f - 0.6f, 5.5f - Mathf.Abs(Mathf.Cos(a)) * 5); fx.Sen(Fx.HONOO, w.pos + d, w.pos + d * 1.6f - fw * (26 + 12 * Ran.N(time * 7, i)), 2.6f, new Color(1.55f, 0.42f, 0.12f, 0) * ne * (0.5f + 0.9f * w.netsuA), i * 1.7f); } fx.Hi(Fx.HIKARI, w.pos + fw * 5 - Vector3.up, 13, new Color(0.9f, 0.28f, 0.10f, 0) * ne * (0.5f + w.netsuA)); }
            }
            // 翼の先の、光の尾
            for (int i = 0; i < 2; i++) { var L = ao[i]; var c = i == 0 ? new Color(1.5f, 0.20f, 0.26f, 0) : new Color(0.2f, 0.55f, 1.7f, 0); float g = (0.25f + 0.75f * w.flow) * (b.shizuka && b.no == 3 ? 0.3f : 1); for (int k = 1; k < L.Count; k++) fx.Sen(Fx.SEN, L[k - 1], L[k], 0.16f + 0.1f * w.flow, c * g * (1 - k / (float)L.Count), 1); }
            // 速さの粒
            if (!b.shizuka || b.no == 3) { int n = b.no == 3 ? 40 : 54; float len = Mathf.Max(1.2f, w.v * 0.052f), A = b.no == 3 ? 0.35f : 0.30f + 0.9f * Mathf.Clamp01((w.v - 150) / 180); for (int i = 0; i < n; i++) { float per = 420, z = Mathf.Repeat(i * 137.31f - w.s, per) - 30, rr = 10 + 46 * Ran.H(i, 5), a = Ran.H(i, 9) * 6.283f; if (b.no == 0) rr = Mathf.Min(rr, 24); float px = Mathf.Cos(a) * rr + w.x * 0.9f, py = Mathf.Sin(a) * rr + w.y * 0.9f; if (b.no == 0) { float m = new Vector2(px, py).magnitude; if (m > 26) { px *= 26 / m; py *= 26 / m; } } if (w.s + z < 2) continue; float f = Mathf.Clamp01((per - 40 - z) / 120) * Mathf.Clamp01((z + 24) / 20); fx.Sen(Fx.SEN, b.m.W(w.s + z, px, py), b.m.W(w.s + z + len, px, py), 0.05f + 0.03f * A, (b.no == 0 || b.netsu ? new Color(1.6f, 0.75f, 0.35f, 0) : new Color(0.8f, 0.9f, 1.3f, 0)) * (A * f), 0.5f); } }
            // 蒼の道しるべ
            if (!b.shizuka && w.j == Sekai.J.Asobu) { float gk = w.nanido == 0 ? 1.0f : w.nanido == 1 ? 0.60f : 0.22f; if (b.netsu) gk = 1.3f; for (int i = 0; i < 22; i++) { float z0 = Mathf.Ceil(w.s / 22) * 22 + i * 22, d = z0 - w.s; if (d < 24) continue; var g0 = b.g.At(z0); var g1 = b.g.At(z0 + 11); float f = Mathf.Clamp01((d - 24) / 40) * (1 - i / 22f) * (0.65f + 0.35f * Mathf.Sin(z0 * 0.05f - time * 9)); fx.Sen(Fx.SEN, b.m.W(z0, g0), b.m.W(z0 + 11, g1), 0.34f, new Color(0.18f, 0.75f, 2.1f, 0) * (gk * f), 0.5f); if (b.netsu && i % 4 == 0) { b.m.At(z0, out var o, out var r); float R = (w.nanido == 0 ? 21 : w.nanido == 1 ? 16.5f : 13) * 1.12f; fx.Ita4(Fx.WA, o + r * (Vector3)g0, r * Vector3.right * R, r * Vector3.up * R, new Color(0.15f, 0.6f, 1.6f, 0) * f); } } }
            // 灯
            foreach (var t in b.tomo) { float d = t.s - w.s; if (t.totta || d < -20 || d > 1100) continue; float pu = 0.85f + 0.15f * Mathf.Sin(time * 5 + t.s); fx.Hi(Fx.HIKARI, t.w, 5.5f * pu, new Color(0.75f, 1.7f, 2.9f, 0)); fx.Hi(Fx.HIKARI, t.w, 1.5f, new Color(4, 5, 6, 0)); fx.Hi(Fx.WA, t.w, 4 + 1.5f * Mathf.Repeat(time, 1), new Color(0.4f, 1.1f, 2.2f, 0) * (1 - Mathf.Repeat(time, 1))); }
            // 太い光
            foreach (var m in b.mono)
            {
                if (m.u != Mono.U.Kousen || !m.on) continue; float ta = (m.s - w.s) / Mathf.Max(60, w.v); if (ta < -0.3f || ta > 3.4f) continue; var d = m.rot * Vector3.right; float L = b.no == 0 ? 34 : 700; bool hono = b.no == 0; float on = Mathf.Clamp01((1.9f - ta) / 0.10f); if (on <= 0) { float u = (3.4f - ta) / 1.5f; fx.Sen(Fx.SEN, m.pos - d * L, m.pos + d * L, 0.35f, m.iro * (0.25f + 0.5f * u) * (0.6f + 0.4f * Mathf.Sin(time * 40)), 0.02f); }
                else if (hono) { for (int k = 0; k < 3; k++) fx.Sen(Fx.HONOO, m.pos - d * L, m.pos + d * L * 1.2f, m.futo * (1.5f + 0.2f * k), m.iro * 0.55f, k * 2.3f + time); fx.Sen(Fx.BEAM, m.pos - d * L, m.pos + d * L, m.futo * 0.8f, m.iro * 0.16f, 3); }
                else { fx.Sen(Fx.BEAM, m.pos - d * L, m.pos + d * L, m.futo * 1.15f * (0.94f + 0.06f * Mathf.Sin(time * 50)), m.iro * (0.50f * on), 9); fx.Sen(Fx.SEN, m.pos - d * L, m.pos + d * L, m.futo * 4, m.iro * 0.10f, 0.02f); }
            }
            foreach (var n in w.nagare) { if (n.t < 0) continue; Vector3 a = b.m.W(Mathf.Max(0, w.s - 60), n.p), c = b.m.W(w.s + 1500, n.p); if (n.t < n.mae) { float u = n.t / n.mae; fx.Sen(Fx.SEN, a, c, 0.25f + 0.25f * u, n.c * (0.3f + 0.7f * u), 0.02f); b.m.At(w.s + 90, out _, out var r); float R = Mathf.Lerp(26, n.r, u); fx.Ita4(Fx.WA, b.m.W(w.s + 90, n.p), r * Vector3.right * R, r * Vector3.up * R, n.c * (0.25f + 0.5f * u)); } else { float u = Mathf.Clamp01((n.t - n.mae) / n.hi); float e = Mathf.Min(1, (n.t - n.mae) * 14) * (u < 1 ? 1 : Mathf.Max(0, 1 - (n.t - n.mae - n.hi) * 5)); fx.Sen(Fx.BEAM, a, c, n.r * 1.2f * e + 0.01f, n.c * 0.45f, 12); fx.Sen(Fx.SEN, a, c, n.r * 3.2f * e + 0.01f, n.c * 0.08f, 0.02f); } }
            // 追っ手
            foreach (var t in w.teki) { b.m.At(w.s + Mathf.Max(0, t.d), out _, out var r); var f = r * Vector3.forward; if (t.shinu < 0) for (int i = -1; i <= 1; i += 2) { var p = t.pos + r * new Vector3(i * 1.9f, 0, -6.5f); fx.Sen(Fx.HONOO, p, p - f * 11, 1.0f, new Color(3.2f, 0.7f, 0.9f, 0), t.n + i); fx.Hi(Fx.HIKARI, p, 3.2f, new Color(2.2f, 0.4f, 0.6f, 0)); } if (t.tama > 0 && t.utsuT > 0) { float mae2 = w.nanido == 0 ? 1.15f : w.nanido == 1 ? 0.85f : 0.68f; if (t.utsuT < mae2) { float u = t.utsuT / mae2; var e = b.m.W(w.s, t.nerai); var g = t.pos + (e - t.pos) * 1.3f; fx.Sen(Fx.SEN, t.pos, g, 0.14f + 0.16f * u, new Color(4, 0.35f, 0.25f, 0) * (0.25f + 0.75f * u * u), 0.02f); fx.Hi(Fx.HIKARI, t.pos - f * 4, 2 + 5 * u, new Color(4, 0.8f, 0.5f, 0) * u); } } }
            foreach (var d in w.dan)
            {
                if (d.t < 0) continue; if (d.an < 0) { if (d.shinda) continue; var a = d.pos; b.m.At(w.s + d.d, out _, out var r); var v = r * new Vector3(d.vx, d.vy, d.vd).normalized; fx.Sen(Fx.SEN, a - v * 9, a + v * 9, 0.75f, d.kaesu ? new Color(1, 3.5f, 6, 0) : new Color(7, 1.8f, 0.7f, 0), 0.4f); continue; }
                Vector3 o = d.shinda ? d.ato[0] : d.pos; int n = Mathf.Min(d.an, d.ato.Length); float al = d.shinda ? Mathf.Clamp01(d.life / 0.8f) : 1; for (int k = 0; k < n; k++) { float u = k / (float)n; var c = Color.Lerp(d.kaesu ? new Color(0.5f, 1.6f, 3, 0) : new Color(2.6f, 1.1f, 0.5f, 0), new Color(0.24f, 0.24f, 0.30f, 0), Mathf.Min(1, u * 5)); fx.Sen(Fx.SEN, o, d.ato[k], Mathf.Lerp(0.5f, 1.7f, u), c * ((1 - u) * 0.8f * al), 1, Mathf.Lerp(0.5f, 1.7f, u + 0.04f)); o = d.ato[k]; } if (!d.shinda) { fx.Hi(Fx.HIKARI, d.pos, 3.4f, d.kaesu ? new Color(1, 3, 6, 0) : new Color(5, 1.8f, 0.8f, 0)); fx.Hi(Fx.HIKARI, d.pos, 1.0f, new Color(7, 6, 5, 0)); }
            }
            if (b.no == 5) Kumo(); if (b.netsu) foreach (var m in b.mono) { if (!m.on || m.s < w.s - 20 || m.s > w.s + 1300 || m.m == null) continue; fx.Sen(Fx.HONOO, m.pos + Vector3.forward * -m.k, m.pos + new Vector3(0, 3, 26 + m.k * 9), m.k * 1.3f + 1, new Color(2.2f, 0.6f, 0.2f, 0) * ne, m.s); }
        }
        /// <summary>朝の雲。道のりで、いつも同じ所にある</summary>
        void Kumo()
        {
            var b = w.b; int i0 = Mathf.FloorToInt((w.s - 200) / 70); for (int i = i0; i < i0 + 95; i++) { if (i < 0) continue; float s = i * 70; b.m.At(s, out var o, out _); for (int j = 0; j < 2; j++) { float h = Ran.H(i, j + 20), sd = Ran.H(i, j + 40), y = o.y - 110 - 250 * Ran.H(i, j + 60); if (s > 8600 || h > 0.8f) continue; float X = (sd - 0.5f) * (s < 1500 ? 900 : 3600); var p = new Vector3(o.x, y, o.z) + Quaternion.LookRotation(new Vector3(13670, 0, -4970)) * Vector3.right * X; float r = 90 + 150 * Ran.H(i, j + 80); fx.Hi(Fx.KEMURI, p, r, new Color(0.95f, 0.92f, 0.95f, 0.85f), (int)(h * 18) % 16, sd * 6); } }
            foreach (var t in b.machi) { float d = (t - cam.transform.position).sqrMagnitude; if (d > 64e6f) continue; fx.Hi(Fx.HIKARI, t, Mathf.Clamp(Mathf.Sqrt(d) * 0.0030f, 1.5f, 14), new Color(2.4f, 1.5f, 0.7f, 0)); }
        }
    }
}
