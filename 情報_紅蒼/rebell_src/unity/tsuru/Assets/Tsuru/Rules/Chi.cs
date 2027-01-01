using System;

namespace Tsuru
{
    /// <summary>花小路 千鶴。走る・札の連撃・大札・身かわし・役</summary>
    public sealed class Chi
    {
        public enum St { Free, Atk, Dodge, Hurt, Down, Yaku, Sanko, Dead, Scene }
        readonly World w; public V3 p, vel; public float yaw, hp = 100, max = 100; public St st; public float t;
        /// <summary>流す動き。n が増えたら新しく始める。rate は回りつづける動きの速さ</summary>
        public string clip = "matsu"; public int n; public float rate = 1, fade = 0.14f; ClipSet.Clip c;
        public int step; public float inv, slowed, sprint, after; float goWas, goK = 1, yawTo, bufT, still, heat; int buf, hitI; Move mv; V3 dodgeDir; bool shown; public int combo; public float comboT; public int bestCombo;
        /// <summary>花札。1 松に鶴、2 芒に月、3 桜に幕</summary>
        public int cards, koi; public float gauge; public bool shield { get { return cards >= 3; } }
        public bool armed = true, calm; public float face = 0; V3 goal, from; bool walking; float walkV, rideT, rideD, foot; /// <summary>舟の上など、歩ける面の外に置いている</summary>
        public bool afloat;
        public Chi(World w) { this.w = w; }
        public V3 fwd { get { return V3.Dir(yaw); } }
        public V3 Mid { get { return new V3(p.x, p.y + 1.0f, p.z); } }
        public bool Busy { get { return st != St.Free; } }

        public void Once(string id, float sec = -1) { c = w.clips != null ? w.clips.Get(id) : null; clip = id; n++; rate = 1; fade = sec >= 0 ? sec : c != null ? c.Ev("fade", 0.07f) : 0.07f; goWas = 0; }
        void Loop(string id, float r, float sec) { if (clip != id) { clip = id; n++; fade = sec; c = w.clips != null ? w.clips.Get(id) : null; } rate = r; }
        float Dur { get { return c != null ? c.dur : 0.6f; } }
        float Can { get { return c != null ? c.Ev("can", c.dur) : 0.4f; } }
        public float Need { get { return cards == 0 ? 24 : cards == 1 ? 32 : 40; } }
        public float Mul { get { return 1 + 0.25f * cards + 0.25f * koi; } }

        /// <summary>霊を渡して、花札の力をためる</summary>
        public void Gain(float v)
        {
            if (!armed) return; gauge += v * w.gain; if (gauge < Need) return; gauge = 0; if (cards < 3) { cards++; w.Emit(new Ev { k = E.Card, i = cards, p = p }); } else if (koi < 4) { koi++; w.Emit(new Ev { k = E.Card, i = 3, j = koi, p = p }); }
        }

        public void Step(float h, in Cmd cm)
        {
            t += h; inv = MathF.Max(0, inv - h); slowed = MathF.Max(0, slowed - h); after = MathF.Max(0, after - h); heat = MathF.Max(0, heat - h * 1.4f); comboT -= h; if (comboT <= 0 && combo > 0) { w.Emit(new Ev { k = E.Combo, i = 0, j = combo }); combo = 0; }
            bufT -= h; if (bufT <= 0) buf = 0; int pr = cm.press & (Cmd.LIGHT | Cmd.HEAVY | Cmd.DODGE | Cmd.YAKU); if (pr != 0 && st != St.Scene && st != St.Dead && ((buf & Cmd.YAKU) == 0 || (pr & (Cmd.DODGE | Cmd.YAKU)) != 0)) { buf = (pr & Cmd.YAKU) != 0 ? Cmd.YAKU : pr; bufT = 0.26f; }
            float mag = MathF.Min(1, MathF.Sqrt(cm.mx * cm.mx + cm.my * cm.my)); V3 wish = V3.zero; if (mag > 0.12f) { var f = V3.Dir(w.cam.yaw); wish = (f * cm.my + new V3(f.z, 0, -f.x) * cm.mx).Unit; } else mag = 0;
            // 役は、技のとちゅうでも、打たれたところからでも、すぐに出る
            if ((buf & Cmd.YAKU) != 0 && cards > 0 && !calm && (st == St.Atk || t > 0.12f && (st == St.Dodge || st == St.Hurt))) { mv = null; step = 0; Act(wish, mag); }
            switch (st)
            {
                case St.Free: Free(h, wish, mag); break;
                case St.Atk: Atk(h, wish, mag); break;
                case St.Dodge: Dodge(h, wish, mag); break;
                case St.Hurt: Root(h, 1); Slide(h, 14); if (t >= Can && buf != 0) { if (Act(wish, mag)) break; } if (t >= Dur) Free0(); break;
                case St.Down: Slide(h, 14); if (clip != "okiru") { Root(h, 1); if (t >= Dur + 0.25f) { Once("okiru", 0.16f); t = 0; inv = 1.4f; } } else if (t >= Can && (buf != 0 || mag > 0) || t >= Dur) Free0(); break;
                case St.Yaku: Slide(h, 20); Turn(h, 14); if (!shown && t >= 0.29f) { shown = true; w.UseYaku(hitI); } if (t >= Can && (buf != 0 || mag > 0.3f)) { if (!Act(wish, mag)) Free0(); } else if (t >= Dur) Free0(); break;
                case St.Sanko: vel = V3.zero; inv = 0.5f; if (!shown && t >= 2.55f) { shown = true; w.SankoBlast(); } if (t >= Dur) Free0(); break;
                case St.Dead: Slide(h, 14); Root(h, 1); break;
                case St.Scene: Scene(h); break;
            }
            { float sp = vel.Flat; if ((st == St.Free || st == St.Scene) && sp > 0.35f && !afloat) { foot += sp * h; if (foot > (sp > 7 ? 1.5f : sp > 2.4f ? 1.2f : 0.7f)) { foot = 0; w.Emit(new Ev { k = E.Step, p = p, i = sp > 2.4f ? 1 : 0 }); } } }
            p += vel * h; if (afloat) return; w.field.Push(ref p, 0.34f); float g = w.field.Height(p); if (p.y < g - 0.02f || p.y > g + 0.02f) p.y = p.y < g ? MathF.Min(g, p.y + MathF.Max(3.2f * h, (g - p.y) * 16 * h)) : MathF.Max(g, p.y - MathF.Max(3.2f * h, (p.y - g) * 14 * h));
        }
        void Free0() { st = St.Free; t = 0; mv = null; }
        void Turn(float h, float k) { yaw = Mt.Wrap(Mt.Turn(yaw, yawTo, k * h)); }
        void Slide(float h, float dec) { float l = vel.Flat; if (l > 0) vel = vel * (MathF.Max(0, l - dec * h) / l); }
        void Root(float h, float k) { if (c == null) return; float g = c.Go(MathF.Min(t, c.dur)); p += fwd * ((g - goWas) * k); goWas = g; }

        void Free(float h, V3 wish, float mag)
        {
            if (after <= 0) step = 0; if (buf != 0 && Act(wish, mag)) return; sprint = mag > 0.5f ? sprint : 0; float top = (sprint > 0 ? w.dash : w.run) * (slowed > 0 ? 0.5f : 1); if (calm) top = 1.35f; float want = mag > 0 ? top * (calm ? 1 : Mt.Clamp(mag * 1.15f, 0.34f, 1)) : 0; want *= w.Crowded(p, wish);
            V3 to = wish * want; float a = mag > 0 ? 46 : 58; var d = to - vel.Ground; float l = d.Len; vel = l <= a * h ? to : vel.Ground + d * (a * h / l); if (mag > 0) { yawTo = wish.Yaw; float q = MathF.Abs(Mt.Wrap(yawTo - yaw)); yaw = Mt.Wrap(Mt.Turn(yaw, yawTo, (calm ? 7 : 11 + q * 5) * h)); still = 0; } else still += h;
            float v = vel.Flat; if (v > 0.5f) { if (calm) Loop("aruku", v / 1.35f, 0.22f); else if (v > 7.2f) Loop("kakeru", v / 8.6f, 0.16f); else if (v > 2.4f) Loop("hashiri", Mt.Clamp(v / 6.2f, 0.55f, 1.2f), 0.12f); else Loop("aruku", v / 1.35f, 0.16f); } else Loop(calm || still > 6 && w.crowd.alive == 0 ? "iki" : "matsu", 1, 0.20f);
        }

        /// <summary>ためておいたボタンで、次の技へ。出せたら true</summary>
        bool Act(V3 wish, float mag)
        {
            int b = buf; if (b == 0 || calm) { buf = 0; return false; } if ((b & Cmd.DODGE) != 0) { if (heat > 2.6f) return false; Dash(wish, mag); return true; }
            if ((b & Cmd.YAKU) != 0) { buf = 0; if (cards == 0) { w.Emit(new Ev { k = E.Tip, s = "nocard" }); return false; } StartYaku(wish); return true; }
            string id; if ((b & Cmd.LIGHT) != 0) { step = step >= 5 ? 1 : step + 1; id = "n" + step; if (sprint > 0 && st == St.Free && step == 1) { id = "n3"; step = 3; } } else { id = "c" + (step + 1); step = 0; if (id == "c1" && false) id = "c1"; } buf = 0; Strike(id, wish, mag); return true;
        }
        void Strike(string id, V3 wish, float mag)
        {
            st = St.Atk; t = 0; hitI = 0; mv = Move.All[id]; Once(id, 0.055f); vel = V3.zero; sprint = 0; V3 dir = mag > 0 ? wish : fwd; float reach = mv.hits[0].s == Move.S.Line ? 10 : 7.5f; bool any = w.Aim(p, dir, reach, mag > 0 ? 1.0f : 1.5f, out var at, out float r); yawTo = any ? (at - p).Yaw : dir.Yaw; float go = c != null && c.goZ.Length > 0 ? c.Go(9) : 0, dist = any ? (at - p).Flat - r : 3; goK = go < 0.05f ? 0 : any ? Mt.Clamp((dist - 1.35f) / go, 0.12f, 2.1f) : 1.1f; w.Emit(new Ev { k = E.Swing, s = id, p = p, a = yawTo });
        }
        void Atk(float h, V3 wish, float mag)
        {
            var H = c != null ? c.ev["hit"] : Js.Null; if (hitI == 0) Turn(h, 26); else if (mag > 0) { yawTo = wish.Yaw; Turn(h, 2.6f); } Root(h, goK); while (hitI < mv.hits.Length && t >= (H.Count > 0 ? H[Math.Min(hitI, H.Count - 1)].Num + (hitI >= H.Count ? 0.06f * (hitI - H.Count + 1) : 0) : 0.2f)) { w.Launch(mv, mv.hits[hitI], p, yaw); hitI++; }
            float can = Can; if (buf != 0) { if ((buf & Cmd.DODGE) != 0 && t > 0.07f && heat <= 2.6f) { Dash(wish, mag); return; } if (t >= can && Act(wish, mag)) return; }
            if (t >= can + 0.06f && mag > 0.3f && buf == 0 || t >= Dur) { after = 0.42f; Free0(); }
        }
        void Dash(V3 wish, float mag)
        {
            buf = 0; st = St.Dodge; t = 0; heat += 1; Once("kawashi", 0.04f); if (mag > 0) dodgeDir = wish; else { var f = w.crowd.Nearest(p, 5, true); dodgeDir = f != null ? (p - f.p).Ground.Unit : fwd; if (dodgeDir.Sq < 0.1f) dodgeDir = fwd; } yaw = yawTo = dodgeDir.Yaw; inv = MathF.Max(inv, 0.02f); after = 0.5f; w.Emit(new Ev { k = E.Dodge, p = p, a = yaw });
        }
        void Dodge(float h, V3 wish, float mag)
        {
            if (clip == "mai") { Slide(h, 22); if (t >= 0.30f && (buf != 0 || mag > 0.3f)) { if (!Act(wish, mag)) Free0(); } else if (t >= Dur) Free0(); return; }
            float k = Mt.Sat(t / 0.42f); vel = dodgeDir * ((1 - k * k) * 14.5f + 1.5f); if (t >= 0.27f) { if (buf != 0) { vel = vel * 0.4f; if (Act(wish, mag)) return; } if (t >= 0.36f && mag > 0.3f) { sprint = 1; vel = dodgeDir * 8.6f; Free0(); return; } } if (t >= Dur) Free0();
        }
        public bool Dodging { get { return st == St.Dodge && clip == "kawashi" && t < 0.30f; } }
        /// <summary>ぎりぎりでかわした</summary>
        public void Perfect(V3 from) { st = St.Dodge; t = 0; Once("mai", 0.04f); vel = dodgeDir * 5; inv = 0.8f; heat = 0; }
        void StartYaku(V3 wish)
        {
            t = 0; shown = false; vel = vel * 0.3f; bool any = w.Aim(p, wish.Sq > 0 ? wish : fwd, 14, 1.2f, out var at, out _); yawTo = any ? (at - p).Yaw : wish.Sq > 0 ? wish.Yaw : yaw; hitI = cards; inv = MathF.Max(inv, 0.75f); if (cards >= 3) { st = St.Sanko; Once("sanko", 0.10f); yaw = yawTo; w.Emit(new Ev { k = E.Sanko, p = p, a = yaw, i = koi }); } else { st = St.Yaku; Once("yaku", 0.06f); w.Emit(new Ev { k = E.Yaku, p = p, a = yawTo, i = cards }); }
            cards = 0; gauge = 0;
        }
        public void Hurt(float dmg, V3 dir)
        {
            hp = MathF.Max(0, hp - dmg); mv = null; vel = V3.zero; sprint = 0; step = 0; after = 0; buf = 0; if (dir.Sq > 0.01f) yaw = yawTo = (-dir).Yaw; t = 0; if (hp <= 0) { st = St.Dead; Once("taoreru", 0.04f); return; }
            if (dmg >= 15) { st = St.Down; Once("tobasare", 0.04f); inv = 2.2f; } else if (dmg >= 10) { st = St.Hurt; Once("yoromeki", 0.04f); inv = 1.25f; } else { st = St.Hurt; Once("itai", 0.04f); inv = 0.95f; }
        }

        // ---- 物語の場面 ----
        public void SceneOn(string id) { if (st != St.Scene) { st = St.Scene; vel = V3.zero; mv = null; buf = 0; sprint = 0; } walking = false; if (id != null) Pose(id); }
        public void Pose(string id) { if (clip != id) Once(id, 0.28f); t = 0; }
        public void WalkTo(V3 g, float v) { st = St.Scene; afloat = false; goal = g; walkV = v; walking = true; }
        public bool Walking { get { return walking || rideD > 0; } }
        /// <summary>舟などで運ばれる。sec 秒で g へ（動きはじめと終わりは、ゆっくり）</summary>
        public void Ride(V3 g, float sec) { if (st != St.Scene) SceneOn(null); walking = false; afloat = true; from = p; goal = g; rideT = 0; rideD = MathF.Max(0.01f, sec); }
        /// <summary>歩きと舟の動きを、とちゅうでやめる（別の所へ置くとき）</summary>
        public void Halt() { walking = false; rideD = 0; }
        /// <summary>向きたい方へ、すぐ向く（画面が切りかわるとき）</summary>
        public void Face() { yaw = yawTo; }
        public float want { get { return yawTo; } }
        public void SceneOff() { walking = false; rideD = 0; afloat = false; if (st == St.Scene) { Free0(); } }
        public void Look(float y) { yawTo = y; }
        void Scene(float h)
        {
            if (rideD > 0) { rideT += h; float k = Mt.Sat(rideT / rideD); k = k * k * (3 - 2 * k); p = V3.Lerp(from, goal, k); vel = V3.zero; Turn(h, 4); if (rideT >= rideD) rideD = 0; return; }
            if (walking) { var d = (goal - p).Ground; float l = d.Len; if (l < 0.12f) { walking = false; vel = V3.zero; Loop("iki", 1, 0.3f); } else { yawTo = d.Yaw; Turn(h, 5); vel = d * (MathF.Min(walkV, l / MathF.Max(h, 1e-3f)) / l); Loop(walkV > 3 ? "hashiri" : walkV > 1.1f ? "aruku" : "aruku2", walkV > 3 ? walkV / 6.2f : walkV > 1.1f ? walkV / 1.35f : walkV / 0.85f, 0.25f); } }
            else { vel = V3.zero; Turn(h, 4); if (c != null && !c.loop && t >= c.dur && clip != "taoreru") { Once(clip == "odoroku" || clip == "okiru" ? "iki" : "iki", 0.35f); } }
        }
    }
}
