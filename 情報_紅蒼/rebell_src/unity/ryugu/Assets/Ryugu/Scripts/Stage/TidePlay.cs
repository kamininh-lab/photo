using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// 大潮。せき止められていた海が、いっせいに動く。体は流れに運ばれ、紅と蒼の泡の輪を、その色の人でくぐる。
    /// 輪は、曲のふし（song.js の MA と MB）の音 1 つに 1 つずつ。流れの速さが、いつも曲に追いつくように決まるので、くぐるとふしになる
    /// </summary>
    public sealed class TidePlay
    {
        /// <summary>8 分音符 1 つの長さ（秒）。song.js の E と同じ</summary>
        public const float E8 = 60f / 56 / 3; const float LEAD = 12, BEAT = 2;
        /// <summary>輪の来る所。単位は、8 分音符 2 つ（ふしを、倍の長さでゆっくり鳴らす）。前半 22、2 小節あけて（滝を落ちる）、後半 24</summary>
        public static readonly int[] TUNE = { 0, 2, 3, 6, 9, 10, 12, 15, 18, 20, 21, 24, 26, 27, 30, 33, 34, 36, 39, 42, 44, 45, 54, 55, 56, 57, 60, 63, 66, 68, 69, 72, 76, 78, 79, 80, 81, 84, 86, 87, 88, 90, 93, 94, 96, 99 };
        // どちらの色か。前半は、間があく所でだけ交代。後半は、つづけざまの交代がまざる
        const string ORDER = "kkkaaakkakkaaakaakakaakkaakakaakakkaakaakkakak"; public const int FIRST = 22;
        /// <summary>i 番目の輪をくぐる時刻（大潮が始まってからの秒）</summary>
        public static float TimeOf(int i) { return (LEAD + TUNE[i] * BEAT) * E8; }

        public readonly Rings rings; readonly Route route; readonly Fx.Hoop[] hoop; public float speed; public float From { get; private set; } public float To { get; private set; } readonly float[] at; readonly float[] path; const float DT = 1 / 30f; float time, own, lag; public bool running;
        public static readonly Color RED = new Color(1.0f, 0.36f, 0.56f, 1), BLUE = new Color(0.32f, 0.80f, 1.0f, 1);
        /// <summary>輪をくぐった・はずした（何番目, 答え）</summary>
        public event System.Action<int, Pass> Passed;
        public float Clock { get { return time; } } /** 最後の輪を過ぎた */ public bool Over { get { return time > TimeOf(TUNE.Length - 1) + 1.0f; } } /** 後半（滝を落ちたあと）か */ public bool Second { get { return time > TimeOf(FIRST - 1) + 1.5f; } }

        public TidePlay(Route r, World w)
        {
            route = r; var sp = r.Span(3); From = sp.x; To = sp.y; int n = TUNE.Length; at = new float[n]; var all = new Ring[n]; hoop = new Fx.Hoop[n];
            // 進み方の表：曲の時刻 → 道の何 m の所か。最後の輪が、谷の出口の手前に来るように、全体の速さを決める
            path = new float[Mathf.CeilToInt((TimeOf(n - 1) + 12) / DT) + 2]; for (int i = 1; i < path.Length; i++) path[i] = path[i - 1] + Pace((i - 0.5f) * DT) * DT; float k = (To - 20 - (From - 10)) / Read(TimeOf(n - 1)); for (int i = 0; i < path.Length; i++) path[i] = From - 10 + path[i] * k;
            for (int i = 0; i < n; i++)
            {
                float s = Where(TimeOf(i)); at[i] = s; var d = r.Dir(s); var x = Vector3.Cross(Vector3.up, d).normalized; var y = Vector3.Cross(d, x); float wide = Mathf.Min(i < FIRST ? 2.1f : 2.5f, r.Radius(s) * 0.33f) * Mathf.Clamp01((i - 0.5f) / 3); var p = r.At(s) + x * (Mathf.Sin(s * 0.052f + 0.6f) * wide) + y * (Mathf.Sin(s * 0.037f + 1.9f) * wide * 0.55f); var z = Vector3.zero; w.Push(ref p, Rings.R + 0.4f, ref z); all[i] = new Ring(p, d, ORDER[i] == 'a'); hoop[i] = new Fx.Hoop { p = p, k = 0, c = ORDER[i] == 'a' ? BLUE : RED };
            }
            rings = new Rings(all);
        }
        // 速さの移り変わり（割合）：流れだす → 前半 → 滝で、いっきに → 後半は、もっと速く
        static float Pace(float t) { float a = TimeOf(FIRST - 1) + 0.5f, b = TimeOf(FIRST) - 0.6f, m = (a + b) / 2; return Mathf.Lerp(0.14f, 1, Mathx.Step(0.2f, 2.8f, t)) + 0.62f * Mathx.Step(a, m, t) - 0.36f * Mathx.Step(m, b, t); }
        float Read(float t) { float q = Mathf.Clamp(t / DT, 0, path.Length - 1.001f); int i = (int)q; return path[i] + (path[i + 1] - path[i]) * (q - i); }
        /// <summary>曲の時刻 t に、いるはずの所（道の何 m か）</summary>
        public float Where(float t) { return Read(t); }
        public float At(int i) { return at[Mathf.Clamp(i, 0, at.Length - 1)]; } public int Count { get { return at.Length; } }

        public void Begin() { time = 0; own = lag = 0; running = true; speed = (Read(DT) - Read(0)) / DT; }
        /// <summary>流れの速さを、曲に合わせて決める（s = いまいる所, self = 自分の泳ぎで進んでいる速さ）。先へ出すぎたらゆるめ、おくれたら押す</summary>
        public void Carry(float dt, float s, float self) { if (!running) return; float fix = Mathf.Clamp(lag, -0.3f * dt, 0.3f * dt); lag -= fix; time += dt + fix; own = Mathx.Damp(own, self, 0.22f, dt); float v = (Read(time + DT) - Read(time)) / DT; speed = Mathf.Clamp(v + 1.9f * (Read(time) - s) - own, 1.2f, 15); }
        /// <summary>曲がいま t 秒の所。ずれを、気づかれない速さで直していく</summary>
        public void Sync(float t) { if (running) lag = t - time; }
        public void Halt() { running = false; }

        /// <summary>そこの水の速さ：道にそって運び、壁に寄りすぎたら、まん中へもどす</summary>
        public Vector3 Water(Vector3 p, float s)
        {
            if (speed <= 0) return Vector3.zero; var d = route.Dir(s + 2.5f); var off = route.At(s) - p; off -= d * Vector3.Dot(off, d); float r = route.Radius(s) * 0.62f, l = off.magnitude, end = Mathx.Step(To + 26, To - 6, s); return d * (speed * Mathf.Lerp(0.10f, 1, end)) + (l > r ? off / l * Mathf.Min(6, (l - r) * 2.6f) : Vector3.zero) * end;
        }
        public void Tick(float dt, Vector3 a, Vector3 b, int lead)
        {
            var fx = Fx.I; int n = rings.Next; for (int i = 0; i < hoop.Length; i++) { var h = hoop[i]; bool show = speed > 0 && i >= n && i < n + 6; float k = show ? (i == n ? 1 : 0.62f) : 0; h.k = Mathx.Damp(h.k, k, 0.14f, dt); if (fx == null) continue; bool on = h.k > 0.01f; if (on && !fx.hoops.Contains(h)) { h.q = Quaternion.LookRotation(rings.all[i].dir); fx.hoops.Add(h); } else if (!on && fx.hoops.Contains(h)) fx.hoops.Remove(h); }
            if (speed <= 0) return; var r = rings.Move(a, b, lead); if (r == Pass.None) return; var o = rings.all[n]; if (fx != null) { if (r == Pass.Good) { var c = o.aoi ? BLUE : RED; fx.Ring(o.pos, o.dir, c, Rings.R, 9, 0.55f); fx.Sparkle(b, Color.Lerp(c, Color.white, 0.4f), 26, 4.5f, 0.12f); fx.Bubbles(b, 14, 0.8f, o.dir * 5, 0.08f); hoop[n].k = 0; } else fx.Bubbles(o.pos, 20, Rings.R * 0.8f, Vector3.up, 0.09f); } Passed?.Invoke(n, r);
        }
        public void Clear() { running = false; if (Fx.I != null) foreach (var h in hoop) Fx.I.hoops.Remove(h); }
    }
}
