using System;

namespace Saiten
{
    /// <summary>
    /// しぐさ。Otoko（どこで何をしているか）から、立岩卿の体の姿を作る。
    /// 走る足は地面をすべらず、登る手足は、動く装甲や鎖をほんとうにつかむ。ふだんは盾とコンパスを背負い、笑って腕を組む
    /// </summary>
    public sealed class Shigusa
    {
        public readonly Otoko o; public readonly Karada b; readonly Atari a; readonly Ugoki u; readonly Kamae m = new Kamae(); public string kao = "egao"; public string kaoE; /// <summary>見る所（世界）。miruW が強さ</summary>
        public V3 miru; public float miruW; float lx, ly;
        Otoko.J was = Otoko.J.Engi; V3 rp, dp; Q4 rq = Q4.id, dq = Q4.id; bool first = true; float phi, sv, ayu, wR, wA, wK, wS, wY, wM, wD, wG, shizu, shizuV, tn; /// <summary>演技の動き（J.Engi のとき）</summary>
        public string engi { get { return o.engi; } set { o.engi = value; } } public float engiRate { get { return o.engiRate; } set { o.engiRate = value; } } public int engiCon { get { return o.engiCon; } set { o.engiCon = value; } } public int engiTate { get { return o.engiTate; } set { o.engiTate = value; } }
        // 登る手足
        struct Tsume { public bool on; public int bone; public V3 l, n, from, to, nw; public float t; } readonly Tsume[] ts = new Tsume[4]; V3 furi, furiV, vel; bool hana;
        const float D = Mt.D2R;
        bool mae0; public Shigusa(Otoko o, Karada b) { this.o = o; this.b = b; a = o.a; u = o.u; }
        public void Reset() { first = true; b.rig.Reset(); b.DoguTome(); shizu = shizuV = 0; furi = furiV = V3.zero; wR = wA = wK = wS = wY = wM = wD = wG = 0; for (int i = 0; i < 4; i++) ts[i].on = false; }

        static V3 X(float x, float y, float z) { return new V3(x, y, z); }
        static float Fr(float x) { return x - MathF.Floor(x); }
        static float To(float a, float b, float sec, float dt) { return Mt.Move(a, b, dt / sec); }
        static float S1(float x) { return x * x * (3 - 2 * x); }

        public void Tick(float dt)
        {
            tn += dt; var j = o.j; float d = MathF.Max(0, o.ayumi - ayu); ayu = o.ayumi; sv = Mt.Damp(sv, dt > 0 && j == Otoko.J.Tatsu ? d / dt : 0, 0.05f, dt);
            // ---- 根もと：立つ時は足もと、登る時は壁に合わせてかたむける ----
            V3 P; Q4 Q; if (j == Otoko.J.Noboru) { var f = -o.cN; Q = Q4.Basis(V3.Cross(o.cU, f).Unit, o.cU, f); P = o.cTen + o.cN * Otoko.NOBORI - o.cU * 1.12f; } else if (o.muku) { P = o.p; Q = o.mukiQ; } else { P = o.Mi; Q = Q4.Yaw(o.yaw); }
            if (first) { first = false; dp = V3.zero; dq = Q4.id; } else if (j != was) { bool kabe = o.muku || mae0 || j == Otoko.J.Noboru || was == Otoko.J.Noboru || j == Otoko.J.Modoru || was == Otoko.J.Modoru; if (kabe) { dp = rp - P; if (dp.Len > 2.2f) dp = V3.zero; dq = rq * Q.Inv; } if (j == Otoko.J.Noboru) for (int i = 0; i < 4; i++) ts[i].on = false; }
            dp = Mt.Damp(dp, V3.zero, 0.045f, dt); dq = Q4.Mix(Q4.id, dq, MathF.Pow(0.5f, dt / 0.05f)); rp = P + dp; rq = dq * Q;
            foreach (var e in o.koto) { if (e.k == "chakuchi") shizuV -= 0.6f + MathF.Min(e.v, 4) * 0.35f; else if (e.k == "chakuchi_o") shizuV -= 3.4f; }
            shizuV += (-shizu * 190 - shizuV * 17) * dt; shizu = Mt.Clamp(shizu + shizuV * dt, -0.34f, 0.04f);
            // ---- もとになる動き ----
            bool bu = o.busou > 0; Moto(j, bu); b.Susumu(dt); var k = b.k;
            wR = To(wR, j == Otoko.J.Tatsu && !o.ukeru ? Mt.Step(0.15f, 1.1f, sv) : 0, 0.12f, dt); wA = To(wA, j == Otoko.J.Tobu ? 1 : 0, 0.10f, dt); wK = To(wK, j == Otoko.J.Noboru ? 1 : 0, 0.08f, dt); wS = To(wS, j == Otoko.J.Suberu ? 1 : 0, 0.10f, dt); wY = To(wY, j == Otoko.J.Yojiru ? 1 : 0, 0.08f, dt); wM = To(wM, j == Otoko.J.Modoru ? 1 : 0, 0.10f, dt); wD = To(wD, j == Otoko.J.Kawasu ? 1 : 0, 0.08f, dt); wG = To(wG, j == Otoko.J.Tatsu && o.ukeru && sv > 0.3f ? 1 : 0, 0.12f, dt);
            if (wR > 0) { Hashiru(d, bu); k.Mix(m, S1(wR)); } if (wG > 0) { SuriAshi(d); k.Mix(m, S1(wG)); } if (wD > 0) { Kawasu(); k.Mix(m, S1(wD)); } if (wA > 0) { Sora(bu); k.Mix(m, S1(wA)); } if (wK > 0) { Noboru(dt); k.Mix(m, S1(wK)); } if (wY > 0) { Yojiru(); k.Mix(m, S1(wY)); } if (wS > 0) { Suberu(); k.Mix(m, S1(wS)); } if (wM > 0) { Modoru(); k.Mix(m, S1(wM)); }
            if (j != Otoko.J.Engi) Nageru(k); if (shizu < -0.002f && wA < 0.5f && wK < 0.5f) { k.hip.y += shizu; k.sp = Q4.Axis(V3.right, -shizu * 1.1f) * k.sp; }
            // ---- 道具 ----
            if (j == Otoko.J.Engi) { b.conT = engiCon; b.tateT = engiTate; } else { bool nage = o.nageT < 0.42f; bool te = j == Otoko.J.Tsuku || j == Otoko.J.Yoroke || bu && (j == Otoko.J.Tatsu || j == Otoko.J.Tobu || j == Otoko.J.Kawasu); b.conT = te ? (j == Otoko.J.Tsuku ? 2 : 0) : 1; b.tateT = j == Otoko.J.Suberu ? 3 : o.ukeru || j == Otoko.J.Tsuku || te && b.Id == "kamae" && wR < 0.4f && j == Otoko.J.Tatsu && !nage ? 0 : 1; }
            // ---- 目 ----
            float gx = 0, gy = 0; if (miruW > 0.01f) { var l = rq.Inv * (miru - (rp + rq * X(0, 1.66f, 0))); gx = Mt.Clamp(l.Yaw, -1.05f, 1.05f) * miruW; gy = Mt.Clamp(MathF.Atan2(l.y, MathF.Max(l.Flat, 0.1f)), -0.7f, 0.85f) * miruW; } lx = Mt.Damp(lx, gx, 0.10f, dt); ly = Mt.Damp(ly, gy, 0.10f, dt); b.rig.lookX = lx; b.rig.lookY = ly;
            b.Kumu(); var rig = b.rig; rig.pos = rp; rig.yaw = rq.YawOnly.y == 0 && rq.w == 1 ? 0 : o.yaw; rig.tomeru = true; rig.muki = rq; rig.Solve(dt); if (b.tateT == 3) { b.kakeQ = rq * Q4.Axis(V3.fwd, Mt.PI); b.kakeP = rp + rq * X(0, 2.02f + 0.17f, 0.02f); } b.Dogu(dt); Kao(j); was = j; mae0 = o.muku;
        }

        void Moto(Otoko.J j, bool bu)
        {
            switch (j)
            {
                case Otoko.J.Engi: if (o.engiKara >= 0) { b.Play(engi, o.engiFade, engiRate, o.engiKara); o.engiKara = -1; } else b.Keep(engi, o.engiFade, engiRate); break;
                case Otoko.J.Tsuku: if (was != j || o.tsukuHaji) { o.tsukuHaji = false; string c = o.tsukuN % 2 == 0 ? "tsuki" : "nagi"; var q = b.set.Get(c); float st = c == "tsuki" ? 0.30f : 0.34f, en = c == "tsuki" ? 0.98f : 1.12f; b.Play(c, 0.06f, (en - st) / o.tsukuLen, st); } break;
                case Otoko.J.Yoroke: if (was != j) b.Play("hidan", 0.05f, 1.3f); break;
                case Otoko.J.Tatsu: if (o.ukeru) { b.Keep("ukenagasu", 0.09f); b.rate = b.time < 0.42f ? 2.2f : 0; } else if (bu) b.Keep("kamae", 0.16f); else b.Keep("taiki", 0.30f); break;
                default: b.Keep(bu ? "kamae" : "taiki", 0.2f); break;
            }
        }
        void Kao(Otoko.J j) { if (kaoE != null) { kao = kaoE; return; } switch (j) { case Otoko.J.Engi: { var f = b.cur.face; kao = f.Length > 0 ? f[0] : "egao"; break; } case Otoko.J.Tsuku: kao = "surudoi"; break; case Otoko.J.Yoroke: kao = "itami"; break; case Otoko.J.Suberu: case Otoko.J.Modoru: kao = "warai"; break; case Otoko.J.Noboru: kao = o.aku < 0.22f ? "itami" : u.yure > 0.2f ? "me" : "egao"; break; case Otoko.J.Tobu: kao = o.ochiru > 6 ? "me" : "egao"; break; default: kao = o.busou > 0 || sv > 3 ? "me" : "egao"; break; } }

        // ---------- 足もとの地面（根もとから見た高さ） ----------
        float Take(float x, float z) { var q = rp + rq * X(x, 0, z); if (a.Ray(q + V3.up * 0.55f, -V3.up, 1.05f, Atari.MARUGOTO, out var h) && h.n.y > 0.4f) return Mt.Clamp(h.p.y - rp.y, -0.35f, 0.45f); if (!o.naka) { float g = o.jimen(q.x, q.z) - rp.y; if (g > -0.4f && g < 0.45f) return g; } return 0; }

        // ---------- 走る ----------
        void Hashiru(float d, bool bu)
        {
            float r = Mt.Sat((sv - 1.2f) / 5.0f), L = Mt.Lerp(1.45f, 3.45f, r), st = Mt.Lerp(0.60f, 0.29f, r), half = L * st * 0.5f; phi = Fr(phi + d / L); float w = phi * Mt.TAU; m.hip = X(0.02f * MathF.Sin(w), Mt.Lerp(0.945f, 0.885f, r) + Mt.Lerp(0.018f, 0.045f, r) * MathF.Cos(2 * w + 0.5f), 0.02f); float ln = Mt.Lerp(2, 9, r) * D, sw = MathF.Sin(w + 0.4f);
            m.hq = Q4.Yaw(-7 * D * r * sw) * Q4.Axis(V3.right, ln) * Q4.Axis(V3.fwd, 2.5f * D * MathF.Sin(w)); m.sp = Q4.Yaw(5 * D * sw) * Q4.Axis(V3.right, ln * 0.55f); m.ch = Q4.Yaw((7 + 7 * r) * D * sw) * Q4.Axis(V3.right, ln * 0.35f); m.nk = Q4.Axis(V3.right, -ln * 0.5f); m.hd = Q4.Yaw(-6 * D * sw) * Q4.Axis(V3.right, -ln * 0.9f);
            for (int i = 0; i < 2; i++)
            {
                float sg = i == 0 ? -1 : 1, p = Fr(phi + (i == 0 ? 0 : 0.5f)), z, y, pit; if (p < st) { float t = p / st; z = Mt.Lerp(half, -half, t); y = 0.10f + 0.085f * Mt.Step(0.55f, 1, t); pit = Mt.Lerp(-12, 0, Mt.Sat(t * 5)) + 38 * Mt.Step(0.55f, 1, t); }
                else { float t = (p - st) / (1 - st), e = t * t * (3 - 2 * t); z = Mt.Lerp(-half, half, Mt.Lerp(t, e, 0.6f)) + 0.10f * r * MathF.Sin(t * Mt.PI); y = 0.10f + 0.085f * (1 - t) + Mt.Lerp(0.09f, 0.40f, r) * MathF.Sin(Mt.PI * MathF.Pow(t, 0.80f)); pit = Mt.Lerp(38, -14, t) + 42 * r * MathF.Sin(Mt.PI * MathF.Pow(t, 0.7f)) * (1 - t); }
                float x = sg * Mt.Lerp(0.11f, 0.075f, r); m.ashi[i] = X(x, y + Take(x, z), z); m.hiza[i] = X(sg * 0.10f, 0.1f, 1); m.ashiQ[i] = Q4.Yaw(sg * 5 * D) * Q4.Axis(V3.right, pit * D); m.tsuma[i] = -MathF.Max(0, pit) * 0.7f * D;
                // 腕は、足と逆に
                float aw = MathF.Sin(w + (i == 0 ? Mt.PI : 0) + 0.5f) * Mt.Lerp(0.55f, 1, r); if (i == 1 && bu) { m.te[1] = X(0.37f, 0.99f + 0.03f * MathF.Cos(2 * w), -0.30f + 0.05f * aw); m.hiji[1] = X(0.7f, 0.15f, -0.7f); m.teQ[1] = b.TeT(1, X(-0.2f, -0.95f, 0.28f), X(0.16f, -0.30f, -0.94f)); }
                else { m.te[i] = X(sg * (0.29f - 0.10f * MathF.Max(0, aw)), Mt.Lerp(0.96f, 1.12f, r) + 0.13f * aw * r, 0.06f + (0.10f + 0.20f * r) * aw); m.hiji[i] = X(sg * 0.35f, -0.25f, -1); m.teQ[i] = b.Te(i, X(-sg * 0.25f, Mt.Lerp(-0.8f, 0.35f, r), 0.85f), X(-sg * 1, 0, 0.1f)); }
                m.sakotsu[i] = Q4.id; m.nigi[i] = 0.55f + 0.35f * r; m.hiraku[i] = 0;
            }
        }
        // ---------- 受けながら、すり足 ----------
        void SuriAshi(float d) { m.Copy(b.k); phi = Fr(phi + d / 1.1f); for (int i = 0; i < 2; i++) { float p = Fr(phi + i * 0.5f), t = p < 0.6f ? p / 0.6f : (p - 0.6f) / 0.4f; float s = p < 0.6f ? Mt.Lerp(1, -1, t) : Mt.Lerp(-1, 1, S1(t)); var v = rq.Inv * o.v; v.y = 0; m.ashi[i] += v.Unit * (0.20f * s); if (p >= 0.6f) m.ashi[i].y += 0.05f * MathF.Sin(t * Mt.PI); } }
        // ---------- かわす：足だけがすべり、上は涼しい顔 ----------
        void Kawasu()
        {
            float s = Mt.Sat(o.jt / 0.44f), c = MathF.Sin(MathF.PI * MathF.Pow(s, 0.7f)); var v = rq.Inv * o.v; float back = o.kawasuUshiro ? -1 : 1; m.hip = X(0, 0.95f - 0.24f * c, -0.05f * back * c); m.hq = Q4.Axis(V3.right, -10 * D * c * back); m.sp = Q4.Axis(V3.right, -4 * D * c * back); m.ch = Q4.Axis(V3.right, 3 * D * c); m.nk = Q4.id; m.hd = Q4.Axis(V3.right, 8 * D * c * back);
            for (int i = 0; i < 2; i++) { float sg = i == 0 ? -1 : 1, z = (i == 0 ? 1 : -1) * 0.46f * c * back; m.ashi[i] = X(sg * 0.10f, 0.10f + (i == 1 ? 0.05f * c : 0) + Take(sg * 0.1f, z), z); m.hiza[i] = X(sg * 0.15f, 0, 1); m.ashiQ[i] = Q4.Axis(V3.right, (i == 0 ? -6 : 24) * c * D); m.tsuma[i] = 0; m.te[i] = X(sg * 0.07f, 1.03f - 0.20f * c, -0.22f); m.hiji[i] = X(sg * 1, 0, -0.5f); m.teQ[i] = b.Te(i, X(-sg * 0.9f, -0.35f, -0.1f), X(0, 0.1f, 1)); m.sakotsu[i] = Q4.id; m.nigi[i] = 0.4f; m.hiraku[i] = 0; }
        }
        // ---------- 空中 ----------
        void Sora(bool bu)
        {
            float up = Mt.Step(-2.5f, 4.5f, o.v.y), fall = Mt.Step(5, 12, o.ochiru), q = tn * 9; m.hip = X(0, 0.96f, 0); m.hq = Q4.Axis(V3.right, Mt.Lerp(Mt.Lerp(-4, 8, up), 34, fall) * D); m.sp = Q4.Axis(V3.right, Mt.Lerp(4, 7, up) * D); m.ch = Q4.Axis(V3.right, Mt.Lerp(-3, 4, up) * D); m.nk = Q4.Axis(V3.right, -8 * fall * D); m.hd = Q4.Axis(V3.right, -14 * fall * D);
            for (int i = 0; i < 2; i++)
            {
                float sg = i == 0 ? -1 : 1, fl = MathF.Sin(q + i * 2.4f); var fu = i == 0 ? X(-0.10f, 0.50f, 0.26f) : X(0.11f, 0.12f, -0.20f); var fd = i == 0 ? X(-0.15f, 0.26f, 0.12f) : X(0.15f, 0.16f, -0.10f); var ff = X(sg * 0.24f, 0.30f + 0.07f * fl, -0.42f + 0.05f * fl); m.ashi[i] = V3.Lerp(V3.Lerp(fd, fu, up), ff, fall); m.hiza[i] = X(sg * 0.25f, 0.1f, 1); m.ashiQ[i] = Q4.Axis(V3.right, Mt.Lerp(Mt.Lerp(18, i == 0 ? 10 : 48, up), 60, fall) * D); m.tsuma[i] = 0;
                var hu = i == 0 ? X(-0.42f, 1.62f, 0.26f) : X(0.46f, 1.18f, -0.22f); var hd = X(sg * 0.66f, 1.42f + 0.03f * fl, 0.02f); var hf = X(sg * 0.74f, 1.62f + 0.06f * fl, 0.10f - 0.05f * fl); if (i == 1 && bu) hu = hd = X(0.50f, 1.08f, -0.26f); m.te[i] = V3.Lerp(V3.Lerp(hd, hu, up), hf, fall); m.hiji[i] = X(sg * 0.3f, -0.4f, -1); var f = (m.te[i] - X(sg * 0.2f, 1.45f, 0)).Unit; m.teQ[i] = i == 1 && bu ? b.TeT(1, X(0.1f, -0.95f, 0.28f), X(0.30f, -0.25f, -0.90f)) : b.Te(i, f, X(0, -1, 0.15f)); m.sakotsu[i] = Q4.Axis(V3.fwd, sg * 7 * D); m.nigi[i] = i == 1 && bu ? 0.9f : 0; m.hiraku[i] = i == 1 && bu ? 0 : 0.9f;
            }
        }

        // ---------- 登る ----------
        static readonly V3[] ID = { new V3(-0.23f, 1.60f, 0.42f), new V3(0.23f, 1.60f, 0.42f), new V3(-0.17f, 0.36f, 0.42f), new V3(0.17f, 0.36f, 0.42f) };
        void Noboru(float dt)
        {
            var R = rq * V3.right; V3 U = rq * V3.up, N = rq * V3.fwd * -1; float go = o.j == Otoko.J.Noboru ? o.noboriV : 0; var mv = o.noboriM; bool tobi = o.tobiT > 0;
            // 体の遅れ：つかんだ装甲が急に動くと、体が振られる
            if (dt > 0) { var v = o.bone >= 0 ? a.Hako(o.bone, o.cTen) * (1 / dt) : V3.zero; var acc = (v - vel) * (1 / dt); vel = v; if (acc.Len > 90) acc = acc.Unit * 90; furiV += (furi * -46 - furiV * 6.5f - acc * 1.0f) * dt; furi += furiV * dt; if (furi.Len > 0.62f) furi = furi.Unit * 0.62f; }
            float yu = Mt.Step(0.10f, 0.34f, furi.Len); hana = hana ? furi.Len > 0.12f : furi.Len > 0.24f; var fr = rq.Inv * furi; fr.z = MathF.Min(fr.z, 0.05f); bool shi = o.shigami && !tobi;
            for (int i = 0; i < 4; i++)
            {
                ref var t = ref ts[i]; bool hand = i < 2; if (!hand && hana || tobi) { t.on = false; continue; }
                var want = rp + rq * ID[i] + mv * (go > 0.2f ? 0.20f : 0); if (!t.on) { t.on = true; Tsukamu(ref t, want, N, U); t.from = t.to; t.t = 1; continue; }
                var w = a.Out(t.bone, t.l); float err = (w - want).Len; int other = i == 0 ? 1 : i == 1 ? 0 : i == 2 ? 3 : 2, cross = i == 0 ? 3 : i == 1 ? 2 : i == 2 ? 1 : 0;
                if (t.t >= 1 && err > (go > 0.2f ? 0.27f : 0.40f) && ts[other].t >= 1) { t.from = w; Tsukamu(ref t, want + mv * (go > 0.2f ? 0.16f : 0), N, U); t.t = 0; } if (err > 0.95f) { Tsukamu(ref t, want, N, U); t.t = 1; }
                if (t.t < 1) t.t = MathF.Min(1, t.t + dt / Mt.Lerp(0.22f, 0.13f, Mt.Sat(go / 2.7f)));
            }
            float ph = 0; for (int i = 0; i < 2; i++) if (ts[i].on) ph += (i == 0 ? -1 : 1) * (1 - ts[i].t); float cl = Mt.Lerp(0.13f, 0.20f, shi ? 1 : 0);
            m.hip = X(-0.05f * ph, 0.88f, cl) + fr * 0.75f; var mr = rq.Inv * mv; m.hq = Q4.Axis(V3.fwd, (-9 * mr.x + 5 * ph) * D * Mt.Sat(go)) * Q4.Axis(V3.right, (4 - fr.y * 20) * D) * Q4.Yaw(fr.x * -0.7f); m.sp = Q4.Axis(V3.right, (shi ? 12 : 5) * D) * Q4.Axis(V3.fwd, fr.x * 0.5f); m.ch = Q4.Axis(V3.right, (shi ? 8 : 0) * D); m.nk = Q4.Axis(V3.right, (shi ? 10 : -14) * D); m.hd = Q4.Axis(V3.right, (shi ? 12 : -18) * D) * Q4.Yaw(mr.x * 0.45f);
            if (tobi) { float e = Mt.Sat((0.40f - o.tobiT) / 0.12f) * Mt.Step(0, 0.08f, o.tobiT + 0.03f); m.hip = X(0, 0.92f + 0.05f * e, 0.06f); m.hq = Q4.Axis(V3.right, -6 * D) * Q4.Axis(V3.fwd, -mr.x * 26 * D); m.sp = Q4.Axis(V3.right, -5 * D); m.ch = m.sp; m.nk = Q4.Axis(V3.right, -10 * D); m.hd = m.nk; }
            for (int i = 0; i < 2; i++)
            {
                float sg = i == 0 ? -1 : 1; V3 hw, n; if (ts[i].on) { var t = ts[i]; var w = a.Out(t.bone, t.l); n = a.OutD(t.bone, t.n); float s = S1(Mt.Sat(t.t)); hw = V3.Lerp(t.from, w, s) + n * (0.055f + 0.15f * MathF.Sin(s * Mt.PI)); } else { n = N; hw = rp + rq * (tobi ? mr * 0.62f + X(sg * 0.20f, 1.42f, 0.26f) : ID[i]); }
                var nl = rq.Inv * n; var hl = rq.Inv * (hw - rp); m.te[i] = hl - X(0, 0.085f, 0) - nl * -0.02f; m.hiji[i] = X(sg * 0.8f, -0.75f, -0.35f); m.teQ[i] = b.Te(i, X(-sg * 0.12f, 1, 0) - nl * 0.10f, nl * -1 + X(0, -0.12f, 0)); m.sakotsu[i] = Q4.Axis(V3.fwd, sg * Mt.Clamp((hl.y - 1.38f) * 60, 0, 24) * D); m.nigi[i] = ts[i].on && ts[i].t < 0.6f ? 0.15f : 0.72f; m.hiraku[i] = 0;
                int f = i + 2; if (ts[f].on) { var t = ts[f]; var w = a.Out(t.bone, t.l); n = a.OutD(t.bone, t.n); float s = S1(Mt.Sat(t.t)); var fw = V3.Lerp(t.from, w, s) + n * (0.17f + 0.12f * MathF.Sin(s * Mt.PI)); nl = rq.Inv * n; m.ashi[i] = rq.Inv * (fw - rp) + X(0, 0.02f, 0); m.ashiQ[i] = Karada.Ashi(nl * -1 + X(sg * 0.30f, 0.30f, 0), X(0, 1, 0) + nl * 0.35f); }
                else { float sw = MathF.Sin(tn * 7 + i * 2); m.ashi[i] = tobi ? (i == 0 ? X(-0.14f, 0.50f, 0.14f) : X(0.13f, 0.02f, -0.16f)) : X(sg * 0.13f, 0.06f + (i == 0 ? 0.05f : 0) + 0.03f * sw, 0.02f) + fr * (1.55f + 0.2f * sw); m.ashiQ[i] = Q4.Axis(V3.right, 42 * D); }
                m.hiza[i] = X(sg * 0.75f, 0.25f, 0.55f); m.tsuma[i] = -0.25f;
            }
        }
        void Tsukamu(ref Tsume t, V3 want, V3 N, V3 U) { if (a.Chikai(want + N * 0.10f, 0.75f, Atari.MARUGOTO, N, 0.0f, out var r)) { t.bone = r.bone; t.l = a.In(r.bone, r.p); t.n = a.InD(r.bone, r.n); t.to = r.p; } else { t.bone = o.bone; var q = want + N * (V3.Dot(o.cTen - want, N)); t.l = a.In(t.bone, q); t.n = a.InD(t.bone, N); t.to = q; } }

        // ---------- よじ登る ----------
        void Yojiru()
        {
            float s = o.YojiruT; var e = rq.Inv * (o.YojiruSaki - rp); float lift = Mt.Step(0.05f, 0.62f, s), st = Mt.Step(0.55f, 1, s); m.hip = X(0, Mt.Lerp(0.90f, 0.95f, st) - 0.20f * MathF.Sin(s * Mt.PI), Mt.Lerp(0.02f, 0.0f, st)); m.hq = Q4.Axis(V3.right, 26 * D * MathF.Sin(s * Mt.PI)); m.sp = Q4.Axis(V3.right, 14 * D * MathF.Sin(s * Mt.PI)); m.ch = Q4.id; m.nk = Q4.id; m.hd = Q4.Axis(V3.right, -16 * D * (1 - s));
            for (int i = 0; i < 2; i++) { float sg = i == 0 ? -1 : 1; var on = X(sg * 0.27f, e.y + 0.04f, MathF.Max(0.18f, e.z - 0.28f)); var rl = X(sg * 0.30f, 1.0f, 0.12f); m.te[i] = V3.Lerp(on, rl, st); m.hiji[i] = X(sg * 0.8f, 0.3f, -0.7f); m.teQ[i] = b.Te(i, V3.Lerp(X(-sg * 0.35f, 0.15f, 1), X(0, -1, 0.3f), st), X(0, -1, 0)); m.sakotsu[i] = Q4.id; m.nigi[i] = 0.3f; m.hiraku[i] = 0; var fl = i == 1 ? X(0.12f, Mt.Lerp(0.16f, e.y + 0.12f, Mt.Step(0.30f, 0.62f, s)), Mt.Lerp(0.05f, MathF.Max(0.10f, e.z), Mt.Step(0.30f, 0.62f, s))) : X(-0.12f, Mt.Lerp(0.08f, e.y + 0.11f, Mt.Step(0.55f, 0.95f, s)) + 0.12f * MathF.Sin(Mt.Sat((s - 0.55f) / 0.4f) * Mt.PI), Mt.Lerp(-0.05f, MathF.Max(-0.05f, e.z - 0.12f), Mt.Step(0.55f, 0.95f, s))); m.ashi[i] = fl; m.hiza[i] = X(sg * 0.30f, 0.2f, 1); m.ashiQ[i] = Q4.Axis(V3.right, (1 - st) * 24 * D); m.tsuma[i] = 0; }
        }
        // ---------- 線を滑る：三角定規を線にかけて、両手でぶらさがる ----------
        void Suberu()
        {
            float q = MathF.Sin(tn * 5.2f), tr = Mt.Sat(o.senV / 18); m.hip = X(0.02f * q, 0.94f, -0.16f * tr); m.hq = Q4.Axis(V3.right, (10 + 16 * tr) * D) * Q4.Axis(V3.fwd, 3 * q * D); m.sp = Q4.Axis(V3.right, -5 * D); m.ch = Q4.Axis(V3.right, -8 * D); m.nk = Q4.Axis(V3.right, -6 * D); m.hd = Q4.Axis(V3.right, -8 * D);
            for (int i = 0; i < 2; i++) { float sg = i == 0 ? -1 : 1; m.te[i] = X(sg * 0.43f, 1.955f, 0.0f); m.hiji[i] = X(sg * 0.9f, -0.5f, 0.2f); m.teQ[i] = b.Te(i, X(-sg * 0.15f, 1, 0.12f), X(0, 0.05f, 1)); m.sakotsu[i] = Q4.Axis(V3.fwd, sg * 20 * D); m.nigi[i] = 0.95f; m.hiraku[i] = 0; m.ashi[i] = X(sg * 0.10f, (i == 0 ? 0.42f : 0.20f) + 0.03f * MathF.Sin(tn * 6 + i * 2), -0.16f - 0.34f * tr); m.hiza[i] = X(sg * 0.2f, 0, 1); m.ashiQ[i] = Q4.Axis(V3.right, 50 * D); m.tsuma[i] = 0; }
        }
        // ---------- 線を引いて、足場へもどる ----------
        void Modoru()
        {
            var to = rq.Inv * (o.Saigo + V3.up * 0.6f - (rp + rq * X(0, 1.45f, 0))); var f = to.Unit; m.hip = X(0, 0.95f, 0); m.hq = Q4.Axis(V3.right, 20 * D); m.sp = Q4.Axis(V3.right, -4 * D); m.ch = Q4.Yaw(-16 * D); m.nk = Q4.id; m.hd = Q4.Axis(V3.right, -10 * D); for (int i = 0; i < 2; i++) { float sg = i == 0 ? -1 : 1; if (i == 1) { m.te[1] = X(0.16f, 1.46f, 0) + f * 0.54f; m.teQ[1] = b.Te(1, f, X(-1, 0, 0)); m.nigi[1] = 1; } else { m.te[0] = X(-0.62f, 1.25f, -0.18f); m.teQ[0] = b.Te(0, X(-0.8f, -0.3f, -0.2f), X(0, -1, 0)); m.nigi[0] = 0.2f; } m.hiji[i] = X(sg * 0.5f, -0.8f, -0.4f); m.sakotsu[i] = Q4.id; m.hiraku[i] = 0; m.ashi[i] = X(sg * 0.11f, i == 0 ? 0.40f : 0.18f, -0.34f + 0.04f * MathF.Sin(tn * 8 + i)); m.hiza[i] = X(sg * 0.2f, 0, 1); m.ashiQ[i] = Q4.Axis(V3.right, 48 * D); m.tsuma[i] = 0; }
        }
        // ---------- チョークを投げる：左手で、ひじから先の一振り ----------
        void Nageru(Kamae k)
        {
            float t = o.nageT; if (t > 0.42f) return; var dl = (rq.Inv * (o.nageP - (rp + rq * X(-0.19f, 1.46f, 0)))).Unit; dl.z = MathF.Max(dl.z, -0.35f); dl = dl.Unit; float w = Mt.Step(0, 0.05f, t) * (1 - Mt.Step(0.28f, 0.42f, t)), s = Mt.Step(0.07f, 0.17f, t); var hs = X(-0.19f, 1.46f, 0) + (rq.Inv * V3.zero); var bk = hs + X(-0.24f, 0.24f, -0.20f); var fw = hs + dl * 0.53f; k.te[0] = V3.Lerp(k.te[0], V3.Lerp(bk, fw, s), w); k.hiji[0] = V3.Lerp(k.hiji[0], X(-0.8f, -0.4f, -0.3f), w); k.teQ[0] = Q4.Mix(k.teQ[0], b.Te(0, V3.Lerp(X(0.1f, 0.9f, -0.5f), dl, s), V3.Lerp(X(0.3f, 0, 1), X(0, -1, 0.2f), s)), w); k.nigi[0] = Mt.Lerp(k.nigi[0], s > 0.7f ? 0 : 0.5f, w); k.hiraku[0] = Mt.Lerp(k.hiraku[0], s > 0.7f ? 1 : 0, w); k.ch = Q4.Mix(k.ch, Q4.Yaw(Mt.Lerp(-16, 20, s) * D) * k.ch, w);
        }
    }
}
