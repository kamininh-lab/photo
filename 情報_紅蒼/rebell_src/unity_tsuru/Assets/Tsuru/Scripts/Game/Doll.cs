using UnityEngine;

namespace Tsuru
{
    /// <summary>千鶴と、名なしの渡し守の体。決まりの側の動きの名前を受けとって、姿・布・顔・手の札を出す</summary>
    public sealed class Doll
    {
        public readonly Hero hero; readonly int who; int n = -1; readonly Texture2D face; Quaternion lookQ = Quaternion.identity; float yawWas, lean, lookX, lookY, breath; public float veil; readonly int[] R, L; public Color body = Color.white; public string faceNow = "normal"; Vector3 posWas; public bool cards = true; public float handGlow;
        public Doll(int who, byte[] model, Shader shader, RigDef def, ClipSet clips)
        {
            this.who = who; var hm = new HeroModel(model, shader, Host.Pack(who == 0 ? "chizuru.lift" : "watashi.lift")); hero = new Hero(hm, def, clips); hero.Aoi = who == 1; face = new Texture2D(512, 512, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear, hideFlags = HideFlags.HideAndDontSave }; face.Apply(false, false); R = Bones(def, "R"); L = Bones(def, "L");
        }
        static int[] Bones(RigDef d, string s) { return new[] { d.Find("hand" + s), d.Find("th3" + s), d.Find("in1" + s), d.Find("in2" + s), d.Find("li1" + s), d.Find("mi1" + s), d.Find("mi3" + s) }; }
        bool faced;
        public void Tick(string clip, int id, float rate, float fade, V3 p, float yaw, float dt, float real, V3? look, V3 wind)
        {
            var a = hero.act; var r = hero.rig; if (id != n) { n = id; if (a.Id != clip || !a.cur.loop) a.Play(clip, fade, rate); } a.rate = rate; if ((Hero.U(p) - posWas).sqrMagnitude > 9) r.Reset(); posWas = Hero.U(p); float turn = dt > 0 ? Mt.Wrap(yaw - yawWas) / Mathf.Max(dt, 1e-3f) : 0; yawWas = yaw; bool run = clip == "hashiri" || clip == "kakeru"; lean = Mathf.Lerp(lean, run ? Mathf.Clamp(turn * 0.045f, -0.24f, 0.24f) : 0, 1 - Mathf.Exp(-9 * dt)); r.leanZ = -lean; r.leanX = 0; float lx = 0, ly = 0; if (look.HasValue) { var h = r.W[r.d.head]; var d = look.Value - h; lx = Mt.Clamp(Mt.Wrap(d.Yaw - yaw), -0.9f, 0.9f); ly = Mt.Clamp(Mathf.Atan2(d.y, d.Flat), -0.35f, 0.4f); if (Mathf.Abs(Mt.Wrap(d.Yaw - yaw)) > 1.9f) lx = 0; } lookX = Mathf.Lerp(lookX, lx, 1 - Mathf.Exp(-6 * dt)); lookY = Mathf.Lerp(lookY, ly, 1 - Mathf.Exp(-6 * dt)); r.lookX = lookX; r.lookY = lookY;
            a.Tick(dt); r.pos = p; r.yaw = yaw; r.wind = wind; r.Solve(dt); hero.Upload(); hero.gone = veil; faceNow = a.Face; if (Host.Face(who, faceNow, face, real)) { if (!faced) { faced = true; hero.Model.FaceTexture(face); } }
        }
        /// <summary>両手でにぎる櫂。物の +z が、にぎりから水のほうへ向く</summary>
        public void Oar(Transform t) { var W = hero.rig.W; Vector3 Fist(int[] B) { return (Hero.U(W[B[5]]) + Hero.U(W[B[6]]) + Hero.U(W[B[2]])) / 3; } var a = Fist(L); var d = Fist(R) - a; if (d.sqrMagnitude < 1e-5f) return; t.SetPositionAndRotation(a, Quaternion.LookRotation(d.normalized, Vector3.up)); }

        // ---- 顔の前の、白い紙（名なしの渡し守） ----
        V3 headWas, lag, lagV; readonly Vector3[] sheet = new Vector3[15];
        /// <summary>笠の内がわから下がる紙。頭が動くと、おくれてゆれる。k = 色（その場の明るさ）</summary>
        public void Mask(Batch b, Vector4 tile, Color k, float dt, float time)
        {
            var r = hero.rig; int H = r.d.head; var o = r.d.rest[H]; var top = r.At(H, o + maskAt); dt = Mathf.Max(dt, 1e-3f); var v = (top - headWas) * (1 / dt); headWas = top; if (v.Len > 12) v = V3.zero; var wind = new V3(Mathf.Sin(time * 1.3f) * 0.012f, 0, Mathf.Sin(time * 1.9f + 1) * 0.010f + 0.006f); var want = v * -0.030f + wind; lagV += (want - lag) * (90 * dt) - lagV * Mathf.Min(1, 9 * dt); lag += lagV * dt; if (lag.Len > 0.16f) lag = lag * (0.16f / lag.Len); var G = r.G[H]; var fw = G * V3.fwd; float f = V3.Dot(lag, fw); var L = f < -0.012f ? lag + fw * (-0.012f - f) : lag;
            for (int j = 0; j < 5; j++) { float u = j / 4f; for (int i = 0; i < 3; i++) { float x = i - 1; var q = r.At(H, o + maskAt + new V3(x * maskHalf, -maskLen * u, -Mathf.Abs(x) * 0.022f + 0.010f * u)); sheet[j * 3 + i] = Hero.U(q + L * (u * Mathf.Sqrt(u))); } }
            Color32 c = k; for (int j = 0; j < 4; j++) for (int i = 0; i < 2; i++) { float x0 = Mathf.Lerp(tile.x, tile.z, i / 2f), x1 = Mathf.Lerp(tile.x, tile.z, (i + 1) / 2f), y1 = Mathf.Lerp(tile.w, tile.y, j / 4f), y0 = Mathf.Lerp(tile.w, tile.y, (j + 1) / 4f); int a = j * 3 + i; b.Quad(sheet[a + 3], sheet[a], sheet[a + 1], sheet[a + 4], new Vector4(x0, y0, x1, y1), c, c, c, c, 1); }
        }
        public V3 maskAt = new V3(0, 0.115f, 0.135f); public float maskHalf = 0.084f, maskLen = 0.245f;

        /// <summary>手に持つ札。n 枚を扇にする</summary>
        public void Hand(Fx fx, Batch b, int s, int[] ids, float glow)
        {
            var B = s == 0 ? R : L; var W = hero.rig.W; Vector3 V(int i) { return Hero.U(W[B[i]]); } var pin = (V(1) + V(3)) * 0.5f; var rad = (V(2) - V(4)).normalized; var fd = (V(6) - V(5)).normalized; var nn = Vector3.Cross(rad, fd).normalized; var up = (rad * 0.86f + fd * 0.50f).normalized; float h = 0.074f, w = 0.050f; for (int i = 0; i < ids.Length; i++) { float a = (i - (ids.Length - 1) * 0.5f) * 21; var q = Quaternion.AngleAxis(a, nn); var u = q * up; var r = Vector3.Cross(nn, u); b.Quad(pin + u * h * 0.80f + nn * (0.0035f * (i - 1)), r * w, u * h, fx.CardTile(ids[i]), Color.white, 1.12f + glow); }
        }
    }
}
