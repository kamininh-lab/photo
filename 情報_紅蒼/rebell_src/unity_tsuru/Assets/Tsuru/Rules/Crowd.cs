using System;
using System.Collections.Generic;

namespace Tsuru
{
    /// <summary>霊ひとり</summary>
    public sealed class Foe
    {
        public enum St { Rise, Move, Wind, Act, Rest, Hurt, Air, Down, Up, Gone, Call, Stun, Bow }
        public bool on; public int id, kind, grp, seed; public Kind k; public St st; public V3 p, v; public float yaw, t, hp, poise, cool, slot, ring, guard, broken, doom, aim, tilt; public bool token, captain, dying, dashHit; public int side;
        /// <summary>見た目：動きの番号と時刻。前の動きから mix でつなぐ</summary>
        public int anim, was; public float at, wasAt, mix, into = 1, flash, scale = 1; public float rate = 1;
        public int s0, s1, s2, s3; public V3 callAt; public bool guardUp; public float pz, wake;
        public bool Struck(int id) { if (s0 == id || s1 == id || s2 == id || s3 == id) return true; s3 = s2; s2 = s1; s1 = s0; s0 = id; return false; }
        public V3 Mid { get { return new V3(p.x, p.y + k.tall * 0.55f * scale, p.z); } }
    }

    /// <summary>霊のむれ。とり囲む、順番に打ってくる、吹き飛ぶ、渡る</summary>
    public sealed class Crowd
    {
        public const int MAX = 200; public const int IDLE = 0, MOVE = 1, WIND = 2, ACT = 3, REST = 4, HURT = 5, HURT2 = 6, AIR = 7, DOWN = 8, UP = 9, CALL = 10, GUARD = 11, RISE = 12, BOW = 13;
        readonly World w; public readonly Foe[] f = new Foe[MAX]; public int alive, near, attackers, was; public float gap, tokensUsed; int nextId = 1; readonly int[] head = new int[1024], next = new int[MAX]; float flowT; public float tokens = 3, tempo = 1, power = 1; public Rnd rnd = new Rnd(7);
        public Crowd(World w) { this.w = w; for (int i = 0; i < MAX; i++) f[i] = new Foe(); }
        public void Clear() { for (int i = 0; i < MAX; i++) f[i].on = false; alive = near = attackers = 0; }

        public Foe Add(int kind, V3 at, float yaw, int grp, bool captain = false)
        {
            Foe o = null; for (int i = 0; i < MAX; i++) if (!f[i].on) { o = f[i]; break; } if (o == null) return null; var k = Kind.All[kind]; o.on = true; o.id = nextId++; o.kind = kind; o.k = k; o.grp = grp; o.seed = (int)(rnd.Next() & 0xffff); o.p = at; o.p.y = w.field.Height(at) + k.fly; o.v = V3.zero; o.yaw = yaw; o.t = 0; o.hp = k.hp * (captain ? 2.4f : 1); o.poise = k.noflinch ? 60 : captain ? 40 : 0; o.cool = rnd.R(0.4f, k.cool); o.slot = rnd.R(-3.14f, 3.14f); o.ring = rnd.F; o.broken = o.doom = 0; o.token = o.dying = o.dashHit = false; o.captain = captain; o.scale = (captain ? 1.14f : 1) * rnd.R(0.96f, 1.05f); o.side = rnd.P(0.5f) ? 1 : -1; o.flash = 0; o.tilt = 0; o.s0 = o.s1 = o.s2 = o.s3 = 0; o.was = o.anim = RISE; o.mix = 0.1f; o.into = 1; o.pz = 0; o.wake = 0; o.guardUp = false; o.at = 0; o.rate = 1; o.st = Foe.St.Rise; alive++;
            w.Emit(new Ev { k = E.Rise, p = o.p, i = kind, a = o.scale }); return o;
        }
        void Set(Foe o, Foe.St s, int anim, float mix = 0.12f, float rate = 1) { o.st = s; o.t = 0; Anim(o, anim, mix, rate, true); if (s != Foe.St.Wind && s != Foe.St.Act && s != Foe.St.Call) o.token = false; }
        void Anim(Foe o, int a, float mix, float rate = 1, bool again = false) { if (o.anim != a || again) { o.was = o.anim; o.wasAt = o.at; o.anim = a; o.at = 0; o.mix = mix; o.into = mix > 0 ? 0 : 1; } o.rate = rate; }

        public Foe Nearest(V3 p, float r, bool threat)
        {
            Foe b = null; float m = r; for (int i = 0; i < MAX; i++) { var o = f[i]; if (!o.on || o.dying) continue; float d = (o.p - p).Flat; if (threat && (o.st == Foe.St.Wind || o.st == Foe.St.Act)) d *= 0.4f; if (d < m) { m = d; b = o; } } return b;
        }
        static int Key(int x, int z) { return (x * 73856093 ^ z * 19349663) & 1023; }
        static int Cell(float x, float z) { return Key((int)MathF.Floor(x / 1.2f), (int)MathF.Floor(z / 1.2f)); }

        public void Step(float h)
        {
            var hero = w.hero; flowT -= h; if (flowT <= 0 && alive > 0) { flowT = 0.3f; w.field.Flow(hero.p); }
            was = near; alive = near = attackers = 0; tokensUsed = 0; gap -= h; for (int i = 0; i < 1024; i++) head[i] = -1;
            for (int i = 0; i < MAX; i++) { var o = f[i]; if (!o.on) continue; if (!o.dying) { alive++; float d = (o.p - hero.p).Flat; if (d < 9) near++; if (o.token) { attackers++; tokensUsed += o.k.cost; } } int c = Cell(o.p.x, o.p.z); next[i] = head[c]; head[c] = i; }
            for (int i = 0; i < MAX; i++) if (f[i].on) One(f[i], h);
            // たがいに重ならないように
            for (int i = 0; i < MAX; i++)
            {
                var a = f[i]; if (!a.on || a.dying || a.st == Foe.St.Air) continue; int cx = (int)MathF.Floor(a.p.x / 1.2f), cz = (int)MathF.Floor(a.p.z / 1.2f); for (int u = -1; u <= 1; u++) for (int v = -1; v <= 1; v++)
                    for (int j = head[Key(cx + u, cz + v)]; j >= 0; j = next[j]) { if (j <= i) continue; var b = f[j]; if (!b.on || b.dying || b.st == Foe.St.Air || a.k.fly > 0 != b.k.fly > 0) continue; float dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, q = dx * dx + dz * dz, r = a.k.r + b.k.r + 0.16f; if (q >= r * r || q < 1e-6f) continue; float l = MathF.Sqrt(q), m = (r - l) * 0.5f, wa = b.k.weight / (a.k.weight + b.k.weight) * 2; dx /= l; dz /= l; a.p.x -= dx * m * wa; a.p.z -= dz * m * wa; b.p.x += dx * m * (2 - wa); b.p.z += dz * m * (2 - wa); }
                if (!hero.Dodging && hero.st != Chi.St.Dead) { float dx = a.p.x - hero.p.x, dz = a.p.z - hero.p.z, q = dx * dx + dz * dz, r = a.k.r + 0.36f; if (q < r * r && q > 1e-6f && a.k.fly < 1.2f) { float l = MathF.Sqrt(q), m = r - l; a.p.x += dx / l * m; a.p.z += dz / l * m; } }
            }
            for (int i = 0; i < MAX; i++) { var o = f[i]; if (o.on && !(o.kind == 7 && o.st == Foe.St.Act)) w.field.Push(ref o.p, o.k.r * 0.9f, o.st != Foe.St.Rise); }
        }

        bool Ready(Foe o, float d) { if (o.cool > 0 || gap > 0 || w.quiet || w.hero.st == Chi.St.Dead || w.hero.st == Chi.St.Scene || w.hero.st == Chi.St.Sanko) return false; float cost = o.k.cost; if (!w.cam.Sees(o.p)) cost += 1; if (tokensUsed + cost > tokens) return false; return true; }
        void Take(Foe o) { o.token = true; tokensUsed += o.k.cost; attackers++; gap = 0.42f / tempo; }
        void Begin(Foe o, float wind) { Take(o); Set(o, Foe.St.Wind, WIND, 0.10f, 1 / MathF.Max(0.2f, wind)); o.aim = wind; w.Emit(new Ev { k = E.Glint, p = o.Mid, i = o.id, j = o.kind, a = wind }); }

        void One(Foe o, float h)
        {
            var k = o.k; var hero = w.hero; o.t += h; o.at += h * o.rate; if (o.into < 1) o.into = MathF.Min(1, o.into + h / o.mix); o.cool -= h; o.broken = MathF.Max(0, o.broken - h); o.flash = MathF.Max(0, o.flash - h * 7); var to = (hero.p - o.p).Ground; float d = to.Len; V3 dir = d > 1e-3f ? to * (1 / d) : V3.fwd; float tw = tempo;
            if (o.doom > 0) { o.doom -= h; if (o.doom <= 0) { Ferry(o, true); return; } }
            float ground = w.field.Height(o.p); V3 want = V3.zero; float accel = 22; float face = o.yaw, turn = 6; bool fall = false;
            switch (o.st)
            {
                case Foe.St.Rise: if (o.t > 0.75f) { Set(o, Foe.St.Move, MOVE, 0.2f); o.cool = MathF.Max(o.cool, 0.5f); } face = dir.Yaw; break;
                case Foe.St.Move: Think(o, h, d, dir, ref want, ref face, ref turn); break;
                case Foe.St.Wind:
                    {
                        float u = o.t / o.aim; turn = u < 0.7f ? 7 : 0.6f; if (u < 0.75f || o.kind == 2) face = dir.Yaw; if (o.kind == 2 || o.kind == 5) turn = 9; if ((o.kind == 0 || o.kind == 1 || o.kind == 3) && d > k.reach * 0.8f && u < 0.8f) want = dir * (k.speed * 0.55f); if (o.kind == 6 && u < 0.9f) want = dir * (k.speed * 1.35f);
                        if (o.t >= o.aim) { Set(o, Foe.St.Act, ACT, 0.05f); o.token = true; o.dashHit = false; Hit(o, d, dir); }
                    }
                    break;
                case Foe.St.Act:
                    if (o.kind == 1 && o.t < 0.14f) want = V3.Dir(o.yaw) * 7; if (o.kind == 0 && o.t < 0.10f) want = V3.Dir(o.yaw) * 5.5f; if (o.kind == 7) { o.v = V3.Dir(o.yaw) * 19; accel = 999; want = o.v; if (!o.dashHit && d < 0.95f && MathF.Abs(o.p.y - hero.p.y - 1.1f) < 1.3f) { o.dashHit = true; w.HitHero(k.dmg * power, o.p, V3.Dir(o.yaw)); } if (w.field.Sd(o.p.x, o.p.z) < 0.3f) { o.t = 9; o.v = V3.zero; } }
                    if (o.t >= k.act) { Set(o, Foe.St.Rest, REST, 0.12f); o.cool = k.cool * rnd.R(0.75f, 1.35f) / tw; if (o.kind == 6) { Burst(o); return; } } turn = 0;
                    break;
                case Foe.St.Rest: if (o.t >= k.rest) Set(o, Foe.St.Move, MOVE, 0.2f); turn = 1.5f; break;
                case Foe.St.Hurt: accel = 9; turn = 0; if (o.t >= o.aim) Set(o, Foe.St.Move, MOVE, 0.15f); break;
                case Foe.St.Stun: accel = 9; turn = 0; if (o.t >= o.aim) { Set(o, Foe.St.Move, MOVE, 0.25f); o.guard = 1; } break;
                case Foe.St.Air: fall = true; turn = 0; o.tilt += h * 7; if (o.p.y <= ground + k.fly * 0.2f && o.v.y < 0 && !o.dying) { o.p.y = ground; o.v = o.v.Ground * 0.35f; o.tilt = 0; Set(o, Foe.St.Down, DOWN, 0.06f); w.Emit(new Ev { k = E.Down, p = o.p, i = o.kind }); } break;
                case Foe.St.Down: accel = 12; turn = 0; if (o.t > 0.7f) Set(o, Foe.St.Up, UP, 0.12f); break;
                case Foe.St.Up: turn = 0; if (o.t > 0.55f) Set(o, Foe.St.Move, MOVE, 0.15f); break;
                case Foe.St.Bow: turn = 0; accel = 40; if (o.wake > 0) { o.wake -= h; if (o.wake <= 0) { Set(o, Foe.St.Move, IDLE, 0.38f); o.cool = MathF.Max(o.cool, 0.9f); } } break;
                case Foe.St.Gone: accel = 3; turn = 0; if (o.v.y != 0 || o.p.y > ground + 0.1f) { fall = true; o.tilt += h * 6; } if (o.t >= o.aim) { Release(o); return; } break;
                case Foe.St.Call:
                    face = dir.Yaw; turn = 2; if (o.t >= o.aim) { w.Emit(new Ev { k = E.Called, p = o.p, i = o.id, a = 3.4f }); float q = (hero.p - o.callAt).Flat; if (q < 3.4f && hero.inv <= 0 && !hero.Dodging && hero.st != Chi.St.Dead) w.NameTaken(o.callAt); Set(o, Foe.St.Rest, REST, 0.2f); o.cool = 5.5f / tw; }
                    break;
            }
            if (turn > 0) o.yaw = Mt.Wrap(Mt.Turn(o.yaw, face, turn * h)); if (fall) { o.v.y -= 21 * h; o.p += o.v * h; if (o.p.y < ground && o.v.y < 0) { o.p.y = ground; if (o.dying) o.v.y = 0; } }
            else { var dv = want - o.v.Ground; float l = dv.Len; o.v = l <= accel * h ? want : o.v.Ground + dv * (accel * h / l); o.p += o.v * h; float y = ground + k.fly + (k.fly > 0 ? 0.12f * MathF.Sin(w.time * 2.1f + o.seed) : 0); if (o.st != Foe.St.Down) o.p.y = Mt.Damp(o.p.y, y, 0.07f, h); }
            if (o.st == Foe.St.Move) { float v = o.v.Flat; if (o.guardUp) Anim(o, GUARD, 0.15f); else if (v > 0.6f) Anim(o, MOVE, 0.2f, Mt.Clamp(v / k.speed, 0.4f, 1.6f)); else Anim(o, IDLE, 0.25f); }
        }

        void Think(Foe o, float h, float d, V3 dir, ref V3 want, ref float face, ref float turn)
        {
            var k = o.k; var hero = w.hero; face = dir.Yaw; bool see = d < 22 && (d < 1.6f || w.field.Clear(o.p + new V3(0, 0, 0), hero.p, 0.12f)); bool ready = see && Ready(o, d); o.guardUp = k.guard && o.broken <= 0 && d < 5.5f;
            float sp = k.speed * (1 + 1.15f * Mt.Sat((d - 5) / 6) * Mt.Sat((12 - was) / 9f)); if (w.quiet) { want = V3.zero; if (w.gazeOn) { face = (w.gaze - o.p).Ground.Yaw; turn = 3; } else turn = 11; return; }
            if (k.keep > 0)
            {   // 弓・火の玉：はなれて、すきを見てうつ
                if (ready && d < k.reach && d > 2.5f) { Begin(o, k.wind / tempo); return; } float r = k.keep + 3.5f * o.ring; if (!see || d > r + 2.5f) want = w.field.Toward(o.p, hero.p) * sp; else if (d < r - 2) want = dir * (-k.speed * 0.8f); else want = new V3(dir.z, 0, -dir.x) * (o.side * k.speed * (o.kind == 5 ? 0.55f : 0.25f)); if (want.Sq > 0 && w.field.Sd(o.p.x + want.x * 0.4f, o.p.z + want.z * 0.4f) < 0.5f) { o.side = -o.side; if (d < r) want = want * 0.2f; } return;
            }
            if (o.kind == 3 && ready && o.cool <= 0 && d > 2.8f && d < 8 && !w.calling && rnd.P(0.55f)) { Take(o); Set(o, Foe.St.Call, CALL, 0.2f); o.aim = 2.5f / tempo; o.callAt = hero.p; w.Emit(new Ev { k = E.Call, p = o.callAt, q = o.Mid, i = o.id, a = 3.4f, b = o.aim }); return; }
            if (o.kind == 7)
            {
                if (ready && d < 11 && d > 3) { Begin(o, k.wind / tempo); w.Emit(new Ev { k = E.Mark, p = o.p, a = dir.Yaw, b = 10, c = o.aim, i = o.id, j = 1 }); return; } float r = 6.5f + 2 * o.ring; if (d > r + 1.5f) want = w.field.Toward(o.p, hero.p) * sp; else want = (new V3(dir.z, 0, -dir.x) * o.side + dir * ((d - r) * 0.5f)).Unit * (k.speed * 0.6f); return;
            }
            if (ready && d < k.reach * 0.92f) { Begin(o, k.wind * rnd.R(0.95f, 1.12f) / tempo * (w.cam.Sees(o.p) ? 1 : 1.35f)); if (k.big) w.Emit(new Ev { k = E.Mark, p = o.p, a = dir.Yaw, b = k.reach, c = o.aim, i = o.id, j = 2 }); return; }
            bool go = ready || o.token || o.kind == 6; if (go) { want = (see ? dir : w.field.Toward(o.p, hero.p)) * sp; if (o.kind == 3) want = want + new V3(dir.z, 0, -dir.x) * (MathF.Sin(w.time * 3 + o.seed) * 2.2f); return; }
            // 順番を待つあいだは、輪になってとり囲む
            float R = k.reach * 0.75f + 1.1f + o.ring * 3.4f; o.slot += o.side * h * 0.16f; float have = (-dir).Yaw; o.slot = Mt.Wrap(o.slot + Mt.Wrap(have - o.slot) * Mt.Sat(h * 1.2f)); var goal = hero.p + V3.Dir(o.slot) * R; var g = (goal - o.p).Ground; float gl = g.Len; if (!see || d > R + 4.5f) want = w.field.Toward(o.p, hero.p) * sp; else if (gl > 0.35f) want = g * (MathF.Min(k.speed * 0.62f, gl * 2.2f) / gl); if (d < R - 0.8f && see) want = dir * (-k.speed * 0.5f);
        }

        void Hit(Foe o, float d, V3 dir)
        {
            var hero = w.hero; var k = o.k; float off = MathF.Abs(Mt.Wrap(dir.Yaw - o.yaw)); switch (o.kind)
            {
                case 2: { var a = new V3(o.p.x, o.p.y + 1.35f, o.p.z); var q = hero.Mid + hero.vel * (d / 22f * 0.45f) - a; w.Shoot(0, a, q.Unit * 17f, k.dmg * power, 2.2f, 0.22f); break; }
                case 5: { var q = hero.Mid - o.p; w.Shoot(1, o.p, q.Unit * 6.4f, k.dmg * power, 4.0f, 0.34f, 0.9f); break; }
                case 6: break;
                case 7: break;
                default: w.Emit(new Ev { k = E.Swipe, p = o.p, a = o.yaw, b = k.reach, i = o.kind, j = o.id }); if (d < k.reach + 0.35f && off < k.arc * 0.5f + 0.35f / MathF.Max(d, 0.5f)) { w.HitHero(k.dmg * power * (o.captain ? 1.25f : 1), o.p, dir); } break;
            }
        }
        /// <summary>提灯がはじける。まわりの霊も巻きこむ</summary>
        void Burst(Foe o)
        {
            var p = o.p; w.Emit(new Ev { k = E.Boom, p = p, a = 3.0f }); Ferry(o, false); var hero = w.hero; if ((hero.p - p).Flat < 2.5f) w.HitHero(o.k.dmg * power, p, (hero.p - p).Ground.Unit); int id = w.SweepId(); for (int i = 0; i < MAX; i++) { var e = f[i]; if (!e.on || e.dying || e == o) continue; var q = (e.p - p).Ground; float l = q.Len; if (l < 3.2f && !e.Struck(id)) w.Damage(e, new Blow { dmg = 26, push = 7, lift = 5, stun = 0.6f, heavy = true, from = 2 }, l > 0.01f ? q * (1 / l) : V3.fwd); }
        }

        /// <summary>あたった。向き dir へ</summary>
        public int Damaged(Foe o, Blow b, V3 dir)
        {
            var k = o.k; if (o.dying || o.st == Foe.St.Rise && o.t < 0.2f || o.st == Foe.St.Bow) return 0; o.flash = 1; bool facing = MathF.Abs(Mt.Wrap((-dir).Yaw - o.yaw)) < 1.25f; bool act = o.st == Foe.St.Act || o.st == Foe.St.Rest || o.st == Foe.St.Stun;
            if (k.guard && o.broken <= 0 && facing && !act) { if (!b.heavy) { o.hp -= b.dmg * 0.22f; o.v = dir * (b.push * 0.12f); if (o.hp <= 0) { Kill(o, b, dir); return 2; } return 3; } o.broken = 3.6f; o.hp -= b.dmg * 0.7f; if (o.hp <= 0) { Kill(o, b, dir); return 2; } Set(o, Foe.St.Stun, HURT2, 0.05f); o.aim = 1.5f; o.v = dir * (b.push * 0.35f); w.Emit(new Ev { k = E.Break, p = o.Mid, a = dir.Yaw, i = o.kind }); return 4; }
            o.hp -= b.dmg * (o.broken > 0 ? 1.35f : 1); if (o.hp <= 0) { Kill(o, b, dir); return 2; }
            if (o.poise > 0) { o.pz += b.dmg; if (o.pz < o.poise) { o.v = dir * (b.push * 0.1f); return 1; } o.pz = 0; if (k.noflinch || k.big) { Set(o, Foe.St.Stun, HURT2, 0.05f); o.aim = 1.25f; o.v = dir * (b.push * 0.3f); return 1; } }
            else if (k.big && !b.heavy && o.broken <= 0) { o.v = dir * (b.push * 0.15f); return 1; }
            if (o.kind == 6 && b.heavy) { Burst(o); return 2; }
            float m = 1 / k.weight; if (b.lift > 2 || o.st == Foe.St.Air) { o.v = dir * (b.push * m * 0.8f); o.v.y = MathF.Max(b.lift * MathF.Min(1, m * 1.1f), o.st == Foe.St.Air ? 5.0f : 2.5f); Set(o, Foe.St.Air, AIR, 0.05f); } else { o.v = dir * (b.push * m); Set(o, Foe.St.Hurt, rnd.P(0.5f) ? HURT : HURT2, 0.04f); o.aim = b.stun; } o.cool = MathF.Max(o.cool, 0.6f); return 1;
        }
        void Kill(Foe o, Blow b, V3 dir)
        {
            o.dying = true; o.hp = 0; o.token = false; o.st = Foe.St.Gone; o.t = 0; o.aim = (o.k.big ? 0.62f : 0.36f) + rnd.R(0, 0.14f); Anim(o, o.k.big ? HURT2 : AIR, 0.05f, 1, true); float m = 1 / MathF.Sqrt(o.k.weight); o.v = dir * ((b.push * 0.75f + 3.2f) * m); o.v.y = (MathF.Max(b.lift, 3.4f) + rnd.R(0, 2)) * m; w.Ferried(o); if (o.kind == 8 || o.captain && o.grp >= 0) Chain(o);
        }
        /// <summary>組頭が渡ると、その組の霊も、みな渡る</summary>
        void Chain(Foe o) { w.Emit(new Ev { k = E.Chain, p = o.p }); for (int i = 0; i < MAX; i++) { var e = f[i]; if (!e.on || e.dying || e == o || e.grp != o.grp) continue; e.doom = 0.35f + (e.p - o.p).Flat * 0.07f + rnd.R(0, 0.12f); Set(e, Foe.St.Bow, BOW, 0.2f); } }
        /// <summary>ならべて置く。bow = 頭を下げたまま、stand = 立ったまま（もう居た、という出し方。けむりは出ない）</summary>
        public Foe Put(int kind, V3 at, float yaw, int grp, bool bow) { var o = Add(kind, at, yaw, grp); if (o == null) return null; if (w.ev.Count > 0 && w.ev[w.ev.Count - 1].k == E.Rise) w.ev.RemoveAt(w.ev.Count - 1); if (bow) { o.st = Foe.St.Bow; o.anim = o.was = BOW; o.at = 9; } else { o.st = Foe.St.Move; o.anim = o.was = IDLE; o.at = rnd.F * 2; } o.into = 1; o.t = 1; o.yaw = yaw; return o; }
        /// <summary>組の姿をかえる。up = 頭を上げる（少しずつずれて） bow = 下げる</summary>
        public void Pose(int grp, bool up, float spread) { for (int i = 0; i < MAX; i++) { var o = f[i]; if (!o.on || o.dying || grp >= 0 && o.grp != grp) continue; if (up) { if (o.st == Foe.St.Bow) o.wake = 0.02f + rnd.F * spread; } else if (o.st != Foe.St.Bow) { Set(o, Foe.St.Bow, BOW, 0.4f); o.wake = 0; } } }
        public void Ferry(Foe o, bool soft) { if (o.dying) return; o.dying = true; o.hp = 0; o.st = Foe.St.Gone; o.t = 0; o.aim = soft ? 0.25f : 0.02f; o.v = V3.zero; o.token = false; w.Ferried(o); }
        void Release(Foe o) { w.Emit(new Ev { k = E.Ferry, p = o.Mid, i = o.kind, a = o.scale, q = o.v }); o.on = false; }
        public void FerryAll(int grp) { int n = 0; for (int i = 0; i < MAX; i++) { var e = f[i]; if (!e.on || e.dying || grp >= 0 && e.grp != grp) continue; e.doom = 0.1f + 0.03f * n++; Set(e, Foe.St.Bow, BOW, 0.2f); } }
        public int Count(int grp) { int n = 0; for (int i = 0; i < MAX; i++) if (f[i].on && !f[i].dying && (grp < 0 || f[i].grp == grp)) n++; return n; }
    }
}
