using System;
using System.Collections;
using System.Collections.Generic;

namespace Saiten
{
    using B = Kyohei.B;

    /// <summary>
    /// 自動の遊び役。人と同じ操作（Te）だけで、始まりから夜明けまでを通して遊ぶ。
    /// 使うのは、検査（クラウド・書き出したページ）と、Unity の画面で「登って戦う所」を見せる時。人の遊びには出てこない
    /// </summary>
    public sealed class Asobi
    {
        readonly Sekai w; readonly Shiken ex; readonly Shirube s; readonly Stack<IEnumerator> st = new Stack<IEnumerator>(); Te t; float dt, tobuT; bool ok; const int JI = Atari.JI;
        /// <summary>場面を飛ばす。だめだった。いま、している事。通した秒。記録の書き先</summary>
        public bool tobasu, dame, owari; public string nani = ""; public float time; public Action<string> kaku;
        public Asobi(Sekai w) { this.w = w; ex = w.ex; s = new Shirube(w.o); st.Push(Zen()); }
        /// <summary>1 コマぶんの操作を決める</summary>
        public Te Tick(float dt)
        {
            this.dt = dt; time += dt; t = default; if (tobasu && ex.Tobaseru) { tobuT += dt; if (tobuT > 0.5f) { tobuT = 0; ex.skip = true; } } else tobuT = 0; if (w.Modoreru) { t.nageJ = w.maeT > 0.35f; return t; } if (w.sukui) { t.nageJ = w.sukuiT > 0.3f; return t; }
            for (int g = 0; g < 200 && st.Count > 0; g++) { var e = st.Peek(); if (!e.MoveNext()) { if (st.Count > 0 && st.Peek() == e) st.Pop(); continue; } if (e.Current is IEnumerator n) { st.Push(n); continue; } break; } return t;
        }
        void Kaku(string q) { nani = q; kaku?.Invoke($"{time,7:0.00} {q} {Doko()}"); }
        string Doko() { var o = w.o; return $"p={o.p} j={o.j} 骨={(o.bone < 0 ? "-" : o.bone >= (int)B.N ? "台" + (o.bone - (int)B.N) : ((B)o.bone).ToString())} 握{o.aku:0.00} 余裕{w.yoyu} 段{ex.dan} 巨{w.u.waza} 位{w.u.pos}"; }
        bool Dame { get { return ex.makeT > 0; } }

        // ---------- 通し ----------
        IEnumerator Zen() { while (!ex.owatta) { int d = ex.dan; yield return Dan(d); Kaku($"===== 段 {d} {(ok ? "○" : "×")}"); if (!ok) { dame = true; yield break; } } owari = true; }
        IEnumerator Dan(int d)
        {
            ok = false; switch (d)
            {
                case 0: yield return Matsu(() => ex.dan == 1, 110); break; case 1: yield return Mon1(); if (ok) yield return Matsu(() => ex.dan == 2, 70); break; case 3: yield return Mon2(); break; case 4: yield return Mon3(); break; case 5: yield return Mon4(); break; case 6: yield return Mon5(); break; case 7: yield return Matsu(() => ex.owatta, 120); break;
                case 2: yield return Matsu(() => w.tai.Ikiteru > 0, 1); yield return Tatakau(60); yield return IkuW(w.u.pos + Q4.Yaw(w.u.yaw) * new V3(0, 0, 30), 5, 20); yield return IkuW(w.u.pos + Q4.Yaw(w.u.yaw) * new V3(0, 0, 18), 3, 12); yield return Iku(B.Hashigo, Kyohei.HASHIGO - V3.up * 17.5f, 2.4f, 25); if (!ok) yield break; yield return Iku(B.Hashigo, Kyohei.HASHIGO - V3.up * 1.0f, 1.2f, 25); yield return Matsu(() => ex.dan == 3, 30); break;
            }
        }

        // ---------- 手足 ----------
        IEnumerator Matsu(Func<bool> f, float max) { float a = time; while (!f() && time - a < max) { if (Dame) { ok = false; yield break; } yield return null; } ok = f(); }
        /// <summary>骨 b の点（もとの姿）まで行く</summary>
        IEnumerator Iku(B b, V3 p, float r, float max) { s.Iku((int)b, p, r); return IkuS(max, b + " " + p); } IEnumerator IkuW(V3 p, float r, float max) { s.Iku(-1, p, r); return IkuS(max, "世界 " + p); } IEnumerator Naka(V3 p, float r, float max) { s.Iku(JI, p, r); return IkuS(max, "中 " + p); }
        IEnumerator IkuS(float max, string na)
        {
            float a = time; while (s.on && time - a < max && !Dame) { if (w.bamen) { yield return null; continue; } var q = s.Te(dt); if (w.o.j == Otoko.J.Noboru) w.kame.Muku(w.o.yaw); else q = Mawari(q); if (w.u.waza == Ugoki.Waza.Fumi && w.o.bone < 0 && w.u.wt > 1.7f && w.u.wt < 2.1f) q.nigiJ = q.nigi = true; t = q; if (w.sukui && w.sukuiT > 0.2f) t.nageJ = true; yield return null; }
            ok = !s.on; Kaku($"{(ok ? "○" : "×")} {na} {time - a:0.0}秒 残{s.Nokori:0.0}");
        }
        /// <summary>世界の向きの操作を、いまのカメラから見た向きに直す</summary>
        Te Mawari(Te q) { float c = MathF.Cos(-w.kame.yaw), n = MathF.Sin(-w.kame.yaw), x = q.x * c + q.y * n, y = -q.x * n + q.y * c; q.x = x; q.y = y; return q; }
        void Miru(V3 p) { var d = p - w.kame.pos; w.kame.Muku(d.Yaw, -MathF.Atan2(d.y, d.Flat)); }
        bool Goto(float n) { return (int)(time * 60) % (int)n == 0; }
        /// <summary>まだ刺していない、本物の鋲</summary>
        /// <summary>検査用：はじめの n 回は、まぎらわしい鋲を一つまぜて、わざと円をまちがえる</summary>
        public int machigai; Byo Tsugi(Kyusho k) { if (machigai > 0) foreach (var b in k.byo) if (!b.hon && b.choku < 0 && w.c.Sasatta == 0 && w.c.Nokori == 3) return b; foreach (var b in k.byo) if (b.hon && b.choku < 0) { bool tobu = false; foreach (var h in w.c.hon) if (h.s == Choku.S.Tobu && h.to.byo == b) tobu = true; if (!tobu) return b; } return null; }
        /// <summary>鋲へ投げて、円をかく</summary>
        IEnumerator En(Kyusho k, float max) { float a = time; while (time - a < max && k.hirakuTo <= 0 && !Dame) { var go = Tsugi(k); if (go != null) { Miru(go.P); if (w.c.aru && w.c.nerai.byo == go) t.nageJ = true; } yield return null; } ok = k.hirakuTo > 0; Kaku($"円 {k.id} {(ok ? "○" : "×")} {time - a:0.0}秒"); }
        IEnumerator Tsuku(Kyusho k, float max) { float a = time; while (time - a < max && !k.koware && !Dame) { Miru(k.C); if (w.kime == null && k.Aki && Goto(20)) t.tsukuJ = true; yield return null; } ok = k.koware; Kaku($"突き {k.id} {(ok ? "○" : "×")} {time - a:0.0}秒"); }
        /// <summary>近くの、ねらえる印（金の輪）へ投げる</summary>
        IEnumerator Nage(V3 p, float max) { float a = time; int n0 = w.c.Nokori; ok = false; while (time - a < max && !Dame) { Miru(p); if (w.c.aru && (w.c.neraiP - p).Len < 0.8f && n0 == w.c.Nokori) t.nageJ = true; yield return null; foreach (var h in w.c.hon) if (h.s == Choku.S.Sasaru && (h.p - p).Len < 1.0f) { ok = true; yield break; } } Kaku($"投げ × {p} {w.c.aru} {w.c.neraiP}"); }
        /// <summary>機兵と戦う：弾は定規で返し、近づいて突く</summary>
        IEnumerator Tatakau(float max)
        {
            float a = time; while (time - a < max && w.tai.Ikiteru > 0 && !Dame)
            {
                if (w.bamen) { yield return null; continue; } Kihei k = null; float best = 99; foreach (var q in w.tai.k) if (q.ikiteru && q.j != Kihei.J.Neru && (!w.naka || q.p.z > Kikan.TANI1) && (q.p - w.o.p).Len < best) { best = (q.p - w.o.p).Len; k = q; } if (k == null) break; var d = (k.p - w.o.p).Ground;
                if (w.naka && (k.p.z - Kikan.MON) * (w.o.p.z - Kikan.MON) < 0 || w.naka && MathF.Abs(w.o.p.z - Kikan.MON) < 1.2f && MathF.Abs(w.o.p.x) > 1.7f) d = (new V3(0, 0, k.p.z > Kikan.MON ? Kikan.MON + 2.5f : Kikan.MON - 2.5f) - w.o.p).Ground; w.kame.Muku(d.Yaw);
                bool kuru = false; foreach (var q in w.tai.tama) if (q.on && !q.kaeshi && (q.p - w.o.Mune).Len < 4.2f) kuru = true; bool utsu = false; foreach (var q in w.tai.k) if (q.j == Kihei.J.Tame && q.jt > 0.6f || q.j == Kihei.J.Naguru && q.jt > 0.42f && q.jt < 0.8f && (q.p - w.o.p).Len < 3.4f) utsu = true;
                if (kuru || utsu && best < 5) { t.uke = true; t.ukeJ = !w.o.ukeru; } else { if (best > 2.4f) t.y = 1; else if (Goto(24)) t.tsukuJ = true; } yield return null;
            }
            ok = w.tai.Ikiteru == 0; Kaku($"戦い 残{w.tai.Ikiteru} {time - a:0.0}秒 返し{w.kaeshi} 打たれ{w.utareta}");
        }
        bool Yureru { get { return w.u.waza == Ugoki.Waza.Buru || w.u.waza == Ugoki.Waza.Sao; } }
        /// <summary>体の上で、点へ。巨人がゆれたら、しがみつく</summary>
        IEnumerator Noboru(B b, V3 p, float r, float max) { s.Iku((int)b, p, r); float a = time; while (s.on && time - a < max && !Dame) { if (w.bamen) { yield return null; continue; } if (Yureru) { t.nigi = true; t.nigiJ = !w.o.shigami; yield return null; continue; } var q = s.Te(dt); if (w.o.j == Otoko.J.Noboru) w.kame.Muku(w.o.yaw); else q = Mawari(q); t = q; if (w.sukui && w.sukuiT > 0.2f) t.nageJ = true; yield return null; } ok = !s.on; Kaku($"{(ok ? "○" : "×")} {b} {p} {time - a:0.0}秒 残{s.Nokori:0.0}"); }
        /// <summary>鋲を狙いながら、ゆれたら手すりへ。円がひらいたら、突く</summary>
        IEnumerator Ue(Kyusho k, V3[] tesuri, B hone, float max, Func<bool> abunai = null)
        {
            float a = time; while (time - a < max && !Dame && !k.koware)
            {
                if (w.bamen) { yield return null; continue; } bool mae = w.time - w.iuKt < 1.6f && (w.iuK.Contains("オリテ") || w.iuK.Contains("カユイ")); if (mae || Yureru)
                {
                    if (w.o.j != Otoko.J.Noboru) { V3 best = tesuri[0]; foreach (var q in tesuri) if ((w.u.At(hone, q) - w.o.p).Len < (w.u.At(hone, best) - w.o.p).Len) best = q; var d = (w.u.At(hone, best) - w.o.p).Ground; w.kame.Muku(0); t.x = d.Unit.x; t.y = d.Unit.z; t.nigi = true; t.nigiJ = Goto(12); } else { t.nigi = true; t.nigiJ = !w.o.shigami; } yield return null; continue;
                }
                if (w.o.j == Otoko.J.Noboru && w.u.Hima) { w.kame.Muku(w.o.yaw); t.y = 1; t.tobuJ = Goto(40); yield return null; continue; } if (abunai != null && abunai()) { t.nigiJ = true; yield return null; continue; }
                if (k.hirakuTo <= 0) { var go = Tsugi(k); if (go != null) { Miru(go.P); if (w.c.aru && w.c.nerai.byo == go) t.nageJ = true; } } else { Miru(k.C); if (w.kime == null && k.Aki && Goto(20)) t.tsukuJ = true; } yield return null;
            }
            ok = k.koware; Kaku($"急所 {k.id} {(ok ? "○" : "×")} {time - a:0.0}秒 落ちた{w.ochita} 打たれ{w.utareta}");
        }

        // ---------- 五つの問 ----------
        IEnumerator Mon1()
        {
            var u = w.u; float a = time; while (time - a < 90 && !Dame)
            {
                yield return IkuW(u.pos + Q4.Yaw(u.yaw) * new V3(u.time % 40 < 20 ? 11 : -11, 0, -1), 5, 30); int leg = (w.o.p - u.Hizume(0)).Flat < (w.o.p - u.Hizume(1)).Flat ? 0 : 1; float g = leg == 0 ? 1 : -1; var b = leg == 0 ? B.MaeR2 : B.MaeL2;
                yield return Iku(b, new V3(11 * g, 6, 14), 4.6f, 12); if (!ok) continue; yield return Iku(b, new V3(13.4f * g, 19.6f, 9.2f), 1.5f, 22); if (!ok) continue; yield return Matsu(() => w.o.j == Otoko.J.Tatsu, 1.5f); var k = w.kyu[leg]; yield return En(k, 12); if (!ok) continue; yield return Tsuku(k, 6); if (ok) yield break;
            }
            ok = false;
        }
        IEnumerator Mon2()
        {
            var ki = w.ki; yield return Matsu(() => ex.dan == 3 && !w.bamen, 5); yield return Naka(new V3(0, 0, 12.6f), 0.8f, 14); if (!ok) yield break; yield return Nage(Kikan.KUI0, 6); if (!ok) yield break; yield return Nage(Kikan.KUI1, 8); if (!ok) yield break; yield return Matsu(() => w.nSen > 0, 2);
            float a = time; while (time - a < 6 && w.o.j != Otoko.J.Suberu) { w.kame.Muku(0); t.tobuJ = Goto(20); yield return null; } yield return Matsu(() => w.o.j == Otoko.J.Tatsu, 12); Kaku("わたった"); if (w.o.p.z < Kikan.TANI1) { ok = false; yield break; }
            // 熱い線を、定規で返す
            a = time; while (time - a < 40 && ki.monTo <= 0 && !Dame) { float x = ki.jou[0] < 1 ? Kikan.JOU_X[0] : Kikan.JOU_X[1]; var d = new V3(x, 0, Kikan.SENKO_Z) - w.o.p; w.kame.Muku(0); bool iru = MathF.Abs(w.o.p.z - Kikan.SENKO_Z) < 0.8f; t.uke = true; t.ukeJ = !w.o.ukeru; if (!iru) { t.x = Mt.Clamp(d.x, -1, 1); t.y = Mt.Clamp(d.z, -1, 1); } else { t.x = Mt.Clamp(d.x * 1.4f, -1, 1); t.y = Mt.Clamp(d.z * 2, -1, 1); } yield return null; } Kaku($"門 {ki.monTo} 錠{ki.jou[0]:0.0},{ki.jou[1]:0.0}"); if (ki.monTo <= 0) { ok = false; yield break; }
            yield return Naka(new V3(0, Kikan.OKU, 55), 1.0f, 20); if (!ok) yield break; yield return Tatakau(40); yield return En(ki.jiku, 20); if (!ok) yield break;
            for (int i = 0; i < 5 && !Dame; i++)
            {
                yield return Naka(new V3(4.6f, Kikan.OKU, 62.6f), 0.6f, 10); if (!ok) continue; if (ki.jiku.nokori < 9) { yield return Matsu(() => ki.jiku.hirakuTo <= 0, 10); yield return En(ki.jiku, 20); if (!ok) continue; yield return Naka(new V3(4.6f, Kikan.OKU, 62.6f), 0.6f, 4); } yield return Matsu(() => ki.daiR.w.y < Kikan.OKU + 0.75f, 8); w.kame.Muku(0);
                a = time; while (time - a < 2 && w.o.p.z < 65.0f) { t.y = 1; yield return null; } a = time; while (time - a < 6 && w.o.p.y < 1.4f) yield return null; yield return Tsuku(ki.jiku, 5); if (ok) { yield return Matsu(() => ex.dan == 4, 70); yield break; }
            }
            ok = false;
        }
        IEnumerator Michi(B b, float r, float max, params V3[] p) { foreach (var q in p) { yield return Noboru(b, q, r, max); if (!ok) yield break; } }
        IEnumerator Mon3()
        {
            yield return Matsu(() => ex.dan == 4 && !w.bamen, 5); yield return Michi(B.Kubi1, 2.0f, 40, new V3(0, 77, 23)); if (!ok) yield break; yield return Michi(B.Kubi2, 2.0f, 30, new V3(0, 84, 30), new V3(0, 88, 35)); if (!ok) yield break; yield return Michi(B.Atama, 1.6f, 30, new V3(0, 93.8f, 42.5f)); if (!ok) yield break; yield return Matsu(() => w.o.j == Otoko.J.Tatsu, 4);
            yield return Ue(w.K("atama"), new[] { new V3(-3.0f, 93.5f, 42), new V3(3.0f, 93.5f, 42) }, B.Atama, 80); if (ok) yield return Matsu(() => ex.dan == 5, 70);
        }
        IEnumerator Mon4()
        {
            yield return Matsu(() => ex.dan == 5 && !w.bamen, 5); float a = time; while (time - a < 40 && !w.u.sasatta && !Dame) { if (w.yariT >= 0 && (w.o.p - w.yariP).Flat < 3.2f && w.yariT < 0.55f) { var r = w.u.In(B.Atama, w.o.p); w.kame.Muku(0); t.x = MathF.Abs(r.x) > 2.2f ? (r.x > 0 ? -1 : 1) : r.x > 0 ? 1 : -1; t.nigiJ = w.yariT < 0.45f && w.o.j == Otoko.J.Tatsu; } yield return null; } Kaku("刺さった " + w.u.sasatta); if (!w.u.sasatta) { ok = false; yield break; } a = time; while (time - a < 1.2f) yield return null;
            yield return Michi(B.Atama, 0.9f, 10, new V3(-0.6f, 92.6f, 41.6f)); if (!ok) yield break; yield return Michi(B.Yari, 0.9f, 25, new V3(14f, 121f, 12.5f), new V3(14f, 115.5f, 12.6f), new V3(14f, 104, 12.6f)); if (!ok) yield break; yield return Tatakau(20); yield return Michi(B.Yari, 0.8f, 15, new V3(14f, 94.5f, 12.6f)); if (!ok) yield break; yield return Tatakau(12); yield return Michi(B.Yari, 0.9f, 15, new V3(14f, 93.5f, 12.6f)); if (!ok) yield break; yield return Michi(B.UdeR0, 1.4f, 40, Kyohei.KataKusari(0.12f), Kyohei.KataKusari(0.97f)); if (!ok) yield break;
            yield return Ue(w.K("kata"), new[] { Kyohei.KataKusari(0.9f) }, B.UdeR0, 80); if (ok) yield return Matsu(() => ex.dan == 6, 70);
        }
        IEnumerator Mon5()
        {
            yield return Matsu(() => ex.dan == 6 && !w.bamen, 5); yield return Michi(B.Kabuto, 1.4f, 30, Kyohei.Usiro(0.6f), new V3(1.7f, 107.6f, -1.6f)); if (!ok) yield break; yield return Ue(w.K("kabuto"), new[] { Kyohei.Usiro(0.98f) }, B.Kabuto, 110, () => w.u.waza == Ugoki.Waza.Harai && w.u.wt > 1.25f && w.u.wt < 1.45f); if (ok) yield return Matsu(() => ex.dan == 7, 70);
        }
    }
}
