using System;
using System.Collections.Generic;

namespace Shio
{
    /// <summary>月の矢。lv = 引きしぼった深さ（0〜3）</summary>
    public sealed class Arrow { public bool on, pierce; public int id, lv, n; public V3 p, v, from; public float t; public Blow b; public string s; public Foe to; public Room.Mato mato; public Room.Swing swing; }
    /// <summary>投げた満月の輪。st 0 とぶ 1 前でまわる 2 もどる</summary>
    public sealed class Wa { public bool on; public int st, id, who; public V3 p, v, at; public float t, tick, spin; public Foe to; }
    /// <summary>弓でねらっている物</summary>
    public struct Mark { public bool any; public V3 p; public Foe f; public Room.Mato m; public Room.Swing s; public bool Same(in Mark o) { return any && o.any && f == o.f && m == o.m && s == o.s; } }

    /// <summary>月の満ち欠け：三日月の双刃、半月の弓、満月の輪。矢、輪、的、足もとの輪、手に入れる場面</summary>
    public sealed partial class World
    {
        public readonly Arrow[] arrows = New<Arrow>(24); public readonly Wa[] wa = { new Wa(), new Wa { who = 1 } }; public Mark mark; /// <summary>手に入れる場面の、残りの時間と、どの形か</summary>
        public float gift; public int giftI; float giftY;
        static T[] New<T>(int n) where T : new() { var a = new T[n]; for (int i = 0; i < n; i++) a[i] = new T(); return a; }
        public const float GIFT = 3.6f;

        // ---- 手に入れる ----
        /// <summary>手の中の月が、また少し満ちる。f 1 半月の弓、2 満月の輪</summary>
        public void Give(int f)
        {
            var H = hero; H.forms = Math.Max(H.forms, f + 1); gift = GIFT; giftI = f; if (area > 0 && area < 5) { var A = room.halls[area]; var g = (A.gaps[0] - A.c).Ground.Unit; H.p = A.c + g * (A.R - 2.6f); H.yaw = (-g).Yaw; H.on = null; safe = H.p; cam.yaw = H.yaw; cam.pitch = 0.20f; } giftY = H.yaw; blueT = MathF.Max(blueT, 0); foreach (var s in shots) if (s.on) End(s); cam.locked = null; H.Pose("kakageru", 0.30f); H.vel = V3.zero; Emit(new Ev { k = E.Form, p = H.Mid, i = f, j = 1 });
        }
        /// <summary>手に入れる場面。正面の、少し低い所から。ボタンで飛ばせる</summary>
        Cmd Gift(Cmd c, float h)
        {
            if (gift <= 0) return c; float t = GIFT - gift; gift -= h; var H = hero; bool skip = t > 0.8f && (c.press & (Cmd.LIGHT | Cmd.HEAVY | Cmd.JUMP | Cmd.DODGE | Cmd.KICK)) != 0; if (skip || gift <= 0) { gift = 0; H.arm = H.form = giftI; H.swap = 0; H.Free1(); if (giftI == 1 && area == 2) { room.Show(1, true); foreach (var m in room.matos) if (m.On && m.grp == 1 && m.phase == 1) H.yaw = (m.p - H.p).Yaw; } cam.Snap(); Tip(giftI == 1 ? "bow" : "ring"); return new Cmd(); }
            var f = V3.Dir(giftY); var s = new V3(f.z, 0, -f.x); float k = Mt.Step(0, GIFT, t); cam.Cine(20, H.p + f * (2.7f - 0.35f * k) + s * (0.75f - 0.5f * k) + V3.up * (0.95f + 0.10f * k), H.p + V3.up * (1.42f + 0.05f * k) - s * 0.05f, 40, 0); return new Cmd();
        }
        /// <summary>場面の進み（0〜1）。していなければ -1</summary>
        public float GiftK { get { return gift > 0 ? 1 - gift / GIFT : -1; } }

        // ---- 弓のねらい ----
        /// <summary>塔や床に、さえぎられていないか</summary>
        bool Clear(V3 a, V3 b) { var d = b - a; float l = d.Len; int n = Math.Max(2, (int)(l / 0.8f)); for (int i = 1; i < n; i++) { var q = a + d * ((float)i / n); if (q.Flat < Room.Core(q.y) - 0.15f) return false; for (int j = 0; j < room.halls.Count; j++) { var o = room.halls[j]; if (q.y < o.c.y - 0.15f && q.y > o.c.y - 1.2f && (q - o.c).Flat < o.R) return false; } } return true; }
        /// <summary>矢の向かう先。影、月の的、振り子から、向いている方に近い物を。的は、うしろにあっても見つける</summary>
        public Mark Sight(Rui me, V3 dir, bool stick)
        {
            var o = me.Mid + V3.up * 0.25f; if (me.who == 1) return new Mark { any = true, p = hero.Mid }; var best = new Mark(); float bs = 1e9f; float cy = cam.yaw; void See(V3 q, float far, float open, float add, Mark m)
            {
                var v = q - o; float l = v.Len; if (l > far) return; float a = v.Flat < 0.6f ? 0 : MathF.Abs(Mt.Wrap(v.Yaw - (stick ? dir.Yaw : cy))), b = v.Flat < 0.6f ? 0 : MathF.Abs(Mt.Wrap(v.Yaw - cy)); if (a > open) return; float s = l * 0.09f + a * (stick ? 2.6f : 1.7f) + b * 0.5f + add; if (m.Same(mark)) s -= 0.5f; if (s >= bs || !Clear(o, q)) return; bs = s; best = m; best.any = true; best.p = q;
            }
            for (int i = 0; i < f.Length; i++) { var e = f[i]; if (!e.Gone && !(e.st == Foe.St.Rise && e.t < 0.2f)) See(e.Mid, 25, 1.9f, (cam.locked == e ? -5 : 0) + (e.way && e.k.fly <= 0 ? 0.5f : 0), new Mark { f = e }); }
            foreach (var m in room.matos) if (m.On) See(m.p, 34, 4, m.kind == 2 ? 2.2f : alive > 0 ? 3.0f : 0.6f, new Mark { m = m }); foreach (var q in room.swings) if (q.hold <= 0) See(q.p, 15, 1.2f, 0.9f, new Mark { s = q }); return best;
        }
        /// <summary>射る。引きしぼった深さで、力と速さが変わる</summary>
        public void Loose(Rui me, Move m, int lv)
        {
            var o = me.p + V3.up * 1.18f + me.fwd * 0.55f; bool tw = me.who == 1; var k = tw ? new Mark { any = true, p = hero.Mid } : me.aim; V3 at = k.any ? k.f != null ? k.f.Mid : k.s != null ? k.s.p : k.p : o + me.fwd * 20 - (me.ground ? V3.zero : V3.up * 7); var d = (at - o).Unit; int n = m.arrows; float y0 = d.Yaw, up = d.y, fl = MathF.Sqrt(MathF.Max(0, 1 - up * up));
            Emit(new Ev { k = E.Loose, p = o, q = d, i = lv, j = me.who, a = me.yaw }); for (int i = 0; i < n; i++)
            {
                float a = y0 + (n > 1 ? (i - (n - 1) * 0.5f) * m.spread / (n - 1) : 0); var u = V3.Dir(a) * fl + V3.up * up; if (tw) { Shoot(o + u * 0.4f, u * (n > 1 ? 11 : 13.5f), 8, 1); continue; }
                Arrow w = null; foreach (var q in arrows) if (!q.on) { w = q; break; } if (w == null) return; var b = m.b[0]; if (lv > 0) { b.dmg += 15 * lv; b.push += 1.5f * lv; b.poise = 26 + 32 * lv; b.stop += 0.012f * lv; b.shake += 0.08f * lv; if (lv == 3) { b.kick = true; b.lift = 4.6f; b.stun = 1.0f; } } if (moon > 0) b.dmg *= 1.35f;
                w.on = true; w.id = NewId(); w.lv = lv; w.n = i; w.p = w.from = o; w.v = u * (lv > 0 ? 44 + 4 * lv : 38); w.t = 0; w.b = b; w.s = m.id; w.pierce = lv > 0; w.to = k.f; w.mato = k.m; w.swing = k.s; if (n > 1 && i != n / 2) w.to = Beside(o, u, k.f);
            }
        }
        Foe Beside(V3 o, V3 u, Foe not) { Foe r = null; float best = 0.35f; for (int i = 0; i < f.Length; i++) { var e = f[i]; if (e.Gone || e == not) continue; var v = e.Mid - o; if (v.Len > 20) continue; float a = MathF.Abs(Mt.Wrap(v.Yaw - u.Yaw)); if (a < best) { best = a; r = e; } } return r; }
        void Yafly(float h)
        {
            foreach (var a in arrows)
            {
                if (!a.on) continue; a.t += h; float sp = a.v.Len; V3 to = V3.zero; bool go = false; if (a.to != null && !a.to.Gone) { to = a.to.Mid; go = true; } else if (a.mato != null) { to = a.mato.p; go = true; } else if (a.swing != null) { to = a.swing.p; go = true; }
                if (go) { var d = to - a.p; float l = d.Len; if (l > 0.5f && V3.Dot(d, a.v) > 0) { float k = MathF.Min(1, h * (a.to != null ? 9 : 16)); a.v = (a.v * (1 / sp) * (1 - k) + d * (k / l)).Unit * sp; } }
                var p0 = a.p; a.p += a.v * h; bool end = false; var dir = a.v * (1 / sp); float len = sp * h;
                // 線分と、影の体
                for (int j = 0; j < f.Length && !end; j++)
                {
                    var o = f[j]; if (o.Gone) continue; var v = o.p - p0; float u = Mt.Clamp(V3.Dot(o.Mid - p0, dir), 0, len); var q = p0 + dir * u; float rr = o.k.r + 0.30f, y0 = o.p.y + o.k.fly - 0.3f, y1 = o.p.y + o.k.fly + o.k.tall + 0.3f; if ((q - o.p).Flat > rr || q.y < y0 || q.y > y1 || o.Struck(a.id)) continue; var g = dir.Ground; g = g.Len > 0.05f ? g.Unit : V3.Dir(hero.yaw); int r = o.Damaged(a.b, g, this); if (r == 0) continue;
                    Emit(new Ev { k = r == 1 && o.k.poise > 0 && o.broken <= 0 ? E.Guard : E.Hit, p = q, q = dir, a = a.b.dmg, b = hero.yaw, i = a.lv > 1 ? 1 : 0, j = o.id, s = a.s }); Charge(a.b.dmg * 0.0011f); stop = MathF.Max(stop, a.b.stop * (moon > 0 ? 0.6f : 1)); Emit(new Ev { k = E.Shake, a = a.b.shake }); Style(a.lv > 0 ? "hanatsu" : a.s, a.lv > 0 ? 1.0f + 0.7f * a.lv : a.s == "y3" ? 0.5f : 1.0f); if (a.s == "ya") hero.Float(); if (!a.pierce) end = true;
                }
                // 影の打った玉を、射落とす
                foreach (var s in shots) { if (!s.on || s.mine || end) continue; float u = Mt.Clamp(V3.Dot(s.p - p0, dir), 0, len); if ((p0 + dir * u - s.p).Len > 0.6f) continue; Style("otosu_tama", 1.4f); End(s); if (!a.pierce) end = true; }
                foreach (var m in room.matos) { if (!m.On || end) continue; float u = Mt.Clamp(V3.Dot(m.p - p0, dir), 0, len); if ((p0 + dir * u - m.p).Len > 0.85f) continue; Hit(m); if (!a.pierce) end = true; }
                foreach (var q in room.swings) { if (q.hold > 0 || end) continue; float u = Mt.Clamp(V3.Dot(q.p - p0, dir), 0, len); if ((p0 + dir * u - q.p).Len > 0.95f) continue; q.hold = level == 0 ? 9 : level == 2 ? 4.5f : 6.5f; Emit(new Ev { k = E.Hold, p = q.p, q = dir }); Style("furiko", 1.2f); if (!a.pierce) end = true; }
                if (!end && (a.t > 0.9f || room.Shut(a.p))) { Emit(new Ev { k = E.Stick, p = a.p, q = dir, i = a.t > 0.9f ? 1 : 0 }); end = true; } if (end) a.on = false;
            }
        }
        /// <summary>つぎに射る的（満ちる順）。まちがえるほど、つぎの的がはっきり光る</summary>
        public int Turn { get { int n = 1; foreach (var q in room.matos) if (q.kind == 0 && q.hit) n++; return n; } } public int miss;
        /// <summary>月の的に、矢がとどいた</summary>
        void Hit(Room.Mato m)
        {
            if (m.kind == 0 && m.phase != Turn) { miss++; foreach (var q in room.matos) if (q.grp == m.grp) { q.hit = false; q.flash = 0; } m.flash = -1; Emit(new Ev { k = E.Mato, p = m.p, i = 9, j = 3 }); if (miss % 2 == 1) Tip("jun"); return; }
            m.hit = true; m.flash = 1; int left = 0; foreach (var q in room.matos) if (q.grp == m.grp && q.On) left++; stop = MathF.Max(stop, 0.05f); Style("mato", 1.2f); Charge(0.05f); Emit(new Ev { k = E.Mato, p = m.p, i = m.kind, j = left, a = m.grp });
            if (m.kind == 1) { m.t = StepLife; foreach (var s in room.slabs) if (s.kind == 9 && s.grp == m.grp) { s.off = false; s.t = m.t; s.dur = m.t; } } else if (m.kind == 2 && tide == 2) { room.sea -= level == 0 ? 9 : 6; }
        }
        /// <summary>的の段が、出ている時間</summary>
        public float StepLife { get { return level == 0 ? 20 : level == 2 ? 8.5f : 13; } }

        // ---- 満月の輪 ----
        /// <summary>輪が、手をはなれているか</summary>
        public bool Out(int who) { return wa[who].on; }
        public void Throw(Rui me)
        {
            var r = wa[me.who]; r.on = true; r.st = 0; r.t = r.tick = 0; r.id = NewId(); r.p = me.Mid + me.fwd * 0.8f; r.to = null; V3 at; float far = 6.0f; if (me.who == 1) { at = hero.Mid; } else { if (Aim(me.Mid, me.fwd, 10, 0.8f, false, out at, out _, me)) { r.to = Nearest(at, 0.6f); at.y += 0.9f; } else at = me.Mid + me.fwd * far; } var d = at - r.p; d.y = Mt.Clamp(d.y, -1.2f, 1.6f); float l = Mt.Clamp(d.Flat, 2.0f, 9.5f); var u = d.Ground.Len > 0.1f ? d.Ground.Unit : me.fwd; r.at = r.p + u * l + V3.up * d.y; r.v = (r.at - r.p).Unit * (me.who == 1 ? 13 : 21); Emit(new Ev { k = E.Throw, p = r.p, q = u, j = me.who });
        }
        /// <summary>輪を、手もとへ呼びもどす</summary>
        public void Recall(int who) { var r = wa[who]; if (r.on && r.st < 2) { r.st = 2; r.t = 0; r.id = NewId(); r.v = V3.zero; } }
        void Wafly(Wa r, Rui me, float h)
        {
            if (!r.on) return; r.t += h; r.spin += h * 26; if (me.st == Rui.St.Dead || (r.p - me.p).Len > 30 || me.who == 1 && (twin.ph == Utsushi.Ph.None || twin.ph >= Utsushi.Ph.Kneel)) { r.on = false; Emit(new Ev { k = E.Catch, p = r.p, i = 1, j = me.who }); return; } bool tw = me.who == 1;
            switch (r.st)
            {
                case 0: { var d = r.at - r.p; float l = d.Len, go = r.v.Len * h; if (l <= go + 0.05f || r.t > 0.7f) { r.st = 1; r.t = 0; r.tick = 0; } else r.p += d * (go / l); Reap(r, me, 1.35f, 8, 1.0f); break; }
                case 1:      // 前でまわる。小さな影を、ひきよせる
                    { if (r.to != null && !r.to.Gone && !tw) { var q = r.to.Mid; q.y = Mt.Clamp(q.y, r.at.y - 0.6f, r.at.y + 1.2f); r.p = V3.Lerp(r.p, q, 1 - MathF.Exp(-3 * h)); } r.tick -= h; if (r.tick <= 0) { r.tick = tw ? 0.4f : 0.14f; r.id = NewId(); } Reap(r, me, 1.65f, 5, 0); if (!tw) for (int i = 0; i < f.Length; i++) { var o = f[i]; if (o.Gone || o.k.big) continue; var v = (r.p - o.p).Ground; float l = v.Len; if (l < 5.0f && l > 0.5f && MathF.Abs(o.Mid.y - r.p.y) < 2.6f) o.p += v * (MathF.Min(l, 4.2f * h) / l); } if (r.t > (tw ? 0.55f : 1.15f)) Recall(me.who); break; }
                default: { var d = me.Mid - r.p; float l = d.Len, go = MathF.Min(30, 9 + r.t * 46) * (tw ? 0.55f : 1) * h; if (l < go + 0.7f || r.t > 2.5f) { r.on = false; Emit(new Ev { k = E.Catch, p = me.Mid, j = me.who }); break; } r.p += d * (go / l); Reap(r, me, 1.35f, 8, 1.2f); break; }
            }
        }
        /// <summary>とんでいる輪が、ふれた物を斬る</summary>
        void Reap(Wa r, Rui me, float w, float dmg, float push)
        {
            if (me.who == 1) { if ((hero.Mid - r.p).Flat < w * 0.62f + 0.25f && hero.p.y < r.p.y + 0.35f && hero.p.y + 1.6f > r.p.y - 0.2f && twinHit != r.id) { int z = HitHero(MathF.Min(13, 7 * MathF.Min(1.9f, Power)), r.p, (hero.p - r.p).Ground.Unit, false); if (z != 0) twinHit = r.id; } return; }
            for (int i = 0; i < f.Length; i++)
            {
                var o = f[i]; if (o.Gone) continue; var v = (o.p - r.p).Ground; if (v.Len > w + o.k.r || o.p.y + o.k.fly > r.p.y + 1.0f || o.p.y + o.k.fly + o.k.tall < r.p.y - 0.8f || o.Struck(r.id)) continue; var g = v.Len > 0.05f ? v.Unit : me.fwd; var b = new Blow { dmg = dmg * (moon > 0 ? 1.35f : 1), push = push, stun = 0.5f, poise = r.st == 1 ? 7 : 14, stop = 0.012f, heavy = false }; int z = o.Damaged(b, g, this); if (z == 0) continue; Emit(new Ev { k = z == 1 && o.k.poise > 0 && o.broken <= 0 ? E.Guard : E.Hit, p = o.Mid - g * (o.k.r * 0.6f), q = g, a = dmg, b = me.yaw, j = o.id, s = "wt" }); Charge(b.dmg * 0.0009f); stop = MathF.Max(stop, 0.014f); Style("wt", 0.35f);
            }
            foreach (var s in shots) if (s.on && !s.mine && (s.p - r.p).Len < w + 0.4f) { Style("otosu_tama", 1.4f); End(s); }
        }
        int twinHit;
        /// <summary>足もとに、満月の輪を置く。少しの間だけ、足場になる</summary>
        public void Lay(Rui me) { var s = room.plate; wa[me.who].on = false; s.off = false; s.p = s.p0 = me.p - V3.up * 0.03f; s.d = V3.zero; s.dur = s.t = level == 0 ? 4.5f : level == 2 ? 2.2f : 3.0f; s.see = s.left = 1; Emit(new Ev { k = E.Plate, p = s.p, a = s.dur }); Sweep(Move.All["wn"], 0, me); }

        void KatachiReset(int at) { foreach (var a in arrows) a.on = false; foreach (var r in wa) r.on = false; mark = new Mark(); gift = 0; miss = 0; hero.forms = at > 3 ? 3 : at > 2 ? 2 : 1; hero.form = hero.arm = 0; }
        /// <summary>毎コマ：矢、輪、ねらい</summary>
        void Katachi(float hd, float fd) { Yafly(hd); Wafly(wa[0], hero, hd); Wafly(wa[1], twin.me, fd); if (hero.form == 1 && hero.st != Rui.St.Dead && hero.st != Rui.St.Pose && !free && !over && !clear) { mark = Sight(hero, hero.WishDir, hero.Stick); } else mark = new Mark(); }
    }
}
