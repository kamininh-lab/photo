using System.Collections.Generic;
using UnityEngine;

namespace Akari
{
    public struct Te { public float x, y, kx, ky; public bool tatamu, fueJ; }

    /// <summary>舞台。場面の流れ・飛ぶ計算・灯り・カメラ・二人の姿を、1 コマずつ進める</summary>
    public sealed class Butai
    {
        public enum B { Dai, Kikyu, Ochiru, Hiraku, Tobu, Oriru, Chaku, Owari }
        public readonly Keshiki k; public readonly Tobi t; public readonly NunoView nuno; public readonly FxView fx; public Hero kure, aoi; public B b = B.Dai; public float bt, tobuT, jikan; public readonly List<string> koto = new List<string>();
        // 灯り
        readonly int[] masuAt = new int[Tomoshibi.N * Tomoshibi.N + 1], masuIe; public int tomotta, zenbu, tomottaC, muraC; public readonly int[] muraN, muraT; readonly bool[] muraOk; public float fude; public int shizuku; public const int SHIZUKU = 18;
        // 景色
        public struct Nagame { public string na; public Vector3 p; public float r; } public static readonly Nagame[] NAGAME = { Ng("大島海峡", 20900, 17400, 2600), Ng("高知山", 21479, 21316, 1500), Ng("湯湾岳", 21988, 35539, 2000), Ng("嘉徳の浜", 30200, 24100, 1700), Ng("マングローブの森", 30750, 31100, 1700), Ng("宮古崎", 29318, 45427, 1800), Ng("大浜海浜公園", 35060, 47413, 1500), Ng("立神", 39335, 48040, 1500), Ng("ハートロックの浜", 52195, 48202, 1700), Ng("あやまる岬", 60798, 55500, 1700), Ng("笠利崎灯台", 58051, 61301, 1900), Ng("今井崎", 50200, 56800, 1700) };
        static Nagame Ng(string n, float x, float z, float r) { return new Nagame { na = n, p = new Vector3(x, 0, z), r = r }; } public int nagameM; public int NagameKazu { get { int c = 0; for (int i = 0; i < 12; i++) c += nagameM >> i & 1; return c; } }
        // 着地
        public static readonly Vector3 KUKO = new Vector3(60275.5f, 4, 50614.5f); const float KA = 25.6f * Mathf.Deg2Rad; public static Vector3 Ku(float x, float z) { return KUKO + new Vector3(x * Mathf.Cos(KA) + z * Mathf.Sin(KA), 0, -x * Mathf.Sin(KA) + z * Mathf.Cos(KA)); } public static Vector2 KuI(Vector3 p) { p -= KUKO; return new Vector2(p.x * Mathf.Cos(KA) - p.z * Mathf.Sin(KA), p.x * Mathf.Sin(KA) + p.z * Mathf.Cos(KA)); } public static readonly Vector3 MATO = Ku(-96, 120), HONO = Ku(-118, 126); public float chakuD = -1, chakuV; public Vector3 chakuP; float chakuYaw;
        public static readonly Vector3 KIKYU = new Vector3(21250, 3960, 21900); readonly Transform kikyu; public float fueT = 9, fueMa; Vector3 fueP; public bool fuki;
        // カメラ
        public Vector3 kp, kl; float kYaw, kKata; public float fov = 60, near = 1, kx, ky; public string ba = "dai"; public float baT; public bool kamae; public int kudari; Vector3 ochiV; readonly Vector3[] tama = new Vector3[SHIZUKU]; readonly bool[] totta = new bool[SHIZUKU]; readonly System.Random ran = new System.Random(4); float R() { return (float)ran.NextDouble(); }
        public readonly Te[] _ = null; float kaoT, mabataki; readonly Vector3[] tsuka = new Vector3[4]; public Transform honoka;

        public Butai(System.Func<string, Shader> sh, bool karui)
        {
            k = new Keshiki(sh, karui); var s = k.s; t = new Tobi(k.ch) { noboru = Noboru }; nuno = new NunoView(sh, Shiryo.E); fx = new FxView(sh("Akari/Fx")); nuno.Mieru(false);
            // 家を、灯りの地図のますごとに
            const int N = Tomoshibi.N; var c = new int[N * N]; int Mk(int i) { return (int)(s.Z(i) / Tomoshibi.MASU) * N + (int)(s.X(i) / Tomoshibi.MASU); } for (int i = 0; i < s.ieN; i++) c[Mk(i)]++; for (int i = 0; i < N * N; i++) masuAt[i + 1] = masuAt[i] + c[i]; masuIe = new int[s.ieN]; var q = (int[])masuAt.Clone(); muraN = new int[s.mura.Count]; muraT = new int[s.mura.Count]; muraOk = new bool[s.mura.Count]; for (int i = 0; i < s.ieN; i++) { masuIe[q[Mk(i)]++] = i; if (!s.Tomoru(i)) continue; zenbu++; int m = s.MuraNo(i); if (m < muraN.Length) muraN[m]++; } k.aka.fueta = Fueta;
            { var tou = new Vector4[3]; for (int i = 0; i < 3; i++) { var w = Ku(-381.6f, i == 0 ? -142 : i == 1 ? -40 : 26); tou[i] = new Vector4(w.x, w.y + 17.2f, w.z, 0); } Shader.SetGlobalVectorArray("_Tou", tou); Shader.SetGlobalVector("_TouM", new Vector4(Mathf.Cos(KA), -Mathf.Sin(KA), 0, 0)); } kure = Hito("kurenai.bytes", sh); aoi = Hito("aoi.bytes", sh); kikyu = k.machi.Tasu("kikyu"); kikyu.localPosition = KIKYU; honoka = k.machi.Tasu("honoka"); { var hp = HONO; hp.y = Mathf.Max(3.9f, k.ch.Takasa(hp.x, hp.z)); honoka.localPosition = hp; } fx.choY = Mathf.Max(3.9f, k.ch.Takasa(MATO.x, MATO.z)); k.machi.Oite("提灯", Chochin(), new Vector3(MATO.x, fx.choY, MATO.z)); Dai();
        }
        Hero Hito(string n, System.Func<string, Shader> sh) { var g = new GameObject(n); var h = g.AddComponent<Hero>(); h.motion = "idle"; h.Init(Host.Pack(n), sh("Akari/Hero")); h.armed = false; return h; }
        void Koto(string s) { koto.Add(s); }

        // ---------- 灯り ----------
        void Fueta(int m, float a, float n)
        {
            var s = k.s; for (int j = masuAt[m]; j < masuAt[m + 1]; j++) { int i = masuIe[j]; if (!s.Tomoru(i)) continue; float th = MachiView.Shiki(i) * 0.92f + 0.03f; if (th > a && th <= n) { tomotta++; int u = s.MuraNo(i); if (u < muraT.Length) { muraT[u]++; if (!muraOk[u] && muraT[u] > muraN[u] * 0.55f) { muraOk[u] = true; Koto("mura " + u + " " + s.mura[u].na + " " + muraN[u]); if (b == B.Tobu || b == B.Oriru) fx.Hana(s.mura[u].p + Vector3.up * 20, Mathf.Min(40, 10 + muraN[u] / 30)); } } } }
        }
        public void Tomosu(float x, float z, float r, float add) { k.aka.Fude(x, z, r, add); }
        float Noboru(Vector3 p)
        {
            float g = 0, hi = k.ch.Takasa(p.x, p.z); var s = k.s; for (int i = 0; i < s.mura.Count; i++) { if (muraT[i] == 0) continue; var m = s.mura[i]; float r = m.r * 0.7f + 420, dx = p.x - m.p.x, dz = p.z - m.p.z, d = (dx * dx + dz * dz) / (r * r); if (d >= 1) continue; float f = Mathf.Clamp01(muraT[i] / (muraN[i] * 0.6f)), top = 620 + 420 * Mathf.Clamp01(m.n / 400f); g += 24 * f * (1 - d) * Mathf.Clamp01((top - p.y) / 260); }
            g = Mathf.Min(g, 27); var e = k.ch.Katamuki(p.x, p.z, 120); g += Mathf.Clamp(-(e.x * 0.95f - e.y * 0.3f) * -22, -1, 10) * Mathf.Clamp01(1 - (p.y - hi) / 320); return g + 14 * k.shizen.Agaru(p) * Mathf.Clamp01((1500 - p.y) / 200) + (fx.Tori(p) ? 22 : 0);
        }

        // ---------- 場面 ----------
        void Kae(B n) { b = n; bt = 0; Tenki.tobu = n != B.Hiraku && n != B.Tobu; Koto("ba " + n); }
        public void Dai() { Kae(B.Dai); ba = "dai"; baT = 0; k.aka.Zenbu(0); Tenki.hi = 6; Karada(false); nuno.Mieru(false); kikyu.gameObject.SetActive(false); }
        void Karada(bool on) { kure.gameObject.SetActive(on); aoi.gameObject.SetActive(on); }
        /// <summary>はじめから。mono = 話を見る（false なら、とび出す所から）</summary>
        public void Hajime(bool mono)
        {
            tomotta = shizuku = 0; System.Array.Clear(muraT, 0, muraT.Length); System.Array.Clear(muraOk, 0, muraOk.Length); k.aka.Zenbu(0); nagameM = 0; tobuT = jikan = 0; chakuD = -1; t.kaze = 0; t.kazeT = 0; fueT = 9; fueMa = 0; fx.Keshi(); Tenki.hi = 13.5f; Karada(true); kikyu.gameObject.SetActive(true); for (int i = 0; i < 4; i++) k.nami[i] = Vector4.zero; if (mono) { Kae(B.Kikyu); Ba("k1"); } else Tobidasu();
        }
        /// <summary>話の中の、カメラと姿。名前はページが呼ぶ</summary>
        public void Ba(string n)
        {
            ba = n; baT = 0; Tenki.tobu = true; switch (n)
            {
                case "k1": kure.Play("lookout", 0); aoi.Play("idle", 0); break; case "k2": kure.Play("point", 0.3f); aoi.Play("listen", 0.3f); break; case "k3": kure.Play("talk", 0.2f); break; case "k4": aoi.Play("talk", 0.2f); kure.Play("listen", 0.2f); break; case "k5": kure.Play("trouble", 0.3f); aoi.Play("think", 0.3f); break; case "k6": kure.Play("resolve", 0.3f); aoi.Play("nod", 0.3f); break; case "k7": kure.Play("p_fist", 0.2f); aoi.Play("p_fist", 0.2f); break; case "k8": kure.Play("run", 0.15f); aoi.Play("run", 0.15f); break;
                case "e1": kure.Play("relief", 0.4f); aoi.Play("relief", 0.4f); break; case "e2": kure.Play("call", 0.3f); aoi.Play("wave", 0.3f); break; case "e3": kure.Play("gentle", 0.5f); aoi.Play("gentle", 0.5f); break; case "e4": case "e5": kure.Play("lookout", 0.5f); aoi.Play("idle", 0.5f); break; case "e6": break;
            }
        }
        public void Tobidasu()
        {
            Kae(B.Ochiru); ba = ""; Karada(true); t.p = KIKYU + new Vector3(0, -30, 90); ochiV = new Vector3(0, -18, 22); t.yaw = 0.30f; kYaw = t.yaw; kure.Play("fall", 0.3f); aoi.Play("fall", 0.3f); var f = t.Mae; var r = new Vector3(f.z, 0, -f.x); var c = t.p + f * 60; for (int i = 0; i < SHIZUKU; i++) { float a = i * 0.62f; c += f * 26 + Vector3.down * 112; tama[i] = c + r * (Mathf.Sin(a) * 42 + Mathf.Sin(a * 2.3f) * 14) + f * (Mathf.Cos(a * 0.8f) * 18); totta[i] = false; } nuno.Mieru(false); kp = t.p - f * 9 + Vector3.up * 7; kl = t.p;
        }
        void Hiraku() { nuno.neru = 0; Kae(B.Hiraku); nuno.Mieru(true); nuno.hiraki = 0.02f; t.v = 40; t.vy = -70; t.bank = t.hiku = 0; t.tatami = 0; kure.Play("hang", 0.5f); aoi.Play("hang", 0.5f); }
        /// <summary>試し・続き用：空の中の、どこからでも</summary>
        public void Tobu(Vector3 p, float yaw) { Karada(true); nuno.neru = 0; nuno.Mieru(true); nuno.hiraki = 1; t.p = p; t.yaw = kYaw = yaw; t.v = Tobi.Kazami(p.y); t.vy = 0; kure.Play("hang", 0); aoi.Play("hang", 0); Kae(B.Tobu); ba = ""; kamae = false; Oku(0); Kamera(0, default, true); }

        // ---------- 1 コマ ----------
        public void Tick(Te te, float dt, Camera c, int gaso)
        {
            bt += dt; baT += dt; { float gen = Mathf.Exp(-dt * (b == B.Tobu || b == B.Oriru ? 0.75f : 2)); kx = Mathf.Clamp((kx + te.kx) * gen, -3.0f, 3.0f); ky = Mathf.Clamp((ky + te.ky) * gen, -0.9f, 0.9f); } fuki = false; switch (b)
            {
                case B.Dai: break; case B.Kikyu: Fune(dt); break; case B.Ochiru: Ochiru(te, dt); break;
                case B.Hiraku: nuno.hiraki = Mathf.Min(1, nuno.hiraki + dt * (bt < 0.5f ? 0.5f : 0.75f)); t.vy = Mathf.MoveTowards(t.vy, 6, dt * 46); t.v = Mathf.MoveTowards(t.v, 165, dt * 70); t.p += (t.Mae * t.v + Vector3.up * t.vy) * dt; t.hiku += (te.x * 0.4f - t.hiku) * dt * 3; t.bank = t.hiku * 0.6f; t.yaw += t.hiku * 0.4f * dt; t.tate = Mathf.Lerp(0.5f, 0, bt / 2); if (bt > 2.3f) Kae(B.Tobu); break;
                case B.Tobu: case B.Oriru: Tobu(te, dt); break; case B.Chaku: case B.Owari: Chaku(dt); break;
            }
            Oku(dt); Kamera(dt, te, false); Fue(dt); k.Kamera(c, kp, Quaternion.LookRotation(kl - kp, Vector3.up) * Quaternion.Euler(0, 0, kKata), fov); c.nearClipPlane = near; var o = Tenki.org; kure.transform.position = kpos[0] - o; aoi.transform.position = kpos[1] - o; kure.Susumu(dt); aoi.Susumu(dt); k.Tick(c, dt, gaso); if (b >= B.Hiraku && !(b == B.Owari && owariT > 9)) { nuno.t.position = nunoP - o; for (int i = 0; i < 2; i++) { var h = i == 0 ? kure : aoi; tsuka[i * 2] = h.Hand(true); tsuka[i * 2 + 1] = h.Hand(false); if (Vector3.Dot(tsuka[i * 2] - tsuka[i * 2 + 1], nuno.t.right) > 0) { var w = tsuka[i * 2]; tsuka[i * 2] = tsuka[i * 2 + 1]; tsuka[i * 2 + 1] = w; } } nuno.hiku = t.hiku; nuno.brake = t.brake; nuno.tatami = t.tatami; nuno.Tick(dt, tsuka, c); } fx.Tick(this, dt, c); { float mk = b == B.Owari ? Mathf.SmoothStep(0, 1, (owariT - 1.5f) / 7) : 0; k.tomoK = 1 + 1.7f * mk; Shader.SetGlobalVector("_Miokuri", new Vector4(1 + 2.2f * mk, 0, 0, 0)); if (mk > 0) Look.glow += 0.30f * mk; }
            { var q = Ku(-350, -58); float y = Mathf.InverseLerp(0.10f, 0.42f, Tenki.yoru); Shader.SetGlobalVector("_TouK", new Vector4(q.x, q.z, 240, (c.transform.position + o - q).sqrMagnitude < 8.1e7f ? 5200 * y * (0.2f + 0.8f * k.aka.Aru(q.x, q.z)) : 0)); }      // 駐機場の照明塔
            { float dm = new Vector2(c.transform.position.x + o.x - MATO.x, c.transform.position.z + o.z - MATO.z).magnitude; Shader.SetGlobalVector("_Cho", new Vector4(MATO.x, fx.choY, MATO.z, dm < 1600 ? 1.25f * Tenki.yoru : 0)); float dh = Mathf.Abs(new Vector2(kpos[0].x - MATO.x, kpos[0].z - MATO.z).magnitude - 14); Tenki.cho = b >= B.Chaku ? Mathf.Clamp01(1.15f - dh / 15) : 0; } { bool at = b >= B.Chaku, ka = b == B.Kikyu && ba != "k8"; for (int i = 0; i < 2; i++) ashi[i] = new Vector4(kpos[i].x, kpos[i].z, ka ? 0.26f : 0.46f, at ? 0.62f * Mathf.Clamp01(bt * 2 + (b == B.Owari ? 1 : 0)) : ka ? 0.55f : 0); Shader.SetGlobalVectorArray("_Ashi", ashi); }
        }
        readonly Vector3[] kpos = new Vector3[2]; readonly Vector4[] ashi = new Vector4[2]; Vector3 nunoP; public Vector3 Kure { get { return kpos[0]; } } public Vector3 Ao { get { return kpos[1]; } }

        void Fune(float dt) { Tenki.hi = 13.5f; kikyu.localPosition = KIKYU + new Vector3(Mathf.Sin(Tenki.t * 0.2f) * 0.5f, Mathf.Sin(Tenki.t * 0.43f) * 0.35f, 0); }
        void Ochiru(Te te, float dt)
        {
            var f = t.Mae; var r = new Vector3(f.z, 0, -f.x); t.yaw += te.x * 0.12f * dt; var want = f * (22 + te.y * 15) + r * (te.x * 46) + Vector3.down * (te.tatamu ? 106 : 80); ochiV += (want - ochiV) * Mathf.Min(1, dt * 2.6f); t.p += ochiV * dt; t.bank = Mathf.Lerp(t.bank, te.x * 0.5f, dt * 5); t.agl = t.p.y - k.ch.Takasa(t.p.x, t.p.z);
            for (int i = 0; i < SHIZUKU; i++) if (!totta[i] && (tama[i] - t.p).sqrMagnitude < 13 * 13) { totta[i] = true; shizuku++; Koto("shizuku " + shizuku); fx.Hana(tama[i], 14); } else if (!totta[i] && tama[i].y - t.p.y < 40) tama[i] += (t.p - tama[i]) * Mathf.Min(1, dt * Mathf.Clamp01(1 - (tama[i] - t.p).magnitude / 34) * 6);
            if (t.p.y < tama[SHIZUKU - 1].y - 50) Hiraku();
        }
        public bool Tama(int i, out Vector3 p) { p = tama[i]; return !totta[i]; }

        void Tobu(Te te, float dt)
        {
            tobuT += dt; jikan += dt; var q = KuI(t.p); float d = new Vector2(t.p.x - MATO.x, t.p.z - MATO.z).magnitude; t.chikai = Mathf.MoveTowards(t.chikai, b == B.Oriru ? Mathf.Clamp01((2600 - d) / 1700) : 0, dt * 0.5f); t.orireru = b == B.Oriru && Mathf.Abs(q.x) < 420 && Mathf.Abs(q.y) < 1230; { float mk = Mathf.Abs(Mathf.DeltaAngle(t.yaw * Mathf.Rad2Deg, Mathf.Atan2(MATO.x - t.p.x, MATO.z - t.p.z) * Mathf.Rad2Deg)) * Mathf.Deg2Rad, michi = d + mk * 40, hh = t.p.y - 4.5f; t.yudo = b != B.Oriru ? -1 : t.p.y < 8 ? 2.6f : Mathf.Clamp(hh / Mathf.Max(0.5f, michi / Mathf.Max(25, t.v)) * (1 + te.y * 0.35f), 2.0f, 15); } t.Tick(dt, te.x, te.y, te.tatamu);
            if (b == B.Tobu && d < 4200 && t.p.y < 1500 && tobuT > 20) { Kae(B.Oriru); } else if (b == B.Oriru && d > 6000) Kae(B.Tobu);
            // 日は、時と、北へ進んだ分で沈む。着くころに、ちょうど夜になる
            float u = Mathf.Max(tobuT / 600, Mathf.Clamp01((t.p.z - 21500) / 27000) * 0.92f), h = Mathf.Lerp(13.5f, -2.6f, Mathf.Pow(Mathf.Clamp01(u), 0.92f)); if (b == B.Oriru) h = Mathf.Min(Tenki.hi, Mathf.Lerp(-3.0f, -5.5f, t.chikai)); Tenki.hi = Mathf.MoveTowards(Tenki.hi, Mathf.Min(h, Tenki.hi), dt * 0.45f);
            // 低く飛ぶほど、灯りがともる
            fude = 1 - Mathf.SmoothStep(0, 1, (t.agl - 330) / 560); if (fude > 0.01f) { float r = (540 + 16 * shizuku) * (1 + 0.38f * (1 - t.tatami)); float sk = 260 + Mathf.Min(560, t.agl * 0.95f); k.aka.Fude(t.p.x + t.Mae.x * sk, t.p.z + t.Mae.z * sk, r, fude * dt * Mathf.Lerp(1.5f, 4.0f, t.tatami)); }
            for (int i = 0; i < NAGAME.Length; i++) if ((nagameM >> i & 1) == 0 && new Vector2(t.p.x - NAGAME[i].p.x, t.p.z - NAGAME[i].p.z).magnitude < NAGAME[i].r) { nagameM |= 1 << i; Koto("nagame " + i + " " + NAGAME[i].na); }
            if (te.fueJ && fueMa <= 0) { fueP = t.p; fueT = 0; fueMa = 2.6f; fuki = true; Koto("fue"); } fueMa -= dt; if (t.kazeT > 4.1f) Koto("kaze");
            if (t.orireru && t.p.y - k.ch.Takasa(t.p.x, t.p.z) < 1.35f) { chakuD = d; tomottaC = tomotta; muraC = 0; foreach (var o in muraOk) if (o) muraC++; chakuV = -t.vy; chakuP = t.p; chakuP.y = Mathf.Max(3.9f, k.ch.Takasa(t.p.x, t.p.z)); chakuYaw = t.yaw; Kae(B.Chaku); Koto("chaku " + (int)d); kure.Play("land", 0.1f); aoi.Play("land", 0.1f); }
        }
        void Fue(float dt) { fueT += dt; if (b != B.Owari && b != B.Dai) { k.nami[0] = new Vector4(fueP.x, fueP.z, fueT * 1500, fueT < 6 ? 1.1f * (1 - fueT / 6) : 0); } }
        public void Miokuri() { Kae(B.Owari); Ba("e5"); owariT = 0; } float owariT;
        void Chaku(float dt)
        {
            nuno.neru = Mathf.Min(1, nuno.neru + dt * 0.62f); nuno.hiku = 0; Tenki.hi = Mathf.MoveTowards(Tenki.hi, b == B.Owari ? -8.2f : -5.8f, dt * 0.25f); if (kure.Done && ba == "") { kure.Play("relief", 0.3f); aoi.Play("relief", 0.3f); }
            if (b == B.Owari) { owariT += dt; if (owariT > 1.5f) for (int i = 0; i < 2; i++) k.aka.Fude(KUKO.x - (owariT - 1.5f) * 2600, KUKO.z - (owariT - 1.5f) * 2000, 9000, dt * 1.2f); if (owariT > 11) k.aka.Fude(33000, 33000, 60000, dt * 0.35f); for (int i = 0; i < 4; i++) { float s = owariT - 3.0f - i * 2.1f; k.nami[i] = new Vector4(KUKO.x, KUKO.z, Mathf.Max(0, s) * 6200, s > 0 ? 1.5f * Mathf.Exp(-s * 0.10f) : 0); } }
        }

        // ---------- 二人の置き方 ----------
        void Oku(float dt)
        {
            Transform a = kure.transform, c = aoi.transform; if (b == B.Kikyu) { kure.floating = aoi.floating = false; var o = kikyu.localPosition; if (ba == "k8") { float s = Mathf.Clamp01(baT / 0.7f), j = Mathf.Max(0, baT - 0.7f); kpos[0] = o + new Vector3(-0.35f, 0, 0) + new Vector3(0, 1.1f * s * s + 2 * j - 6.5f * j * j, 0.2f + s * 1.1f + j * 5); kpos[1] = o + new Vector3(0.42f, 0, 0) + new Vector3(0, 1.1f * s * s + 2 * j - 6.5f * j * j, 0.05f + s * 1.1f + j * 5); a.localRotation = c.localRotation = Quaternion.Euler(j * 40, 0, 0); } else { bool mu = ba == "k7"; kpos[0] = o + new Vector3(mu ? -0.42f : -0.45f, 0, 0.30f); kpos[1] = o + new Vector3(mu ? 0.42f : 0.45f, 0, 0.26f); a.localRotation = Quaternion.Euler(0, mu ? 90 : ba == "k4" ? 35 : 12, 0); c.localRotation = Quaternion.Euler(0, mu ? -90 : ba == "k3" ? -40 : -10, 0); } return; }
            if (b == B.Chaku || b == B.Owari) { kure.floating = aoi.floating = false; float s = Mathf.Clamp01(bt / 1.2f); if (b == B.Owari) s = 1; s = 1 - (1 - s) * (1 - s); var f = new Vector3(Mathf.Sin(chakuYaw), 0, Mathf.Cos(chakuYaw)); var r = new Vector3(f.z, 0, -f.x); var p = chakuP + f * (s * 3.2f); float muki = chakuYaw * Mathf.Rad2Deg; if (ba != "") { var w = MATO - p; muki = ba == "e1" || ba == "e2" || ba == "e3" ? Mathf.Atan2(w.x, w.z) * Mathf.Rad2Deg : 235; } var rr = Quaternion.Euler(0, muki, 0) * Vector3.right; if (ba == "") rr = r; kpos[0] = p - rr * 0.48f; kpos[1] = p + rr * 0.48f; a.localRotation = Quaternion.Euler(0, muki + 6, 0); c.localRotation = Quaternion.Euler(0, muki - 6, 0); float ne = Mathf.SmoothStep(0, 1, nuno.neru); nunoP = chakuP + f * (Mathf.Min(s, 1) * 3.2f * (1 - ne) - 2.4f * ne); nuno.t.localRotation = Quaternion.Euler(0, chakuYaw * Mathf.Rad2Deg, 0); { var wh = MATO - p; wh.y = 0; var hp = p + (wh.magnitude < 1 ? f : wh.normalized) * 11; if (ba == "") hp = HONO; hp.y = Mathf.Max(3.9f, k.ch.Takasa(hp.x, hp.z)); honoka.localPosition = hp; var m = p - hp; honoka.localRotation = Quaternion.Euler(0, Mathf.Atan2(m.x, m.z) * Mathf.Rad2Deg + 180 + Mathf.Sin(Tenki.t * 2.4f) * 7, Mathf.Sin(Tenki.t * 2.4f) * 1.2f); } return; }
            if (b == B.Ochiru) { kure.floating = aoi.floating = true; float y = t.yaw * Mathf.Rad2Deg; var q = Quaternion.Euler(0, y, 0) * Quaternion.Euler(62, 0, 0) * Quaternion.Euler(0, -t.bank * 60, 0); var yo = Quaternion.Euler(0, y, 0); kpos[0] = t.p + yo * new Vector3(-0.95f, Mathf.Sin(Tenki.t * 1.9f) * 0.12f, 0.25f); kpos[1] = t.p + yo * new Vector3(0.95f, Mathf.Sin(Tenki.t * 1.6f + 1) * 0.12f, -0.1f); a.localRotation = q * Quaternion.Euler(0, 0, 5); c.localRotation = q * Quaternion.Euler(0, 0, -5); return; }
            if (b == B.Dai) return; kure.floating = aoi.floating = true; { var q = Quaternion.Euler(0, t.yaw * Mathf.Rad2Deg, 0) * Quaternion.Euler(-t.tate * 30 + t.tatami * 30, 0, 0) * Quaternion.Euler(0, 0, -t.bank * Mathf.Rad2Deg); nuno.t.localRotation = q; nunoP = t.p; float yu = Mathf.Sin(Tenki.t * 1.3f) * 4; kpos[0] = t.p + q * new Vector3(-0.52f, 0.02f, 0.10f + 0.22f * t.tatami); kpos[1] = t.p + q * new Vector3(0.52f, 0, 0.10f - 0.10f * t.tatami); float mae = t.tatami * 34 + 7; a.localRotation = q * Quaternion.Euler(mae + yu, 0, 3); c.localRotation = q * Quaternion.Euler(mae - yu * 0.8f, 0, -3); var lo = new Vector2(t.hiku * 0.6f, -0.10f); kure.look = Vector2.Lerp(kure.look, lo, dt * 4); aoi.look = Vector2.Lerp(aoi.look, lo, dt * 3.2f); }
        }

        // ---------- 提灯の輪 ----------
        static Mesh Chochin()
        {
            var g = new Kata(); Color32 take = Kata.C(0.46f, 0.38f, 0.24f), kuro = Kata.C(0.07f, 0.06f, 0.06f), kami = Kata.C(1, 0.66f, 0.30f, 0.45f); const int S = 10, D = 8;
            void Bo(Vector3 a, Vector3 b, float w, Color32 c) { var d = (b - a).normalized; var s = Vector3.Cross(d, Mathf.Abs(d.y) > 0.8f ? Vector3.forward : Vector3.up).normalized * w; var t = Vector3.Cross(d, s).normalized * w; g.Men(a - s, b - s, b + t, a + t, c); g.Men(a + t, b + t, b + s, a + s, c); g.Men(a + s, b + s, b - t, a - t, c); g.Men(a - t, b - t, b - s, a - s, c); }
            void Wa(Vector3 o, float r0, float y0, float r1, float y1, Color32 c, float v0, float v1) { int q = g.nv; for (int i = 0; i <= S; i++) { float a = i * 6.28318f / S; var n = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var nn = Kata.N(n); g.Add(o + n * r0 + Vector3.up * y0, nn, c, i / (float)S, v0); g.Add(o + n * r1 + Vector3.up * y1, nn, c, i / (float)S, v1); } for (int i = 0; i < S; i++) { int p = q + i * 2; g.Quad(p, p + 1, p + 3, p + 2); } }
            for (int i = 0; i < 24; i++) { float a = i * 0.2618f; var f = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var o = f * 14 + Vector3.up * 0.69f; var b = f * 14.24f; Bo(b + Vector3.down * 0.2f, b + Vector3.up * 1.26f, 0.013f, take); Bo(b + Vector3.up * 1.20f, f * 13.96f + Vector3.up * 1.17f, 0.008f, take); Bo(f * 14 + Vector3.up * 1.17f, f * 14 + Vector3.up * 1.05f, 0.003f, kuro); Wa(o, 0.070f, 0.000f, 0.075f, 0.022f, kuro, 0, 0); Wa(o, 0.075f, 0.338f, 0.070f, 0.360f, kuro, 0, 0); for (int j = 0; j < D; j++) { float R1(int z) { float t = z / (float)D * 2 - 1; return 0.072f + 0.068f * Mathf.Pow(1 - t * t, 0.55f); } Wa(o, R1(j), 0.022f + 0.316f * j / D, R1(j + 1), 0.022f + 0.316f * (j + 1) / D, kami, j / (float)D, (j + 1) / (float)D); } }
            return g.Make("chochin", new Bounds(Vector3.up, new Vector3(32, 4, 32)));
        }

        // ---------- カメラ ----------
        void Kamera(float dt, Te te, bool sugu)
        {
            kKata = 0; near = 1; var o = b == B.Kikyu ? kikyu.localPosition : Vector3.zero; if (b == B.Dai) { float a = 0.25f + baT * 0.010f; kp = new Vector3(17500 - 2200 * Mathf.Sin(a), 1500, 15500); kl = kp + new Vector3(Mathf.Sin(a + 0.16f), -0.085f, Mathf.Cos(a + 0.16f)) * 1000; fov = 58; return; }
            void Ka(Vector3 p, Vector3 l, float f, float n = 0.15f) { kp = p; kl = l; fov = f; near = n; } float e = Mathf.SmoothStep(0, 1, baT / 9);
            if (b == B.Kikyu) { switch (ba) { case "k1": { float a = 2.9f + baT * 0.035f; Ka(o + new Vector3(Mathf.Sin(a) * 62, 16 - e * 9, Mathf.Cos(a) * 62), o + new Vector3(0, 7, 0), 52, 1); break; } case "k2": Ka(o + new Vector3(1.5f - e * 0.3f, 1.75f, -2.5f), o + new Vector3(-0.6f, 0.2f, 8), 56, 0.2f); break; case "k3": Ka(o + new Vector3(0.25f + e * 0.08f, 1.50f, 2.15f), o + new Vector3(-0.42f, 1.24f, 0.3f), 34); break; case "k4": Ka(o + new Vector3(-0.22f - e * 0.08f, 1.50f, 2.15f), o + new Vector3(0.42f, 1.22f, 0.26f), 34); break; case "k5": Ka(o + new Vector3(-1.2f, 2.4f, -1.5f), o + new Vector3(1.5f + e, -6, 9), 62, 0.2f); break; case "k6": Ka(o + new Vector3(0.1f, 1.45f, 3.5f - e * 0.4f), o + new Vector3(0, 1.10f, 0), 40); break; case "k7": Ka(o + new Vector3(0, 1.35f, 2.5f - e * 0.3f), o + new Vector3(0, 1.08f, 0.25f), 42); break; default: Ka(o + new Vector3(4.6f, 2.2f + baT * 0.3f, 4.4f), (kpos[0] + kpos[1]) * 0.5f + new Vector3(0, 0.7f, 0), 56, 0.2f); break; } kl += new Vector3(Mathf.Sin(Tenki.t * 0.7f), Mathf.Sin(Tenki.t * 0.9f), 0) * 0.01f; return; }
            if (b == B.Chaku || b == B.Owari) { var c = (kpos[0] + kpos[1]) * 0.5f; var w = MATO - c; w.y = 0; if (w.magnitude < 3) w = new Vector3(0, 0, 3); var f = w.normalized; var r = new Vector3(f.z, 0, -f.x); switch (ba) { case "": { var g = new Vector3(Mathf.Sin(chakuYaw), 0, Mathf.Cos(chakuYaw)); var p = c - g * (7.5f - Mathf.Min(2, bt * 0.4f)) + new Vector3(g.z, 0, -g.x) * 2.6f + Vector3.up * 2.3f; Ka(Vector3.Lerp(p, kp, Mathf.Exp(-dt * 3)), c + Vector3.up * 1.0f, 52, 0.25f); break; } case "e1": Ka(c + f * 3.1f + r * (0.8f - e * 0.3f) + Vector3.up * 1.45f, c + Vector3.up * 1.05f, 40); break; case "e2": Ka(c - f * 3.6f + r * 1.3f + Vector3.up * 1.7f, c + f * 14 + Vector3.up * 0.9f, 46, 0.2f); break; case "e3": Ka(c + f * 2.6f - r * 0.5f + Vector3.up * 1.35f, c + Vector3.up * 1.18f, 32); break; case "e4": Ka(c + new Vector3(3.6f, 1.5f, 3.0f), c + new Vector3(-14, 2.4f, -12), 52, 0.2f); break; default: { float u = Mathf.Max(0, baT - 1.2f), v = Mathf.SmoothStep(0, 1, u / 17); var s = c + new Vector3(3.6f, 1.5f, 3.0f); Ka(s + new Vector3(700 * v, 2100 * v * v + 140 * v, 1100 * v), Vector3.Lerp(c + new Vector3(-14, 2.4f, -12), new Vector3(34000, -2400, 31000), Mathf.SmoothStep(0, 1, u / 11)), Mathf.Lerp(52, 60, v), Mathf.Lerp(0.2f, 1, v * 20)); break; } } return; }
            if (b == B.Ochiru) { var f = t.Mae; var p = t.p - f * 6.6f + Vector3.up * 7.2f; float q = sugu ? 1 : 1 - Mathf.Exp(-dt * 5); kp = Vector3.Lerp(kp + ochiV * dt, p, q); kl = t.p + f * 5.5f + Vector3.down * 3.5f; fov = Mathf.Lerp(fov, 68, dt * 2); near = 0.4f; return; }
            {
                kYaw += Mathf.DeltaAngle(kYaw * Mathf.Rad2Deg, t.yaw * Mathf.Rad2Deg) * Mathf.Deg2Rad * (sugu ? 1 : Mathf.Min(1, dt * 2.6f)); float ya = kYaw + kx, sa = Mathf.Clamp01((t.v - 130) / 170), chi = t.chikai, L = Mathf.Lerp(10.4f, 12.6f, sa) - chi * 2.2f, el = Mathf.Lerp(0.10f, 0.34f, t.tatami) + ky + chi * 0.06f - Mathf.Clamp(t.tate, -0.3f, 0.3f) * 0.55f; var d = new Vector3(Mathf.Sin(ya) * Mathf.Cos(el), -Mathf.Sin(el), Mathf.Cos(ya) * Mathf.Cos(el)); var at = t.p + Vector3.up * 2.3f; var p = at - d * L; float y0 = k.ch.Takasa(p.x, p.z) + 2.2f; if (p.y < y0) p.y = y0; kp = p; kl = at + d * 30 + Vector3.up * Mathf.Lerp(0.4f, -2.5f, t.tatami); float fw = Mathf.Lerp(62, 76, sa) - chi * 4; fov = sugu ? fw : Mathf.Lerp(fov, fw, dt * 2.2f); kKata = -t.bank * Mathf.Rad2Deg * 0.16f; near = 0.8f;
            }
        }
    }
}
