using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>体の姿を、少ない数字で書いた物（根もとから見た場所と向き。+x が右、+z が前）。動きの表からも、式からも作れるので、混ぜられる。[0] が左、[1] が右</summary>
    public sealed class Kamae
    {
        public V3 hip; public Q4 hq = Q4.id, sp = Q4.id, ch = Q4.id, nk = Q4.id, hd = Q4.id; /// <summary>手首の場所、ひじの向き、手の向き、鎖骨、足首の場所、ひざの向き、足の向き、つま先</summary>
        public readonly V3[] te = new V3[2], hiji = new V3[2], ashi = new V3[2], hiza = new V3[2]; public readonly Q4[] teQ = { Q4.id, Q4.id }, sakotsu = { Q4.id, Q4.id }, ashiQ = { Q4.id, Q4.id }; public readonly float[] tsuma = new float[2]; /// <summary>指：0 もとの動きのまま 1 にぎる 2 ひらく</summary>
        public readonly float[] nigi = new float[2], hiraku = new float[2];
        public void Copy(Kamae o) { hip = o.hip; hq = o.hq; sp = o.sp; ch = o.ch; nk = o.nk; hd = o.hd; for (int i = 0; i < 2; i++) { te[i] = o.te[i]; hiji[i] = o.hiji[i]; ashi[i] = o.ashi[i]; hiza[i] = o.hiza[i]; teQ[i] = o.teQ[i]; sakotsu[i] = o.sakotsu[i]; ashiQ[i] = o.ashiQ[i]; tsuma[i] = o.tsuma[i]; nigi[i] = o.nigi[i]; hiraku[i] = o.hiraku[i]; } }
        /// <summary>o へ、w だけ寄せる</summary>
        public void Mix(Kamae o, float w)
        {
            if (w <= 0) return; if (w >= 1) { Copy(o); return; } hip = V3.Lerp(hip, o.hip, w); hq = Q4.Mix(hq, o.hq, w); sp = Q4.Mix(sp, o.sp, w); ch = Q4.Mix(ch, o.ch, w); nk = Q4.Mix(nk, o.nk, w); hd = Q4.Mix(hd, o.hd, w);
            for (int i = 0; i < 2; i++) { te[i] = V3.Lerp(te[i], o.te[i], w); hiji[i] = V3.Lerp(hiji[i], o.hiji[i], w); ashi[i] = V3.Lerp(ashi[i], o.ashi[i], w); hiza[i] = V3.Lerp(hiza[i], o.hiza[i], w); teQ[i] = Q4.Mix(teQ[i], o.teQ[i], w); sakotsu[i] = Q4.Mix(sakotsu[i], o.sakotsu[i], w); ashiQ[i] = Q4.Mix(ashiQ[i], o.ashiQ[i], w); tsuma[i] = Mt.Lerp(tsuma[i], o.tsuma[i], w); nigi[i] = Mt.Lerp(nigi[i], o.nigi[i], w); hiraku[i] = Mt.Lerp(hiraku[i], o.hiraku[i], w); }
        }
    }

    /// <summary>
    /// 立岩卿の体。動きの表（17 本）から姿を読み（Yomu）、式で作った姿と混ぜ、手足を 2 本の骨で合わせて（Kumu）、Rig へわたす。
    /// 道具（コンパス・三角定規の盾）も、骨の 1 本として、ここで場所を決める
    /// </summary>
    public sealed class Karada
    {
        public readonly Rig rig; public readonly RigDef d; public readonly ClipSet set; public readonly Kamae k = new Kamae(); readonly int body; readonly Q4[] g, loc; readonly V3[] w; readonly int[] TOE = new int[2]; readonly float[] ua = new float[2], ub = new float[2], la = new float[2], lb = new float[2]; readonly Q4[] A0 = new Q4[2], F0 = new Q4[2], T0 = new Q4[2], S0 = new Q4[2]; readonly V3[] du = new V3[2], df = new V3[2], lu = new V3[2], lf = new V3[2];
        /// <summary>手のひらの向きと、指の先の向き（もとの姿で）</summary>
        public readonly V3[] tenohira = new V3[2], yubi = new V3[2]; readonly int[,] fin = new int[2, 15]; readonly Q4[,] fist = new Q4[2, 15], open = new Q4[2, 15];
        static readonly V3 ELB = new V3(0, -0.15f, -1), KNE = new V3(0, 0, 1);

        // ---------- 動きの表の、道具 ----------
        readonly float[] cp, tp, ca; readonly short[] cq, tq; readonly byte[] cm, tm;
        public readonly int con, conA, conB, tate; public V3 gripC, gripT, seT, seC; public Q4 gripCQ, gripTQ, seTQ, seCQ;

        // ---------- 流す動き ----------
        public ClipSet.Clip cur; public float time, rate = 1; public bool ended; readonly Kamae from = new Kamae(), tmp = new Kamae(); float fade = 1, fadeLen = 0.12f; readonly Q4[] fromF; public string Id { get { return cur == null ? "" : cur.id; } }

        public Karada(RigDef def, ClipSet s, Pack p)
        {
            d = def; rig = new Rig(def); set = s; body = d.body; g = new Q4[d.count]; loc = new Q4[d.count]; w = new V3[d.count]; fromF = new Q4[d.count]; for (int i = 0; i < d.count; i++) loc[i] = g[i] = fromF[i] = Q4.id;
            for (int i = 0; i < 2; i++)
            {
                TOE[i] = d.toe[i]; du[i] = d.rest[d.fore[i]] - d.rest[d.arm[i]]; ua[i] = du[i].Len; du[i] = du[i].Unit; df[i] = d.rest[d.hand[i]] - d.rest[d.fore[i]]; ub[i] = df[i].Len; df[i] = df[i].Unit; lu[i] = d.rest[d.shin[i]] - d.rest[d.thigh[i]]; la[i] = lu[i].Len; lu[i] = lu[i].Unit; lf[i] = d.rest[d.foot[i]] - d.rest[d.shin[i]]; lb[i] = lf[i].Len; lf[i] = lf[i].Unit;
                A0[i] = Bas(du[i], ELB).Inv; F0[i] = Bas(df[i], ELB).Inv; T0[i] = Bas(lu[i], KNE).Inv; S0[i] = Bas(lf[i], KNE).Inv; string q = i == 0 ? "L" : "R"; yubi[i] = (d.rest[d.Find("mi1" + q)] - d.rest[d.hand[i]]).Unit; var th = (d.rest[d.Find("th1" + q)] - d.rest[d.hand[i]]).Unit; var sd = (d.rest[d.Find("in1" + q)] - d.rest[d.Find("li1" + q)]).Unit; var n = V3.Cross(yubi[i], sd) * (i == 0 ? 1 : -1); n = (n - yubi[i] * V3.Dot(n, yubi[i])).Unit; if (V3.Dot(n, new V3(i == 0 ? 1 : -1, 0, 0)) < 0) n = n * -1; tenohira[i] = n;
                var ax = V3.Cross(yubi[i], n).Unit; string[] F = { "in", "mi", "ri", "li", "th" }; float[,] cu = { { 62, 78, 48 }, { 66, 82, 50 }, { 68, 82, 50 }, { 70, 80, 48 }, { 18, 32, 34 } }; for (int f = 0; f < 5; f++) for (int j = 0; j < 3; j++) { int id = d.Find(F[f] + (j + 1) + q); fin[i, f * 3 + j] = id; var axf = f == 4 ? V3.Cross((d.rest[d.Find("th3" + q)] - d.rest[d.Find("th1" + q)]).Unit, (n * 0.6f + (d.rest[d.Find("mi1" + q)] - d.rest[d.Find("th1" + q)]).Unit * 0.8f).Unit).Unit : ax; fist[i, f * 3 + j] = Q4.Axis(axf, cu[f, j] * Mt.D2R); open[i, f * 3 + j] = Q4.Axis(axf, (f == 4 ? -12 : j == 0 ? 4 : 10) * Mt.D2R); }
            }
            con = d.Find("con"); conA = d.Find("conA"); conB = d.Find("conB"); tate = d.Find("tate"); cp = p.F("cp"); tp = p.F("tp"); ca = p.F("ca"); cq = p.S("cq"); tq = p.S("tq"); cm = p.B("cm"); tm = p.B("tm");
            int k0 = Koma("kamae", 0), t0 = Koma("taiki", 0); Tori(cp, cq, k0, out gripC, out gripCQ); Tori(tp, tq, k0, out gripT, out gripTQ); Tori(tp, tq, t0, out seT, out seTQ);
            // コンパスを背負う：盾の外がわで、柄が右の肩ごしに見える
            var saki = new V3(-0.50f, -0.84f, 0.02f).Unit; seCQ = Q4.FromTo(V3.up, saki); seC = seT + new V3(0.30f, 0.295f, -0.150f);
            Play("taiki", 0); Yomu();
        }
        static Q4 Bas(V3 x, V3 pole) { var y = (pole - x * V3.Dot(pole, x)).Unit; return Q4.Basis(x, y, V3.Cross(x, y)); }
        int Koma(string id, float t) { var c = set.Get(id); return c.at / (set.J * 4) + (int)Mt.Clamp(t * c.fps, 0, c.n - 1); }
        void Tori(float[] p, short[] q, int f, out V3 v, out Q4 r) { v = new V3(p[f * 3], p[f * 3 + 1], p[f * 3 + 2]); const float S = 1 / 32767f; r = new Q4(q[f * 4] * S, q[f * 4 + 1] * S, q[f * 4 + 2] * S, q[f * 4 + 3] * S).Unit; }

        public bool Play(string id, float sec = 0.12f, float speed = 1, float start = 0) { var c = set.Get(id); if (c == null) return false; if (cur != null && sec > 0) { from.Copy(k); Array.Copy(loc, fromF, loc.Length); fade = 0; fadeLen = sec; } else fade = 1; cur = c; time = start; rate = speed; ended = false; return true; }
        public void Keep(string id, float sec = 0.16f, float speed = 1) { if (cur == null || cur.id != id) Play(id, sec, speed); else rate = speed; }
        /// <summary>式で作った姿から、動きの表へなめらかにもどすために、いまの姿をおぼえる</summary>
        public void Oboeru(float sec) { from.Copy(k); fade = 0; fadeLen = sec; }

        /// <summary>動きの表の、いまの時刻の姿を k へ</summary>
        public void Yomu()
        {
            set.Sample(cur, time, loc, out var hip); Fk(hip); var kk = k; kk.hip = w[d.hips]; kk.hq = g[d.hips]; kk.sp = loc[d.spine]; kk.ch = loc[d.chest]; kk.nk = loc[d.neck]; kk.hd = loc[d.head];
            for (int i = 0; i < 2; i++) { V3 S = w[d.arm[i]], E = w[d.fore[i]], H = w[d.hand[i]]; kk.te[i] = H; kk.hiji[i] = Pole(S, E, H, g[d.fore[i]] * ELB); kk.teQ[i] = g[d.hand[i]]; kk.sakotsu[i] = loc[d.clav[i]]; S = w[d.thigh[i]]; E = w[d.shin[i]]; H = w[d.foot[i]]; kk.ashi[i] = H; kk.hiza[i] = Pole(S, E, H, g[d.shin[i]] * KNE); kk.ashiQ[i] = g[d.foot[i]]; var tq = loc[TOE[i]]; kk.tsuma[i] = 2 * MathF.Atan2(tq.x, tq.w); kk.nigi[i] = 0; kk.hiraku[i] = 0; }
        }
        static V3 Pole(V3 s, V3 e, V3 h, V3 back) { var x = (h - s).Unit; var p = e - s; p -= x * V3.Dot(p, x); if (p.Len > 0.012f) return p.Unit; back -= x * V3.Dot(back, x); return back.Unit; }
        void Fk(V3 hip) { g[0] = Q4.id; w[0] = V3.zero; for (int i = 1; i < body; i++) { int p = d.par[i]; g[i] = g[p] * loc[i]; var o = d.off[i]; if (i == d.hips) o += hip; w[i] = w[p] + g[p] * o; } }

        public void Susumu(float dt) { if (cur == null) return; time += dt * rate; if (cur.loop) { while (time >= cur.dur) time -= cur.dur; } else if (time >= cur.dur) { time = cur.dur; ended = true; } Yomu(); if (fade < 1) { fade = MathF.Min(1, fade + dt / MathF.Max(fadeLen, 1e-3f)); float u = fade * fade * (3 - 2 * fade); tmp.Copy(k); k.Copy(from); k.Mix(tmp, u); for (int i = 0; i < 2; i++) for (int f = 0; f < 15; f++) { int b = fin[i, f]; loc[b] = Q4.Mix(fromF[b], loc[b], u); } } }
        /// <summary>いまの姿 k を、骨の向きにする。手足は、付け根から先まで 2 本の骨で合わせる</summary>
        public void Kumu()
        {
            loc[0] = Q4.id; loc[d.hips] = k.hq; g[d.hips] = k.hq; w[d.hips] = k.hip; rig.hipsAt = k.hip - d.rest[d.hips]; loc[d.spine] = k.sp; loc[d.chest] = k.ch; loc[d.neck] = k.nk; loc[d.head] = k.hd; loc[d.clav[0]] = k.sakotsu[0]; loc[d.clav[1]] = k.sakotsu[1];
            for (int i = d.hips + 1; i < body; i++) { int p = d.par[i]; if (i == d.arm[0] || i == d.arm[1] || i == d.thigh[0] || i == d.thigh[1]) { w[i] = w[p] + g[p] * d.off[i]; Te(i); continue; } g[i] = g[p] * loc[i]; w[i] = w[p] + g[p] * d.off[i]; }
            Array.Copy(loc, rig.local, body);
        }
        void Te(int b)
        {
            for (int i = 0; i < 2; i++)
            {
                bool arm = b == d.arm[i]; if (!arm && b != d.thigh[i]) continue; V3 S = w[b], T = arm ? k.te[i] : k.ashi[i]; float a = arm ? ua[i] : la[i], c = arm ? ub[i] : lb[i]; var v = T - S; float L = v.Len, mx = (a + c) * 0.9992f, mn = MathF.Abs(a - c) + 0.06f; var x = L > 1e-4f ? v * (1 / L) : (arm ? du[i] : lu[i]); L = Mt.Clamp(L, mn, mx); T = S + x * L; var pole = arm ? k.hiji[i] : k.hiza[i]; var p = pole - x * V3.Dot(pole, x); if (p.Sq < 1e-5f) { p = (arm ? ELB : KNE); p -= x * V3.Dot(p, x); } p = p.Unit; float cs = Mt.Clamp((a * a + L * L - c * c) / (2 * a * L), -1, 1), sn = MathF.Sqrt(1 - cs * cs); var E = S + x * (a * cs) + p * (a * sn);
                V3 d1 = (E - S) * (1 / a), d2 = (T - E).Unit; int up = d.par[b], m = arm ? d.fore[i] : d.shin[i], e = arm ? d.hand[i] : d.foot[i]; g[b] = Bas2(d1, p, d2) * (arm ? A0[i] : T0[i]); var g2 = Bas2(d2, p, d1) * (arm ? F0[i] : S0[i]); var gh = arm ? k.teQ[i] : k.ashiQ[i];
                if (arm) { // 手のねじれの半分を、前腕へ
                    var r = g2.Inv * gh; float tw = 2 * MathF.Atan2(r.x * df[i].x + r.y * df[i].y + r.z * df[i].z, r.w); tw = Mt.Wrap(tw); g2 = g2 * Q4.Axis(df[i], Mt.Clamp(tw, -2.4f, 2.4f) * 0.5f); }
                loc[b] = g[up].Inv * g[b]; g[m] = g2; loc[m] = g[b].Inv * g2; loc[e] = g2.Inv * gh; if (!arm) loc[TOE[i]] = Q4.Axis(V3.right, k.tsuma[i]); else for (int f = 0; f < 15; f++) { int q = fin[i, f]; if (k.nigi[i] > 0) loc[q] = Q4.Mix(loc[q], fist[i, f], Mt.Sat(k.nigi[i])); if (k.hiraku[i] > 0) loc[q] = Q4.Mix(loc[q], open[i, f], Mt.Sat(k.hiraku[i])); }
            }
        }
        // 骨の向き x と、曲がりの向き p（関節の外がわ）から、回転。まっすぐに近い時は、もう 1 本の骨で決める
        static Q4 Bas2(V3 x, V3 p, V3 o) { var y = p - x * V3.Dot(p, x); if (y.Sq < 1e-6f) y = V3.Cross(V3.Cross(x, V3.up), x); y = y.Unit; return Q4.Basis(x, y, V3.Cross(x, y)); }

        /// <summary>手の向き：指の先の向き f、手のひらの向き n（どちらも根もとから見て）</summary>
        public Q4 Te(int s, V3 f, V3 n) { f = f.Unit; n = (n - f * V3.Dot(n, f)).Unit; V3 f0 = yubi[s], n0 = tenohira[s]; return Q4.Basis(f, n, V3.Cross(f, n)) * Q4.Basis(f0, n0, V3.Cross(f0, n0)).Inv; }
        /// <summary>手の向きを、指の先の向き f と、親指の側（にぎった物の先）の向き t で決める</summary>
        public Q4 TeT(int s, V3 f, V3 t) { t = t.Unit; f = (f - t * V3.Dot(f, t)).Unit; return Te(s, f, V3.Cross(f, t) * (s == 0 ? -1 : 1)); }
        /// <summary>足の向き：つま先の向き f、足の裏と反対の向き u</summary>
        public static Q4 Ashi(V3 f, V3 u) { u = u.Unit; f = (f - u * V3.Dot(f, u)).Unit; return Q4.Basis(V3.Cross(u, f), u, f); }

        // ---------- 道具 ----------
        /// <summary>コンパス：0 手 1 背中 2 動きの表のまま。盾：0 手 1 背中 2 動きの表のまま 3 線にかける（両手で上に）</summary>
        public int conT = 1, tateT = 1; float conM, tateM; V3 cpos, tpos; Q4 cq0 = Q4.id, tq0 = Q4.id; public float hiraki; bool dogu; /// <summary>線にかけた盾の場所と向き（世界）</summary>
        public V3 kakeP; public Q4 kakeQ = Q4.id;
        void Kara(int b, V3 p, Q4 q, out V3 wp, out Q4 wq) { wq = rig.G[b] * q; wp = rig.W[b] + rig.G[b] * p; }
        void Hyou(bool c, out V3 p, out Q4 q)
        {
            int f = cur.at / (set.J * 4) + (int)Mt.Clamp(time * cur.fps, 0, cur.n - 1); int m = c ? cm[f] : tm[f]; Tori(c ? cp : tp, c ? cq : tq, f, out var v, out var r); if (m == 1) Kara(c ? d.hand[1] : d.hand[0], v, r, out p, out q); else if (m == 2) Kara(d.chest, v, r, out p, out q); else { q = rig.G[0] * r; p = rig.W[0] + rig.G[0] * v; } if (c) hiraki = ca[f * 2];
        }
        /// <summary>rig.Solve のあとに呼ぶ。道具の骨を置く。もち方が変わった時は、短い時間でつなぐ</summary>
        public void Dogu(float dt)
        {
            V3 p, q2; Q4 q, r2; if (conT != 2) hiraki = Mt.Damp(hiraki, 0, 0.05f, dt); if (conT == 0) Kara(d.hand[1], gripC, gripCQ, out p, out q); else if (conT == 1) Kara(d.chest, seC, seCQ, out p, out q); else Hyou(true, out p, out q);
            if (tateT == 0) Kara(d.hand[0], gripT, gripTQ, out q2, out r2); else if (tateT == 1) Kara(d.chest, seT, seTQ, out q2, out r2); else if (tateT == 3) { q2 = kakeP; r2 = kakeQ; } else Hyou(false, out q2, out r2);
            if (!dogu) { dogu = true; conM = tateM = 1; conW = conT; tateW = tateT; } if (conW != conT) { conW = conT; conM = 0; cRel = rig.G[d.chest].Inv * (cpos - rig.W[d.chest]); cRelQ = rig.G[d.chest].Inv * cq0; } if (tateW != tateT) { tateW = tateT; tateM = 0; tRel = rig.G[d.chest].Inv * (tpos - rig.W[d.chest]); tRelQ = rig.G[d.chest].Inv * tq0; }
            conM = MathF.Min(1, conM + dt / 0.16f); tateM = MathF.Min(1, tateM + dt / 0.18f); if (conM < 1) { float s = conM * conM * (3 - 2 * conM); p = V3.Lerp(rig.W[d.chest] + rig.G[d.chest] * cRel, p, s); q = Q4.Mix(rig.G[d.chest] * cRelQ, q, s); } if (tateM < 1) { float s = tateM * tateM * (3 - 2 * tateM); q2 = V3.Lerp(rig.W[d.chest] + rig.G[d.chest] * tRel, q2, s); r2 = Q4.Mix(rig.G[d.chest] * tRelQ, r2, s); }
            cpos = p; cq0 = q; tpos = q2; tq0 = r2; Oku(con, p, q); Oku(tate, q2, r2); var hinge = p + q * (d.rest[conA] - d.rest[con]); Oku(conA, hinge, q * Q4.Axis(V3.fwd, hiraki)); Oku(conB, hinge, q * Q4.Axis(V3.fwd, -hiraki));
        }
        int conW, tateW; V3 cRel, tRel; Q4 cRelQ = Q4.id, tRelQ = Q4.id; void Oku(int b, V3 p, Q4 q) { rig.W[b] = p; rig.G[b] = q; }
        /// <summary>コンパスの針の先</summary>
        public V3 Saki { get { return rig.W[conA] + rig.G[conA] * new V3(0, 1.235f, 0); } } /// <summary>コンパスの、鉛筆の側の先</summary>
        public V3 Fude { get { return rig.W[conB] + rig.G[conB] * new V3(0, 1.235f, 0); } }
        public void DoguTome() { dogu = false; }
    }
}
