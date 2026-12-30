using UnityEngine;

namespace Ryugu
{
    /// <summary>案内のウミガメ。泳いでいる人の少し前・横を泳ぎ、行き先を教える。よぶと来る。せまい所には入らず、入口で待つ</summary>
    public sealed class Guide
    {
        public enum Mode { Lead, Come, Wait, Path }
        public readonly Turtle body; public Vector3 pos, vel; public Mode mode = Mode.Lead; public Vector3 waitAt; public float top = 7.5f; /** 大潮のあいだ：すぐ横を泳ぐ */ public bool tight; /** カメラの場所（see のときだけ、よける） */ public Vector3 eye; public bool see;
        Quaternion rot = Quaternion.identity; float side = 1, bank, turnWait; Vector3 was = Vector3.forward;
        /// <summary>背中の、つかまる所（人の腰が来る場所）</summary>
        public Vector3 Seat { get { return pos + rot * new Vector3(0, 0.44f, -0.42f); } }
        public Quaternion Rotation { get { return rot; } }
        public Guide(Turtle t) { body = t; pos = t.transform.position; rot = t.transform.rotation; was = rot * Vector3.forward; }
        public void Put(Vector3 p, Vector3 dir) { pos = p; vel = Vector3.zero; rot = Quaternion.LookRotation(dir); was = dir; Apply(0); }

        /// <summary>網にからまって、もがいている</summary>
        public void Hang(Vector3 p, float a, float b) { pos = p; vel = Vector3.zero; body.transform.SetPositionAndRotation(pos, rot * Quaternion.Euler(a, 0, b)); }
        /// <summary>しずかに p へよって、dir を向く（会話や見せ場のあいだ）</summary>
        public void Glide(Vector3 p, Vector3 dir, float dt) { var was0 = pos; pos = Mathx.Damp(pos, p, 0.45f, dt); vel = (pos - was0) / Mathf.Max(dt, 1e-4f); was = Vector3.Slerp(was, dir, 1 - Mathf.Pow(0.5f, dt / 0.4f)); bank = Mathx.Damp(bank, 0, 0.3f, dt); rot = Quaternion.LookRotation(was, Vector3.up) * Quaternion.Euler(0, 0, bank); body.effort = 0.18f + Mathf.Clamp01(vel.magnitude / 7); Apply(dt); }

        public void Step(float dt, Vector3 lead, Vector3 leadVel, Route route, World w, float s, bool go)
        {
            if (!go) return; var fwd = route.Dir(s + 3); Vector3 goal; if (mode == Mode.Wait) goal = waitAt; else
            {
                var x = Vector3.Cross(Vector3.up, fwd).normalized; float off = (lead - route.At(s)).magnitude, ahead = mode == Mode.Come ? 0.6f : tight ? 3.2f : off < 16 ? 4.6f : 1.5f; turnWait -= dt; if (turnWait <= 0) { float a = w.Dist(lead + x * 2.6f + fwd * 3), b = w.Dist(lead - x * 2.6f + fwd * 3); if (a > b + 1.2f && side < 0 || b > a + 1.2f && side > 0) { side = -side; turnWait = 3; } else turnWait = 0.3f; }
                goal = lead + fwd * ahead + x * (side * (mode == Mode.Come ? 1.5f : tight ? 2.05f : 2.35f)) + Vector3.up * (0.15f + 0.25f * Mathf.Sin(Time.time * 0.7f)); var none = Vector3.zero; w.Push(ref goal, 1.35f, ref none); if (w.Dist(goal) < 0.9f) goal = route.At(s + 3.5f);
            }
            if (see && mode != Mode.Wait) goal = Clear(goal, eye, lead); goal.y = Mathf.Min(goal.y, -0.55f); var d = goal - pos; float L = d.magnitude, max = mode == Mode.Come ? 11 : top + leadVel.magnitude * 0.6f; var v = d * 1.7f; if (v.magnitude > max) v *= max / v.magnitude; if (mode != Mode.Wait) v += leadVel * Mathf.Clamp01(1.4f - L * 0.05f) * 0.75f; if (see) v += (Clear(pos, eye, lead) - pos) * 3.2f; vel = Mathx.Damp(vel, v, 0.22f, dt); pos += vel * dt; w.Push(ref pos, 0.8f, ref vel);
            float sp = vel.magnitude; var look = sp > 0.7f ? Vector3.Slerp(fwd, vel / sp, Mathx.Step(0.7f, 2.2f, sp)) : fwd; if (Mathf.Abs(look.y) > 0.9f) look = new Vector3(look.x, Mathf.Sign(look.y) * 0.9f, look.z); look.Normalize(); float yr = Vector3.SignedAngle(new Vector3(was.x, 0, was.z), new Vector3(look.x, 0, look.z), Vector3.up) / Mathf.Max(dt, 1e-4f); was = Vector3.Slerp(was, look, 1 - Mathf.Pow(0.5f, dt / 0.22f)); bank = Mathx.Damp(bank, Mathf.Clamp(-yr * 0.05f, -34, 34), 0.25f, dt); rot = Quaternion.LookRotation(was, Vector3.up) * Quaternion.Euler(0, 0, bank); body.effort = Mathf.Clamp01(sp / 7); Apply(dt);
        }
        /// <summary>カメラから人までの通り道にいるときは、わきへ・先へよけた場所を返す</summary>
        public static Vector3 Clear(Vector3 p, Vector3 eye, Vector3 lead)
        {
            var a = lead - eye; float L = a.magnitude; if (L < 0.6f) return p; a /= L; float t = Vector3.Dot(p - eye, a); if (t < -2.5f || t > L + 0.2f) return p; var o = p - eye - a * t; float d = o.magnitude, need = 2.1f; if (d >= need + 0.9f) return p;
            float k = Mathf.Clamp01((need + 0.9f - d) / 0.9f); var w = d > 0.05f ? o / d : Vector3.Cross(Vector3.up, a).normalized; return p + (w * Mathf.Max(0, need - d) + a * ((L + 0.2f - t) * 0.6f)) * k;
        }
        void Apply(float dt) { body.transform.SetPositionAndRotation(pos, rot); }
    }
}
