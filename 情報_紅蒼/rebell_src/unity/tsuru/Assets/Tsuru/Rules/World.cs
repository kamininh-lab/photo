using System;
using System.Collections.Generic;

namespace Tsuru
{
    /// <summary>落ちている物。1 花札（落とした分） 2 灯（命がもどる） 3 思い出の花札（1〜12 月）</summary>
    public sealed class Item { public bool on; public int k, id; public V3 p, v; public float t, life; }

    /// <summary>この場面の全部。Unity が無くても動く</summary>
    public sealed class World
    {
        public Field field; public readonly ClipSet clips; public readonly Chi hero; public readonly Crowd crowd; public readonly Cam cam; public readonly Rival rival; public readonly Rusui rusui; public readonly Director dir; public Rnd rnd = new Rnd(11);
        public float time, stop, slow, slowK = 0.3f, moon, heroDt, foeDt; public bool quiet, calling, gazeOn; public V3 gaze; public int count, goalCount; public readonly List<Ev> ev = new List<Ev>(256);
        public readonly Sweep[] sweeps = new Sweep[48]; public readonly Shot[] shots = new Shot[96]; public readonly Item[] items = new Item[40]; int sweepId = 1; float calledT;
        /// <summary>0 ふつう 1 千人渡し（むずかしい）。relief = 同じ所で何度もたおれたときの助け</summary>
        public int level, relief, hurts, fails, yakus; public float clock, bossAt; public bool blessing; public int memories; public float dark = -1e9f, darkV; public readonly V3[] markAt = new V3[2]; public int cap = 1000; public bool darkOn; float darkT;
        public World(ClipSet clips) { this.clips = clips; dir = new Director(this); field = new Field(160, 160, 0.25f); cam = new Cam(this); hero = new Chi(this); crowd = new Crowd(this); rival = new Rival(this); rusui = new Rusui(this); for (int i = 0; i < shots.Length; i++) shots[i] = new Shot(); for (int i = 0; i < items.Length; i++) items[i] = new Item(); }
        public void Emit(Ev e) { if (ev.Count < 900) ev.Add(e); dir.Did(e.k, e.s ?? ""); }
        public int SweepId() { return sweepId++; }
        public void Enter(Field f) { field = f; crowd.Clear(); rival.on = rival.fight = false; rusui.on = rusui.fight = false; darkOn = false; for (int i = 0; i < sweeps.Length; i++) sweeps[i].live = false; for (int i = 0; i < shots.Length; i++) shots[i].on = false; for (int i = 0; i < items.Length; i++) items[i].on = false; Tune(); }
        /// <summary>台本の「tune 名 数」。書いていなければ d</summary>
        public float T(string k, float d) { return tune.TryGetValue(k, out var v) ? v : d; }
        public readonly Dictionary<string, float> tune = new Dictionary<string, float>(); public float heroDmg = 1, gain = 1, stopK = 1, run = 6.2f, dash = 8.6f, heal = 22;
        /// <summary>むずかしさ</summary>
        /// <summary>強敵の一打の重さ。何度もたおれたら、軽くなる</summary>
        public float Soft { get { return level > 0 ? 1.3f : 1 - 0.16f * MathF.Min(relief, 3); } }
        public void Tune(float more = 0) { float r = MathF.Min(relief, 3); crowd.tokens = MathF.Max(1.5f, (level > 0 ? T("tok1", 5) : T("tok0", 3)) + more - r * 0.7f); crowd.tempo = level > 0 ? T("tempo1", 1.25f) : T("tempo0", 1) - 0.07f * r; crowd.power = level > 0 ? T("pow1", 1.5f) : T("pow0", 1) - 0.16f * r; heroDmg = T("heroDmg", 1); gain = T("gain", 1); stopK = T("stop", 1); run = T("run", 6.2f); dash = T("dash", 8.6f); heal = T("heal", 22); }

        public void Step(float h, Cmd c)
        {
            time += h; if (hero.st != Chi.St.Scene && hero.st != Chi.St.Dead && !dir.talking) clock += h; float k = 1; if (stop > 0) { stop -= h; k = 0.04f; } slow = MathF.Max(0, slow - h); moon = MathF.Max(0, moon - h); float hd = h * k, fd = hd * (slow > 0 ? slowK : 1) * (moon > 0 ? 0.45f : 1); if (hero.st == Chi.St.Sanko) fd *= hero.t < 2.4f ? 0.05f : 0.5f; heroDt = hd; foeDt = fd; calledT -= fd;
            calling = false; for (int i = 0; i < Crowd.MAX; i++) if (crowd.f[i].on && crowd.f[i].st == Foe.St.Call) { calling = true; break; }
            if (dir.frozen) { c.press &= Cmd.NEXT | Cmd.SKIP; c.mx = c.my = 0; }
            hero.Step(hd, c); crowd.Step(fd); if (rival.on) rival.Step(fd); if (rusui.on) rusui.Step(fd); Sweeps(hd); Shots(fd); Items(h); Darkness(h); dir.Step(h, c); cam.Step(h, c);
        }

        // ---- 主人公の技 ----
        /// <summary>ねらう相手をえらぶ。近くて、向きの近い霊</summary>
        public bool Aim(V3 p, V3 d, float far, float cone, out V3 at, out float r)
        {
            at = V3.zero; r = 0.3f; float best = 1e9f; for (int i = 0; i < Crowd.MAX; i++) { var o = crowd.f[i]; if (!o.on || o.dying || o.doom > 0 || o.st == Foe.St.Rise && o.t < 0.3f) continue; Pick(o.p, o.k.r, ref best, ref at, ref r, p, d, far, cone); }
            if (rival.on && rival.Open) Pick(rival.p, 0.35f, ref best, ref at, ref r, p, d, far + 2, cone + 0.4f); if (rusui.on) rusui.Aims((q, rr) => { }, ref best, ref at, ref r, p, d, far, cone); return best < 1e8f;
        }
        public static void Pick(V3 q, float qr, ref float best, ref V3 at, ref float r, V3 p, V3 d, float far, float cone) { var v = (q - p).Ground; float l = v.Len; if (l > far + qr) return; float a = l < 0.4f ? 0 : MathF.Abs(Mt.Wrap(v.Yaw - d.Yaw)); if (a > cone && l > 1.6f) return; float s = l + a * 2.6f; if (s < best) { best = s; at = q; r = qr; } }
        /// <summary>まわりがつまっていると、少しおそくなる</summary>
        public float Crowded(V3 p, V3 d) { int n = 0; for (int i = 0; i < Crowd.MAX; i++) { var o = crowd.f[i]; if (!o.on || o.dying || o.k.fly > 1.2f) continue; var v = (o.p - p).Ground; if (v.Sq < 1.0f && V3.Dot(v, d) > 0.1f) n++; } return n == 0 ? 1 : n == 1 ? 0.86f : n == 2 ? 0.72f : 0.6f; }

        public void Launch(Move m, Move.Hit H, V3 p, float yaw)
        {
            int i = 0; while (i < sweeps.Length - 1 && sweeps[i].live) i++; var f = V3.Dir(yaw); var o = p + f * (H.s == Move.S.Slab || H.s == Move.S.Burst ? H.ahead : 0); o.y = field.Height(o); var b = H.b; b.big = m.heavy; b.dmg *= heroDmg; if (hero.combo >= 100) b.dmg *= 1.25f; else if (hero.combo >= 40) b.dmg *= 1.12f;
            sweeps[i] = new Sweep { id = SweepId(), s = H.s, o = o, yaw = yaw + H.side, half = H.half, r = H.r, w = H.w, t = 0, dur = H.time, was = 0, b = b, live = true }; stopOf = m.stop; shakeOf = m.shake;
            Emit(new Ev { k = H.s == Move.S.Fan ? E.Fan : H.s == Move.S.Ring ? E.Ring : H.s == Move.S.Line ? E.Line : H.s == Move.S.Slab ? E.Slab : E.Burst, p = o, a = yaw + H.side, b = H.r, c = H.time, i = H.cards, j = m.heavy ? 1 : 0, q = new V3(H.half, H.w, H.b.lift), s = m.snd }); if (m.heavy) Emit(new Ev { k = E.Shake, a = m.shake * 0.35f });
        }
        float stopOf = 0.03f, shakeOf = 0.1f;
        void Sweeps(float h)
        {
            int hits = 0; for (int i = 0; i < sweeps.Length; i++)
            {
                if (!sweeps[i].live) continue; ref var s = ref sweeps[i]; s.t += h; float u = Mt.Sat(s.t / s.dur), r = s.r * (1 - (1 - u) * (1 - u)) + 0.1f; for (int j = 0; j < Crowd.MAX; j++)
                {
                    var o = crowd.f[j]; if (!o.on || o.dying) continue; if (!In(ref s, o.p, o.k.r * o.scale, r, out var d)) continue; if (MathF.Abs(o.p.y - o.k.fly - s.o.y) > 3.6f || o.Struck(s.id)) continue; if (Damage(o, s.b, d) > 0) hits++;
                }
                if (rival.on && rival.Open && In(ref s, rival.p, 0.35f, r, out var rd) && !rival.Struck(s.id)) { hits++; rival.Damaged(s.b, rd); } if (rusui.on) { var ss = s; hits += rusui.Sweep(ref ss, r); }
                for (int j = 0; j < shots.Length; j++) { var q = shots[j]; if (!q.on || q.mine || !q.swat) continue; if (In(ref s, q.p, q.r + 0.2f, r, out var qd) && MathF.Abs(q.p.y - s.o.y) < 3) { q.mine = true; var at = V3.zero; float rr; q.v = (Aim(q.p, qd, 24, 0.9f, out at, out rr) ? (at + V3.up * 1.1f - q.p).Unit : (hero.fwd + V3.up * 0.05f).Unit) * 17; q.dmg = 34; q.life = 1.6f; q.turn = 0; hits++; Emit(new Ev { k = E.Swat, p = q.p, i = q.k, j = q.id }); } }
                s.was = r; if (s.t >= s.dur + 0.02f) s.live = false;
            }
            if (hits > 0) { stop = MathF.Max(stop, stopOf * stopK * MathF.Min(1.7f, 0.8f + 0.12f * hits)); Emit(new Ev { k = E.Shake, a = MathF.Min(0.7f, shakeOf * (0.6f + 0.1f * hits)) }); }
        }
        static bool In(ref Sweep s, V3 q, float qr, float r, out V3 d)
        {
            var v = (q - s.o).Ground; float l = v.Len; d = l > 0.05f ? v * (1 / l) : V3.Dir(s.yaw); if (s.s == Move.S.Line) { var f = V3.Dir(s.yaw); float a = V3.Dot(v, f), b = MathF.Abs(v.x * f.z - v.z * f.x); d = f; return a > -0.3f && a < r + qr && b < s.w + qr; }
            if (s.s == Move.S.Slab) { var f = V3.Dir(s.yaw); float a = V3.Dot(v, f), b = MathF.Abs(v.x * f.z - v.z * f.x); d = (f + v * 0.15f).Unit; return MathF.Abs(a) < s.r + qr && b < s.w * 0.5f + qr; }
            if (l > r + qr) return false; if (s.half > 3.1f || l < 0.9f) return true; return MathF.Abs(Mt.Wrap(v.Yaw - s.yaw)) < s.half + qr / MathF.Max(l, 0.5f);
        }
        /// <summary>霊にあてる。0 きかない 1 あたり 2 渡した 3 受けられた 4 守りをくずした</summary>
        public int Damage(Foe o, Blow b, V3 d)
        {
            int r = crowd.Damaged(o, b, d); if (r == 0) return 0; if (r == 3) { Emit(new Ev { k = E.Block, p = o.Mid, a = d.Yaw, i = o.kind }); return 1; }
            hero.combo++; hero.comboT = 3.2f; if (hero.combo > hero.bestCombo) hero.bestCombo = hero.combo; Emit(new Ev { k = E.Hit, p = o.Mid, a = d.Yaw, b = b.dmg, i = o.kind, j = r == 2 ? 1 : 0 }); if (hero.combo % 50 == 0) Emit(new Ev { k = E.Combo, i = hero.combo }); return r;
        }
        public void Ferried(Foe o) { if (count < (rusui.fight ? Math.Min(cap, rusui.Room) : cap)) count++; hero.Gain(o.k.big ? 5 : o.captain ? 4 : 1); Emit(new Ev { k = E.Count, i = count, p = o.p, j = o.kind }); if (o.kind == 8 || o.captain || o.k.big && rnd.P(0.6f)) { Drop(2, o.p, 0); slow = MathF.Max(slow, o.kind == 8 ? 0.5f : 0); } else if (hero.hp < 45 && rnd.P(0.07f)) Drop(2, o.p, 0); }

        public void UseYaku(int n)
        {
            yakus++; if (rival.on) rival.Clash(n); var f = V3.Dir(hero.yaw); int i = 0; while (i < sweeps.Length - 1 && sweeps[i].live) i++; sweeps[i] = new Sweep { id = SweepId(), s = Move.S.Line, o = hero.p, yaw = hero.yaw, r = 26, w = 2.0f, dur = 0.62f, live = true, b = new Blow { dmg = 70, push = 9, lift = 6.5f, stun = 0.9f, heavy = true, from = 3 } }; stopOf = 0.05f; shakeOf = 0.3f; Emit(new Ev { k = E.Crane, p = hero.p, a = hero.yaw, b = 26, c = 0.62f, i = n }); if (n >= 2) { moon = 5.0f; Emit(new Ev { k = E.Wind, i = 2, a = 5 }); }
        }
        /// <summary>物語の中で放つ、舞い鶴（数や役の記録には入れない）</summary>
        public void Strike(V3 at, float yaw, float len, float half) { int i = 0; while (i < sweeps.Length - 1 && sweeps[i].live) i++; sweeps[i] = new Sweep { id = SweepId(), s = Move.S.Line, o = at, yaw = yaw, r = len, w = half, dur = 0.7f, live = true, b = new Blow { dmg = 999, push = 9, lift = 7, stun = 1, heavy = true, from = 3 } }; stopOf = 0.05f; shakeOf = 0.4f; Emit(new Ev { k = E.Crane, p = at, a = yaw, b = len, c = 0.7f, i = 1, j = 2 }); }
        public void SankoBlast()
        {
            yakus++; int id = SweepId(); float m = 1 + 0.15f * hero.koi; hero.koi = 0; for (int i = 0; i < Crowd.MAX; i++) { var o = crowd.f[i]; if (!o.on || o.dying) continue; var v = (o.p - hero.p).Ground; float l = v.Len; if (l > 24 || o.Struck(id)) continue; Damage(o, new Blow { dmg = 220 * m, push = 11, lift = 8, stun = 1.2f, heavy = true, from = 3 }, l > 0.01f ? v * (1 / l) : V3.fwd); }
            if (rival.on && !rival.Clash(3)) rival.Damaged(new Blow { dmg = 190 * m, push = 8, heavy = true, stun = 1.5f, from = 3 }, (rival.p - hero.p).Ground.Unit); if (rusui.on) rusui.Sanko(170 * m); for (int j = 0; j < shots.Length; j++) if (shots[j].on && !shots[j].mine) End(shots[j]); stop = 0.16f; Emit(new Ev { k = E.SankoHit, p = hero.p, a = hero.yaw }); Emit(new Ev { k = E.Shake, a = 1.1f });
        }

        // ---- 主人公へのあたり ----
        /// <summary>0 あたらない 1 あたった 2 ぎりぎりでかわした 3 桜の幕が守った</summary>
        public int HitHero(float dmg, V3 from, V3 d, bool ground = false)
        {
            var c = hero; if (c.st == Chi.St.Dead || c.st == Chi.St.Scene || c.st == Chi.St.Sanko || c.st == Chi.St.Down) return 0; if (c.st == Chi.St.Dodge && c.clip == "mai") return 0; if (c.Dodging) { if (c.t < 0.22f) { c.Perfect(from); slow = 1.15f; slowK = 0.22f; c.Gain(5); Emit(new Ev { k = E.Perfect, p = c.p, a = c.yaw }); for (int i = 0; i < Crowd.MAX; i++) { var o = crowd.f[i]; if (o.on && !o.dying && !o.k.big && (o.p - c.p).Flat < 4.5f && o.st != Foe.St.Rise) crowd.Damaged(o, new Blow { dmg = 1, push = 4, stun = 1.0f }, (o.p - c.p).Ground.Unit); } return 2; } return 0; }
            if (c.inv > 0) return 0; if (d.Sq < 0.01f) d = (c.p - from).Ground.Unit; if (c.shield) { c.cards = 2; c.koi = 0; c.inv = 1.1f; stop = 0.08f; Emit(new Ev { k = E.Shield, p = c.Mid, a = d.Yaw }); for (int i = 0; i < Crowd.MAX; i++) { var o = crowd.f[i]; if (o.on && !o.dying && (o.p - c.p).Flat < 3.6f && o.st != Foe.St.Rise) crowd.Damaged(o, new Blow { dmg = 6, push = 8, lift = 3, stun = 0.8f, heavy = true }, (o.p - c.p).Ground.Unit); } return 3; }
            hurts++; if (c.koi > 0) c.koi = 0; if (dmg >= 9.5f && c.cards > 0) { c.cards--; Drop(1, c.p, 5.5f); Emit(new Ev { k = E.Lose, p = c.p, i = c.cards }); } if (c.hp - dmg <= 0 && blessing) { blessing = false; dmg = MathF.Max(0, c.hp - 40); c.hp = 40 + dmg; Emit(new Ev { k = E.Heal, p = c.p, a = 40, i = 1 }); }
            c.Hurt(dmg, d); stop = 0.07f; Emit(new Ev { k = E.Hurt, p = c.Mid, a = d.Yaw, b = dmg, i = c.hp <= 0 ? 1 : 0 }); Emit(new Ev { k = E.Shake, a = 0.5f }); if (c.hp <= 0) dir.HeroDown(); return 1;
        }
        /// <summary>名を呼ばれきった：足が重くなり、花札を 1 枚うしなう</summary>
        public void NameTaken(V3 at) { var c = hero; if (c.inv > 0) return; c.slowed = 2.6f; hurts++; if (c.cards > 0) { c.cards--; Drop(1, c.p, 5.5f); Emit(new Ev { k = E.Lose, p = c.p, i = c.cards }); } else c.gauge = 0; Emit(new Ev { k = E.Hurt, p = c.Mid, a = 0, b = 0, i = 2 }); }

        public Shot Shoot(int k, V3 p, V3 v, float dmg, float life, float r, float turn = 0) { for (int i = 0; i < shots.Length; i++) { var s = shots[i]; if (s.on) continue; s.on = true; s.mine = false; s.k = k; s.id = SweepId(); s.p = p; s.v = v; s.dmg = dmg; s.life = life; s.r = r; s.t = 0; s.turn = turn; s.swat = true; Emit(new Ev { k = E.Shot, p = p, q = v, i = k, j = s.id }); return s; } return null; }
        void End(Shot s) { s.on = false; Emit(new Ev { k = E.ShotEnd, p = s.p, q = s.v, i = s.k, j = s.id }); }
        void Shots(float h)
        {
            for (int i = 0; i < shots.Length; i++)
            {
                var s = shots[i]; if (!s.on) continue; s.t += h; if (s.t > s.life) { End(s); continue; } if (s.turn > 0 && !s.mine) { var w = (hero.Mid - s.p).Unit; float v = s.v.Len; s.v = (s.v * (1 / v) + w * (s.turn * h)).Unit * v; } s.p += s.v * h; float g = field.Height(s.p); if (s.p.y < g + 0.05f || field.Sd(s.p.x, s.p.z) < 0.02f && s.t > 0.05f) { End(s); continue; }
                if (s.mine) { for (int j = 0; j < Crowd.MAX; j++) { var o = crowd.f[j]; if (!o.on || o.dying) continue; var q = o.Mid - s.p; if (q.Sq < (s.r + o.k.r + 0.5f) * (s.r + o.k.r + 0.5f) && !o.Struck(s.id)) { Damage(o, new Blow { dmg = s.dmg, push = 7, lift = 4, stun = 0.6f, heavy = true }, s.v.Ground.Unit); if (s.k == 1) { Emit(new Ev { k = E.Boom, p = s.p, a = 1.6f }); End(s); break; } } } if (s.on && rival.on && rival.Open && (rival.p + V3.up * 1 - s.p).Len < 0.9f) { rival.Damaged(new Blow { dmg = s.dmg, push = 5, heavy = true, stun = 0.5f }, s.v.Ground.Unit); End(s); } }
                else { var q = hero.Mid - s.p; float dy = MathF.Abs(q.y); q.y = 0; if (q.Sq < (s.r + 0.30f) * (s.r + 0.30f) && dy < 1.0f + s.r) { int r = HitHero(s.dmg, s.p, s.v.Ground.Unit); if (r == 1 || r == 3) End(s); } }
            }
        }

        // ---- 落ちている物 ----
        public Item Drop(int k, V3 p, float life, int id = 0) { for (int i = 0; i < items.Length; i++) { var t = items[i]; if (t.on) continue; t.on = true; t.k = k; t.id = id; t.t = 0; t.life = life; float a = rnd.R(-3.1f, 3.1f); t.p = p + V3.up * 0.8f; t.v = k == 3 ? V3.zero : V3.Dir(a) * (k == 1 ? 2.6f : 1.4f) + V3.up * 3.4f; Emit(new Ev { k = E.Pick, i = -k, p = p }); return t; } return null; }
        void Items(float h)
        {
            for (int i = 0; i < items.Length; i++)
            {
                var t = items[i]; if (!t.on) continue; t.t += h; if (t.life > 0 && t.t > t.life) { t.on = false; continue; } if (t.v.Sq > 0) { t.v.y -= 11 * h; t.p += t.v * h; float g = field.Height(t.p) + 0.5f; if (t.p.y < g) { t.p.y = g; t.v = V3.zero; } var q = t.p; field.Push(ref q, 0.3f); t.p.x = q.x; t.p.z = q.z; }
                var d = (hero.p - t.p).Ground; float l = d.Len; if (t.t < 0.45f || hero.st == Chi.St.Dead) continue; if (l < 2.6f && t.k != 3) t.p += d * (MathF.Min(1, h * 9)); if (l > (t.k == 3 ? 1.1f : 0.8f)) continue; t.on = false; if (t.k == 1) { if (hero.cards < 3) hero.cards++; Emit(new Ev { k = E.Pick, i = 1, p = t.p }); } else if (t.k == 2) { hero.hp = MathF.Min(hero.max, hero.hp + heal); Emit(new Ev { k = E.Heal, p = hero.p, a = heal }); } else { memories |= 1 << t.id - 1; Emit(new Ev { k = E.Memory, i = t.id, p = t.p }); }
            }
        }

        // ---- 追ってくる闇（御殿の廊下） ----
        /// <summary>闇は +z へ進む。dark はその前の線</summary>
        void Darkness(float h) { if (!darkOn) return; float gap = hero.p.z - dark; if (dir.frozen) { if (gap > 5.5f) dark += darkV * h; return; }     // 場面のあいだも、闇はよって来る（手前で待つ。傷は負わない）
             dark += darkV * (gap > 16 ? 1.7f : gap > 9 ? 1.15f : gap < 4.5f ? 0.72f : 1) * h; darkT -= h; if (gap < 0.4f && darkT <= 0) { darkT = 0.9f; HitHero(level > 0 ? 14 : 9, new V3(hero.p.x, 0, dark), V3.fwd); hero.p.z += 1.2f; field.Push(ref hero.p, 0.34f); } }
    }
}
