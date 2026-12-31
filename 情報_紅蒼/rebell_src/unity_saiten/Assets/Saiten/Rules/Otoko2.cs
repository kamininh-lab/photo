using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>採点する人のわざ：チョーク（点・線・円）、コンパスの突き、三角定規の盾、線を滑る、線で戻る</summary>
    public sealed partial class Otoko
    {
        public bool ukeru; public float ukeT; /// <summary>チョークを投げてからの秒と、ねらった所。武器を出している秒の残り</summary>
        public float nageT = 9, busou; public V3 nageP;
        // 線を滑る：両はしは、骨から見た場所
        public struct Sen { public bool on; public int ab, bb; public V3 a, b; public float t; }
        public Sen sen; public float senS; public int senMuki = 1; public float senV;
        public V3 SenA { get { return a.Out(sen.ab, sen.a); } } public V3 SenB { get { return a.Out(sen.bb, sen.b); } }
        // 線で戻る
        V3 modoriFrom; public float modoriLen; public float tsukuLen = 0.42f; public bool tsukuHaji; public int tsukuN; public V3 tsukuD; public bool tsukuAtari;

        void Waza(ref Te t, V3 want, float dt)
        {
            muteki -= dt; yokeT -= dt; nageT += dt; busou -= dt; if (t.uke || j == J.Tsuku) busou = 3.5f; bool can = j == J.Tatsu || j == J.Kawasu && jt > 0.25f; ukeru = t.uke && j == J.Tatsu; ukeT = ukeru ? ukeT + dt : 0; if (ukeru && ukeT <= dt * 1.5f) Ev("kamae");
            if (can && t.nigiJ && j != J.Kawasu) { bool yureru = u.yure > 0.03f || u.waza == Ugoki.Waza.Buru || u.waza == Ugoki.Waza.Sao; if (!yureru && want.Sq > 0.25f || !ShigamiTsuku()) HajimeKawasu(want); else { muteki = MathF.Max(muteki, 0.45f); yokeT = yokeru; } }
        }
        // ---------- 突く ----------
        public void HajimeTsuku(V3 dir, float len) { tsukuD = dir.Ground.Unit; if (tsukuD.Sq < 0.1f) tsukuD = Mae; yaw = tsukuD.Yaw; tsukuLen = len; tsukuAtari = false; tsukuHaji = true; Set(J.Tsuku); Ev("tsuki"); }
        void Tsuku(ref Te t, V3 want, float dt) { float s = jt / tsukuLen; float sp = s < 0.25f ? 1 : s < 0.5f ? 11 : 1.0f; p += tsukuD * (sp * dt); Kabe(tsukuD, out _); if (Ashimoto(0.72f, 0.6f, out var g)) { float dy = g.p.y - p.y; p.y = g.p.y; oy -= dy; bone = g.bone; ashi = g.n; } else { p -= tsukuD * (sp * dt); if (!Ashimoto(0.72f, 0.6f, out _)) { Set(J.Tobu); take = p.y; bone = -1; v = vb; return; } } if (s >= 1) { Set(J.Tatsu); v = V3.zero; tsukuN++; } if (s > 0.55f && (t.nigiJ)) HajimeKawasu(want); }

        // ---------- 線を滑る ----------
        /// <summary>線を離れてすぐは、ひとりでにのり直さない（残りの秒）</summary>
        public float noruna; /// <summary>線にのれるか。のれるなら、のる</summary>
        public bool Noru(in Sen s, float rad)
        {
            if (!s.on || j == J.Suberu || j == J.Engi || j == J.Ochita) return false; V3 A = a.Out(s.ab, s.a), B = a.Out(s.bb, s.b), d = B - A; float L = d.Len; if (L < 4) return false; d = d * (1 / L); var c = p + V3.up * 1.2f; float k = Mt.Clamp(V3.Dot(c - A, d), 0, L); if ((A + d * k - c).Len > rad) return false; int dir = k < L * 0.5f ? 1 : -1; V3 e = d * dir, q0 = A + d * k; float noko = dir > 0 ? L - k : k;
            // すぐに床をこする低い線と、鋼にもぐる線には、のらない
            if (e.y < 0.04f && Shita(q0 + e * MathF.Min(2.5f, noko * 0.5f), -0.15f, 1.85f, out var g) && g.n.y > 0.55f || noko > 3 && a.Ray(q0 + e * 0.5f, e, 1.8f, Atari.MARUGOTO, out _)) return false; sen = s; senS = k; senMuki = dir; senV = 5; Set(J.Suberu); bone = -1; v = V3.zero; Ev("noru"); return true;
        }
        void Suberu(ref Te t, float dt)
        {
            V3 A = SenA, B = SenB, d = B - A; float L = MathF.Max(d.Len, 0.1f); d = d * (1 / L) * senMuki; float want = 15.5f - d.y * 8.5f; senV = Mt.Damp(senV, MathF.Max(want, 7), 0.22f, dt); senS += senV * senMuki * dt; var q = A + (B - A) * (Mt.Clamp(senS, 0, L) / L); p = q - V3.up * 2.02f; yaw = Mt.DampAngle(yaw, d.Yaw, 0.06f, dt); oy = 0; float noko = senMuki > 0 ? L - senS : senS; bool end = noko <= 0.6f;
            // 低い線では、足が床をこする。下りなら、そのまま走りだす
            if (Shita(q, -0.15f, 2.02f, out var g) && g.n.y > 0.55f && g.p.y > p.y) { p.y = g.p.y; if (d.y < 0.04f && jt > 0.1f && !end) { v = d.Ground * MathF.Min(senV * 0.7f, 9); take = p.y; noruna = 0.6f; Ev("hanareru"); Tsuku2(g, p); return; } }
            // 線が鋼にもぐる所では、その手前ではね上がる
            if (noko > 1.6f && a.Ray(q, d, 0.75f + senV * dt, Atari.MARUGOTO, out _)) { take = p.y; v = d.Ground * -2.2f + V3.up * 6.4f; Set(J.Tobu); jt = 0.2f; mute = 0.05f; bone = -1; noruna = 1.0f; Ev("hanareru"); return; }
            take = p.y;
            if (jt > 0.2f && t.tobuJ || end) { v = d.Ground * MathF.Min(senV * 0.55f, 7) + V3.up * (end ? 5.4f : 7.5f); p += V3.up * 0.4f; Set(J.Tobu); jt = 0.2f; mute = 0.05f; bone = -1; noruna = end ? 1.3f : 0.4f; Ev("hanareru"); }
        }

        // ---------- 線で、最後の足場へ戻る ----------
        public void HajimeModoru() { modoriFrom = p; modoriLen = Mt.Clamp((Saigo - p).Len / 30, 0.45f, 1.5f); Set(J.Modoru); muteki = 2; Ev("modoru"); }
        void Modoru(float dt)
        {
            float s = Mt.Sat(jt / modoriLen), e = s * s * (3 - 2 * s); var to = Saigo; if (saigo.tsuri) to = to - V3.up * 1.12f; var q = V3.Lerp(modoriFrom, to, e); q += V3.up * (MathF.Sin(e * Mt.PI) * 1.6f); var d = to - modoriFrom; if (d.Flat > 0.5f) yaw = Mt.DampAngle(yaw, d.Ground.Yaw, 0.08f, dt); p = q; oy = 0; v = V3.zero;
            if (s >= 1) Kaeru();
        }
        /// <summary>最後の足場に、立つ（つかまる）</summary>
        public void Kaeru() { take = Saigo.y; aku = MathF.Max(aku, 0.6f); v = V3.zero; if (saigo.tsuri) { bone = saigo.bone; lc = saigo.l; ln = saigo.n; cTen = a.Out(bone, lc); cN = a.OutD(bone, ln); cU = UeMuki(cN, yaw); Set(J.Noboru); tobiT = 0; suberi = 0; Shisei(1); } else { p = Saigo; bone = saigo.bone; yaw = saigo.yaw; Set(J.Tatsu); if (Ashimoto(1.2f, 1.2f, out var g)) { p.y = g.p.y; bone = g.bone; ashi = g.n; } else Set(J.Tobu); } Ev("tsuita"); }
    }
}
