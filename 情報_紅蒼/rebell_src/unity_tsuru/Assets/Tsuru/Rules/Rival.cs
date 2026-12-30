using System;

namespace Tsuru
{
    /// <summary>名なしの渡し守。千鶴と同じ技を、ひと呼吸おそく、深く打ってくる。
    /// 軽い札は、受けられて、返される。大札なら、守りがくずれる。ぎりぎりでかわすと、大きくよろめく。鶴をかまえたら、役で返せる（札くらべ）</summary>
    public sealed class Rival
    {
        public enum St { Scene, Stand, Run, Wind, Atk, Rest, Evade, Fade, Kneel, Rise, Out, Guard, Reel }
        readonly World w; public bool on, fight; public V3 p, vel; public float yaw, hp = 1, max = 1, poise, poiseMax = 190, t, flash, veil; public St st; public string clip = "matsu"; public int n; public float rate = 1, fade = 0.14f; ClipSet.Clip c; public int phase = 1; /// <summary>顔の白い紙。2 ついている 1 口もとが破れた 0 はずれた。glow = 渡すときの、内がわからの光</summary>
        public int mask = 2; public float glow; public V3 home; public float roam = 8;
        string[] plan; int pi, hi; float wind, goWas, goK, yawTo, waitFor, windOf; string last = ""; public bool afloat; V3 from; float rideT, rideD; Rnd rnd = new Rnd(21); int s0, s1, s2; V3 to; bool walking; float walkV; int uke, since, tipU; float ukeT, reel; bool kaesi, turned, crane, broke; Wave[] waves = new Wave[6];
        public struct Wave { public bool on; public V3 p; public float r, v, far, dmg; public bool done; }
        public Rival(World w) { this.w = w; }
        /// <summary>かまえている技（検査の遊び手が見る）と、打つまでの残り</summary>
        public string Plan { get { return plan != null ? plan[0] : ""; } } public float Left { get { return st == St.Wind ? wind - t : 9; } }
        public bool Open { get { return on && fight && st != St.Fade && st != St.Out && st != St.Scene; } }
        public bool Struck(int id) { if (s0 == id || s1 == id || s2 == id) return true; s2 = s1; s1 = s0; s0 = id; return false; }
        public V3 fwd { get { return V3.Dir(yaw); } }
        void Once(string id, float sec, float r = 1) { c = w.clips != null ? w.clips.Get(id) : null; clip = id; n++; rate = r; fade = sec; goWas = 0; }
        void Loop(string id, float r, float sec) { if (clip != id) { clip = id; n++; fade = sec; c = w.clips != null ? w.clips.Get(id) : null; } rate = r; }
        float HitAt(int i) { var H = c != null ? c.ev["hit"] : Js.Null; return H.Count > i ? H[i].Num : 0.3f + 0.12f * i; }
        int Hits { get { var H = c != null ? c.ev["hit"] : Js.Null; return Math.Max(1, H.Count); } }

        public void Show(V3 at, float y) { on = true; fight = false; glow = 0; p = at; yaw = yawTo = y; home = at; st = St.Scene; Once("iki", 0); t = 0; veil = veilTo = 0; vel = V3.zero; walking = afloat = false; rideD = 0; for (int i = 0; i < waves.Length; i++) waves[i].on = false; }
        public void Fight(float life, int ph, float space) { fight = true; hp = max = life * (w.level > 0 ? 1.3f : 1 - 0.12f * Math.Min(3, w.relief)); tipU = 0; phase = ph; poise = 0; roam = space; uke = since = 0; ukeT = 0; kaesi = crane = broke = false; turned = ph < 2; Go(St.Stand); waitFor = 0.8f; w.Emit(new Ev { k = E.Boss, i = 1, s = "watashi", a = max }); }
        public void Stop() { fight = false; st = St.Scene; vel = V3.zero; for (int i = 0; i < waves.Length; i++) waves[i].on = false; }
        public void Pose(string id) { st = St.Scene; walking = false; if (clip != id) Once(id, 0.28f); t = 0; }
        public void WalkTo(V3 g, float v) { st = St.Scene; to = g; walkV = v; walking = true; }
        public void Look(float y) { yawTo = y; }
        public bool Walking { get { return walking || rideD > 0; } }
        public void Halt() { walking = false; rideD = 0; }
        public void Ride(V3 g, float sec) { st = St.Scene; walking = false; afloat = true; from = p; to = g; rideT = 0; rideD = MathF.Max(0.01f, sec); }
        /// <summary>紙になって、折れて、鶴になる（姿は、その場で消える）</summary>
        public void Vanish() { st = St.Scene; walking = false; veilTo = 1; veil = MathF.Max(veil, 0.25f); }
        void Go(St s) { st = s; t = 0; }

        public void Step(float h)
        {
            t += h; ukeT -= h; if (ukeT <= 0 && st != St.Guard) uke = 0; flash = MathF.Max(0, flash - h * 7); var hero = w.hero; var d = (hero.p - p).Ground; float l = d.Len; float face = d.Yaw; if (!fight) { poise = 0; }
            switch (st)
            {
                case St.Scene: veil = Mt.Move(veil, veilTo, h * 1.6f); if (rideD > 0) { rideT += h; float rk = Mt.Sat(rideT / rideD); rk = rk * rk * (3 - 2 * rk); p = V3.Lerp(from, to, rk); vel = V3.zero; if (rideT >= rideD) rideD = 0; } else if (walking) { var g = (to - p).Ground; float gl = g.Len; if (gl < 0.12f) { walking = false; vel = V3.zero; Loop("iki", 1, 0.3f); } else { yawTo = g.Yaw; vel = g * (MathF.Min(walkV, gl / MathF.Max(h, 1e-3f)) / gl); Loop(walkV > 3 ? "hashiri" : walkV > 1.1f ? "aruku" : "aruku2", walkV > 3 ? walkV / 6.2f : walkV > 1.1f ? walkV / 1.35f : walkV / 0.85f, 0.25f); } } else { vel = V3.zero; if (c != null && !c.loop && t >= c.dur && clip != "taoreru") Once("iki", 0.35f); } yaw = Mt.Wrap(Mt.Turn(yaw, yawTo, 4 * h)); break;
                case St.Stand: vel = vel * MathF.Max(0, 1 - 9 * h); Loop("matsu", 1, 0.2f); Face(face, 7, h); if (t > waitFor) Choose(l); break;
                case St.Run: { var g = (to - p).Ground; float gl = g.Len; if (gl < 0.5f || t > 1.5f || plan != null && plan[0] == "c2" && l < 2.6f) { vel = vel * 0.3f; if (plan != null) StartHit(); else { Go(St.Stand); waitFor = 0.25f; } break; } vel = Mt.Damp(vel, g * (7.4f / gl), 0.05f, h); Face(vel.Yaw, 14, h); Loop("hashiri", 1.15f, 0.1f); break; }
                case St.Wind: vel = V3.zero; if (hero.st == Chi.St.Sanko && plan[0] == "yaku") t = MathF.Min(t, wind - 0.06f); Face(face, t < wind * 0.72f ? 9 : 1.2f, h); if (t >= wind) { st = St.Atk; rate = 1; } else if (c != null) rate = MathF.Max(0.02f, (HitAt(0) - 0.05f) / wind); break;
                case St.Atk: Attack(h, face); break;
                case St.Rest: vel = V3.zero; if (t > waitFor) { Go(St.Stand); waitFor = rnd.R(0.1f, 0.5f) * (phase > 1 ? 0.6f : 1); } else if (c != null && t > 0.45f) Loop("matsu", 1, 0.35f); break;
                case St.Evade: { float k = Mt.Sat(t / 0.42f); vel = to * ((1 - k * k) * 13 + 1); if (t > 0.46f) { Go(St.Stand); waitFor = 0.12f; if (rnd.P(0.75f)) Choose(l); } break; }
                case St.Fade: vel = V3.zero; veil = MathF.Min(1, veil + h * 3.4f); if (t > 0.6f) { var q = hero.p + V3.Dir(rnd.R(-3.1f, 3.1f)) * rnd.R(4.5f, 6.5f); for (int i = 0; i < 10 && (w.field.Sd(q.x, q.z) < 0.8f || (q - home).Flat > roam); i++) q = hero.p + V3.Dir(rnd.R(-3.1f, 3.1f)) * rnd.R(4, 6.5f); if ((q - home).Flat > roam || w.field.Sd(q.x, q.z) < 0.5f) q = home; p = q; yaw = (hero.p - p).Yaw; Go(St.Out); w.Emit(new Ev { k = E.Rise, p = p, i = 20 }); } break;
                case St.Out: vel = V3.zero; veil = MathF.Max(0, veil - h * 4); if (t > 0.35f) { Go(St.Stand); waitFor = 0.12f; } break;
                case St.Guard: vel = vel * MathF.Max(0, 1 - 9 * h); Face(face, 12, h); if (kaesi && t > 0.14f) { kaesi = false; uke = 0; plan = new[] { l < 3.6f ? "n4" : "n3" }; pi = 0; windOf = w.level > 0 ? 0.42f : 0.62f; StartHit(); } else if (t > 0.34f) { Go(St.Stand); waitFor = 0.16f; } break;
                case St.Reel: { vel = V3.zero; if (c != null) { float g = c.Go(MathF.Min(t * rate, c.dur)); p += fwd * (g - goWas); goWas = g; } if (t >= reel) Away(-1); break; }
                case St.Kneel: vel = V3.zero; Loop("hiza", 1, 0.12f); if (t > 2.3f) { Once("okiru", 0.15f); Go(St.Rise); } break;
                case St.Rise: if (t > 1.0f) { poise = 0; Away(-1); } break;
            }
            p += vel * h; if (!afloat) { w.field.Push(ref p, 0.34f); p.y = Mt.Damp(p.y, w.field.Height(p), 0.05f, h); } Waves(h);
        }
        float veilTo; public void Veil(float v) { veilTo = v; }
        void Face(float a, float k, float h) { yaw = Mt.Wrap(Mt.Turn(yaw, a, k * h)); }

        /// <summary>とびのいて、間を取る。side = 0 うしろへ、±1 横へ、-1 と 1 は回りこむ向き</summary>
        void Away(float side) { var d = (p - w.hero.p).Ground.Unit; if ((p + d * 3 - home).Flat > roam || w.field.Sd((p + d * 3).x, (p + d * 3).z) < 0.6f) d = ((home - p).Ground.Unit + new V3(d.z, 0, -d.x) * 0.5f).Unit; else d = (d + new V3(d.z, 0, -d.x) * (rnd.R(-0.5f, 0.5f))).Unit; to = d; plan = null; kaesi = false; uke = 0; Once("kawashi", 0.05f); yaw = yawTo = d.Yaw; Go(St.Evade); w.Emit(new Ev { k = E.Dodge, p = p, a = yaw, i = 1 }); }
        /// <summary>くずれて、よろめく</summary>
        void Stagger(float sec) { plan = null; kaesi = false; uke = 0; crane = false; reel = sec; Once("yoromeki", 0.05f); if (c != null) rate = Mt.Clamp(c.dur / sec, 0.55f, 1.1f); Go(St.Reel); }
        /// <summary>軽い札を、札で受ける</summary>
        void Uke(Blow b, V3 d)
        {
            uke++; ukeT = 1.4f; hp = MathF.Max(1, hp - b.dmg * (w.level > 0 ? 0.06f : 0.16f)); vel = d * 2.6f; yaw = yawTo = (-d).Yaw; Once(uke % 2 == 0 ? "ukeru2" : "ukeru", 0.03f); Go(St.Guard); var H = w.hero; H.comboT = MathF.Max(H.comboT, 2.4f); w.stop = MathF.Max(w.stop, 0.035f);
            w.Emit(new Ev { k = E.Block, p = p + V3.up * 1.22f - d * 0.45f, a = d.Yaw, b = uke, i = 20 }); w.Emit(new Ev { k = E.Boss, i = 2, a = hp / max }); if (uke == 2) { w.dir.Koe("uke"); if (w.level == 0 && tipU++ < 2) w.Emit(new Ev { k = E.Tip, s = "kuzusu" }); } if (uke >= (w.level > 0 ? 4 : 7 + w.relief)) kaesi = true;
        }
        /// <summary>打った札を、ぎりぎりでかわされた</summary>
        void Seen() { if (st != St.Atk && st != St.Rest && st != St.Wind && st != St.Stand) return; Stagger(w.level > 0 ? 1.45f : 1.75f); w.dir.Koe("mikiri"); }
        /// <summary>鶴をかまえたところへ、千鶴の役がとどいた：札くらべ。2 枚の役なら、ひざをつく</summary>
        public bool Clash(int n)
        {
            if (!fight || plan == null || plan[0] != "yaku" || !(st == St.Wind || st == St.Atk && t - wind < 0.45f)) return false; var m = (w.hero.p + p) * 0.5f + V3.up * 1.2f; w.slow = MathF.Max(w.slow, 0.9f); w.slowK = 0.2f; w.stop = 0.14f; w.hero.inv = MathF.Max(w.hero.inv, 1.2f); w.Emit(new Ev { k = E.Clash, p = m, a = (p - w.hero.p).Yaw, i = n }); w.Emit(new Ev { k = E.Shake, a = 0.9f }); flash = 1; hp = MathF.Max(1, hp - (n > 2 ? 210 : 45 * n)); w.Emit(new Ev { k = E.Boss, i = 2, a = hp / max }); w.Emit(new Ev { k = E.Tip, s = "" }); w.dir.Koe("aiuti", true); if (n >= 2) { plan = null; crane = false; poise = 0; Go(St.Kneel); } else Stagger(1.7f); return true;
        }
        /// <summary>半分をきったら、本気になる。消えて、はなれた所から、鶴をかまえる。千鶴に札が無ければ、一枚貸す</summary>
        void Turn() { turned = true; plan = null; kaesi = false; poise = 0; crane = true; Once("kakusu", 0.2f); Go(St.Fade); w.slow = MathF.Max(w.slow, 0.5f); w.slowK = 0.35f; }

        void Choose(float l)
        {
            if (crane) { crane = false; since = 0; var H = w.hero; if (H.cards == 0) { H.cards = 1; H.gauge = 0; w.Emit(new Ev { k = E.Card, i = 1, p = H.p }); w.dir.Koe("kasu", true); } else w.dir.Koe("yaku", true); last = "crane"; pi = 0; plan = new[] { "yaku" }; windOf = 2.3f; w.slow = MathF.Max(w.slow, 0.6f); w.slowK = 0.4f; StartHit(); if (w.level == 0) w.Emit(new Ev { k = E.Tip, s = "kaesu" }); return; }
            var hero = w.hero; if (hero.st == Chi.St.Dead || hero.st == Chi.St.Scene) { waitFor = t + 0.5f; return; } string[] L = phase == 1 ? new[] { "ogi", "tobi", "moon", "flurry" } : new[] { "ogi", "tobi", "moon", "flurry", "fade", "ogi2", "ogi2" }; since++; string id = last; for (int i = 0; i < 6 && id == last; i++) id = L[rnd.I(L.Length)]; if (id == "moon" && l > 6.5f) id = "tobi"; if (id == "ogi" && l > 7) id = "flurry"; if (phase > 1 && turned && since > 3 && hero.cards > 0 && rnd.P(0.6f)) { id = "crane"; since = 0; } last = id; pi = 0;
            switch (id) { case "ogi": plan = new[] { "n1", "n2", "n3" }; windOf = 0.62f; break; case "ogi2": plan = new[] { "n1", "n2", "n3", "n4", "n5" }; windOf = 0.5f; break; case "tobi": plan = new[] { "c2" }; windOf = 0.55f; break; case "moon": plan = new[] { "c4" }; windOf = 0.95f; break; case "flurry": plan = new[] { "c3" }; windOf = 0.80f; break; case "crane": plan = new[] { "yaku" }; windOf = 1.5f; break; default: plan = null; Once("kakusu", 0.2f); Go(St.Fade); return; }
            if (w.level > 0) windOf *= 0.8f; else windOf *= 1 + 0.1f * Math.Min(3, w.relief); if (turned && phase > 1 && id != "crane") windOf *= 0.88f; float need = plan[0] == "c2" ? 2.2f : plan[0] == "n1" ? 3.6f : 99; if (l > need) { to = hero.p + (p - hero.p).Ground.Unit * (need - 0.6f); Go(St.Run); } else StartHit();
        }
        void StartHit()
        {
            string id = plan[pi]; Once(id, 0.10f); hi = 0; Go(St.Wind); wind = pi == 0 ? windOf : id == "n3" || id == "n5" ? 0.42f : 0.26f; if (w.level > 0) wind *= 0.85f; if (id == "n4" && plan.Length == 1) w.Emit(new Ev { k = E.Mark, p = p, a = yaw, b = 3.9f, c = wind, i = -1, j = 0 }); var hero = w.hero; float l = (hero.p - p).Flat; float go = c != null && c.goZ.Length > 0 ? c.Go(9) : 0; goK = go < 0.05f ? 0 : Mt.Clamp((l - 1.5f) / go, 0.2f, 2.0f); w.Emit(new Ev { k = E.Glint, p = p + V3.up * 1.2f, i = -1, j = 20, a = wind }); float y = (hero.p - p).Yaw; if (id == "yaku") w.Emit(new Ev { k = E.Mark, p = p, a = y, b = 22, c = wind + 0.24f, i = -1, j = 1 }); else if (id == "c4") w.Emit(new Ev { k = E.Mark, p = p, a = y, b = 8.5f, c = wind, i = -1, j = 0 }); else if (id == "n3") w.Emit(new Ev { k = E.Mark, p = p, a = y, b = 9, c = wind, i = -1, j = 1 });
        }
        void Attack(float h, float face)
        {
            // 動きの時刻は、構えのあいだ rate でおそくしている。ここからは、ふつうの速さ
            float ct = HitAt(0) - 0.05f + (t - wind); if (c != null) { float g = c.Go(MathF.Min(ct, c.dur)); p += fwd * ((g - goWas) * goK); goWas = g; } while (hi < Hits && ct >= HitAt(hi)) { Blow(clip, hi); hi++; if (st != St.Atk) return; }
            float end = c != null ? (pi < plan.Length - 1 ? c.Ev("can", c.dur) : c.dur) : 0.6f; if (ct >= end) { pi++; if (pi < plan.Length) StartHit(); else { Go(St.Rest); broke = false; waitFor = plan.Length > 3 ? 1.7f : plan[0] == "c3" || plan[0] == "c4" ? 1.45f : 1.15f; if (phase > 1) waitFor *= 0.85f; } }
        }
        void Blow(string id, int i)
        {
            var hero = w.hero; var d = (hero.p - p).Ground; float l = d.Len, off = MathF.Abs(Mt.Wrap(d.Yaw - yaw)); float R = 0, half = 1, dmg = 10; switch (id)
            {
                case "n1": case "n2": R = 4.0f; half = 0.95f; dmg = 9; break;
                case "n3": { w.Emit(new Ev { k = E.Line, p = p, a = yaw, b = 9, c = 0.2f, i = 1, j = 2, q = new V3(0, 0.9f, 0), s = "swish" }); var f = fwd; float a = V3.Dot(d, f), b = MathF.Abs(d.x * f.z - d.z * f.x); if (a > 0 && a < 9.2f && b < 1.1f) Hit(12, f); return; }
                case "n4": R = 3.6f; half = 3.2f; dmg = 9; break;
                case "n5": R = 5.2f; half = 0.95f; dmg = 15; break;
                case "c2": R = 3.4f; half = 0.7f; dmg = 14; break;
                case "c3": { float y = d.Yaw + (i % 2 == 0 ? 0.10f : -0.10f) * (i == 6 ? 0 : 1); var a = p + V3.up * 1.25f + fwd * 0.5f; var q = V3.Dir(y); q.y = (hero.p.y + 1.0f - a.y) / MathF.Max(l, 1.5f); w.Shoot(2, a, q.Unit * 12.5f, 7, 2.2f, 0.28f); if (phase > 1 && i % 2 == 0) w.Shoot(2, a, (V3.Dir(y + 0.35f)).Unit * 11, 7, 2.0f, 0.28f); w.Emit(new Ev { k = E.Fan, p = p, a = yaw, b = 1.2f, c = 0.1f, i = 1, j = 2, q = new V3(0.3f, 0, 0), s = "swish" }); return; }
                case "c4": for (int k = 0; k < waves.Length; k++) if (!waves[k].on) { waves[k] = new Wave { on = true, p = p, r = 0.6f, v = 7.6f + i * 0.9f, far = 9.0f, dmg = 11 }; w.Emit(new Ev { k = E.Ring, p = p, a = yaw, b = 9.0f, c = 9.0f / (7.6f + i * 0.9f), i = 16, j = 2, s = "moon" }); break; } return;
                case "yaku": { w.Emit(new Ev { k = E.Crane, p = p, a = yaw, b = 22, c = 0.7f, i = 1, j = 2 }); var f = fwd; float a = V3.Dot(d, f), b = MathF.Abs(d.x * f.z - d.z * f.x); if (a > 0 && a < 22 && b < 1.6f) Hit(20, f); return; }
            }
            w.Emit(new Ev { k = half > 3 ? E.Ring : E.Fan, p = p, a = yaw, b = R, c = 0.13f, i = 5, j = 2, q = new V3(half, 0, 0), s = "swish" }); if (l < R + 0.3f && off < half + 0.2f / MathF.Max(l, 0.4f)) Hit(dmg, d.Unit);
        }
        void Hit(float dmg, V3 d) { int r = w.HitHero(dmg * w.Soft, p, d); if (r == 2) Seen(); else if (r == 1) w.dir.Koe("ate"); }
        void Waves(float h) { var hero = w.hero; for (int i = 0; i < waves.Length; i++) { if (!waves[i].on) continue; ref var v = ref waves[i]; v.r += v.v * h; float l = (hero.p - v.p).Flat; if (!v.done && MathF.Abs(l - v.r) < 0.42f) { int r = w.HitHero(v.dmg * w.Soft, v.p, (hero.p - v.p).Ground.Unit); if (r != 0 || hero.Dodging) v.done = true; if (r == 2) Seen(); else if (r == 1) w.dir.Koe("ate"); } if (v.r > v.far) v.on = false; } }

        public void Damaged(Blow b, V3 d)
        {
            if (!Open || !on || st == St.Evade && t < 0.3f) return; var hero = w.hero; bool sp = b.from == 3, up = st == St.Stand || st == St.Run || st == St.Guard;
            if (up && !sp)
            {
                if ((b.big || b.heavy) && broke || st != St.Guard && rnd.P(phase > 1 ? 0.16f : 0.08f)) { to = (new V3(d.z, 0, -d.x) * (rnd.P(0.5f) ? 1 : -1) + d * 0.4f).Unit; Once("kawashi", 0.04f); yaw = yawTo = to.Yaw; Go(St.Evade); w.Emit(new Ev { k = E.Dodge, p = p, a = yaw, i = 1 }); return; }
                if (!b.big && !b.heavy) { Uke(b, d); return; } broke = true; Stagger(w.level > 0 ? 1.05f : 1.3f); w.stop = MathF.Max(w.stop, 0.10f); w.Emit(new Ev { k = E.Break, p = p + V3.up * 1.2f, a = d.Yaw, i = 20 }); w.Emit(new Ev { k = E.Shake, a = 0.4f }); w.dir.Koe("kuzure"); if (tipU < 9) { tipU = 9; w.Emit(new Ev { k = E.Tip, s = "" }); }
            }
            float m = st == St.Kneel ? 1.3f : st == St.Reel ? 1.15f : st == St.Rest || st == St.Rise ? 1.0f : 0.5f; hp -= b.dmg * m; flash = 1; hero.combo++; hero.comboT = 3.2f; if (hero.combo > hero.bestCombo) hero.bestCombo = hero.combo; hero.Gain(b.dmg * 0.055f); w.Emit(new Ev { k = E.Hit, p = p + V3.up * 1.1f, a = d.Yaw, b = b.dmg * m, i = 20 }); w.Emit(new Ev { k = E.Boss, i = 2, a = MathF.Max(0, hp) / max });
            if (hp <= 0) { hp = 0; Stop(); Once("yoromeki", 0.05f); t = 0; w.slow = MathF.Max(w.slow, 0.9f); w.stop = 0.16f; w.Emit(new Ev { k = E.Boss, i = 3, s = "watashi" }); return; }
            if (!turned && hp <= max * 0.5f) { Turn(); return; }
            if (st != St.Kneel) { poise += b.dmg * (b.heavy ? 1.5f : 1) * (st == St.Rest ? 1.2f : 0.8f); if (poise >= poiseMax) { poise = 0; w.stop = 0.12f; Go(St.Kneel); w.Emit(new Ev { k = E.Break, p = p + V3.up, a = d.Yaw, i = 20 }); w.Emit(new Ev { k = E.Shake, a = 0.5f }); } }
        }
    }
}
