// 自動の遊び手。umasa = 0 へた、1 ふつう、2 上手
using System;

namespace Waka
{
    public sealed class Bot
    {
        float ma, bx, by; readonly int umasa; uint sd = 7919; public int yarikata; public Bot(int u, uint seed = 7919, int yarikata = 0) { umasa = u; sd = seed | 1; this.yarikata = yarikata; } float R() { sd ^= sd << 13; sd ^= sd >> 17; sd ^= sd << 5; return (sd & 0xffffff) / 16777216f; }
        public Te2 Omou(Ikusa k, float dt)
        {
            var o = new Te2 { x = bx, y = by }; o.ryu = k.ryu >= 100 && (k.nusi != null || k.teki.Count > 45 || k.hp < 40); ma -= dt; if (ma > 0) return o; ma = umasa == 0 ? .34f : umasa == 1 ? .18f : .08f; float best = -1e9f; int bi = 0; float miru = umasa == 0 ? .3f : .45f;
            for (int i = 0; i <= 12; i++)
            {
                float a = i * 6.2832f / 12, vx = i == 12 ? 0 : M.Cos(a), vy = i == 12 ? 0 : M.Sin(a), s = 0; for (int j = 1; j <= 3; j++)
                {
                    float T = miru * j, px = k.x + vx * 112 * T, py = k.y + vy * 112 * T; if (px < 40 || px > Ikusa.MW - 40 || py < Ikusa.UE + 14 || py > Ikusa.SITA - 14) s -= 60; foreach (var e in k.teki) { float dx = e.x + e.vx * (e.nusi ? 0 : T * .8f) - px, dy = e.y + e.vy * (e.nusi ? 0 : T * .8f) - py, d = M.Sqrt(dx * dx + dy * dy) - e.r; if (d < 60) s -= (60 - Math.Max(0, d)) * (d < 12 ? 2.6f : .5f) / j; }
                    if (umasa > 0) { foreach (var d in k.dan) { float dx = d.x + d.vx * T - px, dy = d.y + d.vy * T - py, l = M.Sqrt(dx * dx + dy * dy); if (l < 22) s -= (22 - l) * 5; } foreach (var q in k.yo) { float l; if (q.k == 0) l = M.Sqrt((q.x - px) * (q.x - px) + (q.y - py) * (q.y - py)) - q.r; else { float dx = q.x2 - q.x, dy = q.y2 - q.y, z = M.C1(((px - q.x) * dx + (py - q.y) * dy) / (dx * dx + dy * dy)); float ex = q.x + dx * z - px, ey = q.y + dy * z - py; l = M.Sqrt(ex * ex + ey * ey) - q.r; } if (l < 16) s -= (16 - l) * 6; } }
                }
                float gx = k.x + vx * 50, gy = k.y + vy * 50, gm = 0; foreach (var g in k.oti) { float dx = g.x - gx, dy = g.y - gy, d = dx * dx + dy * dy; if (d < 200 * 200) gm += (g.k >= 2 ? 30 : 1) * 1400 / (d + 900); } s += gm * 9; if (k.nusi != null) { float d = M.Sqrt((k.nusi.x - gx) * (k.nusi.x - gx) + (k.nusi.y - gy) * (k.nusi.y - gy)); s -= Math.Abs(d - 120) * .25f; } s -= M.Sqrt((gx - 800) * (gx - 800) + (gy - 650) * (gy - 650)) * .02f; s += R() * (umasa == 0 ? 40 : 6); if (s > best) { best = s; bi = i; }
            }
            bx = bi == 12 ? 0 : M.Cos(bi * 6.2832f / 12); by = bi == 12 ? 0 : M.Sin(bi * 6.2832f / 12); o.x = bx; o.y = by; if (umasa > 0 && best < -90 && R() < .5f) o.kawasu = true; return o;
        }
        public int Erabu(Ikusa k, Fuda[] f) { if (umasa == 0 || yarikata == 1) return (int)(R() * f.Length) % f.Length; int b = 0; float bs = -1; for (int i = 0; i < f.Length; i++) { float s = f[i].k == 2 ? 99 : f[i].k == 0 ? (k.uta[f[i].no] > 0 ? 10 + k.uta[f[i].no] : k.Uta_() < 3 ? 9 : 4) : 6 + R() * 5; if (s > bs) { bs = s; b = i; } } return b; }
    }
}
