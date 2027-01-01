using System;
using System.Collections;

namespace Saiten
{
    using B = Kyohei.B;

    /// <summary>問二（腹の中の機関室）と、問三（背から首、頭の上）</summary>
    public sealed partial class Shiken
    {
        // ==================== 問二：機関室 ====================
        IEnumerator Mon2(bool tsuzuki)
        {
            var ki = w.ki; var q = ki.jiku; u.Oku(new V3(0, 0, 30), 0); w.Naka(true); q.on = false; Oku(Kikan.IRI + V3.fwd * 1.2f, 0, Atari.JI); w.fukki = Kikan.IRI + V3.fwd * 1.2f; w.fukkiBone = Atari.JI; w.fukkiYaw = 0; w.fukkiTsuri = false; Toi(2, "二点をむすぶ、最短の道を示せ。"); mato = () => new V3(0, 1.2f, Kikan.TANI0);
            for (int i = 0; i < 2; i++) { var n = Kikan.NEDOKO[i]; float s = MathF.Sign(n.x); w.tai.Dasu(n, s > 0 ? -Mt.PI / 2 : Mt.PI / 2, Atari.JI, true); }
            w.kimeta = _ => { main.Hajime(KikanBa()); }; yield return 0.9f; w.Iu("h", "おじゃまするよ。……防波堤に、機関室とはね。"); bool oki = false; yield return F(() => { foreach (var k in w.tai.k) if (k.j == Kihei.J.Okiru) oki = true; return oki || o.p.z > 11.5f; }); if (oki) { w.Iu("h", "起こしてしまったか。すまないね。"); yield return 3.0f; }
            yield return F(() => o.p.z > 9.5f && w.iuT < 0); w.Iu("h", "橋が、落ちている。積む時に、ぶつけたね。……減点。"); Hint("sen"); Tegakari(() => o.p.z < Kikan.TANI0 + 1, 14, "金の輪が、手前と、向こうに一つずつ。二点をむすべば、道になる。", 32, "手前の輪に一本。向こうの輪に、もう一本。", 52, "線ができたら、下で跳べば、のれるよ。");
            yield return F(() => o.j == Otoko.J.Suberu || o.p.z > Kikan.TANI1); w.Iu("h", "最短の道だ。まっすぐは、気持ちがいいね。"); yield return F(() => o.p.z > Kikan.TANI1 && o.j == Otoko.J.Tatsu); hito = null; w.fukki = new V3(0, Kikan.OKU, 38.6f); mato = () => new V3(ki.jou[0] < 1 ? Kikan.JOU_X[0] : Kikan.JOU_X[1], Kikan.SENKO_Y, Kikan.MON); yield return 1.4f;
            if (ki.senko) { w.Iu("h", "熱い線だね。三角定規なら、いつも直角に曲げられる。"); Hint("hansha"); Tegakari(() => ki.senko, 16, "錠は、奥の壁に二つ。線の中を歩いて、曲がる先を、そこへ合わせる。", 36, "定規を構えたまま、横へ歩いてごらん。"); } yield return F(() => ki.jou[0] >= 1 || ki.jou[1] >= 1); w.Iu("h", "九十度。……うん、きれいに返った。"); yield return F(() => ki.monTo > 0); hito = null; w.Iu("h", "開いた。線は、消しておこう。……来たことは、内緒だからね。");
            mato = () => q.C; q.on = true; for (int i = 0; i < 2; i++) { var k = w.tai.Dasu(new V3(i == 0 ? -6.2f : 6.4f, Kikan.OKU, 58.5f + i * 2.5f), Mt.PI, Atari.JI); if (k != null) { k.matsu = 2.5f + i * 1.5f; k.niwaB = Atari.JI; k.niwa = new V3(0, Kikan.OKU, 61.5f); k.niwaR = 8.2f; } } yield return F(() => o.p.z > Kikan.MON + 1.5f); w.fukki = new V3(0, Kikan.OKU, 54.2f); w.Iu("h", "大きな、はずみ車だ。ここが、この子の心臓だね。");
            Tegakari(() => q.hirakuTo <= 0, 14, "回っていても、軸からの長さは変わらない。三つとも、同じだ。", 34, "三本とも刺せば、車は止まる。", 60, "軸は高い。左右の昇り台で、上がれるよ。"); yield return F(() => q.hirakuTo > 0); Tegakari(() => q.Aki, 4, "止まった。昇り台で、軸の高さまで上がろう。"); yield return F(() => q.Aki && o.p.y > 0.5f && o.p.z > 62); Hint("tsuku");
        }
        /// <summary>はずみ車を止めた後：蒸気に吹き上げられて、背の上へ</summary>
        IEnumerator KikanBa() { yield return Bamen(KikanE(), () => { }, () => Tsugi(4, false)); }
        IEnumerator KikanE()
        {
            var ki = w.ki; w.tai.Kesu(); ki.fuku = false; o.Oku(new V3(0, Kikan.OKU, 62.2f), 0); o.bone = Atari.JI; o.Engi("shiage", 1, 0, 0, 2, 1); yield return E(2.6f, x => Cam(30, new V3(-6.5f + x, 0.6f, 58.5f), new V3(0.4f, 3.6f, 69), 54)); w.Iu("k", "オナカガ……アツイ、デス。", 2.6f); ki.ro = 1.9f; w.Ev("s_jouki", ki.ana[2].p, 1, default, 9); yield return E(2.8f, x => { ki.ro = 1.9f + 0.5f * x; Cam(31, new V3(4.2f, 7.5f, 30), new V3(0, -5 + 3 * x, 24), 58); });
            o.Engi("taiki", 1, 0, 0.3f, 1, 1); w.Iu("h", "食べすぎだよ。……わたしを。", 2.4f); yield return E(2.5f, x => Kao(32, -26, 2.2f - 0.15f * x, 1.45f, 36, 1.45f)); w.Ev("s_baku", o.p); for (int i = 0; i < 3; i++) w.Ev("s_jouki", o.p + new V3((i - 1) * 1.4f, 0, 0.6f), 1, default, 9); o.Engi("hidan", 0.7f, 0, 0.1f, 1, 1); yield return E(0.7f, x => { o.p += V3.up * (dt * 26 * x); Cam(33, new V3(-4.5f, 0.2f, 57), new V3(0, 1 + 4 * x, 63), 58); }); w.Dayori("{\"k\":\"maku\",\"on\":2}"); yield return 0.25f;
            // 外：首の付け根の弁から、蒸気といっしょに飛び出す
            w.Naka(false); u.Oku(new V3(0, 0, 34), 0); u.tobira = u.tobiraTo = u.hashigo = u.hashigoTo = 0; Mawasu(0.6f); u.Yare(Ugoki.Waza.Buru, 0, default, 0.7f); var sita = Se(); w.Dayori("{\"k\":\"maku\",\"on\":0}"); w.Ev("s_fukidasu", sita, 1, V3.up); V3 a0 = sita, a1 = sita + V3.up * 13; o.Engi("hidan", 0.5f, 0.1f, 0, 1, 1); yield return E(1.5f, x => { float h = MathF.Sin(MathF.Min(x * 1.02f, 1) * Mt.PI * 0.5f); o.p = V3.Lerp(a0, a1, h); o.yaw = x * 4.0f; Cam(34, Se() + new V3(-19, 9, 25), Se() + V3.up * (3 + 7 * h), 50); });
            o.Engi("shimau", 1.2f, 0, 0.2f, 1, 2); yield return E(0.75f, x => { o.p = V3.Lerp(a1, Se(), x * x); o.yaw = 4.0f + 2.28f * x; Cam(34, Se() + new V3(-19, 9, 25), Se() + V3.up * (10 - 7 * x), 50); }); o.yaw = 0; o.p = Se(); w.Ev("o_chakuchi_o", o.p, 1); o.Engi("rei", 1.3f, 0.7f, 0.12f, 1, 1); w.Iu("h", "出口は、上だったか。……案内板が、無い。減点。", 3.4f); yield return E(3.5f, x => { o.p = Se(); Kao(35, 24, 3.0f - 0.3f * x, 1.5f, 40, 1.35f); });
        }

        // ==================== 問三：背から首、頭の上 ====================
        /// <summary>首の付け根の、立てる所</summary>
        static readonly V3 SE = new V3(0, 70.8f, 8.3f); V3 Se() { var p = u.At(B.Kubi1, SE); return w.a.Ray(p + V3.up * 4, -V3.up, 8, Atari.MARUGOTO, out var t) ? t.p : p; }
        IEnumerator Mon3(bool tsuzuki)
        {
            var q = w.K("atama"); if (!tsuzuki) { u.Oku(new V3(0, 0, 34), 0); u.tobira = u.tobiraTo = u.hashigo = u.hashigoTo = 0; w.me = 1; Mawasu(0.8f); Oku(Se(), 0, (int)B.Kubi1); } w.fukki = w.a.In((int)B.Kubi1, Se()); w.fukkiBone = (int)B.Kubi1; w.fukkiYaw = 0; w.fukkiTsuri = false; q.on = false; kaiwa = true; w.kimeta = _ => { kyo.Yame(); main.Hajime(AtamaBa()); }; Toi(3, "六つの点から、等しい三点を選べ。"); mato = () => o.bone == (int)B.Atama ? q.C : u.At(B.Kubi2, new V3(0, 90, 36)); atamaZumi = 0; kyo.Hajime(Kyo3());
            yield return 1.0f; yield return Iu("k", "ナカミヲ、ミマシタネ。"); yield return Iu("h", "見たとも。整理整頓は、九十点だ。"); yield return Iu("k", "……アリガトウ、ゴザイマス。"); w.Iu("h", "目録は、零点だがね。"); kaiwa = false; Tegakari(() => o.bone != (int)B.Atama, 20, "たてがみを登れば、頭の上に出られそうだ。", 45, "首の紅い毛を、前へ、前へだ。"); yield return F(() => o.bone == (int)B.Atama && o.j == Otoko.J.Tatsu); hito = null; w.fukki = w.a.In((int)B.Atama, u.At(B.Atama, new V3(0, 93.4f, 42.5f))); w.fukkiBone = (int)B.Atama;
            // 静けさ：遠くの海に、ひかり
            yield return 1.0f; var m0 = mato; mato = null; w.Ev("s_hikari", u.pos + new V3(60, 40, 900)); yield return 0.7f; w.Iu("h", "……あちらは、あの二人か。", 2.4f); yield return 2.0f; w.Ev("s_hikari", u.pos + new V3(-40, 40, 900)); yield return 0.9f; w.Iu("h", "なら、こちらは、わたしの受け持ちだ。", 2.8f); yield return 2.5f; mato = m0; q.on = true; w.Iu("h", "鋲が六つ。三つは、にせ物だね。", 2.8f); Hint("nage3"); Tegakari(() => q.hirakuTo <= 0, 12, "まん中からの長さを、目ではかる。等しいのは、三つだけだ。", 30, w.nanido == 0 ? "光っている鋲が、本物だよ。" : "近すぎる物、遠すぎる物は、使わない。", 55, "ずれたら、円は描けない。それで、いいんだ。描き直せばいい。");
        }
        int atamaZumi; bool kaiwa;
        /// <summary>問三の巨人：町へ歩きながら、首では身ぶるい、頭では棹立ち</summary>
        IEnumerator Kyo3()
        {
            float kubi = 0, atama = 0, yasumi = 4; int n = 0; while (true)
            {
                u.miruW = Mt.Damp(u.miruW, o.bone == (int)B.Atama ? 0.7f : 0, 0.6f, dt); u.miru = o.Mune; if (!u.Hima) { yield return 0; continue; } u.Aruke(u.pos.z < 104 ? 2.4f : 0); yasumi -= dt; if (kaiwa) { yield return 0; continue; } bool ue = o.bone == (int)B.Atama && w.K("atama").on; if (Noru(o.bone, B.Kubi1, B.Kubi2) || o.j == Otoko.J.Noboru && !ue) kubi += dt; if (ue) atama += dt; if (w.kime != null) { yield return 0; continue; }
                if (o.bone != (int)B.Atama && kubi > (n == 0 ? 6.5f : 11) && yasumi <= 0) { n++; kubi = 0; w.Iu("k", n == 1 ? "クビガ、カユイ、デス。" : "マダ、カユイ、デス。", 1.8f); Hint("nigi"); w.Ev("s_kishimi", o.p); yield return 1.0f; u.Yare(Ugoki.Waza.Buru, 0, default, w.nanido == 0 ? 1.8f : 2.4f); yield return F(() => u.Hima); yasumi = w.nanido == 2 ? 5 : 8; continue; }
                if (ue && atama > (atamaZumi == 0 ? 15 : w.nanido == 2 ? 10 : 14) && yasumi <= 0) { atama = 0; atamaZumi++; bool sao = atamaZumi % 2 == 1; w.Iu("k", atamaZumi == 1 ? "オリテ、クダサイ。" : sao ? "オリテ、クダサイ、マセ。" : "カユイ、デス。", 2.0f); if (atamaZumi == 1) { yield return 1.2f; w.Iu("h", "ていねいに言っても、だめだよ。……つかまろう。", 2.4f); } Hint("nigi"); w.Ev("s_kishimi", o.p); u.Aruke(0); yield return F(() => !u.aruku || u.haya < 0.1f); yield return 0.4f; if (w.kime != null || o.bone != (int)B.Atama) continue; u.Yare(sao ? Ugoki.Waza.Sao : Ugoki.Waza.Buru, 0, default, sao ? (w.nanido == 0 ? 2.4f : 3.6f) : 2.2f); yield return F(() => u.Hima); yasumi = w.nanido == 2 ? 6 : 10; continue; }
                yield return 0;
            }
        }
        IEnumerator AtamaBa() { yield return Bamen(AtamaE(), () => { }, () => Tsugi(5, false)); }
        /// <summary>馬の頭の上で話す間：人を、いつも頭といっしょに動かす</summary>
        static readonly V3 UE = new V3(0, 93.5f, 41.8f); IEnumerator Ue(float sec, Action<float> f) { return E(sec, x => { o.p = u.At(B.Atama, UE); o.yaw = Mt.PI + u.yaw; f(x); }); }
        IEnumerator AtamaE()
        {
            u.Aruke(0); if (u.pos.z > 100 || !u.Hima) { } var q = w.K("atama"); o.Oku(u.At(B.Atama, UE), Mt.PI + u.yaw); o.bone = (int)B.Atama; o.Engi("shiage", 1, 0, 0.1f, 1, 2); u.miruW = 0; w.atamaMe = 1; yield return Ue(2.6f, x => { w.atamaMe = x < 0.35f ? 1 : MathF.Max(0, 1 - (x - 0.35f) * 4 + 0.5f * MathF.Max(0, MathF.Sin(x * 60)) * (1 - x)); Cam(40, u.At(B.Dou, new V3(-17, 80, 92 - 4 * x)), u.At(B.Atama, new V3(0, 79, 56)), 46); }); w.atamaMe = 0; w.Iu("k", "ウマ……ミエマセン。", 2.4f); yield return Ue(2.4f, x => Cam(41, u.At(B.Dou, new V3(11, 97, 62)), u.At(B.Mune, new V3(0, 98, 0)), 44)); o.Engi("taiki", 1, 0, 0.3f, 1, 1);
            var ka = new V3(0, 101.5f, 4); w.Iu("k", "ソノ、エンノ、カキカタ。……テホンノ、キロクニ、アリマス。", 3.7f); yield return Ue(3.8f, x => { w.me = 0.62f + 0.38f * MathF.Abs(MathF.Sin(x * 11)); Cam(42, u.At(B.Mune, new V3(-10 + 2 * x, 97, 27)), u.At(B.Kabuto, ka), 40); }); w.me = 1; w.Iu("k", "ナマエハ……ケサレテ、イマス。", 2.5f); yield return Ue(2.6f, x => Cam(43, u.At(B.Mune, new V3(5, 99.5f, 24 - 2 * x)), u.At(B.Kabuto, ka), 34));
            w.Iu("h", "……古い手本だ。まだ、使っていたんだね。", 3.2f); yield return Ue(3.5f, x => Kao(44, 62 - 6 * x, 2.1f, 1.55f, 36, 1.5f)); w.Iu("k", "……センセイ、ト、ヨンデモ、イイデスカ。", 3.0f); yield return Ue(3.2f, x => Cam(45, o.p + V3.up * 1.7f + u.Mae * (4.8f + 0.6f * x) + V3.Cross(V3.up, u.Mae) * 1.5f, u.At(B.Mune, new V3(0, 101, 0)), 52)); w.Iu("h", "……好きに、呼ぶといい。", 2.3f); yield return Ue(2.5f, x => Kao(46, 26, 1.9f - 0.1f * x, 1.52f, 34, 1.54f));
            w.Iu("k", "センセイ。ワタシノ、ヤリヲ、ミテ、クダサイ。", 3.0f); u.Yare(Ugoki.Waza.Tsuki, 0, o.p, 0); yield return Ue(2.9f, x => { u.Nerau(o.p + u.Mae * 30); Cam(47, o.p + V3.up * 1.5f + u.Mae * 4.6f + V3.Cross(V3.up, u.Mae) * -1.6f, u.At(B.Mune, new V3(4, 104, 0)), 60); }); w.Iu("h", "ほう。見せてごらん。", 2.0f); yield return Ue(2.0f, x => Kao(48, -20, 2.1f, 1.5f, 36, 1.5f));
        }
    }
}
