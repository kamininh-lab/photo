using System;
using System.Collections.Generic;

namespace Shio
{
    public sealed class Shot { public bool on, mine; public int id, k; public V3 p, v; public float t, dmg; }
    /// <summary>床を広がる波。跳べば、よけられる。打った所のすぐそば（ふところ）は、あたらない</summary>
    public sealed class Wave { public bool on, done; public V3 p; public float r, dmg; public const float MAX = 7.0f, V = 8.5f; }

    /// <summary>この部屋の全部。Unity が無くても動く</summary>
    public sealed partial class World
    {
        public readonly ClipSet clips; public readonly Room room = Room.Temple(); public readonly Rui hero; public readonly Utsushi twin; public readonly Cam cam; public readonly Foe[] f = new Foe[16]; public readonly Shot[] shots = new Shot[12]; public readonly Wave[] waves = new Wave[6]; public Rnd rnd = new Rnd(7); public readonly List<Ev> ev = new List<Ev>(128);
        public float time, stop, moon, heroDt, foeDt, clock; public bool easy; public int level = 1, wave, alive, hurts, freed; int nextId = 1; float tokT; public bool over, clear; public float clearT;
        /// <summary>月の間の長さ</summary>
        public const float MOON = 2.4f, MOONK = 0.16f;
        public float Tempo { get { return level == 0 ? 1.3f : level == 2 ? 0.82f : 1; } }
        public float Power { get { return level == 0 ? 0.6f : level == 2 ? 2.4f : 1.3f; } }
        public World(ClipSet clips) { this.clips = clips; for (int i = 0; i < f.Length; i++) f[i] = new Foe(); for (int i = 0; i < shots.Length; i++) shots[i] = new Shot(); for (int i = 0; i < waves.Length; i++) waves[i] = new Wave(); hero = new Rui(this); twin = new Utsushi(this); cam = new Cam(this); }
        public void Emit(Ev e) { if (ev.Count < 500) ev.Add(e); }
        public int NewId() { return nextId++; }

        public void Step(float h, Cmd c)
        {
            time += h; float k = 1; if (stop > 0) { stop -= h; k = 0.03f; } float hd = h * k; if (moon > 0) { moon -= hd; if (moon <= 0) Emit(new Ev { k = E.MoonEnd }); } float fd = hd * (moon > 0 ? MOONK : 1); heroDt = hd; foeDt = fd; if (!over && !clear) clock += h;
            Shikake(fd); hero.Step(hd, Gift(twin.Hush(c), h)); alive = 0; for (int i = 0; i < f.Length; i++) if (f[i].on) { f[i].Step(fd, this); if (!f[i].Gone && !f[i].way) alive++; } Crowd(fd); Katachi(hd, fd); Shots(fd); Rings(fd); Flow(h, hd); Decay(hd); cam.Step(h, c); if (hero.st == Rui.St.Dead && !over) { over = true; Emit(new Ev { k = E.Dead }); }
        }
        public Foe Spawn(int kind, V3 at) { for (int i = 0; i < f.Length; i++) if (!f[i].on) { f[i].Set(kind, at, NewId(), rnd.F); f[i].area = Math.Max(0, room.On(at, 2)); Emit(new Ev { k = E.Rise, p = at, i = kind }); return f[i]; } return null; }
        /// <summary>近くに、影がいるか</summary>
        public bool Close(V3 p, float far) { for (int i = 0; i < f.Length; i++) if (!f[i].Gone && MathF.Abs(f[i].p.y - p.y) < 4 && (f[i].p - p).Flat < far) return true; return false; }
        /// <summary>一度に打ってくる数をしぼる</summary>
        public bool Take(Foe o) { int n = 0; for (int i = 0; i < f.Length; i++) if (f[i].on && f[i].Token) n += f[i].k.big ? 2 : 1; int cap = level == 0 ? 1 : level == 2 ? 4 : 2; if (n >= cap || time - tokT < 0.35f * Tempo) return false; if (!cam.Sees(o.p) && rnd.P(0.85f)) return false; tokT = time; return true; }
        /// <summary>影どうしが重ならないように</summary>
        void Crowd(float h) { for (int i = 0; i < f.Length; i++) { var a = f[i]; if (a.Gone || !a.Ground) continue; for (int j = i + 1; j < f.Length; j++) { var b = f[j]; if (b.Gone || !b.Ground) continue; var d = (b.p - a.p).Ground; float l = d.Len, m = a.k.r + b.k.r + 0.25f; if (l >= m || l < 1e-3f) continue; var q = d * ((m - l) / l * 0.5f * MathF.Min(1, h * 14)); a.p -= q; b.p += q; } } }
        /// <summary>主人公が、影の中へめりこまないように</summary>
        public void Apart(ref V3 p, float r, Rui me) { if (me.st == Rui.St.Dodge || me.st == Rui.St.Pose || me.inv > 0) return; for (int i = 0; i < f.Length; i++) { var o = f[i]; if (o.Gone || MathF.Abs(o.p.y - p.y) > o.k.tall * 0.8f || o.k.fly > 0) continue; var d = (p - o.p).Ground; float l = d.Len, m = r + o.k.r; if (l < m && l > 1e-3f) { p += d * ((m - l) / l * (o.k.big ? 1 : 0.5f)); } } }

        // ---- ねらう・あてる ----
        public bool Aim(V3 mid, V3 dir, float far, float cone, bool air, out V3 at, out float r, Rui me)
        {
            at = V3.zero; r = 0.3f; if (me.who == 1) { at = hero.p; return (hero.Mid - mid).Len < far + 2; } float best = 1e9f; for (int i = 0; i < f.Length; i++) { var o = f[i]; if (o.Gone) continue; var v = o.Mid - mid; float dy = MathF.Abs(v.y); if (dy > (air ? 2.4f : 2.6f)) continue; float l = v.Flat; if (l > far + o.k.r) continue; float a = l < 0.5f ? 0 : MathF.Abs(Mt.Wrap(v.Yaw - dir.Yaw)); if (a > cone && l > 1.8f) continue; float s = l + a * 2.4f + dy * 0.8f - (cam.locked == o ? 4 : 0); if (s < best) { best = s; at = o.p; r = o.k.r; } } return best < 1e8f;
        }
        public float Dist(V3 p, V3 dir, Rui me) { return Aim(p + V3.up * 0.95f, dir, 12, 0.9f, false, out var at, out float r, me) ? (at - p).Flat - r : 99; }
        public Foe Nearest(V3 p, float far) { Foe b = null; float m = far; for (int i = 0; i < f.Length; i++) if (!f[i].Gone && MathF.Abs(f[i].p.y - p.y) < 9) { float l = (f[i].p - p).Flat; if (l < m) { m = l; b = f[i]; } } return b; }

        public void Sweep(Move m, int i, Rui me, int id = 0)
        {
            if (me.who == 1) { twin.Cut(m, i, id); return; } var b = m.b[i]; if (id == 0) id = NewId(); int hits = 0; if (moon > 0) { b.dmg *= 1.35f; } var o0 = me.p; for (int j = 0; j < f.Length; j++)
            {
                var o = f[j]; if (o.Gone) continue; var v = (o.p - o0).Ground; float l = v.Len; if (l > b.r + o.k.r) continue; float y0 = o.p.y + o.k.fly, y1 = y0 + o.k.tall; if (y1 < o0.y - b.down || y0 > o0.y + b.up) continue; if (b.half < 3.1f && l > 0.8f && MathF.Abs(Mt.Wrap(v.Yaw - me.yaw)) > b.half + o.k.r / MathF.Max(l, 0.5f)) continue; if (o.Struck(id)) continue;
                var d = l > 0.05f ? v * (1 / l) : me.fwd; int r = o.Damaged(b, d, this); if (r == 0) continue; hits++; if (m.air && !b.slam && !m.kick && o.st == Foe.St.Air) { o.Hold(new V3(me.p.x + me.fwd.x * 1.15f, me.p.y - 0.15f, me.p.z + me.fwd.z * 1.15f), l < 2.4f ? 0.55f : 0.25f); } var at = o.Mid - d * (o.k.r * 0.6f); Emit(new Ev { k = r == 1 && o.k.poise > 0 && o.broken <= 0 ? E.Guard : E.Hit, p = at, q = d, a = b.dmg, b = me.yaw, i = b.heavy ? 1 : 0, j = o.id, s = m.id }); Charge(b.dmg * (m.id == "aotsuki" ? 0 : 0.0011f));
            }
            int thing = Things(m, b, me);
            for (int j = 0; j < shots.Length; j++) { var s = shots[j]; if (!s.on || s.mine) continue; var v = s.p - me.Mid; if (v.Len > b.r + 0.5f) continue; s.mine = true; s.t = 0; Foe t = null; float bd = 99; for (int q = 0; q < f.Length; q++) if (!f[q].Gone) { float l = (f[q].Mid - s.p).Len - (f[q].k.shoots ? 5 : 0); if (l < bd) { bd = l; t = f[q]; } } s.v = (t != null ? (t.Mid - s.p).Unit : me.fwd) * 19; s.dmg = 34; hits++; Style("swat", 2.2f); Emit(new Ev { k = E.Swat, p = s.p, i = s.id }); }
            if (hits == 0 && thing > 0) { stop = MathF.Max(stop, 0.06f); Emit(new Ev { k = E.Shake, a = 0.22f }); if (m.air) me.Bounce(); }
            if (hits > 0 && m.id == "ryusei") me.Bounce();
            if (hits > 0) { stop = MathF.Max(stop, b.stop * (moon > 0 ? 0.6f : 1) * MathF.Min(1.4f, 0.9f + 0.1f * hits)); Emit(new Ev { k = E.Shake, a = b.shake }); if (m.air && !b.slam && m.id != "ryusei") me.Float(); Style(m.id, m.style * (0.55f + 0.15f * MathF.Min(hits, 4)) / MathF.Max(1, m.b.Length * 0.6f)); }
            if (m.id == "otosu") Emit(new Ev { k = E.Ring, p = me.p, a = b.r, i = 1 });
        }
        public void Freed(Foe o) { freed++; Emit(new Ev { k = E.Ferry, p = o.Mid, i = o.kind, j = o.id }); Style("free" + freed, 0.45f * o.k.worth); Charge(0.055f * o.k.worth); if (o.kind == 3) foreach (var q in f) if (!q.Gone) q.Damaged(new Blow { dmg = 999 }, V3.fwd, this); if (hero.hp < hero.max && !over) { hero.hp = MathF.Min(hero.max, hero.hp + (level == 0 ? 6 : 3) * o.k.worth); Emit(new Ev { k = E.Heal, p = o.Mid }); } }

        /// <summary>0 あたらない 1 あたった 2 ぎりぎりでかわした</summary>
        public int HitHero(float dmg, V3 from, V3 d, bool heavy)
        {
            var h = hero; if (over || clear || h.st == Rui.St.Dead || h.st == Rui.St.Down) return 0; if (h.Dodging) { if (h.Early && moon <= 0.4f) { h.Perfect(); moon = MOON; Style("mikiri", 4); Emit(new Ev { k = E.Perfect, p = h.Mid, a = h.yaw }); return 2; } return 0; } if (h.inv > 0) return 0;
            hurts++; h.Hurt(dmg, d, heavy); stop = 0.08f; rank = MathF.Max(0, rank - 1.6f); recent.Clear(); Emit(new Ev { k = E.Hurt, p = h.Mid, q = d, a = dmg, i = heavy ? 1 : 0 }); Emit(new Ev { k = E.Shake, a = heavy ? 0.7f : 0.45f }); return 1;
        }

        // ---- 光の玉と、床の波 ----
        /// <summary>k 0 影の玉、1 もうひとりのルイの矢（まっすぐ。曲がらない）</summary>
        public void Shoot(V3 p, V3 v, float dmg, int k = 0) { foreach (var s in shots) if (!s.on) { s.on = true; s.mine = false; s.k = k; s.p = p; s.v = v; s.t = 0; s.dmg = dmg; s.id = NewId(); Emit(new Ev { k = E.Shot, p = p, i = s.id }); return; } }
        void Shots(float h)
        {
            foreach (var s in shots)
            {
                if (!s.on) continue; s.t += h; if (!s.mine && s.k == 0 && s.t < 0.9f) { float v = s.v.Len; s.v = (s.v * (1 / v) + (hero.Mid - s.p).Unit * (1.3f * h)).Unit * v; } s.p += s.v * (s.mine && moon > 0 ? h / MOONK : h); if (s.t > 4 || room.Shut(s.p)) { End(s); continue; }
                if (s.mine) { for (int j = 0; j < f.Length; j++) { var o = f[j]; if (o.Gone || (o.Mid - s.p).Len > o.k.r + 0.55f) continue; o.Damaged(new Blow { dmg = s.dmg, push = 4, stun = 0.7f, poise = 30, heavy = true }, s.v.Ground.Unit, this); Emit(new Ev { k = E.Hit, p = s.p, q = s.v.Unit, a = s.dmg, i = 1, j = o.id, s = "swat" }); stop = 0.05f; End(s); break; } }
                else if ((hero.Mid - s.p).Len < 0.62f) { int r = HitHero(s.dmg * Power, s.p - s.v, s.v.Ground.Unit, false); if (r == 1) End(s); }
            }
        }
        void End(Shot s) { s.on = false; Emit(new Ev { k = E.ShotEnd, p = s.p, i = s.id }); }
        public void Shock(V3 p, float dmg) { foreach (var q in waves) if (!q.on) { q.on = true; q.done = false; q.p = p; q.r = 0.6f; q.dmg = dmg; Emit(new Ev { k = E.Ring, p = p, a = Wave.MAX }); Emit(new Ev { k = E.Shake, a = 0.4f }); return; } }
        void Rings(float h) { foreach (var q in waves) { if (!q.on) continue; q.r += Wave.V * h; if (q.r > Wave.MAX) { q.on = false; continue; } if (q.done || q.r < 2.3f) continue; var v = (hero.p - q.p).Ground; if (MathF.Abs(v.Len - q.r) < 0.45f && hero.p.y < q.p.y + 0.55f && hero.p.y > q.p.y - 1) { int r = HitHero(q.dmg * Power, q.p, v.Unit, true); if (r != 0) q.done = true; } } }

        // ---- 月の位（0 新月 1 三日月 2 半月 3 満月 4 青月） ----
        public float rank, best; public int top; readonly List<string> recent = new List<string>(); int shown; float calm;
        public int Rank { get { return (int)MathF.Min(4, rank); } }
        /// <summary>ちがう技をまぜるほど上がる。同じ技のくり返しでは、ほとんど上がらない</summary>
        void Style(string id, float v)
        {
            bool go = recent.Count > 0 && recent[recent.Count - 1] == id; int same = go ? -1 : 0; for (int i = 0; i < recent.Count; i++) if (recent[i] == id) same++; if (!go) { recent.Add(id); if (recent.Count > 9) recent.RemoveAt(0); } float k = same <= 0 ? 1 : same == 1 ? 0.55f : same == 2 ? 0.22f : 0.07f; rank = MathF.Min(4.99f, rank + v * k * 0.10f * (1 - 0.19f * Rank)); calm = 1.6f; if (rank > best) best = rank; if (Rank > top) top = Rank; if (Rank != shown) { if (Rank > shown) Emit(new Ev { k = E.Rank, i = Rank }); shown = Rank; }
        }
        void Decay(float h) { calm -= h; if (calm <= 0 && alive > 0) { rank = MathF.Max(0, rank - h * (0.16f + 0.09f * Rank)); shown = Math.Min(shown, Rank); } }
    }
}
