using System;

namespace Tsuru
{
    /// <summary>検査のための、自動で遊ぶ相手。skill 0 = ボタン連打だけ、1 = ふつう、2 = じょうず</summary>
    public sealed class Bot
    {
        public int skill; readonly Rnd r; float t, react, talkT; int combo; public Bot(int skill, uint seed) { this.skill = skill; r = new Rnd(seed); rr = r; } Rnd rr;
        public V3? goal; int pcWas = -1;
        /// <summary>いま台本が待っている場所を、行き先にする</summary>
        void Goal(World w) { if (w.dir.pc == pcWas) return; pcWas = w.dir.pc; var s = w.dir.Now.Split(' '); if (s[0] == "reach" && w.field.Spot(s[1], out var p, out _, out _)) goal = p; else if (s[0] == "past") { float v = float.Parse(s[3], System.Globalization.CultureInfo.InvariantCulture); if (s.Length > 4 && w.field.Spot(s[4], out var q, out _, out _)) goal = q; else goal = s[1] == "x" ? new V3(v + (s[2] == ">" ? 1.5f : -1.5f), 0, w.hero.p.z) : new V3(w.hero.p.x, 0, v + (s[2] == ">" ? 1.5f : -1.5f)); } }
        public Cmd Act(World w, float h)
        {
            Goal(w); var c = new Cmd(); var H = w.hero; t -= h; react -= h; if (w.dir.talking) { talkT -= h; if (talkT <= 0) { talkT = 0.35f; c.press |= Cmd.NEXT; if (w.dir.askKey.Length > 0) w.dir.Answer(rr.I(2)); } return c; }
            if (w.dir.holding) w.dir.holdNow += h / 4;
            // 危ないとき：かわす
            bool danger = false; V3 from = V3.zero; for (int i = 0; i < Crowd.MAX; i++) { var o = w.crowd.f[i]; if (!o.on || o.dying) continue; float d = (o.p - H.p).Flat; if (o.st == Foe.St.Wind && d < o.k.reach + 0.8f && o.t > o.aim - 0.16f && o.k.keep == 0) { danger = true; from = o.p; } if (o.st == Foe.St.Call && (H.p - o.callAt).Flat < 3.5f && o.t > o.aim - 0.8f) { danger = true; from = o.callAt; } }
            if (w.rival.fight) { var R = w.rival; float rl = (R.p - H.p).Flat; bool near = rl < (R.Plan == "yaku" ? 22 : R.Plan == "c4" || R.Plan == "n3" ? 9 : R.Plan == "c3" ? 3 : 4.6f); if (near && (skill == 2 ? R.Left < 0.15f : R.Left < 0.30f && rr.P(0.10f)) || R.st == Rival.St.Atk && rl < 5 && rr.P(skill == 2 ? 0.10f : 0.04f)) { danger = true; from = R.p; } if (skill > 0 && R.Plan == "yaku" && R.st == Rival.St.Wind && R.t > 0.5f && H.cards > 0 && rr.P(skill == 1 ? 0.02f : 0.08f)) { c.press |= Cmd.YAKU; Steer(w, ref c, (R.p - H.p).Ground.Unit); return c; } }
            if (w.rusui.fight) foreach (var q in w.rusui.hand) { if (q.st == 1 && q.t > q.wind - 0.35f && (q.to - H.p).Flat < 3.2f) { danger = true; from = q.to; } if (q.st == 6 && MathF.Abs(q.p.z - H.p.z) < 2.2f && MathF.Abs(q.p.x - H.p.x) < 3) { danger = true; from = H.p + new V3(0, 0, H.p.z > q.p.z ? -1 : 1); } } if (w.rusui.fight) foreach (var z in w.rusui.zone) if (z.on && z.t < z.wind && z.t > z.wind - 0.45f && z.k == 0 && (z.p - H.p).Flat < z.r) { danger = true; from = z.p; }
            if (danger && skill > 0 && react <= 0) { react = skill == 1 ? 0.5f : 0.15f; if (rr.P(skill == 1 ? 0.55f : 0.93f)) { c.press |= Cmd.DODGE; Steer(w, ref c, (H.p - from).Ground.Unit); return c; } }
            // 台本が「やってみて」と待っている技を、出す
            var now = w.dir.Now; if (now.StartsWith("do ") && t <= 0 && rr.P(skill == 0 ? 0.01f : 0.04f)) { int m = now.IndexOf(" light") > 0 ? Cmd.LIGHT : now.IndexOf(" heavy") > 0 ? Cmd.HEAVY : now.IndexOf(" dodge") > 0 ? Cmd.DODGE : now.IndexOf(" yaku") > 0 ? Cmd.YAKU : 0; if (m != 0) { c.press |= m; t = 0.5f; return c; } }
            // いちばん近い相手へ
            V3 at = V3.zero; float best = 1e9f; bool foe = false; for (int i = 0; i < Crowd.MAX; i++) { var o = w.crowd.f[i]; if (!o.on || o.dying || o.doom > 0) continue; float d = (o.p - H.p).Flat; if (o.captain && d < 9) d *= 0.6f; if (d < best) { best = d; at = o.p; foe = true; } } if (w.rival.fight) { float d = (w.rival.p - H.p).Flat; if (d < best) { best = d; at = w.rival.p; foe = true; } }
            if (w.rusui.fight) { if (w.rusui.slump > 0) { at = w.rusui.Chest; best = (at - H.p).Flat - 1.6f; foe = true; } else foreach (var q in w.rusui.hand) if (q.st == 3) { at = q.p; best = (at - H.p).Flat - 1.1f; foe = true; } }
            if (foe && !(w.darkOn && best > 5)) { if (best > 3.4f || !w.field.Clear(H.p, at, 0.3f)) { var d = w.field.Clear(H.p, at, 0.35f) ? (at - H.p).Ground.Unit : Path(w, at); Steer(w, ref c, d); } else { Steer(w, ref c, (at - H.p).Ground.Unit); if (t <= 0) { t = skill == 0 ? 0.16f : 0.22f; if (H.cards == 3 && rr.P(0.12f) && w.crowd.near > 8 || H.cards > 0 && skill == 0 && rr.P(0.02f)) c.press |= Cmd.YAKU; else { combo++; int m = skill == 0 ? 99 : w.rival.fight && (w.rival.p - at).Flat < 0.1f ? rr.I(skill == 1 ? 4 : 2) : 2 + rr.I(4); if (combo > m) { c.press |= Cmd.HEAVY; combo = 0; } else c.press |= Cmd.LIGHT; } } } return c; }
            if (goal.HasValue) { var g = goal.Value; if ((g - H.p).Flat > 0.6f) Steer(w, ref c, w.field.Clear(H.p, g, 0.35f) ? (g - H.p).Ground.Unit : Path(w, g)); }
            return c;
        }
        void Steer(World w, ref Cmd c, V3 d) { var f = V3.Dir(w.cam.yaw); c.my = V3.Dot(d, f); c.mx = d.x * f.z - d.z * f.x; }
        // 目的地から広がる道案内を、別の入れ物で作る
        Field pf; float[] dist; int W, H_; float cell = 0.5f; V3 pg = new V3(1e9f, 0, 0);
        V3 Path(World w, V3 g)
        {
            var F = w.field; if (pf != F || (pg - g).Flat > 1.0f) { pf = F; pg = g; W = (int)(F.W * F.cell / cell); H_ = (int)(F.H * F.cell / cell); dist = new float[W * H_]; for (int i = 0; i < dist.Length; i++) dist[i] = 1e9f; var q = new System.Collections.Generic.Queue<int>(); int gi = Math.Clamp((int)((g.x - F.x0) / cell), 0, W - 1), gj = Math.Clamp((int)((g.z - F.z0) / cell), 0, H_ - 1); dist[gj * W + gi] = 0; q.Enqueue(gj * W + gi); while (q.Count > 0) { int k = q.Dequeue(), i = k % W, j = k / W; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { int u = i + a, v = j + b; if (u < 0 || v < 0 || u >= W || v >= H_ || a == 0 && b == 0) continue; float x = F.x0 + (u + 0.5f) * cell, z = F.z0 + (v + 0.5f) * cell; if (F.Sd(x, z) < 0.36f) continue; bool bar = false; foreach (var B in F.bars) if (B.on) { float dx = B.bx - B.ax, dz = B.bz - B.az, tt = Mt.Sat(((x - B.ax) * dx + (z - B.az) * dz) / (dx * dx + dz * dz)); float nx = x - B.ax - dx * tt, nz = z - B.az - dz * tt; if (nx * nx + nz * nz < 0.4f) bar = true; } if (bar) continue; float n = dist[k] + (a != 0 && b != 0 ? 1.414f : 1); int e = v * W + u; if (n < dist[e] - 0.01f) { dist[e] = n; q.Enqueue(e); } } } }
            { int i = (int)((w.hero.p.x - F.x0) / cell), j = (int)((w.hero.p.z - F.z0) / cell); float best = 1e9f; V3 o = (g - w.hero.p).Ground.Unit; for (int a = -2; a <= 2; a++) for (int b = -2; b <= 2; b++) { int u = i + a, v = j + b; if (u < 0 || v < 0 || u >= W || v >= H_) continue; float x = F.x0 + (u + 0.5f) * cell, z = F.z0 + (v + 0.5f) * cell; float d = dist[v * W + u]; if (d < best && F.Clear(w.hero.p, new V3(x, 0, z), 0.3f)) { best = d; o = (new V3(x, 0, z) - w.hero.p).Ground.Unit; } } return o; }
        }
    }
}
