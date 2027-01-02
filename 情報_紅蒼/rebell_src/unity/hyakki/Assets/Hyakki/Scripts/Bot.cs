using UnityEngine;

namespace Hyakki
{
    /// <summary>自動の遊び役（通しの検査と、見本の撮影に使う）。heta = へたさ 0..1</summary>
    public sealed class Bot
    {
        readonly Game g; public float heta; Mato me; float t, hikiT; int dan = 0; bool mawari; Mato ura; public bool tobasu = true;
        public Bot(Game g) { this.g = g; }
        static float Ya_(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; } static float Pi(Vector3 d) { return Mathf.Atan2(d.y, new Vector2(d.x, d.z).magnitude) * Mathf.Rad2Deg; }
        float Omomi(Mato m) { if (m is Mamono q) { if (q.shu == Shu.Hidama) return -200 + (q.pos - g.hito.pos).magnitude; float z = (q.pos - q.hito).magnitude / Mathf.Max(q.speed, 1); if (q.t < q.deta * 0.9f) z += 40; if (!q.Aki) z += 60; return z; } return m.Aki ? 10 : 500; }
        public Sousa Te(float dt)
        {
            var o = new Sousa(); t += dt; switch (g.mo)
            {
                case Game.Mo.Cut: if (tobasu && g.moT > 0.3f && (int)(t * 3) % 3 == 0) o.osu = HyTe.HIKU; break;
                case Game.Mo.Ute:
                {
                    Mato b = null; float s = 1e9f; foreach (var m in g.mato) { if (!m.ikiteru) continue; float k = Omomi(m); if (k < s) { s = k; b = m; } } if (b == null || s > 400) { if (g.hiiteru) o.osu = HyTe.YAME; return o; } if (g.gauge >= 100 && g.nushi == null && g.Nokori > 4 && g.mato.Count > 5) { o.osu = HyTe.ISSEN; return o; } if (b != me) g.dayori.Add("[\"bot\",\"" + ((b as Mamono)?.shu.ToString() ?? "nushi") + "\"]"); me = b; var c = b.Kyusho; if (b is Mamono q && q.shu == Shu.Iwa) c += Vector3.up * 16;  var d = c - g.camP; float dy = Mathf.DeltaAngle(g.yaw, Ya_(d)), dp = Pi(d) - g.pitch; float kk = 1 - Mathf.Exp(-10 * dt); o.dx = Mathf.Clamp(dy * kk, -140 * dt, 140 * dt) / (g.camF * 1.55f); o.dy = -Mathf.Clamp(dp * kk, -140 * dt, 140 * dt) / (g.camF * 1.55f); bool yoi = Mathf.Abs(dy) < 0.6f && Mathf.Abs(dp) < 0.6f; if (b is Nushi nn && nn.dan == 2 && !nn.Suki) { if (!g.hiiteru || g.hiki < 1 || g.hikiT < 4) o.motsu = HyTe.HIKU; else o.motsu = HyTe.HIKU | HyTe.IKI; return o; } bool hayai = b is Mamono h && h.shu == Shu.Hidama; o.motsu = HyTe.HIKU; if (g.hiiteru && yoi && (hayai ? g.hiki > 0.3f : g.hiki >= 1 && g.hikiT > 0.06f)) o.motsu = 0; mawari = false; ura = null; break;
                }
                case Game.Mo.Tobu:
                {
                    var y = g.ya; if (y == null) break; Mato b = null; float s = 1e9f; foreach (var m in g.mato) { if (!m.ikiteru || !m.Aki && !(m is Nushi)) continue; var v = m.Kyusho - y.p; float a = Vector3.Angle(y.d, v), k = v.magnitude + a * 1.1f; if (m == me) k -= 60; if (v.magnitude < 14 && a > 50) k += 200; if (k < s) { s = k; b = m; } } if (b == null) break; var c = b.Kyusho; if (b is Mamono q && q.shu == Shu.Iwa) { if (ura != b) { ura = b; mawari = false; } var w = q.pos + new Vector3(0, 11, 16); if (!mawari) { if (y.p.z > q.pos.z + 12) mawari = true; c = w + Vector3.forward * 14; } else c = b.Kyusho; } else if (b is Nushi n && n.dan == 2 && !n.Suki) { var w = c + new Vector3(0, 34, -7); if (ura != b) { ura = b; mawari = false; } if (!mawari) { if ((y.p - w).magnitude < 16 || y.p.z > w.z - 3) mawari = true; c = w; } }
                    var d = c - y.p; float ay = Mathf.DeltaAngle(Ya_(y.d), Ya_(d)), ap = Pi(d) - Pi(y.d); float kk = 1 - Mathf.Exp(-9 * dt); if (Mathf.Abs(ay) > 90) ap = (y.p.y < 20 ? 12 : 0) - Pi(y.d); o.dx = Mathf.Clamp(ay * kk, -4, 4) / 121; o.dy = -Mathf.Clamp(ap * kk, -4, 4) / 121; if (heta > 0) { o.dx += (Mathf.PerlinNoise(t * 2, 1) - 0.5f) * heta * 0.05f; o.dy += (Mathf.PerlinNoise(t * 2, 7) - 0.5f) * heta * 0.05f; } break;
                }
                case Game.Mo.Hara: { int i = g.HaraI; if (i >= Keshiki.MAKU) break; var d = g.ke.Ana(i) - g.HaraO; o.x = Mathf.Clamp(d.x * 0.5f, -1, 1); o.y = Mathf.Clamp(d.y * 0.5f, -1, 1); break; }
            }
            return o;
        }
    }
}
