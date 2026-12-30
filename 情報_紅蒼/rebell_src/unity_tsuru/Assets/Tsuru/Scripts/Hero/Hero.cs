using System.Collections.Generic;
using UnityEngine;

namespace Tsuru
{
    /// <summary>セルルックの人を 1 人。姿は Rig（決まりの側）が作り、ここは GPU へわたす。描くのは HeroFeature</summary>
    public sealed class Hero
    {
        public static readonly List<Hero> All = new List<Hero>();
        /// <summary>前の回の人を残さない（Editor は、遊びを始めても static を空にしない）</summary>
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)] static void Fresh() { All.Clear(); }
        public readonly HeroModel Model; public readonly Rig rig; public readonly Actor act; readonly Texture2D jointTex; readonly float[] m = new float[12]; readonly Color[] jd;
        /// <summary>ふちの色の組（false = 1 組め）</summary>
        public bool Aoi;
        /// <summary>遠い（影は軽い面・頭の影の絵は作らない）。ink 線の濃さ、rimK ふちの光の強さ。HeroFeature が決める</summary>
        public bool far, near; public float ink = 1, rimK = 1;
        /// <summary>すかして消す割合（カメラのすぐ前に来たとき。0 = 見える）</summary>
        public float gone; public Color hot = Color.clear, ambient = Color.white; public bool shown = true;
        /// <summary>描く場所のずれ（Rig の座標に足す）</summary>
        public Vector3 Hip { get; private set; }
        public Vector3 HeadPos { get; private set; }
        public Texture2D JointTexture { get { return jointTex; } }

        public Hero(HeroModel model, RigDef def, ClipSet clips)
        {
            Model = model; rig = new Rig(def); act = new Actor(clips, rig); int n = def.count; jd = new Color[n * 3]; jointTex = new Texture2D(n * 3, 1, TextureFormat.RGBAFloat, false, true) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave, name = model.file.who + " joints" }; act.Play("matsu", 0); All.Add(this);
        }
        public void Release() { All.Remove(this); if (jointTex != null) { if (Application.isPlaying) Object.Destroy(jointTex); else Object.DestroyImmediate(jointTex); } }
        /// <summary>いまの Rig の姿を GPU へ</summary>
        public void Upload()
        {
            for (int i = 0; i < rig.d.count; i++) { rig.Matrix(i, m, 0); jd[i * 3] = new Color(m[0], m[1], m[2], m[3]); jd[i * 3 + 1] = new Color(m[4], m[5], m[6], m[7]); jd[i * 3 + 2] = new Color(m[8], m[9], m[10], m[11]); }
            jointTex.SetPixels(jd); jointTex.Apply(false, false); Hip = U(rig.W[rig.d.hips]); HeadPos = U(rig.At(rig.d.head, rig.d.rest[rig.d.head] + new V3(0, 0.11f, 0.02f)));
        }
        public static Vector3 U(V3 v) { return new Vector3(v.x, v.y, v.z); }
        public static Quaternion U(Q4 q) { return new Quaternion(q.x, q.y, q.z, q.w); }
        public Matrix4x4 NodeMatrix(int i) { return Matrix4x4.TRS(U(rig.W[i]), U(rig.G[i]), Vector3.one * rig.scale); }
        public bool Visible(HeroModel.Part p) { return true; }

        /// <summary>頭の向きと、頭にあたる光。横の向きは顔の正面から左右 50 度までにおさめ、高さはいつも少し上から（どの向きでも、前髪の影がきれいに落ちる）</summary>
        public struct HeadFrame { public Vector3 light, shadow, fwd, up, right, center; public float scale; }
        public HeadFrame Head(Vector3 light)
        {
            int j = rig.d.head; var q0 = U(rig.G[j]); float sc = rig.scale; Vector3 X = q0 * Vector3.left, Y = q0 * Vector3.up, Z = q0 * Vector3.forward; const float A = 0.87f; float a = Mathf.Atan2(Vector3.Dot(light, X), Vector3.Dot(light, Z)); a = Mathf.Clamp(Mathf.Abs(a) > 1.9f ? Mathf.Sign(a) * A * (3.1416f - Mathf.Abs(a)) / 1.2416f : a, -A, A);
            Vector3 Mk(float x, float y, float z) { return X * x + Y * y + Z * z; } float e = 0.84f, c = Mathf.Cos(e), q = a * 0.18f, h = 0.20f, k = Mathf.Cos(h);
            return new HeadFrame { light = Mk(Mathf.Sin(a) * c, Mathf.Sin(e), Mathf.Cos(a) * c).normalized, shadow = Mk(Mathf.Sin(q) * k, Mathf.Sin(h), Mathf.Cos(q) * k).normalized, fwd = Z, up = Y, right = X, scale = sc, center = U(rig.W[j]) + Mk(0, 0.115f, 0.004f) * sc };
        }
        /// <summary>顔の絵を、頭の丸みに合わせてずらす量（見下ろすと怒って見える、をふせぐ）</summary>
        public static float FaceShift(Vector3 eye, HeadFrame h) { var d = eye - h.center; float u = Vector3.Dot(d, h.up), f = Vector3.Dot(d, h.fwd), n = Mathf.Max(0.001f, Mathf.Sqrt(Mathf.Max(0, d.sqrMagnitude - u * u))); return 0.44f * Mathf.Clamp(u / n, -0.7f, 0.7f) * Mathf.Clamp01(f / n); }
    }
}
