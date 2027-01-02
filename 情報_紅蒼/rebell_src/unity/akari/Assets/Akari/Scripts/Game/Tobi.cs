using UnityEngine;

namespace Akari
{
    /// <summary>飛ぶ計算。高い所ほど風が速い。紅（たたむ）＝急降下して速さをためる。蒼（ひらく）＝速さを高さにもどして滑空する</summary>
    public sealed class Tobi
    {
        public Vector3 p; public float yaw, bank, tate, v = 130, vy, ageru, agl; public bool kurenai; public float tatami, hiku, brake; public int kaze; public float kazeT; /// <summary>着陸の構え（0〜1）：ゆっくり、低く</summary>
        public float chikai; public bool orireru; /// <summary>着陸のとき、的へ届く落ち方（m/s）。−1 = 使わない</summary>
        public float yudo = -1;
        readonly Chiri ch; public System.Func<Vector3, float> noboru;      // 上昇気流（m/s）
        public Tobi(Chiri c) { ch = c; }
        public static float Kazami(float h) { return Mathf.Lerp(128, 205, Mathf.Clamp01(h / 1900)); }
        public Vector3 Mae { get { return new Vector3(Mathf.Sin(yaw), 0, Mathf.Cos(yaw)); } }

        /// <summary>x 左右（−1〜1）、y 前後（1 = 前へたおして速く低く、−1 = 引いてゆっくり）、tatamu = 紅</summary>
        public void Tick(float dt, float x, float y, bool tatamu)
        {
            kurenai = tatamu; agl = p.y - ch.Takasa(p.x, p.z); hiku += (x - hiku) * Mathf.Min(1, dt * 5); brake += (Mathf.Max(0, -y) - brake) * Mathf.Min(1, dt * 4); tatami += ((tatamu ? 1 : 0) - tatami) * Mathf.Min(1, dt * (tatamu ? 4.5f : 3.2f));
            float mawaru = Mathf.Lerp(0.56f, 0.44f, tatami) * (1 + brake * 0.45f) * (1 + chikai * 0.5f); yaw += hiku * mawaru * dt; if (yaw > Mathf.PI) yaw -= 2 * Mathf.PI; if (yaw < -Mathf.PI) yaw += 2 * Mathf.PI; bank += (hiku * Mathf.Lerp(0.66f, 0.95f, tatami) - bank) * Mathf.Min(1, dt * 3.4f);
            float w = Kazami(p.y) * (1 - 0.76f * chikai), mae = Mathf.Max(0, y), to = tatamu ? w + 110 * (1 - 0.8f * chikai) : w * (1 + 0.14f * mae - 0.24f * brake); float amari = Mathf.Max(0, v - w * 1.12f); v += tatamu ? Mathf.Min(70 * dt, Mathf.Max(0, to - v)) : Mathf.Clamp(to - v, -(34 + 8 * chikai) * dt, 30 * dt);
            // 落ちる速さ。ひらいた時、ためた速さが、のぼる力になる
            float ochi = Mathf.Lerp(Mathf.Lerp(4.2f, 3.6f, chikai) + bank * bank * 3.4f + mae * 7.5f + brake * 0.6f, Mathf.Lerp(74, 24, chikai), tatami), ue = tatamu ? 0 : amari * 0.36f; if (yudo >= 0) ochi = Mathf.Lerp(ochi, Mathf.Max(yudo, tatamu ? 20 : 0), chikai); float g = noboru == null ? 0 : noboru(p) * (1 - chikai); ageru += (g - ageru) * Mathf.Min(1, dt * 1.6f); float vt = -ochi + ue + ageru * (1 - tatami * 0.7f); if (kazeT > 0) { kazeT -= dt; vt = Mathf.Lerp(78, 30, chikai) * Mathf.Clamp01(kazeT * 0.8f) + 8; v = Mathf.Max(v, w); }
            vy += (vt - vy) * Mathf.Min(1, dt * (tatamu ? 2.2f : 2.8f)); var q = p + (Mae * v + Vector3.up * vy) * dt; q.y = Mathf.Min(q.y, 4300);
            // 地面と海。すれすれは飛べる。ぶつかりそうな山は、斜面の風が持ち上げる
            float s0 = ch.Takasa(q.x, q.z), sm = Mathf.Max(s0, ch.Takasa(q.x + Mae.x * v * 0.5f, q.z + Mae.z * v * 0.5f) - 6, ch.Takasa(q.x + Mae.x * v * 1.1f, q.z + Mae.z * v * 1.1f) - 45), soko = s0 + (orireru && s0 > 1.5f ? 1.2f : s0 > 0.5f ? 15 : 5.5f); if (orireru && s0 > 1.5f) sm = s0 - 20; float yobi = sm + 15 - q.y; if (yobi > 0 && s0 + sm > 1) { q.y += Mathf.Min(yobi, (34 + v * 0.42f) * dt * Mathf.Clamp01(yobi / 12 + 0.3f)); v = Mathf.Max(100 * (1 - 0.7f * chikai), v - 22 * dt); vy = Mathf.Max(vy, 0); } if (q.y < soko) { q.y = soko; vy = Mathf.Max(vy, 0); v -= 20 * dt; if (tatamu) v -= 45 * dt; if (v < (chikai > 0.3f ? 24 : 92) && kazeT <= 0 && !(orireru && s0 > 1.5f)) { kaze++; kazeT = 4.2f; } }
            // 島からはなれすぎない
            var mid = new Vector2(q.x - 33000, q.z - 33000); if (mid.magnitude > 40000) { float to2 = Mathf.Atan2(-mid.x, -mid.y) * Mathf.Rad2Deg; yaw += Mathf.Clamp(Mathf.DeltaAngle(yaw * Mathf.Rad2Deg, to2), -1, 1) * 0.5f * dt; } p = q; tate += (Mathf.Atan2(vy, v) - tate) * Mathf.Min(1, dt * 3);
        }
    }
}
