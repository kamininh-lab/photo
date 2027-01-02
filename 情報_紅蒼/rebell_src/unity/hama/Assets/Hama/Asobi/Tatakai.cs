// 潮の戦い。立つ所は「波ぎわ」と「砂の上」の二つ。みなの手が進むたびに潮も進み、大波が波ぎわを洗う
//   一 灯守と灯番　二 影の子と影の舟人（途中で咲とひなた）　三 塔の中の灯持ち（潮のかわりに、光の帯と暗がり）　四 影の大亀（灯りを かくす・かかげる）
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    public sealed class Waza { public string id, na, setu; public int zoku, tikara; public float bai; public bool minna, mikata; public Waza(string id, string na, int zoku, float bai, int tikara, string setu, bool minna = false, bool mikata = false) { this.id = id; this.na = na; this.zoku = zoku; this.bai = bai; this.tikara = tikara; this.setu = setu; this.minna = minna; this.mikata = mikata; } }

    /// <summary>戦う者ひとり</summary>
    public sealed class Mono
    {
        public string id, na, e; public bool teki, tobu, mamoru, nami, tate, kaeri, humi; public int hp, mhp, mori, mmori, tikara, haya, koge, nure, kuzure, te_, nemuri; public float atk; public readonly bool[] yowai = new bool[Tatakai.ZN], mieta = new bool[Tatakai.ZN];      // nami = 波ぎわにいる、tate = 星のたて、kaeri = 次の番に力が一つ多い、humi = もう踏みとどまった、kuzure = くずれている番の数、te_ = 敵の手の番
        public bool Ikiru { get { return hp > 0; } } public float x { get { return c + x0 * Tatakai.Yose; } }      // x = 立つ所。縦持ちの画面では、みなを まん中へ寄せる
        public bool Boss { get { return id == "him" || id == "oo" || id == "fune"; } }
        // 見え方
        public float c, x0, z, mx, mz, oy, siro, kie, yure, hpm, se = 1.8f, mu = .95f, sc = Tatakai.SC, kata; public string sugata, yasumi = "idle"; public float st, fps = 6, zure; public bool kuri = true, ura; public int tomosi; public float hikaru, kage = .6f;
        public void Su(string s, float f = 6, bool k = true) { sugata = s; st = 0; fps = f; kuri = k; } public void Yasumu() { Su(yasumi, e == "k" || e == "a" ? 5 : e == "h" ? 4 : 3); }
    }

    public sealed partial class Tatakai : Bamen
    {
        public const int KAMA = 0, KATA = 1, HI = 2, SIO = 3, HOSI = 4, ZN = 5; public const float SC = .0262f; static readonly string[] ZE = { "z_kama", "z_kata", "z_hi", "z_sio", "z_hosi" }; static readonly int[] ZI = { 0xff7aa8, 0x70c8ff, 0xffa040, 0x50f0e0, 0xffe070 };
        public readonly int ban; public readonly List<Mono> mono = new List<Mono>(), nakama = new List<Mono>(); public Mono K, A, S, H, B; readonly Nagare na = new Nagare(); public int sio, kaisuu, round; public bool mitiru, owari, kati; public float kousaku; public int onigiri; readonly List<Mono> jun = new List<Mono>(), tugi = new List<Mono>();      // B = いちばん大きい敵
        public int nerau = -1, neraiKind; Mono neraiM;      // 敵がねらっている所（0 砂、1 波ぎわ、2 みんな）と、その中身（0 光、1 火、2 灯りを吸う）
        Kiroku ki { get { return app.ki; } } int Kv(int i) { return ki.koe[i]; }
        uint r; public static int tane; public float Ran() { r ^= r << 13; r ^= r >> 17; r ^= r << 5; return (r & 0xffffff) / 16777216f; }
        float C = 44.5f, NZ = 13.0f, SZ = 9.4f; bool Naka { get { return ban == 3; } } string NN { get { return Naka ? "光の中" : "波ぎわ"; } } string NS { get { return Naka ? "物かげ" : "砂の上"; } } int P0 { get { return nakama.Count > 2 ? 8 : 6; } }      // C = 場のまん中、P0 = 潮が変わるまでの手の数
        public Tatakai(int ban) { this.ban = ban; }

        public override void Hajime()
        {
            r = (uint)(20270102 + ban * 15485863 + Kv(0) * 7 + Kv(1) * 31 + Kv(2) * 101 + Kv(3) * 977 + tane * 7919); for (int i = 0; i < 20; i++) Ran(); yoseMae = Yose; app.ba = app.se; app.yuka = .02f; app.Teikoku(ban == 1 ? 1 : 0, true); app.Yoru(ban == 1 ? Sora.Akari : ban == 4 ? Sora.Hikaru : Sora.Kurai); if (ban == 3) { C = TouNaka.X1; NZ = 5.0f; SZ = 2.4f; app.ba = app.Tn; app.Yoru(Sora.Naka); } if (ban == 4) C = 44.0f;
            K = Nakama("k", "紅", 420, 46, 12, -3.0f); A = Nakama("a", "蒼", 370, 42, 14, -4.7f); A.zure = 1; if (ban > 2) Futari(); A.nami = ban != 3; sio = P0; if (Kv(2) == 1) kousaku = .5f; onigiri = Kv(1) == 1 ? 1 : 0; Butai(); foreach (var m in mono) { m.z = Z(m); m.mx = m.x; m.mz = m.z; m.hpm = m.hp; m.Yasumu(); if (Kv(2) == 2 && m.teki) for (int i = 0; i < ZN; i++) m.mieta[i] = true; }
            cx = tcx = C; Kihon(); cx = tcx; cz = tcz; cy = tcy; kyo = tkyo; pitch = tpitch; na.Hajime(Susumi());
        }
        Mono Nakama(string e, string na, int hp, float atk, int haya, float x) { var m = new Mono { id = e, e = e, na = na, hp = hp, mhp = hp, atk = atk, haya = haya, tikara = Kv(0) == 1 ? 2 : 1, c = C, x0 = x, yasumi = Ugoki.Aru(e, "stance") ? "stance" : "idle" }; if (e == "h") { m.sc = SC * 1.26f; m.se = 1.7f; } if (e == "s") { m.sc = SC * 1.16f; m.oy = SOY; m.yasumi = "nori"; m.se = 2.1f; m.kage = .9f; } nakama.Add(m); mono.Add(m); return m; }
        void Futari() { K.x0 = -2.5f; A.x0 = -3.8f; H = Nakama("h", "ひなた", 350, 38, 13, -5.05f); S = Nakama("s", "大倉", 380, 36, 10, -6.5f); foreach (var m in new[] { S, H }) { m.nami = m == H; m.mx = m.x; m.z = m.mz = Z(m); m.hpm = m.hp; m.Yasumu(); } }
        Mono Teki_(string id, float x, bool nami, int i = 0)
        {
            var m = new Mono { id = id, e = id, teki = true, c = C, x0 = x, nami = nami, hikaru = .13f, tomosi = 1, te_ = i, zure = i * .7f }; Action<string, int, float, int, int> f = (na, hp, atk, haya, mori) => { m.na = na; m.hp = m.mhp = hp; m.atk = atk; m.haya = haya; m.mori = m.mmori = mori; };
            switch (id)
            {
                case "him": f("灯守", 2600, 36, 8, 5); m.yowai[KAMA] = m.yowai[SIO] = true; m.se = 3.7f; m.mu = 1.7f; m.kage = 1.6f; break;
                case "tob": f("灯番", 260, 24, 10, 2); m.yowai[KATA] = m.yowai[HI] = true; m.tobu = true; m.yasumi = "tobu"; m.se = 2.6f; m.mu = 1.3f; m.kage = .5f; break;
                case "ko": f("影の子", 330, 30, 11, 2); m.yowai[HI] = m.yowai[SIO] = m.yowai[HOSI] = true; m.yasumi = "hau"; m.se = .9f; m.mu = 1.1f; m.tomosi = 2; m.hikaru = .22f; m.kage = .7f; break;
                case "fune": f("影の舟人", 2600, 42, 9, 4); m.yowai[KATA] = m.yowai[HOSI] = true; m.yasumi = "yura"; m.se = 2.3f; m.mu = 1.3f; m.tomosi = 2; m.hikaru = .22f; m.kage = .9f; break;
                case "moti": f("灯持ち", 1150, 42, 9, 3); m.yowai[HI] = m.yowai[HOSI] = true; m.yasumi = "yure"; m.se = 1.7f; m.mu = 1.0f; m.kage = .6f; m.hikaru = .045f; break;
                case "oo": f("影の大亀", 11000, 70, 8, 8); m.yowai[KAMA] = m.yowai[KATA] = true; m.yasumi = "yura"; m.se = 3.0f; m.mu = 2.7f; m.tomosi = 2; m.hikaru = .22f; m.kage = 3; m.sc = SC * 1.25f; break;
            }
            if (ki.kaze > 0) { m.mori = ++m.mmori; m.hp = m.mhp = m.mhp * 23 / 20; } m.mx = m.x; m.z = m.mz = Z(m); m.hpm = m.hp; m.Yasumu(); mono.Add(m); if (Kv(2) == 2) for (int k = 0; k < ZN; k++) m.mieta[k] = true; return m;
        }
        float Z(Mono m) { return (m.nami ? NZ : SZ) + (m.id == "him" ? .4f : m.id == "oo" ? 1.3f : m.id == "a" ? .5f : m.id == "h" ? -.15f : m.id == "s" ? .55f : 0); }
        float Ty(float x, float z) { return app.ba.Taka(x, z); } float Y(Mono m) { return Ty(m.mx, m.mz) + m.oy; } V3 P(Mono m, float h = 0) { return new V3(m.mx, Y(m) + h, m.mz); } bool Aru(string id) { foreach (var m in mono) if (m.teki && m.Ikiru && m.id == id) return true; return false; } int Kazu(string id) { int k = 0; foreach (var m in mono) if (m.teki && m.Ikiru && m.id == id) k++; return k; } bool TekiIru { get { foreach (var m in mono) if (m.teki && m.Ikiru) return true; return false; } } bool NakamaIru { get { foreach (var m in nakama) if (m.Ikiru) return true; return false; } }

        // ================= 戦いの進み =================
        IEnumerator Susumi()
        {
            yield return Iri(); Retu(tugi); if (Kv(3) == 2) tugi.RemoveAll(m => m.teki);
            while (true)
            {
                round++; jun.Clear(); jun.AddRange(tugi); Retu(tugi); if (jun.Count == 0) { jun.AddRange(tugi); }
                while (jun.Count > 0)
                {
                    var m = jun[0]; if (!m.Ikiru) { jun.RemoveAt(0); continue; } if (m.kuzure > 0) { m.kuzure--; jun.RemoveAt(0); if (m.kuzure == 0) { m.mori = m.mmori; m.Yasumu(); app.pg.Oto("modoru", 0, .8f, 0, 0); app.Chiru(P(m, 1), 14, 0x70a8ff, 2, 0, .7f, .08f); yield return .5f; } continue; }
                    m.mamoru = false; if (m.teki) yield return Teki(m); else yield return Mikata(m); if (jun.Count > 0 && jun[0] == m) jun.RemoveAt(0); kaisuu++; if (Kimari()) break; yield return Sio(); if (Kimari()) break; yield return Aima(); if (Kimari()) break;
                }
                if (Kimari()) break; yield return Mawari(); if (Kimari()) break;
            }
            ki.te += kaisuu; if (!NakamaIru) yield return Make(); else yield return Kati();
        }
        bool Kimari() { return !NakamaIru || (ban == 2 ? dan == 2 && !TekiIru : ban == 4 ? aizu || B.hp <= 0 : ban == 3 ? !TekiIru : B.hp <= 0); }
        void Retu(List<Mono> o) { o.Clear(); var l = new List<KeyValuePair<float, Mono>>(); foreach (var m in mono) if (m.Ikiru) for (int k = 0; k < (m.id == "oo" ? 2 : 1); k++) l.Add(new KeyValuePair<float, Mono>(-(m.haya + Ran() * 4 + (m.mamoru ? 20 : 0) - (Naka && mitiru && m.teki ? 6 : 0)), m)); l.Sort((a, b) => a.Key.CompareTo(b.Key)); foreach (var q in l) o.Add(q.Value); }
        void Kihon() { bool yo = nakama.Count > 2; tcx = C - (yo ? .9f : 0); tcy = Naka ? 1.75f : 1.9f; tcz = Naka ? 3.6f : 11; tkyo = yo ? 16.6f : 15.6f; tpitch = Naka ? .24f : .17f; tyaw = 0; if (ban == 4) { tcy = 2.15f; tkyo = 17.2f; tcx = C - .4f; } if (Tate) { tcx = C + (ban == 4 ? .3f : yo ? -.15f : .1f); tcy = Naka ? .7f : ban == 4 ? .5f : .55f; tkyo = ban == 4 ? 18.2f : yo ? 16.4f : 15.4f; } else tkyo *= Hiki; }      // 縦持ちは、みなが入るまで引いて、札の上へ持ち上げる
        float X(float d) { return C + d * Yose; } public static float Yose { get { return E.VW <= E.VH ? .64f : 1; } } float yoseMae = 1; static float Hiki { get { return M.Clamp(1.6f * E.VH / E.VW, 1, 1.2f); } }      // Yose = 立つ所の寄せ方、Hiki = 正方形に近い画面での引き方

        // ---- 四人の手 ----
        IEnumerator Mikata(Mono m)
        {
            if (m.koge == 0) m.tikara = Math.Min(5, m.tikara + 1); m.koge = 0; if (m.kaeri) { m.kaeri = false; m.tikara = Math.Min(5, m.tikara + 1); } if (Kv(0) == 2 && sio == 1 && !mitiru && !Naka) m.tikara = Math.Min(5, m.tikara + 1);
            m.Yasumu(); Kihon(); if (!Tate) tcx = C - 1.5f; erabu = m; tame = 0; nerai = false; kimeta = null; Waza_(m); ie_ = 0; bt = 0; Narau(); while (kimeta == null) yield return null; erabu = null; var w = kimeta; var a = mato1; int b = tame; kTe++; if (b > 0) kTame++; m.tikara -= w.tikara + b; if (b > 0) { m.koge = 1; app.pg.Oto("tameru", b * 2, 1, 0, 0); app.Chiru(P(m, .8f), 10 + b * 12, Iro(m), 2.4f, -1.5f, .8f, .08f); hikariA = .25f * b; hikariC = Iro(m); yield return .22f; }
            WazaNa(w.na); yield return Yaru(m, w, a, b); if (m.Ikiru) m.Yasumu(); yield return .18f;
        }
        static int Iro(Mono m) { return m.id == "k" ? 0xff5080 : m.id == "a" ? 0x50a8ff : m.id == "h" ? 0xffc040 : m.id == "s" ? 0x50e0c8 : 0xffb040; }
        void Waza_(Mono m)
        {
            waza.Clear(); Action<string, string, int, float, int, string, bool, bool> f = (id, na, zo, bai, ti, se, mi, mk) => waza.Add(new Waza(id, na, zo, bai, ti, se, mi, mk));
            if (m == K) { f("kama", "大鎌", KAMA, 1, 0, "力をためるほど、何度も刈る", false, false); f("yaku", "灼ける三日月", HI, 1.7f, 1, Naka ? "炎の刃。こぼれた油に、火がつく" : "炎の刃。引き潮の時、かわいた砂で強い", false, false); f("osu", "ぶちかまし", KAMA, .9f, 1, "敵を" + NN + "へ押し出す", false, false); }
            else if (m == A) { f("kata", "刀", KATA, 1, 0, "力をためるほど、何度も斬る", false, false); f("sio", "潮の刃", SIO, 1.25f, 1, Naka ? "敵みなを斬る。こぼれた油を、洗いながす" : "敵みなを斬る。満ち潮と、波ぎわの敵に強い", true, false); f("yomu", Naka ? "光よみ" : "潮よみ", -1, 0, 0, (Naka ? "光の帯を早める。" : "大波を早める。") + "弱点を一つ見ぬく", false, false); }
            else if (m == H) { f("keri", "けり", HOSI, .95f, 0, "力をためるほど、何度もける", false, false); f("me", "星砂の目", HOSI, .5f, 1, "弱点をぜんぶ見ぬき、守りを一つけずる", false, false); f("mai", "星くずの舞", HOSI, 1.15f, 2, "敵みなへ、星くずをふらせる", true, false); f("tate", "星のたて", -1, 0, 1, "ひとりへの一撃を、一度だけ防ぐ", false, true); }
            else { f("o", "マンタの尾", SIO, 1.05f, 0, "力をためるほど、何度も打つ", false, false); f("inori", "いのりの波", -1, 0, 1, "みんなの傷を癒やす", false, false); f("se", Naka ? "マンタの影" : "マンタの背", -1, 0, 1, Naka ? "次の光の帯を、みんなで よける" : "次の大波に、だれも流されない。力も一つたまる", false, false); }
            f("ido", m.nami ? NS + "へ" : NN + "へ", -1, 0, 0, m.nami ? NS + "へ下がり、力を一つためる" : NN + "へ出る。与える痛手も、受ける痛手も増える", false, false); f("mamoru", "まもる", -1, 0, 0, Kv(1) == 2 ? "痛手を半分に。傷も癒える" : Kv(5) == 2 ? "痛手を半分に。次の番、力が一つ多い" : "痛手を半分に。次の番が早くなる", false, false); if (ban == 4) f("akari", akariOn ? "灯りを かくす" : "灯りを かかげる", -1, 0, 0, akariOn ? "闇にまぎれる。番は使わない" : "こうらの筋を照らす。番は使わない", false, false); foreach (var o in nakama) if (!o.Ikiru) { waza.Insert(0, new Waza("te", "手をのばす", -1, 0, 1, o.na + "を、立ちあがらせる")); break; } if (onigiri > 0) f("meshi", "おにぎり", -1, 0, 0, "みんなの傷を癒やす（一度だけ）", false, false); if (kousaku >= 1 && (m == K || m == A) && K.Ikiru && A.Ikiru) waza.Insert(0, new Waza("kou", "紅蒼交錯", -1, 3.2f, 0, "二人で、敵みなへ。守りも大きくくずす", true));
        }

        /// <summary>痛手の計算。zoku が負なら弱点なし</summary>
        public int Itami(Mono m, Mono a, int zoku, float bai)
        {
            float d = m.atk * bai * (.94f + Ran() * .12f); if (!m.teki && m.nami) d *= 1.25f; if (a.nami && !a.teki) d *= 1.25f; if (!Naka) { if (zoku == SIO) { if (mitiru) d *= 1.3f; if (a.nami) d *= 1.4f; if (a.nure > 0) d *= 1.2f; } if (zoku == HI) d *= (mitiru ? .75f : 1.25f) * (a.nure > 0 ? .7f : 1); } else if (mitiru && a.teki) d *= 1.3f; if (ban == 4 && !m.teki && tomosibi > 0) d *= 1.1f; if (zoku >= 0 && a.yowai[zoku]) d *= 1.25f; if (a.kuzure > 0) d *= Kv(3) == 1 ? 2.5f : 2; if (a.mamoru) d *= .5f; if (ki.kaze > 0 && m.teki) d *= ban > 2 ? 1.8f : 1.4f; if (oikaze > 0) d *= m.teki ? oikaze == 1 ? .68f : oikaze == 2 ? .5f : .38f : oikaze == 1 ? 1 : oikaze == 2 ? 1.25f : 1.5f; return Math.Max(1, (int)d);
        }
        public void Ataru(Mono m, Mono a, int zoku, float bai, int kezuru = 1)
        {
            if (!a.Ikiru) return; if (a.tate && m.teki) { a.tate = false; app.pg.Oto("tate", 0, 1, -.3f, 0); app.Chiru(P(a, 1), 30, 0xffe080, 4, 2, .9f, .1f, 1, 3); Osirase("星のたてが、" + a.na + "を守った"); hikariA = .25f; hikariC = 0xffe080; return; }
            int d = Itami(m, a, zoku, bai); bool yo = zoku >= 0 && a.yowai[zoku]; if (yo && a.teki) kYowa++; int ato = a.hp - d; if (ato <= 0 && !a.teki && Kv(4) == 1 && !a.humi) { a.humi = true; ato = 1; Osirase(a.na + "は、踏みとどまった"); hikariA = .3f; hikariC = Iro(a); } if (a.id == "oo") ato = Math.Max(a.mhp * 28 / 100, ato); if (ban == 2 && dan < 2 && !a.teki) ato = Math.Max(1, ato); a.hp = Math.Max(0, ato); a.siro = 1; a.yure = 1; var p = P(a, a.se * .62f); ji.Add(new Ji { p = p + new V3(M.R(-.3f, .3f), M.R(0, .3f), 0), s = d.ToString(), set = a.teki ? yo || a.kuzure > 0 ? "dT" : "dS" : "dR", sc = a.kuzure > 0 ? 2 : 1 });
            app.pg.Oto(a.teki ? yo ? "yowa" : "ataru" : "itai", 0, 1, a.teki ? .3f : -.3f, 0); tomari = Math.Max(tomari, yo ? .085f : .05f); Yurasu(a.teki ? yo ? .5f : .3f : .6f); int c = zoku >= 0 ? ZI[zoku] : 0xffe0a0; app.Chiru(p, yo ? 22 : 10, c, 5, 5, .55f, .09f); app.tubu.Add(new Tubu { p = p, n = .16f, r = yo ? 2.2f : 1.4f, rgb = c, a = 1 }); app.tubu.Add(new Tubu { p = p, n = .22f, r = yo ? 2.0f : 1.2f, rgb = c, a = .5f, kind = 4 });
            if (a.nemuri > 0 && zoku == HI) { a.nemuri = 0; a.Yasumu(); } if (a.teki) { if (zoku >= 0) a.mieta[zoku] = true; if (yo) { kousaku = Math.Min(1, kousaku + (nakama.Count > 2 ? .035f : .05f)); if (a.kuzure == 0) Kezuru(a, kezuru); } if (a.Ikiru && a.kuzure == 0 && a.nemuri == 0) a.Su("hurt", 6, false); } else { kousaku = Math.Min(1, kousaku + .06f); a.Su("hurt", 6, false); }
            if (a.hp <= 0) Taoreru(a);
        }
        void Kezuru(Mono a, int n)
        {
            if (a.kuzure > 0 || !a.Ikiru || n <= 0) return; a.mori = Math.Max(0, a.mori - n); if (a.mori > 0) return; a.kuzure = Math.Max(1, jun.FindAll(q => q == a).Count - (jun.Count > 0 && jun[0] == a ? 1 : 0) + tugi.FindAll(q => q == a).Count); a.nemuri = 0; if (a.id == "him") a.Su("kuzu", 2); else if (a.id == "tob") a.Su("neru", 1); else a.Su("hurt", 1, false); if (a == neraiM) { nerau = -1; neraiM = null; a.te_ = 0; } if (a.Boss) kurakuM = .35f; Taiji("kuda"); kousaku = Math.Min(1, kousaku + (a.Boss ? .2f : .1f)); tomari = .22f; Yurasu(1.4f); app.pg.Oto("kudaku", 0, 1, .2f, 0); app.Chiru(P(a, a.se * .5f), 46, a.tomosi == 2 ? 0x8090ff : 0x9cd0ff, 8, 7, 1.1f, .10f, 1, 3); hikariA = .5f; hikariC = 0xffffff;
        }
        void Taoreru(Mono a)
        {
            if (!a.teki) { a.Su(Ugoki.Aru(a.e, "down") ? "down" : "hurt", 5, false); a.mamoru = false; app.pg.Oto("taoreru", 0, 1, -.3f, 0); return; } if (neraiM == a) { nerau = -1; neraiM = null; } if (a.id == "him") { a.Su("down", 1, false); return; }
            if (a.tomosi == 2) { a.Su("toke", 5, false); app.pg.Oto("hodoke", 0, 1, .2f, 0); for (int i = 0; i < 4; i++) app.Chiru(P(a, .3f + i * .3f), 14, i % 2 == 0 ? 0x90e0ff : 0xffe0a0, 1.6f, -1.6f, 2.2f, .10f); Taiji("hodo"); return; }
            a.Su(a.id == "moti" ? "kieru" : "otiru", 4, false); app.Chiru(P(a, 1.2f), 40, 0xffc070, 6, 5, 1, .1f); app.pg.Oto("kudaku", 4, .8f, .3f, 0);
        }

        IEnumerator Yoru(Mono m, Mono a, float aida, float s = .2f) { m.Su(Ugoki.Aru(m.e, "dash") ? "dash" : m.yasumi, 14); float x0 = m.mx, z0 = m.mz, x1 = a.mx + (m.teki ? aida : -aida), z1 = a.mz - .12f; app.pg.Oto("hasiru", 0, .7f, 0, 0); tcx = (x1 + a.mx) * .5f + .3f; tkyo = a.id == "oo" ? 13.5f : 11.5f; tcy = (Naka ? 1.6f : 1.7f) + (a.Boss ? .5f : 0); for (float t = 0; t < s; t += app.dt) { float k = M.IO(t / s); m.mx = M.Lerp(x0, x1, k); m.mz = M.Lerp(z0, z1, k); if (M.R() < .7f) app.Chiru(P(m, .1f), 1, !Naka && m.mz > 12 && mitiru ? 0x90d0ff : 0xa08868, 1.5f, 3, .4f, .08f); yield return null; } m.mx = x1; m.mz = z1; }
        IEnumerator Kaeru(Mono m, float s = .24f) { float o = m.id == "s" ? SOY : 0; if (Ugoki.Aru(m.e, "jump")) m.Su("jump", 12, false); else m.Yasumu(); float x0 = m.mx, z0 = m.mz, z1 = Z(m); for (float t = 0; t < s; t += app.dt) { float k = t / s; m.mx = M.Lerp(x0, m.x, M.IO(k)); m.mz = M.Lerp(z0, z1, k); m.oy = o + M.Sin(k * M.PI) * 1.1f; yield return null; } m.mx = m.x; m.mz = z1; m.oy = o; m.Yasumu(); Kihon(); }
        void Kiru(Mono a, int rgb, float kaku, float w = .22f, float L = 2.2f) { var p = P(a, a.se * .5f); var d = new V3(M.Cos(kaku), M.Sin(kaku), 0) * L; suji.Add(new Suji { a = p - d + new V3(0, 0, -.5f), b = p + d + new V3(0, 0, -.5f), w = w, n = .2f, rgb = rgb, kind = 0 }); }
        static readonly Dictionary<string, string[]> REN = new Dictionary<string, string[]> { { "kama", new[] { "atk", "combo", "spin", "senpu" } }, { "kata", new[] { "atk", "combo", "thrust", "renjin" } }, { "keri", new[] { "kick", "combo", "punch", "spin" } } };
        IEnumerator Yaru(Mono m, Waza w, Mono a, int b)
        {
            if (w.zoku >= 0 && !w.minna && (a == null || !a.Ikiru)) { a = null; foreach (var q in mono) if (q.teki && q.Ikiru) a = q; if (a == null) yield break; }
            switch (w.id)
            {
                case "kama": case "kata": case "keri":
                    { yield return Yoru(m, a, a.mu); int n = 1 + b; string[] s = REN[w.id]; for (int i = 0; i < n && a.Ikiru; i++) { m.Su(s[Math.Min(i, 3)], 20, false); app.pg.Oto("furu", i * 2 + (w.id == "keri" ? 4 : 0), .9f, 0, 0); yield return .11f; Kiru(a, m == K ? 0xff90b8 : m == A ? 0x90d8ff : 0xffe070, i % 2 == 0 ? .6f : -.5f); Ataru(m, a, w.zoku, w.bai * (1 - .08f * b)); yield return .13f; } yield return .12f; yield return Kaeru(m); break; }
                case "o":
                    { int n = 1 + b; for (int i = 0; i < n && a.Ikiru; i++) { yield return Yoru(m, a, a.mu + .5f, .18f); app.pg.Oto("sio", 4 + i * 2, .8f, 0, 0); m.kata = -.5f; yield return .08f; m.kata = .35f; Kiru(a, 0x80f0e0, i % 2 == 0 ? .2f : -.3f, .36f); app.Chiru(P(a, .5f), 14, 0x80f0e0, 4, 6, .8f, .1f); Ataru(m, a, SIO, w.bai * (1 - .08f * b)); yield return .16f; m.kata = 0; } yield return Kaeru(m); break; }
                case "yaku":
                    {
                        m.Su("awaken", 10); tcx = m.mx + 1.5f; tkyo = 10; kurakuM = .45f; app.pg.Oto("hi", 0, 1, 0, 0); for (float t = 0; t < .5f; t += app.dt) { app.Chiru(P(m, .3f), 2, 0xff7a30, 1.6f, -3, .6f, .13f); yield return null; } yield return Yoru(m, a, a.mu + .3f, .14f); m.Su("moon", 14, false); yield return .1f; Kiru(a, 0xffa040, .9f, .5f, 2.9f); Kiru(a, 0xfff0c0, .9f, .15f, 2.9f); for (int i = 0; i < 3; i++) app.Chiru(P(a, .5f + i * .6f), 16, i == 1 ? 0xffd070 : 0xff6a28, 4, -3, .9f, .17f); Ataru(m, a, HI, w.bai * (1 + .5f * b), 1 + b / 2); yield return .3f; yield return Bakuhatu(a); yield return .15f; kurakuM = 0; yield return Kaeru(m); break;
                    }
                case "osu":
                    { yield return Yoru(m, a, a.mu + .2f, .16f); m.Su("tech1", 14, false); yield return .12f; Kiru(a, 0xff90b8, -.9f, .3f); Ataru(m, a, KAMA, w.bai * (1 + .4f * b), 1); if (a.Ikiru && !a.nami && a.id != "oo") { a.nami = true; app.pg.Oto("zuzu", 0, 1, .3f, 0); float z0 = a.mz; for (float t = 0; t < .28f; t += app.dt) { a.mz = M.Lerp(z0, Z(a), M.Out(t / .28f)); app.Chiru(P(a, .1f), 2, 0xb09878, 2, 4, .5f, .1f); yield return null; } a.mz = Z(a); Osirase(a.na + "を、" + NN + "へ押し出した"); } yield return .2f; yield return Kaeru(m); break; }
                case "sio":
                    {
                        m.Su("ougi", 9); tkyo = 13.5f; kurakuM = .4f; app.pg.Oto("sio", 0, 1, 0, 0); for (float t = 0; t < .5f; t += app.dt) { app.Chiru(P(m, .1f), 2, 0x50c8ff, 1.8f, -2.5f, .7f, .1f); yield return null; } m.Su("iai", 10, false); app.pg.Oto("furu", 3, 1, 0, 0); tcx = X(2); foreach (var q in mono.ToArray()) { if (!q.teki || !q.Ikiru) continue; var p = P(q); for (int i = 0; i < 3; i++) suji.Add(new Suji { a = p + new V3((i - 1) * .5f, -.2f, .1f), b = p + new V3((i - 1) * .3f, 2.6f + (i == 1 ? 1.6f : 0), .1f), w = .45f, n = .5f, rgb = i == 1 ? 0xc0f4ff : 0x3098e8, kind = 1 }); app.Chiru(P(q, .2f), 26, 0x80dcff, 5, 8, .9f, .11f); Ataru(m, q, SIO, w.bai * (1 + .45f * b), 1 + b / 2); q.nure = 3; yield return .1f; } if (abura >= 0) { Osirase("こぼれた油を、洗いながした"); abura = -1; if (neraiKind == 1) { nerau = -1; neraiM = null; } } yield return .45f; kurakuM = 0; Kihon(); break;
                    }
                case "yomu":
                    { m.Su("guard", 8, false); tcx = m.mx + 1; tkyo = 10.5f; app.pg.Oto("yomu", 0, 1, 0, 0); for (int i = 0; i < 3; i++) suji.Add(new Suji { a = P(m, .05f), b = P(m, .05f), w = 1.2f + i * 1.1f, t = -i * .14f, n = .7f, rgb = 0x60c8ff, kind = 2 }); yield return .55f; sio = Math.Max(1, sio - 2); string s = Naka ? mitiru ? "光が、もどってくる" : "暗がりが近づいた" : mitiru ? "引き潮が近づいた" : "大波が近づいた"; Mono t_ = null; int z_ = -1; foreach (var q in mono) if (q.teki && q.Ikiru && t_ == null) for (int i = 0; i < ZN; i++) if (q.yowai[i] && !q.mieta[i]) { t_ = q; z_ = i; break; } if (t_ != null) { t_.mieta[z_] = true; s += "。" + t_.na + "の弱点を見ぬいた"; } Osirase(s); yield return .6f; Kihon(); break; }
                case "me":
                    { m.Su("taunt", 4); tcx = m.mx + 1.6f; tkyo = 9.5f; kurakuM = .5f; app.pg.Oto("yomu", 7, 1, 0, 0); yield return .5f; tcx = a.mx; tkyo = 11; for (int i = 0; i < ZN; i++) if (a.yowai[i]) a.mieta[i] = true; for (int i = 0; i < 3; i++) suji.Add(new Suji { a = P(a, a.se * .5f), b = P(a, a.se * .5f), w = 2.4f - i * .6f, t = -i * .1f, n = .6f, rgb = 0xffe070, kind = 3 }); yield return .35f; Ataru(m, a, HOSI, w.bai * (1 + .4f * b), 1 + b); if (!a.yowai[HOSI]) Kezuru(a, 1); Osirase(a.na + "の弱点が、ぜんぶ見えた"); yield return .5f; kurakuM = 0; Kihon(); break; }
                case "mai":
                    {
                        m.Su("senbu", 9); kurakuM = .55f; tkyo = 14; tcx = X(.6f); app.pg.Oto("hosi", 0, 1, 0, 0); for (float t = 0; t < .7f; t += app.dt) { app.Chiru(P(m, .6f), 2, M.R() < .5f ? 0xffe070 : 0x90d0ff, 3, -2, .9f, .09f, 1, 3); m.oy = M.Sin(t / .7f * M.PI) * 1.3f; yield return null; } m.oy = 0; m.Su("senbu2", 9, false); foreach (var q in mono.ToArray()) { if (!q.teki || !q.Ikiru) continue; for (int i = 0; i < 4; i++) { var p = P(q, 0) + new V3(M.R(-.8f, .8f), 0, -.1f); suji.Add(new Suji { a = p + new V3(-2.2f, 6.5f, 0), b = p + new V3(0, .4f + M.R(0, 1), 0), w = .13f, t = -i * .05f, n = .34f, rgb = i % 2 == 0 ? 0xffe890 : 0xa0dcff, kind = 1 }); } app.pg.Oto("hosi", M.R(2, 7), .6f, .3f, 0); yield return .1f; app.Chiru(P(q, .6f), 24, 0xffe070, 5, 5, 1, .09f, 1, 3); Ataru(m, q, HOSI, w.bai * (1 + .45f * b), 1 + b / 2); yield return .06f; } yield return .45f; kurakuM = 0; Kihon(); break;
                    }
                case "tate": { var o = a ?? m; m.Su("guard", 8, false); app.pg.Oto("hosi", 5, .9f, 0, 0); o.tate = true; suji.Add(new Suji { a = P(o, .9f), b = P(o, .9f), w = 1.4f, n = .8f, rgb = 0xffe070, kind = 3 }); app.Chiru(P(o, .9f), 26, 0xffe080, 1.6f, -.6f, 1, .09f, 1, 3); Osirase(o.na + "に、星のたて"); yield return .55f; break; }
                case "inori": { m.Su("nori", 1); inoru = 1; tkyo = 13.5f; tcx = X(-4.6f); app.pg.Oto("inori", 0, 1, 0, 0); for (int i = 0; i < 3; i++) suji.Add(new Suji { a = P(m, -.4f), b = P(m, -.4f), w = 2 + i * 1.8f, t = -i * .16f, n = .9f, rgb = 0x60f0d0, kind = 2 }); yield return .6f; foreach (var q in nakama) if (q.Ikiru) Iyasu(q, 130 + 60 * b); yield return .5f; inoru = 0; Kihon(); break; }
                case "se": { mantase = true; app.pg.Oto("inori", -5, 1, 0, 0); app.Chiru(P(m, 0), 30, 0x70e8ff, 2, -1, 1.2f, .1f); Osirase(Naka ? "マンタが、みんなの前に影をつくった" : "マンタが、みんなの足もとへ来た"); yield return .6f; break; }
                case "ido": { m.nami = !m.nami; if (!m.nami) m.tikara = Math.Min(5, m.tikara + 1); m.Su(Ugoki.Aru(m.e, "dash") ? "dash" : m.yasumi, 14); float z0 = m.mz; for (float t = 0; t < .3f; t += app.dt) { m.mz = M.Lerp(z0, Z(m), M.IO(t / .3f)); yield return null; } m.mz = Z(m); break; }
                case "mamoru": { m.mamoru = true; m.Su(Ugoki.Aru(m.e, "guard") ? "guard" : m.yasumi, 8, false); app.pg.Oto("mamoru", 0, 1, 0, 0); if (Kv(1) == 2) Iyasu(m, 70); if (Kv(5) == 2) m.kaeri = true; yield return .35f; break; }
                case "meshi": { onigiri--; m.Su(Ugoki.Aru(m.e, "win") ? "win" : Ugoki.Aru(m.e, "victory") ? "victory" : m.yasumi, 8, false); foreach (var q in nakama) if (q.Ikiru) Iyasu(q, 220); yield return .7f; break; }
                case "te": { Mono o = nakama.Find(q => !q.Ikiru); if (o == null) break; m.Su(Ugoki.Aru(m.e, "dash") ? "dash" : m.yasumi, 14); float x0 = m.mx, z0 = m.mz; for (float t = 0; t < .3f; t += app.dt) { m.mx = M.Lerp(x0, o.mx + .5f, t / .3f); m.mz = M.Lerp(z0, o.mz, t / .3f); yield return null; } o.hp = 1; Iyasu(o, (int)(o.mhp * .45f)); o.tikara = Math.Max(1, o.tikara); o.Yasumu(); yield return .5f; yield return Kaeru(m); break; }
                case "kou": yield return Kousaku(); break;
            }
        }
        void Iyasu(Mono m, int n) { if (Kv(5) == 1) n = n * 3 / 2; n = Math.Min(n, m.mhp - m.hp); m.hp += n; ji.Add(new Ji { p = P(m, 1.9f), s = "+" + n, set = "dS", sc = 1 }); app.pg.Oto("iyasu", 0, 1, 0, 0); app.Chiru(P(m, .6f), 22, 0x90ffc0, 1.4f, -1.6f, 1.1f, .08f); }

        IEnumerator Kousaku()
        {
            kousaku = 0; kurakuM = .8f; K.Su("awaken", 10); A.Su("ougi", 10); tcx = (K.mx + A.mx) * .5f + .3f; tkyo = 8.5f; tcy = 1.5f; app.pg.Oto("hi", 3, 1, 0, 0); app.pg.Oto("sio", 3, 1, 0, .1f); for (float t = 0; t < .75f; t += app.dt) { app.Chiru(P(K, .2f), 2, 0xff4070, 2, -4, .7f, .12f); app.Chiru(P(A, .2f), 2, 0x3090ff, 2, -4, .7f, .12f); yield return null; }
            Mono t_ = null; foreach (var q in mono) if (q.teki && q.Ikiru && (t_ == null || q.mhp > t_.mhp)) t_ = q; if (t_ == null) yield break; float X0 = t_.mx - 3.7f, X1 = t_.mx + (Naka ? 2.2f : 3.5f); Taiji("kou"); yield return .55f; tcx = t_.mx - .4f; tkyo = 14; tcy = 2.2f; for (int i = 0; i < 6; i++)
            {
                bool ko = i % 2 == 0; var m = ko ? K : A; m.Su(ko ? "moon" : "renjin", 18, false); float x0 = m.mx, x1 = i % 4 < 2 ? X1 : X0; app.pg.Oto("furu", i * 2, 1, 0, 0); var p0 = P(m, .9f); for (float t = 0; t < .10f; t += app.dt) { m.mx = M.Lerp(x0, x1, t / .10f); m.mz = t_.mz - .2f; m.oy = M.Sin(t / .1f * M.PI) * (.6f + i * .15f); yield return null; } m.mx = x1; m.ura = x1 < x0; suji.Add(new Suji { a = p0, b = P(m, .9f + i * .2f), w = .5f, n = .35f, rgb = ko ? 0xff4878 : 0x48a0ff, kind = 0 }); foreach (var q in mono.ToArray()) if (q.teki && q.Ikiru) { Ataru(m, q, -1, .62f); if (i % 2 == 1) Kezuru(q, 1); } yield return .05f;
            }
            yield return .12f; var c = P(t_, 1.6f); K.mx = X0; A.mx = X1; A.ura = true; K.ura = false; K.oy = A.oy = 2.2f; K.Su("leap", 1); A.Su("flash", 1); tomari = .25f; suji.Add(new Suji { a = c + new V3(-5, 3, -.6f), b = c + new V3(5, -3, -.6f), w = .9f, n = .6f, rgb = 0xff3068, kind = 0 }); suji.Add(new Suji { a = c + new V3(-5, -3, -.6f), b = c + new V3(5, 3, -.6f), w = .9f, n = .6f, rgb = 0x3090ff, kind = 0 }); yield return .1f; hikariA = .9f; hikariC = 0xffffff; Yurasu(2.4f); app.pg.Oto("kudaku", -4, 1, 0, 0); foreach (var q in mono.ToArray()) if (q.teki && q.Ikiru) { Ataru(K, q, -1, 1.6f); Ataru(A, q, -1, 1.6f); } app.Chiru(c, 50, 0xff5080, 9, 4, 1.2f, .14f); app.Chiru(c, 50, 0x50a0ff, 9, 4, 1.2f, .14f); yield return .7f; kurakuM = 0; K.oy = A.oy = 0; K.ura = A.ura = false; yield return Kaeru(K, .2f); yield return Kaeru(A, .2f);
        }
        void Yurasu(float a) { yure = Math.Max(yure, a); } void Taiji(string s) { taiji = s; taiT = 0; } void Osirase(string s) { osirase = s; osiT = 0; } void WazaNa(string s) { wazaNa = s; wazaT = 0; } void Oto(string s, float p = 0, float v = 1, float w = 0, float at = 0) { app.pg.Oto(s, p, v, w, at); } static object Han(params string[] s) { return Katari.Hanasu(s); }
        public override string Nani() { string s = ""; foreach (var m in mono) s += (m.teki ? "*" : "") + m.id + m.hp + " "; return s + kaisuu + " " + (kati ? 1 : 0); }
    }
}
