using System;

namespace Shio
{
    /// <summary>もうひとりのルイ。見送るたびに言えなかった「行かないで」が、水鏡から立ち上がった姿。同じ動きで戦う。
    ///   追いつめて、とどめを刺しても、水にもどって、何度でも立ち上がる。刃を納めて歩みよると、斬撃は花びらになり、手がとどく</summary>
    public sealed class Utsushi
    {
        public enum Ph { None, Rise, Roam, Wind, Act, Rest, Kneel, Melt, Stand, Walk, Touch, End }
        readonly World w; public readonly Rui me; public Ph ph; public float t, dur; /// <summary>何度めの立ち上がりか（1〜）</summary>
        public int round; /// <summary>見える濃さ（0〜1）</summary>
        public float see; /// <summary>刃を納めた</summary>
        public bool sheath; Foe foe; public Foe Foe { get { return foe; } } string seq = ""; int si, chain, cut, last, side, hitId; float cool, chainT, calm, tip, swing, pressT; bool said, far;
        public Utsushi(World w) { this.w = w; me = new Rui(w, 1); }
        public void Clear() { me.forms = 3; me.form = me.arm = 0; ph = Ph.None; t = 0; round = 0; see = 0; sheath = false; foe = null; seq = ""; si = chain = cut = 0; last = side = 0; cool = chainT = calm = tip = swing = 0; said = false; dawn = 0; }
        public bool On { get { return ph != Ph.None && foe != null; } }
        void Go(Ph p, float d = 9) { ph = p; t = 0; dur = d; }
        /// <summary>歩みよる場面では、刃を振らない。手がとどいた後は、見まもるだけ</summary>
        public Cmd Hush(Cmd c) { if (ph == Ph.Rise && round == 1 && t < DEZO) { if (t > 0.7f && (c.press & (Cmd.LIGHT | Cmd.HEAVY | Cmd.JUMP | Cmd.DODGE)) != 0) { t = DEZO; w.cam.Face((me.p - w.hero.p).Yaw); } return new Cmd(); } if (ph == Ph.Touch || ph == Ph.End) return new Cmd { cx = 0 }; if (ph == Ph.Stand || ph == Ph.Walk) return new Cmd { mx = c.mx, my = c.my, cx = c.cx, cy = c.cy, cz = c.cz }; return c; }
        /// <summary>歩みよる道のりの、向こうの端。九メートルはなれて、祭壇にさえぎられない所</summary>
        const float FAR = 9; V3 Far() { var A = w.room.halls[5].c; var H = w.hero.p; var al = V3.zero; foreach (var s in w.room.slabs) if (s.kind == 6) al = s.p; float b0 = (A - H).Ground.Len > 0.5f ? (A - H).Ground.Yaw : w.hero.yaw; V3 best = A; float bs = 1e9f; for (int i = 0; i < 24; i++) { float a = b0 + i * Mt.TAU / 24; var q = H + V3.Dir(a) * FAR; q.y = Room.TOP; float r = (q - A).Flat; var u = V3.Dir(a); var v = (al - H).Ground; float k = Mt.Clamp(V3.Dot(v, u), 0, FAR), g = (v - u * k).Len; float sc = MathF.Abs(Mt.Wrap(a - b0)) + (r > 10.5f ? (r - 10.5f) * 4 : 0) + (g < 3.6f ? (3.6f - g) * 6 : 0); if (sc < bs) { bs = sc; best = q; } } return best; }
        /// <summary>歩みよる間の、ルイの足の速さ</summary>
        public float Pace { get { return ph == Ph.Walk || ph == Ph.Stand && far ? 0.24f : ph == Ph.Stand || ph == Ph.Kneel && w.hero.st == Rui.St.Free && calm > 0.4f ? 0.45f : 1; } }
        void Say(string s) { w.Emit(new Ev { k = E.Say, s = s, p = me.Mid }); }

        public void Step(float h, Foe f)
        {
            var H = w.hero; var c = new Cmd(); t += h; chainT -= h; if (chainT <= 0) chain = 0; if (foe != f) { foe = f; Clear(); foe = f; round = 1; me.Reset(f.p, (H.p - f.p).Ground.Yaw); me.p.y = Room.TOP; Go(Ph.Rise, 3.4f); w.Emit(new Ev { k = E.Rise2, p = me.p, i = 0 }); }
            var d = (H.p - me.p).Ground; float l = d.Len; var dir = l > 0.01f ? d * (1 / l) : V3.fwd; var sd = new V3(dir.z, 0, -dir.x); float hard = w.level == 0 ? 1.35f : w.level == 2 ? 0.72f : 1; me.inv = MathF.Max(0, me.inv);
            void Look(float sp) { if (me.st == Rui.St.Free) me.yaw = Mt.Wrap(Mt.Turn(me.yaw, dir.Yaw, sp * h)); } void Walk(V3 v, float m) { c.mx = v.x * m; c.my = v.z * m; }
            switch (ph)
            {
                case Ph.Rise: see = Mt.Sat(t / (dur * 0.7f)); Look(6); f.st = Foe.St.Rise; if (round == 1 && t < DEZO) { Dezo(); if (t + h >= DEZO) w.cam.Face((me.p - H.p).Yaw); } if (t >= dur) { see = 1; cool = 0.5f; Go(Ph.Roam); } break;
                case Ph.Roam:
                    {
                        f.st = Foe.St.Roam; see = 1; cool -= h; if (side == 0 || t > 1.8f) { side = w.rnd.P(0.5f) ? 1 : -1; t = 0; } float keep = 4.4f, to = Mt.Clamp((l - keep) * 0.8f, -1, 1); if (me.st == Rui.St.Free) { Walk((dir * to + sd * (side * (1 - MathF.Abs(to) * 0.6f))).Unit, l > 7 ? 0.9f : 0.42f); }
                        if (cool <= 0 && me.st == Rui.St.Free && H.st != Rui.St.Down && H.st != Rui.St.Dead) { Choose(l); me.form = me.arm = seq[0] == 'Y' ? 1 : seq[0] == 'W' ? 2 : 0; Go(Ph.Wind, (seq == "B" ? 1.5f : seq[0] == 'Y' || seq[0] == 'W' ? 0.80f : 0.58f) * hard * (round > 1 ? 0.9f : 1)); f.t = 0; f.dur = dur; w.Emit(new Ev { k = E.Wind, p = me.Mid, i = f.id, j = seq == "B" ? 5 : 4, a = dur }); }
                        break;
                    }
                case Ph.Wind: f.st = Foe.St.Wind; f.attack = seq == "B" ? 1 : 0; f.t = t; f.dur = dur; Look(9); if (t >= dur) { si = 0; pressT = 0; Go(Ph.Act, 4.5f); } break;
                case Ph.Act:
                    f.st = Foe.St.Act; pressT -= h; if (si < seq.Length && pressT <= 0)
                    {
                        char q = seq[si]; bool free = me.st == Rui.St.Free, next = free || me.st == Rui.St.Atk && me.Ripe; if (q == 'D') { if (l < 3.0f) si++; else if (free) { Walk(dir, 1); c.press = Cmd.DODGE; si++; pressT = 0.26f; } } else if (q == 'J') { if (free) { Walk(dir, l > 5 ? 0.7f : 0.1f); c.press = Cmd.JUMP; si++; pressT = 0.34f; } }
                        else if (q == 'j') { c.press = Cmd.JUMP; si++; pressT = 0.30f; } else if (q == 'M') { if (!me.ground) { Walk(dir, 1); c.press = Cmd.KICK; si++; } else si++; } else if (q == 'P') { if (!me.ground) { c.press = Cmd.HEAVY; si++; } else si++; }
                        else if (next) { me.form = q == 'Y' ? 1 : q == 'W' ? 2 : me.form == 2 && w.Out(1) ? 2 : 0; Walk(dir, q == 'R' ? 1 : 0.3f); c.press = q == 'Y' ? Cmd.LIGHT : q == 'L' ? Cmd.LIGHT : q == 'K' ? Cmd.KICK : q == 'B' ? Cmd.BLUE : Cmd.HEAVY; if (q == 'R' && l < 3.1f) c.press = Cmd.LIGHT; si++; pressT = 0.08f; }
                    }
                    if (si >= seq.Length && pressT <= -0.12f && me.st == Rui.St.Free || t >= dur) { Go(Ph.Rest, (seq == "B" ? 1.9f : 1.15f) * hard * (round > 1 ? 0.85f : 1)); } break;
                case Ph.Rest: f.st = Foe.St.Rest; Look(2); if (t >= dur && me.st == Rui.St.Free) { cool = (0.5f + 0.9f * w.rnd.F) * hard; me.form = 0; Go(Ph.Roam); } break;
                case Ph.Kneel:
                    f.st = Foe.St.Down; if (me.clip != "taoreru") me.Pose("taoreru"); bool act = H.st == Rui.St.Atk || H.st == Rui.St.Star || H.st == Rui.St.Fall; calm = act || l > 3.4f ? 0 : calm + h; tip += h; if (tip > 1.1f && !said) { said = true; w.Emit(new Ev { k = E.Tip, s = round < 2 ? "todome" : "osame", p = me.p }); }
                    if (calm > (round < 2 ? 3.4f : 1.5f) && H.ground) { sheath = true; w.Emit(new Ev { k = E.Sheath, p = H.p }); far = false; Go(Ph.Stand, 2.7f); break; } if (t > 14) { Melted(); } break;
                case Ph.Melt: f.st = Foe.St.Rise; see = Mt.Sat(1 - t / 0.5f); if (t >= dur) { var A = w.room.halls[5].c; var o = (A - H.p).Ground; if (o.Len < 0.5f) o = V3.Dir(H.yaw); var at = A + o.Unit * 3.5f; at.y = Room.TOP; if ((at - H.p).Flat < 4) at = A - o.Unit * 5; round++; f.hp = f.k.hp * (round == 2 ? 0.45f : 0.28f); me.Reset(at, (H.p - at).Ground.Yaw); w.Emit(new Ev { k = E.Rise2, p = at, i = round }); Go(Ph.Rise, 1.5f); if (round == 3) Say("kazoeru"); } break;
                // ---- 刃を納めた後 ----
                case Ph.Stand:      // 影は跳びのき、また刃をかまえる
                    f.st = Foe.St.Rise; if (me.clip == "taoreru") { me.Pose("okiru"); } if (t > 0.9f && me.clip == "okiru") { me.Free1(); } if (t > 1.0f && !far) { see = Mt.Sat(1 - (t - 1.0f) / 0.4f); if (see <= 0) { far = true; var at = Far(); me.Reset(at, (H.p - at).Ground.Yaw); w.Emit(new Ev { k = E.Rise2, p = at, i = 9 }); } } else if (far) { see = Mt.Sat(see + h / 0.7f); Look(9); } if (t >= dur) { see = 1; swing = 0.5f; cut = 0; Go(Ph.Walk, 60); } break;
                case Ph.Walk:       // 斬っても、花びらにしかならない
                    f.st = Foe.St.Roam; Look(8); swing -= h; if (l > 2.6f && swing <= 0 && me.st == Rui.St.Free) { c.press = Cmd.LIGHT; swing = 1.15f + cut * 0.35f; cut++; w.Emit(new Ev { k = E.Melt, p = me.Mid, q = dir, i = 9 }); if (cut == 2) Say("ikanaide"); } if (l < 1.25f && H.ground) { Go(Ph.Touch, 99); Meet(); } break;
                case Ph.Touch: f.st = Foe.St.Rise; Scene(h); return;
                case Ph.End: f.st = Foe.St.Rise; return;
            }
            me.Step(h, c); me.hp = me.max; f.p = me.p; f.yaw = me.yaw; f.vel = me.vel;
        }
        /// <summary>はじめて立ち上がる所を見せる（秒）。ボタンで飛ばせる</summary>
        const float DEZO = 3.1f;
        /// <summary>ルイの肩ごしに、低い所から。大きな月を背に、影が立ち上がる</summary>
        void Dezo() { var H = w.hero; var d = (me.p - H.p).Ground.Unit; var s = new V3(d.z, 0, -d.x); float k = Mt.Step(0, 3.6f, t); w.cam.Cine(10, H.p - d * (2.9f - 0.6f * k) + s * 1.0f + V3.up * 0.46f, me.p + V3.up * (2.15f - 0.25f * k) + s * 0.2f, 42 - 5 * k, 0); }
        /// <summary>間合いで、技をえらぶ</summary>
        void Choose(float l) { bool full = round > 1 || w.level == 2; string[] A = l > 6.0f ? new[] { "YYY", "R", "W", "JM", full ? "DLLL" : "DLL" } : l > 3.4f ? new[] { full ? "DLLL" : "DLL", "JM", full ? "WDKK" : "W", "R", full ? "DKKK" : "DKK", "YY" } : new[] { "LLL", "KKK", full ? "LLLH" : "LLH", "JM" }; int n = w.rnd.I(A.Length); if (n + 1 == last) n = (n + 1) % A.Length; last = n + 1; seq = A[n]; if (round > 1 && w.rnd.P(0.26f)) seq = "B"; else if (round > 1 && w.rnd.P(0.3f)) seq = l < 5 ? "JjP" : "JMJM"; }

        /// <summary>影の刃が、ルイにとどいたか</summary>
        public void Cut(Move m, int i, int id)
        {
            if (ph == Ph.Walk || ph == Ph.Stand) return; var H = w.hero; var b = m.b[i]; if (m.id == "otosu") { w.Shock(me.p, 10); } if (m.id == "aotsuki" && i < 2 || id != 0 && id == hitId) return; var v = (H.p - me.p).Ground; float l = v.Len; if (l > b.r + 0.30f || H.p.y > me.p.y + b.up || H.p.y + 1.5f < me.p.y - b.down) return; if (b.half < 3.1f && l > 0.8f && MathF.Abs(Mt.Wrap(v.Yaw - me.yaw)) > b.half + 0.2f) return;
            int r = w.HitHero(MathF.Min(12, 4 + b.dmg * 0.36f) * MathF.Min(1.9f, w.Power), me.p, l > 0.05f ? v * (1 / l) : me.fwd, b.heavy && (m.id == "n4" || m.id == "k3" || m.id == "h3" || m.id == "aotsuki")); if (r != 0 && id != 0) hitId = id; if (r == 1 && m.id == "ryusei") me.Bounce();
        }
        /// <summary>影が打たれた。戻り値は Foe.Damaged と同じ</summary>
        public int Damaged(in Blow b, V3 d, Foe f)
        {
            if (ph == Ph.None || ph == Ph.Rise || ph >= Ph.Melt || me.inv > 0 || me.Dodging) return 0; if (ph == Ph.Kneel) { if (t < 0.6f) return 0; f.flash = 1; Melted(); return 2; }
            f.hp -= b.dmg; f.flash = 1; chain++; chainT = 0.9f; if (f.hp <= 0) { f.hp = 0; Kneel(d); return 2; } if ((ph == Ph.Act || ph == Ph.Wind) && !b.kick && !b.heavy) return 1; bool big = b.lift > 8 || b.heavy && b.push > 6; me.Hurt(0, d, big); me.inv = big ? 0.9f : 0; Go(Ph.Rest, big ? 0.5f : 0.35f); f.st = Foe.St.Hurt;
            if (chain >= 7 && !big) { chain = 0; me.inv = 0.6f; me.Free1(); me.vel = d * 9; cool = 0.25f; side = 0; Go(Ph.Rest, 0.2f); } return 1;
        }
        void Kneel(V3 d) { me.form = me.arm = 0; me.yaw = (-d).Yaw; me.Pose("taoreru"); calm = tip = 0; said = false; Go(Ph.Kneel, 99); w.Emit(new Ev { k = E.Kneel, p = me.p, i = round }); foreach (var q in w.waves) q.on = false; }
        void Melted() { w.Emit(new Ev { k = E.Melt, p = me.p, i = round }); Go(Ph.Melt, 1.7f); }

        // ---- 結び ----
        /// <summary>夜明けの進み（0〜1）</summary>
        public float dawn; V3 mid; float face; int beat;
        void Meet() { var H = w.hero; var d = (me.p - H.p).Ground; if (d.Len < 0.05f) d = V3.Dir(H.yaw); d = d.Unit; mid = (me.p + H.p) * 0.5f; mid.y = Room.TOP; face = d.Yaw; beat = 0; H.Pose("te"); me.Pose("utsumuki"); H.yaw = face; me.yaw = Mt.Wrap(face + Mt.PI); w.cam.locked = null; w.Emit(new Ev { k = E.Touch, p = mid }); foe.st = Foe.St.Rise; }
        void Scene(float h)
        {
            var H = w.hero; var d = V3.Dir(face); float q0 = beat < 1 ? 0.275f : 0.135f; H.p = V3.Lerp(H.p, mid - d * q0, 1 - MathF.Exp(-3 * h)); me.p = V3.Lerp(me.p, mid + d * q0, 1 - MathF.Exp(-3 * h)); H.p.y = me.p.y = Room.TOP; H.t += 0; me.Hold(h); foe.p = me.p; foe.yaw = me.yaw;
            void At(int n, float s, Action a) { if (beat == n && t >= s) { beat++; a(); } }
            At(0, 3.2f, () => { H.Pose("daku", 0.7f); me.Pose("dakareru", 0.7f); }); At(1, 6.6f, () => w.Emit(new Ev { k = E.Dawn, p = mid, a = w.mem == 511 ? 1 : 0 })); if (t > 6.6f) { see = Mt.Sat(1 - (t - 6.6f) / 3.2f); dawn = Mt.Sat((t - 6.6f) / 13); }
            At(2, 10.6f, () => H.Pose("miokuru", 1.4f)); if (t > 11 && t < 16) H.yaw = Mt.Wrap(Mt.Turn(H.yaw, 0.95f, 0.5f * h)); At(3, 14.8f, () => Say("kurenai")); At(4, 17.8f, () => Say("aoi")); At(5, w.mem == 511 ? 28 : 23.5f, () => { ph = Ph.End; w.clear = true; w.Emit(new Ev { k = E.Clear, i = w.top }); });
            Shot();
        }
        /// <summary>結びのカメラ：ゆっくり、一つずつ</summary>
        void Shot()
        {
            var d = V3.Dir(face); var s = new V3(d.z, 0, -d.x); var C = w.cam; float a = t; if (t < 6.6f) { float k = Mt.Step(0, 6.6f, t); C.Cine(0, mid + s * (2.5f - 0.5f * k) - d * 0.35f + V3.up * 1.35f, mid + V3.up * 1.18f, 34, 1.5f); }
            else if (t < 12.4f) { float k = (t - 6.6f) / 5.8f; C.Cine(1, mid + s * (2.2f + 1.6f * k) - d * (0.4f + 0.8f * k) + V3.up * (1.45f + 0.35f * k), mid + V3.up * (1.2f + 0.2f * k), 36, 1.2f); }
            else { float k = Mt.Step(12.4f, 25, t); var o = V3.Dir(0.95f); var q = new V3(o.z, 0, -o.x); float n = Mt.Step(12.4f, 17.5f, t); C.Cine(2, mid - o * (3.4f + 9 * k) + q * (1.1f + 1.4f * k) + V3.up * (1.5f + 2.6f * k), mid + o * (0.6f + 7.4f * n) + q * (0.25f * (1 - n)) + V3.up * (1.3f + 0.3f * n + 1.2f * k), 38 + 6 * k, 3.2f); }
        }
        /// <summary>影がいなくなった後（検査で、途中から始めた時など）</summary>
        public void After(float h) { if (ph == Ph.End) return; w.clear = true; w.Emit(new Ev { k = E.Clear, i = w.top }); }
    }
}
