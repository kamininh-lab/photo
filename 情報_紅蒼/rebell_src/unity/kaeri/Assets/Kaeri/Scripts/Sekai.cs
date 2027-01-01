using System.Collections.Generic;
using UnityEngine;

namespace Kaeri
{
    public struct Te { public float x, y; public bool kasoku, yoko, maku, kasokuJ; }
    public struct Oto { public string k; public Vector3 p; public float v; }

    /// <summary>遊びの決まり。船・追っ手・弾・すれすれ・布</summary>
    public sealed partial class Sekai
    {
        public enum J { Dai, Asobu, Ochita, Owari }
        public J j = J.Dai; public Bamen b; public int nanido = 1; public Transform oya; public readonly Material lit; public Fx fx; public readonly List<Oto> oto = new List<Oto>(); public readonly List<string> tayori = new List<string>();
        // 船
        public float s, x, y, vx, vy, v = 160, flow, nenryo = 1, yokoT = -1, yokoMuki = 1, yokoCd, makuT = -1, makuCd, mutekiT, ochiT, netsuA, katamuki, kata2, jikan, bJikan, hibiT, dekaiT, flashT; public int nuno = 5, nunoMax = 5, ochita, bOchita; public bool kasoku; public Vector3 pos; public Quaternion rot = Quaternion.identity; public readonly float[] yabu = new float[5];
        // 成績
        public int surete, kaeshi, yokete, renzoku, renMax, tomoN; public float renT, yabureta; public int tomoBit;
        public float heda = 200, hedaMax = 230; public float time; int kotoI; public bool jidou; public float cutT = -1, cutL; public bool deta, shizukaOn; float tomoru = 1; public float Suishin { get { return tomoru; } }
        public readonly List<Teki> teki = new List<Teki>(); public readonly List<Dan> dan = new List<Dan>(); public readonly List<Nagare> nagare = new List<Nagare>(); readonly System.Random rn = new System.Random(3);
        public float R(float a, float c) { return a + (float)rn.NextDouble() * (c - a); }
        public const float YOKO = 0.50f; public float MakuMado { get { return nanido == 0 ? 0.62f : nanido == 1 ? 0.44f : 0.34f; } }
        public bool Mawari { get { return yokoT >= 0 && yokoT < YOKO; } }
        public bool Maku { get { return makuT >= 0 && makuT < MakuMado; } }
        public bool Cut { get { return cutT >= 0; } }

        public Sekai(Transform oya, Material lit, Fx fx) { this.oya = oya; this.lit = lit; this.fx = fx; }
        public void Hajime(int no, float at, bool cut)
        {
            if (b != null) b.Suteru(); b = new Bamen(no, oya, lit); Modoru(at); bJikan = 0; if (at <= 0) { bOchita = 0; if (cut) { cutT = 0; cutL = Kame.Nagasa(no); } } j = J.Asobu; fx.Kesu(); tayori.Add("{\"k\":\"bamen\",\"n\":" + no + "}");
        }
        /// <summary>場面の途中から、やり直す</summary>
        public void Modoru(float at)
        {
            foreach (var t in teki) Keshi(t.tf); foreach (var d in dan) Keshi(d.tf); teki.Clear(); dan.Clear(); nagare.Clear(); s = at; var g = b.g.At(s); x = g.x; y = g.y; vx = vy = 0; v = b.haya * Hayasa; flow = 0; nenryo = 1; yokoT = makuT = -1; yokoCd = makuCd = 0; mutekiT = at > 0 ? 2.2f : 0; nunoMax = nanido == 0 ? 7 : nanido == 1 ? 5 : 3; nuno = nunoMax; for (int i = 0; i < 5; i++) yabu[i] = 0; heda = hedaMax; ochiT = 0; netsuA = 0; cutT = -1; renzoku = 0; renT = 0; deta = b.no > 0; tomoru = 1; kotoI = 0; while (kotoI < b.koto.Count && b.koto[kotoI].s < s - 1) kotoI++; foreach (var q in b.mono) { q.sumi = false; q.min = q.mae = 99; q.haveT = 0; } b.Dasu(s, time, v); b.m.At(s, out _, out rot); pos = b.m.W(s, x, y); j = J.Asobu;
        }
        static void Keshi(Transform t) { if (t != null) Object.DestroyImmediate(t.gameObject); }
        float Hayasa { get { return nanido == 0 ? 0.86f : nanido == 1 ? 1 : 1.12f; } }
        public void Naru(string k, Vector3 p, float q = 1) { oto.Add(new Oto { k = k, p = p, v = q }); }
        Vector3 Mae { get { b.m.At(s, out _, out var r); return r * Vector3.forward * v; } } void Naru(string k, float q = 1) { Naru(k, pos, q); }

        public void Tick(ref Te t, float dt)
        {
            time += dt; if (b == null) return; if (j == J.Dai) { if (s > 4300) { Modoru(60); j = J.Dai; } var q = Bot(); q.kasoku = false; Ugoku(ref q, dt); b.Dasu(s, time, v); return; } if (j == J.Owari) { s += v * dt; Ugoku(ref t, dt); return; }
            if (j == J.Ochita) { ochiT += dt; v *= Mathf.Exp(-dt * 0.9f); s += v * dt; y -= 14 * dt * ochiT; b.Dasu(s, time, v); if (ochiT < 1.1f && rn.NextDouble() < dt * 14) fx.Bakuha(pos + fx.RS * 3, R(4, 8), rot * Vector3.forward * v * 0.8f, 0.9f, 1); return; }
            jikan += dt; bJikan += dt; if (Cut) { cutT += dt; if (cutT >= cutL) { cutT = -1; tayori.Add("{\"k\":\"cutend\"}"); } t = Bot(); t.kasoku = false; }
            float s0 = s; Ugoku(ref t, dt); Aizu(); if (j == J.Asobu) foreach (var z in b.tsugi) if (z > 0 && s0 < z && s >= z) Tsukurou(); b.Dasu(s, time, v); Ataru(dt); TekiTick(dt); DanTick(dt); NagareTick(dt); Tomo(); if (b.honoo) Honoo(dt); if (b.netsu) Netsu(dt); if (renT > 0) { renT -= dt; if (renT <= 0) renzoku = 0; }
            if (s > b.owari && j == J.Asobu) { j = J.Owari; tayori.Add("{\"k\":\"koeta\",\"n\":" + b.no + ",\"t\":" + Boot.N(bJikan) + ",\"o\":" + bOchita + "}"); }
        }

        void Ugoku(ref Te t, float dt)
        {
            float yoko = b.shizuka ? (b.no == 5 ? 46 : 26) : 66, tate = b.shizuka ? (b.no == 5 ? 30 : 20) : 54; var inp = Vector2.ClampMagnitude(new Vector2(t.x, t.y), 1); if (b.netsu) { inp.x += 0.30f * Ran.N(time * 1.3f, 1) * (1 + 0.5f * (5 - Mathf.Min(5, nuno)) * 0.3f); inp.y += 0.26f * Ran.N(time * 1.5f, 7); }
            if (t.yoko && yokoCd <= 0 && !b.shizuka) { yokoT = 0; yokoCd = 0.95f; yokoMuki = inp.x < -0.15f ? -1 : inp.x > 0.15f ? 1 : vx < 0 ? -1 : 1; vx += yokoMuki * 60; Naru("roll"); } if (yokoT >= 0) { yokoT += dt; if (yokoT > YOKO + 0.1f) yokoT = -1; } yokoCd -= dt;
            if (t.maku && makuCd <= 0 && !b.shizuka) { makuT = 0; makuCd = 1.15f; Naru("maku"); } if (makuT >= 0) { makuT += dt; if (makuT > 0.9f) makuT = -1; } makuCd -= dt; mutekiT -= dt; hibiT = Mathf.Max(0, hibiT - dt * 2.2f);
            float e = 1 - Mathf.Exp(-dt * (b.shizuka ? 2.2f : 8.5f)); vx += (inp.x * yoko - vx) * e; vy += (inp.y * tate - vy) * e; x += vx * dt; y += vy * dt;
            // 速さ: すれすれの勢いで、上限が上がる
            bool was = kasoku; kasoku = t.kasoku && nenryo > 0.02f && !b.shizuka && j == J.Asobu || b.no == 3 && !shizukaOn && s > 2400 && t.kasoku; if (kasoku && !was) { Naru("boost"); dekaiT = 1; } dekaiT = Mathf.Max(0, dekaiT - dt * 2); nenryo = Mathf.Clamp01(nenryo + (kasoku ? -dt / 3.2f : dt / 7.5f)); flow = Mathf.Clamp01(flow - dt * (kasoku ? 0.026f : 0.046f));
            float want = b.haya * Hayasa * (b.shizuka ? 1 : 1 + 0.40f * flow) + (kasoku ? 92 : 0); if (b.no == 3) { tomoru = Mathf.MoveTowards(tomoru, s < 2350 || j == J.Dai ? 0 : 1, dt * 0.7f); if (kasoku) want = 330; } if (j == J.Owari && b.no < 5) want = b.haya * 1.5f; v += (want - v) * (1 - Mathf.Exp(-dt * (kasoku ? 3.2f : 1.3f))); s += v * dt; Kabe();
            float ba = Mathf.Clamp(-vx / 66f, -1.3f, 1.3f) * 62; katamuki += (ba - katamuki) * (1 - Mathf.Exp(-dt * 9)); kata2 += (Mathf.Clamp(-vy / 54f, -1.2f, 1.2f) * 17 - kata2) * (1 - Mathf.Exp(-dt * 8)); float mawa = 0; if (Mawari) { float u = yokoT / YOKO; mawa = -yokoMuki * 360 * (1 - Mathf.Pow(1 - u, 2.2f)); } b.m.At(s, out var o, out var r); pos = o + r * new Vector3(x, y, 0); rot = r * Quaternion.Euler(kata2, vx * 0.16f, katamuki + mawa);
        }

        // ---------- かべ ----------
        float kosuT;
        void Kabe()
        {
            kosuT -= Time_; switch (b.kabe)
            {
                case Bamen.Kabe.Tsuro: { if (s > 8160) break; for (int i = 0; i < 8; i++) { float a = i * 45 * Mathf.Deg2Rad; var n = new Vector2(Mathf.Cos(a), Mathf.Sin(a)); float d = x * n.x + y * n.y - 21.5f; if (d > 0) { x -= n.x * d; y -= n.y * d; float vn = vx * n.x + vy * n.y; if (vn > 0) { vx -= n.x * vn * 1.35f; vy -= n.y * vn * 1.35f; } Kosuru(new Vector3(n.x, n.y) * 4); } } break; }
                case Bamen.Kabe.Tani:
                {
                    if (y > b.ry) { y = b.ry; vy = Mathf.Min(vy, 0); } for (int k = 0; k < 3; k++) { float h = b.Takasa(s, x) + 5.5f - y; if (h <= 0) break; float gx = (b.Takasa(s, x + 2) - b.Takasa(s, x - 2)) / 4; var n = new Vector2(-gx, 1).normalized; float d = Mathf.Min(h * n.y, 9); x += n.x * d; y += n.y * d; float vn = vx * n.x + vy * n.y; if (vn < 0) { vx -= n.x * vn * 1.4f; vy -= n.y * vn * 1.4f; } Kosuru(new Vector3(-n.x, -n.y) * 4); } break;
                }
                default: { var q = new Vector2(x / b.rx, y / b.ry); float l = q.magnitude; if (l > 1) { q /= l; x = q.x * b.rx; y = q.y * b.ry; } break; }
            }
        }
        float Time_ { get { return 1 / 60f; } }
        void Kosuru(Vector3 at) { if (kosuT <= 0) { Naru("kosuru"); kosuT = 0.16f; flow *= 0.90f; v *= 0.975f; hibiT = Mathf.Max(hibiT, 0.25f); } b.m.At(s, out _, out var r); fx.Hibana(pos + r * at, r * Vector3.forward * v * 0.72f, 3, 26, 0.5f); }

        // ---------- 物に当たる・すれすれ ----------
        static readonly Vector3[] TEN = { new Vector3(0, 0.6f, 0), new Vector3(0, 0, 5.2f), new Vector3(-6.6f, -0.2f, -1), new Vector3(6.6f, -0.2f, -1), new Vector3(0, 0.4f, -4.6f) }; static readonly float[] HUTO = { 2.1f, 1.0f, 0.5f, 0.5f, 1.2f };
        public float Ma(Mono q, Vector3 p, Quaternion r) { float m = 99; for (int i = 0; i < 5; i++) m = Mathf.Min(m, q.Kyori(p + r * TEN[i]) - HUTO[i]); return m; }
        void Ataru(float dt)
        {
            foreach (var q in b.mono)
            {
                if (!q.atari || !q.on || q.sumi) continue; float d = q.s - s; if (d > q.han + 8) continue; if (d < -q.han - 8) { Toori(q); continue; } if (q.u == Mono.U.Kousen && (d > 7 || d < -7)) continue; float m = Ma(q, pos, rot); q.min = Mathf.Min(q.min, m);
                if (m < 0) { if (Mawari || mutekiT > 0 || Cut) { Osu(q, dt); q.mae = 99; continue; } if (q.u == Mono.U.Kousen && Maku) continue; Uteru(q.u == Mono.U.Kousen ? "beam" : "hit"); Osu(q, 0.05f); q.min = -1; }
                else if (m < 4.6f) { q.haveT += dt; if (q.haveT > 0.55f) { q.haveT = 0; Sure(m, 0.6f); } }
            }
        }
        void Toori(Mono q) { q.sumi = true; if (q.min > 0 && q.min < 5.2f && !Cut) Sure(q.min, 1); }
        void Sure(float m, float k) { surete++; renzoku++; renMax = Mathf.Max(renMax, renzoku); renT = 3.2f; flow = Mathf.Clamp01(flow + k * Mathf.Lerp(0.16f, 0.07f, m / 5.2f)); nenryo = Mathf.Clamp01(nenryo + 0.10f * k); Naru("graze", 1 - m / 7); tayori.Add("{\"k\":\"sure\",\"n\":" + renzoku + ",\"m\":" + Boot.N(m) + "}"); }
        void Osu(Mono q, float dt) { var g = q.Muki(pos); b.m.At(s, out _, out var r); var l = Quaternion.Inverse(r) * g; var w = new Vector2(l.x, l.y); if (w.magnitude < 0.35f) { w = b.g.At(s) - new Vector2(x, y); } w = w.normalized; x += w.x * 95 * dt; y += w.y * 95 * dt; vx = Mathf.Lerp(vx, w.x * 45, 0.3f); vy = Mathf.Lerp(vy, w.y * 45, 0.3f); }
        public void Uteru(string naze)
        {
            if (mutekiT > 0 || j != J.Asobu || jidou && muteki || Cut) return; nuno--; yabureta++; mutekiT = nanido == 0 ? 2.2f : 1.6f; flow *= 0.25f; renzoku = 0; renT = 0; v *= 0.74f; hibiT = 1; flashT = 0.16f; int i = (int)(rn.NextDouble() * 4.99f); for (int k = 0; k < 5 && yabu[i] > 0.9f; k++) i = (i + 1) % 5; yabu[i] = Mathf.Min(1, yabu[i] + 5.01f / nunoMax);
            Naru("hurt"); fx.Hibana(pos, rot * Vector3.forward * v * 0.9f, 26, 42, 0.9f); fx.Bakuha(pos + rot * TEN[2 + i % 2], 4.5f, rot * Vector3.forward * v, 0.7f, 1); tayori.Add("{\"k\":\"uteta\",\"n\":" + nuno + ",\"w\":\"" + naze + "\"}"); if (nuno <= 0) { j = J.Ochita; ochiT = 0; ochita++; bOchita++; Naru("dead"); fx.Bakuha(pos, 13, rot * Vector3.forward * v * 0.9f, 1.3f, 4); float c = 0; foreach (var z in b.tsugi) if (z <= s) c = z; tayori.Add("{\"k\":\"ochita\",\"s\":" + Boot.N(c) + ",\"n\":" + bOchita + ",\"w\":\"" + naze + "\"}"); }
        }
        public bool muteki;

        /// <summary>やり直しの場所を過ぎると、布を一枚つくろう（むずかしい、では、つくろわない）</summary>
        void Tsukurou() { if (nanido == 2 || nuno >= nunoMax) return; nuno++; int i = 0; for (int k = 1; k < 5; k++) if (yabu[k] > yabu[i]) i = k; yabu[i] = Mathf.Max(0, yabu[i] - 5.01f / nunoMax); Naru("nuu"); fx.Wa(pos, rot * Vector3.forward * v * 0.9f, 3, 14, 0.6f, new Color(3f, 2.2f, 1.2f, 0)); tayori.Add("{\"k\":\"tsukurou\",\"n\":" + nuno + "}"); }

        // ---------- 合図 ----------
        void Aizu()
        {
            while (kotoI < b.koto.Count && b.koto[kotoI].s <= s)
            {
                var k = b.koto[kotoI++]; switch (k.k)
                {
                    case "iu": tayori.Add("{\"k\":\"iu\",\"id\":\"" + k.t + "\"}"); break;
                    case "hibiki": Kabebaku((int)k.a); hibiT = Mathf.Max(hibiT, 0.5f); break;
                    case "deguchi": Deguchi(); break;
                    case "teki": for (int i = teki.Count; i < (int)k.a; i++) TekiKuru(i); break;
                    case "juu": for (int i = 0; i < (int)k.a; i++) { var e = teki.Count > 0 ? teki[i % teki.Count] : null; if (e != null) { e.utsuT = -0.5f * i; e.tama = 1; } } break;
                    case "misa": Misa((int)k.a, false); break;
                    case "misak": Misa((int)k.a, true); break;
                    case "shuho": for (int i = 0; i < (int)k.a; i++) nagare.Add(new Nagare { t = -1.15f * i, mae = nanido == 0 ? 1.7f : 1.25f, hi = 0.55f, r = 7, ou = true, c = new Color(6, 0.7f, 0.4f, 0) }); break;
                    case "saru": foreach (var e in teki) e.kaeru = true; break;
                    case "baku": for (int i = 0; i < 9; i++) fx.Tsu(new Fx.Tsubu { kind = Fx.BAKUHA, p = pos + rot * new Vector3(R(-160, 160), R(-90, 90), R(200, 900)), v = rot * Vector3.forward * v * 0.7f, r0 = 40, r1 = 90, t = -0.14f * i, life = 2.2f, rot = i, c = new Color(1, 1, 1, 0.9f) }); Naru("boom3"); break;
                    case "hinoko": tayori.Add("{\"k\":\"tenka\"}"); break;
                }
            }
        }
        /// <summary>先のかべが、吹き飛ぶ</summary>
        void Kabebaku(int i) { for (int n = 0; n < 3; n++) { float d = 190 + 55 * n, a = i * 2.4f + n * 2.1f; var c = new Vector2(Mathf.Cos(a), Mathf.Sin(a)); var p = W(d, c.x * 27, c.y * 27); b.m.At(s + d, out _, out var r); var v2 = r * new Vector3(-c.x * 16, -c.y * 16, v * 0.25f); fx.Tsu(new Fx.Tsubu { kind = Fx.BAKUHA, p = p, v = v2, r0 = 12, r1 = 24, t = -0.12f * n, life = 1.7f, rot = a, c = new Color(1, 1, 1, 0.9f) }); fx.Tsu(new Fx.Tsubu { kind = Fx.HIKARI, p = p, v = v2, r0 = 44, r1 = 20, t = -0.12f * n, life = 0.4f, c = new Color(3.4f, 1.5f, 0.5f, 0) }); fx.Hibana(p, v2, 16, 40, 1.1f); Naru("boom2", p, 0.9f); } }
        void Deguchi() { deta = true; Naru("boom3"); hibiT = 1; dekaiT = 1; b.m.At(8160, out var o, out var r); var f = r * Vector3.forward; for (int i = 0; i < 16; i++) fx.Tsu(new Fx.Tsubu { kind = Fx.BAKUHA, p = o + r * (Vector3)(new Vector2(Mathf.Cos(i), Mathf.Sin(i)) * 30), v = f * R(60, 210) + r * new Vector3(Mathf.Cos(i), Mathf.Sin(i)) * 38, r0 = 26, r1 = 62, t = -0.04f * i, life = 2.4f, rot = i, c = new Color(1, 1, 1, 0.95f) }); tayori.Add("{\"k\":\"deta\"}"); }

        // ---------- うしろの炎 ----------
        void Honoo(float dt)
        {
            if (s > 8000) { heda = Mathf.Min(hedaMax, heda + 60 * dt); return; } float vf = b.haya * Hayasa * (nanido == 0 ? 0.99f : nanido == 1 ? 1.055f : 1.09f); if (s < 700) vf *= 0.9f; heda = Mathf.Clamp(heda + (v - vf) * dt, -10, hedaMax); if (heda < 4) { heda = 75; Uteru("fire"); v = b.haya * 1.5f; Naru("burn"); }
            float k = 1 - heda / hedaMax; if (rn.NextDouble() < dt * (10 + 40 * k)) { float a = R(0, 6.28f), d = -Mathf.Max(heda * 0.35f, 14) - R(0, 30); var p = b.m.W(Mathf.Max(0, s + d), Mathf.Cos(a) * 25, Mathf.Sin(a) * 25); b.m.At(s, out _, out var r); fx.Tsu(new Fx.Tsubu { kind = Fx.BAKUHA, p = p, v = r * Vector3.forward * v * (0.95f + 0.35f * k), r0 = 9, r1 = 17 + 8 * k, t = 0.1f, life = 0.9f, rot = a, c = new Color(1, 1, 1, 0.8f) }); }
        }
        // ---------- 大気の熱 ----------
        public float Zure { get; private set; }
        void Netsu(float dt)
        {
            if (Cut) return; float d = (new Vector2(x, y) - b.g.At(s)).magnitude, w = nanido == 0 ? 21 : nanido == 1 ? 16.5f : 13; Zure = d / w; netsuA = Mathf.Clamp01(netsuA + (d > w ? dt * Mathf.Min(1.1f, 0.30f + (d - w) * 0.030f) : -dt * 0.42f)); if (d < w * 0.5f) flow = Mathf.Clamp01(flow + dt * 0.07f); if (netsuA >= 1) { netsuA = 0.35f; mutekiT = 0; Uteru("heat"); }
        }
        // ---------- 灯 ----------
        void Tomo() { for (int i = 0; i < b.tomo.Count; i++) { var q = b.tomo[i]; if (q.totta || Mathf.Abs(q.s - s) > 9) continue; if ((new Vector2(x, y) - q.p).magnitude < 9.5f) { q.totta = true; int id = TOMO0[b.no] + i; if ((tomoBit >> id & 1) == 0) { tomoBit |= 1 << id; tomoN++; } Naru("frag"); flow = Mathf.Clamp01(flow + 0.15f); nenryo = 1; fx.Wa(q.w, rot * Vector3.forward * v * 0.8f, 2, 16, 0.7f, new Color(0.6f, 2.2f, 4, 0)); tayori.Add("{\"k\":\"tomo\",\"n\":" + tomoN + "}"); } } }
        public static readonly int[] TOMO0 = { 0, 4, 8, 11, 12, 13 };

        // ---------- 自動の飛び手（組み立ての確かめと、導入の映像） ----------
        public Te Bot()
        {
            var t = new Te(); float lead = Mathf.Min(0.55f, 90 / Mathf.Max(60, v)); var g = b.g.At(s + v * lead * 0.62f); var me = new Vector2(x, y); float tx = g.x, ty = g.y; if (b.kabe == Bamen.Kabe.Tani) ty = Mathf.Max(ty, b.Takasa(s + v * 0.2f, tx) + 9); var d = new Vector2(tx, ty) - me; t.x = Mathf.Clamp(d.x / 9, -1, 1); t.y = Mathf.Clamp(d.y / 9, -1, 1); if (Cut) return t;
            foreach (var q in dan) { if (q.shinda || q.kaesu) continue; float a = q.d / Mathf.Max(20, -q.vd); if (a > 0 && a < 0.20f && Mathf.Abs(q.x - x) < 9 && Mathf.Abs(q.y - y) < 9) { if (makuCd <= 0) t.maku = true; else if (!Maku) t.yoko = true; } } foreach (var q in nagare) if (!q.utta && q.t > q.mae - 0.16f && q.t > 0 && (q.p - me).magnitude < q.r + 5) t.yoko = true; t.kasoku = b.honoo && heda < 110 || b.no == 3 && s > 2400; return t;
        }
    }
}
