using System;
using System.Collections;

namespace Saiten
{
    using B = Kyohei.B;

    /// <summary>始業と、問一（膝の裏）、その後の機兵との一戦</summary>
    public sealed partial class Shiken
    {
        /// <summary>sec 秒のあいだ、毎コマ f(0〜1) を呼ぶ。カメラの場面に使う</summary>
        IEnumerator E(float sec, Action<float> f) { float x = 0; while (x < sec) { f(x / sec); x += dt; yield return 0; } f(1); }
        void Cam(int n, V3 p, V3 l, float fov = 50, float sec = 0) { w.kame.Cine(n, p, l, fov, sec); }
        V3 G(float x, float y, float z) { return u.pos + Q4.Yaw(u.yaw) * new V3(x, y, z); }
        /// <summary>人の、顔の前から。r 横へまわす角（度）、d はなれ、up 目の高さ</summary>
        void Kao(int n, float r, float d, float up = 1.62f, float fov = 34, float ly = 1.58f, float sec = 0) { float y = o.yaw + r * Mt.D2R; Cam(n, o.p + V3.Dir(y) * d + V3.up * up, o.p + V3.up * ly, fov, sec); }

        static readonly V3 HAJI = new V3(0, 0, -4), HITO0 = new V3(2, 0, 112);
        // ==================== 始業 ====================
        IEnumerator Shigyo()
        {
            w.mokuhyo = false; u.Oku(HAJI, 0); w.me = 0; Mawasu(0.5f); Oku(HITO0, Mt.PI); o.Engi("taiki", 1, 0, 0, 1, 1); yield return Bamen(ShigyoE(), () => { w.me = 1; w.sukyan = -1; u.Oku(HAJI, 0); Mawasu(1.2f); Oku(HITO0, Mt.PI); }, () => Tsugi(1, false));
        }
        IEnumerator ShigyoE()
        {
            w.Dayori("{\"k\":\"basho\",\"t\":\"与論島　西の浜\",\"s\":\"大潮の夜\"}");
            yield return E(5.2f, x => { if (Tokidoki(x * 5.2f, 1.5f, 0.6f)) w.Ev("s_zun", o.p + new V3(-3, 0, 8), 0.5f + x * 0.5f); Cam(1, new V3(-8.5f, 1.05f, 127) + V3.fwd * (x * 1.5f), new V3(7, 7.5f, 226), 42); });
            yield return E(5.8f, x => { if (x > 0.42f && w.me <= 0) { w.me = 0.01f; w.Ev("s_me", w.KyoKao); } if (w.me > 0) w.me = MathF.Min(1, w.me + dt * 1.6f); Cam(2, V3.Lerp(new V3(21, 1.5f, 98), new V3(17, 1.8f, 86), x), new V3(0, 62 + 8 * x, 4), 64); });
            w.Iu("h", "時間どおりだね。感心、感心。"); yield return E(4.4f, x => Cam(3, o.p + new V3(1.5f - 0.5f * x, 1.55f, 4.3f - 0.5f * x), new V3(0, 40, 0), 52));
            w.Iu("k", "照合……", 1.6f); yield return E(1.9f, x => { w.sukyan = x; Cam(4, new V3(15 - 3 * x, 87, 70), new V3(0, 85, 30), 46); });
            yield return E(2.0f, x => { w.sukyan = x; Cam(5, o.p + new V3(-2.2f, 1.2f, -4.6f), o.p + V3.up * (1.0f + 0.4f * x), 40); }); w.sukyan = -1;
            w.Iu("k", "シツレイ、シマシタ。■■■、ドノ。", 2.6f); yield return E(2.7f, x => Cam(6, new V3(9, 96, 27), new V3(0, 101.5f, 4), 44)); w.Iu("h", "その名は、今夜はなしだ。ただの、試験官だよ。", 3.6f); yield return E(3.8f, x => Kao(7, 24, 1.75f - 0.15f * x));
            u.Yare(Ugoki.Waza.Ojigi); w.Iu("k", "受験番号、イチバン。ヨロシク、オネガイ、シマス。", 4.4f); yield return E(3.4f, x => Cam(8, V3.Lerp(new V3(74, 10, 92), new V3(68, 12, 92), x), new V3(0, 46 - 10 * x, 26), 54));
            o.Engi("ukenagasu", 0.8f, 0, 0.15f, 1, 2); w.Ev("s_onami", o.p - V3.fwd * 6, 1, V3.fwd); yield return E(2.0f, x => Cam(9, o.p + new V3(4.6f, 1.1f, 1.2f), o.p + new V3(-0.4f, 1.2f, -0.6f), 44)); o.Engi("warau", 1, 0, 0.3f, 1, 1); w.Iu("h", "うん。よい挨拶だ。五点あげよう。", 2.8f); yield return E(3.0f, x => Kao(10, -28, 2.5f, 1.45f, 38, 1.35f));
            w.Iu("h", "わたしを落とせたら、きみの合格。落とせなければ、解体だ。", 4.2f); yield return E(4.4f, x => Cam(11, o.p + new V3(-2.1f, 0.7f, 3.4f), new V3(0, 48, 0), 58)); w.Ev("s_kane", o.p); yield return E(2.2f, x => Cam(12, new V3(-52 + 4 * x, 26, 118), new V3(0, 56, 0), 62)); o.Engi("kamae", 1, 0, 0.25f, 0, 0); w.Iu("h", "では、始め。", 1.6f); yield return E(1.7f, x => Kao(13, 18, 2.6f - 0.3f * x, 1.4f, 40, 1.3f));
        }
        /// <summary>every 秒ごとに、1 コマだけ本当になる</summary>
        bool Tokidoki(float x, float every, float zure = 0) { float a = (x + zure) / every, b = (x - dt + zure) / every; return MathF.Floor(a) != MathF.Floor(b); }

        // ==================== 問一：膝の裏 ====================
        Kyusho Chikaihiza() { var a = w.K("hizaR"); var b = w.K("hizaL"); return (a.C - o.p).Len < (b.C - o.p).Len ? a : b; }
        IEnumerator Mon1(bool tsuzuki)
        {
            if (!tsuzuki) { u.Oku(HAJI, 0); u.tobiraTo = u.hashigoTo = u.tobira = u.hashigo = 0; u.hiza = false; w.me = 1; Mawasu(1.5f); Oku(HITO0, Mt.PI); } w.K("hizaR").on = w.K("hizaL").on = true; w.kimeta = q => { Hizakeri = q.id; hizaI = q.id == "hizaR" ? 0 : 1; kyo.Yame(); main.Hajime(HizaBa()); }; mato = () => Chikaihiza().C; w.fukki = HITO0; w.fukkiYaw = Mt.PI; w.fukkiBone = -1; Toi(1, "三点を通る円の、中心を求めよ。"); Hint("aruku"); kyo.Hajime(Kyo1());
            Tegakari(() => !Asi(o.bone), 26, "蹄の後ろに、紅い繊維がのびているね。あれは、つかめそうだ。", 60, "膝の裏だ。急所の印が、紅く光っているよ。", 100, "足をおろした後は、しばらく動かない。その間に、登ってしまおう。");
            yield return 3.4f; w.Iu("h", "足もとから、見ていこうか。"); yield return F(() => (o.p - u.pos).Flat < 66); w.Iu("h", "膝の裏が、光っているね。急所の印を、消し忘れている。……減点。"); Hint("me"); yield return F(() => o.j == Otoko.J.Noboru); Hint("noboru"); w.Iu("h", "この繊維は、いい手がかりだ。");
            yield return F(() => o.bone == (int)B.TanaR || o.bone == (int)B.TanaL); w.Iu("h", "点検の足場は、よし。手すりが無い。減点。"); Hint("nage"); Tegakari(() => true, 14, "鋲が三つ。中心から、どれも同じ長さだね。", 30, "チョークは三本ある。三つの鋲に、一本ずつだ。", 60, "円がひらいたら、まん中を突く。");
        }
        /// <summary>問一の巨人：歩みより、影を落として踏む。足に登られると、しばらくして、そっと持ち上げる</summary>
        IEnumerator Kyo1()
        {
            float leg = 0; bool itta = false, tou = false; int n = 0; yield return 2.6f; while (true)
            {
                if (!u.Hima) { yield return 0; continue; } u.miru = o.Mune; u.miruW = Mt.Damp(u.miruW, o.bone < 0 ? 0.8f : 0, 0.5f, dt);
                if (Asi(o.bone) || o.bone < 0 && o.p.y > 3.2f && leg > 0)
                {
                    u.Aruke(0); leg += dt; if (!tou && leg > 3) { tou = true; w.Iu("k", "センセイ……ドコ、デスカ。"); } int i = o.bone < 0 || o.bone >= (int)B.AtoR0 && o.bone <= (int)B.AtoL3 ? -1 : o.bone >= (int)B.MaeL0 && o.bone <= (int)B.MaeL3 || o.bone == (int)B.TanaL ? 1 : 0; if (leg > (w.nanido == 0 ? 48 : w.nanido == 1 ? 32 : 22) && i >= 0 && !u.aruku && w.kyu[i].hirakuTo <= 0) { w.Iu("h", "足が動くね。……つかまろう。"); Hint("nigi"); w.Ev("s_kishimi", o.p); yield return 1.3f; if (Asi(o.bone)) u.Yare(Ugoki.Waza.Fumi, i, u.Koko(i), 8); leg = 8; } yield return 0; continue;
                }
                leg = MathF.Max(0, leg - dt); if (o.bone >= 0) { u.Aruke(0); yield return 0; continue; }
                var q = Q4.Yaw(-u.yaw) * (o.p + o.v.Ground * 0.4f - u.pos); int f = q.x >= 0 ? 0 : 1; float m = f == 0 ? 1 : -1; bool todoku = q.z > 3 && q.z < 36 && MathF.Abs(q.x) < 24;
                if (!todoku) { float dy = Mt.Wrap(new V3(q.x, 0, q.z).Yaw); bool yoko = MathF.Abs(dy) > 1.9f; u.yaw += Mt.Clamp(dy, -0.085f, 0.085f) * dt; u.Aruke(o.p.z > 164 ? 0 : yoko ? 1.5f : 3.4f); if (u.pos.z > 96) u.Aruke(0); yield return 0; continue; }
                u.Aruke(0); if (u.aruku) { yield return 0; continue; } var to = u.pos + Q4.Yaw(u.yaw) * new V3(Mt.Clamp(q.x, 11 * m - 7, 11 * m + 9), 0, Mt.Clamp(q.z, 6, 31)); n++; if (!itta) { itta = true; w.Iu("h", "影を見て、よける。影は、うそをつかないからね。"); Hint("kawasu"); } u.Yare(Ugoki.Waza.Fumi, f, to); yield return F(() => u.Hima); yield return (w.nanido == 2 ? 2.2f : 3.6f); if (n % 3 == 0 && !Asi(o.bone)) { u.Aruke(1.5f); yield return 2.5f; }
            }
        }
        /// <summary>膝を解いた後：くずれる巨人、下りてくる機兵</summary>
        IEnumerator HizaBa()
        {
            float s = hizaI == 0 ? 1 : -1; yield return Bamen(HizaE(s), () => { if (!u.hiza) { if (u.waza != Ugoki.Waza.Hiza) u.Yare(Ugoki.Waza.Hiza, hizaI); Mawasu(6); } u.tobiraTo = u.hashigoTo = 1; Oku(G(-s * 6, 0, 52), u.yaw + Mt.PI); }, () => Tsugi(2, true));
        }
        IEnumerator HizaE(float s)
        {
            u.Yare(Ugoki.Waza.Hiza, hizaI); w.K("hizaR").on = w.K("hizaL").on = false; var e = G(-s * 62, 7, 44); o.muku = false; o.Oku(G(-s * 6, 0, 54), u.yaw + Mt.PI); o.Engi("shiage", 1, 0, 0, 2, 1); yield return E(4.4f, x => Cam(20, e + V3.up * (x * 5), u.pos + V3.up * (46 - 14 * x), 56)); w.Iu("h", "よし。一問め、終わりだ。", 2.2f); yield return E(2.4f, x => Kao(21, 26, 2.6f, 1.4f, 38, 1.35f)); w.Iu("k", "ゲンテン……ゲンテンヲ、カクニン。ナオシマス。", 3.0f); u.tobiraTo = 1; u.hashigoTo = 1;
            var h = u.At(B.Dou, Kyohei.TOBIRA); yield return E(3.2f, x => Cam(22, h + Q4.Yaw(u.yaw) * new V3(-15, -11, 12), h + V3.up * (-3 - 5 * x), 48)); o.Engi("taiki", 1, 0, 0.3f, 1, 1); w.Iu("h", "おや、直す係の諸君か。夜おそくまで、ご苦労さま。", 3.4f); Kiheiori(); yield return E(3.6f, x => Cam(23, o.p - o.Mae * 5.2f + V3.up * 2.0f + V3.Cross(V3.up, o.Mae) * 1.8f, h - V3.up * 7, 52));
        }
        void Kiheiori() { if (w.tai.Ikiteru > 0) return; for (int i = 0; i < 2; i++) { var k = w.tai.Dasu(G(i == 0 ? -17 : 5, 14 + i * 3, 42 + i * 1.5f), u.yaw, -1, false, true); if (k != null) k.matsu = 2.2f + i * 1.6f; } }

        // ==================== 問一の後：浅瀬の機兵 ====================
        IEnumerator Mon1b(bool tsuzuki)
        {
            if (!tsuzuki) { u.Oku(new V3(0, 0, 30), 0); u.tobira = u.tobiraTo = 1; u.hashigo = 0; u.hashigoTo = 1; u.Yare(Ugoki.Waza.Hiza, hizaI); Mawasu(6.5f); Oku(G(-6, 0, 52), u.yaw + Mt.PI); } Kiheiori(); w.fukki = G(-6, 0, 52); w.fukkiYaw = u.yaw + Mt.PI; w.fukkiBone = -1; Func<V3> kuchi = () => u.At(B.Dou, Kyohei.TOBIRA + Kyohei.KUCHI * 1.5f); mato = () => o.bone == (int)B.Hashigo ? kuchi() : u.W[(int)B.Hashigo] - V3.up * 17; Hint("tsuku"); bool tame = false; tenKoto = null; yield return F(() => { foreach (var k in w.tai.k) if (k.j == Kihei.J.Tame) tame = true; return tame || w.tai.Ikiteru == 0 || o.bone == (int)B.Hashigo; }); if (tame) { w.Iu("h", "来た球は、来た方へ返す。……直角にね。"); Hint("uke"); }
            Tegakari(() => w.tai.Ikiteru == 0, 16, "腹の下に、鎖のはしごが垂れているね。"); yield return F(() => w.tai.Ikiteru == 0 || o.bone == (int)B.Hashigo); w.Iu("h", "では、中も見せてもらおうか。……戸が、開けっぱなしだ。減点。"); yield return F(() => (o.Mune - kuchi()).Len < 3.2f); w.Dayori("{\"k\":\"maku\",\"on\":1}"); w.buki = false; yield return 0.55f; w.Dayori("{\"k\":\"maku\",\"on\":0}"); yield return Tsugi(3, false);
        }
    }
}
