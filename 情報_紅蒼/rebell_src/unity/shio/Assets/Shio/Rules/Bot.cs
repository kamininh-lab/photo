using System;

namespace Shio
{
    /// <summary>自動の遊び手。skill 0 = 連打だけ、1 = 少しかわす、2 = よく見てかわし、技をまぜる。登り道は、道しるべをたどる</summary>
    public sealed class Bot
    {
        readonly int skill; Rnd r; float next, form0; int plan;
        public Bot(int skill, uint seed) { this.skill = skill; r = new Rnd(seed); }
        public Cmd Act(World w, float h)
        {
            var c = new Cmd(); var H = w.hero; next -= h; var T = w.twin; if (T.On && T.ph >= Utsushi.Ph.Kneel) return Musubi(w, h); var o = w.Nearest(H.p, 40); if (o != null && o.way && ((o.p - H.p).Flat > 5.5f || MathF.Abs(o.p.y - H.p.y) > 1.6f || o.k.fly > 0 || !H.ground && H.st == Rui.St.Air || w.room.Floor(H.p) < H.p.y - 1.5f)) o = null; if (o == null) return Travel(w, h); var d = (o.p - H.p).Ground; float l = d.Len; var q = d.Yaw - w.cam.yaw; c.cx = Mt.Clamp(Mt.Wrap(d.Yaw - w.cam.yaw), -0.04f, 0.04f); float mx = MathF.Sin(q), my = MathF.Cos(q); bool near = l < 1.7f + o.k.r; if (!near) { c.mx = mx; c.my = my; if ((H.p - lastP).Flat < 0.5f * h && H.st == Rui.St.Free) stuck += h; else stuck = MathF.Max(0, stuck - h); if (stuck > 0.4f) { stuck = 0; c.press |= Cmd.JUMP; } lastP = H.p; if (l > 3 && w.room.InPool(H.p + d.Unit * 1.4f, 0.3f) && H.ground) { var s = new V3(d.z, 0, -d.x).Unit * (r.P(0.5f) || side >= 0 ? 1 : -1); float a = s.Yaw - w.cam.yaw; c.mx = MathF.Sin(a); c.my = MathF.Cos(a); } }
            if (skill > 0)
            {   // 打ってくる相手を見て、かわす・跳ぶ
                float miss = skill == 1 ? 0.45f : 0.12f; if (T.On && T.ph == Utsushi.Ph.Act && T.me.NextHit < 0.11f && T.me.n != time0) { time0 = T.me.n; if (!r.P(miss) && l < 3.6f && H.st != Rui.St.Dodge) { c.press |= Cmd.DODGE; c.mx = r.P(0.5f) ? my : -my; c.my = r.P(0.5f) ? -mx : mx; next = 0.12f; return c; } } foreach (var e in w.f) { if (e.Gone || e.st != Foe.St.Wind || e.k.shoots || e.k.twin) continue; float left = e.dur - e.t; if (left < 0.06f && left > 0.0f && time0 != e.id) { time0 = e.id; if (!r.P(miss) && (e.p - H.p).Flat < 5) { if (e.k.big && e.attack == 1 && !e.k.twin) c.press |= Cmd.JUMP; else { c.press |= Cmd.DODGE; c.mx = r.P(0.5f) ? my : -my; c.my = r.P(0.5f) ? -mx : mx; } next = 0.12f; return c; } } }
                foreach (var s in w.waves) if (s.on && !s.done && H.ground) { float g = (H.p - s.p).Flat - s.r; if (g > 0 && g < 1.9f && !r.P(miss * 0.2f)) { c.press |= Cmd.JUMP; return c; } }
                foreach (var e in w.f) if (e.on && !e.k.twin && e.st != Foe.St.Wind && e.id == time0) time0 = -1;
            }
            if (H.forms > 1 && skill > 0 && form0 <= 0 && H.st != Rui.St.Pull) { int want = o.k.fly > 0 && l > 3 || l > 7.5f ? 1 : H.forms > 2 && (w.alive > 2 || o.k.big && plan % 40 > 26) ? 2 : 0; if (want != H.form) { c.press = want == 0 ? Cmd.FORM1 : want == 1 ? Cmd.FORM2 : Cmd.FORM3; form0 = 1.5f; return c; } } form0 -= h;
            if (H.form == 1 && l > 3.5f && l < 20 && H.ground) { c.mx = c.my = 0; if (H.st == Rui.St.Pull) { c.hold = H.pull < 1.0f ? Cmd.HEAVY : 0; return c; } if (next <= 0) { plan++; bool big = plan % 4 == 0; c.press = big ? Cmd.HEAVY : Cmd.LIGHT; c.hold = big ? Cmd.HEAVY : 0; next = 0.26f; } return c; }
            if (next > 0) return c; if (o.way && l < 3.0f && H.ground) { c.press = Cmd.KICK; next = 0.22f; return c; } if (skill > 0 && w.blue >= 1 && w.area > 1 && H.ground && l < 6 && (o.k.big || w.alive > 3)) { c.press = Cmd.BLUE; next = 0.5f; return c; } if (skill > 0 && o.k.poise > 0 && o.broken <= 0 && l < 3.2f + o.k.r) { next = 0.2f; c.press = Cmd.KICK; return c; } if (l < 3.2f + o.k.r || !H.ground)
            {
                next = skill == 2 ? 0.16f : 0.20f; if (skill < 2) { c.press |= Cmd.LIGHT; if (r.P(0.08f)) c.press = Cmd.HEAVY; return c; }
                plan++; if (!H.ground) { c.press = plan % 5 == 4 ? Cmd.HEAVY : plan % 7 == 6 ? Cmd.JUMP : Cmd.LIGHT; } else { int z = plan % 9; c.press = z == 3 || z == 8 ? Cmd.HEAVY : Cmd.LIGHT; } c.hold = (plan / 9 % 2) == 0 ? Cmd.HEAVY : 0;
            }
            else if (skill == 2 && l > 5 && l < 9 && r.P(0.02f)) c.press = Cmd.HEAVY; return c;
        }
        int time0 = -1; float stuck, side; V3 lastP; public string why = "";
        /// <summary>結び：はじめは斬る。二度めからは、刃を納めて歩みよる</summary>
        Cmd Musubi(World w, float h) { var c = new Cmd(); var H = w.hero; var T = w.twin; var d = (T.me.p - H.p).Ground; why = "結び " + T.ph + T.round; if (T.ph == Utsushi.Ph.Touch || T.ph == Utsushi.Ph.End || T.ph == Utsushi.Ph.Melt) return c; float a = d.Yaw - w.cam.yaw; if (d.Len > (T.ph == Utsushi.Ph.Walk ? 0.3f : 2.0f)) { c.mx = MathF.Sin(a); c.my = MathF.Cos(a); } if (T.ph == Utsushi.Ph.Kneel && T.round < 2 && T.t > 1.5f && d.Len < 2.4f && next <= 0) { c.press = Cmd.LIGHT; next = 0.5f; } return c; }

        void To(World w, ref Cmd c, V3 q, float slow = 1) { var d = (q - w.hero.p).Ground; if (d.Len < 0.05f) return; float a = d.Yaw - w.cam.yaw; c.mx = MathF.Sin(a) * slow; c.my = MathF.Cos(a) * slow; }
        /// <summary>影がいない時：しかけを解いて、つぎの場へ</summary>
        Cmd Travel(World w, float h)
        {
            var c = new Cmd(); var H = w.hero; var R = w.room; var A = R.halls[w.area]; if ((H.p - lastP).Flat < 0.5f * h) stuck += h; else stuck = MathF.Max(0, stuck - h * 2); lastP = H.p; why = w.area + ":" + w.sc + " 道" + w.wi + " 形" + H.form; if (w.gift > 0) return c; if (w.area == 2 && w.sc == 5) return Iru(w); if (w.blueT > 0 && w.area == 1 && w.sc == 2 || w.Climb) return Noboru(w, h);
            float near = 1.5f; void Go(ref Cmd c2, V3 q) { var d = (q - H.p).Ground; if (d.Len < 0.05f) return; var u = d.Unit; if (R.InPool(H.p + u * 1.2f, 0.4f)) { var o = (H.p - A.pc).Ground.Unit; var s = new V3(o.z, 0, -o.x); if (V3.Dot(s, u) < 0) s = -s; u = (s + o * 0.35f).Unit; } float a = u.Yaw - w.cam.yaw + (stuck > 0.5f ? side : 0); if (stuck > 0.5f && stuck - h <= 0.5f && H.ground) c2.press |= Cmd.JUMP; if (stuck > 1.4f) { stuck = 0; side = r.P(0.5f) ? 1.4f : -1.4f; } c2.mx = MathF.Sin(a); c2.my = MathF.Cos(a); }
            void Kick(ref Cmd c2, V3 q) { var d = (q - H.p).Ground; if (d.Len > near) { Go(ref c2, q); return; } if (next <= 0 && H.ground && (H.st == Rui.St.Free || H.st == Rui.St.Atk && H.t > 0.45f)) { c2.press = Cmd.KICK; To(w, ref c2, q); next = 0.5f; } }
            if (w.area == 0 && w.sc >= 2 && w.seal > 0) { near = 2.0f; Kick(ref c, R.seal); return c; }
            if (w.area == 1 && w.sc == 2) { if (w.blue < 1) { Go(ref c, R.springs[0]); if ((H.p - R.springs[0]).Flat < 0.8f) c.mx = c.my = 0; return c; } var L = R.ways[1][0].p; var o = (L - A.pc).Ground.Unit; var at = A.pc + o * (A.pool + 1.3f); if ((H.p - at).Flat > 0.6f) { Go(ref c, at); return c; } if (H.st == Rui.St.Free && next <= 0) { c.press = Cmd.BLUE; next = 1; } return c; }
            if (w.area == 3 && w.sc == 0 && !R.lit) { foreach (var m in R.mirrors) if (m.n != m.good) { near = 1.9f; Kick(ref c, m.p); return c; } }
            if (w.area == 2 && w.sc < 4) for (int i = 0; i < R.orbs.Count; i++) { var q = R.orbs[i]; if (q.home >= 0) continue; if (q.v.Len > 1.5f) return c; int s = R.orbs[1 - i].home == 0 ? 1 : R.orbs[1 - i].home == 1 ? 0 : i; var d = (R.sockets[s] - q.p).Ground.Unit; var at = q.p - d * 1.25f; var v = (H.p - q.p).Ground; if ((at - H.p).Flat > 0.45f && !(v.Len < 2 && V3.Dot(v.Unit, d) < -0.8f)) { if (V3.Dot(v, d) > -0.5f) { var sd = new V3(d.z, 0, -d.x); if (V3.Dot(v, sd) < 0) sd = sd * -1; at = q.p + sd * 1.8f - d * 1.3f; } Go(ref c, at); } else { near = 9; Kick(ref c, q.p); } return c; }
            if (w.area == 5 && (H.p - A.c).Flat > 4) Go(ref c, A.c); return c;
        }
        /// <summary>弓に持ちかえて、的を射る</summary>
        Cmd Iru(World w) { var c = new Cmd(); if (w.hero.form != 1) { c.press = Cmd.FORM2; return c; } if (next <= 0 && w.hero.ground) { foreach (var m in w.room.matos) if (m.On && m.a == w.area && (m.kind != 0 || m.phase == w.Turn)) { var o = w.hero.p; To(w, ref c, m.p); } c.press = Cmd.LIGHT; next = 0.55f; } return c; }
        float air; int hop;
        /// <summary>登る：つぎの道しるべへ。すきまがあれば跳び、高ければもう一度、鈴は蹴り、潮吹きは待つ</summary>
        Cmd Noboru(World w, float h)
        {
            var c = new Cmd(); var H = w.hero; var R = w.room; if (H.st == Rui.St.Dead || H.st == Rui.St.Atk) return c; var L = R.ways[w.area]; int i = w.wi; w.Lead(out var t); int k = i < L.Count ? L[i].k : 0; Room.Slab s = i < L.Count ? L[i].s : null; air = H.ground ? 0 : air + h; if (H.ground) hop = 0;
            if (k == 4 || H.on != null && H.on.kind == 3) { int e = i; while (e < L.Count && L[e].k == 4) e++; var end = e < L.Count ? L[e].p : t; if (H.on != null && H.on.kind == 3) { if (H.on.ph < 0.90f) return c; t = end; k = 0; s = null; } else if (H.ground) { Room.Slab b = null; float bl = 5.2f; foreach (var q in R.slabs) if (q.kind == 3 && !q.off && q.ph < 0.35f && q.p.y > H.p.y - 1) { float l0 = (q.p - H.p).Flat; if (l0 < bl && q.p.y - H.p.y < 1.8f) { bl = l0; b = q; } } if (b == null) { var g = Room.Lift(0.06f); if (H.on != null && (H.p - H.on.p).Flat > H.on.r - 0.6f && V3.Dot((g - H.p).Ground, (H.p - H.on.p).Ground) > 0) return c; To(w, ref c, g, 0.5f); return c; } t = b.p + b.d * 24; k = 0; s = null; } else { Room.Slab b = null; float bl = 9; foreach (var q in R.slabs) if (q.kind == 3 && !q.off && q.p.y < H.p.y + 1.6f) { float l0 = (q.p - H.p).Flat; if (l0 < bl) { bl = l0; b = q; } } if (b != null) t = b.p; k = 0; s = null; } }
            if (k == 8 && s.off && H.ground) return Iru(w);
            if (k == 7 && H.on != s) { if (H.form != 2) { c.press = Cmd.FORM3; return c; } var e = (H.p - t).Ground; if (H.p.y < t.y - 1.2f && e.Len < s.r + 1.6f) t += e.Unit * (s.r + 0.8f); else if (H.p.y < t.y - 1.2f && !H.ground) t += e.Unit * (s.r + 0.6f); t.y = s.p.y; }
            if (s != null && (s.kind == 1 || s.kind == 4 || s.kind == 2) && H.ground && H.on != s) { if (s.off || s.kind == 4 && s.shake > 0 && w.blueT <= 0) return c; }
            var d = (t - H.p).Ground; float l = d.Len; if (H.ground)
            {
                if (k == 7 && (H.on != null && H.on.kind == 8 || l < 3.2f && t.y - H.p.y > 2)) { To(w, ref c, t, Mt.Clamp(l, 0, 1)); if (next <= 0 && H.st == Rui.St.Free) { c.press = Cmd.JUMP; next = 0.24f; hop = 1; } return c; }
                if (k == 3) { To(w, ref c, t, l < 0.35f ? 0 : Mt.Clamp(l, 0.3f, 1)); if (l < 0.3f) return c; } else To(w, ref c, t); if (l < 0.05f) return c; var u = d.Unit; float f = R.Floor(H.p + u * 0.75f + V3.up * 0.2f), rise = t.y - H.p.y; bool gap = f < H.p.y - 1.2f || k == 2 && l < 4.5f || rise > 0.5f && l < 2.8f && MathF.Abs(f - H.p.y) < 0.05f && !(H.on == null && R.On(H.p, 1) < 0); if (H.on != null && s != null && !s.off && l < 5.4f && f < H.p.y - 1.2f) gap = true; if (gap && next <= 0 && H.st == Rui.St.Free) { c.press = Cmd.JUMP; next = 0.24f; hop = 1; } if (stuck > 1.2f) { stuck = 0; c.press = Cmd.JUMP; } return c;
            }
            To(w, ref c, t, Mt.Clamp(l * 0.8f, 0, 1)); if (next > 0) return c; if (k == 2) { var b = L[i].b; if (b.t <= 0.3f && (b.p - H.p).Len < 8.5f && H.vel.y < 3.5f && H.st == Rui.St.Air) { c.press = Cmd.KICK; next = 0.2f; return c; } }
            if (k == 7 && hop >= 2 && H.st == Rui.St.Air && H.vel.y < -1.0f && (H.p.y < t.y - 0.6f || l > 3.0f)) { c.press = Cmd.HEAVY; next = 0.12f; hop = 0; return c; }
            if (H.st == Rui.St.Air && H.vel.y < -0.6f && (H.p.y < t.y + 0.2f || l > 2.4f)) { if (hop < 2) { hop = 2; c.press = Cmd.JUMP; next = 0.26f; } else if (hop == 2 && l > 2.0f && H.p.y > t.y - 0.8f) { hop = 3; c.press = Cmd.DODGE; To(w, ref c, t); next = 0.3f; } }
            return c;
        }
        public void Bounced() { hop = 1; }
    }
}
