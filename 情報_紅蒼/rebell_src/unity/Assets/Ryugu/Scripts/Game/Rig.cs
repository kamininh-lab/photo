using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// カメラ。うしろの、少し上から追う。ねらう向き（aim）は上下とも自由だが、カメラ自身は、いつも背中より上に置く
    /// （上へ泳ぐときも、下から見上げる絵にはしない。体を画面の下へ寄せて、行き先をあける）。
    /// </summary>
    public sealed class Rig
    {
        readonly Camera cam; public float yaw, pitch; float dist = 3.7f, fov = 48, quiet, shake, zoom = 1, roll; Vector3 focus, vel; bool set; float low; public float speedK = 0; /** 行き先のほうへ向ける強さ（0 = ふつう, 1 = 潮に運ばれているあいだ） */ public float assist;
        public Rig(Camera c) { cam = c; }
        /// <summary>岩の形（渡さなければ、いまの海）</summary>
        public World world; World W { get { return world ?? (SeaWorld.I != null ? SeaWorld.I.Level.world : null); } }
        /// <summary>ねらう向き（泳いでいくほう）</summary>
        public Vector3 Aim { get { float p = pitch * Mathf.Deg2Rad, y = yaw * Mathf.Deg2Rad; return new Vector3(Mathf.Sin(y) * Mathf.Cos(p), -Mathf.Sin(p), Mathf.Cos(y) * Mathf.Cos(p)); } }
        public Vector3 Right { get { float y = yaw * Mathf.Deg2Rad; return new Vector3(Mathf.Cos(y), 0, -Mathf.Sin(y)); } }
        public Vector3 Focus { get { return focus; } }

        /// <summary>見まわし。しばらく触らないでいると、行き先（guide）のほうへ、ゆっくり向く</summary>
        public void Look(Controls c, Vector3 guide, bool moving, float dt)
        {
            yaw += c.look.x * Mathf.Rad2Deg; pitch = Mathf.Clamp(pitch + c.look.y * Mathf.Rad2Deg, -62, 74); zoom = Mathf.Clamp(zoom + c.look.z * 0.25f, 0.72f, 1.5f); quiet = Mathf.Abs(c.look.x) + Mathf.Abs(c.look.y) > 1e-4f ? 0 : quiet + dt;
            if (assist > 0 && guide.sqrMagnitude > 0.01f) { float wy = Mathf.Atan2(guide.x, guide.z) * Mathf.Rad2Deg, wp = -Mathf.Asin(Mathf.Clamp(guide.y, -1, 1)) * Mathf.Rad2Deg; yaw += Mathf.Clamp(Mathf.DeltaAngle(yaw, wy) * 1.9f, -80, 80) * assist * dt; pitch += Mathf.Clamp((wp - pitch) * 1.9f, -60, 60) * assist * dt; return; }
            if (moving) yaw += c.stick.x * (c.kind == 0 ? 62 : 74) * dt * Mathf.Clamp01(quiet * 2);      // 左右へ泳ぐと、カメラもまわりこむ
            if (quiet > 1.4f && moving && Mathf.Abs(c.stick.x) < 0.3f && c.stick.y > 0.3f && guide.sqrMagnitude > 0.01f)
            {
                float k = Mathf.Clamp01((quiet - 1.4f) * 0.6f), wy = Mathf.Atan2(guide.x, guide.z) * Mathf.Rad2Deg, wp = -Mathf.Asin(Mathf.Clamp(guide.y, -1, 1)) * Mathf.Rad2Deg, d = Mathf.DeltaAngle(yaw, wy); if (Mathf.Abs(d) < 120) yaw += Mathf.Clamp(d * 1.1f, -34, 34) * k * dt; pitch += Mathf.Clamp((Mathf.Clamp(wp, -45, 55) - pitch) * 1.1f, -26, 26) * k * dt;
            }
        }
        readonly Trail trail = new Trail(); readonly Berth berth = new Berth();
        public void Snap() { set = false; trail.Clear(); berth.Clear(); }
        public void Shake(float a) { shake = Mathf.Max(shake, a); }

        /// <param name="head">頭と足の場所（体の長さ。カメラが近づきすぎていないかを、これで測る）</param>
        public void Follow(Vector3 body, Vector3 bodyVel, float dt, Vector3 head, Vector3 foot)
        {
            float sp = bodyVel.magnitude, k = Mathx.Step(2.4f, 9, sp); speedK = Mathx.Damp(speedK, k, 0.18f, dt); var aim = Aim; float down = Mathf.Max(0, pitch) / 74, up = Mathf.Max(0, -pitch) / 62;
            var want = body + Vector3.up * (0.22f + 1.25f * up) + aim * (0.8f + 0.7f * speedK) * (1 - 0.55f * up); if (!set) { focus = want; vel = Vector3.zero; set = true; } focus = Vector3.SmoothDamp(focus, want, ref vel, 0.13f, 60, dt);
            float cp = (14 + 43 * down * (0.6f + 0.4f * down) - 7 * up) * Mathf.Deg2Rad, y = yaw * Mathf.Deg2Rad; var f = new Vector3(Mathf.Sin(y) * Mathf.Cos(cp), -Mathf.Sin(cp), Mathf.Cos(y) * Mathf.Cos(cp)); dist = Mathx.Damp(dist, (3.55f + 1.05f * speedK) * zoom, 0.25f, dt);
            trail.Add(body); var p = berth.Find(W, body, focus - f * dist, trail.Back(2.9f) + Vector3.up * 0.3f, head, foot, dt);
            var look = Vector3.Slerp(f, (focus + aim * 5 - p).normalized, 0.42f); fov = Mathx.Damp(fov, 48 + 9 * speedK + 9 * Mathx.Step(10.6f, 13, sp), 0.22f, dt); look = Framing.Keep(look.normalized, (body + Vector3.up * 0.1f - p).normalized, Mathf.Atan(Mathf.Tan(fov * 0.5f * Mathf.Deg2Rad) * Mathf.Min(1, cam.aspect)) * Mathf.Rad2Deg * 0.72f); shake = Mathx.Damp(shake, 0, 0.12f, dt); var q = Quaternion.LookRotation(look, Vector3.up) * Jolt(1);
            cam.transform.SetPositionAndRotation(p, q); cam.fieldOfView = fov;
        }
        /// <summary>場面のカメラ（会話・見せ場）</summary>
        /// <param name="low">画面の下のほうが、会話の窓でかくれる割合（そのぶん、見せたい物を上へよせる）</param>
        public void Shot(Vector3 eye, Vector3 at, float f, float tilt, float low, float dt) { shake = Mathx.Damp(shake, 0, 0.22f, dt); this.low = Mathx.Damp(this.low, low, 0.14f, dt); cam.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(at - eye, Vector3.up) * Quaternion.Euler(this.low * f * 0.5f, 0, tilt) * Jolt(0.6f)); cam.fieldOfView = f; }
        Quaternion Jolt(float k) { if (shake <= 0.002f) return Quaternion.identity; float t = Time.time * 31; return Quaternion.Euler(Mathx.Noise(t, 0, 0) * shake * 3 * k, Mathx.Noise(0, t, 5) * shake * 3 * k, Mathx.Noise(3, 0, t) * shake * 4 * k); }
    }
}
