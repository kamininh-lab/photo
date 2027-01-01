using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace Tsuru
{
    /// <summary>台本を上から順に進める。敵を出す、話す、カメラを決める、待つ。台本の字は、ページから渡す（story.txt）</summary>
    public sealed class Director
    {
        struct Op { public string c, rest; public string[] a; }
        struct Pend { public int kind, grp; public string spot; public float t; public bool tai; }
        readonly World w; readonly List<Op> ops = new List<Op>(); readonly Dictionary<string, int> label = new Dictionary<string, int>(), checks = new Dictionary<string, int>(); readonly List<Pend> pend = new List<Pend>(); readonly Dictionary<string, int> var_ = new Dictionary<string, int>(), grpId = new Dictionary<string, int>();
        public int pc = -1; public bool talking, frozen, skipping, areaReady, ended, dead; public string area = "", check = "", music = "", goal = "", askKey = ""; float wait, spawnT, idle; int cap = 60, doN, doK; public int tally; bool next; int answer = -1; float tallyT; public readonly Dictionary<string, string> props = new Dictionary<string, string>(); string loading; Snap snap; int failsHere; string failsAt = "";
        public Director(World w) { this.w = w; }

        // ---- 強敵のひと言（台本の「koe きっかけ 言葉」。どれも一度だけ） ----
        readonly Dictionary<string, string> koe = new Dictionary<string, string>(); float koeT = -9;
        public void Koe(string key, bool now = false) { if (!koe.TryGetValue(key, out var s) || !now && w.time < koeT) return; koe.Remove(key); koeT = w.time + 3.2f; w.Emit(new Ev { k = E.Voice, s = "wata", t = s }); }

        // ---- 台本 ----
        public void Script(string text)
        {
            ops.Clear(); label.Clear(); checks.Clear(); w.tune.Clear(); foreach (var raw in text.Split('\n')) { var s = raw.Trim(); if (s.Length == 0 || s[0] == '#') continue; if (s[0] == ':') { label[s.Substring(1).Trim()] = ops.Count; continue; } int p = s.IndexOf(' '); var o = new Op { c = p < 0 ? s : s.Substring(0, p), rest = p < 0 ? "" : s.Substring(p + 1).Trim() }; o.a = o.rest.Length == 0 ? new string[0] : o.rest.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries); if (o.c == "tune") { w.tune[o.a[0]] = N(o.a[1]); continue; } if (o.c == "kind") { Kind.Set(o.a); continue; } if (o.c == "move") { Move.Set(o.a); continue; } if (o.c == "check") checks[o.a[0]] = ops.Count; ops.Add(o); } w.Tune();
        }
        public int Lines { get { return ops.Count; } }
        /// <summary>いま止まっている行（検査用）</summary>
        public string Now { get { return pc >= 0 && pc < ops.Count ? ops[pc].c + " " + ops[pc].rest : ""; } }
        public IEnumerable<string> Checks { get { return checks.Keys; } }
        public void Begin() { pc = 0; ended = false; wait = 0; skipping = false; }
        /// <summary>途中から。s = Save() の字、または関門の名前だけ</summary>
        public void Resume(string s)
        {
            var q = Snap.Read(s); if (!checks.TryGetValue(q.check, out var at)) { Begin(); return; } if (q.area.Length == 0) { for (int i = at; i >= 0; i--) if (ops[i].c == "area") { q.area = ops[i].a[0]; break; } q.fresh = true; if (q.area.Length == 0) { Begin(); pc = at; return; } } snap = q; Load(true);
        }
        void Load(bool full)
        {
            var q = snap; pend.Clear(); grpId.Clear(); w.crowd.Clear(); w.rival.on = w.rival.fight = false; w.rusui.on = w.rusui.fight = false; w.darkOn = false; w.quiet = false; w.cam.lockOn = false; talking = false; skipping = false; askKey = ""; doK = 0; wait = 0; dead = false; tally = 0; pc = checks[q.check]; for (int i = 0; i < w.shots.Length; i++) w.shots[i].on = false; for (int i = 0; i < w.items.Length; i++) w.items[i].on = false; for (int i = 0; i < w.sweeps.Length; i++) w.sweeps[i].live = false; w.stop = w.slow = w.moon = 0; w.gazeOn = false; w.count = q.count; var_.Clear(); foreach (var v in q.vars.Split(',')) { int e = v.IndexOf('='); if (e > 0) var_[v.Substring(0, e)] = int.Parse(v.Substring(e + 1)); } var h = w.hero; h.hp = h.max; h.cards = q.cards; h.gauge = q.gauge; h.koi = 0; h.combo = 0; h.slowed = 0; h.inv = 1; h.vel = V3.zero; h.st = Chi.St.Free; h.calm = q.calm; h.armed = q.armed; h.afloat = false; h.Once("matsu", 0);
            if (full) { w.clock = q.clock; w.hurts = q.hurts; w.memories = q.memories; w.fails = q.fails; w.yakus = q.yakus; h.bestCombo = q.best; }
            if (full || area != q.area) { loading = q.area; areaReady = false; area = q.area; w.Emit(new Ev { k = E.Area, s = q.area }); } else Placed();
        }
        void Placed()
        {
            var q = snap; loading = null; var h = w.hero; w.Tune(); Replay(q.fresh); if (!q.fresh) { h.p = q.p; h.yaw = q.yaw; } h.p.y = w.field.Height(h.p); w.Emit(new Ev { k = E.Bars }); w.cam.cine = false; w.cam.Behind(); w.Emit(new Ev { k = E.Fade, a = 0, b = 0.5f });
        }
        /// <summary>場所を、関門のときの様子にもどす：扉・結界・カメラなどを初めの形にしてから、その章の頭から関門までの「場所の行」だけを、いちどに実行する。fresh = 関門の名前だけで始めたとき（置き場所と札と数も、台本から決める）</summary>
        void Replay(bool fresh)
        {
            w.rival.mask = 2; foreach (var id in props.Keys) w.Emit(new Ev { k = E.Prop, s = id, t = "reset", a = -1 }); props.Clear(); foreach (var b in w.field.bars) b.on = b.on0; var c = w.field.head["cam"]; w.cam.baseD = c.F("d", 5.6f); w.cam.baseP = c.F("p", 0.24f); w.cam.baseF = c.F("f", 48); int a = pc; while (a > 0 && ops[a].c != "area") a--; replay = true; bool cal = w.hero.calm, arm = w.hero.armed; for (int i = a; i < pc; i++)
            {
                var o = ops[i]; switch (o.c) { case "bar": case "prop": case "camset": case "cap": case "level": case "limit": case "armed": case "calm": case "mask": Do(o); break; case "music": music = o.a[0]; break; case "goal": goal = o.rest; break; case "put": case "cards": if (fresh) Do(o); break; case "tally": if (fresh) w.count = int.Parse(o.a[0]); break; }
            }
            replay = false; if (!fresh) { w.hero.calm = cal; w.hero.armed = arm; } if (music.Length > 0) Music(music); Goal(goal); w.hero.SceneOff(); w.hero.st = Chi.St.Free; frozen = false; w.rival.on = false; if (fresh) { var h = w.hero; snap.fresh = false; snap.p = h.p; snap.yaw = h.yaw; snap.count = w.count; snap.cards = h.cards; snap.calm = h.calm; snap.armed = h.armed; }
        }
        bool replay;
        public string Save() { return snap.Write(); }
        void Check(Op o)
        {
            check = o.a[0]; var h = w.hero; var b = new StringBuilder(); foreach (var x in var_) b.Append(b.Length > 0 ? "," : "").Append(x.Key).Append('=').Append(x.Value); snap = new Snap { check = check, area = area, count = w.count, cards = h.cards, gauge = h.gauge, clock = w.clock, hurts = w.hurts, fails = w.fails, yakus = w.yakus, best = h.bestCombo, memories = w.memories, p = h.p, yaw = h.yaw, vars = b.ToString(), calm = h.calm, armed = h.armed }; w.Emit(new Ev { k = E.Check, s = check, t = o.a.Length > 1 ? o.rest.Substring(o.a[0].Length).Trim() : "" });
        }
        public void HeroDown() { dead = true; wait = 1.9f; w.fails++; w.bossAt = w.rusui.on && w.rusui.fight ? w.rusui.hp / w.rusui.max : 0; // 取りかえした名は、たおれても、もどらない（二度めから）
            if (snap != null) snap.fails = w.fails; if (failsAt == check) failsHere++; else { failsAt = check; failsHere = 1; } }
        /// <summary>もう一度、関門から。2 回めからは、先代の守りがつく</summary>
        public void Retry() { if (failsHere >= 2 && w.level == 0) { w.relief = Math.Min(3, failsHere - 1); w.blessing = true; } else if (failsAt != check) w.relief = 0; if (snap == null) { Begin(); return; } snap.clock = w.clock; snap.hurts = w.hurts; Load(false); }

        // ---- 進める ----
        public void Step(float h, Cmd c)
        {
            if (pc < 0 || ended) return; if ((c.press & Cmd.NEXT) != 0) next = true; if ((c.press & Cmd.SKIP) != 0 && frozen) skipping = true; Spawner(h); if (tally > 0) Tally(h);
            if (dead) { wait -= h; if (wait <= 0 && wait > -50) { wait = -99; w.Emit(new Ev { k = E.Fail, i = failsHere, s = check }); } return; }
            if (loading != null) { if (areaReady) Placed(); return; }
            int guard = 0; idle += h; while (guard++ < 200 && pc < ops.Count) { if (!Wait(ops[pc], h)) return; h = 0; pc++; wait = 0; idle = 0; entered = false; }
            if (pc >= ops.Count) ended = true;
        }
        bool entered;
        static float N(string s) { return float.Parse(s, CultureInfo.InvariantCulture); }
        /// <summary>i 番目の言葉を数で。書いていなければ d</summary>
        static float N(Op o, int i, float d) { return o.a.Length > i ? N(o.a[i]) : d; }
        static V3 Vec(string s) { var q = s.Split(','); return new V3(N(q[0]), N(q[1]), N(q[2])); }
        bool Who(string s) { return s == "wata"; }
        /// <summary>場所の名前、または x,y,z,向き(度)。y があれば、歩ける面の外でもよい</summary>
        bool At(string s, out V3 p, out float yaw, out bool free) { free = s.IndexOf(',') > 0; if (!free) return w.field.Spot(s, out p, out yaw, out _); var q = s.Split(','); p = new V3(N(q[0]), N(q[1]), N(q[2])); yaw = q.Length > 3 ? N(q[3]) * Mt.D2R : w.hero.yaw; return true; }
        int Grp(string s) { if (s == "-" || s == "all") return -1; if (!grpId.TryGetValue(s, out var g)) { g = grpId.Count + 1; grpId[s] = g; } return g; }
        int Pending(int g) { int n = 0; foreach (var p in pend) if (g < 0 || p.grp == g) n++; return n; }
        void Music(string s) { music = s; w.Emit(new Ev { k = E.Music, s = s }); }
        void Goal(string s) { goal = s; w.Emit(new Ev { k = E.Goal, s = s }); }

        /// <summary>その行が終わったら true</summary>
        bool Wait(Op o, float h)
        {
            var H = w.hero; bool first = !entered; entered = true; switch (o.c)
            {
                case "wait": wait += h; return skipping || wait >= N(o.a[0]);
                case "say": if (skipping) { Hush(); return true; } if (first) { next = false; talking = true; int p = o.rest.IndexOf(' '), q = o.rest.IndexOf(' ', p + 1); w.Emit(new Ev { k = E.Say, s = o.a[0] + " " + o.a[1], t = o.rest.Substring(q + 1).Replace("|", "\n") }); return false; } if (next) { next = false; bool more = pc + 1 < ops.Count && ops[pc + 1].c == "say"; if (!more) Hush(); return true; } return false;
                case "ask": if (first) { answer = -1; talking = true; int p = o.rest.IndexOf(' '); askKey = o.a[0]; skipping = false; w.Emit(new Ev { k = E.Ask, s = askKey, t = o.rest.Substring(p + 1) }); return false; } if (answer >= 0) { var_[askKey] = answer; askKey = ""; Hush(); return true; } return false;
                case "area": if (first) { areaReady = false; area = o.a[0]; pend.Clear(); props.Clear(); w.gazeOn = false; w.Emit(new Ev { k = E.Area, s = area }); return false; } return areaReady;
                case "walkwait": if (skipping) return true; return !H.Walking && !w.rival.Walking || idle > 12;
                case "reach": { w.field.Spot(o.a[0], out var p, out _, out var r); return (H.p - p).Flat < (o.a.Length > 1 ? N(o.a[1]) : MathF.Max(1.5f, r)); }
                case "past": { float v = o.a[0] == "x" ? H.p.x : H.p.z, n = N(o.a[2]); return o.a[1] == ">" ? v > n : v < n; }
                case "left": { int g = Grp(o.a[0]); return Pending(g) == 0 && w.crowd.Count(g) <= int.Parse(o.a[1]); }
                case "all": return pend.Count == 0 && w.crowd.Count(-1) == 0;
                case "count": return w.count >= int.Parse(o.a[0]);
                case "tally": if (first) tally = int.Parse(o.a[0]); return true;
                case "tallied": return tally == 0;
                case "do": if (first) { doK = o.a[0] == "light" ? 1 : o.a[0] == "heavy" ? 2 : o.a[0] == "dodge" ? 3 : o.a[0] == "yaku" ? 4 : o.a[0] == "perfect" ? 5 : 6; doN = int.Parse(o.a[1]); } if (doN <= 0 || o.a.Length > 2 && idle > N(o.a[2])) { doK = 0; w.Emit(new Ev { k = E.Tip, s = "" }); return true; } return false;
                case "rivalwait": return !w.rival.fight;
                case "rusuiwait": return !w.rusui.fight;
                case "rivalhp": return !w.rival.fight || w.rival.hp <= w.rival.max * N(o.a[0]);
                case "phase": return w.rusui.phase >= int.Parse(o.a[0]) || !w.rusui.fight;
                case "or": { wait += h; int g = Grp(o.a[0]); return wait >= N(o.a[2]) || Pending(g) == 0 && w.crowd.Count(g) <= int.Parse(o.a[1]); }      // 残りが n より少なくなるか、秒がたつか
                case "calmdown": return w.crowd.attackers == 0 && H.st == Chi.St.Free || idle > 1.5f;
                case "handover": { if (first) holdNow = 0; holding = true; w.rival.glow = Mt.Sat(holdNow); if (holdNow < 1) return false; holding = false; return true; }
            }
            Do(o); return true;
        }
        /// <summary>行き先のしるし：1 この場所へ、2 残っている霊はここ、0 無し</summary>
        public int wayK; public V3 way;
        public void Way()
        {
            wayK = 0; if (frozen || dead || pc < 0 || pc >= ops.Count) return; var o = ops[pc]; string id = o.c == "reach" ? o.a[0] : o.c == "past" && o.a.Length > 3 ? o.a[3] : null; if (id != null) { w.field.Spot(id, out way, out _, out _); way.y = w.field.Height(way); wayK = 1; return; }
            if (o.c != "left" && o.c != "all" && o.c != "count" && o.c != "tallied" && o.c != "or" || pend.Count > 0) return; int n = 0; float best = 1e9f; foreach (var f in w.crowd.f) { if (!f.on || f.dying) continue; if (++n > 6) { wayK = 0; return; } float d = (f.p - w.hero.p).Flat; if (d < best) { best = d; way = f.p; wayK = 2; } }
        }
        /// <summary>最後の 1 人を渡す：ボタンを押しつづけた長さ（0〜1）</summary>
        public float holdNow; public bool holding;
        void Hush() { if (talking) { talking = false; w.Emit(new Ev { k = E.Hush }); } }
        public void Answer(int i) { if (askKey.Length > 0) answer = i; }
        public int Var(string k) { if (k == "mem") { int n = 0; for (int i = 0; i < 12; i++) n += w.memories >> i & 1; return n; } if (k == "lv") return w.level; if (k == "cards") return w.hero.cards; if (k == "skip") return skipping ? 1 : 0; return var_.TryGetValue(k, out var v) ? v : 0; }
        public string State(string id) { return props.TryGetValue(id, out var s) ? s : ""; }

        void Do(Op o)
        {
            var H = w.hero; var R = w.rival; if (skipping) switch (o.c) { case "snd": case "voice": case "shake": case "bell": case "flock": case "slow": return; }
            switch (o.c)
            {
                case "mask": R.mask = int.Parse(o.a[0]); break;
                case "goto": pc = label[o.a[0]] - 1; break;
                case "when": { var s = o.a[0]; int i = s.IndexOfAny(new[] { '=', '<', '>' }), e = s[i] != '=' && s[i + 1] == '=' ? i + 2 : i + 1, a = Var(s.Substring(0, i)), b = int.Parse(s.Substring(e)); bool yes = s[i] == '=' ? a == b : s[i] == '>' ? e - i == 2 ? a >= b : a > b : e - i == 2 ? a <= b : a < b; if (yes) pc = label[o.a[1]] - 1; break; }
                case "set": { var q = o.a[0].Split('='); var_[q[0]] = int.Parse(q[1]); break; }
                case "check": Check(o); break;
                case "scene": frozen = true; H.SceneOn(o.a.Length > 0 ? o.a[0] : "iki"); break;
                case "free": frozen = false; skipping = false; Hush(); H.SceneOff(); w.cam.Release(o.a.Length > 0 && o.a[0] == "cut"); break;
                case "put": { At(o.a[1], out var p, out var y, out var fr); if (Who(o.a[0])) { R.Halt(); if (!R.on) R.Show(p, y); else { R.p = p; R.yaw = y; R.Look(y); } R.afloat = fr; } else { H.Halt(); H.p = p; H.yaw = y; H.Look(y); H.vel = V3.zero; H.afloat = fr; w.cam.Behind(); } break; }
                case "ride": { At(o.a[1], out var p, out _, out _); float sec = skipping ? 0.01f : N(o, 2, 6); if (Who(o.a[0])) R.Ride(p, sec); else H.Ride(p, sec); break; }
                case "act": if (Who(o.a[0])) R.Pose(o.a[1]); else H.SceneOn(o.a[1]); break;
                case "walk": { w.field.Spot(o.a[1], out var p, out var y, out _); float v = o.a.Length > 2 ? N(o.a[2]) : 1.35f; if (skipping) { if (Who(o.a[0])) { R.p = p; } else H.p = p; } else if (Who(o.a[0])) R.WalkTo(p, v); else H.WalkTo(p, v); break; }
                case "look": { float y; if (o.a[1] == "wata") y = (R.p - H.p).Yaw; else if (o.a[1] == "chi") y = (H.p - R.p).Yaw; else if (o.a[1] == "yaw") y = N(o.a[2]) * Mt.D2R; else { w.field.Spot(o.a[1], out var p, out _, out _); y = (p - (Who(o.a[0]) ? R.p : H.p)).Yaw; } if (Who(o.a[0])) R.Look(y); else H.Look(y); break; }
                case "cam": { int g = Array.IndexOf(o.a, ">"); var p0 = Vec(o.a[1]); var l0 = Vec(o.a[2]); float f0 = N(o.a[3]); if (g < 0) w.cam.Shoot(o.a[0], p0, l0, f0, p0, l0, f0, 0); else w.cam.Shoot(o.a[0], p0, l0, f0, Vec(o.a[g + 1]), Vec(o.a[g + 2]), N(o.a[g + 3]), N(o.a[g + 4])); break; }
                case "camoff": w.cam.Release(o.a.Length > 0 && o.a[0] == "cut"); break;
                case "camset": w.cam.baseD = N(o.a[0]); w.cam.baseP = N(o.a[1]); w.cam.baseF = N(o.a[2]); break;
                case "goal": Goal(o.rest); break;
                case "wave": Wave(o); break;
                case "rows": Rows(o); break;
                case "pose": w.crowd.Pose(Grp(o.a[0]), o.a[1] == "up", N(o, 2, 0.25f)); break;
                case "gaze": if (o.a[0] == "off") w.gazeOn = false; else { At(o.a[0], out var p, out _, out _); w.gaze = p; w.gazeOn = true; } break;
                case "flock": { At(o.a[1], out var p, out _, out _); w.Emit(new Ev { k = E.Flock, i = int.Parse(o.a[0]), p = p, a = N(o, 2, 6), q = o.a.Length > 3 ? Vec(o.a[3]) : p + V3.up * 30, b = N(o, 4, 0) }); break; }
                case "crane": { bool rw = Who(o.a[0]); w.Emit(new Ev { k = E.Paper, p = (rw ? R.p : H.p) + V3.up * 1.1f, a = rw ? R.yaw : H.yaw, q = o.a.Length > 1 ? Vec(o.a[1]) : V3.up * 40 }); if (rw) { R.Vanish(); if (w.count < w.cap) w.count++; w.Emit(new Ev { k = E.Count, i = w.count, p = R.p, j = 99 }); } break; }
                case "strike": { bool rw = Who(o.a[0]); w.Strike(rw ? R.p : H.p, rw ? R.yaw : H.yaw, N(o, 1, 24), N(o, 2, 2.2f)); break; }
                case "cap": cap = int.Parse(o.a[0]); break;
                case "clear": pend.Clear(); w.crowd.FerryAll(o.a.Length > 0 ? Grp(o.a[0]) : -1); break;
                case "bar": { var b = w.field.GetBar(o.a[0]); if (b != null) b.on = o.a[1] == "on"; w.Emit(new Ev { k = E.Bars, s = o.a[0], i = o.a[1] == "on" ? 1 : 0, j = replay || skipping ? 1 : 0 }); break; }
                case "prop": props[o.a[0]] = o.a[1]; w.Emit(new Ev { k = E.Prop, s = o.a[0], t = o.a[1], a = replay || skipping ? -1 : o.a.Length > 2 ? N(o.a[2]) : 0 }); break;
                case "music": Music(o.a[0]); break;
                case "snd": w.Emit(new Ev { k = E.Snd, s = o.a[0] }); break;
                case "voice": { int p = o.rest.IndexOf(' '); w.Emit(new Ev { k = E.Voice, s = o.a[0], t = o.rest.Substring(p + 1) }); break; }
                case "fade": w.Emit(new Ev { k = E.Fade, a = o.a[0] == "out" ? 1 : 0, b = skipping ? 0.15f : o.a.Length > 1 ? N(o.a[1]) : 0.6f, s = o.a.Length > 2 ? o.a[2] : "" }); break;
                case "title": w.Emit(new Ev { k = E.Title, s = o.rest }); break;
                case "koe": { int p = o.rest.IndexOf(' '); koe[o.a[0]] = o.rest.Substring(p + 1); break; }
                case "tip": w.Emit(new Ev { k = E.Tip, s = o.a.Length > 0 ? o.a[0] : "", t = o.a.Length > 1 ? o.rest.Substring(o.a[0].Length + 1) : "" }); break;
                case "bell": w.Emit(new Ev { k = E.Bell }); break;
                case "shake": w.Emit(new Ev { k = E.Shake, a = N(o.a[0]) }); break;
                case "slow": w.slow = N(o.a[0]); break;
                case "limit": w.cap = int.Parse(o.a[0]); break;
                case "cards": H.cards = int.Parse(o.a[0]); H.gauge = 0; w.Emit(new Ev { k = E.Card, i = H.cards, j = -1 }); break;
                case "gauge": H.gauge = N(o.a[0]); break;
                case "heal": H.hp = H.max; w.Emit(new Ev { k = E.Heal, p = H.p, a = 100, i = 2 }); break;
                case "armed": H.armed = o.a[0] == "1"; break;
                case "calm": H.calm = o.a[0] == "1"; break;
                case "quiet": w.quiet = o.a[0] == "1"; break;
                case "memory": { w.field.Spot(o.a[1], out var p, out _, out _); int id = int.Parse(o.a[0]); if ((w.memories >> id - 1 & 1) == 0) { bool have = false; foreach (var t in w.items) if (t.on && t.k == 3 && t.id == id) have = true; if (!have) w.Drop(3, p, 0, id); } break; }
                case "lamp": { w.field.Spot(o.a[0], out var p, out _, out _); w.Drop(2, p, 0); break; }
                case "dark": if (o.a[0] == "on") { w.darkOn = true; w.dark = H.p.z - N(o, 1, 9); w.darkV = N(o, 2, 4); } else w.darkOn = false; w.Emit(new Ev { k = E.Wind, i = 9, a = w.darkOn ? 1 : 0 }); break;
                case "rival": if (o.a[0] == "off") { R.on = false; } else if (o.a[0] == "veil") R.Veil(N(o.a[1])); else if (o.a[0] == "fight") R.Fight(N(o.a[1]), (int)N(o, 2, 1), N(o, 3, 7)); break;
                case "rusui": if (o.a[0] == "show") { w.field.Spot(o.a[1], out var p, out _, out _); w.rusui.Show(p); } else if (o.a[0] == "fight") w.rusui.Fight(N(o.a[1]), (int)N(o, 2, w.count + 200)); else if (o.a[0] == "at") { if (!w.rusui.fight) { w.field.Spot(o.a[1], out var p, out _, out _); w.rusui.Show(p); w.rusui.Fight(N(o.a[2]), (int)N(o.a[3]), N(o.a[4])); } } else if (o.a[0] == "off") w.rusui.on = false; break;
                case "level": w.Tune(N(o.a[0])); break;
                case "ev": w.Emit(new Ev { k = E.Letter, s = o.a[0], t = o.a.Length > 1 ? o.rest.Substring(o.a[0].Length + 1) : "" }); break;
                case "clearstage": w.Emit(new Ev { k = E.Clear }); break;
                default: throw new Exception("台本の命令がわかりません: " + o.c + " " + o.rest);
            }
        }

        // ---- 敵を出す ----
        /// <summary>wave 組 種類*数,種類*数 場所,場所 [間] [tai]</summary>
        void Wave(Op o)
        {
            int g = Grp(o.a[0]); var spots = o.a[2].Split(','); float gap = o.a.Length > 3 ? N(o.a[3]) : 0.05f; bool tai = false; for (int i = 4; i < o.a.Length; i++) if (o.a[i] == "tai") tai = true; var L = new List<int>(); foreach (var q in o.a[1].Split(',')) { var e = q.Split('*'); int n = e.Length > 1 ? int.Parse(e[1]) : 1, k = Kind.Find(e[0]); for (int i = 0; i < n; i++) L.Add(k); }
            for (int i = L.Count - 1; i > 0; i--) { int j = w.rnd.I(i + 1); (L[i], L[j]) = (L[j], L[i]); } int big = L.FindIndex(k => k == 8); if (big > 0) (L[0], L[big]) = (L[big], L[0]); for (int i = 0; i < L.Count; i++) pend.Add(new Pend { kind = L[i], grp = g, spot = spots[i % spots.Length], t = gap, tai = tai && i == 0 });
        }
        /// <summary>rows 組 種類*数,… x,z 横の数 横の間,縦の間 向き(度) [bow|stand]：まえからそこに居たように、きちんとならべる。はじめの 1 人が (x,z)、横は向きの右手へ、縦はうしろへ</summary>
        void Rows(Op o)
        {
            int g = Grp(o.a[0]); var q = o.a[2].Split(','); var c = new V3(N(q[0]), 0, N(q[1])); int cols = int.Parse(o.a[3]); q = o.a[4].Split(','); float dx = N(q[0]), dz = N(q[1]), y = N(o, 5, 0) * Mt.D2R; bool bow = o.a.Length > 6 && o.a[6] == "bow"; var f = V3.Dir(y); var r = new V3(f.z, 0, -f.x); int n = 0; foreach (var e in o.a[1].Split(',')) { var k = e.Split('*'); int m = k.Length > 1 ? int.Parse(k[1]) : 1, id = Kind.Find(k[0]); for (int i = 0; i < m; i++, n++) { var at = c + r * ((n % cols) * dx) - f * ((n / cols) * dz); w.field.Push(ref at, 0.4f, false); if (w.crowd.Put(id, at, y, g, bow) != null) w.crowd.alive++; } }
        }
        void Spawner(float h)
        {
            if (pend.Count == 0 || loading != null || dead) return; spawnT -= h; int guard = 0; while (spawnT <= 0 && pend.Count > 0 && w.crowd.alive < cap && guard++ < 8)
            {
                var p = pend[0]; if (!w.field.Spot(p.spot, out var c, out var y, out var r)) throw new Exception("場所がありません: " + p.spot); V3 at = c; bool ok = false; for (int i = 0; i < 24; i++) { float a = w.rnd.R(-3.14f, 3.14f), l = MathF.Sqrt(w.rnd.F) * MathF.Max(r, 0.1f); at = c + V3.Dir(a) * l; if (w.field.Sd(at.x, at.z) > 0.45f && (at - w.hero.p).Flat > 2.4f) { ok = true; break; } }
                if (!ok) { at = c; w.field.Push(ref at, 0.5f, false); } if (w.crowd.Add(p.kind, at, (w.hero.p - at).Yaw, p.grp, p.tai) == null) return; w.crowd.alive++; pend.RemoveAt(0); spawnT = p.t;
            }
            if (spawnT < 0) spawnT = 0;
        }
        /// <summary>数を、章の終わりの数にそろえる（残りの霊が、渡っていく）</summary>
        void Tally(float h) { if (w.count >= tally) { tally = 0; return; } tallyT -= h; if (tallyT > 0) return; int d = tally - w.count; w.count += Math.Max(1, d / 14); tallyT = 0.05f; w.Emit(new Ev { k = E.Count, i = w.count, p = w.hero.p, j = -1 }); }
        /// <summary>手ほどき：指定の操作をしたか</summary>
        public void Did(E k, string s) { if (doK == 0) return; if (doK == 1 && k == E.Swing && s.StartsWith("n") || doK == 2 && k == E.Swing && s.StartsWith("c") || doK == 3 && k == E.Dodge || doK == 4 && (k == E.Yaku || k == E.Sanko) || doK == 5 && k == E.Perfect) doN--; }

        sealed class Snap
        {
            public string check = "", area = "", vars = ""; public int count, cards, hurts, fails, yakus, best, memories; public float gauge, clock, yaw; public V3 p; public bool calm, armed = true, fresh;
            static string F(float v) { return v.ToString("0.##", CultureInfo.InvariantCulture); }
            public string Write() { return string.Join(";", check, area, count.ToString(), cards.ToString(), F(gauge), F(clock), hurts.ToString(), fails.ToString(), yakus.ToString(), best.ToString(), memories.ToString(), F(p.x), F(p.z), F(yaw), vars, calm ? "1" : "0", armed ? "1" : "0"); }
            public static Snap Read(string s) { var a = s.Split(';'); if (a.Length < 17) return new Snap { check = a[0] }; return new Snap { check = a[0], area = a[1], count = int.Parse(a[2]), cards = int.Parse(a[3]), gauge = N(a[4]), clock = N(a[5]), hurts = int.Parse(a[6]), fails = int.Parse(a[7]), yakus = int.Parse(a[8]), best = int.Parse(a[9]), memories = int.Parse(a[10]), p = new V3(N(a[11]), 0, N(a[12])), yaw = N(a[13]), vars = a[14], calm = a[15] == "1", armed = a[16] == "1" }; }
        }
    }
}
