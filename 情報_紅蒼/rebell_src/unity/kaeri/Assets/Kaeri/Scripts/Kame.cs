using UnityEngine;

namespace Kaeri
{
    /// <summary>カメラ。いつもは船のうしろ。場面の始まりだけ、映画の目になる</summary>
    public sealed class Kame
    {
        public float yure = 0, katamuki = 1; public Vector3 pos; public Quaternion rot; public float fov = 62; float cx, cy, hiki = 20, kat, t; bool hajime = true; Vector3 tp; Quaternion tr;
        public static float Nagasa(int no) { return no == 0 ? 4.4f : no == 1 ? 3.6f : no == 2 ? 5.2f : no == 3 ? 4.6f : no == 4 ? 4.2f : 4.8f; }
        public void Modoru() { hajime = true; }
        static float E(float u) { u = Mathf.Clamp01(u); return u * u * (3 - 2 * u); }

        public void Tick(Sekai w, float dt)
        {
            t += dt; var b = w.b; if (b == null) return; if (hajime) { cx = w.x; cy = w.y; hajime = false; kat = 0; hiki = 20; } b.m.At(w.s, out var o, out var r); bool tani = b.kabe != Bamen.Kabe.Sora;
            cx += (w.x * (tani ? 0.84f : 0.88f) - cx) * (1 - Mathf.Exp(-dt * 7)); cy += (w.y * 0.84f - cy) * (1 - Mathf.Exp(-dt * 7)); float h = Mathf.Clamp01((w.v - 120) / 260); float wantH = (w.kasoku ? 25.5f : 19.5f) - 2.0f * w.flow; hiki += (wantH - hiki) * (1 - Mathf.Exp(-dt * 2.6f)); var mg = b.m.Magari(w.s); float ka = -w.vx / 66f * 7.5f - mg.x * 7000; if (b.no == 5) ka *= 0.7f; kat += (Mathf.Clamp(ka, -16, 16) * katamuki - kat) * (1 - Mathf.Exp(-dt * 3.2f));
            b.m.At(Mathf.Max(0, w.s - hiki), out var o2, out var r2); var eye = o2 + r2 * new Vector3(cx, cy + 5.4f, 0); b.m.At(w.s + 62, out var o3, out var r3); var look = o3 + r3 * new Vector3(Mathf.Lerp(cx, w.x, 0.55f), Mathf.Lerp(cy, w.y, 0.55f) + 2.4f, 0); var q = Quaternion.LookRotation(look - eye, r2 * Vector3.up) * Quaternion.Euler(0, 0, kat); float f = Mathf.Lerp(60, 92, h) + (w.kasoku ? 5 : 0);
            if (b.kabe == Bamen.Kabe.Tani) { var l = Quaternion.Inverse(r2) * (eye - o2); float g = b.Takasa(Mathf.Max(0, w.s - hiki), l.x) + 3; if (l.y < g) eye += r2 * Vector3.up * (g - l.y); }
            if (w.Cut || w.j == Sekai.J.Ochita || w.j == Sekai.J.Owari && b.no == 5) { float u = w.Cut ? w.cutT / w.cutL : 0; Vector3 p, l; float ff = 50; Vector3 up = r * Vector3.up; if (w.Cut) Eiga(b.no, w.cutT, u, w, r, out p, out l, out ff, ref up); else if (w.j == Sekai.J.Ochita) { p = tp + r * Vector3.forward * w.v * dt * 0.5f; l = w.pos; ff = 58; tp = p; } else { float a = w.b.m.Nagasa; p = tp; l = w.pos + Vector3.up * 2; ff = Mathf.Lerp(60, 24, E((w.s - b.owari) / 2200)); }
                var cq = Quaternion.LookRotation(l - p, up); float k = w.Cut ? E((u - 0.80f) / 0.20f) : 0; eye = Vector3.Lerp(p, eye, k); q = Quaternion.Slerp(cq, q, k); f = Mathf.Lerp(ff, f, k); } else tp = eye;
            if (yure > 0) { float a = (w.hibiT * 1.5f + (w.kasoku ? 0.20f : 0.05f) + (b.netsu ? 0.35f : 0)) * yure; q *= Quaternion.Euler(Ran.N(t * 23, 1) * a, Ran.N(t * 21, 5) * a, Ran.N(t * 19, 9) * a * 0.6f); eye += r * new Vector3(Ran.N(t * 17, 2), Ran.N(t * 18, 6), 0) * a * 0.22f; }
            pos = eye; rot = q; fov += (f - fov) * (w.Cut ? 1 : 1 - Mathf.Exp(-dt * 5));
        }
        static void Eiga(int no, float t, float u, Sekai w, Quaternion r, out Vector3 p, out Vector3 l, out float f, ref Vector3 up)
        {
            Vector3 P(float x, float y, float z) { return w.b.m.W(Mathf.Max(0, w.s + z), 0, 0) + r * new Vector3(w.x + x, w.y + y, 0); } Vector3 Mawaru(float a0, float a1, float k, float r0, float r1, float y0, float y1) { k = E(k); float a = Mathf.Lerp(a0, a1, k) * Mathf.Deg2Rad, q = Mathf.Lerp(r0, r1, k); return P(Mathf.Sin(a) * q, Mathf.Lerp(y0, y1, k), Mathf.Cos(a) * q); } float e = E(u); l = w.pos; switch (no)
            {
                case 0: if (t < 1.9f) { float k = t / 1.9f; p = w.b.m.W(150, 9, -14); l = w.pos + r * Vector3.forward * 4; f = Mathf.Lerp(34, 62, k * k); } else { float k = (t - 1.9f) / 2.5f; p = Mawaru(-40, -178, k, 15, 20, -3.5f, 5.5f); l = w.pos + r * new Vector3(0, 0.5f, 3); f = 58; } break;
                case 1: p = P(Mathf.Lerp(38, 12, e), Mathf.Lerp(20, 9, e), Mathf.Lerp(95, -14, e)); f = Mathf.Lerp(40, 62, e); break;
                case 2: if (t < 2.7f) { float k = t / 2.7f; p = P(Mathf.Lerp(-46, -30, k), Mathf.Lerp(-10, -6, k), -70 - 20 * k); l = P(20, 16, 420); f = Mathf.Lerp(34, 40, k); } else { float k = (t - 2.7f) / 2.5f; p = Mawaru(28, 180, k, 24, 20, 1.5f, 5.5f); f = 56; } break;
                case 3: p = P(Mathf.Lerp(-30, -12, e), Mathf.Lerp(3, 7, e), Mathf.Lerp(34, -26, e)); l = w.pos + r * new Vector3(0, 0, 8 * e); f = Mathf.Lerp(40, 56, e); break;
                case 4: p = P(Mathf.Lerp(24, 6, e), Mathf.Lerp(13, 6, e), Mathf.Lerp(40, -18, e)); f = Mathf.Lerp(36, 62, e); break;
                default: p = P(Mathf.Lerp(-60, -14, e), Mathf.Lerp(24, 9, e), Mathf.Lerp(20, -24, e)); l = w.pos + r * new Vector3(0, 0, 40 * e); f = Mathf.Lerp(44, 58, e); break;
            }
        }
    }
}
