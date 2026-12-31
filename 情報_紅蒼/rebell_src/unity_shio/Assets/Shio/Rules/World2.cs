using System;
using System.Collections.Generic;

namespace Shio
{
    /// <summary>宮の登りかた：場ごとの戦い・しかけ、登り道、落ちた時、青い月、光の記憶、追ってくる潮</summary>
    public sealed partial class World
    {
        /// <summary>area = いまの層、sc = その層の何段め、wi = 登り道の道しるべの番号。free = 何も起きない（題の画面と検査）</summary>
        public int area, sc, mem, wi, falls; public bool free; public float blue, blueT, sealT; public int seal; float gap, say; int half, safeW, told, posted; public V3 safe; public float wet, high;
        /// <summary>潮：0 引いている 1 せり上がる 2 追ってくる 3 頂のすぐ下で止まる</summary>
        public int tide; public float tideT;
        public float BLUE { get { return level == 0 ? 20 : level == 2 ? 13 : 16; } }
        public const int AREAS = 6; const float CALM = Room.TOP - 0.55f;
        /// <summary>この層の、登り道へ出られるか</summary>
        public bool Climb { get { return !free && !room.halls[area].shut && area < 5; } }
        /// <summary>場ごとの、影の波。戦いは七つ（渚が二つ、ほかの層と頂に一つずつ）</summary>
        static readonly int[][][] W = {
            new[] { new[] { 0, 0, 0 }, new[] { 0, 0, 0, 0, 1 } },
            new[] { new[] { 0, 0, 0, 1 }, new[] { 0, 0, 0, 1, 1 } },
            new[] { new[] { 2, 0, 0 }, new[] { 0, 0, 0, 0, 1 } },
            new[] { new[] { 0, 0, 1, 1 }, new[] { 2, 1, 0, 0 } },
            new[] { new[] { 3 }, new[] { 1, 1, 0 } },
            new[] { new[] { 4 } } };
        void Tip(string s) { Emit(new Ev { k = E.Tip, s = s, p = hero.p }); }
        /// <summary>場のはじめから。keep = 時計・傷・記憶は、そのまま</summary>
        public void Begin(int lv, int at = 0, bool keep = false)
        {
            level = lv; easy = lv == 0; foreach (var o in f) o.on = false; foreach (var s in shots) s.on = false; foreach (var q in waves) q.on = false; over = clear = free = false; clearT = moon = stop = 0; rank = 0; recent.Clear(); blueT = 0; if (!keep) { top = 0; hurts = freed = mem = falls = 0; clock = 0; best = 0; blue = 0; } if (at > 0) blue = MathF.Max(blue, 0.5f);
            room.Reset(); room.iwa.off = true; for (int i = 0; i < 6; i++) if (i != at) { room.halls[i].shut = false; room.halls[i].veil = 0; } if (at > 2) { room.turning = true; for (int i = 0; i < 2; i++) { room.orbs[i].home = i; room.orbs[i].p = room.sockets[i]; } } if (at > 3) { room.Solve(); room.stairs = true; } seal = at > 0 ? 0 : 3; sealT = 0; half = 0; area = at; sc = 0; gap = 1.6f; say = 0; wave = 0; wet = 0; wi = safeW = 0; told = posted = 0; tide = at == 5 ? 3 : 0; tideT = 0; room.sea = at == 5 ? CALM : 0; twin.Clear();
            var A = room.halls[at]; V3 go; float y; if (at == 0) { go = new V3(0, 0, A.c.z - 7); y = 0; } else if (at == 5) { var g = (A.gaps[0] - A.c).Ground.Unit; go = A.c + g * (A.R - 3); y = (-g).Yaw; } else { var g = (A.gaps[0] - A.c).Ground.Unit; go = A.c + g * (A.R - 2.6f); y = (A.c - go).Ground.Yaw; }
            hero.Reset(go, y); KatachiReset(at); safe = hero.p; high = go.y; cam.yaw = y; cam.locked = null; cam.Snap(); Emit(new Ev { k = E.Area, i = at, j = AREAS });
        }
        /// <summary>何も起きない部屋（題・検査）</summary>
        public void Quiet() { Begin(1); free = true; room.iwa.off = false; ev.Clear(); }
        /// <summary>青い月をためる</summary>
        public void Charge(float v) { if (blueT > 0 || blue >= 1) return; blue = MathF.Min(1, blue + v); if (blue >= 1) Emit(new Ev { k = E.Full, p = hero.Mid }); }
        public void BlueMoon(Rui me) { if (me.who == 1) { Emit(new Ev { k = E.Blue, p = me.Mid, a = 0, i = 1 }); return; } blue = 0; blueT = BLUE; Emit(new Ev { k = E.Blue, p = hero.Mid, a = BLUE }); foreach (var s in shots) if (s.on && !s.mine) End(s); }

        /// <summary>しかけを動かす（ルイより先に。乗っている段が動けば、いっしょに運ぶ）</summary>
        void Shikake(float h)
        {
            var R = room; mt += h; R.Move(h, mt, blueT > 0, level == 0 ? 1.5f : level == 2 ? 0.8f : 1); if (R.fell != null) { Emit(new Ev { k = E.Crumb, p = R.fell.p0, i = 1, j = R.fell.id }); R.fell = null; } var H = hero; var on = H.ground ? H.on : null; if (on != null && on.kind == 2 && !on.off && on.t <= 0) { on.t = 0.001f; Emit(new Ev { k = E.Crumb, p = on.p, i = 0, j = on.id }); }
            foreach (var j in R.jets)
            {
                j.t += h; var v = H.p - j.p; bool in0 = v.Flat < j.r + 0.35f; switch (j.st)
                {
                    case 0: if (in0 && H.ground && MathF.Abs(v.y) < 0.4f && H.st != Rui.St.Dead) { j.st = 1; j.t = 0; Emit(new Ev { k = E.Jet, p = j.p, i = 0, j = j.id }); } break;
                    case 1: if (j.t > 0.42f) { j.st = 2; j.t = 0; Emit(new Ev { k = E.Jet, p = j.p, i = 1, j = j.id, a = j.h }); Emit(new Ev { k = E.Shake, a = 0.35f }); } break;
                    case 2: if (in0 && v.y > -0.6f && v.y < j.h * 0.5f && j.t < 0.55f && H.vel.y < 5 && H.st != Rui.St.Dead) { H.Up(MathF.Sqrt(2 * Rui.G * MathF.Max(1, j.h - MathF.Max(0, v.y))), H.vel.Ground * 0.5f); H.inv = MathF.Max(H.inv, 0.3f); } if (j.t > 1.1f) { j.st = 3; j.t = 0; } break;
                    default: if (j.t > 0.7f) { j.st = 0; j.t = 0; } break;
                }
            }
            foreach (var q in R.swings) { var d = H.Mid - q.p; if (q.hk < 0.25f && MathF.Abs(d.y) < 1.5f && d.Flat < 1.15f && MathF.Abs(q.amp * q.w * MathF.Cos(mt * q.w + q.ph)) > 0.5f) { var o = V3.Dir(q.dir) * (MathF.Cos(mt * q.w + q.ph) > 0 ? 1 : -1); HitHero(8 * Power, q.p, o, false); } }
        }
        /// <summary>しかけの時計</summary>
        public float mt;
        /// <summary>月の鈴を鳴らした</summary>
        public void Ring(Room.Bell b) { b.t = 1.0f; stop = MathF.Max(stop, 0.05f); Emit(new Ev { k = E.Bell, p = b.p, j = b.id }); Emit(new Ev { k = E.Shake, a = 0.2f }); Style("suzu", 1.5f); wi = Math.Max(wi, room.Along(area, new V3(b.p.x, b.p.y, b.p.z), wi)); }
        /// <summary>その向きの、いちばんよい鈴</summary>
        public Room.Bell Chime(V3 p, V3 dir, float far)
        {
            Room.Bell to = null; float best = 1e9f; var m = p + V3.up * 0.8f; foreach (var b in room.bells) { if (b.t > 0.35f) continue; var v = b.p - m; float l = v.Len; if (l > far || v.y < -3.5f) continue; float a = v.Flat < 0.8f ? 0 : MathF.Abs(Mt.Wrap(v.Yaw - dir.Yaw)); if (a > 1.25f && l > 2.5f) continue; float s = l + a * 2.2f; if (s < best) { best = s; to = b; } } return to;
        }

        void Flow(float h, float hd)
        {
            if (blueT > 0) { float was = blueT; blueT -= hd; if (was > 3 && blueT <= 3) Emit(new Ev { k = E.Fading, p = hero.p }); if (blueT <= 0) { blueT = 0; Emit(new Ev { k = E.BlueEnd, p = hero.p }); } }
            foreach (var m in room.mirrors) { m.lag = Mt.Damp(m.lag, 0, 0.07f, h); m.wait -= hd; } Orbs(hd); if (over || clear) { clearT += h; return; } wet = MathF.Max(0, wet - h); if (free) return; Tide(h);
            var H = hero; var R = room; int hl = R.On(H.p, 3); if (area < 5) foreach (var j in R.jets) if (j.a == area) { if (H.ground && H.on == j.on) wi = j.way; else if (wi == j.way && H.vel.y > 10 && (H.p - j.p).Flat < 3) wi = j.way + 1; } if (H.ground) { high = MathF.Max(high, H.p.y); if (area < 5) wi = Math.Max(wi, R.Along(area, H.p, wi)); if (H.st != Rui.St.Dead && (H.on == null || H.on.Firm) && !R.InPool(H.p, 0.8f)) { safe = H.on != null && H.on.kind == 0 ? H.on.p : H.p; safeW = wi; } }
            float low = safe.y - 6; if (H.st != Rui.St.Dead && (H.p.y < R.sea - 1.2f && R.sea > safe.y - 40 || R.InPool(H.p) && H.p.y < R.halls[1].c.y - 1.2f || H.p.y < low && R.Floor(H.p) < H.p.y - 9)) Drown();
            foreach (var s in R.springs) if ((H.p - s).Flat < 1.6f && MathF.Abs(H.p.y - s.y) < 1) { if (blueT <= 0) Charge(hd * 0.55f); if (alive == 0 && H.hp < H.max) H.hp = MathF.Min(H.max, H.hp + 14 * hd); }
            for (int i = 0; i < R.motes.Count; i++) if ((mem >> i & 1) == 0 && (H.Mid - R.motes[i]).Len < 1.35f) { mem |= 1 << i; Charge(0.35f); H.hp = MathF.Min(H.max, H.hp + 15); Emit(new Ev { k = E.Mote, p = R.motes[i], i = i, j = Count(mem) }); }
            // つぎの場へ、たどり着いた
            if (hl == area + 1 && H.ground && alive == 0 && (H.p - R.halls[hl].c).Flat < R.halls[hl].R - 1.7f) { area = hl; sc = 0; gap = 1.0f; say = 0; wave = 0; wi = safeW = 0; R.halls[hl].shut = true; foreach (var o in f) if (o.on && o.way) o.on = false; Emit(new Ev { k = E.Area, i = hl, j = AREAS }); if (hl == 5) { tide = 3; tideT = 0; } }
            if (Climb) { Teach(h); Posts(); } if (alive > 0) { gap = 1.3f; if (area == 4) Boss(); return; } gap -= h; if (gap > 0) return; Script(h);
        }
        static int Count(int v) { int n = 0; while (v != 0) { n += v & 1; v >>= 1; } return n; }
        void Next() { sc++; gap = 1.0f; say = 0; }
        void Fight(int i)
        {
            wave = i + 1; var A = room.halls[area]; var K = W[area][i]; float a0 = rnd.R(0, 6.28f); for (int j = 0; j < K.Length; j++)
            {
                float a = a0 + j * Mt.TAU / K.Length + rnd.R(-0.2f, 0.2f), r = Kind.All[K[j]].big ? 4.5f : rnd.R(5.5f, 8.5f); var at = A.c + V3.Dir(a) * r; if (area > 0 && area < 5) at += V3.Dir(A.dir * Mt.D2R) * 1.6f; if (K[j] == 3) at = Room.At(A, 0, 3.5f); if (K[j] == 4) at = A.c + (A.c - hero.p).Ground.Unit * 2.2f; if ((at - hero.p).Flat < 3) at.x += at.x > hero.p.x ? 3 : -3; room.Push(ref at, 0.8f, area); Spawn(K[j], at);
            }
            Emit(new Ev { k = E.Wave, i = i + 1, j = W[area].Length }); Next();
        }
        /// <summary>帳が上がり、つぎの登り道へ出られる</summary>
        void Open() { var A = room.halls[area]; if (!A.shut) return; A.shut = false; wi = Math.Max(wi, area == 1 ? wi : 0); var g = A.gaps[A.gaps.Count - 1]; Emit(new Ev { k = E.Gate, p = g + V3.up, i = area }); }
        /// <summary>しばらく進まない時に、手がかりを出す</summary>
        void Hint(float h, string s, float first = 0.1f) { float was = say; say += h; if (was < first && say >= first || say > first && MathF.Floor((was - first) / 16) != MathF.Floor((say - first) / 16)) Tip(s); }
        /// <summary>登り道で、はじめての仕掛けの手前に来たら、使い方を一度だけ</summary>
        void Teach(float h)
        {
            var L = room.ways[area]; for (int i = wi; i < Math.Min(wi + 2, L.Count); i++) { int k = L[i].k; if (L[i].s != null && L[i].s.kind == 2) k = 6; else if (k > 6) k += 3; if (k < 2 || k > 9 && i > wi || (told >> k & 1) != 0 || (L[i].p - hero.p).Len > 11) continue; told |= 1 << k; Tip(k == 2 ? "bell" : k == 3 ? "jet" : k == 4 ? "lift" : k == 5 ? "blink" : k == 10 ? "plate" : k == 11 ? "step" : "crumb"); return; }
        }
        /// <summary>登り道の影：近づいたら立ち上がり、おいて行かれたら消える</summary>
        void Posts()
        {
            for (int i = 0; i < room.posts.Count; i++) { var q = room.posts[i]; if (q.a != area || (posted >> i & 1) != 0) continue; var v = q.p - hero.p; if (v.Flat > 11.5f || MathF.Abs(v.y) > 5) continue; posted |= 1 << i; if (q.p.y < room.sea + 0.5f) continue; var o = Spawn(q.kind, q.p); if (o != null) { o.way = true; o.post = q.p; if (q.kind == 0 && (told >> 9 & 1) == 0) { told |= 1 << 9; Tip("otose"); } } }
            foreach (var o in f) if (o.on && o.way && !o.Gone && ((o.p - hero.p).Flat > 26 || hero.p.y - o.p.y > 9)) o.on = false;
        }
        void Script(float h)
        {
            var R = room; var H = hero; switch (area)
            {
                case 0: if (sc < 2) Fight(sc); else if (sc == 2) { if (seal > 0) Hint(h, "seal"); else { Open(); Next(); } } break;
                case 1:      // 潮の間：青い月で足場を浮かせ、池の上を登って、塔の露台へ
                    if (sc < 2) Fight(sc); else if (sc == 2) { if (hero.ground && hero.p.y > 24 && hero.p.y < 26) { Emit(new Ev { k = E.Solve, p = hero.p, i = 0 }); Open(); Next(); } else Hint(h, blueT > 0 ? "cross" : blue >= 1 ? "blue" : "spring"); } break;
                case 2: { int n = 0; foreach (var q in R.orbs) if (q.home >= 0) n++; if (sc == 0) { if (n > 0) { Next(); gap = 0.8f; } else Hint(h, "orb"); } else if (sc < 3) Fight(sc - 1); else if (sc == 3) { if (n > 1) { Emit(new Ev { k = E.Solve, p = R.sockets[1], i = 1 }); Next(); gap = 1.5f; } else Hint(h, "orb"); }
                        else if (sc == 4) { if (H.ground && H.st == Rui.St.Free) { Give(1); Next(); gap = 0.1f; } } else if (sc == 5) { int left = 0; foreach (var m in R.matos) if (m.On && m.grp == 1) left++; if (left == 0 && gift <= 0) { R.turning = true; Emit(new Ev { k = E.Solve, p = R.halls[2].c + V3.up, i = 3 }); Next(); gap = 1.0f; } else if (gift <= 0) Hint(h, "mato", 7); } else if (sc == 6) { Open(); Next(); } break; }
                case 3: if (sc == 0) { if (R.lit) { Emit(new Ev { k = E.Solve, p = R.eye, i = 2 }); Next(); gap = 1.6f; } else Hint(h, "mirror"); } else if (sc == 1) { if (H.ground && H.st == Rui.St.Free) { Give(2); Next(); gap = 1.2f; } } else if (sc < 4) { if (gift <= 0) Fight(sc - 2); } else if (sc == 4) { R.stairs = true; Open(); Next(); } break;
                case 4: if (sc == 0) { Fight(0); Tip("boss"); } else if (sc == 1) { tide = 1; tideT = 0; Emit(new Ev { k = E.Tide, p = hero.p, i = 0 }); Next(); gap = 1.6f; } else if (sc == 2) { Open(); Next(); } break;
                case 5: if (sc == 0) { Fight(0); } else twin.After(h); break;
            }
        }
        void Boss() { foreach (var o in f) if (!o.Gone && o.kind == 3 && half == 0 && o.hp < o.k.hp * 0.5f) { half = 1; Emit(new Ev { k = E.Wave, p = o.Mid, i = 9, j = 9 }); foreach (int k in W[4][1]) { var at = o.p + V3.Dir(rnd.R(0, 6.28f)) * 5; room.Push(ref at, 0.8f, 4); Spawn(k, at); } } }
        /// <summary>宮が沈み、海がせり上がってくる。遅れるほど近づくが、すぐ後ろでは、ゆるむ。離れすぎれば、速くなる</summary>
        void Tide(float h)
        {
            var R = room; tideT += h; if (tide == 1) { float k = Mt.Sat(tideT / 6.5f); R.sea = 62 * k * k * (3 - 2 * k); if (k >= 1) { tide = 2; tideT = 0; R.Show(21, true); R.Show(22, true); Emit(new Ev { k = E.Tide, p = hero.p, i = 1 }); } }
            else if (tide == 2) { float g = hero.p.y - R.sea, v = level == 0 ? 0.35f : level == 2 ? 0.95f : 0.62f; v *= g < 3.5f ? (level == 0 ? 0 : level == 2 ? 0.8f : 0.45f) : g > 11 ? 1 + (g - 11) * 0.5f : 1; R.sea = MathF.Min(CALM - 1, R.sea + v * h); }
            else if (tide == 3) R.sea = Mt.Damp(R.sea, CALM, 1.3f, h);
        }
        /// <summary>落ちた。最後に立っていた石の上へもどる（やさしいでは、傷を負わない）</summary>
        void Drown()
        {
            falls++; bool sea = hero.p.y < room.sea + 1 || room.InPool(hero.p); if (sea) Emit(new Ev { k = E.Splash, p = new V3(hero.p.x, room.InPool(hero.p) ? room.halls[1].c.y : room.sea, hero.p.z), a = 1 }); float hp = hero.hp; if (tide == 2) room.sea = MathF.Min(room.sea, safe.y - (level == 0 ? 11 : 8)); wi = safeW; V3 to = Lead(out var q) ? q : room.halls[area].c; hero.Reset(safe + V3.up * 0.02f, (to - safe).Ground.Yaw); hero.hp = level == 0 ? hp : MathF.Max(1, hp - (level == 1 ? 4 : 12)); hero.inv = 1.4f; wet = 0.9f; Emit(new Ev { k = E.Drown, p = safe, i = sea ? 1 : 0 }); if (Climb) cam.Face((to - safe).Ground.Yaw); cam.Snap();
        }
        /// <summary>つぎの道しるべ。登り道でなければ false</summary>
        public bool Lead(out V3 at) { at = hero.p; if (area >= 5 || !Climb && !(area == 1 && sc == 2 && blueT > 0)) return false; var L = room.ways[area]; if (wi < L.Count) { var q = L[wi]; at = q.k == 4 && hero.on != null && hero.on.kind == 3 && wi + 1 < L.Count ? L[wi + 1].p : q.p; return true; } var g = room.halls[area + 1]; at = g.c + (g.gaps[0] - g.c).Ground.Unit * (g.R - 2.4f); return true; }

        // ---- 蹴ると動く物 ----
        /// <summary>近くの、蹴れる物の方へ向く</summary>
        public bool Thing(V3 p, V3 dir, float far, out V3 at)
        {
            float best = far; at = p; bool any = false; V3 A = V3.zero; void See(V3 q) { var v = (q - p).Ground; float l = v.Len; if (MathF.Abs(q.y - p.y) > 4 || l > 1.6f && MathF.Abs(Mt.Wrap(v.Yaw - dir.Yaw)) > 1.1f) return; if (l < best) { best = l; A = q; any = true; } } if (seal > 0 && area == 0 && sc >= 2) See(room.seal); if (area == 3) foreach (var m in room.mirrors) See(m.p); if (area == 2) foreach (var q in room.orbs) if (q.home < 0) See(q.p); at = A; return any;
        }
        int Things(Move m, Blow b, Rui me)
        {
            int n = 0; if (free) return 0; bool Near(V3 q, float r) { var v = (q - me.p).Ground; float l = v.Len; return l < b.r + r && MathF.Abs(me.p.y - q.y) < 2.4f && (b.half > 3 || l < 1.0f || MathF.Abs(Mt.Wrap(v.Yaw - me.yaw)) < b.half + 0.3f); }
            if (area == 0 && seal > 0 && sc >= 2 && Near(room.seal, 0.9f)) { if (!m.kick) { Dull(room.seal); } else if (time - sealT > 0.28f) { sealT = time; seal -= m.id == "k3" ? 2 : 1; if (seal < 0) seal = 0; n++; Emit(new Ev { k = E.Seal, p = room.seal + V3.up, i = seal }); if (seal == 0) gap = 0.5f; } }
            if (area == 3) foreach (var q in room.mirrors) if (Near(q.p, 0.6f)) { if (!m.kick) { if (alive == 0) Dull(q.p); } else if (q.wait <= 0 && !(room.lit && sc > 0)) { q.wait = 0.30f; q.n = (q.n + 1) & 3; q.lag = -Mt.TAU / 8; n++; room.Trace(); Emit(new Ev { k = E.Mirror, p = q.p + V3.up * 1.1f, i = q.n == q.good ? 1 : 0 }); } }
            if (area == 2) foreach (var q in room.orbs)
                {
                    if (q.home >= 0 || q.wait > 0 || !Near(q.p, 0.5f)) continue; if (m.id == "aotsuki") { q.v = (me.p - q.p).Ground.Unit * 7; q.wait = 0.2f; n++; continue; } if (!m.kick) { if (alive == 0) Dull(q.p); continue; }
                    var d = (q.p - me.p).Ground; d = d.Len > 0.2f && V3.Dot(d.Unit, me.fwd) > -0.2f ? (d.Unit + me.fwd).Unit : me.fwd; float bd = 0.55f; V3 to = V3.zero; for (int i = 0; i < room.sockets.Count; i++) { if (Taken(i)) continue; var v = (room.sockets[i] - q.p).Ground; float a = MathF.Abs(Mt.Wrap(v.Yaw - d.Yaw)); if (a < bd) { bd = a; to = v.Unit; } } if (to.Sq > 0.1f) d = (d * 0.35f + to * 0.65f).Unit; q.v = d * (m.id == "k3" ? 9 : 13); q.wait = 0.25f; n++; Emit(new Ev { k = E.Orb, p = q.p + V3.up * 0.5f, q = d });
                }
            return n;
        }
        bool Taken(int i) { foreach (var q in room.orbs) if (q.home == i) return true; return false; }
        float dullT; void Dull(V3 p) { if (time - dullT < 0.5f) return; dullT = time; Emit(new Ev { k = E.Guard, p = p + V3.up, q = hero.fwd }); if (say > 2) { say = 0.2f; Tip("kick"); } }
        void Orbs(float h)
        {
            foreach (var q in room.orbs)
            {
                q.wait -= h; if (q.home >= 0) { q.p = V3.Lerp(q.p, room.sockets[q.home], 1 - MathF.Exp(-9 * h)); q.v = V3.zero; continue; } float v = q.v.Len; if (v < 1.5f) { var c = q.p; if (room.Push(ref c, 2.1f, 2)) { var d = (c - q.p).Ground; if (d.Len > 0.02f) q.p += d.Unit * MathF.Min(d.Len, 1.1f * h); } } if (v < 0.05f) continue; q.p += q.v * h; q.roll += v * h; var was = q.p; if (room.Push(ref q.p, 0.55f, 2)) { var n = (q.p - was).Ground; if (n.Sq > 1e-8f) { n = n.Unit; float dn = V3.Dot(q.v, n); if (dn < 0) q.v -= n * (1.7f * dn); } } q.v = q.v * MathF.Exp(-0.75f * h); v = q.v.Len; if (v < 0.35f) q.v = V3.zero;
                for (int i = 0; i < room.sockets.Count; i++) if (!Taken(i) && (room.sockets[i] - q.p).Flat < 1.15f) { q.home = i; Emit(new Ev { k = E.Orb, p = room.sockets[i] + V3.up * 0.5f, i = 1, j = i }); break; }
                if (v > 5 && q.home < 0) for (int j = 0; j < f.Length; j++) { var o = f[j]; if (o.Gone || (o.p - q.p).Flat > o.k.r + 0.7f || o.Struck(900000 + (int)(q.roll / 3))) continue; o.Damaged(new Blow { dmg = 24, push = 7, stun = 0.8f, poise = 40, lift = 5, heavy = true, kick = true }, q.v.Unit, this); Emit(new Ev { k = E.Hit, p = o.Mid, q = q.v.Unit, a = 24, i = 1, j = o.id, s = "orb" }); Style("orb", 2); q.v = q.v * 0.7f; }
            }
        }
    }
}
