using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Tsuru
{
    /// <summary>場所の見た目。Python で作った形を読み、かたまりごとに置く。扉などは prop として動かす</summary>
    public sealed class StageView
    {
        sealed class Prop { public string id, kind; public Transform tr; public Vector3 pivot, axis; public float amt, now, to, speed, sway, phase, start, speed0; public MeshRenderer mr; public bool hide; }
        readonly Shader shader; readonly Texture2D atlas; readonly Material[] mats = new Material[6]; GameObject root; readonly List<Mesh> meshes = new List<Mesh>(); readonly Dictionary<string, List<Prop>> props = new Dictionary<string, List<Prop>>(); readonly List<Prop> all = new List<Prop>(); public Js head; Vector4[] lampP = new Vector4[0], lampC = new Vector4[0]; Prop[] lampOn = new Prop[0]; Vector4[] lamp0 = new Vector4[0]; readonly Vector4[] P = new Vector4[6], C = new Vector4[6]; readonly int[] pick = new int[6]; float[] probe; int pw, ph; float px0, pz0, pc; float time; readonly MaterialPropertyBlock own = new MaterialPropertyBlock(); public float lampK = 1, burn; float burnTo, burnV, lampTo = 1; public Vector4 flash, flashC; float flashT; Color fog, low, sky; float shK = 1;
        public StageView(Shader s, Texture2D atlas) { shader = s; this.atlas = atlas; for (int i = 0; i < mats.Length; i++) { mats[i] = new Material(s) { hideFlags = HideFlags.HideAndDontSave }; mats[i].SetTexture("_Atlas", atlas); mats[i].SetFloat("_Mode", i); mats[i].SetFloat("_Cull", i == 4 || i == 5 ? 0 : 2); } mats[5].SetFloat("_Mode", 0); }
        static Color Col(Js a, float d = 0) { return a.Count >= 3 ? new Color(a[0].Num, a[1].Num, a[2].Num, a.Count > 3 ? a[3].Num : 1) : new Color(d, d, d, 1); }

        public void Load(Pack p)
        {
            Clear(); head = p.head; root = new GameObject("Stage"); var vp = p.F("vp"); var vn = p.B("vn"); var vu = p.F("vu"); var va = p.B("va"); var vl = p.B("vl"); var ix = p.I("ix"); var ch = head["chunks"]; for (int i = 0; i < ch.Count; i++) { var c = ch[i]; Make("chunk" + i, root.transform, c, vp, vn, vu, va, vl, ix, Vector3.zero); }
            var pr = head["props"]; for (int i = 0; i < pr.Count; i++)
            {
                var c = pr[i]; var piv = c["pivot"].V; var q = new Prop { id = c.S("id"), kind = c.S("kind"), pivot = new Vector3(piv.x, piv.y, piv.z), axis = U(c["axis"].V), amt = c.F("amt"), speed = c.F("speed", 1.4f), sway = c.F("sway"), phase = i * 1.7f, now = c.F("start"), to = c.F("start"), start = c.F("start"), speed0 = c.F("speed", 1.4f) }; var go = Make(q.id, root.transform, c, vp, vn, vu, va, vl, ix, q.pivot); q.tr = go.transform; q.mr = go.GetComponent<MeshRenderer>(); if (!props.TryGetValue(q.id, out var L)) props[q.id] = L = new List<Prop>(); L.Add(q); all.Add(q); Put(q);
            }
            var la = head["lamps"]; lampP = new Vector4[la.Count]; lampC = new Vector4[la.Count]; lampOn = new Prop[la.Count]; lamp0 = new Vector4[la.Count]; for (int i = 0; i < la.Count; i++) { var l = la[i]; lampP[i] = new Vector4(l[0].Num, l[1].Num, l[2].Num, l[6].Num); lampC[i] = new Vector4(l[3].Num, l[4].Num, l[5].Num, 0); lamp0[i] = lampP[i]; if (l.Count > 7 && props.TryGetValue(l[7].Str, out var on)) { lampOn[i] = on[0]; own.SetFloat("_Own", 1); on[0].mr.SetPropertyBlock(own); } }
            boatOn = sunOn = null; boat0 = boatR = Vector4.zero; sunR = 0; { var bo = head["boat"]; if (bo.F("hl") > 0) { float by = bo.F("yaw") * Mathf.Deg2Rad; boat0 = new Vector4(bo.F("x"), bo.F("z"), Mathf.Cos(by), Mathf.Sin(by)); boatR = new Vector4(bo.F("hw"), bo.F("hl"), bo.F("top"), 1); if (props.TryGetValue(bo.S("on"), out var bl)) boatOn = bl[0]; } var su = head["sun"]; if (su.F("r") > 0) { sunR = su.F("r"); sunP = U(su["p"].V); sunC = Col(su["c"]); if (props.TryGetValue(su.S("on"), out var sl)) sunOn = sl[0]; } }
            var g = head["probe"]; pw = g.I("w"); ph = g.I("h"); px0 = g.F("x0"); pz0 = g.F("z0"); pc = g.F("cell", 1); probe = p.F("pr"); var f = head["fog"]; fog = Col(f["c"]); low = Col(f["low"]); sky = Col(head["sky"], 1); Shader.SetGlobalVector("_NightFog", new Vector4(fog.r, fog.g, fog.b, f.F("k", 0.02f))); Shader.SetGlobalVector("_NightLow", new Vector4(low.r, low.g, low.b, f.F("lowK", 0))); set = new Vector4(f.F("from", 6), f.F("lowY", 0), f.F("lowH", 0.6f), 0); Shader.SetGlobalVector("_StageTint", Vector4.one); burn = burnTo = 0; lampK = lampTo = 1;
            fogK = f.F("k", 0.02f); lowK = f.F("lowK", 0); dawn = dawnTo = 1; lampV = 1.2f; heroN = Color.white; { var q = head["dawn"]; hasDawn = q != null && q["fog"] != null && q["fog"].Count >= 3; if (hasDawn) { d0fog = Col(q["fog"]); d0low = Col(q["low"]); d0sky = Col(q["sky"], 1); d0tint = Col(q["tint"], 1); d0hero = Col(q["hero"], 1); d0rim = Col(q["rim"], 1); } } var k = head["look"]; Look.light = U(k["light"].V).normalized; Look.rim = rimN = Col(k["rim"]); Look.rim2 = Col(k["rim2"]); Look.rimK = k.F("rimK", 0.75f); Look.rimK2 = k.F("rimK2", 0.3f); Look.glow = k.F("glow", 0.45f); Look.threshold = k.F("threshold", 0.95f); Look.vignette = k.F("vignette", 0.16f); Look.saturation = k.F("saturation", 1); shK = k.F("shadow", 1);
        }
        Vector4 boat0, boatR; Prop boatOn, sunOn; Vector3 sunP; float sunR; Color sunC;      // 水にうつる舟と、のぼる日
        Vector4 set; public Color Fog { get { return fogN; } } public float MistK { get { return hasDawn ? Mathf.Lerp(1.5f, 0.28f, Mathf.Clamp01(dawn * 1.4f)) : 1.5f; } }
        // ---- 夜から朝へ（head の dawn に、0 のときの色を書く。1 が焼きつけたままの色） ----
        public float dawn = 1; float dawnTo = 1, dawnV = 0.2f, lampV = 1.2f, fogK, lowK; Color fogN, skyN, d0fog, d0low, d0sky, d0tint, d0hero, d0rim; bool hasDawn; Color rimN, heroN = Color.white;
        void Dawn() { float k = dawn; fogN = hasDawn ? Color.Lerp(d0fog, fog, k) : fog; skyN = hasDawn ? Color.Lerp(d0sky, sky, k) : sky; if (!hasDawn) return; var l = Color.Lerp(d0low, low, k); var t = Color.Lerp(d0tint, Color.white, k); heroN = Color.Lerp(d0hero, Color.white, k); Shader.SetGlobalVector("_NightFog", new Vector4(fogN.r, fogN.g, fogN.b, fogK)); Shader.SetGlobalVector("_NightLow", new Vector4(l.r, l.g, l.b, lowK)); Shader.SetGlobalVector("_StageTint", new Vector4(t.r, t.g, t.b, 1)); Look.rim = Color.Lerp(d0rim, rimN, k); }
        static Vector3 U(V3 v) { return new Vector3(v.x, v.y, v.z); }
        GameObject Make(string name, Transform parent, Js c, float[] vp, byte[] vn, float[] vu, byte[] va, byte[] vl, int[] ix, Vector3 pivot)
        {
            int v0 = c["v"][0].Int, nv = c["v"][1].Int, i0 = c["i"][0].Int, ni = c["i"][1].Int, mode = c.I("m"); var P = new Vector3[nv]; var N = new Vector3[nv]; var T = new Vector2[nv]; var A = new Color32[nv]; var L = new Vector4[nv]; for (int i = 0; i < nv; i++) { int j = v0 + i; P[i] = new Vector3(vp[j * 3], vp[j * 3 + 1], vp[j * 3 + 2]) - pivot; N[i] = new Vector3((sbyte)vn[j * 4], (sbyte)vn[j * 4 + 1], (sbyte)vn[j * 4 + 2]) / 127f; T[i] = new Vector2(vu[j * 2], vu[j * 2 + 1]); A[i] = new Color32(va[j * 4], va[j * 4 + 1], va[j * 4 + 2], va[j * 4 + 3]); L[i] = new Vector4(vl[j * 4], vl[j * 4 + 1], vl[j * 4 + 2], vl[j * 4 + 3]) / 255f; }
            var I = new int[ni]; for (int i = 0; i < ni; i++) I[i] = ix[i0 + i] - v0; var m = new Mesh { name = name, hideFlags = HideFlags.DontSave, indexFormat = nv > 65000 ? IndexFormat.UInt32 : IndexFormat.UInt16 }; m.SetVertices(P); m.SetNormals(N); m.SetUVs(0, T); m.SetColors(A); m.SetUVs(1, L); m.SetTriangles(I, 0, true); m.UploadMeshData(true); meshes.Add(m); var go = new GameObject(name); go.transform.SetParent(parent, false); go.transform.localPosition = pivot; go.AddComponent<MeshFilter>().sharedMesh = m; var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = mats[mode]; r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = LightProbeUsage.Off; r.reflectionProbeUsage = ReflectionProbeUsage.Off; return go;
        }
        void Clear() { if (root != null) Object.Destroy(root); foreach (var m in meshes) Object.Destroy(m); meshes.Clear(); props.Clear(); all.Clear(); root = null; }

        public Transform Find(string id) { return props.TryGetValue(id, out var L) ? L[0].tr : null; }
        /// <summary>札の結界：閉じている所だけ、しめ縄と紙の面を出す</summary>
        public void Bars(Field f) { foreach (var b in f.bars) if (props.TryGetValue("bar_" + b.id, out var L)) foreach (var q in L) q.mr.enabled = b.on; }

        /// <summary>手に持つ物（櫂など）：もとの場所へ、もどす</summary>
        public void Rest(string id) { if (props.TryGetValue(id, out var L)) foreach (var q in L) q.tr.SetLocalPositionAndRotation(q.pivot, Quaternion.identity); }
        /// <summary>扉などの形を変える。state = open / shut / 数（0〜1） / hide / show</summary>
        public void Set(string id, string state, float speed)
        {
            if (id == "lamps") { lampTo = state == "reset" ? 1 : Num(state); lampV = speed > 0 ? speed : 1.2f; if (speed < 0) lampK = lampTo; return; } if (id == "burn") { burnTo = state == "reset" ? 0 : Num(state); burnV = speed > 0 ? speed : 0.25f; if (speed < 0) burn = burnTo; return; } if (id == "dawn") { dawnTo = state == "reset" ? 1 : Num(state); dawnV = speed > 0 ? speed : 0.2f; if (speed < 0) dawn = dawnTo; return; } if (!props.TryGetValue(id, out var L)) return; foreach (var q in L) { if (state == "reset") { q.to = q.now = q.start; q.speed = q.speed0; q.mr.enabled = true; Put(q); continue; } if (state == "hide" || state == "show") { q.mr.enabled = state == "show"; continue; } q.to = Num(state); if (speed > 0) q.speed = speed; else if (speed < 0) { q.now = q.to; Put(q); } }
        }
        static float Num(string s) { if (s == "open" || s == "on") return 1; if (s == "shut" || s == "off") return 0; return float.TryParse(s, System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out var v) ? v : 0; }
        void Put(Prop q) { float k = q.now; k = k * k * (3 - 2 * k); float s = q.sway > 0 ? (Mathf.Sin(time * 1.1f + q.phase) + 0.4f * Mathf.Sin(time * 2.7f + q.phase * 2)) * q.sway : 0; if (q.kind == "slide") q.tr.localPosition = q.pivot + q.axis * (q.amt * k); else if (q.kind == "turn") q.tr.localRotation = Quaternion.AngleAxis(q.amt * k + s, q.axis); else if (q.kind == "fall") { q.tr.localRotation = Quaternion.AngleAxis(q.amt * k, q.axis); q.tr.localPosition = q.pivot + Vector3.up * (-0.02f * k); } else if (q.sway > 0) q.tr.localRotation = Quaternion.AngleAxis(s, q.axis.sqrMagnitude > 0 ? q.axis : Vector3.forward); }

        /// <summary>dt は、ゆれ・灯のちらつき用（いつも進む）。live は、扉や舟など、遊びが止まれば止まる物</summary>
        public void Tick(float dt, float live, Vector3 hero, Vector3 eye)
        {
            time += dt; foreach (var q in all) { if (q.now != q.to) q.now = Mathf.MoveTowards(q.now, q.to, live * q.speed); else if (q.sway <= 0) continue; Put(q); }
            lampK = Mathf.MoveTowards(lampK, lampTo, live * lampV); burn = Mathf.MoveTowards(burn, burnTo, live * burnV); dawn = Mathf.MoveTowards(dawn, dawnTo, live * dawnV); Dawn(); Shader.SetGlobalVector("_StageBurn", new Vector4(burn, 0, time, 0)); Shader.SetGlobalVector("_NightSet", new Vector4(set.x, set.y, set.z, time)); Shader.SetGlobalVector("_NightSky", new Vector4(skyN.r, skyN.g, skyN.b, lampK)); flashT = Mathf.Max(0, flashT - dt * 4);
            var bp = boat0; if (boatOn != null) { var d = boatOn.tr.localPosition - boatOn.pivot; bp.x += d.x; bp.y += d.z; } Shader.SetGlobalVector("_Boat", bp); Shader.SetGlobalVector("_BoatR", boatR);
            { float k = 0; var d = Vector3.forward; if (sunR > 0) { var sp = sunP + (sunOn != null ? sunOn.tr.localPosition - sunOn.pivot : Vector3.zero); d = (sp - eye).normalized; k = Mathf.Clamp01((sp.y + sunR * 0.9f) / (sunR * 1.6f)); k = k * k * (3 - 2 * k); } Shader.SetGlobalVector("_Sun", new Vector4(d.x, d.y, d.z, k)); Shader.SetGlobalVector("_SunC", new Vector4(sunC.r, sunC.g, sunC.b, 0)); }
            // 主人公に近い灯を 5 つ、技の光を 1 つ
            for (int i = 0; i < lampP.Length; i++) if (lampOn[i] != null) { var d = lampOn[i].tr.localPosition - lampOn[i].pivot; lampP[i] = lamp0[i] + new Vector4(d.x, d.y, d.z, 0); }     // 舟の灯は、舟といっしょに動く
            var c = Vector3.Lerp(hero, eye, 0.25f); for (int k = 0; k < 6; k++) { P[k] = new Vector4(0, -99, 0, 0.01f); C[k] = Vector4.zero; pick[k] = -1; } for (int k = 0; k < 5; k++) { float best = 1e9f; int b = -1; for (int i = 0; i < lampP.Length; i++) { bool used = false; for (int j = 0; j < k; j++) if (pick[j] == i) used = true; if (used) continue; float d = (new Vector3(lampP[i].x, lampP[i].y, lampP[i].z) - c).sqrMagnitude; if (d < best) { best = d; b = i; } } if (b < 0) break; pick[k] = b; float fade = Mathf.Clamp01(2.2f - Mathf.Sqrt(best) / 9); float fl = 0.94f + 0.06f * Mathf.Sin(time * 8.3f + b * 2.1f) * Mathf.Sin(time * 5.1f + b); P[k] = lampP[b]; C[k] = lampC[b] * (fade * (lampOn[b] != null ? 1 : lampK) * fl); }
            if (flashT > 0) { P[5] = flash; C[5] = flashC * (flashT * flashT); } Shader.SetGlobalVectorArray("_LampP", P); Shader.SetGlobalVectorArray("_LampC", C);
        }
        public void Flash(Vector3 p, Color c, float r) { flash = new Vector4(p.x, p.y, p.z, r); flashC = c; flashT = 1; }
        /// <summary>その場所の明るさ（人と霊の色に使う）</summary>
        public Color Probe(Vector3 p) { if (probe == null || pw == 0) return Color.white; float u = Mathf.Clamp((p.x - px0) / pc, 0, pw - 1.001f), v = Mathf.Clamp((p.z - pz0) / pc, 0, ph - 1.001f); int i = (int)u, j = (int)v; float a = u - i, b = v - j; Vector3 G(int x, int y) { int k = (y * pw + x) * 3; return new Vector3(probe[k], probe[k + 1], probe[k + 2]); } var c = Vector3.Lerp(Vector3.Lerp(G(i, j), G(i + 1, j), a), Vector3.Lerp(G(i, j + 1), G(i + 1, j + 1), a), b); return new Color(c.x * heroN.r, c.y * heroN.g, c.z * heroN.b, 1); }
    }
}
