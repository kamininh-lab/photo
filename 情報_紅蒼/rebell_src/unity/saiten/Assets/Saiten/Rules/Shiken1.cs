using System;
using System.Collections;

namespace Saiten
{
    using B = Kyohei.B;

    /// <summary>宿直（始まりの場面）と、問一（膝の裏）、その後の機兵との一戦</summary>
    public sealed partial class Shiken
    {
        /// <summary>sec 秒のあいだ、毎コマ f(0〜1) を呼ぶ。カメラの場面に使う</summary>
        IEnumerator E(float sec, Action<float> f) { float x = 0; while (x < sec) { f(x / sec); x += dt; yield return 0; } f(1); }
        void Cam(int n, V3 p, V3 l, float fov = 50, float sec = 0) { w.kame.Cine(n, p, l, fov, sec); }
        V3 G(float x, float y, float z) { return u.pos + Q4.Yaw(u.yaw) * new V3(x, y, z); }
        /// <summary>人の、顔の前から。r 横へまわす角（度）、d はなれ、up 目の高さ</summary>
        void Kao(int n, float r, float d, float up = 1.62f, float fov = 34, float ly = 1.58f, float sec = 0) { float y = o.yaw + r * Mt.D2R; Cam(n, o.p + V3.Dir(y) * d + V3.up * up, o.p + V3.up * ly, fov, sec); }

        static readonly V3 HAJI = new V3(0, 0, -4), HITO0 = new V3(2, 0, 112);
        // ==================== 宿直（始まりの場面） ====================
        IEnumerator Shigyo()
        {
            w.mokuhyo = false; w.KeshikiModosu(); u.Oku(Fune.NI, Fune.MUKI); w.me = 0; Mawasu(0.5f); u.shizumi = 140; Oku(HITO0, Mt.PI); o.Engi("taiki", 1, 0, 0, 1, 1); yield return Bamen(ShigyoE(), () => { w.KeshikiModosu(); w.me = 1; w.sukyan = -1; u.Oku(HAJI, 0); Mawasu(1.2f); Oku(HITO0, Mt.PI); Na(1); }, () => Tsugi(1, false));
        }
        /// <summary>巨人の呼び名（計器の札）：0 巨大騎兵 1 防波堤（自称） 2 防波堤</summary>
        void Na(int v) { w.Dayori("{\"k\":\"na\",\"v\":" + v + "}"); }
        /// <summary>人の背ごしに、月の道の先（船と荷のいる沖）を見る。d はなれ、yoko 右へずらす、up 目の高さ、kata 沖の正面からの右寄せ（度）…遠くの物ほど大きく見えるように、はなれて、長い目で写す</summary>
        void Senaka(int n, float d, float yoko, float up, float fov, float ue, float miru) { var a = (Fune.NI - o.p).Flat; var f = (Fune.NI - o.p).Ground.Unit; var r = V3.Cross(V3.up, f); var p = o.p - f * d + r * yoko + V3.up * up; float e = ue * Mt.D2R, z = -3.0f * Mt.D2R; var l = f * MathF.Cos(z) + r * MathF.Sin(z); Cam(n, p, p + (l * MathF.Cos(e) + V3.up * MathF.Sin(e)) * miru, fov); }
        /// <summary>襟の「宿直」の札と、口もと</summary>
        void Fuda(int n, float d) { var hi = V3.Dir(o.yaw - Mt.PI / 2); Cam(n, o.p + V3.Dir(o.yaw + 10 * Mt.D2R) * d + V3.up * 1.52f + hi * 0.05f, o.p + V3.up * 1.50f + hi * 0.07f, 32); }
        /// <summary>船の隊の中の場所から見る、一こま</summary>
        void CamF(int n, V3 p, V3 l, float fov = 50) { Cam(n, Fune.Out(p.x, p.y, p.z), Fune.Out(l.x, l.y, l.z), fov); }
        IEnumerator ShigyoE()
        {
            var f = w.fune; w.machi = 1; w.mado = 1; Na(0); w.Dayori("{\"k\":\"basho\",\"t\":\"与論島　西の浜\",\"s\":\"大潮の夜\"}");
            // 町が寝る。灯が一つずつ消えて、海ぞいの一軒の窓が、最後に消える
            yield return E(4.8f, x => { w.machi = MathF.Max(0, 1 - x * 1.5f); if (x > 0.80f) { if (w.mado == 1) w.Ev("s_mado", Shima.MADO, 0); w.mado = MathF.Max(0, 1 - (x - 0.80f) * 14); } Cam(1, new V3(-8.5f, 1.05f, 127) + V3.fwd * (x * 1.5f), V3.Lerp(new V3(7, 7.5f, 226), new V3(-27, 5.8f, 226), Mt.Step(0.1f, 0.95f, x)), 42 - 15 * Mt.Step(0.2f, 1, x)); });
            // 沖。灯を消した船が三隻
            f.Kuru(66, 3.9f); w.Ev("s_fune", Fune.NI); w.Iu("f", "灯を消せ。……聞かれたら、荷は『防波堤』だと言え。", 4.4f); yield return E(5.4f, x => { if (x > 0.26f) { if (f.hi == 1) w.Ev("s_akari", Fune.NI); f.hi = MathF.Max(0, f.hi - dt * 2.4f); } CamF(2, V3.Lerp(new V3(-10, 5, 76), new V3(-13, 5.6f, 70), x), new V3(30, 12, -20), 50); });
            w.Iu("h", "東に目を集めて、西から運ぶ。……古い手だね。", 3.5f); yield return E(3.7f, x => Senaka(3, 12.5f - 0.7f * x, 3.5f, 1.15f, 27, 9.2f, 32));
            // 船の沈み方
            w.Iu("h", "目録の品名は、『防波堤』。……だが、船はうそをつけない。", 4.0f); yield return E(4.1f, x => CamF(4, V3.Lerp(new V3(-16, 2.6f, 62), new V3(-22, 3.4f, 50), x), new V3(-46, 6.5f, 12), 40)); w.Iu("h", "載せたぶんだけ、沈むからね。", 2.4f); yield return E(2.5f, x => CamF(5, new V3(18, 9 + 2 * x, 40), new V3(-10, 7, -60), 44));
            // 海の下の影。鎖が切れて、船が浮く
            int kiri = 0; yield return E(4.4f, x => { w.kage = MathF.Min(1, x * 2.4f); w.sokoMe = Mt.Sat((x - 0.24f) * 5); if (kiri < 4 && x > 0.44f + kiri * 0.045f) { var k = f.Saki(kiri & 1, kiri >> 1); w.Ev("s_kusari", k, 1, default, kiri); if (++kiri == 1) { f.Kire(); w.Iu("h", "……ほら。浮いた。", 1.8f); } } CamF(6, V3.Lerp(new V3(-9, 128, 44), new V3(-7, 112, 34), x), new V3(0, 0, -2), 52); });
            // 蒼い月を背に、海から立ち上がる
            w.me = 1; w.Ev("s_tatsu", Fune.NI); yield return E(4.2f, x => { u.shizumi = Mt.Lerp(133, 44, Mt.Step(0, 1, x)); w.kage = 1 - x; w.sokoMe = MathF.Max(0, 1 - x * 2.5f); Senaka(7, 15 - 1.0f * x, 3.6f, 0.95f, 26, 10.4f + 1.0f * x, 33); }); w.kage = w.sokoMe = 0;
            yield return E(4.4f, x => { u.shizumi = 78 * (1 - Mt.Step(0, 0.9f, x)); if (x > 0.62f) f.Nige(); CamF(8, V3.Lerp(new V3(-44, 4.0f, 96), new V3(-50, 5.0f, 118), Mt.Step(0, 1, x)), new V3(0, 30 + 40 * Mt.Step(0, 1, x), 8), 60); }); u.shizumi = 0;
            // 船は、逃げるように帰っていく
            w.Iu("f", "荷は、おろした。引き返せ！", 2.4f); u.Aruke(7); yield return E(5.0f, x => { if (Tokidoki(x * 5.0f, 1.5f, 0.4f)) w.Ev("s_zun", o.p + new V3(-3, 0, 8), 0.5f + x * 0.5f); if (x > 0.48f && x - dt / 5.0f <= 0.48f) w.Iu("h", "……受け取りの判も、待たずに帰ったか。", 2.6f); CamF(9, new V3(-20 + 5 * x, 58, 178), new V3(4, 24, -40), 42); });
            // 浜
            f.Kesu(); u.Oku(HAJI, 0); Mawasu(0.5f); w.Iu("k", "照合……", 1.6f); yield return E(1.9f, x => { w.sukyan = x; Cam(10, new V3(15 - 3 * x, 87, 70), new V3(0, 85, 30), 46); }); yield return E(2.0f, x => { w.sukyan = x; Cam(11, o.p + new V3(-2.2f, 1.2f, -4.6f), o.p + V3.up * (1.0f + 0.4f * x), 40); }); w.sukyan = -1;
            w.Iu("k", "キロクガ……ケサレテ、イマス。", 2.6f); yield return E(2.7f, x => Cam(12, new V3(9, 96, 27), new V3(0, 101.5f, 4), 44)); w.Iu("h", "うん。そのほうが、動きやすくてね。", 2.8f); yield return E(3.0f, x => Kao(13, 24, 1.75f - 0.15f * x));
            u.Yare(Ugoki.Waza.Ojigi); Na(1); w.Iu("k", "ワタシハ、ボウハテイ、デス。", 3.0f); yield return E(3.4f, x => Cam(14, V3.Lerp(new V3(74, 10, 92), new V3(68, 12, 92), x), new V3(0, 46 - 10 * x, 26), 54));
            o.Engi("ukenagasu", 0.8f, 0, 0.15f, 1, 2); w.Ev("s_onami", o.p - V3.fwd * 6, 1, V3.fwd); yield return E(2.0f, x => Cam(15, o.p + new V3(4.6f, 1.1f, 1.2f), o.p + new V3(-0.4f, 1.2f, -0.6f), 44)); o.Engi("warau", 1, 0, 0.3f, 1, 1); w.Iu("h", "防波堤が、波を立ててはいけないね。……減点。", 3.4f); yield return E(3.5f, x => Kao(16, -28, 2.5f, 1.45f, 38, 1.35f));
            o.Engi("taiki", 1, 0, 0.3f, 1, 1); w.Iu("h", "静かに。町が、寝ているんだ。", 2.5f); yield return E(2.7f, x => Cam(17, o.p + new V3(1.6f - 0.3f * x, 1.35f, -3.8f), new V3(9, 8.5f, 226), 40)); w.Iu("k", "ハイ。……モクゲキシャヲ、シズカニ、シマス。", 3.6f); yield return E(3.7f, x => Cam(18, o.p + new V3(-2.1f, 0.7f, 3.4f), new V3(0, 48 + 6 * x, 0), 58));
            w.Iu("h", "この荷は、受け取れないね。", 2.3f); yield return E(2.5f, x => Kao(19, 16, 2.0f - 0.15f * x, 1.5f, 36, 1.5f)); w.Iu("h", "今夜は、わたしが宿直だ。", 2.1f); yield return E(2.3f, x => Fuda(20, 0.98f - 0.05f * x)); w.Iu("h", "……採点も、はかどりそうだよ。", 2.5f); w.Ev("s_kane", o.p); yield return E(3.0f, x => Cam(21, new V3(-52 + 4 * x, 26, 118), new V3(0, 56, 0), 62)); o.Engi("kamae", 1, 0, 0.25f, 0, 0); w.Iu("h", "では、始め。", 1.6f); yield return E(1.7f, x => Kao(22, 18, 2.6f - 0.3f * x, 1.4f, 40, 1.3f));
        }
        /// <summary>every 秒ごとに、1 コマだけ本当になる</summary>
        bool Tokidoki(float x, float every, float zure = 0) { float a = (x + zure) / every, b = (x - dt + zure) / every; return MathF.Floor(a) != MathF.Floor(b); }

        // ==================== 問一：膝の裏 ====================
        Kyusho Chikaihiza() { var a = w.K("hizaR"); var b = w.K("hizaL"); return (a.C - o.p).Len < (b.C - o.p).Len ? a : b; }
        IEnumerator Mon1(bool tsuzuki)
        {
            if (!tsuzuki) { u.Oku(HAJI, 0); u.tobiraTo = u.hashigoTo = u.tobira = u.hashigo = 0; u.hiza = false; w.me = 1; Mawasu(1.5f); Oku(HITO0, Mt.PI); } w.K("hizaR").on = w.K("hizaL").on = true; w.kimeta = q => { Hizakeri = q.id; hizaI = q.id == "hizaR" ? 0 : 1; kyo.Yame(); main.Hajime(HizaBa()); }; mato = () => Chikaihiza().C; w.fukki = HITO0; w.fukkiYaw = Mt.PI; w.fukkiBone = -1; Toi(1, "三点を通る円の、中心を求めよ。"); Hint("aruku"); kyo.Hajime(Kyo1());
            Tegakari(() => !Asi(o.bone), 26, "蹄の後ろに、紅い繊維がのびているね。あれは、つかめそうだ。", 60, "膝の裏だ。急所の印が、紅く光っているよ。", 100, "足をおろした後は、しばらく動かない。その間に、登ってしまおう。");
            yield return 3.4f; w.Iu("h", "足もとから、見ていこうか。"); yield return F(() => (o.p - u.pos).Flat < 66); w.Iu("h", "膝の裏が、光っているね。急所の印を、消し忘れて運んだか。……減点。"); Hint("me"); yield return F(() => o.j == Otoko.J.Noboru); Hint("noboru"); w.Iu("h", "この繊維は、いい手がかりだ。");
            yield return F(() => o.bone == (int)B.TanaR || o.bone == (int)B.TanaL); w.Iu("h", "点検の足場は、よし。手すりが無い。減点。"); Hint("nage"); Tegakari(() => true, 14, "鋲が三つ。中心から、どれも同じ長さだね。", 30, "チョークは三本ある。三つの鋲に、一本ずつだ。", 60, "円がひらいたら、まん中を突く。");
        }
        /// <summary>問一の巨人：歩みより、影を落として踏む。足に登られると、しばらくして、そっと持ち上げる</summary>
        IEnumerator Kyo1()
        {
            float leg = 0; bool itta = false, tou = false, shitta = false; int n = 0; yield return 2.6f; while (true)
            {
                if (!u.Hima) { yield return 0; continue; } u.miru = o.Mune; u.miruW = Mt.Damp(u.miruW, o.bone < 0 ? 0.8f : 0, 0.5f, dt);
                if (Asi(o.bone) || o.bone < 0 && o.p.y > 3.2f && leg > 0)
                {
                    u.Aruke(0); leg += dt; if (!tou && leg > 3) { tou = true; w.Iu("k", "モクゲキシャ……ドコ、デスカ。"); } int i = o.bone < 0 || o.bone >= (int)B.AtoR0 && o.bone <= (int)B.AtoL3 ? -1 : o.bone >= (int)B.MaeL0 && o.bone <= (int)B.MaeL3 || o.bone == (int)B.TanaL ? 1 : 0; if (leg > (w.nanido == 0 ? 48 : w.nanido == 1 ? 32 : 22) && i >= 0 && !u.aruku && w.kyu[i].hirakuTo <= 0) { w.Iu("h", "足が動くね。……つかまろう。"); Hint("nigi"); w.Ev("s_kishimi", o.p); yield return 1.3f; if (Asi(o.bone)) u.Yare(Ugoki.Waza.Fumi, i, u.Koko(i), 8); leg = 8; } yield return 0; continue;
                }
                leg = MathF.Max(0, leg - dt); if (o.bone >= 0) { u.Aruke(0); yield return 0; continue; }
                var q = Q4.Yaw(-u.yaw) * (o.p + o.v.Ground * 0.4f - u.pos); int f = q.x >= 0 ? 0 : 1; float m = f == 0 ? 1 : -1; bool todoku = q.z > 3 && q.z < 36 && MathF.Abs(q.x) < 24;
                if (!todoku) { float dy = Mt.Wrap(new V3(q.x, 0, q.z).Yaw); bool yoko = MathF.Abs(dy) > 1.9f; u.yaw += Mt.Clamp(dy, -0.085f, 0.085f) * dt; u.Aruke(o.p.z > 164 ? 0 : yoko ? 1.5f : 3.4f); if (u.pos.z > 96) u.Aruke(0); yield return 0; continue; }
                u.Aruke(0); if (u.aruku) { yield return 0; continue; } var to = u.pos + Q4.Yaw(u.yaw) * new V3(Mt.Clamp(q.x, 11 * m - 7, 11 * m + 9), 0, Mt.Clamp(q.z, 6, 31)); n++; if (!itta) { itta = true; w.Iu("h", "影を見て、よける。影も、うそをつかないからね。"); Hint("kawasu"); } int ut = w.utareta; u.Yare(Ugoki.Waza.Fumi, f, to); yield return F(() => u.Hima); if (!shitta && n > 1 && w.utareta == ut && o.bone < 0 && w.iuT < 0) { shitta = true; w.Iu("k", "ソノ、ヨケカタ。……シッテ、イマス。", 2.4f); yield return 2.6f; if (o.bone < 0) w.Iu("h", "気のせいだよ。", 1.6f); yield return 1.0f; } else yield return (w.nanido == 2 ? 2.2f : 3.6f); if (n % 3 == 0 && !Asi(o.bone)) { u.Aruke(1.5f); yield return 2.5f; }
            }
        }
        /// <summary>膝を解いた後：くずれる巨人、下りてくる機兵</summary>
        IEnumerator HizaBa()
        {
            float s = hizaI == 0 ? 1 : -1; yield return Bamen(HizaE(s), () => { if (!u.hiza) { if (u.waza != Ugoki.Waza.Hiza) u.Yare(Ugoki.Waza.Hiza, hizaI); Mawasu(6); } u.tobiraTo = u.hashigoTo = 1; Oku(G(-s * 6, 0, 52), u.yaw + Mt.PI); }, () => Tsugi(2, true));
        }
        IEnumerator HizaE(float s)
        {
            u.Yare(Ugoki.Waza.Hiza, hizaI); w.K("hizaR").on = w.K("hizaL").on = false; var e = G(-s * 62, 7, 44); o.muku = false; o.Oku(G(-s * 6, 0, 54), u.yaw + Mt.PI); o.Engi("shiage", 1, 0, 0, 2, 1); yield return E(4.4f, x => Cam(20, e + V3.up * (x * 5), u.pos + V3.up * (46 - 14 * x), 56)); w.Iu("h", "よし。一問め、終わりだ。", 2.2f); yield return E(2.4f, x => Kao(21, 26, 2.6f, 1.4f, 38, 1.35f)); w.Iu("k", "ソンショウ、カクニン。……シズカニ、ナオシマス。", 3.1f); u.tobiraTo = 1; u.hashigoTo = 1;
            var h = u.At(B.Dou, Kyohei.TOBIRA); yield return E(3.2f, x => Cam(22, h + Q4.Yaw(u.yaw) * new V3(-15, -11, 12), h + V3.up * (-3 - 5 * x), 48)); o.Engi("taiki", 1, 0, 0.3f, 1, 1); w.Iu("h", "おや、直す係の諸君か。夜おそくまで、ご苦労さま。", 3.4f); Kiheiori(); yield return E(3.6f, x => Cam(23, o.p - o.Mae * 5.2f + V3.up * 2.0f + V3.Cross(V3.up, o.Mae) * 1.8f, h - V3.up * 7, 52));
        }
        void Kiheiori() { if (w.tai.Ikiteru > 0) return; for (int i = 0; i < 2; i++) { var k = w.tai.Dasu(G(i == 0 ? -17 : 5, 14 + i * 3, 42 + i * 1.5f), u.yaw, -1, false, true); if (k != null) k.matsu = 2.2f + i * 1.6f; } }

        // ==================== 問一の後：浅瀬の機兵 ====================
        IEnumerator Mon1b(bool tsuzuki)
        {
            if (!tsuzuki) { u.Oku(new V3(0, 0, 30), 0); u.tobira = u.tobiraTo = 1; u.hashigo = 0; u.hashigoTo = 1; u.Yare(Ugoki.Waza.Hiza, hizaI); Mawasu(6.5f); Oku(G(-6, 0, 52), u.yaw + Mt.PI); } Kiheiori(); w.fukki = G(-6, 0, 52); w.fukkiYaw = u.yaw + Mt.PI; w.fukkiBone = -1; Func<V3> kuchi = () => u.At(B.Dou, Kyohei.TOBIRA + Kyohei.KUCHI * 1.5f); mato = () => o.bone == (int)B.Hashigo ? kuchi() : u.W[(int)B.Hashigo] - V3.up * 17; Hint("tsuku"); bool tame = false; tenKoto = null; yield return F(() => { foreach (var k in w.tai.k) if (k.j == Kihei.J.Tame) tame = true; return tame || w.tai.Ikiteru == 0 || o.bone == (int)B.Hashigo; }); if (tame) { w.Iu("h", "来た球は、来た方へ返す。……直角にね。"); Hint("uke"); }
            Tegakari(() => w.tai.Ikiteru == 0, 16, "腹の下に、鎖のはしごが垂れているね。"); yield return F(() => w.tai.Ikiteru == 0 || o.bone == (int)B.Hashigo); w.Iu("h", "では、中身を、見せてもらおうか。……戸が、開けっぱなしだ。減点。"); yield return F(() => (o.Mune - kuchi()).Len < 3.2f); w.Dayori("{\"k\":\"maku\",\"on\":1}"); w.buki = false; yield return 0.55f; w.Dayori("{\"k\":\"maku\",\"on\":0}"); yield return Tsugi(3, false);
        }
    }
}
