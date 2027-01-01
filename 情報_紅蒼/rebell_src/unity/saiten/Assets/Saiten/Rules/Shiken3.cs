using System;
using System.Collections;

namespace Saiten
{
    using B = Kyohei.B;

    /// <summary>問四（槍と肩）、最終問題（兜の上）、夜明け</summary>
    public sealed partial class Shiken
    {
        static readonly V3 HITAI = new V3(-2.2f, 92.2f, 45); V3 Yari(float y, float up = 0) { return u.At(B.Yari, new V3(14, y, 11.6f)) + V3.up * up; }
        // ==================== 問四：動く点を追い、円をえがけ ====================
        IEnumerator Mon4(bool tsuzuki)
        {
            u.Oku(new V3(0, 0, 96), 0); w.me = 1; w.atamaMe = 0; Mawasu(0.8f); var pl = u.At(B.Atama, new V3(0, 93.5f, 42.5f)); Oku(pl, 0, (int)B.Atama); w.fukki = w.a.In((int)B.Atama, pl); w.fukkiBone = (int)B.Atama; w.fukkiYaw = 0; w.fukkiTsuri = false; var q = w.K("kata"); q.on = true; w.kimeta = _ => { kyo.Yame(); main.Hajime(KataBa()); }; Toi(4, "動く点を追い、円をえがけ。"); mato = () => !u.sasatta ? u.At(B.Mune, new V3(0, 99, 2)) : o.bone == (int)B.Atama ? Yari(112) : q.C;
            // 二度つき、三度めは深く刺さる
            for (int i = 0; i < 2; i++) { yield return i == 0 ? 0.6f : 1.4f; if (i == 0) { w.Iu("h", "影ではなく、紅い輪だ。輪の外へ、よけるよ。"); Hint("kawasu"); } w.yariSasu = false; u.miru = o.Mune; u.miruW = 0.8f; u.Yare(Ugoki.Waza.Tsuki, 0, Tsukisaki(), 0); while (!u.Hima) { u.Nerau(Tsukisaki()); w.yariP = u.wt < 1.75f ? Tsukisaki() : w.yariP; yield return 0; } }
            w.Iu("h", "突く前に、ひと呼吸おく。……手本どおりだね。", 3.0f); yield return 3.1f; w.Iu("k", "センセイ。ツギコソ、アテマス。", 2.2f); yield return 1.4f; w.yariSasu = true; u.Yare(Ugoki.Waza.Tsuki, 1, u.At(B.Atama, HITAI), 0); while (!u.sasatta) { u.Nerau(u.At(B.Atama, HITAI)); w.yariP = u.At(B.Atama, HITAI); if (u.wt > 1.7f && u.wt < 2.3f && (o.p - w.yariP).Flat < 2.2f) { o.p += ((o.p - w.yariP).Ground.Sq < 0.05f ? V3.right : (o.p - w.yariP).Ground.Unit) * (7 * dt); } yield return 0; } w.Ev("s_fukaku", u.At(B.Atama, HITAI)); kyo.Hajime(Kyo4());
            yield return 0.9f; yield return Iu("h", "深く刺しすぎだよ。抜けなくなる。減点。"); w.Iu("k", "……ヌケマセン。", 1.6f); w.fukki = w.a.In((int)B.Atama, u.At(B.Atama, new V3(1.2f, 93.4f, 41.6f))); Tegakari(() => o.bone == (int)B.Atama, 8, "せっかくだ。この槍を、わたらせてもらおう。", 24, "刺さった槍の柄が、右の肩まで続いている。"); yield return F(() => o.bone == (int)B.Yari && o.j == Otoko.J.Tatsu && w.iuT < 0); w.Iu("h", "長さは、八十四メートル。……廊下は、走らない主義なんだがね。"); w.fukki = w.a.In((int)B.Yari, Yari(118, 1.2f)); w.fukkiBone = (int)B.Yari; w.fukkiYaw = Mt.PI - 0.38f;
            // 柄のつけ根に、小さな機兵が一体。弾は、直角に返す
            { var p = Yari(92, 3); var k = w.a.Ray(p, -V3.up, 6, Atari.MARUGOTO, out var g) ? w.tai.Dasu(g.p, ((o.p - p).Ground).Yaw, g.bone) : null; if (k != null) { k.niwaB = (int)B.Yari; k.niwa = w.a.In((int)B.Yari, Yari(92)); k.niwaR = 1.2f; k.matsu = 1.0f; k.hp = 2; } }
            Tegakari(() => o.bone == (int)B.Yari || o.bone < 0, 14, "一本道だ。来た球は、来た方へ。", 40, "柄のつけ根から、肩へ、鎖が上がっているね。"); yield return F(() => o.bone == (int)B.UdeR0); hito = null; w.fukki = w.a.In((int)B.Yari, Yari(94, 1.2f)); w.Iu("k", "チカイ、デス。センセイ。", 1.8f); Tegakari(() => q.hirakuTo <= 0, 12, "鋲が、回っているね。それでも、中心は動かない。", 32, "追いかけて、三本。急がなくていい。", 55, "鎖につかまったままでも、チョークは投げられるよ。");
        }
        /// <summary>突く先：人の足もと（頭の上の板の中だけ）</summary>
        V3 Tsukisaki() { var r = u.In(B.Atama, o.p); return u.At(B.Atama, new V3(Mt.Clamp(r.x, -2.6f, 2.6f), Kyohei.UnajiY(Mt.Clamp(r.z, 39.5f, 47.5f)), Mt.Clamp(r.z, 39.5f, 47.5f))); }
        /// <summary>問四の巨人：槍は抜けない。肩に来られると、顔を向け、ときどき肩をゆする</summary>
        IEnumerator Kyo4() { float t = 0; int n = 0; while (true) { u.miru = o.Mune; u.miruW = Mt.Damp(u.miruW, o.bone == (int)B.UdeR0 || o.bone == (int)B.Yari ? 1 : 0.2f, 0.5f, dt); if (o.bone == (int)B.UdeR0 && u.Hima && w.kime == null) t += dt; if (t > (n == 0 ? 9 : w.nanido == 2 ? 9 : 13) && w.kime == null) { t = 0; n++; w.Iu("k", n == 1 ? "カタヲ、マワシマス。" : "モウ、イチド、マワシマス。", 1.7f); Hint("nigi"); w.Ev("s_kishimi", o.p); yield return 1.35f; if (w.kime == null) { u.Yare(Ugoki.Waza.Buru, 0, default, w.nanido == 0 ? 1.0f : 1.6f); yield return F(() => u.Hima); } } yield return 0; } }
        IEnumerator KataBa() { yield return Bamen(KataE(), () => { }, () => Tsugi(6, false)); }
        IEnumerator KataE()
        {
            w.tai.Kesu(); u.Yare(Ugoki.Waza.Udeochi); o.Oku(u.At(B.Mune, new V3(1.9f, 91.4f, -6.0f)), u.yaw); o.Engi("shiage", 1, 0, 0, 1, 2); w.Ev("s_udeochi", u.W[(int)B.UdeR0]); yield return E(3.0f, x => { u.miruW = Mt.Damp(u.miruW, 0, 0.4f, dt); Cam(50, u.At(B.Dou, new V3(58, 88 - 8 * x, 34)), u.At(B.Mune, new V3(13, 84 - 10 * x, 4)), 50); }); w.Iu("k", "ミギテ、ウゴキマセン。", 2.2f); yield return E(2.3f, x => Cam(51, u.At(B.Mune, new V3(9, 101, 27)), u.At(B.Kabuto, new V3(0, 99, 3)), 42)); // 落ちた腕の、肩の輪のふちに立って、兜に言う
            var q = w.K("kata"); var kabu = new V3(0, 101.5f, 2); void Tatsu() { var s = (q.C - u.At(B.Kabuto, kabu)).Ground.Unit; o.p = q.C + (s - q.N * V3.Dot(s, q.N)).Unit * 2.28f + q.N * 0.05f; o.yaw = (s * -1).Yaw; } o.bone = -1; Tatsu(); o.Oku(o.p, o.yaw); o.Engi("taiki", 1, 0, 0, 1, 1); w.Iu("h", "いい突きだったよ。……向ける先だけが、ちがう。", 3.6f);
            yield return E(1.9f, x => { Tatsu(); var f = V3.Dir(o.yaw); var r = V3.Cross(V3.up, f); Cam(52, o.p - f * (5.0f - 0.4f * x) + r * 1.5f + V3.up * 0.7f, u.At(B.Kabuto, kabu) + r * 0.6f + V3.up * 0.4f, 50); }); yield return E(2.1f, x => { Tatsu(); Kao(53, 24, 1.95f - 0.12f * x, 1.50f, 34, 1.53f); });
        }

        // ==================== 最終問題：この荷の、ほんとうの名を答えよ ====================
        V3 KusariSita() { return u.At(B.Kabuto, Kyohei.Usiro(0.16f)); }
        IEnumerator Mon5(bool tsuzuki)
        {
            u.Oku(new V3(0, 0, 104), 0); w.me = 1; w.atamaMe = 0; u.udeDame = true; Mawasu(3.0f); var q = w.K("kabuto"); q.on = false; w.c.nagasa *= 1.7f; var s = KusariSita() - V3.up * 1.1f - u.Mae * 0.5f; Oku(s, u.yaw, (int)B.Kabuto); o.Tsukamaru(o.p + V3.up * 1.1f, 2.2f, u.Mae, -0.4f); w.fukki = w.a.In((int)B.Kabuto, s); w.fukkiBone = (int)B.Kabuto; w.fukkiYaw = 0; w.fukkiTsuri = true; w.kimeta = _ => { kyo.Yame(); main.Hajime(KabutoBa()); }; Toi(5, "この荷の、ほんとうの名を答えよ。"); mato = () => q.C; kyo.Hajime(Kyo5()); tenKoto = (k, m, n) => { if (k == "en") { w.Iu("k", "マル……。セイカイ、デスカ。", 2.2f); w.Ev("s_wa", q.C, 1, q.N); } };
            yield return 0.8f; yield return Iu("k", "センセイ。ワタシハ、マチヘ、イキマス。"); yield return Iu("k", "マチヲ、シズカニ、シマス。ソウ、メイレイ、サレテ、イマス。"); yield return Iu("h", "町なら、もう静かだよ。……寝ているからね。"); Tegakari(() => o.p.y < u.At(B.Kabuto, new V3(0, 106, 0)).y, 10, "この鎖で、兜の上まで行けるね。"); yield return F(() => o.j == Otoko.J.Tatsu && o.bone == (int)B.Kabuto); w.fukkiTsuri = false; w.fukki = w.a.In((int)B.Kabuto, o.p); yield return F(() => w.iuT < 0); yield return Iu("h", "手本の、最後の一つは、見たかい。"); yield return Iu("k", "……ケサレテ、イマス。"); yield return Iu("h", "だろうね。……帝国は、あれが嫌いだった。"); q.on = true; w.Iu("h", "左の角、右の角、前立て。……三つとも、ここから同じ長さだ。"); Tegakari(() => q.hirakuTo <= 0, 16, "三本とも、のこしたままで。円は、三点で決まる。", 40, "手が来たら、鎖へ下りるか、かわす。あせらなくていい。");
        }
        /// <summary>最終問題の巨人：町へ歩き、兜の上の人を、残った左手ではらう</summary>
        IEnumerator Kyo5()
        {
            float t = 0; int n = 0; while (true)
            {
                u.Aruke(u.pos.z < 146 && u.Hima ? 2.2f : u.Hima ? 0 : 1.2f); if (w.K("kabuto").on && o.bone == (int)B.Kabuto && o.j != Otoko.J.Noboru) t += dt; if (t > (n == 0 ? 5.5f : w.nanido == 0 ? 13 : w.nanido == 1 ? 9 : 6.5f) && u.Hima && w.kime == null) { t = 0; n++; w.Iu("k", n == 1 ? "テ、ヲ、アゲマス。" : n == 2 ? "モウ、イチド、アゲマス。" : "ハイ。", 1.6f); Hint("kawasu"); if (n == 1) { yield return 1.0f; w.Iu("h", "はい、どうぞ。……当ててはいないよ。", 2.4f); } else yield return 0.5f; u.haraiOm = w.nanido == 0 ? 4.8f : w.nanido == 1 ? 6.0f : 7.4f; u.Yare(Ugoki.Waza.Harai, n % 2 == 1 ? 0 : 1); yield return F(() => u.Hima); } yield return 0;
            }
        }
        // ==================== 夜明け ====================
        IEnumerator KabutoBa() { yield return Bamen(KabutoE(), () => { }, () => Tsugi(7, false)); }
        IEnumerator KabutoE()
        {
            u.Aruke(0); var P = new V3(1.5f, 107.4f, -1.4f); o.Oku(u.At(B.Kabuto, P), Mt.PI + u.yaw); o.Engi("shiage", 1, 0, 0.1f, 1, 2); w.Iu("h", "まだだよ。……答えるのは、きみだ。", 2.8f); yield return E(3.0f, x => { o.p = u.At(B.Kabuto, P); w.me = 1 - 0.35f * x; Cam(60, u.At(B.Kabuto, new V3(-15, 113, 24)), u.At(B.Kabuto, new V3(0, 106, 0)), 46); });
            w.Iu("k", "メイレイガ……キコエマセン。", 2.5f); yield return E(2.7f, x => { o.p = u.At(B.Kabuto, P); w.me = 0.65f - 0.3f * x + 0.25f * MathF.Max(0, MathF.Sin(x * 34)) * (1 - x); Cam(61, u.At(B.Mune, new V3(7, 99.5f, 25)), u.At(B.Kabuto, new V3(0, 101.5f, 4)), 38); }); w.Iu("h", "うん。ここからは、きみの答案だ。", 2.6f); yield return E(2.8f, x => { o.p = u.At(B.Kabuto, P); Cam(62, u.At(B.Kabuto, new V3(5.5f - 0.6f * x, 110.2f, -8.5f)), u.At(B.Kabuto, new V3(0.4f, 108.6f, 6)), 46); });
        }
        static readonly V3 TATSU = new V3(0, 0, 122);
        IEnumerator Kohyo()
        {
            w.mokuhyo = false; w.buki = false; w.KeshikiModosu(); u.Oku(TATSU, 0); w.me = 0.35f; w.atamaMe = 0; u.udeDame = true; w.koware = 0.6f; w.ake = 0; w.mon = false; w.hana = -1; Mawasu(2.0f); Oku(new V3(18, Shima.Take(18, 179.5f), 179.5f), Mt.PI); yield return Bamen(KohyoE(), KohyoAto, Owari);
        }
        /// <summary>夜が明けた後の、しずかな姿（飛ばしても、同じ所で終わる）：槍を立てて、沖からの波を背で受ける巨人と、蹄の花丸。浜には、もうだれもいない</summary>
        void KohyoAto()
        {
            w.KeshikiModosu(); w.ake = 1; w.mon = true; w.me = 0; w.hibi = 0.08f; w.machi = 0.30f; w.inai = true; Na(2); if (u.waza != Ugoki.Waza.Nemuri) { if (u.waza != Ugoki.Waza.Tateru) { if (u.waza != Ugoki.Waza.Kuzure) u.Yare(Ugoki.Waza.Kuzure); Mawasu(7); u.Yare(Ugoki.Waza.Tateru); } Mawasu(6.5f); } if (w.hana < 0) Hanamaru(out _); w.hana = 1; if (o.p.x > -20) o.Oku(new V3(-26, Shima.Take(-26, 189.5f), 189.5f), 0); o.Engi("taiki", 1, 0, 0.3f, 1, 1);
        }
        /// <summary>沖からの、ふつうの波。巨人の背に当たって、そこで終わる</summary>
        void Yosenami() { yoseT += dt; float q = yoseT / 5.4f; q -= MathF.Floor(q); if (q < 0.84f) { w.kaeriH = 3.4f * MathF.Min(1, q * 4); w.kaeri = Mt.Lerp(0.66f, 1, q / 0.84f); } else if (w.kaeri >= 0) { w.kaeri = -1; w.Ev("s_yose", u.pos); } } float yoseT;
        /// <summary>花丸をかく所を、前の左の蹄の上に決める</summary>
        bool Hanamaru(out Atari.Ten g) { var hz = u.Hizume(1); w.hanaB = (int)B.MaeL3; if (!w.a.Ray(hz + new V3(0, 3.6f, 16), -V3.fwd, 20, Atari.MARUGOTO, out g)) return false; w.hanaP = w.a.In(g.bone, g.p + g.n * 0.12f); w.hanaN = w.a.InD(g.bone, g.n); w.hanaB = g.bone; return true; }
        void Saigo(int n, float x, float hidari = 0) { Cam(n, V3.Lerp(new V3(-58, 27, 268), new V3(-64, 31, 276), x), new V3(8, 47.5f, 122) + new V3(0.91f, 0, 0.41f) * (64 * hidari), 48.5f); }      // hidari 0〜1：日誌が左に出る分、巨人を右へ
        /// <summary>浜に立つ人の後ろから、巨人を見あげる。d はなれ、yoko 右へずらす、e 見あげる角（度）</summary>
        void Aogu(int n, float d, float yoko, float e, float fov) { var f = (u.pos - o.p).Ground.Unit; var r = V3.Cross(V3.up, f); var p = o.p - f * d + r * yoko; p.y = Shima.Take(p.x, p.z) + 1.0f; Cam(n, p, p + (f * MathF.Cos(e * Mt.D2R) + V3.up * MathF.Sin(e * Mt.D2R)) * 40, fov); }
        IEnumerator Owari() { float x = 0; owatta = true; w.bamen = true; w.Dayori("{\"k\":\"owari\",\"t\":" + (int)w.kiroku + ",\"o\":" + w.ochita + ",\"r\":" + w.kaeshi + ",\"u\":" + w.utareta + ",\"a\":" + ara.Count + ",\"d\":" + w.nanido + "}"); while (true) { x += dt; w.ake = MathF.Min(1, w.ake + dt * 0.1f); Yosenami(); Saigo(95, Mt.Sat(x / 60), Mt.Step(1.2f, 5.2f, x) * Mt.Sat((w.kame.yoko - 1.2f) / 0.4f)); yield return 0; } }
        IEnumerator KohyoE()
        {
            // 命令の消えた巨人と、沖から返ってくる波
            bool kita = false; void Nami(float sec) { if (kita) w.kaeri = MathF.Min(1, w.kaeri + dt / sec); }
            w.Iu("k", "センセイ。……ナニヲ、スレバ、イイデスカ。", 3.4f); o.Engi("taiki", 1, 0, 0, 1, 1); yield return E(3.6f, x => { w.me = 0.35f + 0.10f * MathF.Sin(x * 22) * (1 - x); Cam(70, new V3(-34 + 6 * x, 9, 232), u.At(B.Mune, new V3(0, 90, 0)), 56); });
            kita = true; w.kaeri = 0.10f; w.kaeriH = 9; w.Ev("s_kaeri", new V3(0, 0, -100)); w.Iu("h", "きみの立てた波が、岩に当たって、返ってきたね。", 3.5f); yield return E(3.7f, x => { Nami(13); Cam(71, new V3(74 - 3 * x, 24, 178), new V3(-34, 10, 10), 46); });
            w.Iu("h", "……うしろで、町が寝ているよ。", 2.7f); u.Yare(Ugoki.Waza.Kuzure); yield return E(3.0f, x => { Nami(13); Aogu(72, 12.5f - 0.5f * x, -3.4f, 25.5f, 66); });
            // 兜の中から見た、眠る町。窓が一つ、ともる
            var me = new V3(0, 102.5f, 11); yield return E(3.3f, x => { Nami(13); if (x > 0.30f) { if (w.mado == 0) w.Ev("s_mado", Shima.MADO, 1); w.mado = MathF.Min(1, w.mado + dt * 1.6f); } float z = Mt.Step(0.1f, 1, x); Cam(73, u.At(B.Kabuto, me), V3.Lerp(u.pos + new V3(0, 20, 110), Shima.MADO, 0.25f + 0.75f * z), 46 - 22 * z); });
            // 動かないはずの右腕が、槍を海へ立てる。波が、背でくだける
            u.Yare(Ugoki.Waza.Tateru); yield return E(1.7f, x => { Nami(13); Cam(74, u.pos + new V3(52, 30, 78), u.pos + new V3(12, 44 - 10 * x, 40), 54); }); w.kaeri = MathF.Max(w.kaeri, 0.93f); yield return E(4.6f, x => { w.ake = 0.10f * x; Nami(13); if (kita && w.kaeri >= 1) { kita = false; w.kaeri = -1; w.Ev("s_kudake", u.pos); } Aogu(75, 19, 4.2f, 24.5f, 60); }); if (kita) { kita = false; w.kaeri = -1; w.Ev("s_kudake", u.pos); }
            w.Ev("s_sazanami", o.p); yield return E(2.6f, x => Cam(76, o.p + new V3(0.95f, 0.66f, -1.75f), o.p + new V3(-0.10f, 0.10f, -0.30f), 40));
            w.Iu("k", "……シズカニ、シマス。", 2.6f); yield return E(3.6f, x => { if (x > 0.58f) { if (w.mado == 1) w.Ev("s_mado", Shima.MADO, 0); w.mado = MathF.Max(0, w.mado - dt * 2.5f); } Cam(77, u.At(B.Kabuto, me), Shima.MADO, 24 - 1.5f * x); }); w.mado = 0;
            w.Iu("h", "……それだよ。手本の、最後の一つは。", 3.2f); yield return E(3.5f, x => { w.ake = 0.10f + 0.03f * x; Kao(78, 30, 2.4f - 0.2f * x, 1.5f, 36, 1.5f); });
            // 受け取り
            var hz = u.Hizume(1); var ho = hz + new V3(-1.0f, 0, 12.5f); o.Oku(new V3(ho.x, Shima.Take(ho.x, ho.z), ho.z), Mt.PI); o.Engi("taiki", 1, 0, 0, 1, 1); w.Iu("k", "センセイ。……ワタシハ、ナニ、デスカ。", 3.2f); yield return E(3.5f, x => { w.ake = 0.13f + 0.02f * x; w.me = 0.35f + 0.08f * MathF.Sin(x * 20); Cam(79, u.At(B.Mune, new V3(10 - 1.5f * x, 97.5f, 25)), u.At(B.Kabuto, new V3(0, 101.5f, 4)), 40); }); w.Iu("h", "兵器としては、零点だ。", 2.5f); yield return E(2.8f, x => Kao(80, -24, 2.3f, 1.45f, 36, 1.45f));
            if (Hanamaru(out var g)) o.Oku(new V3(g.p.x - 0.4f, Shima.Take(g.p.x, g.p.z + 2.0f), g.p.z + 2.0f), Mt.PI); w.hana = 0; o.Engi("toru", 0.7f, 0.2f, 0.2f, 1, 1); w.Iu("h", "……目録には、『防波堤』とあったね。", 3.2f); yield return E(4.6f, x => { w.hana = Mt.Step(0.06f, 0.92f, x); Cam(81, o.p + new V3(-2.6f - 0.6f * x, 2.0f, 6.4f + 0.8f * x), w.a.Out(w.hanaB, w.hanaP) + V3.up * -0.4f, 48); }); w.hana = 1;
            o.Oku(o.p, 0.30f); w.Iu("h", "うん。合っている。……確かに、受け取ったよ。", 3.7f); o.Engi("taiki", 1, 0, 0.4f, 1, 1); yield return E(3.9f, x => { w.ake = 0.15f + 0.05f * x; float yo = Mt.Sat((w.kame.yoko - 0.75f) / 0.8f); Cam(82, o.p + new V3(0.75f - 0.35f * yo, 1.15f, 3.7f - 0.25f * x), o.p + new V3(-0.30f - 1.05f * yo, 2.05f, 0), 44); }); Na(2);
            w.Iu("k", "……ボウハテイ、デス。", 2.5f); yield return E(2.8f, x => { w.me = 0.35f + 0.30f * MathF.Sin(x * Mt.PI); w.ake = 0.20f + 0.03f * x; Cam(83, new V3(-88 + 5 * x, 7, 203), u.pos + new V3(4, 47, 14), 54); }); w.Iu("h", "……よく、頑張ったね。", 2.8f); yield return E(3.2f, x => { w.me = 0.35f * (1 - 0.5f * x); w.ake = 0.23f + 0.05f * x; Kao(84, 24, 1.9f - 0.1f * x, 1.52f, 34, 1.54f); }); w.Ev("s_kieru", w.KyoKao); yield return E(3.6f, x => { w.me = MathF.Max(0, 0.17f * (1 - x * 2.2f)); w.ake = 0.28f + 0.10f * x; w.hibi = 1 - 0.92f * x; Cam(85, u.pos + new V3(-20, 70, 60), u.At(B.Kabuto, new V3(0, 99, 4)), 44); }); w.me = 0;
            // 夜明け
            o.Oku(new V3(-26, Shima.Take(-26, 182), 182), 0); o.Engi("aruki", 1, 0, 0, 1, 1); w.Iu("h", "日誌には……『異状なし』、と。", 3.0f); yield return E(5.4f, x => { w.ake = 0.38f + 0.42f * x; w.machi = 0.30f * x; Yosenami(); var s = o.p + V3.fwd * (1.25f * dt); o.p = new V3(s.x, Shima.Take(s.x, s.z), s.z); Cam(86, new V3(-37 + 2.5f * x, 3.4f, 171), new V3(-5, 17.5f + 1.5f * x, 215), 62); }); o.Engi("taiki", 1, 0, 0.4f, 1, 1); yield return E(1.6f, x => { w.ake = 0.80f + 0.10f * x; Yosenami(); Kao(87, 38, 2.6f, 1.5f, 36, 1.5f); }); w.Iu("h", "二人とも、気をつけて帰るんだよ。", 2.9f); yield return E(3.0f, x => { w.ake = 0.90f + 0.10f * x; Yosenami(); Kao(88, 30, 2.1f, 1.5f, 34, 1.5f); });
            // 朝の風が、宿直の札をさらう。その下の紋が、朝日に光る
            void Eri(float d) { var hi = V3.Dir(o.yaw - Mt.PI / 2); Cam(89, o.p + V3.Dir(o.yaw + 12 * Mt.D2R) * d + V3.up * 1.50f + hi * 0.06f, o.p + V3.up * 1.47f + hi * 0.08f, 30); }
            yield return E(0.6f, x => Eri(1.12f)); w.mon = true; w.Ev("s_fuda", o.Mune + V3.up * 0.25f); yield return E(1.0f, x => Eri(1.12f - 0.04f * x)); w.Ev("s_mon_hikaru", o.Mune + V3.up * 0.25f); yield return E(2.2f, x => Eri(1.08f - 0.10f * x)); w.Ev("s_kane4", o.p); w.inai = true; yield return E(4.6f, x => { Yosenami(); Saigo(95, 0); });
        }
    }
}
