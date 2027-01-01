using System;
using UnityEngine;

namespace Ryugu
{
    /// <summary>水の中の体。向いているほうへはすべり、横へはすぐ止まる。紅は速くてすぐ止まり、向かい潮に強い。蒼は長くすべる</summary>
    public sealed class Swim
    {
        public const float TOP = 13; const float BURST = 0.05f;
        public Vector3 pos, vel, dir = new Vector3(0, 0, 1);
        readonly bool aoi; readonly float cruise, drag, side, turn; float burst;

        public Swim(bool aoi) { this.aoi = aoi; cruise = aoi ? 2.2f : 2.4f; drag = aoi ? 1.15f : 2.0f; side = aoi ? 3.0f : 3.6f; turn = aoi ? 3.4f : 4.2f; }

        /// <summary>ひとかき：向いているほうへ、v（m/s）だけ速くなる（ほんの少し時間をかけて）</summary>
        public void Push(float v) { burst += v; }
        public void Stop() { vel = Vector3.zero; burst = 0; }

        /// <param name="wish">行きたいほう（長さ 0〜1）</param>
        /// <param name="water">そこの潮の速さ</param>
        public void Step(float dt, Vector3 wish, Vector3 water)
        {
            float want = Math.Min(1, wish.magnitude); if (want > 0.05f) dir = Toward(dir, wish / wish.magnitude, turn * dt);
            if (!aoi) { float against = Math.Min(0, Vector3.Dot(water, dir)); water -= dir * (against * 0.55f); }      // 向かい潮を、力で押し切る
            float b = burst * (1 - Exp(-dt / BURST)); burst -= b; var was = vel; var rel = vel - water + dir * b;
            float along = Vector3.Dot(rel, dir), goal = want * cruise; var off = rel - dir * along; along = goal + (along - goal) * Exp(-drag * dt); off *= Exp(-side * dt);
            vel = water + dir * along + off; float v = vel.magnitude; if (v > TOP) vel *= TOP / v; pos += (was + vel) * (0.5f * dt);
        }

        static float Exp(float x) { return (float)Math.Exp(x); }
        /// <summary>a を b のほうへ、max（ラジアン）までまわす</summary>
        public static Vector3 Toward(Vector3 a, Vector3 b, float max)
        {
            float c = Math.Max(-1, Math.Min(1, Vector3.Dot(a, b))), g = (float)Math.Acos(c); if (g <= max) return b;
            var n = b - a * c; if (n.sqrMagnitude < 1e-6f) { n = Math.Abs(a.y) < 0.9f ? Vector3.Cross(a, new Vector3(0, 1, 0)) : new Vector3(1, 0, 0); n -= a * Vector3.Dot(n, a); }
            return (a * (float)Math.Cos(max) + n / n.magnitude * (float)Math.Sin(max)).normalized;
        }
    }
}
