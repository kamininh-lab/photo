using System;
using System.Collections.Generic;
using UnityEngine;

namespace Hyakki
{
    /// <summary>段の中身：魔物の来かたと、場面（せりふ）</summary>
    public sealed partial class Game
    {
        struct Machi { public float t; public Shu s; public float x, z, v, y; } readonly List<Machi> machi = new List<Machi>(); readonly List<(float t, Action a)> koto = new List<(float, Action)>(); float sekaiT; bool owaru;
        void De(float t, Shu s, float x, float z = 410, float v = 0, float y = 0) { if (v == 0) v = s == Shu.Oni ? 7.2f : s == Shu.Okami ? 15.5f : s == Shu.Tori ? 15 : s == Shu.Iwa ? 5.0f : 2.4f; machi.Add(new Machi { t = t, s = s, x = x, z = z, v = v, y = y }); }
        public int Nokori { get { int n = machi.Count; foreach (var m in ma) if (m.ikiteru && m.shu != Shu.Hidama) n++; return n; } }

        void Kumu(int d)
        {
            sekaiT = 0; owaru = false; machi.Clear(); koto.Clear(); hakiT = false; switch (d)
            {
                case 0: Cut(Hajimari(), () => { Dan(1); }); return;
                case 1:
                    De(0, Shu.Oni, 0, 330); for (int i = 0; i < 3; i++) De(9, Shu.Oni, -26, 372 + i * 15); for (int i = 0; i < 4; i++) De(26, Shu.Oni, -39 + i * 26, 385 + (i % 2) * 14); for (int i = 0; i < 5; i++) De(46, Shu.Oni, 20 + (i % 2) * 13, 355 + i * 13);
                    koto.Add((0.5f, () => Te("長く押して引きしぼり、はなす。矢は、飛んでいる間も曲げられる"))); koto.Add((9.5f, () => { Iu("軽口", "並んで来るんだ。お行儀がいいねぇ。"); Te("紅く光る急所を射ぬけば、矢は止まらない。一本で、何体も"); })); koto.Add((26.5f, () => Te("横にならんだ列は、矢を曲げて縫う"))); break;
                case 2:
                    for (int i = 0; i < 4; i++) De(0, Shu.Tori, -40 + i * 15, 430 + i * 12, 0, 62 + i * 4); for (int i = 0; i < 3; i++) De(14, Shu.Oni, 36, 372 + i * 15); for (int i = 0; i < 6; i++) De(26, Shu.Tori, 60 - i * 12, 440 + (i % 3) * 16, 0, 78 + (i % 2) * 14); for (int i = 0; i < 4; i++) De(42, Shu.Oni, -45 + i * 12, 380); for (int i = 0; i < 4; i++) De(46, Shu.Tori, -70 + i * 46, 450, 17, 70);
                    koto.Add((0.5f, () => Te("影鳥の急所は、腹。下からでも、まわりこんでもいい"))); break;
                case 3:
                    De(0, Shu.Iwa, 0, 345); De(20, Shu.Oni, -40, 380); De(20, Shu.Oni, -30, 394); De(20, Shu.Oni, -20, 408); De(30, Shu.Iwa, 34, 390, 5.4f); De(34, Shu.Iwa, -34, 400, 5.4f); De(44, Shu.Tori, -30, 450, 0, 70); De(44, Shu.Tori, 0, 456, 0, 80); De(44, Shu.Tori, 30, 450, 0, 70);
                    koto.Add((0.5f, () => Te("前は、どこも堅い。急所は背中。追いこして、矢をまわりこませろ"))); break;
                case 4:
                    De(0, Shu.Cho, -18, 300, 0, 26); De(0, Shu.Cho, 24, 310, 0, 34); De(20, Shu.Oni, -10, 380); De(20, Shu.Oni, 4, 394); De(20, Shu.Oni, 18, 380); De(30, Shu.Cho, -42, 320, 0, 40); De(33, Shu.Cho, 0, 330, 0, 52); De(36, Shu.Cho, 42, 320, 0, 40); De(44, Shu.Oni, 40, 372); De(44, Shu.Oni, 40, 387); De(44, Shu.Oni, 40, 402);
                    koto.Add((0.5f, () => Te("提灯は、口を開けている間だけ、急所が見える"))); break;
                case 5:
                    gauge = Mathf.Max(gauge, 100); for (int i = 0; i < 5; i++) De(0, Shu.Oni, -44 + i * 22, 372 + (i % 2) * 14); for (int i = 0; i < 4; i++) De(4, Shu.Okami, -60 + i * 40, 415); for (int i = 0; i < 4; i++) De(22, Shu.Tori, -48 + i * 32, 440, 0, 68 + (i % 2) * 12); for (int i = 0; i < 4; i++) De(28, Shu.Oni, 48, 362 + i * 14); De(34, Shu.Iwa, -24, 395); De(40, Shu.Cho, 12, 320, 0, 44); for (int i = 0; i < 6; i++) De(50, Shu.Okami, -55 + i * 22, 410 + (i % 2) * 12, 14); De(60, Shu.Cho, -40, 310, 0, 36); for (int i = 0; i < 6; i++) De(64, Shu.Oni, -40 + i * 16, 380 + (i % 3) * 12); for (int i = 0; i < 4; i++) De(68, Shu.Tori, 54 - i * 36, 450, 0, 76);
                    koto.Add((3.5f, () => { Iu("挑発", "とっておきを見せよう。誰にも内緒だよ？"); Ev("issenTe"); })); break;
                case 6: Cut(NushiDeru(), () => { Mode(Mo.Ute, 0.6f); Te("振りあげた手の、てのひらを射ぬけ"); }); return;
                case 7: HaraHajime(0); return;
                case 8: EndCut(); return;
            }
            Cut(DanCut(d), () => Mode(Mo.Ute, 0.55f));
        }
        void Sekai(float dt)
        {
            if (mo == Mo.Make && moT > 3) return; danT += dt; bool asobi = mo != Mo.Cut || dan == 6; for (int i = ma.Count - 1; i >= 0; i--) { var m = ma[i]; m.Step(dt); if (m.Owari || m.agatta) { m.Kesu(); ma.RemoveAt(i); mato.Remove(m); } } if (nushi != null) nushi.Step(dt); if (mo == Mo.Make || dan < 1 || dan > 6) return; if (dan == 6 && nushi == null) return; if (owaru) return;
            sekaiT += dt; bool kara = true; foreach (var m in ma) if (m.ikiteru) kara = false; if (kara && machi.Count > 0 && mo == Mo.Ute) { float a = 1e9f; foreach (var q in machi) a = Mathf.Min(a, q.t); if (a > sekaiT + 1.2f) sekaiT = a - 1.2f; }
            for (int i = 0; i < machi.Count; i++) { var q = machi[i]; if (sekaiT < q.t) continue; machi.RemoveAt(i--); var p = new Vector3(q.x, q.y, q.z); var m = new Mamono(this, q.s, p, q.v * Haya); m.hito = q.s == Shu.Tori ? new Vector3(q.x * 0.3f, 24, 128) : q.s == Shu.Cho ? new Vector3(q.x * 0.7f, q.y, 205) : new Vector3(q.x * 0.55f, 0, 158); ma.Add(m); mato.Add(m); if (q.s != Shu.Tori && q.s != Shu.Cho) { ke.Hamon(p, 0.8f); Oto("deru", p); } else Oto("habataki", p); }
            for (int i = 0; i < koto.Count; i++) if (sekaiT >= koto[i].t) { var a = koto[i].a; koto.RemoveAt(i--); a(); }
            if (dan == 6) { if (nushi != null && nushi.dan < 3 && machi.Count == 0 && mo == Mo.Ute) { nukeT -= dt; if (nukeT < 0) { nukeT = 24 * Kankaku; float s = M.R() < 0.5f ? -1 : 1; if (nushi.dan == 1) for (int i = 0; i < 3; i++) De(sekaiT + i * 0.4f, Shu.Tori, s * (30 + i * 14), 380, 0, 60 + i * 8); else for (int i = 0; i < 3; i++) De(sekaiT + i * 0.5f, Shu.Okami, s * (26 + i * 12), 372, 12); } } return; }
            if (kara && machi.Count == 0 && mo == Mo.Ute && !hiiteru) { owaru = true; Ev("danOwari", dan); int n = dan + 1; Cut(new List<Shot> { S(1.5f, V(1.7f, 45.1f, 7.6f), V(0, 45.0f, 4.1f), V(1.4f, 45.1f, 7.3f), V(0, 45.0f, 4.1f), 42, "taiki", "通常", OWA[dan]) }, () => Dan(n)); }
        }
        float nukeT = 18; static readonly string[] OWA = { "", "はい、ひと列おしまい。", "空の掃除も、楽じゃないね。", "背中には、気をつけないとね。お互いに。", "ごちそうさま。火かげん、上手だったよ。", "……おや。静かだね。静かすぎる。" };
        static Vector3 V(float x, float y, float z) { return new Vector3(x, y, z); }

        // ---------- 場面 ----------
        public sealed class Shot { public float s; public Vector3 e0, a0, e1, a1; public float f0, f1; public string clip, kao, t; public Action hajime, naka; } List<Shot> cut; int cutI; float cutT; Action cutAto; Transform suna;
        static Shot S(float s, Vector3 e0, Vector3 a0, Vector3 e1, Vector3 a1, float f, string clip, string kao, string t, Action h = null, float f1 = 0) { return new Shot { s = s, e0 = e0, a0 = a0, e1 = e1, a1 = a1, f0 = f, f1 = f1 > 0 ? f1 : f, clip = clip, kao = kao, t = t, hajime = h }; }
        void Cut(List<Shot> L, Action ato) { cut = L; cutI = -1; cutAto = ato; hiiteru = false; hito.nerau = false; hito.kieru = false; Mode(Mo.Cut, 0.01f); trT = 1; Tsugi(); }
        void Tsugi() { cutI++; cutT = 0; if (cutI >= cut.Count) { CutOwari(); return; } var s = cut[cutI]; if (s.hajime != null) s.hajime(); if (s.clip != null) hito.Play(s.clip, true); if (s.t != null) Iu(s.kao, s.t, Mathf.Max(s.s, 1.4f + s.t.Length * 0.14f)); else Ev("damaru"); CutCam(s, 0); }
        void CutOwari() { var a = cutAto; cut = null; cutAto = null; Ev("damaru"); if (a != null) a(); }
        /// <summary>場面をとばす。途中の仕かけ（海の主を出す、など）は、みな済ませる</summary>
        public void Tobasu() { if (mo != Mo.Cut || cut == null) return; while (cut != null && ++cutI < cut.Count) { var h = cut[cutI].hajime; if (h != null) h(); } CutOwari(); }
        void CutCam(Shot s, float u) { u = u * u * (3 - 2 * u); Look(Vector3.Lerp(s.e0, s.e1, u), Vector3.Lerp(s.a0, s.a1, u), Mathf.Lerp(s.f0, s.f1, u)); }
        void CutStep(ref Sousa te, float dt) { if (cut == null) return; hito.pitch = 0; var s = cut[cutI]; float n = Mathf.Max(s.s, s.t != null ? 1.4f + s.t.Length * 0.14f : 0); cutT += dt; CutCam(s, Mathf.Clamp01(cutT / n)); if (s.naka != null) s.naka(); if (cutT > n || cutT > 0.35f && te.J(HyTe.HIKU)) Tsugi(); }

        List<Shot> Hajimari()
        {
            return new List<Shot>
            {
                S(4.2f, V(-26, 30, 236), V(0, 30, 90), V(-14, 34, 214), V(0, 40, 30), 46, "genga", "", null),
                S(3.6f, V(-2.4f, 43.9f, 1.0f), V(1.6f, 46.6f, 10), V(-2.0f, 43.95f, 0.5f), V(1.4f, 46.4f, 10), 46, "taiki", "驚き", "おっと、見つかった。……なんだ、月か。", () => hito.yaw = 0),
                S(3.0f, V(0.8f, 45.2f, 6.6f), V(0, 45.15f, 4.1f), V(0.7f, 45.2f, 6.3f), V(0, 45.15f, 4.1f), 40, "odoke", "軽口", "島の人は、みんな夢の中。"),
                S(3.2f, V(10, 52, 52), V(-4, 8, 118), V(6, 50, 56), V(-2, 8, 122), 44, null, "とぼける", "……と、言いたいところだけど。"),
                S(3.6f, V(4, 9, 238), V(0, 6, 400), V(2, 7, 246), V(0, 8, 400), 40, null, "警戒", "沖が、ざわついてる。百、はいるかな。", () => { for (int i = 0; i < 9; i++) { var m = new Mamono(this, i % 3 == 2 ? Shu.Okami : Shu.Oni, V(-52 + i * 13, 0, 330 + (i * 37 % 40)), 1.2f); m.hito = V(-52 + i * 13, 0, 100); m.deta = 3.2f; ma.Add(m); mato.Add(m); } Oto("unaru", V(0, 0, 400)); }),
                S(3.4f, V(-1.1f, 45.3f, 6.5f), V(0.1f, 45.1f, 4.1f), V(-0.95f, 45.3f, 6.2f), V(0.1f, 45.1f, 4.1f), 38, "yaa", "挑発", "矢は、足りるかって？　一本あれば、足りるさ。"),
                S(3.2f, V(0.55f, 45.25f, 5.6f), V(-0.02f, 45.22f, 4.1f), V(0.45f, 45.24f, 5.35f), V(-0.02f, 45.22f, 4.1f), 34, "eisho", "本気", "さて、冗談はここまでだ。"),
            };
        }
        List<Shot> DanCut(int d)
        {
            switch (d)
            {
                case 2: return new List<Shot> { S(3, V(-1.5f, 44.6f, 1.2f), V(3, 50, 14), V(-1.4f, 44.5f, 1.0f), V(3, 51, 14), 46, "taiki", "ため息", "今度は空か。下ばかり見てると、首がこるよ。") };
                case 3: return new List<Shot> { S(3, V(1.0f, 45.3f, 6.7f), V(0, 45.1f, 4.1f), V(0.8f, 45.3f, 6.4f), V(0, 45.1f, 4.1f), 40, "taiki", "思案", "前は堅い、と。なら、後ろからお邪魔しよう。") };
                case 4: return new List<Shot> { S(2.6f, V(-1.2f, 45.2f, 6.6f), V(0, 45.1f, 4.1f), V(-1.0f, 45.2f, 6.4f), V(0, 45.1f, 4.1f), 40, "yaa", "軽口", "提灯さん、火の用心。") };
                case 5: return new List<Shot> { S(3.4f, V(-3.2f, 46.6f, -0.5f), V(6, 30, 90), V(-2.6f, 46.9f, -0.9f), V(6, 30, 90), 50, "taiki", "驚き", "おやおや、百鬼夜行だ。……いや、まだ百はいないか。"), S(3.4f, V(0.9f, 45.2f, 6.5f), V(0, 45.1f, 4.1f), V(0.75f, 45.2f, 6.2f), V(0, 45.1f, 4.1f), 38, "odoke", "とぼける", "なんで島を守るのかって？　月が、よく見えるからさ。") };
            }
            return new List<Shot> { S(1.8f, V(1.7f, 45.9f, -0.2f), V(-0.6f, 42, 24), V(1.5f, 45.7f, 0.5f), V(-0.6f, 42, 24), 50, "taiki", "通常", "さあ、おいで。") };
        }
        List<Shot> NushiDeru()
        {
            return new List<Shot>
            {
                S(2.6f, V(3, 5, 196), V(0, 12, 430), V(3, 6, 200), V(0, 20, 430), 46, "taiki", "", null, () => { if (nushi == null) { nushi = new Nushi(this); mato.Add(nushi); } Oto("unaru", V(0, 0, 420), 2); Yure(1.4f); for (int i = -5; i <= 5; i++) fx.Sibuki(V(i * 9, 0, 405), 5); }),
                S(4.4f, V(-30, 4, 210), V(0, 44, 430), V(-22, 7, 226), V(0, 62, 430), 52, null, "驚き", "……大きいねぇ。これは、冗談にならない。", () => { Yure(1.8f); for (int i = -5; i <= 5; i++) fx.Sibuki(V(i * 10, 0, 400), 6); }),
                S(2.6f, V(1.1f, 44.7f, 1.6f), V(-0.4f, 47.2f, 30), V(1.0f, 44.7f, 1.3f), V(-0.4f, 47.2f, 30), 50, "taiki", "本気", "でも、大きいと、よく当たる。"),
            };
        }
        void NushiCut(int d)
        {
            if (nushi == null) return; nushi.Dan(d); nukeT = 20; if (d == 2) { Cut(new List<Shot> { S(3.2f, V(20, 56, 322), V(0, 66, 420), V(12, 60, 326), V(0, 67, 420), 46, "taiki", "挑発", "顔を隠すなんて、気が合うじゃないか。") }, () => { Mode(Mo.Ute, 0.6f); Te("両手の裏に、額の急所。すき間を待つか、上からまわりこめ"); }); return; }
            foreach (var m in ma) m.Kesu(); ma.Clear(); mato.Clear(); mato.Add(nushi); machi.Clear(); Transform te1 = null; Cut(new List<Shot>
            {
                S(3, V(1.0f, 45.2f, 6.6f), V(0, 45.0f, 4.1f), V(0.85f, 45.2f, 6.4f), V(0, 45.0f, 4.1f), 40, "taiki", "ため息", "矢が、尽きた。"),
                S(3.4f, V(0.05f, 45.30f, 7.35f), V(0, 45.12f, 6.1f), V(0.03f, 45.27f, 6.95f), V(0, 45.12f, 6.1f), 36, "taiki", "思案", "……いや。一本だけ、あるか。", () => { if (te1 == null) { te1 = Ya.Kata(true); te1.localPosition = V(0.06f, 45.12f, 6.1f); te1.localRotation = Quaternion.Euler(-60, 90, 0) * Quaternion.Euler(0, 0, 0); } Oto("modoru", hito.Mune); }),
                S(2.4f, V(0.02f, 45.24f, 6.55f), V(0, 45.13f, 6.1f), V(0.01f, 45.22f, 6.45f), V(0, 45.13f, 6.1f), 30, "taiki", "沈黙", "…………。"),
                S(2.8f, V(-24, 40, 330), V(0, 54, 420), V(-14, 44, 340), V(0, 54, 420), 50, null, "警戒", "口を開けた。島ごと、吸いこむ気だ。", () => { if (te1 != null) UnityEngine.Object.DestroyImmediate(te1.gameObject); nushi.Hiraku(); Oto("unaru", V(0, 50, 420), 2); Yure(1.5f); }),
            }, () => { furuiYa = true; Mode(Mo.Ute, 0.6f); Te("最後の一本を、口の中へ"); });
        }
        void EndCut()
        {
            var y0 = ya; if (ya != null) { ya.Kesu(); ya = null; } Soji0(); ke.naka = false; dan = 8; Ev("dan", 8); nushi = new Nushi(this); nushi.Detekita(); float sy = Keshiki.H(3.2f, 161);
            Cut(new List<Shot>
            {
                S(3.8f, V(-20, 6, 250), V(0, 50, 430), V(-26, 9, 236), V(0, 46, 430), 56, null, "", null, () => { nushi.Hajikeru(); Oto("nushi", V(0, 50, 420), 2); Yure(2.5f); Hira(Color.white, 1); }),
                S(3.4f, V(-2.6f, 45.9f, -1.6f), V(4, 41, 90), V(-3.6f, 46.6f, -3.4f), V(4, 40, 90), 50, "taiki", "", null, () => { ke.yoakeTo = 1; }),
                S(3.0f, V(3.9f, sy + 0.55f, 163.2f), V(3.2f, sy + 0.30f, 161), V(3.7f, sy + 0.5f, 162.6f), V(3.2f, sy + 0.30f, 161), 40, "taiki", "", null, () => { if (suna == null) { suna = Ya.Kata(true); suna.localPosition = V(3.2f, sy + 0.30f, 161); suna.localRotation = Quaternion.Euler(62, 30, 0); } ke.yoake = Mathf.Max(ke.yoake, 0.55f); hito.pos = V(2.2f, Keshiki.H(2.2f, 159.6f), 159.6f); hito.yaw = 35; }),
                S(3.6f, V(4.6f, sy + 1.3f, 163.4f), V(2.5f, sy + 1.15f, 159.8f), V(4.4f, sy + 1.3f, 163.0f), V(2.5f, sy + 1.15f, 159.8f), 44, "taiki", "沈黙", "…………。"),
                S(3.6f, V(3.45f, sy + 0.42f, 162.0f), V(3.2f, sy + 0.34f, 161), V(3.35f, sy + 0.40f, 161.8f), V(3.2f, sy + 0.34f, 161), 32, "taiki", "沈黙", "……まだ飛ぶんだね、きみの矢は。"),
                S(3.4f, V(1.2f, sy + 1.9f, 156.4f), V(3.2f, sy + 1.5f, 170), V(0.8f, sy + 2.2f, 155.2f), V(3.2f, sy + 1.5f, 170), 46, "yaa", "軽口", "さて。朝が来る前に、消えるとしようか。"),
                S(4.4f, V(-1.6f, sy + 1.35f, 153.4f), V(6, sy + 2.2f, 190), V(0.7f, sy + 0.62f, 157.0f), V(6, sy + 2.9f, 190), 50, null, "", null, () => { for (int i = 0; i < 40; i++) fx.Add(4, hito.pos + Vector3.up * M.R(0, 1.8f) + M.Ball(0.5f), M.V(M.R(0.5f, 3), M.R(0.5f, 2.4f), M.R(0, 2)), M.R(2, 4.4f), 0.11f, 0.08f, new Color(0.85f, 0.10f, 0.18f, 1), 0.3f, 0.4f, M.R(-6, 6)); hito.kieru = true; }),
            }, () => { Look(V(0.7f, sy + 0.62f, 157.0f), V(6, sy + 2.9f, 190), 50); Mode(Mo.Owari, 0.01f); trT = 1; Result(); });
        }
        void Result() { dayori.Add("[\"result\"," + N(jikan) + "," + akari + "," + kyuN + "," + taoN + "," + renMax + "," + yarinaoshi + "," + utta + "," + atatta + "," + utareN + "," + nanido + "]"); }
    }
}
