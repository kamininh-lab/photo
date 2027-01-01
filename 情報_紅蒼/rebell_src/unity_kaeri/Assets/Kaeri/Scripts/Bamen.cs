using System.Collections.Generic;
using Unity.Collections;
using UnityEngine;
using UnityEngine.Rendering;

namespace Kaeri
{
    /// <summary>一つの場面: 道・道しるべ・物・合図・灯・光と空</summary>
    public sealed partial class Bamen
    {
        public enum Kabe { Tsuro, Tani, Sora }
        public int no; public Michi m; public readonly Shirube g = new Shirube(); public readonly List<Mono> mono = new List<Mono>(); public readonly List<Koto> koto = new List<Koto>(); public readonly List<Tomoshibi> tomo = new List<Tomoshibi>(); public Kabe kabe = Kabe.Sora;
        public float haya = 170, owari, rx = 58, ry = 40; public readonly List<float> tsugi = new List<float> { 0 }; public bool honoo, netsu, shizuka;      // tsugi = やり直しの場所, honoo = うしろから炎, netsu = 大気の熱
        public Transform oya; Material mat; readonly System.Random rn; readonly List<KeyValuePair<float, GameObject>> kata = new List<KeyValuePair<float, GameObject>>(); readonly MaterialPropertyBlock mp = new MaterialPropertyBlock(); static readonly int BEND = Shader.PropertyToID("_Bend");
        // 空と光
        public Vector3 hi = new Vector3(0.5f, 0.4f, 0.3f); public Color hiC = Color.white, soraU = Color.gray, soraD = Color.black; public Vector4 kasumi, sora = new Vector4(1, 1, 1, 0); public float kasumi0 = 100, kasumiY = -40, kasumiK; public Vector4 tsuki, chikyu; public Vector3 tsukiMawari, chikyuMawari;
        public float R(float a, float b) { return a + (float)rn.NextDouble() * (b - a); }

        public Bamen(int no, Transform sekai, Material lit)
        {
            this.no = no; mat = lit; rn = new System.Random(100 + no); var go = new GameObject("bamen" + no) { hideFlags = HideFlags.DontSave }; oya = go.transform; oya.SetParent(sekai, false); switch (no) { case 0: Kichi(); break; case 1: Tani(); break; case 2: Kantai(); break; case 3: Fuchi(); break; case 4: Taiki(); break; default: Wan(); break; }
            koto.Sort((a, b) => a.s.CompareTo(b.s)); foreach (var q in mono) { q.michi = m; if (q.han <= 0 && q.m != null) q.han = Vector3.Scale(q.m.b.extents, Vector3.one).magnitude * q.k + 4; if (q.u == Mono.U.Kousen) q.han = q.futo + 3; q.Tsukuru(oya, mat); } foreach (var t in tomo) t.w = m.W(t.s, t.p); owari = Mathf.Min(owari, m.Nagasa - 1500);
        }

        // ---------- 台本の書き方 ----------
        void G(float s, float x, float y) { g.Add(s, x, y); }
        void Iu(float s, string id) { koto.Add(new Koto { s = s, k = "iu", t = id }); }
        void K(float s, string k, float a = 0, float b = 0, float c = 0) { koto.Add(new Koto { s = s, k = k, a = a, b = b, c = c }); }
        void Hi(float s, float dx, float dy) { var p = g.At(s); tomo.Add(new Tomoshibi { s = s, p = p + new Vector2(dx, dy) }); }
        Mono Oku(string n, float s, float x, float y, float k, Quaternion r) { var q = new Mono { m = Kata.M(n), s = s, x = x, y = y, k = k, r = r }; mono.Add(q); return q; }
        /// <summary>道しるべから「あき」だけ離して、長い物（はり・管）を渡す。ang = 長い向き</summary>
        Mono Hari(string n, float s, float ang, float aki, bool ochiru = false, float k = 1)
        {
            var p = g.At(s); float a = ang * Mathf.Deg2Rad; var d = new Vector2(Mathf.Cos(a), Mathf.Sin(a)); var nn = new Vector2(-d.y, d.x); float h = Vector2.Dot(nn, p) + aki; var q = Oku(n, s, nn.x * h, nn.y * h, k, Quaternion.Euler(0, 0, ang)); if (ochiru) { q.u = Mono.U.Ochiru; q.v = (Vector3)(nn * Mathf.Sign(aki)) * 62; q.jiku = Vector3.forward; q.w = R(-40, 40); } return q;
        }
        /// <summary>かみ合う扉。着いた時のすきま = aki</summary>
        void Tobira(float s, float aki, float ang = 0, float haya = 11)
        {
            var p = g.At(s); var r = Quaternion.Euler(0, 0, ang); var up = (Vector2)(r * Vector3.up); float h = Vector2.Dot(up, p); var a = Oku("door", s, up.x * (h + aki / 2), up.y * (h + aki / 2), 1, r); a.u = Mono.U.Tobira; a.v = up * haya; var b = Oku("door", s, up.x * (h - aki / 2), up.y * (h - aki / 2), 1, r * Quaternion.Euler(0, 0, 180)); b.u = Mono.U.Tobira; b.v = -up * haya;
        }
        /// <summary>回る羽根。着いた時、道しるべが羽根と羽根のまん中にくる</summary>
        void Hane(float s, float w) { var p = g.At(s); float a = Mathf.Atan2(p.y, p.x) * Mathf.Rad2Deg; var q = Oku("fan", s, 0, 0, 1, Quaternion.Euler(0, 0, a + 60)); q.u = Mono.U.Ugoku; q.jiku = Vector3.forward; q.w = w; }
        void Wa(float s, float tilt, float ang, float k = 1) { var p = g.At(s); var q = Oku("wheel", s, p.x, p.y, k, Quaternion.Euler(0, 0, ang) * Quaternion.Euler(0, tilt, 0)); q.u = Mono.U.Ugoku; q.jiku = Quaternion.Euler(0, 0, ang) * Quaternion.Euler(0, tilt, 0) * Vector3.forward; q.w = 24; }
        void Gareki(float s, int n, float r0, float r1, string[] na, float k0, float k1, float naga = 60)
        {
            float a0 = R(0, 6.28f); for (int i = 0; i < n; i++) { float ss = s + R(-naga, naga), a = a0 + i * 6.2832f / n + R(-0.3f, 0.3f), r = R(r0, r1), k = R(k0, k1); var p = g.At(ss); var d = new Vector2(Mathf.Cos(a), Mathf.Sin(a)); var mo = Kata.M(na[(int)(rn.NextDouble() * na.Length * 0.999)]); float b = mo.maru > 0 ? k * 1.1f : mo.b.extents.magnitude * 0.62f * k; var q = Oku(mo.name, ss, p.x + d.x * (r + b), p.y + d.y * (r + b), k, UnityEngine.Random.rotationUniform); q.r = Quaternion.Euler(R(0, 360), R(0, 360), R(0, 360)); q.u = Mono.U.Ugoku; q.v = (Vector3)(d * R(2, 9)) + (Vector3)(new Vector2(-d.y, d.x) * R(-7, 7)); q.jiku = new Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalized; q.w = R(-50, 50); }
        }
        /// <summary>道を横切る、太い光。道しるべから aki だけ離れた所を通る</summary>
        void Kousen(float s, float ang, float aki, float futo, Color c) { var p = g.At(s); float a = ang * Mathf.Deg2Rad; var d = new Vector2(Mathf.Cos(a), Mathf.Sin(a)); var nn = new Vector2(-d.y, d.x); var o = p + nn * (aki + Mathf.Sign(aki) * futo); mono.Add(new Mono { s = s, x = o.x, y = o.y, r = Quaternion.Euler(0, 0, ang), u = Mono.U.Kousen, futo = futo, iro = c }); }
        Mono Kan(string n, float s, float x, float y, float k, float yaw = 0, float roll = 0, float pitch = 0) { var q = Oku(n, s, x, y, k, Quaternion.Euler(pitch, yaw + (n == "escort" || s < 9000 ? 180 : 0), roll)); var e = q.m.b.extents; q.han = e.z * k + 12; return q; }
        void Kata_(float s, Mesh me, Vector3 p, Quaternion r, Vector4 bend, bool kage)
        {
            var go = new GameObject("kata") { hideFlags = HideFlags.DontSave }; go.transform.SetParent(oya, false); go.transform.SetPositionAndRotation(p, r); go.AddComponent<MeshFilter>().sharedMesh = me; var rd = go.AddComponent<MeshRenderer>(); rd.sharedMaterial = mat; rd.shadowCastingMode = kage ? ShadowCastingMode.On : ShadowCastingMode.Off; if (bend != Vector4.zero) { mp.SetVector(BEND, bend); rd.SetPropertyBlock(mp); } go.SetActive(false); kata.Add(new KeyValuePair<float, GameObject>(s, go));
        }
        /// <summary>見える所だけを出す</summary>
        public void Dasu(float s, float time, float v)
        {
            float mae = kabe == Kabe.Tsuro ? 1300 : 2600; foreach (var q in kata) { bool on = q.Key > s - 220 && q.Key < s + mae; if (q.Value.activeSelf != on) q.Value.SetActive(on); }
            foreach (var q in mono) { bool on = q.s + q.han > s - 130 && q.s - q.han < s + (no == 2 ? 7000 : mae); q.on = on; if (q.go != null && q.go.activeSelf != on) q.go.SetActive(on); if (on) { q.Sugata((q.s - s) / Mathf.Max(60, v), time); if (q.tf != null) q.tf.SetPositionAndRotation(q.pos, q.rot); } }
        }
        public void Suteru() { foreach (var mf in oya.GetComponentsInChildren<MeshFilter>(true)) { if (mf.sharedMesh != null && mf.sharedMesh.name == "tani") Object.DestroyImmediate(mf.sharedMesh); } Object.DestroyImmediate(oya.gameObject); }

        // ---------- 谷の形 ----------
        public readonly List<Vector4> semai = new List<Vector4>();      // 細い所: 始まり・終わり・半分の幅, まん中の岩（x）
        public float Naka(float s) { return 16 * Ran.N(s * 0.0023f, 3.3f) * Mathf.Clamp01((s - 300) / 600); }
        public float Haba(float s, out float iwa) { float w = 50 + 13 * Ran.N(s * 0.0017f, 9.1f); iwa = 0; foreach (var q in semai) { float e = Mathf.Clamp01((s - q.x) / 260) * Mathf.Clamp01((q.y - s) / 260); e = e * e * (3 - 2 * e); w = Mathf.Lerp(w, q.z, e); if (q.w != 0) iwa = Mathf.Max(iwa, e); } return w; }
        public float Takasa(float s, float x)
        {
            float c = Naka(s), w = Haba(s, out float iwa), n = Ran.F(s * 0.016f, x * 0.02f + 40, 3); float u = Mathf.Abs(x - c) - w - n * 5, yuka = -36 + 4.5f * Ran.F(s * 0.021f, x * 0.027f, 3) + Mathf.Abs(x - c) * 0.06f; float H = 118 + 46 * Ran.N(s * 0.0031f, x > c ? 1.7f : 8.3f) + 24 * Ran.F(s * 0.009f, x * 0.004f, 3); float h = yuka;
            if (u > 0) { float t = 1 - Mathf.Exp(-u / 17); float dan = Mathf.Floor(t * 5 + n * 0.5f) / 5; h += H * Mathf.Lerp(t, dan, 0.38f) ; }
            if (iwa > 0) { float e = Mathf.Abs(x - c) / (15 + 5 * n); h = Mathf.Max(h, yuka + iwa * 92 * Mathf.Exp(-Mathf.Pow(e, 4)) * (0.85f + 0.2f * n)); }
            return h;
        }
        void TaniKata()
        {
            var X = new List<float>(); for (float x = -470; x < -130; x += 42) X.Add(x); for (float x = -130; x < -84; x += 9) X.Add(x); for (float x = -84; x <= 84; x += 4.2f) X.Add(x); for (float x = 93; x <= 130; x += 9) X.Add(x); for (float x = 172; x <= 470; x += 42) X.Add(x); int nx = X.Count, nz = 17; const float ds = 6; int total = (int)(m.Nagasa / 96); var ix = new int[(nx - 1) * (nz - 1) * 6]; int e = 0; for (int j = 0; j < nz - 1; j++) for (int i = 0; i < nx - 1; i++) { int a = j * nx + i; ix[e++] = a; ix[e++] = a + nx; ix[e++] = a + nx + 1; ix[e++] = a; ix[e++] = a + nx + 1; ix[e++] = a + 1; }
            for (int b = 0; b < total; b++)
            {
                float s0 = b * 96; var P = new Vector3[nx * (nz + 2)]; var o0 = m.p[b * 2]; for (int j = -1; j <= nz; j++) { float s = Mathf.Max(0, s0 + j * ds); m.At(s, out var o, out var r); for (int i = 0; i < nx; i++) P[(j + 1) * nx + i] = o + r * new Vector3(X[i], Takasa(s, X[i]), 0) - o0; }
                var v = new NativeArray<Ten>(nx * nz, Allocator.Temp); for (int j = 0; j < nz; j++) for (int i = 0; i < nx; i++)
                    {
                        int a = (j + 1) * nx + i; var dx = P[a + (i < nx - 1 ? 1 : 0)] - P[a - (i > 0 ? 1 : 0)]; var dz = P[a + nx] - P[a - nx]; var n = Vector3.Cross(dz, dx).normalized; float yy = n.y, t = Mathf.Clamp01((yy - 0.35f) / 0.5f), f = Ran.F((s0 + j * ds) * 0.01f, X[i] * 0.013f, 2) * 0.5f + 0.5f, ao = Mathf.Clamp01(0.55f + (P[a].y - m.p[b * 2].y + o0.y - o0.y + 36) / 130f); var c = Color.Lerp(new Color(0.46f, 0.31f, 0.34f), new Color(0.68f, 0.42f, 0.38f), t) * (0.8f + 0.35f * f); c.a = 2 / 255f; var c3 = (Color32)c; c3.a = 2; v[j * nx + i] = new Ten(P[a], n, ao, c3);
                    }
                Kata_(s0 + 48, Kata.Make("tani", v, ix), o0, Quaternion.identity, Vector4.zero, true);
            }
        }
        void TsuroKata(System.Func<float, int> shu) { for (int i = 0; i < m.k.Count && i * Michi.L < 8130; i++) Kata_(i * Michi.L + 24, Kata.M("tun" + shu(i * Michi.L)).mesh, m.p[i], m.q[i], new Vector4(m.k[i].x, m.k[i].y, 1, Ran.H(i, 3)), false); }
    }
}
