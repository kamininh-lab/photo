using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>動きの集まり。体の骨の回転を、同じ間かくで並べた物。布と髪は入っていない（Rig が揺らす）</summary>
    public sealed class ClipSet
    {
        public sealed class Clip
        {
            public string id; public float dur, fps; public bool loop; public int n, at, h; public float[] faceT; public string[] face; public Js ev;
            /// <summary>出来事の時刻（秒）。無ければ d</summary>
            public float Ev(string k, float d) { return ev.F(k, d); }
            /// <summary>前へ進む量（m、始めからの合計）。speed = 回りつづける動きの、足に合う速さ（m/秒）</summary>
            public float[] goT, goZ; public float speed;
            public float Go(float t) { if (goT.Length == 0) return 0; if (t <= goT[0]) return goZ[0]; for (int i = 1; i < goT.Length; i++) if (t < goT[i]) { float u = (t - goT[i - 1]) / (goT[i] - goT[i - 1]); return goZ[i - 1] + (goZ[i] - goZ[i - 1]) * u * u * (3 - 2 * u); } return goZ[goZ.Length - 1]; }
        }
        public readonly Dictionary<string, Clip> clips = new Dictionary<string, Clip>(); public readonly int[] joint; public readonly int J; readonly short[] q; readonly float[] h;
        public ClipSet(Pack p, RigDef rig)
        {
            var N = p.head["joints"]; J = N.Count; joint = new int[J]; for (int i = 0; i < J; i++) joint[i] = rig.Find(N[i].Str); q = p.S("q"); h = p.F("h"); var C = p.head["clips"]; for (int i = 0; i < C.Count; i++)
            {
                var j = C[i]; var c = new Clip { id = j.S("id"), dur = j.F("dur"), fps = j.F("fps"), loop = j.B("loop"), n = j.I("n"), at = j.I("at"), h = j.I("h"), ev = j["ev"], speed = j.F("speed") }; var G = j["go"]; c.goT = new float[G.Count]; c.goZ = new float[G.Count]; for (int k = 0; k < G.Count; k++) { c.goT[k] = G[k][0].Num; c.goZ[k] = G[k][1].Num; } var f = j["face"]; c.faceT = new float[f.Count]; c.face = new string[f.Count]; for (int k = 0; k < f.Count; k++) { c.faceT[k] = f[k][0].Num; c.face[k] = f[k][1].Str; } clips[c.id] = c;
            }
        }
        public Clip Get(string id) { return clips.TryGetValue(id, out var c) ? c : null; }
        public void Sample(Clip c, float t, Q4[] o, out V3 hips)
        {
            float x = Mt.Clamp(t * c.fps, 0, c.n - 1); int a = (int)x, b = Math.Min(a + 1, c.n - 1); float f = x - a; const float S = 1 / 32767f; int i = c.at + a * J * 4, k = c.at + b * J * 4;
            for (int j = 0; j < J; j++, i += 4, k += 4) { float d = (float)q[i] * q[k] + (float)q[i + 1] * q[k + 1] + (float)q[i + 2] * q[k + 2] + (float)q[i + 3] * q[k + 3], u = (d < 0 ? -f : f) * S, v = (1 - f) * S; float X = q[i] * v + q[k] * u, Y = q[i + 1] * v + q[k + 1] * u, Z = q[i + 2] * v + q[k + 2] * u, W = q[i + 3] * v + q[k + 3] * u, l = MathF.Sqrt(X * X + Y * Y + Z * Z + W * W); l = l > 1e-6f ? 1 / l : 1; o[joint[j]] = new Q4(X * l, Y * l, Z * l, W * l); }
            a = c.h + a * 3; b = c.h + b * 3; hips = new V3(Mt.Lerp(h[a], h[b], f), Mt.Lerp(h[a + 1], h[b + 1], f), Mt.Lerp(h[a + 2], h[b + 2], f));
        }
    }

    /// <summary>動きを流す人。前の姿から、短い時間でつなぐ。上半身だけ別の動きを重ねられる</summary>
    public sealed class Actor
    {
        public readonly ClipSet set; public readonly Rig rig; public ClipSet.Clip cur; public float time, rate = 1; float fade = 1, fadeLen = 0.1f; readonly Q4[] from, tmp; V3 hipFrom; bool any; public bool ended;
        ClipSet.Clip over; float overT, overW; readonly bool[] upper;
        public Actor(ClipSet s, Rig r)
        {
            set = s; rig = r; from = new Q4[r.d.count]; tmp = new Q4[r.d.count]; upper = new bool[r.d.count]; for (int i = 0; i < r.d.body; i++) { int p = i; while (p > r.d.spine) p = r.d.par[p]; upper[i] = p == r.d.spine; }
        }
        public string Id { get { return cur == null ? "" : cur.id; } }
        public bool Play(string id, float sec = 0.10f, float speed = 1, float start = 0)
        {
            var c = set.Get(id); if (c == null) return false; if (any && sec > 0) { Array.Copy(rig.local, from, rig.d.body); hipFrom = rig.hipsAt; fade = 0; fadeLen = sec; } else fade = 1; cur = c; time = start; rate = speed; ended = false; return true;
        }
        /// <summary>同じ動きが流れているなら、そのまま</summary>
        public void Keep(string id, float sec = 0.14f, float speed = 1) { if (cur == null || cur.id != id) Play(id, sec, speed); else rate = speed; }
        public void Upper(string id) { over = id == null ? null : set.Get(id); overT = 0; }
        public float Left { get { return cur == null ? 0 : (cur.dur - time) / MathF.Max(rate, 0.01f); } }
        public string Face { get { if (cur == null || cur.face.Length == 0) return "normal"; var n = cur.face[0]; for (int i = 0; i < cur.face.Length; i++) if (cur.faceT[i] <= time + 1e-4f) n = cur.face[i]; return n; } }
        public void Tick(float dt)
        {
            if (cur == null) return; time += dt * rate; if (cur.loop) { while (time >= cur.dur) time -= cur.dur; } else if (time >= cur.dur) { time = cur.dur; ended = true; }
            var L = rig.local; set.Sample(cur, time, L, out var hip); if (fade < 1) { fade = MathF.Min(1, fade + dt / MathF.Max(fadeLen, 1e-3f)); float k = fade * fade * (3 - 2 * fade); for (int i = 0; i < rig.d.body; i++) L[i] = Q4.Mix(from[i], L[i], k); hip = V3.Lerp(hipFrom, hip, k); }
            overW = Mt.Move(overW, over != null ? 1 : 0, dt * 7); if (over != null && overW > 0) { overT += dt; if (over.loop) while (overT >= over.dur) overT -= over.dur; else if (overT > over.dur) { overT = over.dur; over = null; } if (over != null) { set.Sample(over, overT, tmp, out _); for (int i = 0; i < rig.d.body; i++) if (upper[i]) L[i] = Q4.Mix(L[i], tmp[i], overW); } }
            rig.hipsAt = hip; any = true;
        }
    }
}
