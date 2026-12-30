using System;
using System.Collections.Generic;

namespace Tsuru
{
    /// <summary>
    /// 骨組みの決まり（1 人ぶん。同じ骨の人は、みなこれを使う）。束縛は平行移動だけなので、骨の行列 = 回転と、もとの場所からのずれ。
    /// 鎖（袴・すそ・そで・髪・房）は、動きのデータを持たず、体に合わせて Rig が揺らす。from のある鎖（左の長い髪）は、立ったままの向きを、その骨（胸）の左右の向きで見る
    /// </summary>
    public sealed class RigDef
    {
        public sealed class Chain { public string name; public int par; public int[] bone; public V3[] rest, dir; public float[] len, k, c, g, max; public float wind, drag; public int mask, at, from; public V3 side, outw; public bool fan; public int prev = -1, next = -1; public V3[] face; public float[] span; public float sg; }
        public struct Cap { public int b0, b1, group; public V3 p0, p1; public float r0, r1; }
        public struct Link { public int a, b; public float lo, hi, st; }
        public struct Follow { public int i, a, b; public float u, v, o, h; public bool hem; }

        public readonly string[] name; public readonly int[] par; public readonly V3[] rest, off; public readonly int body, count, points; public readonly Chain[] chains; public readonly Cap[] caps; public readonly Link[] links; public readonly Follow[] follows; public readonly float[,] margin; public Follow[] rides = new Follow[0];
        public readonly int hips, head, neck, chest, spine; public readonly int[] thigh = new int[2], shin = new int[2], arm = new int[2], fore = new int[2], hand = new int[2], swg = new int[2], sho = new int[2], elb = new int[2], slv = new int[2], clav = new int[2], foot = new int[2], toe = new int[2]; public readonly V3[] du = new V3[2], df = new V3[2], slu = new V3[2]; public readonly int[][] sode = new int[2][];
        int[] skc, tlc; readonly Dictionary<string, int> ix = new Dictionary<string, int>();
        public int Find(string n) { return ix.TryGetValue(n, out int i) ? i : -1; }

        public RigDef(Js h)
        {
            var N = h["nodes"]; count = N.Count; body = h.I("body"); name = new string[count]; par = new int[count]; rest = new V3[count]; off = new V3[count];
            for (int i = 0; i < count; i++) { name[i] = N[i][0].Str; par[i] = N[i][1].Int; rest[i] = N[i][2].V; off[i] = par[i] < 0 ? rest[i] : rest[i] - rest[par[i]]; ix[name[i]] = i; }
            hips = Find("hips"); head = Find("head"); neck = Find("neck"); chest = Find("chest"); spine = Find("spine");
            for (int s = 0; s < 2; s++) { string q = s == 0 ? "L" : "R"; arm[s] = Find("arm" + q); fore[s] = Find("fore" + q); hand[s] = Find("hand" + q); swg[s] = Find("swg" + q); sho[s] = Find("sho" + q); elb[s] = Find("elb" + q); slv[s] = Find("slv" + q); clav[s] = Find("clav" + q); thigh[s] = Find("thigh" + q); shin[s] = Find("shin" + q); foot[s] = Find("foot" + q); toe[s] = Find("toe" + q); du[s] = (rest[fore[s]] - rest[arm[s]]).Unit; df[s] = (rest[hand[s]] - rest[fore[s]]).Unit; var d = new V3(0, -1, 0); slu[s] = (d - df[s] * V3.Dot(d, df[s])).Unit; }
            var C = h["chains"]; chains = new Chain[C.Count]; int at = 0; for (int i = 0; i < chains.Length; i++)
            {
                var j = C[i]; var c = new Chain { name = j.S("n"), par = j.I("p"), mask = j.I("mask"), wind = j.F("w", 1), drag = j.F("drag", 0.6f), at = at, from = j.Has("f") ? j.I("f") : -1, k = j["k"].Floats, c = j["c"].Floats, g = j["g"].Floats, max = j["mx"].Floats }; if (j.Has("o")) { c.fan = true; c.side = j["o"].V; } var b = j["b"]; int n = b.Count; c.bone = new int[n]; for (int a = 0; a < n; a++) c.bone[a] = b[a].Int; c.rest = new V3[n + 1]; for (int a = 0; a < n; a++) c.rest[a] = rest[c.bone[a]]; c.rest[n] = j["tip"].V; c.dir = new V3[n]; c.len = new float[n];
                var ow = c.rest[n]; ow = new V3(ow.x, 0, ow.z + 0.01f); c.outw = ow.Sq > 1e-6f ? ow.Unit : V3.fwd; for (int a = 0; a < n; a++) { var v = c.rest[a + 1] - c.rest[a]; c.len[a] = v.Len; c.dir[a] = v.Unit; c.max[a] *= Mt.D2R; } chains[i] = c; at += n + 1;
            }
            for (int s = 0; s < 2; s++) { var l = new List<int>(); for (int i = 0; i < chains.Length; i++) if (chains[i].par == slv[s] && chains[i].bone.Length > 1) l.Add(i); sode[s] = l.ToArray(); }
            // となりの鎖：袴（sk、ひと回り）と、うしろの長いすそ（tl、左右 3 本ずつ）。布の面の向き（face、もとの姿での外の向き）を出すのに使う
            { var sk = new List<int>(); var tl = new List<int>(); for (int i = 0; i < chains.Length; i++) { if (chains[i].name.StartsWith("sk", StringComparison.Ordinal)) sk.Add(i); else if (chains[i].name.StartsWith("tl", StringComparison.Ordinal)) tl.Add(i); } for (int i = 0; i < sk.Count; i++) { chains[sk[i]].prev = sk[(i + sk.Count - 1) % sk.Count]; chains[sk[i]].next = sk[(i + 1) % sk.Count]; } for (int i = 0; i + 2 < tl.Count; i += 3) for (int j = 0; j < 3; j++) { chains[tl[i + j]].prev = tl[i + Math.Max(0, j - 1)]; chains[tl[i + j]].next = tl[i + Math.Min(2, j + 1)]; } skc = sk.ToArray(); tlc = tl.ToArray(); }
            for (int i = 0; i < chains.Length; i++) { var c = chains[i]; if (c.next < 0) continue; var p = chains[c.prev]; var q = chains[c.next]; int n = c.bone.Length; c.face = new V3[n]; c.span = new float[n]; for (int a = 0; a < n; a++) { var T = q.rest[a] + q.rest[a + 1] - p.rest[a] - p.rest[a + 1]; T -= c.dir[a] * V3.Dot(T, c.dir[a]); var f = V3.Cross(c.dir[a], T); if (a == 0) c.sg = V3.Dot(f, c.outw) < 0 ? -1 : 1; c.face[a] = f.Unit * c.sg; c.span[a] = T.Len; } }
            points = at; var P = h["caps"]; caps = new Cap[P.Count]; for (int i = 0; i < caps.Length; i++) { var e = P[i]; caps[i] = new Cap { b0 = e[0].Int, p0 = e[1].V - rest[e[0].Int], b1 = e[2].Int, p1 = e[3].V - rest[e[2].Int], r0 = e[4].Num, r1 = e[5].Num, group = e[6].Int }; }
            var L = h["links"]; links = new Link[L.Count]; for (int i = 0; i < links.Length; i++) links[i] = new Link { a = L[i][0].Int, b = L[i][1].Int, lo = L[i][2].Num, hi = L[i][3].Num, st = L[i][4].Num };
            var F = h["follow"]; follows = new Follow[F.Count]; for (int i = 0; i < follows.Length; i++) { var e = F[i]; follows[i] = new Follow { i = e[0].Int, a = e[1].Int, b = e[2].Int, u = e[3].Num, v = e[4].Num, o = e[5].Num, h = e[6].Num }; }
            Ride();
            // すきま：もとの姿で押し出さないように、点と体の組ごとに決める
            margin = new float[points, caps.Length]; for (int i = 0; i < chains.Length; i++) { var c = chains[i]; float mg = C[i].F("mg", 0.012f); for (int a = 1; a < c.rest.Length; a++) for (int m = 0; m < caps.Length; m++) { V3 A = caps[m].p0 + rest[caps[m].b0], B = caps[m].p1 + rest[caps[m].b1], ab = B - A; float t = Mt.Sat(V3.Dot(c.rest[a] - A, ab) / MathF.Max(ab.Sq, 1e-9f)); float rc = Mt.Lerp(caps[m].r0, caps[m].r1, t), mm = MathF.Min(mg, (c.rest[a] - A - ab * t).Len - rc); if (c.fan) { var ax = ab.Unit; var e = c.rest[a] - A - ab * t; float nd = V3.Dot(c.side, ax); var n = c.side + V3.up * nd; n = (n - ax * V3.Dot(n, ax)).Unit; float s = V3.Dot(e, n), al = V3.Dot(e, ax), q = 1 - (al * al + (e.Sq - s * s - al * al) / (Rig.Wide * Rig.Wide)) / ((rc + mg) * (rc + mg)); if (q > 0) mm = MathF.Min(mg, s / MathF.Sqrt(q) - rc); } margin[c.at + a, m] = mm; } }
        }
        V3 Pt(int i) { foreach (var c in chains) if (i >= c.at && i < c.at + c.rest.Length) return c.rest[i - c.at]; return V3.zero; }
        /// <summary>長いすその面（となりあう 2 本の鎖のあいだ）と、その下にある袴の点の組。すその鎖は 30 度おきなので、あいだで袴がふくらむと、すその面をつきぬける。それを防ぐ</summary>
        void Ride()
        {
            float o = 1, gap = 0; for (int j = 0; j < follows.Length; j++) { foreach (int t in tlc) if (follows[j].i > chains[t].at && follows[j].i < chains[t].at + chains[t].rest.Length) follows[j].hem = true; if (follows[j].hem) { o = follows[j].o; gap = MathF.Max(gap, follows[j].h); } }
            var L = new List<Follow>(); for (int t = 0; t + 1 < tlc.Length; t++)
            {
                if (chains[tlc[t]].next == tlc[t]) continue; if (t % 3 == 2) continue; for (int l = 0; l < 4; l++)
                {
                    int a = chains[tlc[t]].at + l, b = chains[tlc[t + 1]].at + l; V3 A = Pt(a), B = Pt(b), C = Pt(a + 1), D = Pt(b + 1), M = (A + B + C + D) * 0.25f, e1 = (B + D - A - C) * 0.5f, e2 = (C + D - A - B) * 0.5f, n = (V3.Cross(e2, e1) * o).Unit;
                    foreach (int k in skc) for (int lv = 1; lv <= 4; lv++) { int i = chains[k].at + lv; var r = Pt(i) - M; float u = V3.Dot(r, e1) / e1.Sq + 0.5f, v = V3.Dot(r, e2) / e2.Sq + 0.5f, h = -V3.Dot(r, n); if (u < 0 || u > 1 || v < 0 || v > 1 || h < 0 || h > 0.1f) continue; L.Add(new Follow { i = i, a = a, b = b, u = u, v = v, o = o, h = MathF.Min(gap, h) }); }
                }
            }
            rides = L.ToArray();
        }
    }

    /// <summary>1 人の、いまの姿</summary>
    public sealed class Rig
    {
        public readonly RigDef d; public readonly Q4[] local, G; public readonly V3[] W; public V3 pos, hipsAt; public float yaw, scale = 1; public V3 wind;
        /// <summary>首と頭の向きを足す（左右・上下、ラジアン）。lean = 胴のかたむき（左右・前後）</summary>
        public float lookX, lookY, leanX, leanZ, twist;
        /// <summary>袴の布から見た、足の横はばの倍率。点と点のまん中を押し出す強さ</summary>
        public static float Wide = 1.9f, Mid = 1, Lap = 1, Spread = 0.7f, Edge = 1.5f, Rub = 0.2f, Fold = 2f, Slip = 0.045f, Grip = 0.5f;
        readonly Q4[] G0, Gt, OQ; readonly V3[] W0, Wt, X, V, X1; readonly V3[] A, B, AB, AX, FN; readonly float[] AI, FF; readonly bool[] touch; readonly float[] turn; readonly float[] roll = new float[2]; Q4 r0, r1; bool fresh = true; float clock; V3 last;

        public Rig(RigDef def)
        {
            d = def; int n = d.count; local = new Q4[n]; G = new Q4[n]; W = new V3[n]; G0 = new Q4[n]; W0 = new V3[n]; Gt = new Q4[n]; Wt = new V3[n]; for (int i = 0; i < n; i++) local[i] = G[i] = Q4.id;
            X = new V3[d.points]; V = new V3[d.points]; X1 = new V3[d.points]; OQ = new Q4[d.points]; touch = new bool[d.points]; turn = new float[d.points]; A = new V3[d.caps.Length]; B = new V3[d.caps.Length]; AB = new V3[d.caps.Length]; AX = new V3[d.caps.Length]; AI = new float[d.caps.Length]; FN = new V3[d.chains.Length * d.caps.Length]; FF = new float[FN.Length];
        }

        /// <summary>つぎの Solve で、布を落ちつかせてから始める（場面が変わったとき、とんだとき）</summary>
        public void Reset() { fresh = true; }

        void Body()
        {
            var root = Q4.Yaw(yaw); int n = d.body; for (int i = 0; i < n; i++)
            {
                int p = d.par[i]; var q = local[i]; if (i == d.neck) q = q * Look(0.42f, 0.35f); else if (i == d.head) q = q * Look(0.58f, 0.65f); else if (i == d.spine) q = Q4.Axis(V3.up, twist * 0.45f) * Q4.Axis(V3.right, leanZ * 0.5f) * Q4.Axis(V3.fwd, leanX * 0.5f) * q; else if (i == d.chest) q = Q4.Axis(V3.up, twist * 0.55f) * Q4.Axis(V3.right, leanZ * 0.5f) * Q4.Axis(V3.fwd, leanX * 0.5f) * q;
                if (p < 0) { G[i] = root * q; W[i] = pos + root * d.off[i] * scale; }
                else { G[i] = G[p] * q; var o = d.off[i]; if (i == d.hips) o += hipsAt; W[i] = W[p] + G[p] * o * scale; }
            }
            for (int s = 0; s < 2; s++)
            {
                // そでの骨：腕のねじれを取りのぞいた向き。そで口の布は、いつも下へ垂れる
                int cl = d.clav[s], ar = d.arm[s]; var u = local[ar] * d.du[s]; var sw = Q4.FromTo(d.du[s], u); G[d.swg[s]] = G[cl] * sw; W[d.swg[s]] = W[ar]; G[d.sho[s]] = G[cl] * Q4.Part(sw, 0.5f); W[d.sho[s]] = W[ar];
                Sleeve(s, fresh ? 1 : 0);
            }
        }
        /// <summary>
        /// そでの袋の向き。腕のねじれは取りのぞき、垂れた布が流れている側へ、腕のまわりで袋ごと回す（腕は下、布は後ろ、のときに、布が裏がえって腕や裏地がつきぬけないように）。
        /// k = 布の向きへ寄る割合（0 = 前の角度のまま）。はじめの 1 回だけは、重さの向きで決める
        /// </summary>
        void Sleeve(int s, float k)
        {
            int sg = d.swg[s], fo = d.fore[s]; var up = G[sg] * d.du[s]; var fd = G[fo] * d.df[s]; var g1 = G[sg] * Q4.FromTo(d.df[s], (G[sg].Inv * fd).Unit); var g0 = g1 * d.slu[s]; var sd = V3.Cross(fd, g0);
            if (k > 0)
            {
                var c = new V3(0, -1, 0); float own = 0.22f; var L = d.sode[s]; if (!fresh && L.Length > 0) { c = V3.zero; own = 0.05f; float l = 0; for (int i = 0; i < L.Length; i++) { var q = d.chains[L[i]]; c += X[q.at + 2] - X[q.at]; l += q.len[0] + q.len[1]; } c = c * (1 / (l * scale)); }
                c += g0 * own; float a = V3.Dot(c, g0), b = V3.Dot(c, sd), m = MathF.Sqrt(a * a + b * b); if (m > 1e-4f) { float t = MathF.Atan2(b, a); if (MathF.Abs(t) > ROLL) t = (MathF.Abs(roll[s]) > 0.3f ? MathF.Sign(roll[s]) : MathF.Sign(t)) * ROLL; roll[s] += (t - roll[s]) * (fresh ? 1 : k * Mt.Step(0.06f, 0.40f, m)); }
            }
            float r = roll[s]; var mid = up + fd; mid = mid.Sq < 0.02f ? fd : mid.Unit; G[d.slv[s]] = Q4.Axis(fd, r) * g1; G[d.elb[s]] = Q4.Axis(mid, r * 0.5f) * Q4.Mix(G[sg], g1, 0.5f); W[d.slv[s]] = W[d.elb[s]] = W[fo];
        }
        const float ROLL = 2.4f;
        Q4 Look(float a, float b) { return Q4.Axis(V3.up, lookX * a) * Q4.Axis(V3.right, -lookY * b); }

        /// <summary>local と pos・yaw から、骨の世界での向きと場所を出す。dt 秒ぶん、布と髪を揺らす</summary>
        public void Solve(float dt)
        {
            float follow = dt > 0 ? 1 - MathF.Exp(-22 * dt) : 0; Array.Copy(G, G0, d.body); Array.Copy(W, W0, d.body); r0 = r1; Body(); r1 = Q4.Yaw(yaw) * local[0]; if (fresh) { fresh = false; follow = 1; Array.Copy(G, G0, d.body); Array.Copy(W, W0, d.body); r0 = r1; last = W[d.hips]; Drape(); for (int i = 0; i < 40; i++) Step(1 / 60f, 1, V3.zero); }
            else if (dt > 0)
            {
                var v = (W[d.hips] - last) * (1 / dt); if (v.Len > 30) { fresh = true; Solve(dt); return; } int n = (int)Mt.Clamp(MathF.Round(dt * 120), 1, 5); float h = MathF.Min(dt, 0.05f) / n; for (int i = 0; i < n; i++) { clock += h; Step(h, (i + 1f) / n, v); }
            }
            if (follow > 0) { Sleeve(0, follow); Sleeve(1, follow); } last = W[d.hips]; Bones(follow);
        }
        void Drape() { for (int i = 0; i < d.chains.Length; i++) { var c = d.chains[i]; int o = c.at; var r = c.from < 0 ? r1 : G[c.from].YawOnly; X[o] = W[c.par] + G[c.par] * (c.rest[0] - d.rest[c.par]) * scale; for (int a = 1; a < c.rest.Length; a++) { X[o + a] = X[o + a - 1] + r * c.dir[a - 1] * (c.len[a - 1] * scale); V[o + a] = V3.zero; } } }

        void Step(float h, float u, V3 move)
        {
            int nb = d.body; for (int i = 0; i < nb; i++) { Gt[i] = u >= 1 ? G[i] : Q4.Mix(G0[i], G[i], u); Wt[i] = u >= 1 ? W[i] : V3.Lerp(W0[i], W[i], u); } var ry = u >= 1 ? r1 : Q4.Mix(r0, r1, u);
            for (int j = 0; j < A.Length; j++) { var c = d.caps[j]; A[j] = Wt[c.b0] + Gt[c.b0] * c.p0 * scale; B[j] = Wt[c.b1] + Gt[c.b1] * c.p1 * scale; AB[j] = B[j] - A[j]; AI[j] = 1 / MathF.Max(AB[j].Sq, 1e-9f); AX[j] = AB[j].Unit; } Array.Copy(X, X1, X.Length); float sp = move.Len; float floor = pos.y + 0.014f; V3 tl = (Wt[d.shin[0]] - Wt[d.thigh[0]]).Unit, tr = (Wt[d.shin[1]] - Wt[d.thigh[1]]).Unit;
            for (int ci = 0; ci < d.chains.Length; ci++)
            {
                var c = d.chains[ci]; int o = c.at; X[o] = Wt[c.par] + Gt[c.par] * (c.rest[0] - d.rest[c.par]) * scale; var gp = Gt[c.par]; var air = move * (1 - c.drag);
                var gust = (wind + new V3(Mt.Wave(clock * 1.9f, ci * 0.37f), 0.25f * Mt.Wave(clock * 2.6f, ci), Mt.Wave(clock * 1.7f, 2 + ci * 0.31f)) * (0.55f + sp * 0.55f) + new V3(Mt.Wave(clock * 13f, ci * 1.3f), 0, Mt.Wave(clock * 11f, 1 + ci * 1.1f)) * (sp * 0.45f)) * c.wind;
                var rc = c.from < 0 ? ry : Gt[c.from].YawOnly; var ow = rc * c.outw; var lap = V3.zero; float lf = 0; if (c.fan) { var sd = gp * c.side; float wl = Mt.Sat(0.5f - c.side.x * 1.4f); lap = tl * wl + tr * (1 - wl); lf = Mt.Sat(V3.Dot(lap, sd) * 1.15f - 0.05f) * Lap; lap = lap.Unit; }
                for (int a = 0; a < c.bone.Length; a++)
                {
                    int i = o + a + 1; float L = c.len[a] * scale, g = c.g[a]; var t = (gp * c.dir[a] * (1 - g) + rc * c.dir[a] * g).Unit;
                    if (lf > 0 && a < 2) t = V3.Lerp(t, lap, lf).Unit;      // 上がったももの上では、布は、ももにそう
                    float py = MathF.Max(0, X[i - 1].y - floor); if (t.y * L < -py) { float ty = -MathF.Min(1, py / L); var hz = new V3(t.x, 0, t.z) + ow * Spread; t = hz.Unit * MathF.Sqrt(MathF.Max(0, 1 - ty * ty)); t.y = ty; }      // 床についた布は、外へ広がる
                    float w = (a + 1f) / c.bone.Length; var f = (X[i - 1] + t * L - X[i]) * c.k[a] - (V[i] - air) * c.c[a] + gust * w; V[i] += f * h; X[i] += V[i] * h;
                    var q = (X[i] - X[i - 1]).Unit; float dt = Mt.Clamp(V3.Dot(t, q), -1, 1), an = MathF.Acos(dt); if (an > c.max[a]) { float m = c.max[a] / an, sn = MathF.Sin(an); if (sn > 1e-4f) q = (t * (MathF.Sin((1 - m) * an) / sn) + q * (MathF.Sin(m * an) / sn)).Unit; else q = t; } X[i] = X[i - 1] + q * L; gp = Q4.FromTo((gp * c.dir[a]).Unit, q) * gp; OQ[i - 1] = gp;
                }
            }
            // 袴の布ごとの、足から外への向き。点ごとに求めなおさない
            int nc = A.Length; var caps = d.caps; float iw = 1 / (Wide * Wide); for (int ci = 0; ci < d.chains.Length; ci++) { var c = d.chains[ci]; if (!c.fan || c.mask == 0) continue; var side = Gt[c.par] * c.side; for (int j = 0; j < nc; j++) { var ax = AX[j]; float nd = V3.Dot(side, ax); FF[ci * nc + j] = Mt.Sat((nd + 0.75f) * 4); var n = side + V3.up * nd; FN[ci * nc + j] = (n - ax * V3.Dot(n, ax)).Unit; } }
            for (int it = 0; it < 2; it++)
            {
                for (int j = 0; j < d.links.Length; j++) { var l = d.links[j]; var e = X[l.b] - X[l.a]; float n = e.Len, w = 0; if (n < l.lo * scale) w = n - l.lo * scale; else if (n > l.hi * scale) w = MathF.Max(0, n - l.hi * scale * (1 + Fold * Mt.Sat(1 - (MathF.Max(X[l.a].y, X[l.b].y) - floor) * 7))); if (w != 0 && n > 1e-6f) { e = e * (w / n * 0.5f * l.st); X[l.a] += e; X[l.b] -= e; } }
                for (int ci = 0; ci < d.chains.Length; ci++)
                {
                    var c = d.chains[ci]; if (c.mask == 0) continue; for (int a = 1; a < c.rest.Length; a++)
                    {
                        int i = c.at + a; for (int j = 0; j < nc; j++)
                        {
                            var k = caps[j]; if ((c.mask & k.group) == 0) continue; var ab = AB[j]; var e = X[i] - A[j]; float t = Mt.Sat(V3.Dot(e, ab) * AI[j]); e -= ab * t; float r = (Mt.Lerp(k.r0, k.r1, t) + d.margin[i, j]) * scale; if (r <= 0) continue;
                            if (c.fan)
                            {
                                // 袴の布は、いつも足の外がわ。足が布を追いこしても、もとの側へもどす（ももが上がったときは、ももの上に乗る）。となりの布との間から足が出ないように、足を横へ広く見る（先のほうへは広げない）
                                float fd = FF[ci * nc + j]; if (fd <= 0) continue; var ax = AX[j]; var n = FN[ci * nc + j]; float s = V3.Dot(e, n), al = V3.Dot(e, ax), l2 = al * al + (e.Sq - s * s - al * al) * iw; if (l2 < r * r) { float need = MathF.Sqrt(r * r - l2); if (s < need) { X[i] += n * (MathF.Min(need - s, 0.12f * scale) * fd * Mt.Sat((1 - l2 / (r * r)) * Edge)); touch[i] = true; } }
                                if (Mid <= 0 || a < 2) continue; float far = r + 0.6f * c.len[a - 1] * scale; if (l2 > far * far) continue;
                                // 点と点のまん中も、ひざで折れた足の外へ
                                var mp = (X[i] + X[i - 1]) * 0.5f; e = mp - A[j]; t = Mt.Sat(V3.Dot(e, ab) * AI[j]); e -= ab * t; r = (Mt.Lerp(k.r0, k.r1, t) + MathF.Min(d.margin[i, j], d.margin[i - 1, j])) * scale; if (r <= 0) continue; s = V3.Dot(e, n); al = V3.Dot(e, ax); l2 = al * al + (e.Sq - s * s - al * al) * iw; if (l2 < r * r) { float need = MathF.Sqrt(r * r - l2); if (s < need) { var ps = n * (MathF.Min(need - s, 0.10f * scale) * Mid * fd * Mt.Sat((1 - l2 / (r * r)) * Edge)); X[i] += ps; X[i - 1] += ps; touch[i] = true; } }
                            }
                            else { float q = e.Sq; if (q < r * r && q > 1e-10f) X[i] += e * (r / MathF.Sqrt(q) - 1); }
                        }
                        if (X[i].y < floor) { X[i].y = floor; touch[i] = true; }
                    }
                }
                for (int j = 0; j < d.follows.Length; j++)
                {
                    var f = d.follows[j]; int a = f.a, b = f.b; var e1 = (X[b] + X[b + 1] - X[a] - X[a + 1]) * 0.5f; var e2 = (X[a + 1] + X[b + 1] - X[a] - X[b]) * 0.5f; var n = (V3.Cross(e2, e1) * f.o).Unit; float w0 = (1 - f.u) * (1 - f.v), w1 = f.u * (1 - f.v), w2 = (1 - f.u) * f.v, w3 = f.u * f.v; float s = V3.Dot(X[f.i] - (X[a] * w0 + X[b] * w1 + X[a + 1] * w2 + X[b + 1] * w3), n); if (s < f.h * scale) X[f.i] += n * (f.h * scale - s);
                    // 長いすそは、下の袴とこすれて、いっしょに回る（袴だけが先に回って、ちがう布の上に来ないように）
                    if (f.hem) { var side = e1.Unit; float q = V3.Dot(X[f.i] - (X[a] * w0 + X[b] * w1 + X[a + 1] * w2 + X[b + 1] * w3), side), lim = Slip * scale; if (q > lim || q < -lim) X[f.i] -= side * ((q - (q > 0 ? lim : -lim)) * Grip); }
                }
                for (int j = 0; j < d.rides.Length; j++)
                {
                    var f = d.rides[j]; int a = f.a, b = f.b; var e1 = (X[b] + X[b + 1] - X[a] - X[a + 1]) * 0.5f; var e2 = (X[a + 1] + X[b + 1] - X[a] - X[b]) * 0.5f; var n = (V3.Cross(e2, e1) * f.o).Unit; float w0 = (1 - f.u) * (1 - f.v), w1 = f.u * (1 - f.v), w2 = (1 - f.u) * f.v, w3 = f.u * f.v; float s = f.h * scale - V3.Dot(X[a] * w0 + X[b] * w1 + X[a + 1] * w2 + X[b + 1] * w3 - X[f.i], n); if (s <= 0) continue;
                    var e = n * (MathF.Min(s, 0.08f * scale) / (w0 * w0 + w1 * w1 + w2 * w2 + w3 * w3)); X[a] += e * w0; X[b] += e * w1; X[a + 1] += e * w2; X[b + 1] += e * w3;
                }
                for (int ci = 0; ci < d.chains.Length; ci++) { var c = d.chains[ci]; for (int a = 0; a < c.bone.Length; a++) { int i = c.at + a + 1; X[i] = X[i - 1] + (X[i] - X[i - 1]).Unit * (c.len[a] * scale); } }
            }
            for (int i = 0; i < X.Length; i++) { var v = (X[i] - X1[i]) * (1 / h); if (touch[i]) { v = move + (v - move) * Rub; touch[i] = false; } float l = v.Len, m = 7 + sp; V[i] = l > m ? v * (m / l) : v; }     // 足や床にふれた布は、こすれて止まる
        }

        /// <summary>
        /// 揺らした点から、鎖の骨の向きを出す。袴と長いすそは、となりの鎖とのあいだにできる布の面へ、骨の外の向きを合わせる（鎖のまわりにねじる）。
        /// すそが渦のように開くと、すその向きは腰の向きから大きくずれる。合わせないと、重ね着の厚みが 3 分の 1 につぶれて、下の布が上の布をつきぬける
        /// </summary>
        void Bones(float follow)
        {
            for (int ci = 0; ci < d.chains.Length; ci++)
            {
                var c = d.chains[ci]; var gp = G[c.par]; W[c.bone[0]] = W[c.par] + G[c.par] * (c.rest[0] - d.rest[c.par]) * scale; int po = c.next < 0 ? 0 : d.chains[c.prev].at, no = c.next < 0 ? 0 : d.chains[c.next].at;
                for (int a = 0; a < c.bone.Length; a++)
                {
                    int i = c.at + a + 1; var q = (X[i] - X[i - 1]).Unit; gp = Q4.FromTo((gp * c.dir[a]).Unit, q) * gp; int b = c.bone[a]; if (a > 0) W[b] = X[i - 1]; G[b] = gp; if (c.next < 0) continue;
                    if (follow > 0)
                    {
                        var T = X[no + a] + X[no + a + 1] - X[po + a] - X[po + a + 1]; T -= q * V3.Dot(T, q); float l = T.Len, t = 0; if (l > 1e-4f) { var n = V3.Cross(q, T) * (c.sg / l); var u = gp * c.face[a]; t = MathF.Atan2(V3.Dot(V3.Cross(u, n), q), V3.Dot(u, n)); t *= Mt.Step(0.12f, 0.45f, l / (c.span[a] * scale)) * (1 - Mt.Step(1.9f, 2.6f, MathF.Abs(t))); }
                        turn[i] += (t - turn[i]) * follow;
                    }
                    G[b] = Q4.Axis(q, turn[i]) * gp;
                }
            }
        }
        /// <summary>もとの姿の場所 p（m、モデルの座標）が、いま世界のどこか。骨 b に付いている物として</summary>
        public V3 At(int b, V3 p) { return W[b] + G[b] * (p - d.rest[b]) * scale; }
        /// <summary>骨の行列（3×4、行ごと）を o へ。頂点 → 世界</summary>
        public void Matrix(int b, float[] o, int at)
        {
            var q = G[b]; var p = W[b] - q * d.rest[b] * scale; float s = scale, x2 = q.x * 2, y2 = q.y * 2, z2 = q.z * 2, xx = q.x * x2, yy = q.y * y2, zz = q.z * z2, xy = q.x * y2, xz = q.x * z2, yz = q.y * z2, wx = q.w * x2, wy = q.w * y2, wz = q.w * z2;
            o[at] = (1 - yy - zz) * s; o[at + 1] = (xy - wz) * s; o[at + 2] = (xz + wy) * s; o[at + 3] = p.x; o[at + 4] = (xy + wz) * s; o[at + 5] = (1 - xx - zz) * s; o[at + 6] = (yz - wx) * s; o[at + 7] = p.y; o[at + 8] = (xz - wy) * s; o[at + 9] = (yz + wx) * s; o[at + 10] = (1 - xx - yy) * s; o[at + 11] = p.z;
        }
    }
}
