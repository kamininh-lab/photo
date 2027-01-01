using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>
    /// 三本のチョーク。1 点 = 点、2 点 = 白い線（三角定規をかけて滑る）、3 点 = 円（中心の急所がひらく）。
    /// ねらいは自動で合う。待てば手にもどる
    /// </summary>
    public sealed class Choku
    {
        public enum S { Te, Tobu, Sasaru, Modoru } public enum M { Nashi, Byo, Kihei, Shikake, Men }
        /// <summary>ねらう物。場所は、骨から見た座標</summary>
        public struct Mato { public M m; public Byo byo; public int i, bone; public V3 l, n; public float omomi; }
        public struct Hon { public S s; public float t, T; public V3 p, q0; public Mato to; public int jun; public bool atta; }
        public const float HAYASA = 75, TODOKU = 58; public readonly Hon[] hon = new Hon[3]; readonly Atari a; readonly Otoko o; public readonly List<Mato> kouho = new List<Mato>(); /// <summary>いま合っているねらい</summary>
        public Mato nerai; public bool aru; public V3 neraiP; float matsu, tame; bool tamete; int junN; V3 soraE, soraF = V3.fwd; bool soraN; readonly List<(float s, int i)> narabi = new List<(float, int)>();
        /// <summary>出来事。k: nageru 投げた / sasaru 刺さった（v = 何本め）/ ataru 当たって落ちた / sen 線がつながった / en 円がかけた / chigau 円がずれた / sora ねらう物が無い時に投げて、とどかずに粉になった / modoru 手にもどった</summary>
        public struct Koto { public string k; public V3 p, q; public int i; public Mato m; } public readonly List<Koto> koto = new List<Koto>(); void Ev(string k, V3 p, int i, in Mato m, V3 q = default) { koto.Add(new Koto { k = k, p = p, q = q, i = i, m = m }); }
        /// <summary>チョークが当たる相手の、いまの場所（機兵や仕掛け）</summary>
        public Func<Mato, V3> doko; /// <summary>刺さらずに当たるだけの相手に当たった時</summary>
        public Action<Mato, V3> atatta;
        public Choku(Atari a, Otoko o) { this.a = a; this.o = o; }
        public V3 P(in Mato m) { if (m.m == M.Byo) return m.byo.P + m.byo.N * 0.12f; if ((m.m == M.Kihei || m.m == M.Shikake) && doko != null) return doko(m); return a.Out(m.bone, m.l); }
        public int Nokori { get { int c = 0; foreach (var h in hon) if (h.s == S.Te) c++; return c; } }
        public int Sasatta { get { int c = 0; foreach (var h in hon) if (h.s == S.Sasaru) c++; return c; } }
        public void Zenbu() { for (int i = 0; i < 3; i++) if (hon[i].s == S.Sasaru || hon[i].s == S.Tobu) Modosu(i); }
        public void Kaesu() { for (int i = 0; i < 3; i++) { Hazusu(i); hon[i].s = S.Te; } }
        void Hazusu(int i) { if (hon[i].to.byo != null && hon[i].to.byo.choku == i) hon[i].to.byo.choku = -1; }
        public void Modosu(int i) { Hazusu(i); hon[i].s = S.Modoru; hon[i].t = 0; hon[i].q0 = hon[i].p; hon[i].T = Mt.Clamp((hon[i].p - o.Mune).Len / 110, 0.12f, 0.45f); }

        // ---------- ねらい ----------
        /// <summary>目 e から、向き f を見ている。いちばん合う物を選ぶ（naka = 腹の中。外の地面は無い）</summary>
        public void Nerau(V3 e, V3 f, bool naka = false)
        {
            soraE = e; soraF = f; soraN = naka; narabi.Clear(); var from = o.Mune; for (int i = 0; i < kouho.Count; i++) { var m = kouho[i]; if (m.m == M.Byo && (m.byo.choku >= 0 || !m.byo.on)) continue; bool aru0 = false; for (int j = 0; j < 3; j++) if (hon[j].s == S.Tobu && Onaji(hon[j].to, m)) aru0 = true; if (aru0) continue; var p = P(m); var d = p - e; float L = d.Len, D = (p - from).Len; if (D > TODOKU || L < 0.5f) continue; float c = V3.Dot(d, f) / L; if (c < 0.90f) continue; float g = MathF.Acos(Mt.Clamp(c, -1, 1)); if (m.m == M.Byo && V3.Dot(m.byo.N, from - p) < -0.15f * D) continue; float s = g / 0.40f + D / 170 - m.omomi; if (aru && Onaji(nerai, m)) s -= 0.10f; narabi.Add((s, i)); }
            narabi.Sort((x, y) => x.s.CompareTo(y.s)); aru = false; for (int i = 0; i < narabi.Count && i < 5; i++) { var m = kouho[narabi[i].i]; var p = P(m); if (!Mieru(from, p, m)) continue; nerai = m; aru = true; neraiP = p; return; }
            if (a.Ray(e, f, 95, Atari.MARUGOTO, out var h) && (h.p - from).Len < 70 && Mieru(from, h.p + h.n * 0.15f, default)) { nerai = new Mato { m = M.Men, bone = h.bone, l = a.In(h.bone, h.p + h.n * 0.05f), n = a.InD(h.bone, h.n) }; neraiP = h.p; aru = true; }
        }
        static bool Onaji(in Mato x, in Mato y) { return x.m == y.m && (x.m == M.Byo ? x.byo == y.byo : x.m != M.Men && x.m != M.Nashi && x.i == y.i); }
        bool Mieru(V3 from, V3 to, in Mato m) { var d = to - from; float L = d.Len; if (L < 0.6f) return true; d = d * (1 / L); return !a.Ray(from, d, L - 0.55f, Atari.MARUGOTO, out _); }

        // ---------- 投げる ----------
        /// <summary>投げる。手に無ければ、いちばん古い一本を呼びもどしてから投げる</summary>
        public bool Nageru() { if (matsu > 0) { tamete = true; tame = 0.3f; return false; } int k = -1; for (int i = 0; i < 3; i++) if (hon[i].s == S.Te) { k = i; break; } if (k < 0) { int old = -1; for (int i = 0; i < 3; i++) if (hon[i].s == S.Sasaru && (old < 0 || hon[i].jun < hon[old].jun)) old = i; if (old >= 0) Modosu(old); tamete = true; tame = 0.7f; return false; }
            var to = nerai; var tp = neraiP; if (!aru) to = Sora(out tp); tamete = false; matsu = 0.26f; o.nageT = 0; o.nageP = tp; o.busou = MathF.Min(o.busou, 0.1f); hon[k].s = S.Tobu; hon[k].t = -0.10f; hon[k].to = to; hon[k].jun = ++junN; hon[k].p = hon[k].q0 = Te; Ev("nageru", hon[k].p, k, to); return true; }
        /// <summary>ねらう物が無い時は、見ている方へ投げる。何かに当たるか、とどく所まで飛んだら、粉になって手へもどる（押したのに何も起きない、をなくす）</summary>
        Mato Sora(out V3 p)
        {
            var h = Te; var d = (soraE + soraF * 90 - h).Unit; float L = TODOKU; if (a.Ray(h, d, L, Atari.MARUGOTO, out var r)) L = MathF.Max(0.5f, r.d - 0.1f); if (!soraN) for (float s = 1; s < L; s += 1.5f) { var q = h + d * s; if (q.y < Shima.Take(q.x, q.z) + 0.05f) { L = s; break; } }
            p = h + d * L; return new Mato { m = M.Nashi, bone = Atari.JI, l = p, n = d * -1 };
        }
        V3 Te { get { return o.Mune + V3.up * 0.55f + o.Mae * 0.35f; } }
        /// <summary>刺さっている秒の長さ（線の上にいる間は、もどらない）</summary>
        public float nagasa = 14; public bool tomeru;

        public void Tick(float dt)
        {
            matsu -= dt; if (tamete) { tame -= dt; if (tame <= 0) tamete = false; else if (matsu <= 0 && Nokori > 0) Nageru(); }
            for (int i = 0; i < 3; i++)
            {
                ref var h = ref hon[i]; switch (h.s)
                {
                    case S.Te: h.p = Te; break;
                    case S.Tobu: { h.t += dt; if (h.t < 0) { h.p = h.q0 = Te; o.nageP = P(h.to); break; } var q = P(h.to); float L = (q - h.p).Len, go = HAYASA * dt; if (L > go && h.t < 1.2f) { h.p += (q - h.p) * (go / L); break; } h.p = q; Tsuita(i); break; }
                    case S.Sasaru: h.t += dt; h.p = P(h.to); if (h.t > nagasa && !tomeru && !(h.to.byo != null && h.to.byo.k.hirakuTo > 0)) Modosu(i); break;
                    case S.Modoru: { h.t += dt; float x = Mt.Sat(h.t / h.T); h.p = V3.Lerp(h.q0, Te, x * x); if (x >= 1) { h.s = S.Te; Ev("modoru", h.p, i, h.to); } break; }
                }
            }
        }
        void Tsuita(int i)
        {
            ref var h = ref hon[i]; if (h.to.m == M.Nashi) { Ev("sora", h.p, i, h.to); Modosu(i); return; } if (h.to.m == M.Kihei || h.to.m == M.Shikake) { var m = h.to; var p = h.p; Ev("ataru", p, i, m); Modosu(i); atatta?.Invoke(m, p); return; }
            h.s = S.Sasaru; h.t = 0; if (h.to.byo != null) { h.to.byo.choku = i; h.to.byo.utare = 1; } Ev("sasaru", h.p, Sasatta, h.to); int j = -1; for (int k = 0; k < 3; k++) if (k != i && hon[k].s == S.Sasaru && (j < 0 || hon[k].jun > hon[j].jun)) j = k; if (j >= 0) Ev("sen", h.p, i, h.to, hon[j].p); if (Sasatta == 3) En();
        }
        /// <summary>三点がそろった：同じ急所の、同じ長さの鋲なら、円になる</summary>
        void En()
        {
            var k = hon[0].to.byo?.k; if (k == null) return; bool ok = true; for (int i = 0; i < 3; i++) { var b = hon[i].to.byo; if (b == null || b.k != k) return; if (!b.hon) ok = false; } if (k.koware || !k.on) return; if (ok) { k.en = 0; k.Hiraku(); Ev("en", k.C, 3, hon[0].to); } else { Ev("chigau", Chushin(hon[0].p, hon[1].p, hon[2].p), 3, hon[0].to, k.C); for (int i = 0; i < 3; i++) hon[i].t = nagasa - 1.1f; }
        }
        /// <summary>三点を通る円の、中心</summary>
        public static V3 Chushin(V3 p, V3 q, V3 r) { V3 u = q - p, v = r - p, w = V3.Cross(u, v); float d = 2 * w.Sq; if (d < 1e-5f) return (p + q + r) * (1 / 3f); return p + (V3.Cross(w, u) * v.Sq + V3.Cross(v, w) * u.Sq) * (1 / d); }

        // ---------- 線 ----------
        /// <summary>つながっている線。刺さった順に、となりどうしを結ぶ（輪になった三点は、滑る線にはしない）</summary>
        public int Sen(Otoko.Sen[] r) { int n = 0, last = -1; for (int g = 0; g < 3; g++) { int k = -1; for (int i = 0; i < 3; i++) if (hon[i].s == S.Sasaru && (last < 0 || hon[i].jun > hon[last].jun) && (k < 0 || hon[i].jun < hon[k].jun)) k = i; if (k < 0) break; if (last >= 0 && n < r.Length) r[n++] = new Otoko.Sen { on = true, ab = Bn(hon[last].to), a = Bl(hon[last].to), bb = Bn(hon[k].to), b = Bl(hon[k].to) }; last = k; } return n; }
        static int Bn(in Mato m) { return m.byo != null ? m.byo.k.bone : m.bone; } static V3 Bl(in Mato m) { return m.byo != null ? m.byo.l + m.byo.n * 0.12f : m.l; }
    }
}
