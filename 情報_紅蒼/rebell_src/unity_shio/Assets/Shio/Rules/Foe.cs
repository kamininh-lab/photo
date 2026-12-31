using System;

namespace Shio
{
    /// <summary>影。光をつかまれた者のなれの果て。倒すのではなく、ほどいて海へ帰す</summary>
    public sealed class Foe
    {
        public enum St { Rise, Roam, Wind, Act, Rest, Hurt, Air, Down, Fade }
        public bool on; public int kind, id, area; /// <summary>登り道に立つ影（戦いの数には入らない）。post = はじめに立った所</summary>
        public bool way; public V3 post; int rings; public V3 p, vel; public float yaw, hp, t, dur, cool, poise, flash, seed, broken; public St st; public Kind k; int struck, struck2; public int attack; V3 aim; bool hitDone; public bool Token { get { return st == St.Wind || st == St.Act; } }
        public V3 Mid { get { return new V3(p.x, p.y + k.fly + k.tall * 0.55f, p.z); } }
        public bool Gone { get { return !on || st == St.Fade; } }
        public bool Ground { get { return st != St.Air; } }
        public void Set(int kind, V3 at, int id, float seed) { this.kind = kind; k = Kind.All[kind]; on = true; p = at; vel = V3.zero; hp = k.hp; st = St.Rise; t = 0; dur = 0.8f; cool = 0.6f + seed; poise = k.poise; this.id = id; this.seed = seed; struck = struck2 = 0; flash = broken = 0; yaw = seed * 6; way = false; post = at; }
        /// <summary>同じ一打を、二度受けない</summary>
        public bool Struck(int s) { if (struck == s || struck2 == s) return true; struck2 = struck; struck = s; return false; }
        void Go(St s, float d) { st = s; t = 0; dur = d; hitDone = false; }

        public void Step(float h, World w)
        {
            if (k.twin) { flash = MathF.Max(0, flash - h * 6); w.twin.Step(h, this); return; }
            t += h; flash = MathF.Max(0, flash - h * 6); var H = w.hero; var d = (H.p - p).Ground; float l = d.Len; var dir = l > 0.01f ? d * (1 / l) : V3.fwd; cool -= h; if (broken > 0) { broken -= h; if (broken <= 0) poise = k.poise; }
            switch (st)
            {
                case St.Rise: if (t >= dur) Go(St.Roam, 0); break;
                case St.Roam:
                    {
                        yaw = Mt.Wrap(Mt.Turn(yaw, dir.Yaw, 5 * h)); float keep = k.shoots ? 7.5f : k.big ? 2.6f : cool > 0.4f ? 3.6f + seed * 1.6f : 1.5f; var side = new V3(dir.z, 0, -dir.x) * (seed > 0.5f ? 1 : -1); float to = Mt.Clamp((l - keep) * 1.2f, -1, 1); var want = (dir * to + side * (k.big ? 0.15f : 0.55f * (1 - MathF.Abs(to)))) * k.speed; vel = Mt.Damp(vel, want, 0.10f, h);
                        if (cool <= 0 && l < (k.shoots ? k.reach : k.big ? 5.0f : 4.6f) && H.st != Rui.St.Dead && H.st != Rui.St.Down && w.Take(this)) { attack = k.big ? (l > k.reach + 0.2f || w.rnd.P(0.45f) ? 1 : 0) : 0; rings = attack == 0 ? 0 : k.guard ? (hp < k.hp * 0.5f ? 3 : 2) : 1; Go(St.Wind, k.wind * w.Tempo * (k.big && attack == 1 ? 1.15f : 1)); w.Emit(new Ev { k = E.Wind, p = Mid, i = id, j = kind, a = dur }); }
                        break;
                    }
                case St.Wind: vel = Mt.Damp(vel, V3.zero, 0.06f, h); if (t < dur - 0.16f) { yaw = Mt.Wrap(Mt.Turn(yaw, dir.Yaw, (k.big ? 3.4f : 7) * h)); aim = V3.Dir(yaw); } if (t >= dur) { Go(St.Act, k.act); if (k.shoots) { var from = Mid; w.Shoot(from, (H.Mid - from).Unit * 8.5f, k.dmg); } else if (!k.big) vel = aim * Mt.Clamp((l - 0.6f) / k.act, 6, 15); else if (attack == 1) { w.Shock(p + aim * 1.4f, k.dmg); dur = k.act + 0.55f * (rings - 1); rings--; } } break;
                case St.Act:
                    if (attack == 1 && k.guard && rings > 0 && t > dur - k.act - 0.55f * (rings - 1)) { rings--; w.Shock(p + aim * 1.4f, k.dmg); }
                    // 打ちはじめに、かわしはじめていて、近ければ、ぎりぎり。横へとんで、もう遠くても、ほめる
                    if (!k.shoots && !hitDone && attack == 0 && t < 0.13f && H.Early && l < (k.big ? k.reach + 1.2f : 3.4f) && w.HitHero(0, p, dir, false) == 2) hitDone = true;
                    if (!k.shoots && !hitDone && t > (k.big ? 0.02f : 0.03f))
                    {
                        bool face = V3.Dot(dir, aim) > (k.big ? 0.15f : 0.45f) || l < 0.7f; float reach = k.big ? k.reach : 1.25f; if (attack == 0 && l < reach && face && MathF.Abs(H.p.y - p.y) < (k.big ? 2.0f : 1.15f)) { hitDone = true; w.HitHero(k.dmg * w.Power, p, dir, k.big); }
                    }
                    if (t >= dur) { Go(St.Rest, k.rest); }
                    break;
                case St.Rest: vel = Mt.Damp(vel, V3.zero, 0.07f, h); if (t >= dur) { cool = k.cool * (0.7f + 0.6f * w.rnd.F) * w.Tempo; Go(St.Roam, 0); } break;
                case St.Hurt: vel = Mt.Damp(vel, V3.zero, 0.075f, h); if (t >= dur) { cool = MathF.Max(cool, 0.35f); Go(St.Roam, 0); } break;
                case St.Air: hang = MathF.Max(0, hang - h); vel.y -= (hang > 0 ? 3.5f : 21) * h; vel.x *= 1 - 1.4f * h; vel.z *= 1 - 1.4f * h; break;
                case St.Down: vel = Mt.Damp(vel, V3.zero, 0.06f, h); if (t >= dur) { cool = 0.7f; Go(St.Rise, 0.45f); } break;
                case St.Fade: vel = Mt.Damp(vel, V3.zero, 0.12f, h); if (t >= dur) on = false; break;
            }
            var p0 = p; p += vel * h; w.room.Push(ref p, k.r, way ? -1 : area); if (way) { if (k.fly <= 0 && st != St.Air && st != St.Fade && w.room.Floor(p) < p.y - 1.2f) { if (st == St.Hurt && vel.Flat > 2) { Go(St.Air, 9); vel.y = 2.5f; hang = 0; w.Emit(new Ev { k = E.Launch, p = p, i = 1 }); } else { p.x = p0.x; p.z = p0.z; } } if (k.fly > 0) { p = V3.Lerp(p, new V3(p.x, post.y, p.z), 1 - MathF.Exp(-4 * h)); var o = (p - post).Ground; if (o.Len > 2.6f && st != St.Air) p -= o * ((o.Len - 2.6f) / o.Len); } if (st != St.Fade && (p.y < post.y - 6.5f || p.y < w.room.sea)) { w.Emit(new Ev { k = E.Splash, p = new V3(p.x, MathF.Max(p.y, w.room.sea), p.z), a = 0.6f }); Fade(w); return; } }
            if (st == St.Air) { float f = w.room.Floor(p); if (p.y <= f && vel.y < 0) { p.y = f; bool hard = vel.y < -15; vel = vel.Ground * 0.3f; if (hp <= 0) Fade(w); else Go(St.Down, k.big ? 1.2f : 0.55f); w.Emit(new Ev { k = E.Splash, p = p, a = hard ? 1 : 0.5f }); } }
            else if (st != St.Fade && !(way && k.fly > 0)) { float f = w.room.Floor(p); if (f > p.y - 3) p.y = Mt.Damp(p.y, f, 0.05f, h); }
        }
        float hang;
        void Fade(World w) { Go(St.Fade, 0.9f); vel = V3.zero; w.Freed(this); }

        /// <summary>打たれた。戻り値 0 きかない 1 あたり 2 くずれた 3 ほどけた</summary>
        public int Damaged(in Blow b, V3 d, World w)
        {
            if (k.twin) return w.twin.Damaged(b, d, this); if (Gone || st == St.Rise && t < 0.35f && k.big) return 0; bool armor = k.poise > 0 && broken <= 0, dull = k.guard && armor && !b.kick && b.poise < 90; hp -= dull ? b.dmg * 0.3f : b.dmg; flash = dull ? 0.35f : 1; if (dull && hp <= 0) hp = 1; if (armor) { poise -= dull ? b.poise * 0.12f : b.poise; if (poise <= 0) { broken = k.guard ? 5.0f : 3.6f; Go(St.Hurt, 1.0f); vel = d * 2; w.Emit(new Ev { k = E.Break, p = Mid }); if (hp <= 0) { Fade(w); return 3; } return 2; } if (hp <= 0) { Fade(w); return 3; } return 1; }
            float m = k.big ? 0.45f : 1; bool lift = b.lift > 0 && (!k.big || b.lift > 8);
            if (b.slam && st == St.Air) { vel = new V3(0, -21, 0); hang = 0; return 1; }
            if (st == St.Air || lift) { if (st != St.Air) w.Emit(new Ev { k = E.Launch, p = p }); bool keep = st == St.Air && b.push == 0; Go(St.Air, 9); vel = d * (b.push * 0.7f * m); vel.y = MathF.Max(keep ? 0 : vel.y, b.lift > 0 ? (b.lift > 8 ? b.lift : b.lift * 0.9f) * (k.big ? 0.8f : 1) : 2.0f); hang = b.lift > 0 && b.lift < 5 && b.push == 0 ? 0.42f : 0; if (hp <= 0 && !(b.lift > 8)) Fade(w); return hp <= 0 ? 3 : 1; }
            if (hp <= 0) { Fade(w); vel = d * (b.push * 0.6f); return 3; } Go(St.Hurt, b.stun * (k.big ? 0.8f : 1)); vel = d * (b.push * 2.2f * m * (way && b.kick && b.heavy ? 1.7f : 1)); return 1;
        }
        /// <summary>空中で斬る人の前に、相手をそろえる</summary>
        public void Hold(V3 at, float k) { p = V3.Lerp(p, at, k); vel.x = vel.z = 0; }
    }
}
