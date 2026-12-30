using System;

namespace Tsuru
{
    /// <summary>留守居。城を守れと言われたまま、主を待ちつづける大きな影。持っている名の数が、そのまま命になっている</summary>
    public sealed class Rusui
    {
        public sealed class Hand { public int side; public V3 p, to; public float t, wind, hurt; public int st; public float flash; public int s0, s1; public float z; public bool done; }      // st 0 うく 1 ねらう 2 落ちる 3 床にある 4 もどる 5 はらう構え 6 はらう 7 くずれ
        public struct Zone { public bool on; public int k; public V3 p; public float yaw, r, len, t, wind, life, tick; public bool hit; }      // k 0 円（名を呼ぶ） 1 すじ（墨） 2 火の道
        readonly World w; public bool on, fight; public V3 o; public float hp, max, slump, lean, t, flash, fire; public int phase = 1; public readonly Hand[] hand = { new Hand { side = -1 }, new Hand { side = 1 } }; public readonly Zone[] zone = new Zone[12]; float next, strain; string last = ""; Rnd rnd = new Rnd(33); int startCount, target, bs0, bs1; public int plates = 12; public float half = 10.5f, deep = 8.5f; public string talk = "";
        int horde; public float brush; public V3 brushAt;
        public Rusui(World w) { this.w = w; }
        public V3 Focus { get { return slump > 0 ? o + new V3(0, 0, deep - 1.6f) : o + new V3(0, 0, deep + 2); } }
        /// <summary>くずれているときの、胸の札のある所</summary>
        public V3 Chest { get { return o + new V3(0, 0, deep - 0.9f); } }
        public void Show(V3 at) { on = true; fight = false; o = at; phase = 1; plates = 12; slump = 0; lean = 0; strain = 0; fire = 0; foreach (var h in hand) { h.st = 0; h.t = 0; h.p = Rest(h); h.hurt = 0; } for (int i = 0; i < zone.Length; i++) zone[i].on = false; }
        float from = 1;
        /// <summary>むれの霊を渡して、数えられる所まで。留守居の持つ名のぶんは、のこしておく</summary>
        public int Room { get { return target - 1 - (int)((target - startCount) * 0.6f * hp / (max * from)); } }
        /// <summary>to = たおしたときの、渡した数。at = 残りの割合（とちゅうの関門から始めるとき）</summary>
        public void Fight(float life, int to, float at = 1) { if (w.level == 0 && w.relief > 0 && w.bossAt > 0) at = MathF.Min(at, MathF.Max(w.bossAt, at > 0.66f ? 0.72f : at > 0.33f ? 0.39f : 0.08f)); w.bossAt = 0; longT = 0; fight = true; max = life * (w.level > 0 ? 1.25f : 1); hp = max * at; from = at; phase = at > 0.66f ? 1 : at > 0.33f ? 2 : 3; plates = (int)MathF.Ceiling(at * 12); startCount = w.count; target = to; next = 1.2f; t = 0; horde = 0; w.Emit(new Ev { k = E.Boss, i = 1, s = "rusui", a = max }); if (at < 1) w.Emit(new Ev { k = E.Boss, i = 2, a = at }); }
        public void Stop() { fight = false; for (int i = 0; i < zone.Length; i++) zone[i].on = false; foreach (var h in hand) if (h.st != 0) { h.st = 4; h.t = 0; } slump = 0; fire = 0; }
        V3 Rest(Hand h) { return o + new V3(h.side * 5.2f, 2.6f, deep + 0.8f); }
        // 長引いたときの助け（ふつうの難しさだけ）。40 秒をすぎると、手が床にある間が少しずつのび、手への打ちこみも効くようになる
        float longT; float Tired { get { return w.level > 0 ? 0 : Mt.Sat((longT - 40) / 50); } }
        float K { get { return (w.level > 0 ? 0.8f : 1 + 0.08f * Math.Min(3, w.relief)) * (phase == 3 ? 0.86f : 1); } }

        public void Step(float h)
        {
            t += h; flash = MathF.Max(0, flash - h * 6); var hero = w.hero; brush = MathF.Max(0, brush - h); foreach (var q in hand) Move(q, h); Zones(h); lean = Mt.Damp(lean, slump > 0 ? 1 : 0, 0.18f, h); if (!fight) return; if (slump > 0) { slump -= h; if (slump <= 0) { next = 0.9f; w.Emit(new Ev { k = E.Snd, s = "rusui_rise" }); } return; }
            longT += h; next -= h; if (next <= 0 && hero.st != Chi.St.Scene && hero.st != Chi.St.Dead) Choose(); if (w.crowd.alive < (phase == 1 ? 9 : phase == 2 ? 14 : 16) && horde > 0) { horde--; var q = o + new V3(rnd.R(-half, half), 0, rnd.R(-deep, deep * 0.5f)); if ((q - hero.p).Flat > 3) w.crowd.Add(rnd.P(0.72f) ? 0 : rnd.P(0.6f) ? 1 : 3, q, (hero.p - q).Yaw, 90); }
        }
        void Choose()
        {
            string[] L = phase == 1 ? new[] { "slam", "sweep", "slam2" } : phase == 2 ? new[] { "slam2", "sweep", "ink", "call", "slam3" } : new[] { "slam3", "sweep2", "ink", "call", "fire", "slam2" }; string id = last; for (int i = 0; i < 6 && id == last; i++) id = L[rnd.I(L.Length)]; last = id; float k = K; var hero = w.hero; switch (id)
            {
                case "slam": Slam(hand[hero.p.x < o.x ? 0 : 1], 1.35f * k); next = 3.1f * k; break;
                case "slam2": Slam(hand[0], 1.25f * k); Slam(hand[1], 1.95f * k); next = 3.9f * k; break;
                case "slam3": Slam(hand[0], 1.1f * k); Slam(hand[1], 1.65f * k); again = 2.2f * k; next = 4.6f * k; break;
                case "sweep": Sweeping(hand[rnd.I(2)], hero.p.z, 1.15f * k); next = 3.0f * k; break;
                case "sweep2": Sweeping(hand[0], hero.p.z, 1.05f * k); Sweeping(hand[1], Mt.Clamp(hero.p.z + (hero.p.z > o.z ? -3.4f : 3.4f), o.z - deep + 1, o.z + deep - 2), 1.75f * k); next = 3.8f * k; break;
                case "ink": { int n = phase == 2 ? 3 : 4; for (int i = 0; i < n; i++) { float a = rnd.R(-0.5f, 0.5f) + (i % 2 == 0 ? 0 : 1.57f); Add(1, hero.p + new V3(rnd.R(-2.5f, 2.5f), 0, rnd.R(-2.5f, 2.5f)) * (i == 0 ? 0.1f : 1), a, 0.95f, 30, (1.05f + 0.22f * i) * k, 0.25f); } brush = 1.6f; brushAt = hero.p; next = 2.9f * k; w.Emit(new Ev { k = E.Snd, s = "brush" }); break; }
                case "call": for (int i = 0; i < 3; i++) Add(0, hero.p + (i == 0 ? V3.zero : V3.Dir(rnd.R(-3, 3)) * rnd.R(2.6f, 4)), 0, 2.5f, 0, (1.75f + 0.4f * i) * k, 0.1f); next = 3.2f * k; w.Emit(new Ev { k = E.Voice, s = "nawa" }); break;
                case "fire": { int g = rnd.I(3); for (int i = 0; i < 6; i++) if (i % 3 != g) Add(2, new V3(o.x - half + (i + 0.5f) * half / 3, 0, o.z), 0, half / 6 - 0.1f, deep * 2 + 2, 1.5f * k, 4.2f); next = 3.4f * k; w.Emit(new Ev { k = E.Snd, s = "fire" }); break; }
            }
            if (horde <= 0 && w.crowd.alive < (phase == 1 ? 5 : 8)) horde = phase == 1 ? 12 : 18;
        }
        float again;
        void Slam(Hand h, float wind) { if (h.st != 0 && h.st != 4) return; h.st = 1; h.t = 0; h.wind = wind; h.done = false; h.to = w.hero.p; w.Emit(new Ev { k = E.Mark, p = h.to, b = 2.7f, c = wind, i = 100 + (h.side + 1) / 2, j = 3 }); }
        void Sweeping(Hand h, float z, float wind) { if (h.st != 0 && h.st != 4) return; h.st = 5; h.t = 0; h.wind = wind; h.done = false; h.z = Mt.Clamp(z, o.z - deep + 1.2f, o.z + deep - 1.6f); w.Emit(new Ev { k = E.Mark, p = new V3(o.x + h.side * half, 0, h.z), a = h.side > 0 ? -1.5708f : 1.5708f, b = half * 2, c = wind, i = 100 + (h.side + 1) / 2, j = 4 }); }
        void Add(int k, V3 p, float yaw, float r, float len, float wind, float life) { for (int i = 0; i < zone.Length; i++) { if (zone[i].on) continue; zone[i] = new Zone { on = true, k = k, p = p, yaw = yaw, r = r, len = len, wind = wind, life = life }; w.Emit(new Ev { k = k == 0 ? E.Call : E.Mark, p = p, a = k == 0 ? r : yaw, b = k == 0 ? wind : len, c = wind, i = 200 + i, j = k == 1 ? 5 : 6, q = new V3(r, 0, 0) }); return; } }

        void Move(Hand h, float d)
        {
            var hero = w.hero; h.t += d; h.flash = MathF.Max(0, h.flash - d * 7); if (again > 0 && h.side < 0) { again -= d; if (again <= 0) Slam(h.st == 0 || h.st == 4 ? h : hand[1], 1.0f * K); } switch (h.st)
            {
                case 0: { var g = Rest(h) + new V3(0, MathF.Sin(t * 1.3f + h.side) * 0.25f, 0); h.p = Mt.Damp(h.p, g, 0.25f, d); break; }
                case 1: { float u = h.t / h.wind; if (u < 0.66f) h.to = Mt.Damp(h.to, hero.p, 0.06f, d); h.to.x = Mt.Clamp(h.to.x, o.x - half, o.x + half); h.to.z = Mt.Clamp(h.to.z, o.z - deep, o.z + deep - 1); w.markAt[(h.side + 1) / 2] = h.to; h.p = Mt.Damp(h.p, h.to + V3.up * (4.6f + 0.8f * u), 0.12f, d); if (h.t >= h.wind) { h.st = 2; h.t = 0; } break; }
                case 2: { float u = Mt.Sat(h.t / 0.11f); h.p = V3.Lerp(h.to + V3.up * 5.4f, h.to, u * u); if (u >= 1) { h.st = 3; h.t = 0; h.hurt = 0; w.Emit(new Ev { k = E.Slam, p = h.to, a = 2.7f }); w.Emit(new Ev { k = E.Shake, a = 0.9f }); if ((hero.p - h.to).Flat < 2.75f) w.HitHero(18 * w.Soft, h.to, (hero.p - h.to).Ground.Unit); foreach (var f in w.crowd.f) if (f.on && !f.dying && (f.p - h.to).Flat < 2.9f) w.crowd.Damaged(f, new Blow { dmg = 60, push = 6, lift = 6, stun = 0.5f, heavy = true, from = 4 }, (f.p - h.to).Ground.Unit); } break; }
                case 3: if (h.t > (phase == 3 ? 1.35f : 1.75f) + 0.55f * Tired + (w.level > 0 ? 0 : 0.18f * Math.Min(3, w.relief))) { h.st = 4; h.t = 0; } break;
                case 4: h.p = Mt.Damp(h.p, Rest(h), 0.16f, d); if (h.t > 0.7f) h.st = 0; break;
                case 5: h.p = Mt.Damp(h.p, new V3(o.x + h.side * (half + 0.8f), 0.6f, h.z), 0.12f, d); if (h.t >= h.wind) { h.st = 6; h.t = 0; w.Emit(new Ev { k = E.Swipe, p = h.p, a = 0, b = half * 2, i = 100 }); } break;
                case 6: { float u = Mt.Sat(h.t / 0.72f), x = o.x + h.side * (half + 0.8f) * (1 - 2 * (u * u * (3 - 2 * u))); h.p = new V3(x, 0.3f, h.z); if (!h.done && MathF.Abs(hero.p.x - x) < 1.5f && MathF.Abs(hero.p.z - h.z) < 1.9f) { int r = w.HitHero(16 * w.Soft, h.p, new V3(-h.side, 0, 0)); if (r != 0 || hero.Dodging) h.done = true; } foreach (var f in w.crowd.f) if (f.on && !f.dying && MathF.Abs(f.p.x - x) < 1.4f && MathF.Abs(f.p.z - h.z) < 1.8f) w.crowd.Damaged(f, new Blow { dmg = 60, push = 9, lift = 6, stun = 0.5f, heavy = true, from = 4 }, new V3(-h.side, 0, 0)); if (u >= 1) { h.st = 3; h.t = 0.4f; h.hurt = 0; h.to = h.p; } break; }
                case 7: h.p = Mt.Damp(h.p, o + new V3(h.side * 4.2f, 0, deep - 2.2f), 0.1f, d); if (slump <= 0) { h.st = 4; h.t = 0; } break;
            }
        }
        void Zones(float h)
        {
            var hero = w.hero; fire = 0; for (int i = 0; i < zone.Length; i++)
            {
                if (!zone[i].on) continue; ref var z = ref zone[i]; z.t += h; if (z.t < z.wind) continue; float a = z.t - z.wind; bool inside; if (z.k == 0) inside = (hero.p - z.p).Flat < z.r; else { var f = V3.Dir(z.yaw); var v = hero.p - z.p; inside = MathF.Abs(v.x * f.z - v.z * f.x) < z.r + 0.2f; } if (z.k == 2) fire = 1; if (!z.hit && z.k != 2) { z.hit = true; if (z.k == 0) { w.Emit(new Ev { k = E.Called, p = z.p, a = z.r, i = 200 + i }); if (inside && !hero.Dodging && hero.st != Chi.St.Dead) w.NameTaken(z.p); } else { w.Emit(new Ev { k = E.Stroke, p = z.p, a = z.yaw, b = z.r }); if (inside) w.HitHero(14 * w.Soft, z.p, V3.zero); foreach (var e in w.crowd.f) if (e.on && !e.dying) { var f = V3.Dir(z.yaw); var v = e.p - z.p; if (MathF.Abs(v.x * f.z - v.z * f.x) < z.r) w.crowd.Damaged(e, new Blow { dmg = 60, push = 4, lift = 6, stun = 0.5f, heavy = true, from = 4 }, f); } } }
                if (z.k == 2) { z.tick -= h; if (inside && z.tick <= 0) { z.tick = 0.55f; w.HitHero(6 * w.Soft, hero.p, V3.zero); } } if (a > z.life) z.on = false;
            }
        }

        public delegate void Tgt(V3 p, float r);
        public void Aims(Tgt _, ref float best, ref V3 at, ref float r, V3 p, V3 d, float far, float cone) { if (!fight) return; if (slump > 0) World.Pick(Chest, 1.6f, ref best, ref at, ref r, p, d, far + 6, cone + 1.2f); foreach (var h in hand) if (h.st == 3) World.Pick(h.p, 1.1f, ref best, ref at, ref r, p, d, far, cone); }
        /// <summary>なぎ払いが、手や胸にあたったか</summary>
        public int Sweep(ref Tsuru.Sweep s, float r)
        {
            if (!fight) return 0; int n = 0; foreach (var h in hand) { if (h.st != 3 || h.s0 == s.id || h.s1 == s.id) continue; if (!Reach(ref s, h.p, 1.2f, r)) continue; h.s1 = h.s0; h.s0 = s.id; h.flash = 1; n++; Hurt(s.b.dmg * (0.55f + 0.35f * Tired), h.p + V3.up * 0.6f, s.yaw); h.hurt += s.b.dmg * (s.b.heavy ? 1.3f : 1); strain += s.b.dmg * (s.b.heavy ? 1.3f : 1); if (strain >= 190 && slump <= 0 && fight) Slump(); }
            if (slump > 0 && bs0 != s.id && bs1 != s.id && Reach(ref s, Chest, 1.8f, r)) { bs1 = bs0; bs0 = s.id; n++; flash = 1; Hurt(s.b.dmg * 1.25f, Chest + V3.up * 1.6f, s.yaw); } return n;
        }
        static bool Reach(ref Tsuru.Sweep s, V3 q, float qr, float r) { var v = (q - s.o).Ground; float l = v.Len; if (s.s == Tsuru.Move.S.Line || s.s == Tsuru.Move.S.Slab) { var f = V3.Dir(s.yaw); float a = V3.Dot(v, f), b = MathF.Abs(v.x * f.z - v.z * f.x); return s.s == Tsuru.Move.S.Line ? a > -0.5f && a < r + qr && b < s.w + qr : MathF.Abs(a) < s.r + qr && b < s.w * 0.5f + qr; } if (l > r + qr) return false; return s.half > 3.1f || l < qr + 0.6f || MathF.Abs(Mt.Wrap(v.Yaw - s.yaw)) < s.half + MathF.Atan2(qr, l); }
        void Slump() { strain = 0; slump = 6.5f; w.stop = 0.14f; foreach (var h in hand) { h.st = 7; h.t = 0; } w.Emit(new Ev { k = E.Break, p = Chest + V3.up * 2, i = 30 }); w.Emit(new Ev { k = E.Shake, a = 1 }); }
        public void Sanko(float dmg) { if (!fight) return; Hurt(dmg, Chest + V3.up * 2, 0); strain += 120; if (strain >= 190 && slump <= 0 && fight) Slump(); }
        void Hurt(float dmg, V3 at, float yaw)
        {
            if (!fight) return; float was = hp; hp = MathF.Max(0, hp - dmg); var hero = w.hero; hero.combo++; hero.comboT = 3.2f; if (hero.combo > hero.bestCombo) hero.bestCombo = hero.combo; hero.Gain(dmg * 0.045f); w.Emit(new Ev { k = E.Hit, p = at, a = yaw, b = dmg, i = 30 }); w.Emit(new Ev { k = E.Boss, i = 2, a = hp / max });
            int left = (int)MathF.Ceiling(hp / max * 12); while (plates > left) { plates--; w.Emit(new Ev { k = E.Plate, p = Chest + new V3((plates % 4 - 1.5f) * 1.3f, 2.4f + plates / 4 * 0.5f, 0), i = plates }); } int want = startCount + (int)((target - startCount) * (1 - hp / (max * from))); if (hp > 0) want = Math.Min(want, target - 1); if (want > w.count) { w.count = want; w.Emit(new Ev { k = E.Count, i = want, p = at, j = 30 }); }
            int ph = hp > max * 0.66f ? 1 : hp > max * 0.33f ? 2 : 3; if (ph != phase && hp > 0) { phase = ph; longT = 0; slump = 0; foreach (var q in hand) { q.st = 4; q.t = 0; } next = 2.6f; strain = 0; w.Emit(new Ev { k = E.Boss, i = 4, j = ph, s = "rusui" }); }
            if (hp <= 0) { w.stop = 0.2f; w.slow = 1.2f; Stop(); w.crowd.FerryAll(-1); w.Emit(new Ev { k = E.Boss, i = 3, s = "rusui" }); }
        }
    }
}
