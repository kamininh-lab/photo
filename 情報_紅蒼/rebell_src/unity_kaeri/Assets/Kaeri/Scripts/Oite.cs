using UnityEngine;

namespace Kaeri
{
    /// <summary>追っ手・ミサイル・主砲。どれも、前ぶれ → 撃つ → かわす／返す</summary>
    public sealed partial class Sekai
    {
        Transform Kage(string n, float k) { var g = new GameObject(n) { hideFlags = HideFlags.DontSave }; g.transform.SetParent(oya, false); g.transform.localScale = Vector3.one * k; g.AddComponent<MeshFilter>().sharedMesh = Kata.M(n).mesh; g.AddComponent<MeshRenderer>().sharedMaterial = lit; return g.transform; }
        void TekiKuru(int i) { float e = i % 2 == 0 ? 1 : -1; teki.Add(new Teki { n = i, d = -50 - 24 * i, x = x + 26 * e, y = y + 16, tx = 0, ty = 0, td = 165 + 26 * i, t = -0.3f * i, tf = Kage("fighter", 1.9f) }); Naru("pass"); }
        public Vector3 W(float d, float px, float py) { return b.m.W(Mathf.Max(0, s + d), px, py); }

        void TekiTick(float dt)
        {
            for (int i = teki.Count - 1; i >= 0; i--)
            {
                var e = teki[i]; e.t += dt; if (e.shinu >= 0)
                {
                    e.shinu += dt; e.d -= 40 * dt; e.vy -= 30 * dt; e.y += e.vy * dt; e.x += e.vx * dt; e.pos = W(e.d, e.x, e.y); if (rn.NextDouble() < dt * 30) fx.Kemuri(e.pos, Vector3.zero, 2, 7, 1.3f, new Color(0.10f, 0.08f, 0.09f, 0.85f), 0.8f); if (e.shinu > 0.9f) { fx.Bakuha(e.pos, 15, Mae * 0.72f, 1.3f, 4); Naru("boom2", e.pos); Keshi(e.tf); teki.RemoveAt(i); continue; }
                }
                else
                {
                    float td = e.kaeru ? 900 : e.td; e.d += Mathf.Clamp(td - e.d, -60, e.kaeru ? 160 : 115) * dt * 1.1f; var g = b.g.At(s + Mathf.Max(0, e.d)); float ph = e.t * 1.25f + e.n * 2.1f; e.tx = g.x + Mathf.Sin(ph) * 15 + (e.n - 1) * 13; e.ty = g.y + 11 + Mathf.Cos(ph * 0.8f) * 9; if (e.d < 20) { e.tx = e.x; e.ty = e.y + 4; } e.vx += (Mathf.Clamp((e.tx - e.x) * 2.2f, -60, 60) - e.vx) * dt * 4; e.vy += (Mathf.Clamp((e.ty - e.y) * 2.2f, -50, 50) - e.vy) * dt * 4; e.x += e.vx * dt; e.y += e.vy * dt; if (b.kabe == Bamen.Kabe.Tani) e.y = Mathf.Max(e.y, b.Takasa(s + Mathf.Max(0, e.d), e.x) + 9); e.pos = W(e.d, e.x, e.y); if (e.d > 800) { Keshi(e.tf); teki.RemoveAt(i); continue; }
                    // 撃つ: 細い線でねらい（0.8 秒）、最後の 0.28 秒は向きが止まる。そのあと連射
                    if (e.tama > 0)
                    {
                        e.utsuT += dt; float mae = nanido == 0 ? 1.15f : nanido == 1 ? 0.85f : 0.68f; if (e.utsuT > 0) { if (e.utsuT < mae - 0.28f) e.nerai = new Vector2(x, y) + new Vector2(vx, vy) * 0.20f; else if (e.utsuT > mae) { float u = e.utsuT - mae; int n = (int)(u / 0.075f), m = (int)((u - dt) / 0.075f); if (n != m && n < 9) { Naru("shot", e.pos, 0.6f); dan.Add(new Dan { d = e.d, x = e.x, y = e.y, vd = -520, vx = (e.nerai.x - e.x) / (e.d / 520), vy = (e.nerai.y - e.y) / (e.d / 520), life = 0.8f, to = e, an = -1 }); } if (u > 0.75f) e.tama = 0; } }
                    }
                }
                if (e.tf != null) { b.m.At(s + Mathf.Max(0, e.d), out _, out var r); e.roll += (-e.vx * 1.4f - e.roll) * dt * 6; e.tf.SetPositionAndRotation(e.pos, r * Quaternion.Euler(-e.vy * 0.3f, e.vx * 0.25f, e.roll + (e.shinu > 0 ? e.shinu * 700 : 0))); }
            }
        }

        /// <summary>ミサイルの群れ。ひろがってから、船へ集まる</summary>
        void Misa(int n, bool kan)
        {
            if (nanido == 0) n = Mathf.Max(2, (int)(n * 0.6f)); if (nanido == 2) n = (int)(n * 1.35f); n = Mathf.Min(n, 20); Naru("warning"); for (int i = 0; i < n; i++)
            {
                Teki e = teki.Count > 0 && !kan ? teki[i % teki.Count] : null; float a = i * 2.39996f, d = e != null ? e.d : 430 + R(-40, 60), px = e != null ? e.x : R(-1, 1) * 190, py = e != null ? e.y : R(-0.6f, 1) * 120; dan.Add(new Dan { d = d, x = px, y = py, vx = Mathf.Cos(a) * R(45, 95), vy = Mathf.Sin(a) * R(35, 80) + 15, vd = R(10, 50), t = -0.13f * i, life = 9, to = e, tf = null });
            }
        }

        void DanTick(float dt)
        {
            for (int i = dan.Count - 1; i >= 0; i--)
            {
                var q = dan[i]; bool mi = q.an >= 0; q.t += dt; if (q.t < 0) continue; if (mi && q.tf == null && !q.shinda) { if (q.to != null && q.to.shinu < 0) { q.d = q.to.d; q.x = q.to.x; q.y = q.to.y; } q.tf = Kage("missile", 1.5f); Naru("missile", W(q.d, q.x, q.y), 0.6f); }
                if (q.shinda) { q.life -= dt; if (q.life <= 0) { Keshi(q.tf); dan.RemoveAt(i); } else if (mi) Ato(q, dt, false); continue; } float od = q.d; var me = new Vector2(x, y); if (mi)
                {
                    if (q.kaesu) { q.vd += (190 - q.vd) * dt * 4; if (q.to != null && teki.Contains(q.to) && q.to.shinu < 0) { float tg = Mathf.Max(0.12f, (q.to.d - q.d) / Mathf.Max(60, q.vd)); q.vx = Mathf.Lerp(q.vx, (q.to.x - q.x) / tg, dt * 9); q.vy = Mathf.Lerp(q.vy, (q.to.y - q.y) / tg, dt * 9); if (q.d > q.to.d - 6) { Taosu(q.to); Kieru(q, 9); continue; } } else if (q.t > 1.1f) { Kieru(q, 9); continue; } }
                    else
                    {
                        // ひろがる（0.55 秒）→ 近づく → 集まる
                        float hiro = 0.55f; if (q.t > hiro) { q.vd += (-165 * (nanido == 0 ? 0.8f : 1) - q.vd) * dt * 2.4f; float tg = Mathf.Max(0.10f, q.d / Mathf.Max(40, -q.vd)); float A = nanido == 2 ? 190 : 150; if (q.d > 0) { float wx = (x + vx * Mathf.Min(0.25f, tg) - q.x) / tg, wy = (y + vy * Mathf.Min(0.25f, tg) - q.y) / tg; if (tg > 1.1f) { wx = wx * 0.5f + Mathf.Sin(q.t * 7 + i) * 42; wy = wy * 0.5f + Mathf.Cos(q.t * 6 + i * 2) * 34; } q.vx = Mathf.MoveTowards(q.vx, wx, A * dt * (tg > 1.1f ? 1.6f : 1)); q.vy = Mathf.MoveTowards(q.vy, wy, A * dt * (tg > 1.1f ? 1.6f : 1)); } }
                    }
                }
                q.d += q.vd * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.pos = W(q.d, q.x, q.y); if (mi)
                {
                    Ato(q, dt, true); if (q.tf != null) { b.m.At(s + Mathf.Max(0, q.d), out _, out var r); q.tf.SetPositionAndRotation(q.pos, Quaternion.LookRotation(r * new Vector3(q.vx, q.vy, v + q.vd + 1))); }
                    if (q.d > -20 && q.t > 0.5f) { bool hit = false; foreach (var o in b.mono) if (o.on && o.atari && o.u != Mono.U.Kousen && Mathf.Abs(o.s - s - q.d) < o.han + 4 && o.Kyori(q.pos) < 0.8f) { hit = true; break; } if (!hit && b.kabe == Bamen.Kabe.Tani && q.y < b.Takasa(s + q.d, q.x)) hit = true; if (hit) { Kieru(q, 10); continue; } }
                }
                else { q.pos = W(q.d, q.x, q.y); if (q.t > q.life) { q.shinda = true; q.life = 0; continue; } }
                if (!q.kaesu && od > 0 && q.d <= 0 || !q.kaesu && mi && Mathf.Abs(q.d) < 5)
                {
                    float l = (new Vector2(q.x, q.y) - me).magnitude; if (l < (mi ? 5.4f : 4.4f))
                    {
                        if (Maku) { Kaesu(q, mi); continue; } if (Mawari) { if (!q.sureta) { q.sureta = true; yokete++; Sure(3, 0.7f); } } else if (!Cut) { Uteru(mi ? "missile" : "shot"); Kieru(q, mi ? 8 : 0); continue; }
                    }
                    else if (l < 13 && !q.sureta && mi) { q.sureta = true; Sure(l * 0.5f, 0.6f); }
                }
                if (!mi && q.d < -30 || mi && !q.kaesu && q.d < -42) Kieru(q, mi && q.d > -60 ? 7 : 0);
            }
        }
        void Ato(Dan q, float dt, bool iki)
        {
            q.atoT -= dt; if (iki && q.atoT <= 0) { q.atoT = 0.035f; for (int k = Mathf.Min(q.an, q.ato.Length - 1); k > 0; k--) q.ato[k] = q.ato[k - 1]; q.ato[0] = q.pos; if (q.an < q.ato.Length) q.an++; } else if (!iki && q.an > 1 && q.atoT <= 0) { q.an--; q.atoT = 0.03f; }
        }
        void Kieru(Dan q, float r) { q.shinda = true; q.life = q.an > 0 ? 0.8f : 0; if (q.tf != null) { Keshi(q.tf); q.tf = null; } if (r > 0) { b.m.At(s, out _, out var ro); fx.Bakuha(q.pos, r, ro * Vector3.forward * v * 0.55f, 0.95f, 2); Naru("boom1", q.pos, 0.8f); } }
        void Kaesu(Dan q, bool mi)
        {
            kaeshi++; flow = Mathf.Clamp01(flow + 0.10f); Naru("refl"); fx.Wa(pos, rot * Vector3.forward * v, 4, 15, 0.45f, new Color(1, 3, 6, 0)); tayori.Add("{\"k\":\"kaesu\",\"n\":" + kaeshi + "}"); q.kaesu = true; q.t = 0; if (mi) { q.vd = 60; if (q.to == null || !teki.Contains(q.to)) q.to = teki.Count > 0 ? teki[kaeshi % teki.Count] : null; } else { q.vd = 520; q.vx = -q.vx; q.vy = -q.vy; if (q.to != null && teki.Contains(q.to) && q.to.shinu < 0) { Taosu(q.to); } q.life = 0.5f; }
        }
        void Taosu(Teki e) { if (e.shinu >= 0) return; e.shinu = 0; fx.Bakuha(e.pos, 9, Mae * 0.85f, 1, 2); Naru("boom1", e.pos); flow = Mathf.Clamp01(flow + 0.12f); tayori.Add("{\"k\":\"taosu\"}"); }

        void NagareTick(float dt)
        {
            for (int i = nagare.Count - 1; i >= 0; i--)
            {
                var q = nagare[i]; float o = q.t; q.t += dt; if (q.t < 0) continue; if (o < 0) Naru("beamtele"); if (q.t < q.mae - 0.42f) q.p = new Vector2(x + vx * 0.15f, y + vy * 0.15f); if (q.t > q.mae) { if (!q.utta) { q.utta = true; Naru("bigbeam"); hibiT = Mathf.Max(hibiT, 0.45f); } float l = (new Vector2(x, y) - q.p).magnitude; if (!q.atatta && l < q.r + 2.5f) { if (Maku) { q.atatta = true; kaeshi++; Naru("refl"); flow = Mathf.Clamp01(flow + 0.2f); tayori.Add("{\"k\":\"kaesu\",\"n\":" + kaeshi + "}"); fx.Wa(pos, rot * Vector3.forward * v, 5, 26, 0.6f, new Color(2, 4, 8, 0)); } else if (Mawari) { q.atatta = true; yokete++; } else { q.atatta = true; Uteru("beam"); } } else if (!q.atatta && l < q.r + 11) { q.atatta = true; Sure(4, 0.9f); } } if (q.t > q.mae + q.hi + 0.25f) nagare.RemoveAt(i);
            }
        }
    }
}
