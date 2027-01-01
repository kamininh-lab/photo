using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>
    /// 腹の中の機関室（問二）。巨人の骨とは別の、動かない部屋として、世界のまん中に置く（中にいる間だけ、当たる・見える）。
    /// 手前の床（眠る機兵）→ 炉の谷（二点で線）→ 熱い線と二つの錠（直角に曲げる）→ はずみ車（回る三点）
    /// </summary>
    public sealed class Kikan
    {
        public sealed class Bu { public string name; public int bone; public int f; public Kata k; public bool kesu; }
        public readonly List<Bu> bu = new List<Bu>(); readonly Atari a; readonly Sekai w; public float time;
        // 場所の決まり（m）。y は、手前の床が 0、奥の床が -1.5
        public const float OKU = -1.5f, TANI0 = 15.5f, TANI1 = 35, MON = 52, OWARI = 76, SENKO_Z = 44, SENKO_Y = OKU + 1.2f, KABE_X = 9.4f; public static readonly V3 IRI = new V3(0, 0, 1.6f), KUI0 = new V3(0, 3.5f, 13.2f), KUI1 = new V3(0, 1.75f, 37.6f), JIKU = new V3(0, 5.0f, 69.0f), RO = new V3(0, -11, 25), YUNOMI = new V3(7.35f, 1.23f, 5.2f), KEIKI = new V3(-9.75f, 2.1f, 39.4f);
        /// <summary>はずみ車の前の柵</summary>
        public const float SAKU_Z = 68.0f; public void Tome(Otoko o) { if (o.p.z > SAKU_Z) { o.p.z = SAKU_Z; if (o.v.z > 0) o.v.z = 0; } }
        public static readonly float[] JOU_X = { -5.2f, 5.2f };
        /// <summary>動く台：もんの左右、昇り台の左右、ピストンの左右、はずみ車</summary>
        public readonly Atari.Dai monL, monR, daiL, daiR, pisL, pisR, kuruma; readonly int bMonL, bMonR, bDaiL, bDaiR, bPisL, bPisR, bKuruma;
        /// <summary>もんのひらき 0〜1。錠のたまり 0〜1。熱い線：出ている・さえぎられた所・曲がった先</summary>
        public float mon, monTo; public readonly float[] jou = new float[2]; public bool senko, magari; public V3 magariP, magariQ; public int magariJou = -1; public float senkoT; public Kyusho jiku; public float ro = 1, mawari = 1;
        /// <summary>蒸気の穴。t は、くりかえしの中の秒。JOUKI 秒でひとまわり、はじめの YOKOKU 秒は予告</summary>
        public struct Ana { public V3 p; public float t; } public readonly Ana[] ana = { new Ana { p = new V3(-3.4f, OKU, 57.5f), t = 0 }, new Ana { p = new V3(3.4f, OKU, 60), t = 2.1f }, new Ana { p = new V3(0, OKU, 63.5f), t = 4.0f } }; public const float JOUKI = 6.4f, YOKOKU = 1.1f, FUKI = 1.5f; public bool fuku = true;
        /// <summary>この穴の、いまの勢い（0 = なし、0〜0.2 = 予告、1 = 噴いている）</summary>
        public float Ikioi(int i) { float t = ana[i].t; return !fuku ? 0 : t < YOKOKU ? 0.2f * t / YOKOKU : t < YOKOKU + FUKI ? 1 : 0; }

        // ---------- 塗り ----------
        static void Ko(Kata k, C4 c, float kind, float seed, float glow = 0) { k.color = c; k.kind = new V3(kind, glow, seed); k.edge = 9; }
        static void Tetsu(Kata k, float seed) { Ko(k, new C4(0.26f, 0.20f, 0.27f), 0, seed); } static void Kikai(Kata k, float seed) { Ko(k, new C4(0.115f, 0.085f, 0.135f), 1, seed); } static void Gin(Kata k, float s = 0.5f) { Ko(k, new C4(0.46f, 0.41f, 0.50f), 2, s); } static void Kane(Kata k, float s = 0.3f) { Ko(k, new C4(0.78f, 0.56f, 0.28f), 9, s); }
        static void Hi(Kata k, C4 c, float g = 1) { Ko(k, c, 4, 0, g); } public static readonly C4 KURE = new C4(1.0f, 0.18f, 0.40f), DAIDAI = new C4(1.0f, 0.42f, 0.16f), AKARI = new C4(1.0f, 0.72f, 0.42f);
        static V3 V(float x, float y, float z) { return new V3(x, y, z); }

        /// <summary>胴の内がわの、断面の輪。g = 角（0 が上、右まわり）、off = 内へよせる長さ</summary>
        static V3 Wa(float g, float z, float off = 0) { float s = MathF.Sin(g), c = MathF.Cos(g), rx = 11.4f - off, ry = 13.2f - off; float k = MathF.Pow(MathF.Pow(MathF.Abs(s / rx), 2.7f) + MathF.Pow(MathF.Abs(c / ry), 2.7f), -1 / 2.7f); return new V3(s * k, 4.2f + c * k, z); }

        public Kikan(Sekai w)
        {
            this.w = w; a = w.a; int ji = Atari.JI; bMonL = a.DaiTasu(out monL); bMonR = a.DaiTasu(out monR); bDaiL = a.DaiTasu(out daiL); bDaiR = a.DaiTasu(out daiR); bPisL = a.DaiTasu(out pisL); bPisR = a.DaiTasu(out pisR); bKuruma = a.DaiTasu(out kuruma);
            const int K = Atari.KABE; Tsukuru("胴の内がわ", ji, K, Do); Tsukuru("あばら", ji, 0, Abara); Tsukuru("手前の床", ji, K, Yuka0); Tsukuru("奥の床", ji, K, Yuka1); Tsukuru("つきあたり", ji, K, Tsukiatari); Tsukuru("くいの門", ji, K, Kuimon); Tsukuru("炉", ji, 0, Ro); Tsukuru("こわれた橋", ji, K, Hashi); Tsukuru("機兵の寝台", ji, K, Shindai); Tsukuru("机と湯のみ", ji, K, Tsukue); Tsukuru("しきりの壁", ji, K, Shikiri); Tsukuru("熱い線の口", ji, 0, Kuchi); Tsukuru("管", ji, 0, Kan); Tsukuru("計器", ji, 0, Keiki); Tsukuru("つり鎖と灯", ji, 0, Akari); Tsukuru("はずみ車の台", ji, K, Kurumadai); Tsukuru("蒸気の穴", ji, 0, Anaita); Tsukuru("立つ所の印", ji, 0, Shirushi); bu[bu.Count - 1].kesu = true;
            Tsukuru("もん_左", bMonL, K, k => Tobira(k, -1)); Tsukuru("もん_右", bMonR, K, k => Tobira(k, 1)); Tsukuru("昇り台_左", bDaiL, K, Noboridai); Tsukuru("昇り台_右", bDaiR, K, Noboridai); Tsukuru("ピストン_左", bPisL, 0, Piston); Tsukuru("ピストン_右", bPisR, 0, Piston); Tsukuru("はずみ車", bKuruma, 0, Kuruma);
            jiku = new Kyusho(a, "kikan", JIKU, -V3.fwd, 3.6f, 1.75f).Tasu(0).Tasu(120).Tasu(240); jiku.mawaru = 0.62f; jiku.todoku = 5.8f; Modosu();
        }
        void Tsukuru(string name, int bone, int f, Action<Kata> g) { var k = new Kata(); g(k); k.Finish(40); bu.Add(new Bu { name = name, bone = bone, f = f, k = k }); if (f == 0) return; var c = new Kata { ata = true }; g(c); if (c.t.Count > 0) { c.Finish(70); a.Tasu(bone, Atari.NAKA, V3.zero, (c, f, 0)); } }

        // ---------- 形 ----------
        void Do(Kata k)
        {
            Kikai(k, 0.31f); int fr = k.t.Count; k.Patch(k.ata ? 16 : 28, k.ata ? 6 : 26, (u, v) => Wa(u * Mt.TAU, Mt.Lerp(-3.2f, OWARI + 0.4f, v)), V(0, 4, 36), 74, 79); k.Turn(fr);
            foreach (float z in new[] { -3.0f, OWARI }) { bool mae = z < 0; Kikai(k, mae ? 0.7f : 0.2f); int f2 = k.t.Count, c = k.Point(V(0, 4.2f, z), 12, 12), b = k.p.Count; for (int i = 0; i <= 24; i++) { var q = Wa(i / 24f * Mt.TAU, z); k.Point(q, q.x + 12, q.y + 8); } for (int i = 0; i < 24; i++) k.Tri(c, b + i, b + i + 1); k.Outward(f2, V(0, 4, mae ? -20 : 100)); }
        }
        void Abara(Kata k)
        {
            for (int i = 0; i < 13; i++) { float z = 1.5f + i * 6; Tetsu(k, 0.1f + i * 0.07f); var q = new V3[25]; for (int j = 0; j <= 24; j++) q[j] = Wa(j / 24f * Mt.TAU, z, 0.35f); int fr = k.t.Count, b = k.p.Count; for (int j = 0; j <= 24; j++) { float g = j / 24f * Mt.TAU; k.edge = 0; k.Point(Wa(g, z - 0.62f, -0.1f), j * 3, 0); k.edge = 0.3f; k.Point(Wa(g, z - 0.50f, 0.75f), j * 3, 0.9f); k.edge = 0.3f; k.Point(Wa(g, z + 0.50f, 0.75f), j * 3, 1.9f); k.edge = 0; k.Point(Wa(g, z + 0.62f, -0.1f), j * 3, 2.8f); } for (int j = 0; j < 24; j++) for (int m = 0; m < 3; m++) { int p = b + j * 4 + m; k.Quad(p, p + 1, p + 5, p + 4); } k.edge = 9; var t0 = k.p[k.t[fr]]; var n = V3.Cross(k.p[k.t[fr + 1]] - t0, k.p[k.t[fr + 2]] - t0); if (n.z > 0) k.Turn(fr); }
        }
        static void Ita(Kata k, float x0, float x1, float y, float z0, float z1, float seed, bool fuchi0, bool fuchi1)
        {
            if (k.ata) { k.Box(V((x0 + x1) / 2, y - 0.35f, (z0 + z1) / 2), V((x1 - x0) / 2, 0.35f, (z1 - z0) / 2), Q4.id); return; } Tetsu(k, seed); int nx = 4, nz = Math.Max(2, (int)((z1 - z0) / 5)); float wx = (x1 - x0) / nx, wz = (z1 - z0) / nz; for (int i = 0; i < nx; i++) for (int j = 0; j < nz; j++) { Tetsu(k, seed + i * 0.13f + j * 0.29f); k.color = k.color * (((i + j) & 1) == 0 ? 0.92f : 1.06f); k.Ita((u, v) => V(x0 + wx * (i + 0.03f + 0.94f * u), y - 0.06f, z0 + wz * (j + 0.03f + 0.94f * v)), V((x0 + x1) / 2, y - 30, (z0 + z1) / 2), 1, 1, 0.05f, 0.16f, 0.012f, 0, new C4(0.36f, 0.30f, 0.37f)); } Kikai(k, seed); k.Box(V((x0 + x1) / 2, y - 0.40f, (z0 + z1) / 2), V((x1 - x0) / 2, 0.30f, (z1 - z0) / 2 - 0.02f), Q4.id);
            Kane(k); if (fuchi0) k.Box(V((x0 + x1) / 2, y - 0.16f, z0), V((x1 - x0) / 2, 0.19f, 0.16f), Q4.id, 0.05f); if (fuchi1) k.Box(V((x0 + x1) / 2, y - 0.16f, z1), V((x1 - x0) / 2, 0.19f, 0.16f), Q4.id, 0.05f);
        }
        void Yuka0(Kata k)
        {
            Ita(k, -11, 11, 0, -3, TANI0, 0.2f, false, true); if (!k.ata) { Gin(k); for (int s = -1; s <= 1; s += 2) k.Box(V(s * 1.45f, 0.03f, 1.6f), V(0.13f, 0.06f, 1.5f), Q4.id, 0.03f); k.Box(V(0, 0.03f, 0.15f), V(1.58f, 0.06f, 0.13f), Q4.id, 0.03f); k.Box(V(0, 0.03f, 3.05f), V(1.58f, 0.06f, 0.13f), Q4.id, 0.03f); Kikai(k, 0.9f); k.Box(V(0, 0.0f, 1.6f), V(1.4f, 0.03f, 1.4f), Q4.id); }
            // 床の下の壁（谷から見える）
            Kikai(k, 0.55f); k.Box(V(0, -8.4f, TANI0 - 0.9f), V(11.2f, 7.8f, 0.4f), Q4.id); if (!k.ata) { Tetsu(k, 0.4f); for (int i = -2; i <= 2; i++) k.Box(V(i * 4.4f, -7.5f, TANI0 - 0.35f), V(0.42f, 7.2f, 0.35f), Q4.id, 0.1f); }
        }
        void Yuka1(Kata k)
        {
            Ita(k, -11, 11, OKU, TANI1, OWARI + 0.2f, 0.6f, true, false); Kikai(k, 0.25f); k.Box(V(0, -9.4f, TANI1 + 0.9f), V(11.2f, 7.2f, 0.4f), Q4.id); if (!k.ata) { Tetsu(k, 0.7f); for (int i = -2; i <= 2; i++) k.Box(V(i * 4.4f, -8.8f, TANI1 + 0.35f), V(0.42f, 6.8f, 0.35f), Q4.id, 0.1f); }
        }
        void Tsukiatari(Kata k)
        {
            if (k.ata) return; Kane(k, 0.8f); for (int r = 0; r < 2; r++) { float R = r == 0 ? 6.6f : 5.7f; var q = new V3[37]; for (int i = 0; i < 37; i++) q[i] = V(MathF.Sin(i / 36f * Mt.TAU) * R, 5.0f + MathF.Cos(i / 36f * Mt.TAU) * R, OWARI - 0.25f); k.Tube(q, x => r == 0 ? 0.20f : 0.09f, 6, 1, false); }
            Ko(k, C4.white, 7, 0, 1); int b = k.p.Count; for (int j = 0; j < 4; j++) { float x = (j & 1) * 2 - 1, y = (j >> 1) * 2 - 1; k.Point(V(x * 5.2f, 5.0f + y * 5.2f, OWARI - 0.3f), x, y); } int f = k.t.Count; k.Quad(b, b + 1, b + 3, b + 2); k.Outward(f, V(0, 5, OWARI + 40));
        }
        static void Hashira(Kata k, V3 p, V3 q, float r, int sides = 8) { k.Tube(new[] { p, q }, x => r, k.ata ? 5 : sides, 1); }
        void Kuimon(Kata k)
        {
            for (int i = 0; i < 2; i++) { var c = i == 0 ? KUI0 : KUI1; float y0 = i == 0 ? 0 : OKU; Tetsu(k, 0.3f + i * 0.2f); for (int s = -1; s <= 1; s += 2) { k.Box(V(s * 2.7f, (y0 + c.y + 0.75f) / 2, c.z), V(0.26f, (c.y + 0.75f - y0) / 2, 0.30f), Q4.id, k.ata ? 0 : 0.08f); if (!k.ata) { Gin(k); k.Box(V(s * 2.7f, y0 + 0.16f, c.z), V(0.46f, 0.16f, 0.5f), Q4.id, 0.06f); Tetsu(k, 0.5f); } } k.Box(V(0, c.y + 0.95f, c.z), V(3.1f, 0.26f, 0.32f), Q4.id, k.ata ? 0 : 0.08f); if (k.ata) continue; Kane(k); var q = new V3[17]; for (int j = 0; j < 17; j++) q[j] = c + V(MathF.Sin(j / 16f * Mt.TAU), MathF.Cos(j / 16f * Mt.TAU), 0) * 0.42f; k.Tube(q, x => 0.085f, 6, 1, false); k.Box(c + V(0, 0.58f, 0), V(0.07f, 0.15f, 0.07f), Q4.id, 0.02f); Hi(k, KURE, 0.8f); k.Box(c, V(0.11f, 0.11f, 0.05f), Q4.Rol(0.785f)); }
        }
        void Ro(Kata k)
        {
            Tetsu(k, 0.15f); int f = k.t.Count; k.Patch(24, 5, (u, v) => { float g = u * Mt.TAU, r = Mt.Lerp(9.4f, 5.4f, MathF.Pow(v, 0.6f)); return RO + V(MathF.Sin(g) * r, Mt.Lerp(0.6f, -2.2f, v), MathF.Cos(g) * r * 0.92f); }, RO + V3.up * 30, 50, 9); Gin(k); var q = new V3[25]; for (int i = 0; i < 25; i++) { float g = i / 24f * Mt.TAU; q[i] = RO + V(MathF.Sin(g) * 9.5f, 0.75f, MathF.Cos(g) * 8.8f); } k.Tube(q, x => 0.32f, 6, 1, false);
            Hi(k, DAIDAI, 1.25f); int b = k.p.Count, c = k.Point(RO + V3.up * -1.9f, 0, 0); for (int i = 0; i <= 24; i++) { float g = i / 24f * Mt.TAU; k.Point(RO + V(MathF.Sin(g) * 7.2f, -1.7f, MathF.Cos(g) * 6.8f), 1, 0); } for (int i = 0; i < 24; i++) k.Tri(c, c + 1 + i, c + 2 + i); k.Outward(k.t.Count - 72, RO - V3.up * 40); Kikai(k, 0.8f); for (int i = -3; i <= 3; i++) { float x = i * 1.9f, l = 6.9f * MathF.Sqrt(MathF.Max(0.05f, 1 - x * x / 60f)); k.Box(RO + V(x, -0.55f, 0), V(0.16f, 0.16f, l), Q4.id); }
            // 炉へ落ちこむ、太い管
            for (int s = -1; s <= 1; s += 2) { Tetsu(k, 0.6f); k.Tube(new[] { V(s * 10.2f, 9, 20.5f), V(s * 9.4f, 1, 21), V(s * 8.4f, -5, 22), V(s * 6.6f, -10.6f, 23) }, x => 0.95f + 0.25f * x, 10, 4); Gin(k); foreach (float t in new[] { 0.25f, 0.55f, 0.85f }) { var c0 = Kata.On(new[] { V(s * 10.2f, 9, 20.5f), V(s * 9.4f, 1, 21), V(s * 8.4f, -5, 22), V(s * 6.6f, -10.6f, 23) }, (int)(t * 3), t * 3 - (int)(t * 3)); var d = V(-s * 0.18f, -1, 0.1f).Unit; k.Tube(new[] { c0 - d * 0.22f, c0 + d * 0.22f }, x => 1.32f + 0.2f * t, 10, 1); } }
        }
        void Hashi(Kata k) { for (int e = 0; e < 2; e++) { float z = e == 0 ? TANI0 : TANI1, s = e == 0 ? 1 : -1, y = e == 0 ? 0 : OKU; Tetsu(k, 0.45f); k.Box(V(-5.2f, y - 0.35f, z + s * 0.95f), V(1.15f, 0.12f, 1.0f), Q4.Pit(s * 0.20f)); if (k.ata) continue; Gin(k); for (int i = -1; i <= 1; i += 2) k.Tube(new[] { V(-5.2f + i * 1.1f, y - 0.2f, z), V(-5.2f + i * 1.15f, y - 0.5f, z + s * 1.6f), V(-5.2f + i * 0.9f, y - 1.9f, z + s * (2.5f + i * 0.3f)) }, x => 0.10f, 5, 3); } }
        public static readonly V3[] NEDOKO = { new V3(-7.4f, 0, 8.4f), new V3(7.4f, 0, 11.2f) };
        void Shindai(Kata k)
        {
            for (int i = 0; i < 2; i++) { var c = NEDOKO[i]; float s = MathF.Sign(c.x); Tetsu(k, 0.35f + i * 0.1f); k.Box(c + V(s * 1.45f, 1.55f, 0), V(0.35f, 1.55f, 1.2f), Q4.id, k.ata ? 0 : 0.12f); k.Box(c + V(s * 1.1f, 3.25f, 0), V(0.85f, 0.18f, 1.3f), Q4.id, k.ata ? 0 : 0.08f); if (k.ata) continue; Gin(k); for (int m = -1; m <= 1; m += 2) k.Tube(new[] { c + V(s * 1.1f, 3.1f, m * 0.9f), c + V(s * 0.75f, 2.4f, m * 0.95f), c + V(s * 0.95f, 1.6f, m * 0.7f) }, x => 0.07f, 5, 3); Hi(k, new C4(0.54f, 1.0f, 0.89f), 0.9f); for (int m = 0; m < 4; m++) k.Box(c + V(s * 1.08f, 0.8f + m * 0.35f, 1.02f), V(0.03f, 0.10f, 0.06f), Q4.id); }
        }
        void Tsukue(Kata k)
        {
            Tetsu(k, 0.8f); k.Box(V(7.6f, 0.98f, 5.0f), V(0.75f, 0.07f, 1.35f), Q4.id, k.ata ? 0 : 0.02f); for (int i = 0; i < 4; i++) k.Box(V(7.6f + ((i & 1) * 2 - 1) * 0.62f, 0.46f, 5.0f + ((i >> 1) * 2 - 1) * 1.2f), V(0.06f, 0.46f, 0.06f), Q4.id); if (k.ata) return; Ko(k, new C4(0.80f, 0.74f, 0.60f), 5, 0.2f); k.Box(V(7.5f, 1.06f, 4.4f), V(0.42f, 0.012f, 0.60f), Q4.Yaw(0.14f)); k.Tube(new[] { V(7.95f, 1.13f, 4.2f), V(7.75f, 1.13f, 5.0f) }, x => 0.06f, 8, 1);
            var c = V(YUNOMI.x, 1.05f, YUNOMI.z); Ko(k, new C4(0.24f, 0.44f, 0.62f), 2, 0.2f); k.Tube(new[] { c, c + V3.up * 0.09f, c + V3.up * 0.19f }, x => 0.075f + 0.02f * x, 12, 2, false); Ko(k, new C4(0.86f, 0.86f, 0.82f), 2, 0.3f); k.Tube(new[] { c + V3.up * 0.185f, c + V3.up * 0.205f }, x => 0.098f, 12, 1, false); Ko(k, new C4(0.42f, 0.55f, 0.20f), 2, 0.1f); k.Tube(new[] { c + V3.up * 0.15f, c + V3.up * 0.16f }, x => 0.088f, 12, 1);
        }
        void Shikiri(Kata k)
        {
            foreach (int s in new[] { -1, 1 }) { Tetsu(k, 0.22f + s * 0.1f); if (k.ata) k.Box(V(s * 6.9f, 5, MON), V(4.7f, 9, 0.4f), Q4.id); else for (int j = 0; j < 4; j++) { float y0 = OKU + j * 3.7f, y1 = y0 + 3.7f; float x0 = 2.2f, x1 = 11.4f; k.Ita((u, v) => V(s * Mt.Lerp(x0, x1, u), Mt.Lerp(y0, y1, v), MON), V(s * 5, y0, MON + 30), 3, 1, 0.38f, 0.34f, 0.07f, 0, new C4(0.40f, 0.34f, 0.42f)); k.Ita((u, v) => V(s * Mt.Lerp(x0, x1, u), Mt.Lerp(y0, y1, v), MON), V(s * 5, y0, MON - 30), 3, 1, 0.38f, 0.34f, 0.07f, 0, new C4(0.40f, 0.34f, 0.42f)); } }
            Tetsu(k, 0.9f); if (k.ata) k.Box(V(0, 9, MON), V(2.3f, 5.6f, 0.4f), Q4.id); else { k.Box(V(0, 9.2f, MON), V(2.3f, 5.8f, 0.4f), Q4.id, 0.08f); Kane(k); foreach (int s in new[] { -1, 1 }) k.Box(V(s * 2.36f, 0.95f, MON - 0.42f), V(0.16f, 2.45f, 0.14f), Q4.id, 0.04f); k.Box(V(0, 3.52f, MON - 0.42f), V(2.52f, 0.16f, 0.14f), Q4.id, 0.04f); }
            if (k.ata) return; foreach (float x in JOU_X) { var c = V(x, SENKO_Y, MON - 0.45f); Kane(k); var q = new V3[17]; for (int j = 0; j < 17; j++) q[j] = c + V(MathF.Sin(j / 16f * Mt.TAU), MathF.Cos(j / 16f * Mt.TAU), 0) * 0.62f; k.Tube(q, u => 0.13f, 6, 1, false); Gin(k); for (int j = 0; j < 6; j++) { float g = j / 6f * Mt.TAU; k.Box(c + V(MathF.Sin(g), MathF.Cos(g), 0) * 0.92f, V(0.09f, 0.16f, 0.07f), Q4.Rol(-g), 0.02f); } Ko(k, new C4(0.12f, 0.07f, 0.12f), 2, 0.1f); k.Tube(new[] { c + V(0, 0, 0.12f), c + V(0, 0, 0.02f) }, u => 0.52f, 14, 1); Kikai(k, 0.4f); k.Tube(new[] { c + V(0, 0.9f, 0.1f), c + V(-MathF.Sign(x) * 0.8f, 2.6f, 0.05f), V(MathF.Sign(x) * 2.6f, 3.4f, MON - 0.4f) }, u => 0.11f, 6, 4); }
        }
        void Tobira(Kata k, int s)
        {
            Tetsu(k, 0.5f + s * 0.1f); if (k.ata) { k.Box(V(s * 1.12f, 0.95f, 0), V(1.12f, 2.45f, 0.24f), Q4.id); return; } foreach (int m in new[] { -1, 1 }) k.Ita((u, v) => V(s * Mt.Lerp(0.02f, 2.24f, u), Mt.Lerp(OKU, 3.4f, v), 0), V(s, 1, m * 30), 2, 3, 0.20f, 0.22f, 0.05f, 0.03f, new C4(0.44f, 0.38f, 0.46f)); Hi(k, KURE, 0.7f); for (int j = 0; j < 3; j++) k.Box(V(s * 0.42f, 0.2f + j * 0.8f, -0.26f), V(0.05f, 0.26f, 0.02f), Q4.Rol(s * 0.5f));
        }
        void Kuchi(Kata k)
        {
            foreach (int s in new[] { -1, 1 }) { var c = V(s * (KABE_X + 0.55f), SENKO_Y, SENKO_Z); Tetsu(k, 0.3f); k.Box(c + V(s * 0.5f, 0.1f, 0), V(0.75f, 1.15f, 1.0f), Q4.id, 0.16f); Kane(k); var q = new V3[17]; for (int j = 0; j < 17; j++) q[j] = c + V(-s * 0.26f, MathF.Cos(j / 16f * Mt.TAU) * 0.40f, MathF.Sin(j / 16f * Mt.TAU) * 0.40f); k.Tube(q, u => 0.09f, 6, 1, false); if (s < 0) { Hi(k, new C4(1, 0.5f, 0.45f), 1.4f); k.Tube(new[] { c + V(0.20f, 0, 0), c + V(0.34f, 0, 0) }, u => 0.26f, 12, 1); } else { Hi(k, DAIDAI, 0.7f); k.Tube(new[] { c + V(-0.30f, 0, 0), c + V(-0.24f, 0, 0) }, u => 0.30f, 12, 1); } Gin(k); for (int m = -1; m <= 1; m += 2) k.Tube(new[] { c + V(s * 0.6f, 1.2f, m * 0.5f), c + V(s * 0.8f, 3.5f, m * 0.7f), c + V(s * 0.5f, 7.5f, m * 0.6f) }, u => 0.13f, 6, 3); }
        }
        void Kan(Kata k)
        {
            for (int s = -1; s <= 1; s += 2) { float[] g = { 1.02f, 1.18f, 1.95f, 0.55f }, r = { 0.34f, 0.20f, 0.42f, 0.26f }; for (int i = 0; i < 4; i++) { if (i == 2) Tetsu(k, 0.2f + i * 0.1f); else if (i == 1) Kane(k, 0.6f); else Gin(k, 0.2f + i * 0.1f); if (i == 1) k.color = k.color * 0.75f; var q = new V3[14]; for (int j = 0; j < 14; j++) { float z = -2.5f + j * 6; q[j] = Wa(s * (g[i] + 0.05f * MathF.Sin(j * 1.7f + i)), z, 0.95f + r[i]); } k.Tube(q, x => r[i], 7, 2, false); Kikai(k, 0.1f); for (int j = 1; j < 13; j += 2) { var c = q[j]; k.Tube(new[] { c - V3.fwd * 0.24f, c + V3.fwd * 0.24f }, x => r[i] + 0.12f, 8, 1); } } }
            // 天井を横切る太い管と、弁
            foreach (float z in new[] { 6f, 27f, 41f, 58f }) { Tetsu(k, z * 0.03f); k.Tube(new[] { V(-10, 10.5f, z), V(-4, 12.6f, z + 1), V(4, 12.4f, z - 1), V(10, 10.2f, z) }, x => 0.55f, 9, 4, false); Kane(k, 0.2f); var c = V(3.2f, 11.6f, z - 0.8f); var q = new V3[13]; for (int j = 0; j < 13; j++) q[j] = c + V(MathF.Sin(j / 12f * Mt.TAU) * 0.6f, 0, MathF.Cos(j / 12f * Mt.TAU) * 0.6f); k.Tube(q, x => 0.07f, 5, 1, false); k.Box(c, V(0.55f, 0.05f, 0.05f), Q4.id); k.Box(c, V(0.05f, 0.05f, 0.55f), Q4.id); k.Tube(new[] { c, c + V3.up * 0.8f }, x => 0.07f, 5, 1); }
        }
        void Keiki(Kata k)
        {
            void Hari(V3 c, float s, float R, float kaku, C4 iro) { var n = V(-s, 0, 0); Kane(k); var q = new V3[21]; for (int j = 0; j < 21; j++) q[j] = c + V(0, MathF.Cos(j / 20f * Mt.TAU) * R, MathF.Sin(j / 20f * Mt.TAU) * R); k.Tube(q, x => R * 0.10f, 6, 1, false); Ko(k, new C4(0.90f, 0.84f, 0.70f), 4, 0, 0.62f); k.Tube(new[] { c + n * -0.10f, c + n * 0.02f }, x => R * 0.95f, 20, 1); Ko(k, new C4(0.10f, 0.06f, 0.10f), 2, 0); for (int j = 0; j < 9; j++) { float g = (-120 + j * 30) * Mt.D2R; k.Box(c + n * 0.045f + V(0, MathF.Cos(g), MathF.Sin(g) * -s) * (R * 0.78f), V(0.015f, R * 0.09f, R * 0.022f), Q4.Pit(-g * s)); } Hi(k, iro, 1); float h = kaku * Mt.D2R; k.Box(c + n * 0.075f + V(0, MathF.Cos(h), MathF.Sin(h) * -s) * (R * 0.34f), V(0.018f, R * 0.44f, R * 0.035f), Q4.Pit(-h * s)); Kane(k); k.Tube(new[] { c, c + n * 0.12f }, x => R * 0.10f, 8, 1); }
            Hari(KEIKI, -1, 0.95f, 158, new C4(1, 0.12f, 0.16f)); Hari(V(-9.9f, 3.6f, 41.6f), -1, 0.55f, 40, KURE); Hari(V(-9.9f, 0.9f, 41.7f), -1, 0.50f, -60, KURE); Hari(V(9.7f, 3.0f, 7.0f), 1, 0.8f, 20, KURE); Hari(V(9.9f, 4.7f, 8.8f), 1, 0.5f, 75, KURE); Hari(V(9.7f, 2.6f, 57.0f), 1, 0.9f, 95, KURE); Hari(V(-9.7f, 3.2f, 59.0f), -1, 0.9f, 60, KURE);
        }
        public static readonly V3[] TOMOSHIBI = { new V3(-3.8f, 6.4f, 7), new V3(4.2f, 6.0f, 40), new V3(-5.4f, 5.6f, 48), new V3(5.6f, 6.4f, 57) };
        void Akari(Kata k)
        {
            foreach (var c in TOMOSHIBI) { Kikai(k, 0.3f); k.Tube(new[] { c + V3.up * 0.5f, V(c.x, 16.6f, c.z) }, x => 0.045f, 4, 1); Tetsu(k, 0.6f); k.Tube(new[] { c + V3.up * 0.55f, c + V3.up * 0.28f, c + V3.up * 0.02f }, x => 0.10f + 0.62f * x, 12, 2, false); Hi(k, AKARI, 1.15f); k.Tube(new[] { c + V3.up * 0.16f, c, c - V3.up * 0.18f }, x => 0.24f * MathF.Sin((0.18f + x * 0.8f) * Mt.PI) + 0.01f, 10, 3); }
            // 鎖とかぎ（炉の谷の上と、奥）
            foreach (var c in new[] { V(-3.6f, 5.2f, 19), V(5.0f, 7.0f, 23), V(-6.0f, 6.0f, 30.5f), V(2.6f, 8.6f, 32), V(-7.2f, 4.5f, 55), V(7.8f, 7.5f, 64) }) { Gin(k, 0.4f); int n = (int)((16.4f - c.y) / 0.46f); for (int i = 0; i < n; i += 1) { var q = c + V3.up * (0.6f + i * 0.46f); k.Box(q, (i & 1) == 0 ? V(0.15f, 0.27f, 0.045f) : V(0.045f, 0.27f, 0.15f), Q4.id); } k.Tube(new[] { c + V3.up * 0.6f, c + V(0.02f, 0.1f, 0), c + V(0.36f, -0.34f, 0), c + V(0.02f, -0.72f, 0), c + V(-0.34f, -0.36f, 0) }, x => 0.11f * (1.15f - 0.75f * x), 6, 3); }
        }
        void Kurumadai(Kata k)
        {
            // はずみ車は、床の溝に半分しずむ。前には立てる床、左右に軸受け
            if (k.ata) { k.Tube(new[] { V(JIKU.x, JIKU.y, JIKU.z + 0.35f), V(JIKU.x, JIKU.y, JIKU.z + 3.0f) }, x => 5.6f, 14, 1); foreach (int s in new[] { -1, 1 }) k.Box(V(s * 8.4f, 3, 66), V(1.3f, 5, 1.3f), Q4.id); return; }
            foreach (int s in new[] { -1, 1 }) { Tetsu(k, 0.4f); k.Box(V(s * 1.9f, 1.4f, JIKU.z + 3.2f), V(0.5f, 3.9f, 0.7f), Q4.Rol(s * 0.30f), 0.12f); Kikai(k, 0.6f); k.Tube(new[] { V(s * 8.4f, OKU, 66), V(s * 8.4f, 4.4f, 66) }, x => 1.35f, 14, 1); Gin(k); foreach (float y in new[] { OKU + 0.2f, 1.2f, 4.2f }) k.Tube(new[] { V(s * 8.4f, y - 0.2f, 66), V(s * 8.4f, y + 0.2f, 66) }, x => 1.55f, 14, 1); Gin(k, 0.7f); foreach (int m in new[] { -1, 1 }) k.Box(V(s * 4.6f + m * 1.95f, 3.2f, 67.4f), V(0.12f, 4.8f, 0.14f), Q4.id, 0.03f); }
            // 車の前の、低い柵（これより先へは、行けない）
            for (int i = -3; i <= 3; i++) { Tetsu(k, 0.3f + i * 0.05f); k.Box(V(i * 2.32f, OKU + 0.55f, SAKU_Z + 0.42f), V(0.075f, 0.56f, 0.075f), Q4.id, 0.02f); Kane(k); k.Box(V(i * 2.32f, OKU + 1.16f, SAKU_Z + 0.42f), V(0.11f, 0.06f, 0.11f), Q4.id, 0.02f); } Gin(k, 0.6f); foreach (float h in new[] { 0.52f, 1.02f }) k.Tube(new[] { V(-7.0f, OKU + h, SAKU_Z + 0.42f), V(7.0f, OKU + h, SAKU_Z + 0.42f) }, x => h > 0.8f ? 0.065f : 0.045f, 6, 1);
            Tetsu(k, 0.75f); k.Tube(new[] { JIKU + V3.fwd * 1.6f, V(0, JIKU.y, OWARI - 0.2f) }, x => 0.85f, 14, 1); Gin(k); k.Tube(new[] { V(0, JIKU.y, JIKU.z + 2.9f), V(0, JIKU.y, JIKU.z + 3.6f) }, x => 1.35f, 14, 1); Kane(k); foreach (int s in new[] { -1, 1 }) k.Box(V(s * 5.6f, OKU + 0.05f, 65.0f), V(0.10f, 0.05f, 1.6f), Q4.id);
        }
        void Anaita(Kata k) { foreach (var h in ana) { Gin(k); var q = new V3[17]; for (int j = 0; j < 17; j++) q[j] = h.p + V(MathF.Sin(j / 16f * Mt.TAU), 0.03f, MathF.Cos(j / 16f * Mt.TAU)) * 0.95f; for (int j = 0; j < 17; j++) q[j].y = h.p.y + 0.03f; k.Tube(q, x => 0.09f, 6, 1, false); Kikai(k, 0.2f); for (int j = -2; j <= 2; j++) k.Box(h.p + V(j * 0.32f, 0.03f, 0), V(0.05f, 0.035f, 0.86f * MathF.Sqrt(1 - j * j * 0.14f)), Q4.id); Hi(k, DAIDAI, 0.35f); int c = k.Point(h.p + V3.up * 0.008f, 0, 0), b = k.p.Count, f = k.t.Count; for (int j = 0; j <= 14; j++) k.Point(h.p + V(MathF.Sin(j / 14f * Mt.TAU) * 0.86f, 0.008f, MathF.Cos(j / 14f * Mt.TAU) * 0.86f), 1, 0); for (int j = 0; j < 14; j++) k.Tri(c, b + j, b + j + 1); k.Outward(f, h.p - V3.up * 20); } }
        void Shirushi(Kata k) { if (k.ata) return; foreach (float x in JOU_X) { Kane(k); k.Box(V(x, OKU + 0.02f, SENKO_Z), V(0.62f, 0.03f, 0.62f), Q4.Yaw(0.785f), 0.01f); Tetsu(k, 0.3f); k.Box(V(x, OKU + 0.035f, SENKO_Z), V(0.48f, 0.03f, 0.48f), Q4.Yaw(0.785f), 0.01f); } }
        void Noboridai(Kata k) { if (k.ata) { k.Box(V(0, -0.2f, 0), V(1.7f, 0.2f, 1.7f), Q4.id); return; } Tetsu(k, 0.65f); k.Box(V(0, -0.22f, 0), V(1.55f, 0.18f, 1.55f), Q4.id, 0.05f); Kane(k); foreach (int s in new[] { -1, 1 }) { k.Box(V(s * 1.62f, -0.10f, 0), V(0.10f, 0.12f, 1.72f), Q4.id, 0.03f); k.Box(V(0, -0.10f, s * 1.62f), V(1.72f, 0.12f, 0.10f), Q4.id, 0.03f); } Gin(k); k.Tube(new[] { V(0, -0.4f, 0), V(0, -8, 0) }, x => 0.42f, 10, 1); }
        void Piston(Kata k) { if (k.ata) return; Gin(k, 0.2f); k.Tube(new[] { V(0, -5, 0), V(0, 3.0f, 0) }, x => 0.55f, 12, 1); Tetsu(k, 0.5f); k.Box(V(0, 3.4f, 0), V(1.0f, 0.55f, 1.0f), Q4.id, 0.16f); Kane(k); k.Tube(new[] { V(-1.25f, 3.4f, 0), V(1.25f, 3.4f, 0) }, x => 0.30f, 10, 1); }
        void Kuruma(Kata k)
        {
            if (k.ata) return; V3 R(float g, float r, float z) { return V(MathF.Sin(g) * r, MathF.Cos(g) * r, z); }
            Tetsu(k, 0.12f); int n = 40, fr = k.t.Count, b = k.p.Count; (float r, float z, float e)[] sec = { (4.75f, 0.0f, 0), (5.45f, 0.10f, 0.4f), (5.60f, 0.6f, 0), (5.60f, 1.5f, 0), (4.60f, 1.6f, 0), (4.60f, 0.1f, 0), (4.75f, 0.0f, 0) }; for (int i = 0; i <= n; i++) for (int j = 0; j < sec.Length; j++) { k.edge = sec[j].e; k.Point(R(i / (float)n * Mt.TAU, sec[j].r, sec[j].z), i * 0.9f, j * 0.8f); } k.edge = 9; for (int i = 0; i < n; i++) for (int j = 0; j < sec.Length - 1; j++) { int p = b + i * sec.Length + j; k.Quad(p, p + 1, p + sec.Length + 1, p + sec.Length); } { var p0 = k.p[k.t[fr]]; var q0 = V3.Cross(k.p[k.t[fr + 1]] - p0, k.p[k.t[fr + 2]] - p0); if (q0.z > 0) k.Turn(fr); }
            // 内の輪（鋲のならぶ、金の輪）と、六本の腕
            Kane(k, 0.4f); var w1 = new V3[41]; for (int i = 0; i <= 40; i++) w1[i] = R(i / 40f * Mt.TAU, 3.6f, 0.05f); k.Tube(w1, x => 0.22f, 7, 1, false); for (int i = 0; i < 6; i++) { float g = (i + 0.5f) / 6f * Mt.TAU; Tetsu(k, 0.2f + i * 0.09f); k.Box(R(g, 3.2f, 0.55f), V(0.38f, 1.75f, 0.30f), Q4.Rol(-g), 0.08f); Hi(k, KURE, 0.8f); k.Box(R(g, 2.75f, 0.23f), V(0.06f, 0.55f, 0.02f), Q4.Rol(-g)); } Tetsu(k, 0.9f); k.Tube(new[] { V(0, 0, 0.35f), V(0, 0, 1.8f) }, x => 1.95f, 20, 1); for (int i = 0; i < 20; i++) { Gin(k); float g = i / 20f * Mt.TAU; k.Box(R(g, 5.1f, 0.0f), V(0.10f, 0.10f, 0.07f), Q4.Rol(-g), 0.03f); }
        }

        // ---------- 動き ----------
        public void Modosu() { time = 0; mon = monTo = 0; jou[0] = jou[1] = 0; senko = true; senkoT = 0; magari = false; fuku = true; ro = 1; mawari = 1; for (int i = 0; i < ana.Length; i++) ana[i].t = i * 2.1f; Oku(true); }
        void Oku(bool sugu)
        {
            void P(Atari.Dai d, V3 p, Q4 q) { if (sugu) d.Oku(p, q); else d.Ugoku(p, q); } float m = Mt.Step(0, 1, mon) * 2.3f; P(monL, V(-m, 0, MON), Q4.id); P(monR, V(m, 0, MON), Q4.id); float T = time * mawari0 * Mt.TAU / 7.0f; float Y(float g) { return Mt.Lerp(OKU + 0.42f, 2.55f, Mt.Step(0.12f, 0.88f, 0.5f - 0.5f * MathF.Cos(g))); } P(daiL, V(-4.6f, Y(T), 65.2f), Q4.id); P(daiR, V(4.6f, Y(T + Mt.PI), 65.2f), Q4.id);
            pisT += mawari * lastDt * 3.0f; P(pisL, V(-8.4f, 4.2f + 1.3f * MathF.Sin(pisT), 66), Q4.id); P(pisR, V(8.4f, 4.2f - 1.3f * MathF.Sin(pisT), 66), Q4.id); P(kuruma, JIKU + V3.fwd * 0.30f, Q4.Rol(-(jiku == null ? 0 : jiku.kaku)));
        }
        const float mawari0 = 1; float pisT, lastDt; readonly bool[] narasu = new bool[2];
        public void Tick(float dt)
        {
            time += dt; lastDt = dt; mon = Mt.Move(mon, monTo, dt / 1.5f); mawari = Mt.Damp(mawari, jiku.koware ? 0 : jiku.hirakuTo > 0 ? 0.12f : 1, 0.25f, dt); Oku(false); var o = w.o;
            // 熱い線：三角定規で受けると、いつも直角に曲がる
            magari = false; magariJou = -1; if (senko)
            {
                senkoT += dt; bool saegiru = MathF.Abs(o.p.z - SENKO_Z) < 0.62f && o.p.y < SENKO_Y + 0.05f && o.p.y > SENKO_Y - 1.75f && MathF.Abs(o.p.x) < KABE_X && o.j != Otoko.J.Ochita; if (saegiru)
                {
                    if (o.ukeru && o.Mae.x < 0.72f) { magari = true; float s = o.Mae.z >= -0.25f ? 1 : -1; magariP = V(o.p.x, SENKO_Y, SENKO_Z); float to = s > 0 ? MON - 0.45f : TANI1 - 4; magariQ = V(o.p.x, SENKO_Y, to); if (s > 0) for (int i = 0; i < 2; i++) if (MathF.Abs(o.p.x - JOU_X[i]) < 0.62f) { magariJou = i; if (jou[i] < 1) { jou[i] += dt / 0.75f; if (jou[i] >= 1) { jou[i] = 1; w.Ev("s_jou", V(JOU_X[i], SENKO_Y, MON - 0.5f), 1, default, i); } } } foreach (var h in w.tai.k) if (h.ikiteru && MathF.Abs(h.p.x - o.p.x) < 0.7f && (h.p.z - SENKO_Z) * s > 0.8f && h.j != Kihei.J.Fura) w.tai.Itai(h, 1, V(0, 0, s), 5); }
                    else if (o.muteki <= 0 && o.j != Otoko.J.Kawasu) w.Itai(V(0, 0, o.p.z > SENKO_Z ? 1 : -1), 7.5f, "senko");
                }
                for (int i = 0; i < 2; i++) if (i != magariJou && jou[i] < 1) jou[i] = MathF.Max(0, jou[i] - dt * 0.6f); if (jou[0] >= 1 && jou[1] >= 1) { senko = false; monTo = 1; w.Ev("s_mon", V(0, 1, MON)); }
            }
            if (fuku && !jiku.koware) for (int i = 0; i < ana.Length; i++) { ana[i].t += dt; if (ana[i].t >= JOUKI) ana[i].t -= JOUKI; float t = ana[i].t; if (t >= YOKOKU && t - dt < YOKOKU) w.Ev("s_jouki", ana[i].p, 1, default, i); if (t > YOKOKU && t < YOKOKU + FUKI - 0.2f && o.muteki <= 0 && (o.p - ana[i].p).Flat < 1.15f && o.p.y < 3.5f && o.p.y > OKU - 1) { var d = (o.p - ana[i].p).Ground; w.Itai(d.Sq < 0.04f ? -V3.fwd : d.Unit, 7, "jouki"); } }
        }
    }

    public sealed partial class Sekai
    {
        public Kikan ki; /// <summary>チョークが吸いつく、金の輪（線をわたす所）</summary>
        public struct Kui { public int bone; public V3 l; public bool naka; } public readonly List<Kui> kui = new List<Kui>();
        void KikanTsukuru() { ki = new Kikan(this); kyu.Add(ki.jiku); ki.jiku.on = false; kui.Add(new Kui { bone = Atari.JI, l = Kikan.KUI0, naka = true }); kui.Add(new Kui { bone = Atari.JI, l = Kikan.KUI1, naka = true }); }
        partial void NakaTick(float dt) { ki.Tick(dt); } partial void NakaHe(bool on) { if (on) { ki.Modosu(); soko = -7.4f; } foreach (var s in shikake) s.on = s.naka == on; }
    }
}
