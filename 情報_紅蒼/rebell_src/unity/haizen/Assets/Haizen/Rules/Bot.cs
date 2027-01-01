// 自動の遊び手。見本と、難しさの確かめに使う
using System;
using System.Collections.Generic;

namespace Haizen
{
    /// <summary>ude = 腕前（0 初めての人 〜 2 うまい人）。見えた注文だけをおぼえ、ときどき忘れる</summary>
    public sealed class Bot
    {
        readonly Mise m; readonly int ude; readonly Saikoro r; readonly Dictionary<Kyaku, int> oboe = new Dictionary<Kyaku, int>(); readonly Dictionary<Sara, int> naka = new Dictionary<Sara, int>(); readonly Dictionary<Kyaku, float> mita = new Dictionary<Kyaku, float>(); float mati, kiokuT; readonly float[] HAN = { 1.5f, .9f, .42f }, WASURE = { .09f, .045f, .012f };
        public Bot(Mise m, int ude, int tane) { this.m = m; this.ude = ude; r = new Saikoro(tane + 77); }
        public void Susumu(float dt)
        {
            foreach (var q in m.kyaku) { if (q.k != Kyo.Matu) { if (q.k == Kyo.Taberu || q.k == Kyo.Kaeru) oboe.Remove(q); continue; } if (m.Mieru(q) > 0) { float s; mita.TryGetValue(q, out s); s += dt; mita[q] = s; if (s > HAN[ude] * .6f) oboe[q] = q.ryori; } else mita[q] = 0; }
            for (int i = 0; i < m.tana.Length; i++) { var s = m.tana[i]; if (s != null && !naka.ContainsKey(s) && m.NakaMieru(s, m.ma.KX(i), m.ma.dai) && s.t > HAN[ude]) naka[s] = s.ryori; }
            if ((kiokuT += dt) > 1) { kiokuT = 0; foreach (var q in new List<Kyaku>(oboe.Keys)) if (m.Mieru(q) == 0 && r.F() < WASURE[ude] * Math.Max(1, oboe.Count - 2)) oboe.Remove(q); }
            if ((mati -= dt) > 0) return; for (int w = 0; w < m.ko.Length; w++) { if (ude == 0 && w != 0 && m.ko.Length > 1 && m.t % 9 > 2) continue; if (ude == 1 && w != 0 && m.t % 4 > 2.2f) continue; if (Omou(m.ko[w])) { mati = HAN[ude] * (.7f + .6f * r.F()); if (m.ko.Length > 1 && m.ima != w) { m.Koutai(); } return; } }
        }
        int Sitteru(Sara s) { int v; if (!s.futa) return s.ryori; return naka.TryGetValue(s, out v) ? v : -1; }
        bool Omou(Ko c)
        {
            if (c.miti != null || c.mokuK >= 0 || c.mokuH >= 0 || c.bikkuri > 0) return false; Ko o = m.ko.Length > 1 ? m.ko[c == m.ko[0] ? 1 : 0] : null;
            // 持っている皿に合う人
            Kyaku yo = null; float bd = 1e9f; foreach (var q in m.kyaku) { int v; if (q.k != Kyo.Matu || o != null && o.mokuH == q.seki || !oboe.TryGetValue(q, out v)) continue; if (!c.te.Exists(s => Sitteru(s) == v)) continue; float d = Ma.D(c.x, c.y, q.x, q.y) + q.Nokori * 160; if (d < bd) { bd = d; yo = q; } }
            // まだ持てて、棚に皿があれば、先に取る
            int k = -1; float kd = 1e9f; if (c.te.Count < c.Moteru) for (int i = 0; i < m.tana.Length; i++) { var s = m.tana[i]; if (s == null || s.t < HAN[ude] || o != null && o.mokuK == i) continue; float d = Ma.D(c.x, c.y, m.ma.KX(i), m.ma.KY); if (d < kd) { kd = d; k = i; } }
            if (yo != null && (k < 0 || kd > 90 || ude == 0)) { m.Sasu(c, -1, yo.seki); return true; } if (k >= 0) { m.Sasu(c, k, -1); return true; } if (yo != null) { m.Sasu(c, -1, yo.seki); return true; }
            // 皿はあるのに、だれのか分からない：蒼で見に行くか、手ぶらの子が聞きに行く
            if (c.te.Count > 0 || c.who == 1) { Kyaku z = null; float zd = 1e9f; foreach (var q in m.kyaku) if (q.k == Kyo.Matu && !oboe.ContainsKey(q)) { float d = Ma.D(c.x, c.y, q.x, q.y); if (d < zd) { zd = d; z = q; } } if (z == null) return false; if (c.te.Count == 0) { m.Sasu(c, -1, z.seki); return true; } if (o == null || ude == 0 && r.F() < .5f || c.who == 0 && o.miti != null) { m.Sasu(c, -1, z.seki); return true; } if (c.who == 1) { m.Iku(c, z.x, m.ma.ty[z.seki / 2] + 18); return true; } if (o.miti == null && o.bikkuri <= 0) { m.Iku(o, z.x, m.ma.ty[z.seki / 2] + 18); return true; } }
            return false;
        }
    }
}
