using UnityEngine;
using UnityEngine.Rendering;

namespace Kaeri
{
    /// <summary>
    /// 道の上の物。「船が着くまでの時間 τ」で、場所と向きが決まる（どの速さで来ても、着いた瞬間の形は同じ。だから、いつでも抜けられる）
    /// </summary>
    public sealed class Mono
    {
        public enum U { Tomaru, Ugoku, Ochiru, Tobira, Kousen }
        public Model m; public float s, x, y, k = 1; public Quaternion r = Quaternion.identity; public U u; public Vector3 v, jiku; public float w, han, bouT = 1.0f, futo = 5; public float yure; public bool atari = true, kage = true, kazari;
        public GameObject go; public Transform tf; public Vector3 pos; public Quaternion rot = Quaternion.identity; public float min = 99, mae = 99, haveT; public bool sumi; public Color iro; public bool on; public Michi michi; Vector3 o; Quaternion q; bool ko;

        /// <summary>τ 秒前の姿にする</summary>
        public void Sugata(float t, float time)
        {
            if (!ko) { michi.At(s, out o, out q); ko = true; } var p = new Vector3(x, y, 0); var a = r; switch (u)
            {
                case U.Ugoku: p += v * t; if (w != 0) a = Quaternion.AngleAxis(w * t, jiku) * a; break;
                case U.Ochiru: { float e = Mathf.Max(0, t - 0.42f); p += v * Mathf.Min(1.2f, e); if (w != 0) a = Quaternion.AngleAxis(w * Mathf.Min(1.2f, e), jiku) * a; break; }
                case U.Tobira: p += v * Mathf.Clamp(t - 0.25f, 0, 1.6f); break;
                case U.Tomaru: if (w != 0) a = Quaternion.AngleAxis(w * time, jiku) * a; break;
            }
            pos = o + q * p; rot = q * a;
        }
        public float Nagasa { get { return han; } }
        /// <summary>世界の点から、この物の表面までの距離</summary>
        public float Kyori(Vector3 p)
        {
            if (u == U.Kousen) { var d = rot * Vector3.right; var e = p - pos; e -= d * Vector3.Dot(e, d); return e.magnitude - futo; }
            var l = Quaternion.Inverse(rot) * (p - pos) / k; if (m.maru > 0) return (l.magnitude - m.maru) * k; return m.sdf != null ? m.sdf.At(l) * k : 99;
        }
        public Vector3 Muki(Vector3 p) { const float e = 1.2f; float c = Kyori(p); return new Vector3(Kyori(p + Vector3.right * e) - c, Kyori(p + Vector3.up * e) - c, Kyori(p + Vector3.forward * e) - c).normalized; }

        public void Tsukuru(Transform oya, Material mat)
        {
            if (m == null || m.mesh == null) return; go = new GameObject(m.name) { hideFlags = HideFlags.DontSave }; tf = go.transform; tf.SetParent(oya, false); go.AddComponent<MeshFilter>().sharedMesh = m.mesh; var rd = go.AddComponent<MeshRenderer>(); rd.sharedMaterial = mat; rd.shadowCastingMode = kage ? ShadowCastingMode.On : ShadowCastingMode.Off; tf.localScale = Vector3.one * k; go.SetActive(false);
        }
    }

    /// <summary>台本の合図</summary>
    public struct Koto { public float s; public string k, t; public float a, b, c; }
    public sealed class Tomoshibi { public float s; public Vector2 p; public bool totta; public Vector3 w; }

    /// <summary>追っ手の小さな機体。船の前へ出て、うしろ向きに撃つ</summary>
    public sealed class Teki { public float d, x, y, tx, ty, td, vx, vy, t, utsuT = -1, roll, shinu = -1; public Vector2 nerai; public int tama; public Transform tf; public Vector3 pos, mae; public bool kaeru; public float n; }

    public sealed class Dan
    {
        public float d, x, y, vx, vy, vd, t, life; public bool kaesu, shinda, sureta; public Teki to; public Vector3 pos; public readonly Vector3[] ato = new Vector3[26]; public int an; public float atoT; public Transform tf;
    }

    /// <summary>道にそった太い光（前ぶれ → 発射）</summary>
    public sealed class Nagare { public float t, mae, hi, r; public Vector2 p; public bool ou, utta, atatta; public Color c; }
}
