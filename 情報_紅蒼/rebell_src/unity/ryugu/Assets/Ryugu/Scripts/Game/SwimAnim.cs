using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// 泳ぐ姿。動き「swim」の時刻を、ひとかきに合わせて進める（かく → のびる）。止まっているときは「float」。
    /// 体の向きも、ここで決める：進むほうへ頭を向け、曲がるほうへかたむき、止まると体を起こす。
    /// </summary>
    public sealed class SwimAnim
    {
        // 「かきはじめ」と「のびきった所」の時刻（秒）。Tools/limbs.js で、手の場所を調べて決めた。紅 = クロール（左右で 2 かき）、蒼 = 平泳ぎ
        static readonly Vector2[] PULL_K = { new Vector2(0.02f, 0.57f), new Vector2(0.57f, 1.12f) }, PULL_A = { new Vector2(0.42f, 1.72f), new Vector2(2.34f, 3.62f) };
        readonly Hero h; readonly bool aoi; int arm; float u = 1, len = 0.75f, still, roll, tilt, busy; bool swimming, upright; string act; Vector3 was = Vector3.forward; Quaternion rot = Quaternion.identity;
        public Quaternion Rotation { get { return rot; } } /** ほかのしぐさの最中 */ public bool Busy { get { return busy > 0; } }

        public SwimAnim(Hero h, bool aoi) { this.h = h; this.aoi = aoi; h.floating = true; }
        /// <summary>かいた（beat = のびきるまでの秒）</summary>
        public void Pull(float beat) { if (busy > 0 && act == "tech3") return; busy = 0; act = null; arm = 1 - arm; u = 0; len = beat; if (!swimming) { swimming = true; h.Play("swim", 0.16f, 0); } }
        public void Face(Quaternion q) { rot = q; was = q * Vector3.forward; roll = tilt = 0; }
        /// <summary>しぐさを、sec 秒だけする（くりかえし呼ぶと、のびる）。stand = 体を起こす</summary>
        public void Act(string id, float fade, float speed, float sec, bool stand, float from = 0) { if (busy <= 0 || act != id) { h.Play(id, fade, speed, from); act = id; } busy = sec; upright = stand; swimming = false; still = 0; }
        /// <summary>しぐさをやめて、泳ぎにもどる</summary>
        public void Free() { busy = 0; act = null; swimming = false; still = 0; u = 1; h.Play("float", 0.35f); }

        /// <param name="dir">向き</param><param name="speed">水に対する速さ</param><param name="want">泳ごうとしているか（0〜1）</param>
        public void Tick(float dt, Vector3 dir, float speed, float want)
        {
            if (busy > 0) { busy -= dt; if (busy <= 0) { act = null; still = 1; h.Play("float", 0.3f); } }
            else
            {
                still = speed < 0.55f && want < 0.1f ? still + dt : 0; bool sw = still < 0.35f; if (sw != swimming) { swimming = sw; if (sw) { h.Play("swim", 0.35f, 0); u = 0; len = aoi ? 2.2f : 1.0f; } else h.Play("float", 0.6f); }
                if (swimming)
                {
                    u += dt / len; var L = aoi ? PULL_A : PULL_K; if (u >= (want > 0.1f ? 1.12f : 1.6f)) { arm = 1 - arm; u = 0; len = aoi ? 2.0f : 0.95f; }      // かかないで進むときは、ゆっくり自分でかく
                    float x = Mathf.Clamp01(u), e = 1 - Mathf.Pow(1 - x, 1.7f); h.Clock = Mathf.Lerp(L[arm].x, L[arm].y, e);
                }
            }
            // 体の向き
            float yaw = Vector3.SignedAngle(Flat(was), Flat(dir), Vector3.up) / Mathf.Max(dt, 1e-4f); was = dir; roll = Mathx.Damp(roll, Mathf.Clamp(-yaw * 0.22f, -42, 42), 0.14f, dt); bool lie = busy > 0 ? !upright : swimming; tilt = Mathx.Damp(tilt, lie ? 0 : 1, busy > 0 ? 0.12f : 0.3f, dt);
            var d = dir; if (Mathf.Abs(d.y) > 0.985f) d = (Flat(rot * Vector3.forward) * 0.17f + Vector3.up * Mathf.Sign(d.y) * 0.985f); var body = Quaternion.LookRotation(d, Vector3.up) * Quaternion.Euler(0, 0, roll); var stand = Quaternion.LookRotation(Flat(dir)) * Quaternion.Euler(12, 0, 0); rot = Mathx.Damp(rot, Quaternion.Slerp(body, stand, tilt), 0.05f, dt);
        }
        static Vector3 Flat(Vector3 v) { v.y = 0; return v.sqrMagnitude > 1e-6f ? v.normalized : Vector3.forward; }
    }
}
