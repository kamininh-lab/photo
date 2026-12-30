using System;
using UnityEngine;

namespace Ryugu
{
    /// <summary>紅と蒼の体。1 人が泳ぎ、もう 1 人は休む（カメの背につかまる・となりを泳ぐ・その場にとどまる）。交代すると、すれちがって入れかわる</summary>
    public sealed class Duo
    {
        public enum Rest { Turtle, Beside, Parked }
        public const float BODY = 0.42f, DASH = 0.5f; const float CROSS = 0.55f;
        public readonly Hero[] hero; public readonly Swim[] swim = { new Swim(false), new Swim(true) }; public readonly Stroke[] stroke = { new Stroke(false), new Stroke(true) }; public readonly Pair pair = new Pair(); public readonly SwimAnim[] anim; public readonly Guide turtle;
        /// <summary>休んでいる人の、すごし方</summary>
        public Rest rest = Rest.Beside; public Vector3 park; public Quaternion parkRot = Quaternion.identity;
        /// <summary>会話や見せ場のあいだ。2 人の場所と姿は、Director が決める</summary>
        public bool held { get { return still; } set { still = value; if (value) Dashing = 0; } } bool still;
        /// <summary>いま水中で力を出しているひとかきの答え（音と光に使う）。None = 出していない</summary>
        public Timing last; public event Action<Timing> Stroked; public event Action<Swapped> Swapping;
        /// <summary>紅が「くだく」の最中（のこり秒）</summary>
        public float Dashing { get; private set; } Vector3 dashDir;
        /// <summary>置いてある岩などに、体が入らないようにする（Stage が受けもつ）</summary>
        public delegate void Blocker(ref Vector3 p, float r, ref Vector3 vel); public Blocker block;
        /// <summary>大潮のあいだ：代わる人のほうが、いまの場所へ来る（流れに乗ったまま入れかわるので、場所がとばない）</summary>
        public bool trade; bool rel; Vector3 leadFrom; Quaternion leadRot;
        float cross = 1, side = 1, sideWait; Vector3 from; Quaternion fromRot; public int Lead { get { return pair.Lead; } } public int Rider { get { return pair.Rest; } } public Vector3 Pos { get { return swim[Lead].pos; } } public Vector3 Vel { get { return swim[Lead].vel; } } public float Cross { get { return cross; } }

        public Duo(Hero k, Hero a, Guide t) { hero = new[] { k, a }; anim = new[] { new SwimAnim(k, false), new SwimAnim(a, true) }; turtle = t; k.look = a.look = Vector2.zero; k.gone = a.gone = 0; Grasp.Prepare(k, a); }
        /// <summary>2 人を、場所 p に置く（向き dir）</summary>
        public void Put(Vector3 p, Vector3 dir)
        {
            int i = Lead, r = Rider; dir.Normalize(); swim[i].pos = p; swim[i].dir = dir; swim[i].Stop(); anim[i].Face(Quaternion.LookRotation(dir)); anim[i].Free(); cross = 1; Dashing = 0; if (rest == Rest.Beside) { swim[r].pos = Beside(p, dir); swim[r].dir = dir; swim[r].Stop(); anim[r].Face(Quaternion.LookRotation(dir)); anim[r].Free(); } else if (rest == Rest.Turtle) { hero[r].Play("hang", 0); } Place();
        }
        /// <summary>見せ場のあと、いまいる所から、また泳ぎはじめる</summary>
        public void Resume(Vector3 dir)
        {
            held = rel = false; dir.Normalize(); for (int i = 0; i < 2; i++) { var t = hero[i].transform; if (i == Rider && rest != Rest.Beside) { if (rest == Rest.Turtle) { hero[i].Play("hang", 0.4f); from = t.position; fromRot = t.rotation; cross = (from - turtle.Seat).sqrMagnitude > 0.3f ? 0 : 1; } continue; } swim[i].pos = t.position; swim[i].dir = dir; swim[i].Stop(); anim[i].Face(t.rotation); anim[i].Free(); }
        }
        Vector3 Beside(Vector3 p, Vector3 dir) { var x = Vector3.Cross(Vector3.up, dir); x = x.sqrMagnitude > 0.01f ? x.normalized : Vector3.right; return p + x * (1.55f * side) - dir * 0.55f + Vector3.up * 0.12f; }

        public void Step(float dt, Vector3 wish, bool pull, Vector3 water, World w)
        {
            int i = Lead; var s = swim[i]; stroke[i].Tick(dt); last = Timing.None; Dashing = Mathf.Max(0, Dashing - dt); if (Dashing > 0) wish = dashDir;
            if (pull && Dashing <= 0) { var r = stroke[i].Do(); last = r.timing; s.Push(r.push); pair.Of(i).Spend(r.cost); anim[i].Pull(stroke[i].beat); if (wish.sqrMagnitude > 0.01f && r.timing != Timing.Early) s.dir = Swim.Toward(s.dir, wish.normalized, 0.7f); Stroked?.Invoke(r.timing); }
            s.Step(dt, wish, water); if (w != null) w.Push(ref s.pos, BODY, ref s.vel); block?.Invoke(ref s.pos, BODY, ref s.vel); if (s.pos.y > -0.35f) { s.pos.y = -0.35f; if (s.vel.y > 0) s.vel.y = 0; }
            anim[i].Tick(dt, s.dir, (s.vel - water).magnitude, Mathf.Min(1, wish.magnitude)); if (rest == Rest.Beside) Buddy(dt, w); if (cross < 1) cross = Mathf.Min(1, cross + dt / CROSS); Place();
        }
        /// <summary>となりを泳ぐ人：少しうしろの横を、ついて行く</summary>
        void Buddy(float dt, World w)
        {
            var a = swim[Lead]; var b = swim[Rider]; var x = Vector3.Cross(Vector3.up, a.dir); x = x.sqrMagnitude > 0.01f ? x.normalized : Vector3.right; sideWait -= dt; if (w != null && sideWait <= 0) { sideWait = 0.25f; float s = Flank.Side(side, Vector3.Dot(b.pos - a.pos, x), w.Dist(a.pos + x * 1.8f), w.Dist(a.pos - x * 1.8f)); if (s != side) { side = s; sideWait = 1.6f; } }
            var to = Beside(a.pos, a.dir) - b.pos; float d = to.magnitude; var v = a.vel * 0.96f + to * 1.5f; if (v.magnitude > a.vel.magnitude + 5) v = v.normalized * (a.vel.magnitude + 5); b.vel = Mathx.Damp(b.vel, v, 0.2f, dt); b.pos += b.vel * dt; b.pos = Vector3.Lerp(b.pos, Flank.Apart(a.pos, b.pos, x * side, 1.15f), 1 - Mathf.Exp(-9 * dt)); if (w != null) w.Push(ref b.pos, BODY, ref b.vel); block?.Invoke(ref b.pos, BODY, ref b.vel); if (b.pos.y > -0.35f) b.pos.y = -0.35f; float sp = b.vel.magnitude; b.dir = Swim.Toward(b.dir, sp > 0.8f ? b.vel / sp : a.dir, 3.2f * dt); anim[Rider].Tick(dt, b.dir, sp, sp > 0.8f ? 1 : 0);
        }

        /// <summary>紅の「くだく」：前へ、いっきに突っこむ</summary>
        public bool Dash(Vector3 dir)
        {
            if (Lead != 0 || Dashing > 0) return false; dashDir = dir.sqrMagnitude > 0.01f ? dir.normalized : swim[0].dir; swim[0].dir = Swim.Toward(swim[0].dir, dashDir, 1.2f); swim[0].Push(8.5f); pair.Of(0).Spend(0.04f); Dashing = DASH; anim[0].Act("tech3", 0.08f, 2.4f, DASH + 0.15f, false, 0.55f); return true;
        }

        public Swapped Swap()
        {
            if (cross < 1 || held) return Swapped.None; int a = Lead, b = Rider; bool side = rest == Rest.Beside; var r = pair.Swap((swim[a].pos - (rest == Rest.Turtle ? turtle.pos : hero[b].transform.position)).magnitude); if (rest == Rest.Parked || r == Swapped.TooFar) { Swapping?.Invoke(Swapped.TooFar); return Swapped.TooFar; }
            var s = swim[b]; Dashing = 0; if (!side) { var o = swim[a].pos; rel = trade; leadFrom = hero[b].transform.position - o; leadRot = hero[b].transform.rotation; from = hero[a].transform.position - (rel ? o : Vector3.zero); s.pos = rel ? o : hero[b].transform.position; s.vel = rel ? swim[a].vel : turtle.vel; anim[b].Face(rel ? anim[a].Rotation : hero[b].transform.rotation); fromRot = hero[a].transform.rotation; hero[a].Play("hang", 0.4f); cross = 0; } s.dir = swim[a].dir; s.Push(r == Swapped.Perfect ? 5.5f : 2.6f); anim[b].Free(); anim[b].Pull(stroke[b].beat); Swapping?.Invoke(r); return r;
        }
        /// <summary>物語の都合で、泳ぐ人を決める（いまの場所のまま）</summary>
        public void Hand(int who) { if (Lead == who) return; var p = hero[who].transform.position; pair.Hand(who); swim[who].pos = p; swim[who].Stop(); anim[who].Face(hero[who].transform.rotation); anim[who].Free(); cross = 1; }
        /// <summary>つかまっている人の、場所と向き</summary>
        public void Hold(int who) { hero[who].transform.SetPositionAndRotation(turtle.Seat, turtle.Rotation * Quaternion.Euler(84, 0, 0)); }
        void Place()
        {
            if (held) return; int i = Lead, r = Rider; hero[i].transform.SetPositionAndRotation(swim[i].pos, anim[i].Rotation); if (rest == Rest.Beside) { hero[r].transform.SetPositionAndRotation(swim[r].pos, anim[r].Rotation); return; } if (rest == Rest.Parked) { hero[r].transform.SetPositionAndRotation(park, parkRot); return; }
            Hold(r); if (cross >= 1) return; float k = cross * cross * (3 - 2 * cross); var t = hero[r].transform; Vector3 goal = t.position, a = rel ? swim[i].pos + from : from; var x = Vector3.Cross(Vector3.up, goal - a); if (x.sqrMagnitude > 0.01f) x = x.normalized * Mathf.Sin(cross * Mathf.PI) * 0.7f; t.SetPositionAndRotation(Vector3.Lerp(a, goal, k) + x, Quaternion.Slerp(fromRot, t.rotation, k)); if (rel) hero[i].transform.SetPositionAndRotation(Vector3.Lerp(swim[i].pos + leadFrom, swim[i].pos, k) - x, Quaternion.Slerp(leadRot, anim[i].Rotation, k));
        }
    }
}
