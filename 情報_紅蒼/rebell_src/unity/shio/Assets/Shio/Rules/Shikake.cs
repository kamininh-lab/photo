using System;
using System.Collections.Generic;

namespace Shio
{
    /// <summary>しかけの置き場：封じ石、泉、光の記憶、月鏡、月の玉、運ばれる段、くずれる段、光の段、潮吹き、月の鈴、振り子</summary>
    public sealed partial class Room
    {
        /// <summary>くるくる回る鏡。n = 向き（45 度ずつ、0〜3）。good = 光がとどく向き。b0 = 場の向き</summary>
        public sealed class Mirror { public V3 p; public int n, good, first; public float lag, wait, b0; public bool lit; public float Yaw { get { return b0 + n * Mt.TAU / 8; } } }
        /// <summary>けって転がす、月の玉</summary>
        public sealed class Orb { public V3 p, v; public int home = -1; public float roll, wait; }
        public struct Beam { public V3 a, b; }
        /// <summary>月の的。矢でしか、とどかない。kind 0 弓の謎（月が満ちる順に射ると、道が開く。phase 1 三日月 2 半月 3 満月） 1 段をあらわす 2 潮を引かせる</summary>
        public sealed class Mato { public V3 p, p0; public int kind, a, grp, id, phase = 3; public bool on, hit; public float t, see, flash; public bool On { get { return on && !hit; } } }
        public readonly List<Mato> matos = new List<Mato>(); /// <summary>足もとに置く、満月の輪</summary>
        public Slab plate; void Mt1(int kind, int grp, V3 p, int phase = 3) { matos.Add(new Mato { phase = phase, kind = kind, a = A, grp = grp, p = p, p0 = p, id = matos.Count }); }
        /// <summary>的を出す・しまう</summary>
        public void Show(int grp, bool on) { foreach (var m in matos) if (m.grp == grp) m.on = on; }
        public readonly List<V3> springs = new List<V3>(), motes = new List<V3>(), sockets = new List<V3>(); public readonly List<Mirror> mirrors = new List<Mirror>(); public readonly List<Orb> orbs = new List<Orb>(); public V3 seal, source, eye, ray; public readonly List<Beam> beam = new List<Beam>(); public bool lit;
        /// <summary>輪が回っているか（運ばれる段）、光の段が出ているか</summary>
        public bool turning, stairs; public float turnK, stairK;

        void Kagami(Hall h)
        {
            float b = h.dir * Mt.D2R; ray = V3.Dir(b + Mt.PI / 2); source = At(h, -9.6f, 2.2f, 1.1f); eye = At(h, 0, -10.7f, 1.1f); var P = new[] { At(h, 5.6f, 2.2f), At(h, 5.6f, -5.4f), At(h, 0, -5.4f) }; var d = new[] { ray, V3.Dir(b + Mt.PI), V3.Dir(b - Mt.PI / 2), V3.Dir(b + Mt.PI) }; int[] first = { 1, 2, 0 };
            for (int i = 0; i < 3; i++) { var m = new Mirror { p = P[i], b0 = b }; float best = 9; for (int n = 0; n < 4; n++) { var q = V3.Dir(b + n * Mt.TAU / 8); var o = d[i] - q * (2 * V3.Dot(d[i], q)); float e = (o - d[i + 1]).Len; if (e < best) { best = e; m.good = n; } } m.first = first[i] == m.good ? (m.good + 2) & 3 : first[i]; mirrors.Add(m); }
        }
        /// <summary>しかけを、はじめにもどす</summary>
        public void Reset()
        {
            foreach (var m in mirrors) { m.n = m.first; m.lag = m.wait = 0; } for (int i = 0; i < orbs.Count; i++) { var q = orbs[i]; q.p = At(halls[2], i == 0 ? -3.0f : 3.6f, -2.6f + i * 0.9f); q.v = V3.zero; q.home = -1; q.roll = q.wait = 0; }
            foreach (var s in slabs) { s.t = 0; s.d = V3.zero; s.p = s.p0; s.off = s.kind == 1 || s.kind == 3 || s.kind == 4 || s.kind == 8 || s.kind == 9; s.see = s.off ? 0 : 1; s.shake = 0; } foreach (var j in jets) { j.t = 0; j.st = 0; } foreach (var b in bells) b.t = 0; foreach (var m in matos) { m.on = m.kind == 1; m.hit = false; m.t = m.flash = 0; m.see = 0; m.p = m.p0; } foreach (var q in swings) q.hold = q.hk = 0; turning = stairs = false; turnK = stairK = 0; sea = 0; foreach (var h in halls) { h.shut = true; h.veil = 1; } Trace(); Move(0, 0, false, 1);
        }
        public void Solve() { foreach (var m in mirrors) m.n = m.good; Trace(); }

        // ---- 動く物 ----
        public const float LOOP = 13.5f;
        /// <summary>運ばれる段の道：t 0〜1 で、らせんに登る</summary>
        public static V3 Lift(float t) { return C(393 + 76 * t, 13.3f, 39.9f + 10.7f * t); }
        /// <summary>時を進める。blue = 青い月の光の中、ease = 段のやさしさ（1 がふつう）</summary>
        public void Move(float h, float time, bool blue, float ease)
        {
            turnK = Mt.Move(turnK, turning ? 1 : 0, h * 0.5f); stairK = Mt.Move(stairK, stairs ? 1 : 0, h * 0.6f); foreach (var q in halls) q.veil = Mt.Move(q.veil, q.shut ? 1 : 0, h * 0.8f);
            for (int i = 0; i < slabs.Count; i++)
            {
                var s = slabs[i]; switch (s.kind)
                {
                    case 1: s.off = !blue; s.see = Mt.Move(s.see, blue ? 1 : 0, h * 3); break;
                    case 2:      // くずれる段：乗ると、ゆれて、落ちて、また浮かぶ
                        if (s.off) { s.t += h; s.p = s.p0 - V3.up * MathF.Min(14, s.t * s.t * 9); s.see = s.t > 2.6f ? Mt.Sat((s.t - 2.6f) / 0.5f) : Mt.Sat(1.2f - s.t * 0.9f); if (s.t > 2.6f) s.p = s.p0; if (s.t > 3.1f) { s.off = false; s.t = 0; s.see = 1; } s.shake = 0; } else { s.shake = s.t > 0 ? 1 : 0; if (s.t > 0) { s.t += h; if (s.t > 0.75f * ease) { s.off = true; s.t = 0; fell = s; } } } break;
                    case 3: { s.ph += h * turnK / LOOP; bool wrap = false; if (s.ph >= 1) { s.ph -= 1; wrap = true; } var q = Lift(s.ph); s.d = wrap || h <= 0 ? V3.zero : q - s.p; s.p = q; s.see = turnK * Mt.Sat(MathF.Min(s.ph, 1 - s.ph) * 16); s.off = turnK < 0.6f || s.ph < 0.02f || s.ph > 0.985f; break; }
                    case 4: { float T = 3.8f, u = (time / T + s.grp * 0.5f) % 1, on = 0.60f + 0.14f * (ease - 1); bool ok = stairs && (blue || u < on); s.off = !ok || stairK < 0.5f; s.see = Mt.Move(s.see, ok ? 1 : 0, h * 6); s.shake = ok && !blue && u > on - 0.15f ? 1 : 0; s.ph = u; s.left = blue ? 1 : ok ? 1 - u / on : 0; break; }
                    case 8: if (!s.off) { s.t -= h; s.left = Mt.Sat(s.t / s.dur); s.see = Mt.Sat(s.t * 6); s.shake = s.t < 0.7f ? 1 : 0; if (s.t <= 0) { s.off = true; s.see = 0; } } break;
                    case 9: if (!s.off) { s.t -= h; s.left = Mt.Sat(s.t / s.dur); s.shake = s.t < 1.6f ? 1 : 0; if (s.t <= 0) s.off = true; } s.see = Mt.Move(s.see, s.off ? 0 : 1, h * 5); break;
                }
            }
            foreach (var m in matos) { m.see = Mt.Move(m.see, m.On ? 1 : 0, h * 2.5f); m.flash = Mt.Move(m.flash, 0, h * 1.6f); m.p = m.p0 + V3.up * (0.16f * MathF.Sin(time * 1.3f + m.id * 1.9f)); if (m.kind == 1 && m.hit) { m.t -= h; if (m.t <= 0) m.hit = false; } }
            foreach (var q in swings) { q.hold = MathF.Max(0, q.hold - h); q.hk = Mt.Move(q.hk, q.hold > 0 ? 1 : 0, h * (q.hold > 0 ? 2.6f : 0.9f)); float hk = q.hk * q.hk * (3 - 2 * q.hk); q.now = q.amp * Mt.Lerp(MathF.Sin(time * q.w + q.ph), 1.12f, hk); var o = V3.Dir(q.dir); q.p = q.piv + o * (MathF.Sin(q.now) * q.len) - V3.up * (MathF.Cos(q.now) * q.len); } foreach (var b in bells) b.t = MathF.Max(0, b.t - h);
        }
        /// <summary>いま、くずれた段（音と絵のため。読んだら null にもどす）</summary>
        public Slab fell;

        // ---- 月の光の筋 ----
        /// <summary>鏡をたどって、光の筋を引きなおす。的にとどけば lit</summary>
        public void Trace()
        {
            beam.Clear(); lit = false; foreach (var m in mirrors) m.lit = false; V3 p = source, d = ray; var A = halls[3]; Mirror last = null; for (int k = 0; k < 10; k++)
            {
                float best = 99; Mirror hit = null; foreach (var m in mirrors) { if (m == last) continue; var v = (m.p - p).Ground; float t = V3.Dot(v, d); if (t > 0.3f && t < best && (v - d * t).Len < 0.5f) { best = t; hit = m; } } var e = (eye - p).Ground; float te = V3.Dot(e, d); if (te > 0 && te < best && (e - d * te).Len < 0.5f) { beam.Add(new Beam { a = p, b = eye }); lit = true; return; }
                if (hit == null) { float t = 0; while (t < 40) { var q0 = p + d * t; if ((q0 - A.c).Flat > A.R + 0.4f || q0.Flat < Core(A.c.y + 1)) break; t += 0.1f; } beam.Add(new Beam { a = p, b = p + d * t }); return; }
                var q = new V3(hit.p.x, p.y, hit.p.z); beam.Add(new Beam { a = p, b = q }); hit.lit = true; var n = V3.Dir(hit.Yaw); float dn = V3.Dot(d, n); if (MathF.Abs(dn) < 0.1f || MathF.Abs(dn) > 0.95f) return; d = (d - n * (2 * dn)).Unit; p = q; last = hit;
            }
        }
    }
}
