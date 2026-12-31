using UnityEngine;

namespace Shio
{
    /// <summary>蹴りと青い月の光、塔のしかけの光、道しるべ、追ってくる潮、もうひとりのルイと結びの光</summary>
    public sealed partial class Fx
    {
        static readonly Color BLUE = new Color(0.20f, 0.62f, 1.0f), KURE = new Color(1.0f, 0.30f, 0.34f), AO = new Color(0.28f, 0.60f, 1.0f); float sparkT, tideT, michiT, wispT, dawnT = -1; bool nine; Vector3 michi; float michiK, kureT = -1, aoT = -1;
        void Hajime() { michiK = 0; dawnT = kureT = aoT = -1; nine = false; }
        void Waza(string s, int i, World w, Rui h, Vector3 o, float y, Color a, Color b)
        {
            var WHITE = h.who == 1 ? LILAC : Fx.WHITE; var g = Hero.U(h.p); switch (s)
            {
                case "k1": if (i == 0) Cut(o + Vector3.up * 0.10f, y, 0, -14, 125, -165, 1.75f, 0.62f, WHITE, a, 2.0f, 0.13f, 0.22f); else { Puff(o + Dir(y) * 0.9f, Vector3.zero, 0.5f, 2.0f, 0.14f, a, 1.5f, "ring"); Splash(g, 0.9f, 14, 3.5f); room.Ripple(g, 0.9f); } break;
                case "k2": if (i == 0) { Cut(o + Vector3.up * 0.18f, y, 0, 16, 160, -170, 1.95f, 0.75f, WHITE, VIOLET, 2.1f, 0.14f, 0.24f); Cut(o + Vector3.up * 0.05f, y, 0, 10, 150, -170, 2.35f, 0.34f, WHITE, a, 1.5f, 0.16f, 0.22f); } else { Puff(o + Dir(y) * 1.0f, Vector3.zero, 0.6f, 2.6f, 0.16f, WHITE, 1.6f, "ring"); Splash(g, 1.2f, 20, 4); room.Ripple(g, 1.2f); Petals(o, 8, 4, 1, new Color(1, 0.82f, 1)); } break;
                case "k3": if (i == 0) { Cut(o + Vector3.up * 0.55f, y, 0, 86, 125, -215, 1.75f, 0.80f, WHITE, a, 2.3f, 0.20f, 0.30f); Splash(g, 0.8f, 22, 6); room.Ripple(g, 1.4f); } else { Cut(o + Vector3.up * 0.7f, y, 0, 80, 60, -230, 2.25f, 0.36f, WHITE, VIOLET, 1.8f, 0.16f, 0.26f); Petals(o + Vector3.up, 12, 4, 2, new Color(1, 0.82f, 1)); } break;
                case "aotsuki":
                    var B = h.who == 1 ? KAGE : BLUE; if (i < 2) { Ground(g, 15 - i * 3, 1.5f, 0.42f, B, 1.9f, "ring"); for (int j = 0; j < 34; j++) { float n = Rn(0, 6.28f), r = Rn(4, 8); var q = g + new Vector3(Mathf.Sin(n) * r, Rn(0.2f, 2.4f), Mathf.Cos(n) * r); Spark(q, (o + Vector3.up * 1.4f - q) * Rn(1.6f, 2.8f), 0.22f, Rn(0.3f, 0.45f), j % 3 == 0 ? WHITE : a, 2.0f, 0); } room.Flash(o + Vector3.up, B * 2.2f, 11, 0.4f); room.Ripple(g, 1.6f); }
                    else
                    {   // はじける：輪を三つ、月の弧、まわりに八つの光の柱
                        Ground(g, 1, 21, 0.55f, WHITE, 1.4f, "ring"); Ground(g, 0.6f, 17, 0.85f, B, 1.5f, "ring2"); Ground(g, 0.4f, 13, 1.3f, B, 0.9f, "circle"); Puff(o + Vector3.up * 1.2f, Vector3.zero, 1.6f, 6, 0.24f, B, 1.0f, "burst"); for (int j = 0; j < 3; j++) Cut(g + Vector3.up * (0.35f + 0.5f * j), y + j * 2.1f, 0, j * 7 - 7, -178, 178, 4.6f + 1.6f * j, 1.3f, WHITE, j == 1 ? VIOLET : B, 2.2f, 0.16f + 0.05f * j, 0.42f);
                        for (int j = 0; j < 8; j++) { var q = g + Dir(j * 0.7854f + y) * 5.2f; Add(new Part { p = q + Vector3.up * 2.2f, v = Vector3.up * 0.6f, s0 = 1.6f, s1 = 4.2f, life = 0.6f, c = j % 2 == 0 ? B : VIOLET, k = 0.9f, tile = T("streak"), mode = 1, wide = 1.6f }); Splash(q, 0.8f, 9, 7); } for (int j = 0; j < 44; j++) { float n = j * 0.1428f; Spark(g + Dir(n) * 1.5f + Vector3.up * Rn(0.2f, 1.6f), Dir(n) * Rn(8, 19) + Vector3.up * Rn(0, 5), 0.30f, Rn(0.35f, 0.75f), j % 3 == 0 ? VIOLET : a, 2.3f, 3); } Petals(o + Vector3.up, 60, 9, 3, new Color(0.62f, 0.90f, 1.2f), 0.085f, 1.35f); Petals(o + Vector3.up, 24, 8, 3, new Color(1, 0.82f, 1)); room.Flash(o + Vector3.up, a * 1.5f, 13, 0.6f); room.Ripple(g, 2.6f);
                    }
                    break;
            }
        }
        void Rising(Vector3 p, int n, float r, Color c) { for (int i = 0; i < n; i++) { var u = Random.insideUnitCircle * r; Puff(p + new Vector3(u.x, Rn(0, 0.5f), u.y), Vector3.up * Rn(0.8f, 3.2f), 0.13f, 0.03f, Rn(0.7f, 1.8f), i % 4 == 0 ? PINK : c, 2, "glow", 0, 0.5f); } }
        void Stars(Vector3 p, int n, float v0, float v1, Color a, Color b, float grav = 5) { for (int i = 0; i < n; i++) Spark(p, Random.onUnitSphere * Rn(v0, v1), 0.18f, Rn(0.25f, 0.6f), i % 3 == 0 ? b : a, 2.2f, grav); }
        void Shikake(in Ev e, World w, Vector3 p, Vector3 d)
        {
            var hp = Hero.U(w.hero.p); switch (e.k)
            {
                case E.Area: { michiK = 0; if (e.i == 0) break; var c = Hero.U(w.room.halls[e.i].c); Ground(c, 2, w.room.halls[e.i].R * 1.9f, 1.4f, MOONC, 1.3f, "ring"); Rising(c, 40, 6, MOONC); break; }
                case E.Gate: Rising(p, 50, 2.6f, MOONC); Ground(p - Vector3.up, 1, 9, 0.8f, MOONC, 1.8f, "ring"); Petals(p + Vector3.up, 26, 4, 2, new Color(0.70f, 0.94f, 1.12f)); room.Flash(p + Vector3.up, MOONC * 2.4f, 12, 0.9f); break;
                case E.Seal: Puff(p, Vector3.zero, 0.8f, 3.0f, 0.18f, WHITE, 2.3f, "star"); Puff(p, Vector3.zero, 0.5f, e.i == 0 ? 6 : 2.6f, 0.3f, MOONC, 1.7f, "ring"); for (int i = 0; i < (e.i == 0 ? 60 : 22); i++) Spark(p + Random.insideUnitSphere * 0.4f, Random.onUnitSphere * Rn(3, e.i == 0 ? 13 : 8), 0.24f, Rn(0.3f, 0.8f), i % 3 == 0 ? VIOLET : MOONC, 2.3f, 7); room.Flash(p, MOONC * 2, 8); break;
                case E.Mirror: Puff(p, Vector3.zero, 0.5f, e.i == 1 ? 3.2f : 1.8f, 0.24f, e.i == 1 ? WHITE : MOONC, 1.9f, "ring"); Puff(p, Vector3.zero, 0.6f, 1.6f, 0.14f, WHITE, 2, "star"); for (int i = 0; i < 10; i++) Spark(p, Random.onUnitSphere * Rn(2, 6), 0.15f, 0.3f, MOONC, 2); if (e.i == 1) Rising(p, 14, 0.7f, MOONC); break;
                case E.Orb: if (e.i == 1) { Ground(p - Vector3.up * 0.45f, 0.6f, 9, 0.7f, WHITE, 1.9f, "ring"); Puff(p, Vector3.zero, 1, 4.6f, 0.3f, MOONC, 1.9f, "burst"); Rising(p, 46, 1.4f, MOONC); room.Flash(p, MOONC * 2.4f, 10, 0.6f); room.Ripple(p - Vector3.up * 0.5f, 2); } else { Puff(p, Vector3.zero, 0.8f, 2.4f, 0.14f, WHITE, 2.3f, "star"); for (int i = 0; i < 14; i++) Spark(p, -d * Rn(1, 5) + Random.insideUnitSphere * 4, 0.18f, 0.35f, MOONC, 2.1f); room.Ripple(p - Vector3.up * 0.5f, 1); } break;
                case E.Solve: Rising(p, 70, 1.8f, MOONC); Puff(p, Vector3.zero, 1, 7, 0.45f, MOONC, 1.9f, "burst"); Puff(p, Vector3.zero, 0.5f, 5, 0.6f, WHITE, 1.6f, "ring"); room.Flash(p, MOONC * 3, 14, 1.0f); if (e.i == 1) for (int i = 0; i < 40; i++) { var q = Hero.U(Room.Lift(i / 39f)); Puff(q, Vector3.up * Rn(0.2f, 1.0f), 0.30f, 0.05f, 0.8f + i * 0.05f, i % 4 == 0 ? PINK : MOONC, 2, "glow", 0, 0.8f); } break;
                case E.Mote: Puff(p, Vector3.zero, 0.6f, 3.4f, 0.3f, WHITE, 2, "star"); Rising(p, 26, 0.6f, PINK); Petals(p, 16, 3, 1.5f, new Color(1, 0.82f, 1)); break;
                case E.Full: Ground(hp, 0.6f, 4.4f, 0.6f, BLUE, 1.9f, "ring"); Rising(hp, 26, 0.7f, BLUE); break;
                case E.Drown: Ground(p, 0.5f, 5, 0.6f, SPRAY, 1.6f, "ring"); for (int i = 0; i < 40; i++) Spark(p + Vector3.up * 0.1f, Random.insideUnitSphere * 2.2f + Vector3.up * Rn(3, 9), 0.16f, Rn(0.4f, 0.8f), SPRAY, 1.6f, 13); break;
                // ---- 登り道 ----
                case E.Lip: Puff(p, Vector3.zero, 0.3f, 1.3f, 0.22f, MOONC, 1.6f, "ring"); for (int i = 0; i < 8; i++) Spark(p, Vector3.up * Rn(2, 5) + Random.insideUnitSphere * 1.5f, 0.12f, 0.3f, MOONC, 1.8f); break;
                case E.Bell: Puff(p, Vector3.zero, 0.8f, 3.6f, 0.20f, WHITE, 2.2f, "star"); for (int i = 0; i < 3; i++) Puff(p, Vector3.zero, 0.5f, 3.2f + i * 1.7f, 0.35f + i * 0.16f, i == 0 ? WHITE : GOLD, 1.7f - i * 0.35f, "ring"); Stars(p, 24, 4, 11, GOLD, WHITE); Petals(p, 14, 4, 2, new Color(1, 0.88f, 0.70f)); room.Flash(p, GOLD * 1.8f, 8, 0.45f); break;
                case E.Jet: if (e.i == 0) { Ground(p, 2.6f, 0.8f, 0.42f, BLUE, 2.0f, "ring"); for (int i = 0; i < 16; i++) { var u = Random.insideUnitCircle; Spark(p + new Vector3(u.x, 0.05f, u.y), Vector3.up * Rn(1.5f, 4), 0.12f, Rn(0.25f, 0.42f), SPRAY, 1.6f, 9); } } else { Ground(p, 1, 6.5f, 0.5f, WHITE, 1.8f, "ring"); Puff(p + Vector3.up * 0.8f, Vector3.up * 3, 1.4f, 4.4f, 0.28f, BLUE, 1.7f, "burst"); for (int i = 0; i < 60; i++) { var u = Random.insideUnitCircle * 0.8f; Spark(p + new Vector3(u.x, Rn(0, 1.2f), u.y), new Vector3(u.x * 3, Rn(0.6f, 1.05f) * Mathf.Sqrt(2 * 13 * e.a) * 1.15f, u.y * 3), 0.20f, Rn(0.5f, 0.95f), i % 3 == 0 ? WHITE : SPRAY, 1.7f, 13); } Petals(p + Vector3.up, 16, 3, 7, new Color(0.70f, 0.94f, 1.12f)); room.Flash(p + Vector3.up * 2, BLUE * 2.4f, 10, 0.7f); } break;
                case E.Crumb: if (e.i == 0) { Ground(p, 0.6f, 3.2f, 0.35f, ROSE, 1.5f, "ring"); for (int i = 0; i < 8; i++) { var u = Random.insideUnitCircle * 1.2f; Puff(p + new Vector3(u.x, -0.2f, u.y), Vector3.down * Rn(0.4f, 1.4f), 0.10f, 0.05f, Rn(0.4f, 0.8f), LILAC, 1.2f, "glow", 0, 0.2f); } } else for (int i = 0; i < 26; i++) { var u = Random.insideUnitCircle * 1.3f; Spark(p + new Vector3(u.x, -0.2f, u.y), new Vector3(u.x, Rn(-1, 2), u.y) * 1.6f, 0.16f, Rn(0.4f, 0.8f), i % 3 == 0 ? ROSE : LILAC, 1.7f, 10); } break;
                case E.Tide: room.Flash(hp + Vector3.up * 2, VIOLET * 1.6f, 14, 1.2f); for (int i = 0; i < 30; i++) { var u = Random.insideUnitCircle * 9; Puff(hp + new Vector3(u.x, Rn(0, 3), u.y), Vector3.up * Rn(1.5f, 4), 0.14f, 0.03f, Rn(0.8f, 1.8f), i % 3 == 0 ? ROSE : MOONC, 1.8f, "glow", 0, 0.3f); } break;
                // ---- もうひとりのルイ ----
                case E.Rise2: { bool walk = e.i == 9; Ground(p, 0.5f, walk ? 3.0f : 6.0f, 1.1f, DARK, 1, "ink" + Random.Range(0, 3), 0.85f); Ground(p, 0.4f, walk ? 4 : 9, 1.2f, KAGE, 1.6f, "ring"); if (!walk) { Ground(p, 0.4f, 5.5f, 1.6f, KAGE, 1.1f, "circle"); for (int i = 0; i < 34; i++) { float an = Rn(0, 6.28f), r = Rn(0.2f, 1.1f); Puff(p + Dir(an) * r, Vector3.up * Rn(0.8f, 3.0f), 0.16f, 0.03f, Rn(0.8f, 1.9f), i % 3 == 0 ? LILAC : KAGE, 1.9f, "glow", 0, 0.5f); } Petals(p + Vector3.up, 24, 3, 2, new Color(0.72f, 0.60f, 1.05f)); room.Flash(p + Vector3.up, KAGE * 1.8f, 9, 0.9f); } room.Ripple(p, 2.4f); break; }
                case E.Kneel: Puff(p + Vector3.up, Vector3.zero, 1, 5, 0.35f, WHITE, 2.0f, "burst"); Ground(p, 0.6f, 11, 0.8f, LILAC, 1.8f, "ring"); Petals(p + Vector3.up, 46, 6, 2.4f, new Color(0.80f, 0.70f, 1.10f)); room.Ripple(p, 2.6f); room.Flash(p + Vector3.up, LILAC * 2.2f, 11, 0.8f); break;
                case E.Melt: if (e.i == 9) { for (int i = 0; i < 26; i++) { float an = Mathf.Lerp(-1.1f, 1.1f, Rn(0, 1)); var q = Dir(Mathf.Atan2(d.x, d.z) + an); int z = Random.Range(0, 3); Add(new Part { p = p + q * Rn(0.8f, 1.5f), v = q * Rn(2.5f, 6.0f) + Vector3.up * Rn(-0.2f, 1.6f), s0 = Rn(0.06f, 0.10f), s1 = 0.08f, life = Rn(2.0f, 3.8f), c = i % 3 == 0 ? new Color(0.76f, 0.94f, 1.12f) : new Color(1, 0.84f, 1), k = 1.3f, tile = new Vector4(z * 0.25f, 0, (z + 1) * 0.25f, 1), mode = 3, drag = 1.6f, grav = 0.8f, spin = Rn(-5, 5), rot = Rn(0, 6), ax = Random.onUnitSphere, sway = 1.2f, over = 1, wide = 1, fy = Under(p) }); } break; }
                    Ground(p, 0.6f, 5, 0.9f, DARK, 1, "ink" + Random.Range(0, 3), 0.8f); Splash(p, 1, 40, 5); for (int i = 0; i < 26; i++) Puff(p + Random.insideUnitSphere * 0.7f + Vector3.up * 0.6f, Random.insideUnitSphere * 0.8f, 0.5f, 1.3f, Rn(0.5f, 1.0f), i % 2 == 0 ? DARK : KAGE, 1, "smoke" + Random.Range(0, 3), i % 2 == 0 ? 0.8f : 0.1f); room.Ripple(p, 2.2f); break;
                case E.Sheath: Ground(p, 0.4f, 7, 1.4f, WHITE, 1.3f, "ring"); Rising(p, 22, 0.6f, WHITE); break;
                case E.Touch: Puff(p + Vector3.up * 1.2f, Vector3.zero, 0.3f, 2.8f, 1.2f, LILAC, 1.1f, "glow"); Rising(p, 40, 1.6f, LILAC); Ground(p, 0.6f, 12, 2.2f, MOONC, 1.0f, "ring"); break;
                case E.Dawn: dawnT = 0; nine = e.a > 0; Petals(p + Vector3.up * 1.2f, 70, 3, 1.6f, new Color(1.0f, 0.86f, 0.92f), 0.075f, 1.3f); Petals(p + Vector3.up * 1.2f, 40, 3, 1.6f, new Color(0.74f, 0.94f, 1.12f), 0.075f, 1.3f); break;
                case E.Say: if (e.s == "kurenai") kureT = 0; else if (e.s == "aoi") aoT = 0; break;
            }
        }
        /// <summary>縦の光の柱</summary>
        void Column(Vector3 p, float w, float h, Color c, float k, float back = 0) { if (back > 0) { var e = p - eye; e.y = 0; p += e.normalized * back; } var t = T("glow"); float gx = (t.x + t.z) * 0.5f, gy = (t.y + t.w) * 0.5f; Color32 a = c, z = new Color(0, 0, 0, 0); var r = R * w; r.y = 0; var u = Vector3.up * h; glow.Quad(p - r, p - r + u, p + u, p, new Vector4(t.x, gy, gx, gy + 0.0005f), a, z, z, a, k); glow.Quad(p, p + u, p + r + u, p + r, new Vector4(gx, gy, t.z, gy + 0.0005f), a, z, z, a, k); }
        void Flat(Vector3 p, float s, Vector4 t, Color c, float k) { glow.Quad(p, new Vector3(s, 0, 0), new Vector3(0, 0, s), t, c, k); }
        void Glow(Vector3 p, float s, Color c, float k) { glow.Quad(p, R * s, U * s, T("glow"), c, k); }
        void Temple(World w, float dt)
        {
            var r = w.room; var hp = Hero.U(w.hero.p); var G = T("glow"); var ring = T("ring"); float pul = 0.5f + 0.5f * Mathf.Sin(time * 2.2f); bool Near(V3 q, float far) { return (Hero.U(q) - hp).sqrMagnitude < far * far; }
            foreach (var s in r.springs) { if (!Near(s, 45)) continue; var p = Hero.U(s) + Vector3.up * 0.06f; float k = w.blueT > 0 ? 0.35f : 1; Column(p, 1.1f, 3.6f, new Color(0.10f, 0.34f, 0.72f, 0) * k, 1.0f + 0.25f * pul, 1.0f); Flat(p + Vector3.up * 0.02f, 1.35f, G, new Color(0.10f, 0.28f, 0.55f, 0) * k, 0.45f); }
            // 段：青い月で出る足場のしるし、光の段の出る所、月の舟の尾
            foreach (var b in r.slabs)
            {
                if (b.kind == 0 || b.kind > 4 || !Near(b.p, 36)) continue; var p = Hero.U(b.p); if (b.kind == 1 && b.off && w.area == 1) { Flat(Hero.U(b.p0) + Vector3.up * 0.05f, 1.30f, ring, new Color(0.10f, 0.30f, 0.62f, 0) * (0.5f + 0.5f * pul), 1); Glow(Hero.U(b.p0) + Vector3.up * 0.2f, 0.32f, new Color(0.08f, 0.22f, 0.45f, 0), 1); }
                else if (b.kind == 4 && r.stairK > 0.4f) { var q = Hero.U(b.p0) + Vector3.up * 0.05f; Flat(q, b.r * 1.08f, ring, new Color(0.34f, 0.20f, 0.66f, 0) * (b.off ? 0.55f + 0.3f * pul : 1.0f), b.off ? 1 : 1.4f); if (!b.off) Glow(q - Vector3.up * 0.3f, 1.5f, new Color(0.20f, 0.12f, 0.46f, 0), 1); }
                else if (b.kind == 3 && b.see > 0.1f) Glow(p - Vector3.up * 0.35f, 1.7f, new Color(0.06f, 0.18f, 0.42f, 0) * b.see, 1.1f); else if (b.kind == 2 && b.shake > 0 && !b.off) Flat(p + Vector3.up * 0.05f, b.r * 1.1f, ring, new Color(0.75f, 0.20f, 0.42f, 0) * (0.6f + 0.4f * Mathf.Sin(time * 40)), 1.3f);
            }
            // 月の鈴：金の光。空中で、とどく所に来たら、輪がしまる
            foreach (var b in r.bells) { if (!Near(b.p, 40)) continue; var p = Hero.U(b.p); float hit = b.t; Glow(p, 1.0f + hit * 0.8f, GOLD * 0.36f, 1.1f + 0.25f * pul + hit); glow.Quad(p, R * 0.75f, U * 0.75f, T("star"), new Color(0.75f, 0.58f, 0.34f, 0), 0.7f + 0.4f * pul); float l = (p - hp - Vector3.up * 0.8f).magnitude; if (!w.hero.ground && l < 7.5f && b.t < 0.35f) { float s = 0.85f + l * 0.16f; glow.Quad(p, R * s, U * s, ring, new Color(1, 0.84f, 0.5f, 0) * Mathf.Clamp01((7.5f - l) * 0.6f), 1.6f); } }
            // 潮吹き：ふだんは、小さな泡と光
            foreach (var j in r.jets) { if (!Near(j.p, 45)) continue; var p = Hero.U(j.p) + Vector3.up * 0.06f; bool idle = j.st == 0; Column(p, j.r * 0.9f, idle ? 1.6f + 0.5f * pul : 3.4f, new Color(0.10f, 0.36f, 0.74f, 0) * (idle ? 0.75f : 1.2f), 1, j.r * 0.5f); float u = Mathf.Repeat(time * 0.55f + j.id * 0.3f, 1); if (idle) Flat(p + Vector3.up * 0.05f, j.r * (0.4f + 0.9f * u), ring, new Color(0.20f, 0.60f, 1, 0) * (1 - u), 1.3f); if (j.st == 2) { var q = p + Vector3.up * j.h * Mathf.Clamp01(j.t / 0.2f); Glow(q, j.r * 1.9f, new Color(0.24f, 0.56f, 0.95f, 0), 1.2f); if (dt > 0) for (int i = 0; i < 2; i++) { var v = Random.insideUnitCircle; Spark(q, new Vector3(v.x * 4, Rn(0.5f, 3.5f), v.y * 4), 0.15f, Rn(0.3f, 0.6f), SPRAY, 1.5f, 12); } } }
            // 振り子：三日月の先が、光を引く
            foreach (var q in r.swings) { if (!Near(q.p, 40)) continue; var p = Hero.U(q.p); float v = Mathf.Abs(Mathf.Cos(w.mt * q.w + q.ph)) * (1 - q.hk); if (q.hk > 0.6f) continue; Glow(p, 1.35f, Color.Lerp(MOONC, ROSE, 0.55f) * 0.32f, 1.1f + 0.5f * v); if (dt > 0 && v > 0.35f && Random.value < 0.8f) { float a = q.now + Rn(-0.5f, 0.5f) * 0.4f; Puff(p + Random.insideUnitSphere * 0.7f, Vector3.zero, 0.16f, 0.04f, 0.35f, Random.value < 0.5f ? ROSE : MOONC, 1.6f, "glow", 0, 1); } }
            // 月鏡の間：光の筋
            if (giftK < 0.98f && Near(r.halls[3].c, 34))
            {
                for (int i = 0; i < r.beam.Count; i++) { Vector3 a = Hero.U(r.beam[i].a), b = Hero.U(r.beam[i].b), d = b - a; float L = d.magnitude; if (L < 0.01f) continue; d /= L; float gx = (G.x + G.z) * 0.5f; var c = (r.lit ? WHITE : MOONC) * (1 - giftK); for (int z = 0; z < 2; z++) { var sd = Vector3.Cross(d, (a + b) * 0.5f - eye).normalized * (z == 0 ? 0.24f : 0.06f); Color32 q = z == 0 ? new Color(0.14f, 0.42f, 0.85f, 0) * (1 - giftK) : c; glow.Quad(a - sd, a + sd, b + sd, b - sd, new Vector4(gx, G.y, gx + 0.0005f, G.w), q, q, q, q, z == 0 ? 1.1f + 0.2f * pul : 2.0f); } Glow(b, 0.55f, MOONC * (0.8f * (1 - giftK)), 1.3f); float run = Mathf.Repeat(time * 5, L); Glow(a + d * run, 0.22f, WHITE * (1 - giftK), 1.8f); }
                Glow(Hero.U(r.source), 0.9f, MOONC * (0.7f * (1 - giftK)), 1.2f + 0.3f * pul); { var p = Hero.U(r.eye); Glow(p, r.lit ? 1.6f : 0.6f, (r.lit ? WHITE : new Color(0.30f, 0.25f, 0.65f, 0)) * (1 - giftK), r.lit ? 1.6f : 1); }
            }
            // 月の玉の間
            if (Near(r.halls[2].c, 34))
            {
                for (int i = 0; i < r.sockets.Count; i++) { bool on = false; foreach (var q in r.orbs) if (q.home == i) on = true; var p = Hero.U(r.sockets[i]); Column(p + Vector3.up * 0.06f, on ? 1.0f : 0.55f, on ? 6 : 2.6f, (on ? new Color(0.22f, 0.60f, 1, 0) : new Color(0.10f, 0.24f, 0.55f, 0)), 1.0f + 0.3f * pul); }
                foreach (var q in r.orbs) { var p = Hero.U(q.p) + Vector3.up * (q.home >= 0 ? 1.1f : 0.56f); Glow(p, 1.05f, new Color(0.16f, 0.42f, 0.85f, 0), 1.1f); if (q.home < 0) Flat(Hero.U(q.p) + Vector3.up * 0.05f, 1.0f, G, new Color(0.14f, 0.36f, 0.75f, 0), 1); }
            }
            // 光の記憶
            for (int i = 0; i < r.motes.Count; i++) { if ((w.mem >> i & 1) != 0 || !Near(r.motes[i], 45)) continue; var p = Hero.U(r.motes[i]); p.y += 0.10f * Mathf.Sin(time * 1.8f + i); Glow(p, 0.62f, new Color(0.62f, 0.28f, 0.55f, 0), 1.2f); glow.Quad(p, R * 0.42f, U * 0.42f, T("star"), new Color(1, 0.88f, 1, 0), 1.3f + 0.5f * pul); }
            if (w.seal > 0 && w.sc >= 2 && w.area == 0) { var p = Hero.U(r.seal) + Vector3.up * 1.2f; Glow(p, 1.8f + 0.3f * pul, new Color(0.20f, 0.36f, 0.85f, 0), 1.1f); }
            if (w.blueT > 0) { float g = w.room.Floor(w.hero.p), k = room.Blue; var p = hp; p.y = g > -90 ? g + 0.05f : hp.y; if (g > -90) Flat(p, 5.5f, ring, new Color(0.10f, 0.32f, 0.62f, 0) * k, 1.1f); sparkT += dt * 14; while (sparkT > 1) { sparkT -= 1; var u = Random.insideUnitCircle * 5; Puff(p + new Vector3(u.x, 0.1f, u.y), Vector3.up * Rn(0.5f, 1.6f), 0.10f, 0.02f, Rn(0.6f, 1.4f), BLUE, 2.2f, "glow", 0, 0.4f); } }
            Michi(w, hp, dt, pul); Ushio(w, hp, dt); Futari(w, hp, dt);
            // 潮守りの影の、月の盾
            foreach (var o in w.f) { if (o.Gone || !o.k.guard || o.st == Foe.St.Rise) continue; var c = Hero.U(o.p) + Vector3.up * 1.8f; float k = o.broken > 0 ? 0 : 0.35f + 0.65f * o.poise / o.k.poise + o.flash * 0.5f; if (k <= 0) continue; for (int i = 0; i < 3; i++) { float an = time * 0.9f + i * 2.094f; Vector3 b0 = default, b1 = default; for (int j = 0; j <= 12; j++) { float v = j / 12f, t = an + v * 1.5f, th = Mathf.Sin(v * Mathf.PI) * 0.34f + 0.01f; var d = new Vector3(Mathf.Sin(t), 0, Mathf.Cos(t)) * 1.75f; var q0 = c + d + Vector3.up * (-th * 1.6f - 0.25f); var q1 = c + d + Vector3.up * (th * 1.6f - 0.25f); if (j > 0) { float gx = (G.x + G.z) * 0.5f; Color32 z = new Color(0.42f * k, 0.52f * k, 1.0f * k, 0); glow.Quad(b0, b1, q1, q0, new Vector4(gx, G.y, gx + 0.0005f, G.w), z, z, z, z, 1.6f); } b0 = q0; b1 = q1; } } }
        }
        /// <summary>道しるべの光：つぎの足場の上で待ち、着くと、またつぎへ飛ぶ</summary>
        void Michi(World w, Vector3 hp, float dt, float pul)
        {
            var at0 = w.hero.p; bool on = !w.free && !w.over && w.Lead(out at0); if (!on) at0 = w.hero.p; var at = Hero.U(at0) + Vector3.up * 1.35f; if (michiK <= 0) michi = hp + Vector3.up * 1.4f; michiK = Mathf.MoveTowards(michiK, on ? 1 : 0, dt * 1.5f); if (michiK <= 0) return; var v = at - michi; float l = v.magnitude; if (on && dt > 0) { float go = Mathf.Min(l, (3 + l * 3.2f) * dt); if (l > 1e-3f) michi += v / l * go; michiT += dt * (l > 0.6f ? 46 : 9); while (michiT > 1) { michiT -= 1; Puff(michi + Random.insideUnitSphere * 0.10f, Random.insideUnitSphere * 0.3f, 0.10f, 0.02f, l > 0.6f ? 0.75f : 0.45f, Random.value < 0.3f ? WHITE : MOONC, 1.9f, "glow", 0, 1.5f); } }
            var p = michi + Vector3.up * 0.10f * Mathf.Sin(time * 3); Glow(p, 0.55f, new Color(0.24f, 0.62f, 0.95f, 0) * michiK, 1.4f + 0.4f * pul); Glow(p, 0.17f, WHITE * michiK, 2.2f); glow.Quad(p, R * 0.5f, U * 0.5f, T("star"), new Color(0.70f, 0.95f, 1.0f, 0) * michiK, 0.9f + 0.6f * pul);
            float g = w.room.Floor(at0); if (l < 1.2f && g > -90 && Mathf.Abs(g - at0.y) < 0.8f) { float u = Mathf.Repeat(time * 0.7f, 1); Lay(w, new Vector3(at.x, g, at.z), 0.45f + 0.75f * u, T("ring"), new Color(0.24f, 0.66f, 1, 0) * (michiK * (1 - u)), 1.5f, 0.06f); }
        }
        /// <summary>せり上がり、追ってくる海。塔をめぐる、白い泡の輪</summary>
        void Ushio(World w, Vector3 hp, float dt)
        {
            float sea = w.room.sea; if (w.tide == 0 || w.tide == 3 && w.tideT > 6 || hp.y - sea > 26) return; float near = Mathf.Clamp01(1 - (hp.y - sea - 4) / 14), co = Room.Core(sea + 0.2f) + 0.15f; var G = T("glow"); float gx = (G.x + G.z) * 0.5f; int n = 64; Vector3 a0 = default, a1 = default; for (int i = 0; i <= n; i++) { float an = i * Mathf.PI * 2 / n, ww = 0.5f + 0.35f * Mathf.Sin(an * 7 + time * 2.4f) + 0.25f * Mathf.Sin(an * 13 - time * 3.1f); var d = Dir(an); var b0 = d * co + Vector3.up * (sea + 0.10f); var b1 = d * (co + 0.7f + ww) + Vector3.up * (sea + 0.08f); if (i > 0) { Color32 c = new Color(0.55f, 0.85f, 1, 0), z = new Color(0.05f, 0.14f, 0.30f, 0); glow.Quad(a0, a1, b1, b0, new Vector4(gx, G.y, gx + 0.0005f, G.w), c, z, z, c, 1.1f); } a0 = b0; a1 = b1; }
            if (dt <= 0) return; tideT += dt * (14 + 30 * near); while (tideT > 1) { tideT -= 1; float an = Mathf.Atan2(hp.x, hp.z) + Rn(-1.1f, 1.1f), rr = Rn(co, 21); var p = new Vector3(Mathf.Sin(an) * rr, sea + 0.1f, Mathf.Cos(an) * rr); if (Random.value < 0.4f) Puff(p, Vector3.up * Rn(0.8f, 2.4f), 1.0f, 3.2f, Rn(0.9f, 1.7f), new Color(0.18f, 0.28f, 0.46f), 0.9f, "smoke" + Random.Range(0, 3), 0.10f, 0.8f); else Spark(p, Vector3.up * Rn(2, 6) + Random.insideUnitSphere * 1.4f, 0.16f, Rn(0.4f, 0.8f), SPRAY, 1.5f, 9); }
        }
        /// <summary>もうひとりのルイの、すみれ色の気配と、結びの光</summary>
        void Futari(World w, Vector3 hp, float dt)
        {
            var t = w.twin; if (t.On && t.see > 0.3f && dawnT < 0 && dt > 0) { wispT += dt * (t.ph == Utsushi.Ph.Wind ? 34 : 15); while (wispT > 1) { wispT -= 1; var p = Hero.U(t.me.p) + new Vector3(Rn(-0.35f, 0.35f), Rn(0.1f, 1.5f), Rn(-0.35f, 0.35f)); Puff(p, Vector3.up * Rn(0.3f, 1.1f) + Random.insideUnitSphere * 0.2f, 0.16f, 0.03f, Rn(0.4f, 0.9f), Random.value < 0.3f ? LILAC : KAGE, 1.5f, "glow", 0, 0.6f); } }
            if (dawnT < 0) return; dawnT += dt; var rise = new Vector3(0.809f, 0.30f, 0.588f);      // 夜明けの方へ、帰っていく光
            if (dt > 0 && dawnT < 12) { michiT += dt * 16; while (michiT > 1) { michiT -= 1; var u = Random.insideUnitCircle * 7; var c = Hero.U(w.room.halls[5].c); Puff(c + new Vector3(u.x, Rn(0, 1.5f), u.y), rise * Rn(0.6f, 2.0f) + Random.insideUnitSphere * 0.25f, 0.12f, 0.03f, Rn(1.8f, 3.6f), Random.value < 0.5f ? GOLD : Random.value < 0.5f ? PINK : MOONC, 1.8f, "glow", 0, 0.15f); } }
            // 紅と蒼：名を呼ぶと、ふたつの光が、そばにともる（九つの記憶を、みな連れてきた夜だけ、強く）
            void Hi(ref float k, float side, Color c) { if (k < 0) return; k += dt; float a = Mathf.Clamp01(k / 1.6f) * (nine ? 1 : 0.42f); var o = new Vector3(0.809f, 0, 0.588f); var s = new Vector3(o.z, 0, -o.x); var p = hp + o * 1.1f + s * (side * (0.62f + 0.10f * Mathf.Sin(time * 0.8f + side))) + Vector3.up * (1.18f + 0.09f * Mathf.Sin(time * 1.3f + side * 2)); Glow(p, 0.62f * (0.6f + 0.4f * a), c * (0.75f * a), 1.5f); Glow(p, 0.15f, Color.Lerp(c, Color.white, 0.75f) * a, 2.3f); glow.Quad(p, R * 0.45f, U * 0.45f, T("star"), new Color(c.r * a, c.g * a, c.b * a, 0), 1.0f); if (dt > 0 && Random.value < 0.35f * a) Puff(p, Vector3.up * Rn(0.05f, 0.3f), 0.07f, 0.02f, Rn(0.6f, 1.3f), c, 1.8f, "glow", 0, 0.4f); }
            Hi(ref kureT, -1, KURE); Hi(ref aoT, 1, AO);
        }
    }
}
