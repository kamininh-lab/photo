using System.Collections.Generic;
using System.Globalization;
using System.Text;
using UnityEngine;

namespace Hyakki
{
    /// <summary>1 コマぶんの操作。x,y = 棒とキー（-1〜1）、dx,dy = マウスと指の動き（画面の高さを 1 として）</summary>
    public struct Sousa { public float x, y, dx, dy, zoom; public int osu, motsu; public bool J(int b) { return (osu & b) != 0; } public bool H(int b) { return (motsu & b) != 0; } }

    /// <summary>遊びの全部：段、弓、矢、カメラ、採点</summary>
    public sealed partial class Game
    {
        public enum Mo { Dai, Cut, Ute, Tobu, Mite, Issen, Hara, Make, Owari }
        public readonly Fx fx = new Fx(); public readonly Keshiki ke; public readonly HitoView hito; public readonly List<Mato> mato = new List<Mato>(); readonly List<Mamono> ma = new List<Mamono>(); public Nushi nushi; public Ya ya; readonly List<Ya> furu = new List<Ya>(); public Mo mo = Mo.Dai; public int dan, nanido = 1, akari = 5; public float time, danT, ts = 1, hiki, hikiT, kaiT, yaw, pitch, zoomF = 15, iki = 3, gauge, yasumi, hirumi, moT; public bool hiiteru, ikiOn, furuiYa;
        // 採点
        public float jikan; public int utta, atatta, kyuN, taoN, renMax, yarinaoshi, utareN; int akariHajime = 5; public bool mite1;
        // カメラ
        public Vector3 camP; public Quaternion camR = Quaternion.identity; public float camF = 46; Vector3 trP; Quaternion trR; float trF, trT = 1, trS = 0.4f, yure, hira, tomeT; Color hiraC; public Vector3 kP; float kRoll; readonly StringBuilder sb; public readonly List<string> dayori = new List<string>();
        public float Yose { get { return nanido == 0 ? 46 : nanido == 1 ? 26 : 9; } } public float Amasa { get { return nanido == 0 ? 0.9f : nanido == 1 ? 0.5f : 0.15f; } } public float Kankaku { get { return nanido == 0 ? 1.3f : nanido == 1 ? 1 : 0.82f; } } public float Haya { get { return nanido == 0 ? 0.82f : nanido == 1 ? 1 : 1.2f; } }

        public Game() { ke = new Keshiki(fx); hito = new HitoView(); Dai(); }
        /// <summary>魔物が歩く所の、海の底と浜の高さ</summary>
        public static float Oka(float z) { return z > 200 ? -2 : Mathf.Lerp(0.6f, -2, M.Ss(160, 200, z)); }

        // ---------- 便り ----------
        static string N(float v) { return float.IsNaN(v) || float.IsInfinity(v) ? "0" : v.ToString("0.###", CultureInfo.InvariantCulture); } static string Q(string s) { return "\"" + s.Replace("\"", "\\\"") + "\""; }
        public void Oto(string n, Vector3 p, float v = 1) { var q = p - camP; float l = q.magnitude; dayori.Add("[\"oto\"," + Q(n) + "," + N(l < 0.1f ? 0 : Vector3.Dot(q, camR * Vector3.right) / l) + "," + N(l) + "," + N(v) + "]"); }
        public void Te(string s) { dayori.Add("[\"te\"," + Q(s) + "]"); }
        public void Iu(string kao, string s, float sec = 0) { dayori.Add("[\"iu\"," + Q(kao) + "," + Q(s) + "," + N(sec > 0 ? sec : 1.6f + s.Length * 0.13f) + "]"); }
        void Ev(string s) { dayori.Add("[" + Q(s) + "]"); } void Ev(string s, float a) { dayori.Add("[" + Q(s) + "," + N(a) + "]"); }
        public void Hira(Color c, float s) { hiraC = c; hira = s; } public void Yure(float s) { yure = Mathf.Max(yure, s); }

        /// <summary>急所の印は、遠くても見失わない大きさに</summary>
        public float Ookisa(Vector3 p, float r) { return Mathf.Max(r, (p - camP).magnitude * Mathf.Tan(camF * 0.5f * Mathf.Deg2Rad) * 0.022f); }
        // ---------- はじまり ----------
        void Soji() { foreach (var m in ma) m.Kesu(); ma.Clear(); mato.Clear(); if (nushi != null) nushi.Kesu(); nushi = null; if (ya != null) ya.Kesu(); ya = null; foreach (var y in furu) y.Kesu(); furu.Clear(); if (suna != null) Object.DestroyImmediate(suna.gameObject); suna = null; fx.Clear(); hiiteru = false; hiki = 0; furuiYa = false; ke.naka = false; hito.pos = HitoView.TATSU; hito.yaw = 0; hito.fuseru = false; hito.kieru = false; ts = 1; cut = null; nui0 = null; machi.Clear(); }
        public void Dai() { Soji(); mo = Mo.Dai; dan = 0; ke.yoake = ke.yoakeTo = 0; ke.Akari(5); hito.Play("genga", true); ke.moya = ke.moyaTo = 0.00125f; }
        public void Hajime(int d, bool keep) { if (!keep) { jikan = 0; utta = atatta = kyuN = taoN = renMax = yarinaoshi = utareN = 0; akari = 5; gauge = 0; } else { yarinaoshi++; akari = Mathf.Max(3, akariHajime); } Dan(d); }
        public void Dan(int d) { Soji(); dan = d; danT = 0; akariHajime = akari; ke.Akari(akari); ke.yoake = ke.yoakeTo = 0; ke.moyaTo = d == 4 ? 0.0027f : d == 6 ? 0.0010f : 0.00125f; iki = 3; yaw = 0; pitch = -8; zoomF = 15; M.seed = (uint)(991 + d * 77); hito.Play("taiki", true); Ev("dan", d); Kumu(d); }
        void Mode(Mo m, float tr = 0.4f) { mo = m; moT = 0; trP = camP; trR = camR; trF = camF; trT = 0; trS = Mathf.Max(tr, 1e-3f); Ev("mode", (int)m); }

        // ---------- 1 コマ ----------
        public void Step(ref Sousa te, float dt)
        {
            time += dt; moT += dt; trT = Mathf.Min(1, trT + dt / trS); yure = Mathf.Max(0, yure - dt * 2.4f); hira = Mathf.Max(0, hira - dt * 3.2f); if (mo != Mo.Dai && mo != Mo.Owari && mo != Mo.Make && mo != Mo.Cut) jikan += dt; if (tomeT > 0) { tomeT -= dt; dt *= 0.04f; }
            float w = 1; switch (mo)
            {
                case Mo.Dai: hito.nerau = false; Daicam(); break;
                case Mo.Cut: CutStep(ref te, dt); break;
                case Mo.Ute: w = Ute(ref te, dt); break;
                case Mo.Tobu: w = Tobu(ref te, dt); break;
                case Mo.Mite: w = 0.22f; MiteStep(ref te, dt); break;
                case Mo.Issen: w = 0.05f; IssenStep(dt); break;
                case Mo.Hara: HaraStep(ref te, dt); break;
                case Mo.Make: w = 0.25f; camP += Vector3.up * dt * 0.5f; break;
                case Mo.Owari: break;
            }
            if (atode != null) { var a = atode; atode = null; a(); }      // 矢の途中で世界を入れかえない（矢の一歩が終わってから）
            ts = Mathf.Lerp(ts, w, M.K(w < ts ? 16 : 7, dt)); float wd = dt * ts; if (mo != Mo.Dai && mo != Mo.Owari && mo != Mo.Hara) Sekai(wd); for (int fi = 0; fi < furu.Count; fi++) { var y = furu[fi]; if (y.ikiteru) y.Step(dt * Mathf.Max(ts, 0.3f), 0); else if (y.o.Count > 0) y.o.RemoveAt(y.o.Count - 1); y.Draw(fx); if (!y.ikiteru && !y.mitome) { y.mitome = true; Mihatenu(y); } } furu.RemoveAll(y => { if (!y.ikiteru && y.o.Count == 0) { y.Kesu(); return true; } return false; }); if (ya != null) ya.Draw(fx);
            hito.Step(mo == Mo.Issen ? dt * 0.8f : dt * (mo == Mo.Tobu || mo == Mo.Mite ? ts : 1)); fx.Step(mo == Mo.Cut || mo == Mo.Dai || mo == Mo.Hara ? dt : wd + (dt - wd) * 0.25f);
        }
        public void Draw(Camera c, float dt) { float k = M.Ss(0, 1, trT); var p = Vector3.Lerp(trP, camP, k); var r = Quaternion.Slerp(trR, camR, k); float f = Mathf.Lerp(trF, camF, k); if (yure > 0) { float t = time * 31; p += r * new Vector3(Mathf.PerlinNoise(t, 1) - 0.5f, Mathf.PerlinNoise(t, 9) - 0.5f, 0) * yure * 0.5f * (f / 50); r *= Quaternion.Euler((Mathf.PerlinNoise(t, 5) - 0.5f) * yure * 2.5f, (Mathf.PerlinNoise(t, 7) - 0.5f) * yure * 2.5f, 0); } c.transform.SetPositionAndRotation(p, r); c.fieldOfView = f; ke.sizuTo = mo == Mo.Issen ? 1 : 0; ke.Step(dt, c); fx.usu = 1 - 0.6f * ke.sizu; fx.Draw(c); Shiage.flash = new Color(hiraC.r, hiraC.g, hiraC.b, Mathf.Clamp01(hira)); }
        void Look(Vector3 e, Vector3 a, float f, float roll = 0) { camP = e; camR = Quaternion.LookRotation((a - e).normalized) * Quaternion.Euler(0, 0, roll); camF = f; }
        void Daicam() { float t = time * 0.12f; Look(new Vector3(-1.9f + Mathf.Sin(t) * 0.35f, 44.05f + Mathf.Sin(t * 0.7f) * 0.1f, -0.6f), new Vector3(1.0f, 46.15f, 8), 50); }

        // ---------- ねらう ----------
        Vector3 Muki { get { return Quaternion.Euler(-pitch, yaw, 0) * Vector3.forward; } }
        float Ute(ref Sousa te, float dt)
        {
            hirumi = Mathf.Max(0, hirumi - dt); yasumi -= dt; bool ugoku = hirumi <= 0; hito.fuseru = te.H(HyTe.FUSE) && ugoku; if (te.zoom != 0) zoomF = Mathf.Clamp(zoomF * (1 - te.zoom), 6, 30); ikiOn = te.H(HyTe.IKI) && iki > 0 && hiiteru; iki = ikiOn ? Mathf.Max(0, iki - dt) : Mathf.Min(3, iki + dt * (te.H(HyTe.IKI) ? 0 : 0.5f));
            float kf = camF / 46; yaw += te.dx * camF * 1.55f + te.x * 62 * kf * dt; pitch -= te.dy * camF * 1.55f - te.y * 46 * kf * dt; yaw = Mathf.Clamp(yaw, -72, 72); pitch = Mathf.Clamp(pitch, -34, 52);
            if (!ugoku || hito.fuseru) { hiiteru = false; hiki = Mathf.MoveTowards(hiki, 0, dt * 5); }
            else if (!hiiteru && te.H(HyTe.HIKU) && yasumi <= 0) { hiiteru = true; hiki = 0; hikiT = 0; Oto("hiku", hito.Mune); hito.Play("hiku", true); }
            if (hiiteru)
            {
                float mae = hiki; hiki = Mathf.Min(1, hiki + dt / 0.78f); if (hiki >= 1) { if (mae < 1) { hikiT = 0; Oto("kai", hito.Mune); Ev("kai"); } hikiT += dt; } if (te.J(HyTe.YAME)) { hiiteru = false; yasumi = 0.15f; hito.Play("taiki"); } else if (!te.H(HyTe.HIKU)) Hanatsu(); else if (hikiT > 4.5f && !ikiOn) { float y = Mathf.Min(1, (hikiT - 4.5f) * 0.4f); yaw += (Mathf.PerlinNoise(time * 3, 2) - 0.465f) * y * dt * 9; pitch += (Mathf.PerlinNoise(time * 3, 8) - 0.465f) * y * dt * 9; }
            }
            else if (hito.clip != "iru" && hito.clip != "hidan" || hito.Owari) hito.Play("taiki"); if (!hiiteru) hiki = Mathf.MoveTowards(hiki, 0, dt * 4);
            if (te.J(HyTe.ISSEN)) { if (gauge >= 100 && nushi == null && Issen()) return 0.05f; if (gauge < 100) Ev("mada"); else if (nushi != null) Te("沖の主には、効かない"); }
            hito.nerau = hiiteru || hito.clip == "iru"; hito.hiki = hiki; hito.yaw = Mathf.LerpAngle(hito.yaw, yaw, M.K(14, dt)); hito.pitch = -pitch; Utecam(dt); return ikiOn ? 0.35f : 1;
        }
        void Utecam(float dt) { float k = hiiteru || hiki > 0.01f ? M.Ss(0.15f, 0.95f, hiki) : 0; var q = Quaternion.Euler(-pitch, yaw, 0); var y = Quaternion.Euler(-pitch * 0.35f, yaw, 0); var head = hito.pos + Vector3.up * (hito.fuseru ? 0.95f : 1.62f); var ato = head + y * new Vector3(0.95f, 0.30f, -2.7f); var me = head + q * new Vector3(0.30f, 0.10f, 0.25f); camP = Vector3.Lerp(ato, me, k); camR = q; camF = Mathf.Lerp(48, ikiOn ? zoomF * 0.8f : zoomF, k * k * (3 - 2 * k)); hito.kieru = k > 0.55f && trT > 0.5f; kP = camP; }
        /// <summary>画面のまん中が、さしている所</summary>
        public Vector3 Sashi(out Mato at, out int k) { Vector3 o = camP, d = camR * Vector3.forward; float best = 700; at = null; k = 1; if (d.y < -0.001f) best = Mathf.Min(best, -o.y / d.y); foreach (var m in mato) if (m.ikiteru) foreach (var t in m.tama) { var q = t.c - o; float b = Vector3.Dot(q, d), c = q.sqrMagnitude - b * b, R = t.r + (t.k == 0 ? Amasa : 0); if (b < 0 || c > R * R) continue; float s = b - Mathf.Sqrt(R * R - c) - (t.k == 0 ? 1.5f : 0); if (s < best) { best = s; at = m; k = t.k; } } return o + d * Mathf.Max(best, 25); }
        void Hanatsu()
        {
            hiiteru = false; if (hiki < 0.12f) { hito.Play("taiki"); return; } bool man = hiki >= 1; bool setsuna = man && hikiT < 0.30f; if (furuiYa && !man) { Te("最後の一本。いっぱいまで引きしぼれ"); hito.Play("taiki"); return; } var to = Sashi(out _, out _); var from = camP + camR * new Vector3(-0.12f, -0.16f, 0.9f); utta++; hito.Play("iru", true, 9 / 30f); yasumi = man ? 0.25f : 0.38f; var y = new Ya(this, from, to - from, man, furuiYa); Oto(man ? "hanatsu" : "soku", from); Yure(man ? 0.5f : 0.25f); if (setsuna) { y.life += 2; y.v *= 1.12f; Ev("setsuna"); Oto("setsuna", from); } hiki = 0;
            if (man) { ya = y; Mode(Mo.Tobu, 0.42f); kDir = y.d; kPos = camP; } else furu.Add(y);
        }
        Vector3 kDir, kPos;

        // ---------- 矢を追う ----------
        float Tobu(ref Sousa te, float dt)
        {
            var c = default(Vector3); var m = ya.Nerai(13, 30, out c); float a = m != null ? 0.42f : 1; if (te.H(HyTe.HIKU) && moT > 0.5f) a *= 1.55f; hayai = Mathf.Lerp(hayai, a, M.K(12, dt)); float kf = nanido == 2 ? 1 : 1.1f; ya.Mageru(new Vector2(te.dx, te.dy) * 110 * kf + new Vector2(te.x, -te.y) * 118 * dt); ya.Step(dt * hayai, Yose); hito.nerau = true; hito.kieru = false; bool yame = te.J(HyTe.YAME) || te.J(HyTe.FUSE); if (ya.ikiteru && yame) { furu.Add(ya); ya = null; Mode(Mo.Ute, 0.3f); return 1; } if (ya.ikiteru && !Mae(ya)) ya.life = Mathf.Min(ya.life, ya.ren > 0 ? 0.55f : 1.1f); Oikake(dt);
            if (!ya.ikiteru) { mitT = ya.owari == "umi" && ya.ren == 0 ? 0.35f : ya.ren > 0 ? 0.95f : 0.6f; Mode(Mo.Mite, 0.01f); trT = 1; if (ya.furui && dan == 6) { Te("古い矢は、ひとりでに手へもどってきた"); Oto("modoru", ya.p); } } return m != null ? 0.16f : 0.34f;
        }
        /// <summary>矢の行く先に、まだ相手がいるか（いなければ、早めに手もとへ返す）</summary>
        bool Mae(Ya y) { foreach (var m in mato) { if (!m.ikiteru) continue; if (m is Nushi) return true; if (m is Mamono im && im.shu == Shu.Iwa && (m.Kyusho - y.p).sqrMagnitude < 150 * 150) return true; var q = m.Kyusho - y.p; float l = q.magnitude; if (l < 40 || l < (y.ren == 0 ? 560 : 260) && Vector3.Angle(y.d, q) < 80) return true; } return false; }
        float hayai = 1, mitT;
        void Oikake(float dt) { kDir = Vector3.Slerp(kDir, ya.d, M.K(7.5f, dt)).normalized; var want = ya.p - kDir * 4.6f + Vector3.up * 1.35f; kPos = Vector3.Lerp(kPos, want, M.K(moT < 0.5f ? 9 : 22, dt)); if (kPos.y < 0.7f) kPos.y = 0.7f; float g = Keshiki.H(kPos.x, kPos.z) + 0.7f; if (!ya.furui && kPos.z > 8 && kPos.y < g) kPos.y = g; kRoll = Mathf.Lerp(kRoll, ya.roll * 0.55f, M.K(5, dt)); camP = kPos; camR = Quaternion.Slerp(camR, Quaternion.LookRotation(ya.p + ya.d * 13 - kPos) * Quaternion.Euler(0, 0, kRoll), M.K(moT < 0.4f ? 9 : 16, dt)); camF = Mathf.Lerp(camF, 58 + 10 * (hayai - 0.6f), M.K(5, dt)); }
        void MiteStep(ref Sousa te, float dt) { if (ya != null) { camP += (ya.p - camP).normalized * dt * 0.8f; if (ya.o.Count > 0) ya.o.RemoveAt(ya.o.Count - 1); } if (moT > mitT || moT > 0.15f && te.J(HyTe.HIKU)) { if (ya != null) { Mihatenu(ya); ya.Kesu(); ya = null; } hayai = 1; if (kime != null) { var k = kime; kime = null; k(); } else Mode(Mo.Ute, 0.38f); } }
        System.Action kime;
        void Mihatenu(Ya y) { dayori.Add("[\"ya\"," + Q(y.owari) + "," + y.ren + "," + (y.tsuyoi ? 1 : 0) + "," + N(y.tobi) + "," + N(y.p.x) + "," + N(y.p.y) + "," + N(y.p.z) + "]"); if (y.ren > 0 || y.owari == "sasaru") atatta++; if (y.ren > renMax) renMax = y.ren; }

        // ---------- 魔物とのやりとり ----------
        public void Nuita(Ya y, Mato m) { float s = y.tsuyoi ? 1 : 0.4f; tomeT = Mathf.Max(tomeT, y.tsuyoi && mo == Mo.Tobu ? 0.075f : 0); Yure(0.9f * s); Hira(new Color(0.55f, 0.16f, 0.42f), 0.12f * s); if (y.ren > 1) Ev("ren", y.ren); Gauge(y.ren > 1 ? 7 + y.ren * 2 : 3); }
        void Gauge(float v) { if (dan < 5) return; float a = gauge; gauge = Mathf.Min(100, gauge + v); if (a < 100 && gauge >= 100) { Ev("man"); Oto("man", camP); } }
        public void Taoreta(Mamono m, bool kyu, Vector3 p) { Oto(kyu ? "kyusho" : "taosu", p); if (m.shu != Shu.Hidama) { taoN++; if (kyu) kyuN++; Gauge(kyu ? 6 : 4); if (m.pos.y < 6) fx.Sibuki(new Vector3(m.pos.x, 0, m.pos.z), 1.6f); } else Ev("otoshita"); Ev("tao", kyu ? 1 : 0); }
        public void Agatta(Mamono m) { int i = ke.Kesu(); akari = Mathf.Max(0, akari - 1); Ev("kieta", akari); Oto("kieta", i >= 0 ? ke.muraC[i] : m.pos); fx.Kemuri(m.pos + Vector3.up * 3, 4, 16); m.Kesu(); Yure(0.6f); if (akari == 2) Iu("ため息", "……灯が、あと二つ。笑えないねぇ。"); if (akari <= 0) Makeru(); }
        void Makeru() { if (mo == Mo.Make) return; if (ya != null) { ya.Kesu(); ya = null; } hiiteru = false; Look(new Vector3(-3.4f, 46.4f, -3.0f), new Vector3(5, 36, 90), 52); Mode(Mo.Make, 1.2f); hito.kieru = false; hito.Play("taiki"); Ev("make"); }
        public void HiwoHaku(Mamono c) { HiwoHaku(c.Kyusho, 1); }
        public void HiwoHaku(Vector3 p, int n) { for (int i = 0; i < n; i++) { var d = (hito.Mune - p).normalized; d += M.Ball(0.35f); var m = new Mamono(this, Shu.Hidama, p, 44 * Haya, d.normalized * 30); ma.Add(m); mato.Add(m); } Oto("haku", p); Ev("abunai"); if (!hakiT) { hakiT = true; Te("火の玉。射落とすか、Space でふせろ"); } }
        bool hakiT; public void Utareta(Vector3 p) { fx.Kemuri(p, 2, 10); for (int i = 0; i < 24; i++) fx.Add(0, p, M.Ball(16), 0.7f, 0.6f, 0.1f, new Color(1.5f, 0.5f, 0.12f, 0)); if (hito.fuseru) { Ev("kawashita"); Gauge(6); Oto("kawasu", p); return; } utareN++; Oto("utareta", p); Ev("itai"); if (mo == Mo.Ute || mo == Mo.Tobu) { Yure(2.2f); Hira(new Color(1.2f, 0.35f, 0.1f), 0.55f); } hirumi = 1.35f; hiiteru = false; gauge = Mathf.Max(0, gauge - 20); hito.Play("hidan", true); }
        public void Oonami(Vector3 p) { for (int i = -4; i <= 4; i++) fx.Sibuki(new Vector3(p.x + i * 9, 0, p.z), 4); ke.Hamon(p, 1); ke.Hamon(new Vector3(0, 0, 300), 1); Oto("nami", p, 2); Yure(2); int k = ke.Kesu(); akari = Mathf.Max(0, akari - 1); Ev("kieta", akari); Te("大波が、灯を一つ消した"); if (akari <= 0) Makeru(); }
        public void Itai(Nushi n, Vector3 p) { Oto("nushi", p, 2); Yure(2.2f); kyuN++; taoN++; Ev("itaNushi", n.hp); } public void NushiDan(int d) { kime = () => NushiCut(d); if (mo != Mo.Tobu) { var k = kime; kime = null; k(); } } System.Action atode; public void KuchiHe() { nushi.ikiteru = false; kime = null; atode = () => HaraHajime(0); }

        // ---------- 呪弓一閃 ----------
        List<Mamono> nui0; bool issenHanatsu;
        bool Issen() { var L = new List<Mamono>(); foreach (var m in ma) if (m.ikiteru && m.shu != Shu.Hidama) L.Add(m); if (L.Count == 0) { Te("いまは、ねらう相手がいない"); return false; } L.Sort((a, b) => a.pos.z.CompareTo(b.pos.z)); if (L.Count > 8) L.RemoveRange(8, L.Count - 8); nui0 = L; gauge = 0; issenHanatsu = false; hiiteru = false; hito.kieru = false; hito.nerau = false; hito.yaw = 0; hito.Play("issen", true); Mode(Mo.Issen, 0.25f); Ev("issen", L.Count); Oto("issen", hito.Mune); Look(new Vector3(1.5f, 44.4f, 7.3f), new Vector3(-0.1f, 45.0f, 4.1f), 48); return true; }
        void IssenStep(float dt)
        {
            for (int i = 0; i < nui0.Count; i++) if (nui0[i].ikiteru && moT > 0.25f + i * 0.09f) fx.Now(7, nui0[i].Kyusho, 4.5f * M.Ss(0, 0.3f, moT - 0.25f - i * 0.09f) * Mathf.Max(1, (nui0[i].pos - camP).magnitude / 130), new Color(1.1f, 0.5f, 1.9f, 0), time * 1.5f + i);
            if (!issenHanatsu) { float k = M.Ss(0.1f, 0.9f, moT); fx.Ita(7, hito.pos + new Vector3(0, 1.35f, -0.9f), Vector3.forward, 2.1f * k, new Color(0.9f, 0.35f, 1.6f, 0), time); fx.Ita(7, hito.pos + new Vector3(0, 0.06f, 0), Vector3.up, 2.4f * k, new Color(0.7f, 0.25f, 1.3f, 0), -time * 0.7f); camP += new Vector3(-0.25f, 0.05f, 0.1f) * dt; if (moT > 1.35f) { issenHanatsu = true; var p = hito.pos + new Vector3(0.1f, 1.45f, 1); var l = new List<Mamono>(nui0); ya = new Ya(this, p, nui0[0].Kyusho - p, true) { nui = new Queue<Mamono>(l), v = 260, life = 6 }; Oto("hanatsu", p, 1.5f); Hira(new Color(1, 0.8f, 1.3f), 0.22f); Yure(1.5f); kDir = Vector3.forward; kPos = new Vector3(0.6f, 45.6f, 1); camP = kPos; camR = Quaternion.identity; trT = 1; } return; }
            float near = 99; if (ya.nui.Count > 0) near = (ya.nui.Peek().Kyusho - ya.p).magnitude; ya.Step(dt * Mathf.Lerp(0.55f, 1.1f, M.Ss(10, 60, near)), 0); moT = Mathf.Max(moT, 1); kDir = Vector3.Slerp(kDir, ya.d, M.K(4.5f, dt)).normalized; var want = ya.p - kDir * 13 + Vector3.up * 4; kPos = Vector3.Lerp(kPos, want, M.K(9, dt)); kPos.y = Mathf.Max(kPos.y, 1); camP = kPos; camR = Quaternion.Slerp(camR, Quaternion.LookRotation(ya.p + ya.d * 6 - kPos), M.K(9, dt)); camF = 62; if (!ya.ikiteru) { if (ya.ren > renMax) renMax = ya.ren; mitT = 0.8f; Mode(Mo.Mite, 0.01f); trT = 1; }
        }

        // ---------- 腹の中 ----------
        float hs, hv; Vector2 ho, hov; int hi; float hmodo;
        void HaraHajime(float s) { Soji0(); ke.naka = true; dan = 7; Ev("dan", 7); hs = s; hv = 46; ho = hov = Vector2.zero; hi = 0; hmodo = 0; Hira(new Color(0.9f, 0.1f, 0.4f), 1); ya = new Ya(this, Keshiki.Michi(s), Vector3.forward, true, true); ya.life = 999; Mode(Mo.Hara, 0.01f); trT = 1; Oto("hara", camP); Te("光る穴をくぐれ"); HaraCam(1); }
        void Soji0() { foreach (var m in ma) m.Kesu(); ma.Clear(); mato.Clear(); if (nushi != null) nushi.Kesu(); nushi = null; foreach (var y in furu) y.Kesu(); furu.Clear(); fx.Clear(); machi.Clear(); if (ya != null) ya.Kesu(); ya = null; }
        void HaraStep(ref Sousa te, float dt)
        {
            if (hmodo > 0) { hmodo -= dt; if (hmodo <= 0) { hs = Mathf.Max(0, hi > 0 ? ke.maku[hi - 1].s + 4 : 0); ho = hi > 0 ? ke.Ana(hi - 1) * 0.8f : Vector2.zero; hov = Vector2.zero; ya.o.Clear(); Hira(new Color(0.9f, 0.3f, 0.6f), 0.8f); } else { HaraCam(M.K(3, dt)); return; } }
            hv = Mathf.Lerp(hv, nanido == 0 ? 50 : nanido == 1 ? 60 : 72, M.K(0.8f, dt)); hs += hv * dt; var inp = new Vector2(te.x, te.y) * 30; hov = Vector2.Lerp(hov, inp, M.K(9, dt)); ho += hov * dt + new Vector2(te.dx, -te.dy) * 30; if (nanido < 2 && hi < Keshiki.MAKU) { float nokori = ke.maku[hi].s - hs; if (nokori < 34) ho = Vector2.Lerp(ho, ke.Ana(hi), M.K(nanido == 0 ? 3.2f : 1.3f, dt)); } float lim = 14.5f; if (hs > ke.maku[Keshiki.MAKU - 1].s) lim = Mathf.Lerp(14.5f, 1, M.Ss(ke.maku[Keshiki.MAKU - 1].s, Keshiki.NAGASA - 18, hs)); if (ho.magnitude > lim) ho = Vector2.Lerp(ho, ho.normalized * lim, M.K(12, dt));
            if (hi < Keshiki.MAKU && hs >= ke.maku[hi].s) { if ((ho - ke.Ana(hi)).magnitude < ke.maku[hi].r + 0.5f) { hi++; Oto("kuguru", ya.p); Ev("kuguru", hi); fx.Add(2, ya.p, Vector3.zero, 0.5f, 3, 11, new Color(1.2f, 0.4f, 0.8f, 0)); } else { hmodo = 0.55f; hs = ke.maku[hi].s - 1; Oto("utareta", ya.p); Yure(1.6f); Hira(new Color(0.5f, 0.02f, 0.15f), 0.7f); yarinaoshi += 0; Ev("atatta"); } }
            Keshiki.Waku(hs, out var f, out var r, out var u); ya.p = Keshiki.Michi(hs) + r * ho.x + u * ho.y; ya.d = (f * hv + r * hov.x + u * hov.y).normalized; ya.Oku(); ya.o.Insert(0, ya.p); if (ya.o.Count > 40) ya.o.RemoveAt(40); HaraCam(M.K(12, dt)); for (int i = hi; i < Mathf.Min(hi + 2, Keshiki.MAKU); i++) { Keshiki.Waku(ke.maku[i].s, out var ff, out var rr, out var uu); var a = ke.Ana(i); fx.Ita(2, Keshiki.Michi(ke.maku[i].s) + rr * a.x + uu * a.y - ff * 1.5f, -ff, ke.maku[i].r * 1.2f, new Color(0.9f, 0.5f, 1.2f, 0) * (i == hi ? 1 : 0.4f), time); } if (M.R() < dt * 40) { var q = Keshiki.Michi(hs + 60) + M.Ball(13); fx.Add(1, q, -f * 30, 1.2f, 1.0f, 0.5f, new Color(1.0f, 0.25f, 0.5f, 0)); }
            fx.Now(0, Keshiki.Michi(Keshiki.NAGASA), 22, new Color(0.9f, 0.10f, 0.35f, 0)); if (hs > Keshiki.NAGASA - 9) { fx.Nuku(ya.p, ya.d, 5); Oto("shinzo", ya.p, 2); Yure(3); Hira(Color.white, 1); EndCut(); }
        }
        void HaraCam(float k) { Keshiki.Waku(hs - 7, out var f, out var r, out var u); Keshiki.Waku(hs + 10, out _, out var r2, out var u2); var p = Keshiki.Michi(hs - 7) + r * ho.x * 0.80f + u * (ho.y * 0.80f + 1.3f); var a = Keshiki.Michi(hs + 20) + r2 * ho.x * 0.72f + u2 * ho.y * 0.72f; camP = Vector3.Lerp(camP, p, k > 0.99f ? 1 : Mathf.Max(k, 0.55f)); var q = Quaternion.LookRotation(a - camP, u) * Quaternion.Euler(0, 0, -hov.x * 0.35f); camR = Quaternion.Slerp(camR, q, k); camF = 72; }
        public float HaraWari { get { return hs / Keshiki.NAGASA; } } public int HaraI { get { return hi; } } public Vector2 HaraO { get { return ho; } }
    }
    /// <summary>操作の印（Te と同じ。Game の中で、名が重ならないように）</summary>
    public static class HyTe { public const int HIKU = 1, FUSE = 2, IKI = 4, ISSEN = 8, YAME = 16; }
}
