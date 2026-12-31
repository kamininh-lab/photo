using System;

namespace Shio
{
    /// <summary>月詠ルイ。走る・跳ぶ・かわす・三日月の双刃</summary>
    public sealed class Rui
    {
        public enum St { Free, Air, Atk, Fall, Star, Dodge, Hurt, Down, Dead, Pose, Pull }
        readonly World w; /// <summary>0 = ルイ、1 = もうひとりのルイ（影）</summary>
        public readonly int who; /// <summary>いま乗っている足場（床や大きな段なら null）</summary>
        public Room.Slab on; public V3 p, vel; public float yaw, hp = 100, max = 100, t, inv; public St st = St.Free;
        /// <summary>流す動き。n が増えたら新しく始める</summary>
        public string clip = "kamae"; public int n; public float rate = 1, fade = 0.14f; ClipSet.Clip c;
        public bool ground = true, held; public float want, sprint; int buf, step, kstep, stars, hitI, air, jumps, dashes; float bufT, after, goWas, goK = 1, yawTo, hang, foot, still, heat, coyote; Move mv; V3 dash; public bool lifting; bool airAtk;
        /// <summary>月の形（0 三日月の双刃 1 半月の弓 2 満月の輪）。forms = 手に入れた数、arm = いま手に見えている形、swap = 替えてからの秒、pull = 引きしぼり（秒）</summary>
        public int form, forms = 1, arm; public float swap = 9, pull; public Mark aim; int bstep, wstep, lv; bool plated;
        /// <summary>引きしぼりの深さ（0〜3）</summary>
        public int Lv { get { return pull > 1.45f ? 3 : pull > 0.85f ? 2 : pull > 0.35f ? 1 : 0; } }
        public V3 WishDir { get { return magNow > 0 ? wishNow : fwd; } } public bool Stick { get { return magNow > 0.3f; } }
        /// <summary>月の形をかえる。技の間に押しても、つぎの技から変わる</summary>
        public bool Shift(int f) { if (f == form || f < 0 || f >= forms || st == St.Dead || st == St.Pose) return false; form = f; swap = 0; if (st == St.Pull) { Rest(); after = 0.4f; } w.Emit(new Ev { k = E.Form, p = Mid, i = f, j = 0, a = who }); return true; }
        public const float G = 25; const float JUMP = 9.0f, JUMP2 = 8.4f, RUN = 6.0f, DASH = 8.8f;
        public Rui(World w, int who = 0) { this.w = w; this.who = who; }
        public V3 fwd { get { return V3.Dir(yaw); } }
        public V3 Mid { get { return new V3(p.x, p.y + 0.95f, p.z); } }
        public Move Now { get { return st == St.Atk || st == St.Fall || st == St.Star ? mv : null; } }
        public ClipSet.Clip Clip { get { return c; } }
        /// <summary>かわしている時間（この間は、あたらない）</summary>
        public bool Dodging { get { return st == St.Dodge && clip == "kawashi" && t < 0.30f; } }
        public bool Early { get { return st == St.Dodge && clip == "kawashi" && t < 0.20f; } }

        void Once(string id, float sec = -1) { c = w.clips?.Get(id); clip = id; n++; rate = 1; fade = sec >= 0 ? sec : c != null ? c.Ev("fade", 0.06f) : 0.06f; goWas = 0; }
        void Loop(string id, float r, float sec) { if (clip != id) { clip = id; n++; fade = sec; c = w.clips?.Get(id); } rate = r; }
        float Dur { get { return c != null ? c.dur : 0.5f; } }
        /// <summary>つぎの一打まで、あと何秒か（打っていなければ 9）</summary>
        public float NextHit { get { if (st == St.Star || st == St.Fall) return 0.05f; if (st != St.Atk || c == null || mv == null) return 9; var q = c.ev["hit"]; return hitI < q.Count ? q[hitI].Num - t : 9; } }
        /// <summary>つぎの技へ、つなげる時</summary>
        public bool Ripe { get { return t >= Can - 0.03f; } }
        float Can { get { return c != null ? c.Ev("can", c.dur) : 0.3f; } }

        public void Step(float h, in Cmd cm)
        {
            pre = p; t += h; inv = MathF.Max(0, inv - h); after = MathF.Max(0, after - h); hang = MathF.Max(0, hang - h); heat = MathF.Max(0, heat - h * 1.5f); lip = MathF.Max(0, lip - h); bufT -= h; if (bufT <= 0) buf = 0; coyote = ground ? 0.10f : MathF.Max(0, coyote - h);
            swap += h; if (forms > 1 && who == 0) { int q = cm.press; if ((q & Cmd.FORM) != 0) Shift((form + 1) % forms); else if ((q & Cmd.FORM1) != 0) Shift(0); else if ((q & Cmd.FORM2) != 0) Shift(1); else if ((q & Cmd.FORM3) != 0) Shift(2); } if (arm != form && st != St.Atk && st != St.Fall && st != St.Star) arm = form;
            int pr = cm.press & (Cmd.LIGHT | Cmd.HEAVY | Cmd.JUMP | Cmd.DODGE | Cmd.KICK | Cmd.BLUE); if (pr != 0 && st != St.Dead) { buf = (pr & Cmd.DODGE) != 0 ? Cmd.DODGE : (pr & Cmd.JUMP) != 0 ? Cmd.JUMP : (pr & Cmd.BLUE) != 0 ? Cmd.BLUE : (pr & Cmd.KICK) != 0 ? Cmd.KICK : (pr & Cmd.HEAVY) != 0 ? Cmd.HEAVY : Cmd.LIGHT; bufT = 0.28f; }
            held = (cm.hold & Cmd.HEAVY) != 0; float mag = MathF.Min(1, MathF.Sqrt(cm.mx * cm.mx + cm.my * cm.my)); V3 wish = V3.zero; if (mag > 0.14f) { var f = V3.Dir(who == 0 ? w.cam.yaw : 0); wish = (f * cm.my + new V3(f.z, 0, -f.x) * cm.mx).Unit; } else mag = 0; wishNow = wish; magNow = mag;
            switch (st)
            {
                case St.Free: Free(h, wish, mag); break;
                case St.Air: Air(h, wish, mag); break;
                case St.Atk: Atk(h, wish, mag); break;
                case St.Fall: Fall(h); break;
                case St.Star: Star(h, wish, mag); break;
                case St.Pull: Pull(h, wish, mag); break;
                case St.Dodge: Dodge(h, wish, mag); break;
                case St.Hurt: Slide(h, 12); Root(h, 1); if (t >= Can && buf != 0 && Act(wish, mag)) break; if (t >= Dur) Rest(); break;
                case St.Down: Slide(h, 12); if (clip != "okiru") { Root(h, 1); if (t >= Dur + 0.15f) { Once("okiru", 0.12f); t = 0; inv = 1.3f; } } else if (t >= Can && (buf != 0 || mag > 0) || t >= Dur) Rest(); break;
                case St.Dead: case St.Pose: Slide(h, 12); Root(h, 1); break;
            }
            Body(h);
        }

        // ---- 体の動き（落ちる・着地・壁） ----
        void Body(float h)
        {
            if (!ground) { float g = hang > 0 ? G * 0.16f : vel.y < 0 ? G * 1.12f : G; if (st == St.Dodge) g = 0; if (st != St.Fall && st != St.Star) vel.y -= g * h; if (vel.y < -22) vel.y = -22; }
            else vel.y = 0;
            // 乗っている段が動けば、いっしょに動く。下りの段では、足が床に吸いつく
            var R = w.room; if (ground && on != null && !on.off) { p += on.d; pre += on.d; } float y0 = p.y; p += vel * h; if (vel.y > 0) { float rf = R.Roof(new V3(p.x, y0, p.z)); if (p.y + 1.6f > rf) { p.y = rf - 1.6f; vel.y = 0; } }
            R.Push(ref p, 0.32f, who == 0 ? -1 : 5); w.Apart(ref p, 0.30f, this); if (ground && (st == St.Atk || st == St.Pull || st == St.Hurt || st == St.Down || st == St.Dodge && w.Close(p, 7))) Edge(R); float f = R.Floor(p, out var s); if (ground) { if (p.y > f + 0.36f) { ground = false; on = null; if (st == St.Free || st == St.Pull) { st = St.Air; t = 0; Loop("kudari", 1, 0.18f); jumps = 1; air = 0; dashes = 0; } } else { p.y = f; on = s; if (on == null || on.kind != 8) plated = false; } }
            else if (p.y <= f && vel.y <= 0) { p.y = f; on = s; Land(); } else Lip();
        }
        float lip, magNow; V3 wishNow, pre;
        /// <summary>技や、打たれた勢いでは、足場から落ちない（ふちで止まる）</summary>
        void Edge(Room R) { float y = pre.y - 0.9f; if (R.Floor(new V3(p.x, pre.y, p.z)) >= y || R.Floor(pre) < y) return; if (R.Floor(new V3(p.x, pre.y, pre.z)) >= y) { p.z = pre.z; return; } if (R.Floor(new V3(pre.x, pre.y, p.z)) >= y) { p.x = pre.x; return; } p.x = pre.x; p.z = pre.z; }
        /// <summary>跳ぶ向きの手だすけ：つぎの足場の方へ、だいたい向いていれば、そちらへ少し寄せる（月蝕では、なし）</summary>
        V3 Help(V3 wish, ref float mag) { if (who != 0 || w.level == 2 || mag < 0.3f || w.Close(p, 6) || !w.Lead(out var q)) return wish; var d = (q - p).Ground; float l = d.Len, y = p.y - q.y; if (l < 0.25f || l > 8.5f || y < -4 || y > 6) return wish; float a = Mt.Wrap(d.Yaw - wish.Yaw); bool ez = w.level == 0; if (MathF.Abs(a) > (ez ? 0.70f : 0.45f)) return wish; if (vel.y < 1 && l < (ez ? 1.6f : 0.9f) && y > -0.3f && y < 2.4f) mag *= Mt.Clamp(l / (ez ? 1.6f : 0.9f), 0.15f, 1); return V3.Dir(wish.Yaw + a * (ez ? 0.9f : 0.6f)); }
        /// <summary>ふちに手がとどけば、ひらりと宙を返って乗る</summary>
        void Lip()
        {
            if (who != 0 || lip > 0 || magNow < 0.3f || vel.y > 1.5f || !(st == St.Air || st == St.Atk && airAtk && t > 0.2f)) return; var q = p + wishNow * 0.62f; q.y += 1.5f - Room.STEP; float f = w.room.Floor(q, out _, 0.05f), up = f - p.y; if (up <= Room.STEP || up > 1.5f) return;
            lip = 0.5f; mv = null; airAtk = false; st = St.Air; t = 0; hang = 0; vel = wishNow * 3.2f; vel.y = MathF.Sqrt(2 * G * (up + 0.30f)); Once("nidan"); w.Emit(new Ev { k = E.Lip, p = new V3(q.x, f, q.z) });
        }
        void Land()
        {
            float v = -vel.y; ground = true; bell = null; vel.y = 0; jumps = 0; air = 0; dashes = 0; stars = 0; hang = 0; if (st == St.Fall) { st = St.Atk; t = 0; hitI = 0; mv = Move.All["otosu"]; Once("otosu"); vel = V3.zero; goK = 1; airAtk = false; w.Emit(new Ev { k = E.Slam, p = p, a = yaw, j = who }); return; }
            w.Emit(new Ev { k = E.Land, p = p, a = v, j = who }); if (st == St.Air || st == St.Star || st == St.Atk && airAtk) { mv = null; st = St.Free; t = 0; after = 0.25f; if (vel.Flat < 2.5f) { Once("chaku"); land = 0.30f; } else land = 0; }
        }
        float land;
        void Rest() { mv = null; t = 0; airAtk = false; if (ground) st = St.Free; else { st = St.Air; Loop(vel.y > 1 ? "sora" : "kudari", 1, 0.16f); } }
        void Slide(float h, float dec) { float l = vel.Flat; if (l > 0) { float k = MathF.Max(0, l - dec * h) / l; vel.x *= k; vel.z *= k; } }
        void Root(float h, float k) { if (c == null) return; float g = c.Go(MathF.Min(t, c.dur)); p += fwd * ((g - goWas) * k); goWas = g; }
        void Flat(V3 to, float a, float h) { var d = to - vel.Ground; float l = d.Len; var v = l <= a * h ? to : vel.Ground + d * (a * h / l); vel.x = v.x; vel.z = v.z; }

        void Free(float h, V3 wish, float mag)
        {
            if (after <= 0) step = kstep = 0; land = MathF.Max(0, land - h); if (buf != 0 && Act(wish, mag)) return; if (mag < 0.5f) sprint = 0; float top = (sprint > 0 ? DASH : RUN) * (on != null && on.kind == 8 ? 0.45f : 1) * (who == 0 && w.twin.On ? w.twin.Pace : 1); Flat(wish * (mag > 0 ? top * Mt.Clamp(mag * 1.15f, 0.3f, 1) : 0), mag > 0 ? 52 : 60, h);
            if (mag > 0) { yawTo = wish.Yaw; float q = MathF.Abs(Mt.Wrap(yawTo - yaw)); yaw = Mt.Wrap(Mt.Turn(yaw, yawTo, (12 + q * 6) * h)); still = 0; } else still += h;
            float v = vel.Flat; if (v > 0.5f) { land = 0; if (v > 7.2f) Loop("kakeru", v / 8.8f, 0.14f); else if (v > 2.4f) Loop("hashiri", Mt.Clamp(v / 6.0f, 0.55f, 1.2f), 0.10f); else Loop("aruku", v / 1.3f, 0.16f); foot += v * h; if (foot > (v > 7 ? 1.75f : 1.4f)) { foot = 0; w.Emit(new Ev { k = E.Step, p = p, a = v, j = who }); } }
            else if (land <= 0) Loop(still > 5 && w.alive == 0 ? "iki" : "kamae", 1, 0.20f);
        }
        void Air(float h, V3 wish, float mag)
        {
            wish = Help(wish, ref mag); if (buf != 0 && Act(wish, mag)) return; Flat(wish * (mag * RUN), mag > 0 ? 26 : 9, h); if (mag > 0) yaw = Mt.Wrap(Mt.Turn(yaw, wish.Yaw, 9 * h)); if ((clip == "tobi" || clip == "nidan") && t < Dur) return; Loop(vel.y > -1.5f ? "sora" : "kudari", 1, 0.16f);
        }

        /// <summary>ためておいたボタンで、次の技へ</summary>
        bool Act(V3 wish, float mag)
        {
            int b = buf; if (b == Cmd.DODGE) { if (heat > 2.7f || !ground && dashes > 0) return false; Dash(wish, mag); return true; }
            if (b == Cmd.JUMP) { if (ground || coyote > 0 && jumps == 0) { Jump(wish, mag, false); return true; } if (jumps < 2) { Jump(wish, mag, true); return true; } return false; }
            buf = 0; if (b == Cmd.BLUE) { if (!ground || who == 0 && w.blue < 1) return false; step = kstep = 0; Strike("aotsuki", wish, mag); inv = 1.5f; return true; }
            if (b == Cmd.KICK) { if (!ground || who == 0 && w.alive == 0 && !w.Close(p, 3.4f) && w.Chime(p, mag > 0 ? wish : fwd, 7) != null) return Meteor(wish, mag); kstep = kstep >= 3 ? 1 : kstep + 1; Strike("k" + kstep, wish, mag); return true; }
            if (!ground) { if (form == 1) { if (air >= 6) return false; bool big = b == Cmd.HEAVY; if (big && air > 2) return false; air += big ? 3 : 1; step = 0; lv = big ? 1 : 0; Strike("ya", wish, mag); if (big) kick = true; return true; } if (form == 2 && b == Cmd.LIGHT && !w.Out(who)) { if (air >= 6) return false; air += 2; step = 0; Strike("wa", wish, mag); return true; } if (form == 2 && b == Cmd.LIGHT) return Meteor(wish, mag); if (form == 2 && !plated && who == 0) { plated = true; vel.y = MathF.Min(vel.y, -1); vel.x *= 0.25f; vel.z *= 0.25f; mv = null; airAtk = false; st = St.Air; t = 0; hang = 0; stars = 0; w.Lay(this); return true; }
                if (b == Cmd.HEAVY) { Plunge(); return true; } if (air >= 6) return false; air++; int k = step >= 1 && step <= 3 && st == St.Atk ? step % 3 + 1 : 1; step = k; Strike("a" + k, wish, mag); return true; }
            if (form == 1) { step = 0; if (b == Cmd.HEAVY) { Draw(wish, mag); return true; } bstep = after > 0 || st == St.Atk ? bstep % 3 + 1 : 1; lv = 0; Strike("y" + bstep, wish, mag); return true; }
            if (form == 2) { step = 0; if (w.Out(who)) { if (b == Cmd.HEAVY) { w.Recall(who); return false; } kstep = kstep >= 3 ? 1 : kstep + 1; Strike("k" + kstep, wish, mag); return true; } if (b == Cmd.HEAVY) { Strike("wt", wish, mag); return true; } wstep = after > 0 || st == St.Atk ? wstep % 3 + 1 : 1; Strike("w" + wstep, wish, mag); return true; }
            if (b == Cmd.LIGHT) { if (who == 0 && w.easy && step == 4 && st == St.Atk) { step = 0; lifting = true; Strike("h1", wish, mag); return true; } step = step >= 4 || step < 0 ? 1 : step + 1; if (sprint > 0 && st == St.Free) { step = 0; Strike("h2", wish, mag); return true; } Strike("n" + step, wish, mag); return true; }
            // 強く：連撃を 3 つつないだ後は輪舞、前へ倒していて相手が遠いか走っていれば突き進み、そのほかは斬り上げ
            string id = step >= 3 ? "h3" : sprint > 0 || mag > 0.5f && w.Dist(p, wish, this) > 3.0f ? "h2" : "h1"; step = 0; lifting = false; Strike(id, wish, mag); return true;
        }
        void Strike(string id, V3 wish, float mag)
        {
            st = St.Atk; t = 0; hitI = 0; kick = false; mv = Move.All[id]; airAtk = mv.air; if (!mv.kick && mv.id != "aotsuki") arm = form; Once(id); sprint = 0; V3 dir = mag > 0 ? wish : fwd; if (mv.arrows > 0) { aim = w.Sight(this, dir, mag > 0.3f); if (aim.any) yawTo = (aim.p - p).Yaw; else yawTo = dir.Yaw; goK = 0; vel = V3.zero; if (mv.air) { vel.y = MathF.Max(0.8f, MathF.Min(vel.y, 1.8f)); hang = 0.34f; } w.Emit(new Ev { k = E.Swing, s = id, p = p, a = yawTo, j = who }); return; }
            bool any = w.Aim(Mid, dir, mv.reach, mag > 0 ? 1.0f : 1.7f, mv.air, out var at, out float r, this); if (who == 0 && mv.kick && !any && w.Thing(p, dir, 3.6f, out var q)) { any = true; at = q; r = 0.6f; } yawTo = any ? (at - p).Yaw : dir.Yaw; float go = c != null && c.goZ.Length > 0 ? c.Go(9) : 0, dist = any ? (at - p).Flat - r : 0;
            goK = go < 0.05f ? 0 : any ? Mt.Clamp((dist - mv.near) / go, id == "h2" ? 0.35f : 0.1f, 2.4f) : 1; if (who == 1 && w.twin.ph == Utsushi.Ph.Walk) goK = 0; vel = V3.zero; if (mv.air) { vel.y = MathF.Max(0.6f, MathF.Min(vel.y, 1.6f)); hang = 0.34f; } w.Emit(new Ev { k = E.Swing, s = id, p = p, a = yawTo, j = who });
        }
        void Atk(float h, V3 wish, float mag)
        {
            var H = c != null ? c.ev["hit"] : Js.Null; if (hitI == 0) yaw = Mt.Wrap(Mt.Turn(yaw, yawTo, 30 * h)); else if (mag > 0) yaw = Mt.Wrap(Mt.Turn(yaw, wish.Yaw, 2.4f * h)); Root(h, goK); while (hitI < mv.b.Length && t >= (H.Count > 0 ? H[Math.Min(hitI, H.Count - 1)].Num : 0.15f)) { if (mv.id == "aotsuki" && hitI == 0) w.BlueMoon(this); if (mv.arrows > 0) { w.Loose(this, mv, lv); if (kick) { vel.y = 5.2f; hang = 0.10f; } } else if (mv.ring == 1) w.Throw(this); else w.Sweep(mv, hitI, this); hitI++; }
            // 斬り上げ：押しつづけていると、相手といっしょに跳び上がる
            if (mv.id == "h1" && ground && t >= 0.25f && t < 0.36f && (held || lifting)) { lifting = false; ground = false; jumps = 1; dashes = 0; air = 0; vel = fwd * 0.6f; vel.y = 8.6f; st = St.Air; mv = null; step = 0; t = 0; Loop("sora", 1, 0.16f); w.Emit(new Ev { k = E.Jump, p = p, i = 1, j = who }); return; }
            float can = Can; if (buf != 0) { if (buf == Cmd.DODGE && t > 0.05f && Act(wish, mag)) return; if (buf == Cmd.JUMP && t >= MathF.Min(can, LastHit(H) + 0.04f) && Act(wish, mag)) return; if (t >= can && Act(wish, mag)) return; }
            if (t >= can + 0.05f && mag > 0.3f && buf == 0 && !airAtk || t >= Dur || airAtk && t > can + 0.12f) { after = 0.40f; Rest(); }
        }
        bool kick;
        /// <summary>弓を引く。押しつづけるほど深くなり、放すと射る。足は止まるが、向きは変えられる。かわす・跳ぶで、やめられる</summary>
        void Draw(V3 wish, float mag) { st = St.Pull; t = 0; pull = 0; mv = Move.All["hanatsu"]; airAtk = false; arm = form; sprint = 0; vel = V3.zero; Once("hiku"); w.Emit(new Ev { k = E.Pull, p = Mid, i = 0, j = who }); }
        void Pull(float h, V3 wish, float mag)
        {
            Slide(h, 40); int was = Lv; pull += h; if (Lv > was) w.Emit(new Ev { k = E.Pull, p = Mid, i = Lv, j = who }); aim = w.Sight(this, mag > 0 ? wish : fwd, mag > 0.3f); yawTo = aim.any ? (aim.p - p).Yaw : mag > 0 ? wish.Yaw : yaw; yaw = Mt.Wrap(Mt.Turn(yaw, yawTo, 9 * h)); if (t > 0.36f && clip == "hiku") Loop("tame", 1, 0.12f);
            if (buf == Cmd.DODGE || buf == Cmd.JUMP || buf == Cmd.KICK || buf == Cmd.BLUE) { int l = Lv; if (Act(wish, mag)) return; } if ((!held || buf == Cmd.LIGHT) && t > 0.16f) { buf = 0; lv = Lv; Strike("hanatsu", wish, mag); }
        }
        /// <summary>流星蹴り。ねらった影へ、空からななめに。月の鈴なら、上へも。当たると、はね返って、また空で動ける</summary>
        bool Meteor(V3 wish, float mag)
        {
            if (stars > 0) return false; V3 dir = mag > 0 ? wish : fwd; bell = who == 0 ? w.Chime(p, dir, 9.2f) : null; stars = 1; st = St.Star; t = 0; step = kstep = 0; hang = 0; mv = Move.All["ryusei"]; airAtk = true; bool any = w.Aim(Mid, dir, mv.reach, 1.2f, true, out var at, out float r, this); if (any && bell != null && w.alive > 0 && (at - p).Len < (bell.p - p).Len) bell = null; if (bell != null) { any = true; at = bell.p - V3.up * 0.8f; } else if (!any && who == 0 && w.Thing(p, dir, 6, out var q)) { any = true; at = q; }
            var v = any ? at + V3.up * 0.3f - p : dir * 1.6f - V3.up; if (v.Flat < 0.3f) v = dir * (bell != null ? 0.3f : 1) + new V3(0, v.y, 0); v = v.Unit; if (bell == null && v.y > -0.25f) { var g = v.Ground.Unit; v = (g - V3.up * 0.25f).Unit; } yaw = yawTo = v.Yaw; dash = v; vel = v * 19; if (ground && bell != null) { ground = false; on = null; jumps = 1; } Loop("ryusei", 1, 0.05f); fallId = w.NewId(); w.Emit(new Ev { k = E.Swing, s = "ryusei", p = p, a = yaw, j = who }); return true;
        }
        Room.Bell bell;
        void Star(float h, V3 wish, float mag)
        {
            if (bell != null) { var d = bell.p - V3.up * 0.5f - p; if (d.Len < 0.75f + 19 * h) { var b = bell; bell = null; Up(10.4f, dash.Ground.Unit * (magNow > 0.3f ? 2.4f : 0.8f)); w.Ring(b); return; } dash = d.Unit; }
            vel = dash * 19; w.Sweep(mv, 0, this, fallId); if (st == St.Star && t > (bell != null ? 0.56f : 0.42f)) { bell = null; vel = dash * 6; vel.y = -4; Rest(); }
        }
        /// <summary>上へはね上がる（月の鈴・潮吹き）。空の技は、みな使えるようにもどる</summary>
        public void Up(float v, V3 go) { mv = null; airAtk = false; st = St.Air; t = 0; ground = false; on = null; vel = new V3(go.x, v, go.z); jumps = 1; air = dashes = stars = 0; hang = 0; step = 0; lip = 0.2f; Once("nidan"); }
        /// <summary>蹴りの反動で、うしろへ宙返り</summary>
        public void Bounce() { if (st != St.Star) return; Up(8.4f, dash.Ground * -2.2f); w.Emit(new Ev { k = E.Kick, p = p, j = who }); }
        static float LastHit(Js h) { return h.Count > 0 ? h[h.Count - 1].Num : 0.15f; }
        void Plunge() { step = 0; st = St.Fall; t = 0; hitI = 0; mv = Move.All["ochiru"]; airAtk = true; Once("ad"); vel = V3.zero; hang = 0; w.Emit(new Ev { k = E.Swing, s = "ad", p = p, a = yaw, j = who }); fallId = w.NewId(); }
        int fallId;
        void Fall(float h)
        {
            if (clip == "ad") { vel = new V3(0, 1.2f * (1 - t / 0.2f), 0); if (t >= 0.20f) { Loop("ochiru", 1, 0.05f); vel = fwd * 1.5f; vel.y = -21; } } else { vel.y = -21; w.Sweep(mv, 0, this, fallId); }
        }
        void Jump(V3 wish, float mag, bool second)
        {
            { float m = mag; wish = Help(wish, ref m); } buf = 0; mv = null; ground = false; st = St.Air; t = 0; hang = 0; step = 0; airAtk = false; if (second) { jumps = 2; vel.y = JUMP2; if (mag > 0) { vel.x = wish.x * RUN; vel.z = wish.z * RUN; yaw = wish.Yaw; } Once("nidan"); w.Emit(new Ev { k = E.Jump2, p = p, j = who }); } else { jumps = 1; air = 0; dashes = 0; float v = MathF.Max(vel.Flat, mag * RUN); vel = wish * v; vel.y = JUMP; Once("tobi"); w.Emit(new Ev { k = E.Jump, p = p, j = who }); } coyote = 0;
        }
        void Dash(V3 wish, float mag)
        {
            buf = 0; mv = null; st = St.Dodge; t = 0; heat += 1; if (!ground) dashes++; hang = 0; airAtk = false; Once("kawashi"); dash = mag > 0 ? wish : fwd * -1; vel = dash * 13; vel.y = 0; yaw = yawTo = mag > 0 ? dash.Yaw : yaw; after = 0.5f; w.Emit(new Ev { k = E.Dodge, p = p, a = dash.Yaw, i = ground ? 0 : 1, j = who });
        }
        void Dodge(float h, V3 wish, float mag)
        {
            if (clip == "mikiri") { Slide(h, 20); if (t >= 0.14f && buf != 0 && Act(wish, mag)) return; if (t >= Can && mag > 0.3f || t >= Dur) Rest(); return; }
            float k = Mt.Sat(t / 0.40f), v = (1 - k * k) * 13.5f + 1.5f; vel = new V3(dash.x * v, 0, dash.z * v); if (t >= Can) { if (buf != 0) { vel = vel * 0.4f; if (Act(wish, mag)) return; } if (t >= 0.32f && mag > 0.3f) { sprint = ground ? 1 : 0; Rest(); return; } } if (t >= Dur) Rest();
        }
        /// <summary>ぎりぎりでかわした</summary>
        public void Perfect() { t = 0; Once("mikiri"); vel = dash * 5; inv = 0.7f; heat = 0; dashes = 0; }
        /// <summary>空中で当てると、少し浮きつづける</summary>
        public void Float() { if (ground) return; hang = 0.36f; vel.y = MathF.Max(vel.y, 0.9f); }
        public void Hurt(float dmg, V3 dir, bool heavy)
        {
            hp = MathF.Max(0, hp - dmg); mv = null; kstep = 0; vel = V3.zero; sprint = 0; step = 0; buf = 0; airAtk = false; if (dir.Sq > 0.01f) yaw = yawTo = (-dir).Yaw; t = 0; if (hp <= 0) { st = St.Dead; Once("taoreru"); return; } if (heavy) { st = St.Down; Once("tobasare"); inv = 2.0f; } else { st = St.Hurt; Once("itai"); inv = 0.9f; }
        }
        /// <summary>芝居：決まった動きを一度だけ流し、終わりの姿でとどまる</summary>
        public void Pose(string id, float sec = 0.25f) { mv = null; airAtk = false; buf = 0; st = St.Pose; t = 0; vel = V3.zero; Once(id, sec); }
        /// <summary>芝居の間、時だけ進める</summary>
        public void Hold(float h) { t += h; }
        /// <summary>芝居を終えて、動けるようにもどす</summary>
        public void Free1() { mv = null; airAtk = false; st = St.Free; t = 0; land = 0; buf = 0; Loop("kamae", 1, 0.25f); }
        /// <summary>題の画面：こちらを向いて、しずかに立つ</summary>
        public void Calm(float y) { yaw = yawTo = y; still = 9; Loop("iki", 1, 0); }
        public void Reset(V3 at, float y) { p = at; yaw = yawTo = y; vel = V3.zero; hp = max; st = St.Free; t = 0; inv = 1; ground = true; mv = null; buf = step = 0; jumps = air = dashes = stars = kstep = 0; airAtk = false; on = null; bell = null; lip = 0; plated = kick = false; pull = 0; lv = bstep = wstep = 0; aim = new Mark(); Loop("kamae", 1, 0); }
    }
}
