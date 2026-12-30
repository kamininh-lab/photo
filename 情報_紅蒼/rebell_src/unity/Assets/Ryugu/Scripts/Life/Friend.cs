using UnityEngine;

namespace Ryugu
{
    /// <summary>助ける生き物 1 匹（または 1 つの群れ）。網にかかる → 自由になって、よろこんで回る → 先へ行く → 大潮でならんで泳ぐ → 竜宮で輪になる</summary>
    public sealed class Friend
    {
        public enum Kind { Turtle, School, Ray, BigFish, Dolphin }
        public enum State { Trapped, Free, Away, Tide, Palace }
        public readonly int id; public readonly Kind kind; public Vector3 home, pos, vel; public State state = State.Trapped; /** 数に入れるか（案内のカメは入れない） */ public bool Counts = true; public Vector3 center; public float ring = 9;
        readonly Transform t; readonly Material m; readonly Turtle turtle; readonly School school; float phase, timer, bank; Quaternion rot = Quaternion.identity; Vector3 was = Vector3.forward; readonly float size, beat, amp; float gone; bool door; static readonly int GONE = Shader.PropertyToID("_Gone");

        public Friend(int id, Kind kind, Vector3 home, Transform parent, Shader toon, Shader fish)
        {
            this.id = id; this.kind = kind; this.home = pos = home; phase = id * 1.7f; rot = Quaternion.Euler(0, id * 63, 0); size = kind == Kind.Turtle ? 0.62f : kind == Kind.BigFish ? 0.85f : 1; beat = kind == Kind.BigFish ? 7 : kind == Kind.Dolphin ? 5.2f : 2.3f; amp = kind == Kind.BigFish ? 0.13f : kind == Kind.Dolphin ? 0.17f : 0.44f;
            var g = new GameObject("Friend " + id + " " + kind) { hideFlags = HideFlags.DontSave }; g.SetActive(false); t = g.transform; t.SetParent(parent, false);
            if (kind == Kind.Turtle) { turtle = g.AddComponent<Turtle>(); turtle.shader = toon; turtle.tint = new Color(1.06f, 1.0f, 0.94f); turtle.phase = phase; } else if (kind == Kind.School) { school = g.AddComponent<School>(); school.shader = fish; school.count = 130; school.seed = 40 + id; school.size = 0.24f; school.radius = 1.0f; school.height = 0.8f; school.speed = 0.7f; }
            else { m = Prop.Mat(Color.white, 0, null, false, 0.10f, 1.0f); g.AddComponent<MeshFilter>().sharedMesh = kind == Kind.Ray ? Shapes.Ray : kind == Kind.BigFish ? Shapes.BigFish : Shapes.Dolphin; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = m; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false; }
            t.localScale = Vector3.one * (school != null ? 1 : size); t.SetPositionAndRotation(pos, rot); g.SetActive(true);
        }
        public void Trap(Vector3 p) { state = State.Trapped; home = pos = p; vel = Vector3.zero; Apply(0, 0.2f); }
        public void Free() { state = State.Free; timer = 0; vel = Vector3.up * 1.6f; if (school != null) { school.radius = 3.4f; school.height = 1.8f; school.speed = 2.6f; } }
        /// <summary>前に助けてある（続きから始めたとき）。姿は見せない</summary>
        public void Gone() { state = State.Away; pos = home + Vector3.up * 400; t.gameObject.SetActive(false); }
        /// <summary>大潮で、となりにならぶ</summary>
        public void Join(Vector3 p) { state = State.Tide; pos = p; vel = Vector3.zero; t.gameObject.SetActive(true); }
        public void Circle(Vector3 c, float r) { if (state == State.Trapped) return; if (state == State.Away || (pos - c).sqrMagnitude > 900) pos = c + Quaternion.Euler(0, id * 47, 0) * Vector3.forward * (r + 9) + Vector3.up * 5; state = State.Palace; center = c; ring = r; t.gameObject.SetActive(true); if (school != null) { school.radius = 5; school.height = 2.4f; school.speed = 2.0f; } }

        static float H(int a, int b) { return Mathx.Hash(a, b, 31); }
        public void Tick(float dt, float time, Vector3 body, Vector3 bodyVel, Stage s)
        {
            if (state == State.Trapped) { if ((home - body).sqrMagnitude > 70 * 70) return; float w = Mathf.Max(0, Mathf.Sin(time * 1.1f + home.z) - 0.55f) * 2; rot = Quaternion.Euler(7 * Mathf.Sin(time * 9) * w, id * 63 + 12 * Mathf.Sin(time * 0.6f), 9 * Mathf.Sin(time * 7) * w); pos = home; Apply(dt, 0.15f + 0.6f * w); return; }
            if (state == State.Away && (pos - body).sqrMagnitude > 85 * 85) { if (t.gameObject.activeSelf) t.gameObject.SetActive(false); return; }
            timer += dt; Vector3 goal; float max = 5, quick = 0.35f; float a0 = id * 2.1f;
            if ((state == State.Free && timer >= 1.3f || state == State.Away) && (home - s.den).sqrMagnitude < 25) { goal = Crowd.Den(s.den, id, time); max = 2.6f; if (timer > 8.5f) state = State.Away; }      // 洞窟の奥：通路がせまいので、ついて行かない
            else if (state == State.Free)
            {
                if (timer < 1.3f) goal = pos + new Vector3(Mathf.Sin(timer * 7), 1.0f, Mathf.Cos(timer * 7)) * 1.6f; else { float a = a0 + timer * 1.15f; goal = body + new Vector3(Mathf.Cos(a) * 3.7f, 0.9f + 0.8f * Mathf.Sin(timer * 1.7f), Mathf.Sin(a) * 3.7f); }
                if (timer > 8.5f) { state = State.Away; timer = 0; }
            }
            else if (state == State.Away) { float at = s.route.Nearest(pos); if (at > s.nestFrom && at < s.nestTo) { goal = Crowd.Nest(s.nest, 9, id, time); max = 3.6f; quick = 0.6f; } else { goal = s.route.At(at + 9) + new Vector3(Mathf.Sin(a0) * 2, 1.4f, 0); max = 6.5f; } }
            else if (state == State.Tide)
            {
                float at = s.route.Nearest(body); var d = s.route.Dir(at + 3); var x = Vector3.Cross(Vector3.up, d).normalized; float side = (id & 1) == 0 ? 1 : -1, off = 3.6f + 1.3f * (id % 4), up = -1.2f + 1.5f * H(id, 2) + 1.1f * Mathf.Sin(time * 0.9f + a0); if (kind == Kind.Dolphin) up += 1.6f * Mathf.Sin(time * 1.6f + a0); goal = body + d * (3.5f + 5 * H(id, 1) + 1.6f * Mathf.Sin(time * 0.5f + a0)) + x * (side * off + 0.8f * Mathf.Sin(time * 0.7f + a0 * 2)) + Vector3.up * up; var none = Vector3.zero; s.world.Push(ref goal, 1.0f, ref none); max = 14; quick = 0.22f;
            }
            else { float a = a0 + time * (0.16f + 0.05f * H(id, 3)) * ((id & 1) == 0 ? 1 : -1); goal = center + new Vector3(Mathf.Cos(a) * (ring + 3 * H(id, 4)), 3.2f + 5 * H(id, 5) + 0.7f * Mathf.Sin(time * 0.6f + a0), Mathf.Sin(a) * (ring + 3 * H(id, 4))); max = 3.4f; quick = 0.6f; }
            var v = (goal - pos) * (state == State.Tide ? 1.5f : 1.3f); if (state == State.Tide) v += bodyVel * 0.9f; if (v.sqrMagnitude > max * max) v = v.normalized * max;
            // ほかの生き物・案内のカメと重ならない。カメラと、泳いでいる人の間にも入らない
            if (school == null) { foreach (var f in s.friends) if (f != this && f.school == null && f.state != State.Trapped && f.t.gameObject.activeSelf) v += Crowd.Push(pos, f.pos, 2.7f) * 2.2f; v += Crowd.Push(pos, s.guide, 3.0f) * 2.2f; if (s.see) v += (Guide.Clear(pos, s.eye, body) - pos) * 3.2f; } vel = Mathx.Damp(vel, v, quick, dt); pos += vel * dt; var z = Vector3.zero; if (school == null) s.world.Push(ref pos, 0.7f * size, ref z);
            float sp = vel.magnitude; var look = sp > 0.3f ? vel / sp : was; if (Mathf.Abs(look.y) > 0.85f) look = new Vector3(look.x, Mathf.Sign(look.y) * 0.85f, look.z).normalized; float yr = Vector3.SignedAngle(new Vector3(was.x, 0, was.z), new Vector3(look.x, 0, look.z), Vector3.up) / Mathf.Max(dt, 1e-4f); was = Vector3.Slerp(was, look, 1 - Mathf.Pow(0.5f, dt / 0.16f)); bank = Mathx.Damp(bank, Mathf.Clamp(-yr * 0.10f, -48, 48), 0.2f, dt); rot = Quaternion.LookRotation(was, Vector3.up) * Quaternion.Euler(0, 0, bank); if (state == State.Free && timer < 1.3f) rot *= Quaternion.Euler(0, 0, 360 * timer / 1.3f); Fade(s, dt); Apply(dt, Mathf.Clamp01(sp / 5));
        }
        /// <summary>カメラのすぐ前に来たら、すかして消す</summary>
        void Fade(Stage s, float dt)
        {
            gone = s.see ? Mathx.Damp(gone, Veil.Of(s.eye, pos - was * 0.9f, pos + was * 0.9f, 1.4f, 2.2f), 0.05f, dt) : 0; if (turtle != null) { turtle.gone = gone; return; } if (m == null) return; bool on = gone > 0.004f; if (on != door) { door = on; if (on) m.EnableKeyword("_DOOR"); else m.DisableKeyword("_DOOR"); } if (on) m.SetFloat(GONE, gone);
        }
        void Apply(float dt, float effort)
        {
            t.position = pos; if (school != null) return; t.rotation = rot; if (turtle != null) { turtle.effort = effort; return; } phase = Mathf.Repeat(phase + dt * beat * (0.45f + 0.9f * effort), Mathf.PI * 200); m.SetVector(Prop.FLAP, new Vector4(phase, amp * (0.55f + 0.6f * effort), 0, kind == Kind.Ray ? 0.10f : 0));
        }
    }
}
