using System.Collections.Generic;
using UnityEngine;

namespace Akari
{
    /// <summary>紅・蒼を 1 人、舞台に立たせる。場所と向きは Transform、姿は Play(動き)。描くのは HeroFeature</summary>
    public sealed class Hero : MonoBehaviour
    {
        public static readonly List<Hero> All = new List<Hero>();
        [System.NonSerialized] public byte[] data;
        public Shader shader;
        [Tooltip("はじめの動き")] public string motion = "idle";
        [Tooltip("止めておく時刻（秒）。負の数なら、動かす")] public float freeze = -1;

        public HeroModel Model { get; private set; }
        public bool Aoi { get; private set; }
        /// <summary>遠い（影は軽い面・頭の影の絵は作らない）。ink 線の濃さ、rimK ふちの光の強さ。HeroFeature が決める</summary>
        [System.NonSerialized] public bool far; [System.NonSerialized] public float ink = 1, rimK = 1;
        /// <summary>すかして消す割合（カメラのすぐ前に来たとき。0 = 見える）</summary>
        [System.NonSerialized] public float gone;
        [System.NonSerialized] public Color hot = Color.clear, ambient = Color.white;
        /// <summary>見る向き（ラジアン。x = 左右, y = 上下）。首と頭に分けて回す</summary>
        [System.NonSerialized] public Vector2 look;
        /// <summary>true：Transform の場所が、腰に来る（泳ぐとき。回転も腰を中心にまわる）。false：足もとに来る</summary>
        [System.NonSerialized] public bool floating;
        [System.NonSerialized] public bool armed = true;

        Vector3[] t, s, t0, s0, st, ss; Quaternion[] r, r0, sr; Matrix4x4[] w, wr; Texture2D jointTex; Color[] jd; int head, neck, hips, weapon, face, footL, footR, handL, handR;
        HeroFile.Motion cur; float time, rate = 1, fade = 1, fadeLen = 0.14f; Vector3 org, orgFrom; float standY; bool posed;
        // 体が前へ出る動き：腰の通り道の分だけ、もどす（場所は Transform が決める）。とぶ動きは、上がる分ももどす
        static readonly HashSet<string> RM = new HashSet<string> { "tech1", "tech2", "tech3", "tech4", "tech5", "tech6", "tech7", "combo", "shot", "dash", "slide", "roll", "backstep", "dodge", "guard", "hit", "blow", "down", "recover", "airtech" }, AIR = new HashSet<string> { "jump", "airtech", "land", "djump", "fall" };
        static readonly Vector3 GRIP = new Vector3(0.009f, -0.054f, 0);

        public string Motion { get { return cur == null ? "" : cur.id; } }
        public float Clock { get { return time; } set { time = value; } }
        public float Length { get { return cur == null ? 0 : cur.dur; } }
        public bool Done { get { return cur != null && !cur.loop && time >= cur.dur - 1e-3f; } }
        public Texture2D JointTexture { get { return jointTex; } }
        public Vector3 Hip { get; private set; }
        public Vector3 HeadPos { get; private set; }

        /// <summary>形を読んで、舞台に立たせる（場面ではなく、C# から作る）</summary>
        public void Init(byte[] d, Shader sh) { data = d; shader = sh; Load(); data = null; All.Add(this); }
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)] static void Fresh() { All.Clear(); }
        // 片づけるのは、消える時だけ（OnDisable で片づけると、SetActive(false) で一度かくした人が、二度と出ない）
        void OnDestroy() { All.Remove(this); if (Model != null) Model.Release(); Model = null; if (jointTex != null) { if (Application.isPlaying) Destroy(jointTex); else DestroyImmediate(jointTex); } jointTex = null; cur = null; }

        void Load()
        {
            Model = new HeroModel(data, shader); var f = Model.file; int n = f.nodes.Length; Aoi = f.who == "aoi";
            t = new Vector3[n]; s = new Vector3[n]; t0 = new Vector3[n]; s0 = new Vector3[n]; st = new Vector3[n]; ss = new Vector3[n]; r = new Quaternion[n]; r0 = new Quaternion[n]; sr = new Quaternion[n]; w = new Matrix4x4[n]; for (int i = 0; i < n; i++) { t0[i] = f.nodes[i].t; r0[i] = f.nodes[i].r; s0[i] = f.nodes[i].s; }
            head = f.Find("head"); neck = f.Find("neck"); hips = f.Find("hips"); face = f.Find("face_normal"); weapon = f.Find(Aoi ? "katana" : "scythe"); footL = f.Find("footL"); footR = f.Find("footR"); handL = f.Find("handL"); handR = f.Find("handR");
            jointTex = new Texture2D(f.joints.Length * 3, 1, TextureFormat.RGBAFloat, false, true) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave, name = f.who + " joints" }; jd = new Color[f.joints.Length * 3];
            standY = f.motions["idle"].hips[0].y; Play(motion, 0); if (freeze >= 0) time = freeze; Pose();
        }

        // ---------- 動き ----------
        /// <summary>動きを始める。fadeSec = 前の姿からのつなぎ（秒）</summary>
        public void Play(string id, float fadeSec = 0.14f, float speed = 1, float from = 0)
        {
            if (Model == null || !Model.file.motions.TryGetValue(id, out var m)) return;
            if (cur != null && fadeSec > 0 && posed) { System.Array.Copy(t, st, t.Length); System.Array.Copy(r, sr, r.Length); System.Array.Copy(s, ss, s.Length); orgFrom = org; fade = 0; fadeLen = fadeSec; } else fade = 1;
            cur = m; time = Mathf.Min(from, m.dur); rate = speed;
        }
        public void Speed(float v) { rate = v; }
        public bool Has(string id) { return Model != null && Model.file.motions.ContainsKey(id); }
        public float LengthOf(string id) { return Model != null && Model.file.motions.TryGetValue(id, out var m) ? m.dur : 0; }
        /// <summary>動きの中で決まっている表情（いまの時刻の物）</summary>
        public string FaceName { get { if (cur == null || cur.face.Length == 0) return "normal"; var n = cur.face[0]; for (int i = 0; i < cur.face.Length; i++) if (cur.faceTime[i] <= time + 1e-4f) n = cur.face[i]; return n; } }

        public void Tick(float dt) { if (cur == null) return; time += dt * rate; if (cur.loop) { while (time >= cur.dur) time -= cur.dur; while (time < 0) time += cur.dur; } else time = Mathf.Clamp(time, 0, cur.dur); if (fade < 1) fade = Mathf.Min(1, fade + dt / fadeLen); }

        /// <summary>時を進めて、姿を作る。毎コマ 1 回、Butai が呼ぶ</summary>
        public void Susumu(float dt) { Tick(dt); Pose(); }

        static float Ease(float x) { return x * x * (3 - 2 * x); }
        static int Key(float[] a, float x, out float f) { int n = a.Length, lo = 0, hi = n - 1; if (x <= a[0]) { f = 0; return 0; } if (x >= a[n - 1]) { f = 0; return n - 1; } while (hi - lo > 1) { int m = (lo + hi) >> 1; if (a[m] <= x) lo = m; else hi = m; } f = (x - a[lo]) / (a[hi] - a[lo]); return lo; }
        static Quaternion Mix(Quaternion a, Quaternion b, float k) { float d = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w, u = d < 0 ? -k : k, v = 1 - k, x = a.x * v + b.x * u, y = a.y * v + b.y * u, z = a.z * v + b.z * u, q = a.w * v + b.w * u, l = 1 / Mathf.Max(1e-6f, Mathf.Sqrt(x * x + y * y + z * z + q * q)); return new Quaternion(x * l, y * l, z * l, q * l); }
        static Vector3 PathAt(HeroFile.Motion m, float x) { var L = m.hips; float q = Mathf.Clamp(x * 30, 0, L.Length - 1); int i = Mathf.Min((int)q, L.Length - 2); return Vector3.Lerp(L[i], L[i + 1], q - i); }

        void Sample()
        {
            System.Array.Copy(t0, t, t.Length); System.Array.Copy(r0, r, r.Length); System.Array.Copy(s0, s, s.Length); if (cur == null) return;
            foreach (var c in cur.ch)
            {
                int i = Key(c.time, time, out float f), j = Mathf.Min(i + 1, c.time.Length - 1); if (c.step) f = 0; var v = c.val;
                if (c.path == 1) { i *= 4; j *= 4; r[c.node] = Mix(new Quaternion(v[i], v[i + 1], v[i + 2], v[i + 3]), new Quaternion(v[j], v[j + 1], v[j + 2], v[j + 3]), f); }
                else { i *= 3; j *= 3; var p = new Vector3(v[i] + (v[j] - v[i]) * f, v[i + 1] + (v[j + 1] - v[i + 1]) * f, v[i + 2] + (v[j + 2] - v[i + 2]) * f); if (c.path == 0) t[c.node] = p; else s[c.node] = p; }
            }
        }

        /// <summary>立っているときの、足もとから腰までの高さ</summary>
        public float HipHeight(string id) { return Model != null && Model.file.motions.TryGetValue(id, out var m) ? m.mid.y * transform.localScale.y : 0.8f; }
        Vector3 Origin(HeroFile.Motion m, float x)
        {
            bool rm = RM.Contains(m.id); var p = PathAt(m, x); var o = rm ? new Vector3(-p.x, 0, -p.z) : Vector3.zero;
            if (floating) { o.y = -m.mid.y; if (!rm && !m.Pair) { o.x = -m.mid.x; o.z = -m.mid.z; } } else if (AIR.Contains(m.id)) o.y = -Mathf.Max(0, p.y - standY); return o;
        }
        /// <summary>大鎌を出す・しまうときのつなぎ：にぎった手の中で大きさを変える（手からはなれた所で、小さくなって うかないように）</summary>
        void Grip(int i, float k) { bool away = s[i].x < 0.5f; float e = Mathf.Max(0.001f, away ? 1 - k * 1.8f : k * 1.8f - 0.8f); if (away) { t[i] = st[i]; r[i] = sr[i]; } t[i] = GRIP + (t[i] - GRIP) * e; s[i] = Vector3.one * e; }

        /// <summary>骨の行列を、いまの時刻の姿で作りなおす</summary>
        public void Pose()
        {
            if (Model == null) return; var f = Model.file; var N = f.nodes; Sample();
            org = cur == null ? Vector3.zero : Origin(cur, time);
            if (fade < 1)
            {
                float k = Ease(fade); var gap = orgFrom - org; for (int i = 0; i < t.Length; i++)
                {
                    if (i == weapon && !Aoi && s[i].x < 0.5f != ss[i].x < 0.5f) { Grip(i, k); continue; }
                    var a = N[i].parent < 0 ? st[i] + gap : st[i]; t[i] = Vector3.LerpUnclamped(a, t[i], k); s[i] = Vector3.LerpUnclamped(ss[i], s[i], k); r[i] = Mix(sr[i], r[i], k);
                }
            }
            if (Mathf.Abs(look.x) + Mathf.Abs(look.y) > 0.004f) { r[neck] = r[neck] * Turn(look.x * 0.42f, look.y * 0.35f); r[head] = r[head] * Turn(look.x * 0.58f, look.y * 0.65f); }
            foreach (var q in mageru) r[q.Key] = r[q.Key] * q.Value; s[face] = Vector3.one; if (!armed) s[weapon] = Vector3.zero; posed = true;
            // 塗りへわたす行列は、立っている場所を引いた小さな数で作る（気球の高さ 4,000 m では、小数の丸めが 0.24 mm になり、顔のつぎ目がわれる）
            var root = transform.localToWorldMatrix; Moto = root.GetColumn(3); root.m03 = root.m13 = root.m23 = 0; root *= Matrix4x4.Translate(org); if (wr == null || wr.Length != N.Length) wr = new Matrix4x4[N.Length];
            for (int i = 0; i < N.Length; i++) { var l = Matrix4x4.TRS(t[i], r[i], s[i]); var x = (N[i].parent < 0 ? root : wr[N[i].parent]) * l; wr[i] = x; x.m03 += Moto.x; x.m13 += Moto.y; x.m23 += Moto.z; w[i] = x; }
            for (int i = 0; i < Model.joints.Length; i++) { var m = wr[Model.joints[i]] * Model.bind[i]; jd[i * 3] = new Color(m.m00, m.m01, m.m02, m.m03); jd[i * 3 + 1] = new Color(m.m10, m.m11, m.m12, m.m13); jd[i * 3 + 2] = new Color(m.m20, m.m21, m.m22, m.m23); }
            jointTex.SetPixels(jd); jointTex.Apply(false, false); Hip = w[hips].GetColumn(3); HeadPos = w[head].MultiplyPoint3x4(new Vector3(0, 0.11f, 0.02f));
        }
        // 頭のうなずきと横向き。もとの式（右手系）を、左右を裏返した座標に合わせた物
        static Quaternion Turn(float yaw, float pit) { return Quaternion.AngleAxis(-yaw * Mathf.Rad2Deg, Vector3.up) * Quaternion.AngleAxis(pit * Mathf.Rad2Deg, Vector3.right); }

        /// <summary>骨を、あとから足す向きで曲げる（名, 向き）。手づなを引く腕など</summary>
        public readonly Dictionary<int, Quaternion> mageru = new Dictionary<int, Quaternion>();
        public int Hone(string n) { return Model.file.Find(n); }
        /// <summary>立っている場所。塗りの中で、行列（NodeMatrix と骨の絵）に足す</summary>
        public Vector3 Moto { get; private set; }
        public Matrix4x4 NodeMatrix(int i) { return wr[i]; }
        public bool Visible(HeroModel.Part p) { if (p.skinned) return true; var m = w[p.node]; return Mathf.Abs(m.m00) + Mathf.Abs(m.m10) + Mathf.Abs(m.m20) > 0.01f; }
        public Vector3 Foot(bool left) { return w[left ? footL : footR].GetColumn(3); }
        public Vector3 Hand(bool left) { int i = left ? handL : handR; return i < 0 ? Hip : (Vector3)w[i].GetColumn(3); }

        /// <summary>頭の向きと、頭にあたる光。横の向きは顔の正面から左右 50 度までにおさめ、高さはいつも少し上から（どの向きでも、前髪の影がきれいに落ちる）</summary>
        public struct HeadFrame { public Vector3 light, shadow, fwd, up, right, center; public float scale; }
        public HeadFrame Head(Vector3 light)
        {
            var m = w[head]; float sc = Mathf.Max(1e-4f, ((Vector3)m.GetColumn(0)).magnitude); Vector3 X = -(Vector3)m.GetColumn(0) / sc, Y = (Vector3)m.GetColumn(1) / sc, Z = (Vector3)m.GetColumn(2) / sc; const float A = 0.87f; float a = Mathf.Atan2(Vector3.Dot(light, X), Vector3.Dot(light, Z)); a = Mathf.Clamp(Mathf.Abs(a) > 1.9f ? Mathf.Sign(a) * A * (3.1416f - Mathf.Abs(a)) / 1.2416f : a, -A, A);
            Vector3 Mk(float x, float y, float z) { return X * x + Y * y + Z * z; } float e = 0.84f, c = Mathf.Cos(e), q = a * 0.18f, h = 0.20f, k = Mathf.Cos(h);
            return new HeadFrame { light = Mk(Mathf.Sin(a) * c, Mathf.Sin(e), Mathf.Cos(a) * c).normalized, shadow = Mk(Mathf.Sin(q) * k, Mathf.Sin(h), Mathf.Cos(q) * k).normalized, fwd = Z, up = Y, right = X, scale = sc, center = (Vector3)m.GetColumn(3) + Mk(0, 0.115f, 0.004f) * sc };
        }
        /// <summary>顔の絵を、頭の丸みに合わせてずらす量（見下ろすと怒って見える、をふせぐ）</summary>
        public static float FaceShift(Vector3 eye, HeadFrame h) { var d = eye - h.center; float u = Vector3.Dot(d, h.up), f = Vector3.Dot(d, h.fwd), n = Mathf.Max(0.001f, Mathf.Sqrt(Mathf.Max(0, d.sqrMagnitude - u * u))); return 0.44f * Mathf.Clamp(u / n, -0.7f, 0.7f) * Mathf.Clamp01(f / n); }
    }
}
