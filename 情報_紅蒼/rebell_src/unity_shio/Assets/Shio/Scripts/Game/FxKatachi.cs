using UnityEngine;

namespace Shio
{
    /// <summary>月の満ち欠けの光：弓の弦と矢、投げた満月の輪、月の的、矢であらわれる段、足もとの輪、ねらいの印、手の中の月が満ちる場面</summary>
    public sealed partial class Fx
    {
        static readonly Color ASAGI = new Color(0.36f, 0.95f, 0.92f), HOTARU = new Color(1.0f, 0.93f, 0.74f); static readonly float[] KAKE = { 0.62f, 0, -1 }; readonly int[] armWas = { 0, 0 }; readonly float[] swapT = { 9, 9 }; float pullT, yaT, waT, giftT = -1, markK; Vector3 markP; bool giftDone;
        static readonly Vector3[] ANA = { new Vector3(-0.30f, 0.30f, 0.26f), new Vector3(0.28f, 0.04f, 0.21f), new Vector3(-0.08f, -0.42f, 0.24f), new Vector3(0.44f, -0.44f, 0.13f), new Vector3(0.34f, 0.54f, 0.15f), new Vector3(-0.56f, -0.14f, 0.14f), new Vector3(0.66f, 0.18f, 0.11f) };
        /// <summary>手に入れる場面の間は 1。鏡の光の筋を、その間だけ消す</summary>
        float giftK, nagT;
        void KatachiReset() { giftK = 0; armWas[0] = armWas[1] = 0; swapT[0] = swapT[1] = 9; giftT = -1; markK = 0; giftDone = false; }
        Vector4 Dot { get { var g = T("glow"); float x = (g.x + g.z) * 0.5f, y = (g.y + g.w) * 0.5f; return new Vector4(x, y, x + 0.0005f, y + 0.0005f); } }

        /// <summary>月の満ち欠け。k = 光と影の境（0.62 三日月、0 半月、-1 満月）。al = 濃さ、ana = 模様も描く</summary>
        void Tsuki(Vector3 p, float r, float k, Color lit, float b, float al, float dark = 0.6f, bool ana = false)
        {
            if (al <= 0.01f || r <= 0.002f) return; var uv = Dot; int n = ana ? 26 : 14; Vector3 P(float x, float y) { return p + R * (x * r) + U * (y * r); } Color32 D = new Color(0.025f * al, 0.045f * al, 0.19f * al, dark * al), L0 = new Color(lit.r * 0.70f * al, lit.g * 0.86f * al, lit.b * al, 0.92f * al), L1 = new Color(Mathf.Min(1, lit.r * 1.05f) * al, Mathf.Min(1, lit.g * 1.02f) * al, lit.b * al, 0.92f * al); float y0 = -1, c0 = 0; for (int j = 1; j <= n; j++)
            {
                float y1 = -Mathf.Cos(Mathf.PI * j / n), c1 = Mathf.Sqrt(Mathf.Max(0, 1 - y1 * y1)); if (dark > 0 && k > -0.99f) glow.Quad(P(-c0, y0), P(-c1, y1), P(c1 * k, y1), P(c0 * k, y0), uv, D, D, D, D, 1); glow.Quad(P(c0 * k, y0), P(c1 * k, y1), P(c1, y1), P(c0, y0), uv, L0, L0, L1, L1, b); y0 = y1; c0 = c1;
            }
            if (!ana) return; var G = T("glow"); foreach (var q in ANA) { float c = Mathf.Sqrt(1 - q.y * q.y); if (q.x - q.z * 0.4f < c * k) continue; glow.Quad(P(q.x, q.y), R * (q.z * r * 1.5f), U * (q.z * r * 1.5f), G, new Color(0.16f * al, 0.30f * al, 0.62f * al, 0.55f * al), 1); }
        }
        /// <summary>二点をむすぶ、細い光</summary>
        void Line(Vector3 a, Vector3 b, float w, Color ca, Color cb, float k) { var d = b - a; if (d.sqrMagnitude < 1e-8f) return; var s = Vector3.Cross(d, (a + b) * 0.5f - eye).normalized * w; var g = T("glow"); float gx = (g.x + g.z) * 0.5f; Color32 A = ca, B = cb; glow.Quad(a - s, a + s, b + s, b - s, new Vector4(gx, g.y, gx + 0.0005f, g.w), A, A, B, B, k); }
        /// <summary>向き d に垂直な板</summary>
        void Facing(Vector3 p, Vector3 d, float s, float turn, Vector4 t, Color c, float k) { var x = Vector3.Cross(d, Vector3.up); if (x.sqrMagnitude < 1e-4f) x = Vector3.right; x.Normalize(); var y = Vector3.Cross(d, x); float cs = Mathf.Cos(turn) * s, sn = Mathf.Sin(turn) * s; glow.Quad(p, x * cs + y * sn, y * cs - x * sn, t, c, k); }
        /// <summary>向き d に垂直な、ひろがる輪</summary>
        void Ringed(Vector3 p, Vector3 d, float r, float w, Color c, Color c2, float k, float dur, float life) { arcs.Add(new Arc { o = p, q = Quaternion.FromToRotation(Vector3.up, d), a0 = -Mathf.PI, a1 = Mathf.PI, r = r, w = w, c = c, c2 = c2, k = k, dur = dur, life = life }); }

        // ---- 出来事 ----
        void KatachiEv(in Ev e, World w, Vector3 p, Vector3 d)
        {
            bool kg = e.j == 1, m = w.moon > 0; var a = kg ? KAGE : m ? PINK : MOONC; var hp = Hero.U(w.hero.p); switch (e.k)
            {
                case E.Form: if (e.j != 1) break; giftT = 0; giftDone = false; Ground(hp, 9, 1.0f, 1.1f, MOONC, 1.4f, "ring"); for (int i = 0; i < 60; i++) { float an = Rn(0, 6.28f), r = Rn(2.5f, 7); var q = hp + Dir(an) * r + Vector3.up * Rn(0.1f, 3.4f); Add(new Part { p = q, v = (hp + Vector3.up * 1.15f - q) * Rn(0.9f, 1.3f), s0 = 0.11f, s1 = 0.03f, life = Rn(0.7f, 1.4f), c = i % 4 == 0 ? PINK : i % 3 == 0 ? WHITE : MOONC, k = 2, tile = T("glow"), drag = 0.35f, wide = 1 }); } break;
                case E.Pull: { var D = kg ? twin : doll; if (D == null) break; if (e.i == 0) { Puff(D.Palm(1), Vector3.zero, 0.2f, 0.9f, 0.2f, a, 1.2f, "ring"); break; } var g = D.On(1, 0, 0.18f); Puff(g, Vector3.zero, 0.25f, 0.8f + 0.35f * e.i, 0.24f, a, 1.2f, "ring"); Puff(g, Vector3.zero, 0.5f, 0.9f + 0.4f * e.i, 0.14f, WHITE, 1.3f + 0.1f * e.i, "star"); for (int i = 0; i < 5 + 5 * e.i; i++) Spark(g, Random.onUnitSphere * Rn(1.5f, 3 + e.i * 1.6f), 0.12f, Rn(0.2f, 0.4f), i % 3 == 0 ? VIOLET : a, 2, 2); if (e.i == 3) { Ground(kg ? Hero.U(w.twin.me.p) : hp, 0.6f, 3.6f, 0.45f, a, 1.2f, "ring"); room.Flash(g, a * 1.0f, 4, 0.30f); } break; }
                case E.Loose:
                    {
                        int l = e.i; var q = p + d * 0.35f; Ringed(q, d, 0.34f + 0.20f * l, 0.12f + 0.05f * l, WHITE, a, 1.7f, 0.06f, 0.16f + 0.05f * l); Puff(q, Vector3.zero, 0.5f + 0.2f * l, 1.0f + 0.45f * l, 0.11f, WHITE, 1.8f, "star"); for (int i = 0; i < 6 + 5 * l; i++) Spark(q, d * Rn(3, 11 + 3 * l) + Random.insideUnitSphere * (2.2f + l), 0.15f, Rn(0.14f, 0.32f), i % 3 == 0 ? VIOLET : a, 2.1f, 1); if (l < 1) break;
                        for (int i = 1; i <= l; i++) Ringed(q + d * (0.9f * i), d, 0.46f + 0.30f * l - 0.12f * i, 0.10f, a, i % 2 == 0 ? VIOLET : a, 1.6f, 0.05f + 0.05f * i, 0.24f); var f = kg ? Hero.U(w.twin.me.p) : hp; var bk = -d; bk.y = 0; for (int i = 0; i < 8 * l; i++) Spark(f + Vector3.up * Rn(0.05f, 0.5f), bk * Rn(1, 5) + Random.insideUnitSphere * 1.6f, 0.14f, Rn(0.2f, 0.45f), SPRAY, 1.5f, 6); if (l > 1) { room.Flash(q, a * (0.8f + 0.5f * l), 5 + 2 * l, 0.35f); Ground(f, 0.6f, 2.6f + l, 0.35f, a, 1.5f, "ring"); Petals(q, 5 * l, 4, 1, new Color(0.76f, 0.94f, 1.12f)); room.Ripple(f, 1.2f); } break;
                    }
                case E.Stick: Puff(p, Vector3.zero, 0.3f, e.i == 1 ? 0.7f : 1.3f, 0.16f, a, 1.6f, e.i == 1 ? "glow" : "star"); if (e.i == 0) Stars(p, 8, 1.5f, 5, MOONC, WHITE); break;
                case E.Throw: Cut(p, Mathf.Atan2(d.x, d.z), 0, 0, 120, -80, 1.7f, 0.5f, kg ? LILAC : WHITE, a, 1.9f, 0.08f, 0.2f); Puff(p, Vector3.zero, 0.6f, 2.0f, 0.16f, a, 1.4f, "ring"); for (int i = 0; i < 10; i++) Spark(p, d * Rn(4, 12) + Random.insideUnitSphere * 3, 0.18f, Rn(0.15f, 0.3f), i % 3 == 0 ? VIOLET : a, 2, 1); break;
                case E.Catch: if (e.i == 1) { Puff(p, Vector3.zero, 1.2f, 0.2f, 0.25f, a, 1.2f, "ring"); break; } { var D = kg ? twin : doll; var g = D != null ? D.Palm(0) : p; Puff(g, Vector3.zero, 1.5f, 0.3f, 0.18f, a, 1.5f, "ring"); Puff(g, Vector3.zero, 0.4f, 1.3f, 0.13f, WHITE, 1.9f, "star"); Stars(g, 8, 1.5f, 5, a, WHITE); break; }
                case E.Mato:
                    if (e.i == 9) { Puff(p, Vector3.zero, 2.6f, 0.4f, 0.35f, ROSE, 1.7f, "ring"); Stars(p, 14, 2, 6, ROSE, VIOLET); foreach (var q in w.room.matos) if (q.kind == 0) { var z = Hero.U(q.p); for (int i = 0; i < 8; i++) Puff(z + Random.insideUnitSphere * 0.5f, Vector3.down * Rn(0.3f, 1.4f), 0.10f, 0.03f, Rn(0.5f, 1.1f), VIOLET, 1.5f, "glow", 0, 0.4f); } break; }
                    { var c = e.i == 1 ? HOTARU : e.i == 2 ? ASAGI : MOONC; Puff(p, Vector3.zero, 1.2f, 5.0f, 0.26f, WHITE, 2.1f, "star"); Puff(p, Vector3.zero, 0.8f, 4.6f, 0.45f, c, 1.7f, "ring"); Puff(p, Vector3.zero, 0.8f, 3.6f, 0.30f, c, 1.4f, "burst"); Stars(p, 26, 3, 10, c, WHITE, 3); Petals(p, 20, 3.5f, 1.2f, new Color(0.80f, 0.95f, 1.12f)); room.Flash(p, c * 2, 10, 0.6f); if (e.i == 1) foreach (var s in w.room.slabs) if (s.kind == 9 && s.grp == (int)e.a) { var q = Hero.U(s.p0); for (int i = 0; i < 16; i++) { float u = i / 15f; Puff(Vector3.Lerp(p, q, u) + Vector3.up * (Mathf.Sin(u * Mathf.PI) * 1.2f), Vector3.zero, 0.22f, 0.04f, 0.35f + 0.45f * u, i % 4 == 0 ? WHITE : c, 2, "glow", 0, 1); } Ground(q, 0.5f, 5, 0.6f, c, 1.7f, "ring"); Rising(q, 20, s.r, c); }
                        if (e.i == 2) { var q = new Vector3(hp.x, w.room.sea + 0.15f, hp.z); Ground(q, 2, 26, 1.2f, ASAGI, 1.5f, "ring"); Ground(q, 1, 17, 1.5f, WHITE, 1.0f, "ring2"); for (int i = 0; i < 50; i++) { var u = Random.insideUnitCircle * 8; Spark(q + new Vector3(u.x, 0.2f, u.y), Vector3.up * Rn(3, 9), 0.18f, Rn(0.4f, 0.9f), SPRAY, 1.6f, 11); } } break; }
                case E.Plate: Ground(p, 0.6f, 5.2f, 0.45f, WHITE, 1.8f, "ring"); Ground(p, 0.4f, 3.6f, 0.7f, MOONC, 1.4f, "ring2"); Puff(p + Vector3.up * 0.2f, Vector3.zero, 0.8f, 3.4f, 0.18f, MOONC, 1.6f, "star"); Petals(p, 12, 3, 0.8f, new Color(0.76f, 0.94f, 1.12f)); for (int i = 0; i < 18; i++) Spark(p + Dir(i * 0.349f) * 1.0f, Dir(i * 0.349f) * Rn(1.5f, 4) + Vector3.up * Rn(0.2f, 1.6f), 0.14f, Rn(0.2f, 0.45f), i % 3 == 0 ? WHITE : MOONC, 2, 4); room.Flash(p + Vector3.up * 0.4f, MOONC * 1.8f, 6, 0.4f); break;
                case E.Hold: Puff(p, Vector3.zero, 0.6f, 3.4f, 0.24f, WHITE, 2, "star"); Puff(p, Vector3.zero, 2.6f, 1.2f, 0.4f, LILAC, 1.6f, "ring"); Stars(p, 18, 2, 8, MOONC, WHITE); room.Flash(p, MOONC * 1.6f, 7, 0.4f); break;
            }
        }
        /// <summary>弓と輪の、技ごとの弧</summary>
        void KatachiStrike(string s, int i, World w, Rui h, Vector3 o, float y, Color a, Color WHITE)
        {
            var g = Hero.U(h.p); switch (s)
            {
                case "y3": Cut(o + Dir(y) * 0.3f, y, 0, 0, 62, -62, 1.9f, 0.55f, WHITE, a, 1.9f, 0.07f, 0.2f); break;
                case "w1": Cut(o, y, 4, 7, 155, -125, 2.55f, 0.85f, WHITE, a, 2.0f, 0.10f, 0.22f); Splash(g, 1.0f, 12, 3); room.Ripple(g, 0.9f); break;
                case "w2": Cut(o - Vector3.up * 0.05f, y + i * 1.6f, 0, i == 0 ? -8 : 8, 178, -178, 2.65f + 0.15f * i, i == 0 ? 0.75f : 0.95f, WHITE, i == 0 ? VIOLET : a, 2.0f, 0.12f, 0.22f); Splash(g, 1.3f, 14, 3.4f); room.Ripple(g, 1.1f); if (i == 1) Petals(o, 10, 5, 1, new Color(1, 0.82f, 1)); break;
                case "w3":      // 月が落ちる：縦の大きな弧と、床を走る輪
                    { Cut(o + Vector3.up * 0.35f + Dir(y) * 0.4f, y, 0, 86, 150, -80, 2.75f, 1.05f, WHITE, a, 2.3f, 0.09f, 0.28f); var q = g + Dir(y) * 1.1f; Ground(q, 1, 8.4f, 0.42f, WHITE, 1.9f, "ring"); Ground(q, 0.6f, 6.2f, 0.65f, a, 1.6f, "ring2"); Puff(q + Vector3.up * 0.5f, Vector3.zero, 1.3f, 4.4f, 0.20f, a, 1.8f, "burst"); for (int j = 0; j < 16; j++) Spark(q + Dir(j * 0.393f) * 0.5f, Dir(j * 0.393f) * Rn(4, 10) + Vector3.up * Rn(2, 6), 0.24f, Rn(0.3f, 0.6f), j % 3 == 0 ? VIOLET : a, 2.2f); Splash(q, 2.0f, 40, 7); room.Ripple(q, 2.2f); Petals(q + Vector3.up, 24, 6, 3, new Color(1, 0.82f, 1)); room.Flash(q + Vector3.up, a * 2.2f, 9); break; }
                case "wa": Cut(o, y + i * 2, 0, i == 0 ? 16 : -14, 178, -178, 2.5f + 0.2f * i, 0.8f, WHITE, i == 0 ? a : VIOLET, 2.0f, 0.12f, 0.22f); break;
            }
        }

        // ---- 毎コマ ----
        void Katachi(World w, float dt, float hd, float fd)
        {
            giftK = Mathf.MoveTowards(giftK, w.gift > 0.15f ? 1 : 0, dt * (w.gift > 0 ? 5 : 1.2f)); var h = w.hero; Swap(0, h, doll, w, dt); if (twin != null && w.twin.On) Swap(1, w.twin.me, twin, w, dt); if (doll != null && w.gift <= 0) Tsuru(w, h, doll, hd); if (twin != null && w.twin.On && w.twin.see > 0.6f) Tsuru(w, w.twin.me, twin, fd); foreach (var r in w.wa) if (r.on) Mawaru(w, r, r.who == 1 ? fd : hd); Ya(w, hd); Mato(w, dt); Nerai(w, dt); if (giftT >= 0) Uke(w, dt);
        }
        /// <summary>形がかわった：手もとの光と、うしろに一瞬うかぶ月</summary>
        void Swap(int who, Rui h, Doll D, World w, float dt)
        {
            if (h.arm != armWas[who]) { armWas[who] = h.arm; if (D != null && !w.free) { swapT[who] = 0; var a = who == 1 ? KAGE : MOONC; var g = h.arm == 2 ? D.Palm(0) : D.Palm(1); Puff(g, Vector3.zero, 0.4f, 1.7f, 0.16f, WHITE, 1.9f, "star"); Puff(g, Vector3.zero, 0.2f, 1.6f, 0.26f, a, 1.5f, "ring"); for (int i = 0; i < 12; i++) Spark(g, Random.onUnitSphere * Rn(1.5f, 5), 0.13f, Rn(0.2f, 0.4f), i % 3 == 0 ? VIOLET : a, 2, 2); Petals(g, 5, 2, 0.8f, who == 1 ? new Color(0.72f, 0.60f, 1.05f) : new Color(0.76f, 0.94f, 1.12f), 0.055f); } }
            float t = swapT[who] += dt; if (t > 0.55f || w.gift > 0) return; float u = t / 0.55f, al = Mathf.Min(1, t * 16) * (1 - u) * (1 - u) * 0.62f; var c = Hero.U(h.p) + Vector3.up * 1.15f; c += (c - eye).normalized * 0.9f; var col = who == 1 ? LILAC : new Color(0.62f, 0.86f, 1.0f); Glow(c, 1.9f, (who == 1 ? KAGE : MOONC) * (0.5f * al), 1); Tsuki(c, 0.72f + 0.16f * u, KAKE[Mathf.Clamp(h.arm, 0, 2)], col, 0.95f, al, 0.35f);
        }
        /// <summary>弓：光の弦、半月の光、つがえた矢</summary>
        void Tsuru(World w, Rui h, Doll D, float dt)
        {
            if (D.arm != 1 || D.hero.gone > 0.5f || h.st == Rui.St.Dead) return; bool kg = h.who == 1; var a = kg ? KAGE : w.moon > 0 ? PINK : MOONC; var wh = kg ? LILAC : WHITE; const float E1 = 0.86f; Vector3 t1 = D.Limb(E1), t0 = D.Limb(-E1), m = (t0 + t1) * 0.5f, g = D.On(1, 0, 0), ax = (g - m).normalized, q = m; bool pull = h.st == Rui.St.Pull, shoot = h.st == Rui.St.Atk && h.Now != null && h.Now.arrows > 0; float next = h.NextHit; var hand = D.Palm(0); bool held = (pull || shoot && next < 8 && next > 0) && Vector3.Dot(hand - g, D.Aim) < 0.02f - (g - m).magnitude; float k = pull ? Mathf.Clamp01(h.pull / 1.45f) : 0; int lv = pull ? h.Lv : 0;
            if (held) q = hand; else if (shoot && next > 8) q = m + ax * (0.075f * Mathf.Sin(h.t * 95) * Mathf.Exp(-Mathf.Max(0, h.t - 0.1f) * 11)); float lit = held ? 0.42f + 0.58f * k : shoot ? 0.45f : 0.20f; Color sc = wh * (0.55f + 0.45f * lit); sc.a = 0; Line(t0, q, 0.020f, sc, sc, 1.5f); Line(q, t1, 0.020f, sc, sc, 1.5f);
            {   // 弧と弦のあいだに、半月の光
                var uv = Dot; const int n = 14; Vector3 a0 = default, b0 = default; Color32 c0 = default, d0 = default; for (int i = 0; i <= n; i++) { float u = Mathf.Lerp(-E1, E1, (float)i / n); var A = D.Limb(u); var B = u < 0 ? Vector3.Lerp(t0, q, (u + E1) / E1) : Vector3.Lerp(q, t1, u / E1); float f = lit * Mathf.Sin(Mathf.PI * Mathf.Clamp01((float)i / n)); Color32 c = new Color(a.r * 0.42f * f, a.g * 0.42f * f, a.b * 0.48f * f, 0.05f * f), d = new Color(a.r * 0.10f * f, a.g * 0.10f * f, a.b * 0.14f * f, 0); if (i > 0) glow.Quad(b0, a0, A, B, uv, d0, c0, c, d, 1.0f); a0 = A; b0 = B; c0 = c; d0 = d; }
            }
            if (!held) return; var dir = (g - q).normalized; var tip = g + dir * (0.26f + 0.10f * lv); var mid = (q + tip) * 0.5f; float L = (tip - q).magnitude; var sd = Vector3.Cross(dir, mid - eye).normalized; glow.Quad(mid, dir * (L * 0.55f), sd * (0.075f + 0.022f * lv), T("streak"), a * 0.85f, 1.3f + 0.1f * lv); glow.Quad(mid, dir * (L * 0.52f), sd * (0.026f + 0.008f * lv), T("streak"), wh, 2.0f); Glow(tip, 0.24f + 0.09f * lv + 0.02f * k * Mathf.Sin(time * 31), a * (0.45f + 0.04f * lv), 1.1f); if (lv > 0) { glow.Quad(tip, R * (0.34f + 0.13f * lv), U * (0.34f + 0.13f * lv), T("star"), a * 0.55f, 1.0f); Tsuki(tip + (eye - tip).normalized * 0.05f, 0.060f + 0.018f * lv, KAKE[lv - 1], wh, 1.25f, 1, 0.30f); }
            for (int i = 0; i < lv; i++) Facing(g + dir * (0.10f + 0.20f * i), dir, 0.40f + 0.10f * i, time * (i % 2 == 0 ? 3.4f : -4.6f) + i, T(i % 2 == 0 ? "ring2" : "ring"), (i == 2 ? wh : a) * 0.70f, 1.05f); if (!pull || dt <= 0) return; pullT += dt * (18 + 40 * k); while (pullT > 1) { pullT -= 1; var o = Random.onUnitSphere * Rn(0.8f, 1.7f); Spark(tip + o, -o * Rn(2.4f, 3.4f), 0.13f, Rn(0.22f, 0.36f), Random.value < 0.3f ? wh : a, 1.9f, 0); }
        }
        /// <summary>とんでいる月の矢</summary>
        void Ya(World w, float dt)
        {
            foreach (var y in w.arrows)
            {
                if (!y.on) continue; var p = Hero.U(y.p); var d = Hero.U(y.v).normalized; int l = y.lv; var a = w.moon > 0 ? PINK : l > 1 ? new Color(0.36f, 0.72f, 1.0f) : MOONC; float L = Mathf.Min(l > 0 ? 2.5f + 0.8f * l : 1.7f, (p - Hero.U(y.from)).magnitude + 0.35f), wd = 0.13f + 0.07f * l; var sd = Vector3.Cross(d, p - eye).normalized; float end = Mathf.Abs(Vector3.Dot(d, (p - eye).normalized)); end = end * end * end * end; wd *= 1 - 0.55f * end; glow.Quad(p - d * (L * 0.45f), d * (L * 0.55f), sd * (wd * 1.9f), T("streak"), a * (0.9f - 0.35f * end), 1.5f + 0.15f * l); glow.Quad(p - d * (L * 0.32f), d * (L * 0.42f), sd * (wd * 0.75f), T("streak"), WHITE, 2.4f); Glow(p, 0.34f + 0.20f * l, a * 0.7f, 1.5f); { float z = (0.55f + 0.30f * l) * (0.5f + 0.9f * end) * (0.88f + 0.12f * Mathf.Sin(time * 47)); glow.Quad(p, R * z, U * z, T("star"), WHITE * (0.35f + 0.55f * end), 1.6f); } if (dt <= 0) continue;
                Add(new Part { p = p - d * (L * 0.5f), v = d * 0.6f, s0 = L * 1.05f, s1 = L * 0.8f, life = 0.13f + 0.05f * l, c = a * (1 - 0.62f * end), k = 1.0f + 0.25f * l * (1 - end), tile = T("streak"), mode = 1, wide = (0.060f + 0.045f * l) * (1 - 0.35f * end) / (0.16f * Mathf.Max(0.5f, L)) }); yaT += dt * (30 + 36 * l); while (yaT > 1) { yaT -= 1; Puff(p - d * Rn(0, L * 0.5f) + Random.insideUnitSphere * (0.10f + 0.08f * l), Random.insideUnitSphere * 0.8f, 0.10f, 0.02f, Rn(0.25f, 0.55f), Random.value < 0.35f ? WHITE : a, 1.8f, "glow", 0, 1); }
            }
        }
        /// <summary>手をはなれて、まわる満月の輪</summary>
        void Mawaru(World w, Wa r, float dt)
        {
            bool kg = r.who == 1; var a = kg ? KAGE : w.moon > 0 ? PINK : MOONC; var p = Hero.U(r.p); var q = Doll.Tobi(r); float s = Doll.Rinsz(r) * Doll.RIN * 1.10f; Vector3 X = q * Vector3.right, Y = q * Vector3.up; var g = T("glow"); float gx = (g.x + g.z) * 0.5f, gy = (g.y + g.w) * 0.5f; const int n = 60; Vector3 i0 = default, o0 = default; Color32 c0 = default, z = new Color(0, 0, 0, 0); for (int i = 0; i <= n; i++) { float u = (float)i / n, an = u * Mathf.PI * 2, f = Mathf.Repeat(u * 3, 1), al = f * f * (i == n ? 0 : 1); var e = X * Mathf.Sin(an) + Y * Mathf.Cos(an); var A = p + e * (s * 0.97f); var B = p + e * (s * (1.08f + 0.34f * al)); Color32 c = new Color(a.r * (0.22f + 0.78f * al), a.g * (0.22f + 0.78f * al), a.b * (0.25f + 0.75f * al), 0); if (i > 0) glow.Quad(i0, o0, B, A, new Vector4(gx, gy, gx + 0.0005f, g.w), c0, c0, c, c, 1.6f); i0 = A; o0 = B; c0 = c; }
            glow.Quad(p, X * (s * 0.95f), Y * (s * 0.95f), T("circle"), a * 0.16f, 1); Glow(p, s * 1.7f, a * 0.20f, 1); float fl = w.room.Floor(r.p); if (fl > r.p.y - 5) Flat(new Vector3(p.x, fl + 0.07f, p.z), s * 1.7f, g, a * 0.38f, 1); if (dt <= 0) return; waT += dt * 70; while (waT > 1) { waT -= 1; float an = Rn(0, 6.28f); var e = X * Mathf.Sin(an) + Y * Mathf.Cos(an); var tn = X * Mathf.Cos(an) - Y * Mathf.Sin(an); Spark(p + e * s, tn * Rn(3, 7) + e * Rn(0.5f, 2.5f), 0.13f, Rn(0.14f, 0.32f), Random.value < 0.3f ? WHITE : a, 1.9f, 2); }
        }
        /// <summary>月の的、矢であらわれる段、足もとの輪、止まった振り子</summary>
        void Mato(World w, float dt)
        {
            var r = w.room; var hp = Hero.U(w.hero.p); float pul = 0.5f + 0.5f * Mathf.Sin(time * 2.4f); Vector3 was = default; int linked = 0; for (int ph = 1; ph <= 3; ph++) foreach (var m in r.matos) if (m.kind == 0 && m.hit && m.phase == ph) { var p = Hero.U(m.p); if (linked++ > 0) Line(was, p, 0.07f, MOONC * 0.75f, WHITE * 0.75f, 1.4f); was = p; }
            foreach (var m in r.matos)
            {
                bool done = m.kind == 0 && m.hit; if (m.see <= 0.01f && !done || (Hero.U(m.p) - hp).sqrMagnitude > 3600) continue; float s = m.see * m.see * (3 - 2 * m.see), k = KAKE[Mathf.Clamp(m.phase - 1, 0, 2)]; var p = Hero.U(m.p); var c = m.kind == 1 ? HOTARU : m.kind == 2 ? ASAGI : new Color(0.80f, 0.94f, 1.0f); float bad = Mathf.Max(0, -m.flash); if (done) { Glow(p, 1.6f, c * 0.34f, 1.1f); Tsuki(p, 0.66f, k, c, 1.15f, 0.95f, 0.45f, true); glow.Quad(p, R * 1.5f, U * 1.5f, T("star"), c * 0.65f, 0.9f + 0.5f * pul); continue; }
                if (bad > 0) { p += R * (Mathf.Sin(time * 60) * 0.10f * bad); c = Color.Lerp(c, ROSE, bad); } float z0 = m.kind == 0 ? 1.62f : 1.25f; s *= z0; Glow(p, 2.0f * s, c * 0.28f, 1.0f + 0.25f * pul); Tsuki(p, 0.62f * s, k, c, 1.15f, m.see, 0.7f, m.kind == 0); float t = time * 0.7f + m.id, cs = Mathf.Cos(t) * 1.12f * s, sn = Mathf.Sin(t) * 1.12f * s; glow.Quad(p, R * cs + U * sn, U * cs - R * sn, T("ring2"), c * 0.85f, 1.15f); glow.Quad(p, R * (0.80f * s), U * (0.80f * s), T("ringThin"), c * 0.6f, 1);
                if (m.kind == 0 && m.phase == w.Turn && w.miss > 0) { float z = Mathf.Repeat(time * 0.8f, 1), f = Mathf.Min(1, 0.35f * w.miss); glow.Quad(p, R * (3.6f - 2.2f * z), U * (3.6f - 2.2f * z), T("ring"), WHITE * (z * f), 1.4f); glow.Quad(p, R * 2.6f, U * 2.6f, T("star"), WHITE * (0.45f * f), 0.9f + 0.5f * pul); }
                if (dt > 0 && Random.value < dt * 5) Puff(p + Random.insideUnitSphere * 0.8f, Vector3.up * Rn(0.1f, 0.5f), 0.09f, 0.02f, Rn(0.6f, 1.3f), c, 1.8f, "glow", 0, 0.4f);
            }
            foreach (var b in r.slabs)
            {
                if (b.kind < 8 || (Hero.U(b.p) - hp).sqrMagnitude > 1600) continue; if (b.kind == 9)
                {
                    var q = Hero.U(b.p0) + Vector3.up * 0.05f; if (b.off) { bool see = false; foreach (var m in r.matos) if (m.kind == 1 && m.grp == b.grp && m.see > 0.2f) see = true; if (see) { float t = time * 0.4f + b.id, cs = Mathf.Cos(t) * b.r, sn = Mathf.Sin(t) * b.r; glow.Quad(q, new Vector3(cs, 0, sn), new Vector3(-sn, 0, cs), T("ring2"), HOTARU * (0.24f + 0.12f * pul), 1); } }
                    else { float f = b.shake > 0 ? 0.55f + 0.45f * Mathf.Sin(time * 26) : 1; Flat(q, b.r * 1.08f, T("ring"), HOTARU * (0.50f * f), 1.3f); Glow(q - Vector3.up * 0.3f, 1.5f, HOTARU * 0.18f, 1); }
                }
                else if (!b.off) { float f = b.shake > 0 ? 0.55f + 0.45f * Mathf.Sin(time * 30) : 1, t = time * 1.8f, cs = Mathf.Cos(t) * b.r * 1.25f, sn = Mathf.Sin(t) * b.r * 1.25f; var q = Hero.U(b.p) + Vector3.up * 0.05f; Flat(q, b.r * 1.12f, T("ring"), WHITE * (0.62f * f), 1.4f); glow.Quad(q, new Vector3(cs, 0, sn), new Vector3(-sn, 0, cs), T("ring2"), MOONC * (0.6f * f), 1.3f); Glow(q - Vector3.up * 0.35f, 1.7f, MOONC * 0.20f, 1); }
            }
            foreach (var q in r.swings) { if (q.hk < 0.05f || (Hero.U(q.p) - hp).sqrMagnitude > 1600) continue; var p = Hero.U(q.p); float k = q.hk, left = Mathf.Clamp01(q.hold / 1.5f), f = q.hold > 0 && q.hold < 1.5f ? 0.6f + 0.4f * Mathf.Sin(time * 26) : 1; Glow(p, 1.7f, WHITE * (0.22f * k), 1.2f); float s = 1.25f + 0.10f * pul; glow.Quad(p, R * s, U * s, T("ring2"), LILAC * (0.75f * k * f), 1.3f); glow.Quad(p, R * 0.9f, U * 0.9f, T("star"), WHITE * (0.5f * k * f), 1.1f); if (dt > 0 && Random.value < dt * 14 * left) Puff(p + Random.insideUnitSphere * 0.9f, Vector3.down * Rn(0.1f, 0.6f), 0.09f, 0.02f, Rn(0.5f, 1.0f), Random.value < 0.4f ? LILAC : WHITE, 1.7f, "glow", 0, 0.3f); }
        }
        /// <summary>弓を持っている間、矢の向かう先の印。引くほど、しまる</summary>
        void Nerai(World w, float dt)
        {
            var h = w.hero; bool pull = h.st == Rui.St.Pull; var m = pull && h.aim.any ? h.aim : w.mark; bool on = m.any && h.form == 1 && w.gift <= 0 && !w.free && !w.over && !w.clear; markK = Mathf.MoveTowards(markK, on ? 1 : 0, dt * 6); if (!on) return; var to = Hero.U(m.f != null ? m.f.Mid : m.s != null ? m.s.p : m.m != null ? m.m.p : m.p); if (markK < 0.2f || (to - markP).sqrMagnitude > 400) markP = to; markP = Vector3.Lerp(markP, to, 1 - Mathf.Exp(-20 * dt)); var p = markP + (eye - markP).normalized * 0.5f;
            float D = (p - eye).magnitude, k = pull ? Mathf.Clamp01(h.pull / 1.45f) : 0, s = Mathf.Clamp(D * 0.034f, 0.14f, 1.1f) * (m.m != null ? 1.5f : 1) * (pull ? Mathf.Lerp(2.1f, 0.95f, k) : 1.15f), al = markK * (pull ? 0.75f + 0.25f * k : 0.42f), t = time * (pull ? 1.6f : 0.5f); var c = h.Lv == 3 && pull ? WHITE : MOONC; float cs = Mathf.Cos(t) * s, sn = Mathf.Sin(t) * s; glow.Quad(p, R * cs + U * sn, U * cs - R * sn, T("ringThin"), c * al, 1.2f); for (int i = 0; i < 4; i++) { float an = t + i * Mathf.PI / 2; var e = R * Mathf.Cos(an) + U * Mathf.Sin(an); glow.Quad(p + e * (s * 1.12f), -e * (s * 0.30f), Vector3.Cross(e, F) * (s * 0.11f), T("streak"), c * al, 1.7f); }
            if (pull) for (int i = 0; i < 3; i++) { float an = Mathf.PI * (0.5f + (1 - i) * 0.20f); var q = p + (R * Mathf.Cos(an) + U * Mathf.Sin(an)) * (s * 1.62f); bool got = h.Lv > i; Tsuki(q, s * 0.17f, KAKE[i], got ? WHITE : new Color(0.25f, 0.38f, 0.75f), got ? 1.4f : 0.7f, got ? 0.95f : 0.5f, 0.5f); }
        }
        /// <summary>手に入れる場面：両手の中に集まった光が、かかげた手の上で、満ちていく</summary>
        void Uke(World w, float dt)
        {
            float g = w.GiftK; if (g < 0) { if (!giftDone) { giftDone = true; var hp = Hero.U(w.hero.p); Ground(hp, 0.6f, 9, 0.8f, MOONC, 1.7f, "ring"); Petals(hp + Vector3.up * 1.6f, 30, 4, 1.6f, new Color(0.76f, 0.94f, 1.12f)); room.Flash(hp + Vector3.up * 1.6f, MOONC * 2.2f, 9, 0.6f); room.Ripple(hp, 2); } giftT = -1; return; }
            float t = giftT = g * World.GIFT; int f = w.giftI; var pr = doll.Palm(0); var pl = doll.Palm(1); var both = (pr + pl) * 0.5f + Vector3.up * 0.13f; float up = Mathf.SmoothStep(0, 1, (t - 0.92f) / 0.62f), fill = Mathf.SmoothStep(0, 1, (t - 1.70f) / 1.05f), on = Mathf.SmoothStep(0, 1, (t - 0.35f) / 0.5f); var hf = Hero.U(V3.Dir(w.hero.yaw)); var p = Vector3.Lerp(both, pr + Vector3.up * (0.30f + 0.02f * Mathf.Sin(time * 2.2f)), up) + (hf * 0.20f - R * 0.16f) * Mathf.Sin(Mathf.PI * up); float big = Mathf.SmoothStep(0, 1, (up - 0.55f) / 0.45f), r = Mathf.Lerp(0.055f, 0.235f, big) * on * (1 + 0.05f * Mathf.Sin(Mathf.PI * fill)), k = Mathf.Lerp(KAKE[f - 1], KAKE[f], fill), full = Mathf.Clamp01((t - 2.75f) / 0.25f);
            Glow(p, r * (4.6f + 1.8f * fill), MOONC * (0.42f * on), 1.1f + 0.35f * fill); glow.Quad(p, R * r * 7, U * r * 7, T("burst"), MOONC * (0.16f * on * (0.4f + 0.6f * fill)), 1); Tsuki(p, r, k, new Color(0.80f, 0.93f, 1.0f), 1.05f + 0.15f * fill, on, Mathf.Lerp(0.25f, 0.75f, big), true); { float a = -0.42f + 0.06f * Mathf.Sin(time), c = Mathf.Cos(a), s = Mathf.Sin(a); glow.Quad(p, (R * c + U * s) * (r * 2.1f), (U * c - R * s) * (r * 0.52f), T("ringThin"), WHITE * (0.75f * on * big), 1.3f); }
            if (full > 0 && full < 1) { float z = 1 + 6 * full; glow.Quad(p, R * r * z, U * r * z, T("ring"), WHITE * (1 - full), 1.6f); glow.Quad(p, R * r * 4.2f, U * r * 4.2f, T("star"), MOONC * (0.8f * (1 - full)), 1.3f); } if (dt <= 0) return; if (t < 2.0f) { var ro = w.room; nagT += dt * 70; while (nagT > 1) { nagT -= 1; Vector3 q; if (f == 2) q = Hero.U(ro.eye); else q = Hero.U(ro.sockets[Random.value < 0.5f ? 0 : 1]) + Vector3.up * 0.9f; q += Random.insideUnitSphere * 0.5f; var dd = p - q; float life = Rn(0.55f, 0.95f); Add(new Part { p = q, v = dd / life, s0 = Rn(0.05f, 0.11f), s1 = 0.03f, life = life, c = Random.value < 0.4f ? WHITE : MOONC, k = 1.8f, tile = T("glow"), drag = 0, wide = 1 }); } } pullT += dt * (t > 1.6f && t < 2.8f ? 46 : 16); while (pullT > 1) { pullT -= 1; float an = Rn(0, 6.28f); var o = Dir(an) * Rn(0.5f, 1.5f) + Vector3.up * Rn(-1.2f, 0.4f); Add(new Part { p = p + o, v = -o * Rn(1.2f, 1.8f) + Vector3.Cross(Vector3.up, o) * 0.9f, s0 = 0.07f, s1 = 0.02f, life = Rn(0.45f, 0.75f), c = Random.value < 0.25f ? PINK : Random.value < 0.4f ? WHITE : MOONC, k = 1.9f, tile = T("glow"), drag = 0.3f, wide = 1 }); }
        }
    }
}
