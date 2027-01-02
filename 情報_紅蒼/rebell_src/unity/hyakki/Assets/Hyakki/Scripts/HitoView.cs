using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Hyakki
{
    /// <summary>仮面の呪弓士。動きは Blender で付けた 12 種を、時刻を決めて当てる。ねらう向きへ、背骨を足して曲げる</summary>
    public sealed class HitoView
    {
        public static readonly Vector3 TATSU = new Vector3(0, 43.60f, 4.15f); public readonly Transform root; readonly Transform fbx, se, mune, atama, ya; readonly Animation an; readonly Dictionary<string, Renderer> r = new Dictionary<string, Renderer>(); readonly List<Material> mats = new List<Material>(); public string clip = "taiki"; string mae; public float t, rate = 1; float maeT, maze = 1, fuse; public float yaw, pitch, hiki; public bool nerau, kieru, fuseru; float nera; public Vector3 pos = TATSU; readonly Dictionary<string, bool> mawaru = new Dictionary<string, bool> { { "taiki", true }, { "genga", true }, { "aruki", true }, { "hashiri", true } }; public float iruT = 9;
        readonly List<(Transform b, Quaternion q, Vector3 p, Vector3 s)> hone = new List<(Transform, Quaternion, Vector3, Vector3)>();
        public HitoView()
        {
            root = new GameObject("hito") { hideFlags = HideFlags.DontSave }.transform; var g = Object.Instantiate(Resources.Load<GameObject>("hito"), root); g.hideFlags = HideFlags.DontSave; fbx = g.transform; an = g.GetComponent<Animation>(); if (an == null) an = g.GetComponentInChildren<Animation>(); Transform F(string n) { foreach (var x in g.GetComponentsInChildren<Transform>(true)) if (x.name == n) return x; return null; } se = F("背骨"); mune = F("胸"); atama = F("頭"); ya = F("矢"); foreach (var x in g.GetComponentsInChildren<Transform>(true)) if (x != g.transform && x.GetComponent<Renderer>() == null) hone.Add((x, x.localRotation, x.localPosition, x.localScale));
            if (an != null) { an.playAutomatically = false; foreach (AnimationState s in an) { s.wrapMode = WrapMode.ClampForever; s.enabled = false; } }
            Material Mt(string tex) { var m = Hako.Mat("Toon"); m.SetFloat("_Hito", 1); m.SetFloat("_Men", 0); m.SetColor("_Fuchi", new Color(0.80f, 0.62f, 1, 0.85f)); if (tex != null) m.SetTexture("_MainTex", Resources.Load<Texture2D>(tex)); mats.Add(m); return m; } var tan = Mt(null); var hikari = Mt(null); hikari.SetFloat("_Sen", 0); hikari.SetFloat("_Akari", 1.7f); var A = new Dictionary<string, Material[]> { { "karada", new[] { tan, Mt("t_mask"), Mt("t_fuku"), Mt("t_kami") } }, { "yumi", new[] { tan } }, { "ya", new[] { tan, tan, tan } }, { "fuda", new[] { Mt("t_fuda") } }, { "hikari", new[] { hikari } } };
            foreach (var x in g.GetComponentsInChildren<Renderer>(true)) { r[x.name] = x; if (A.TryGetValue(x.name, out var a)) { var q = new Material[x.sharedMaterials.Length]; for (int i = 0; i < q.Length; i++) q[i] = a[Mathf.Min(i, a.Length - 1)]; x.sharedMaterials = q; } x.shadowCastingMode = ShadowCastingMode.On; x.receiveShadows = true; if (x is SkinnedMeshRenderer s) { s.updateWhenOffscreen = true; s.quality = SkinQuality.Bone4; } }
        }
        public Vector3 Mune { get { return pos + Vector3.up * (fuseru ? 0.5f : 1.35f); } }
        readonly Dictionary<string, AnimationState> ug = new Dictionary<string, AnimationState>(); /// <summary>動きを名で引く（書き出しで「骨組み|名」になる物もある）</summary>
        AnimationState Ugoki(string c) { if (an == null) return null; if (!ug.TryGetValue(c, out var s)) { foreach (AnimationState x in an) if (x.name == c || x.name.EndsWith("|" + c)) { s = x; break; } ug[c] = s; } return s; }
        public string Ichiran { get { var b = ""; if (an != null) foreach (AnimationState s in an) b += s.name + ":" + s.length.ToString("0.00") + " "; return b; } }
        public void Play(string c, bool again = false, float from = 0) { if (clip == c && !again) return; mae = clip; maeT = t; clip = c; t = from; maze = 0; }
        public float Nagasa(string c) { var s = an != null ? Ugoki(c) : null; return s != null ? s.length : 1; }
        public bool Owari { get { return t >= Nagasa(clip); } }
        float Toki(string c, float x) { float n = Nagasa(c); return mawaru.ContainsKey(c) ? Mathf.Repeat(x, n) : Mathf.Min(x, n); }
        public void Mise(string n, bool on) { if (r.TryGetValue(n, out var x) && x.enabled != on) x.enabled = on; }
        public void Step(float dt)
        {
            t += dt * rate; maeT += dt; maze = Mathf.Min(1, maze + dt / 0.22f); nera = Mathf.MoveTowards(nera, nerau ? 1 : 0, dt * 5); fuse = Mathf.MoveTowards(fuse, fuseru ? 1 : 0, dt * 6); iruT += dt; if (an != null)
            {
                foreach (AnimationState s in an) { s.enabled = false; s.weight = 0; } for (int i = 0; i < hone.Count; i++) { hone[i].b.localRotation = hone[i].q; hone[i].b.localPosition = hone[i].p; hone[i].b.localScale = hone[i].s; } float w = mae == null || mae == clip ? 1 : Mathf.SmoothStep(0, 1, maze); void On(string c, float time, float k) { var s = Ugoki(c); if (s == null || k <= 0) return; s.enabled = true; s.weight += k; s.time = time; } On(clip, Toki(clip, clip == "hiku" ? hiki * Nagasa("hiku") : t), w); if (mae != null && mae != clip) On(mae, Toki(mae, mae == "hiku" ? Nagasa("hiku") * hiki : maeT), 1 - w); an.Sample();
            }
            root.localPosition = pos + Vector3.down * 0.62f * fuse; root.localRotation = Quaternion.Euler(0, yaw, 0); var R = root.right; if (se != null && nera > 0) { float p = pitch * nera; se.Rotate(R, p * 0.55f, Space.World); if (mune != null) mune.Rotate(R, p * 0.45f, Space.World); } if (fuse > 0 && se != null) se.Rotate(R, 55 * fuse, Space.World);
            bool kage = !kieru; Mise("karada", kage); Mise("yumi", kage); Mise("ya", kage && (clip == "hiku" || clip == "genga" || clip == "iru" && t < 0.27f || clip == "issen" && t < 1.0f)); Mise("fuda", kage && (clip == "fuda" || clip == "eisho" || clip == "genga")); Mise("hikari", kage && (clip == "issen" || clip == "eisho"));
        }
        public Vector3 Yaku { get { return ya != null ? ya.position : Mune; } } public Vector3 Atama { get { return atama != null ? atama.position : pos + Vector3.up * 1.6f; } }
        public Quaternion Muki { get { return root.localRotation; } } public void Hikaru(Color c) { foreach (var m in mats) m.SetColor("_Flash", c); }
    }
}
