using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>小さな機兵（第七型、2.55 m）。巨人を直す係で、近づく人を追いはらう。どの技も、はっきりした予備動作 → 動き → すき</summary>
    public sealed class Kihei
    {
        public enum J { Kie, Neru, Okiru, Aruku, Tame, Utta, Naguru, Fura, Tobu, Kowareru }
        public const float TAKASA = 2.55f, HABA = 0.55f, TAME = 1.0f; public readonly int id; public J j; public float jt, yaw, hp = 3, matsu, koware; public V3 p, v; public int bone = -1; /// <summary>いまの動き（KiheiView が読む）と、その秒</summary>
        public string clip = "idle"; public float ct; public bool utta, ochi; /// <summary>歩いてよい範囲（中心は骨から見た場所。r = 0 なら、どこでも）</summary>
        public V3 niwa; public float niwaR; public int niwaB = -1; public float kaze, hikari; public V3 nerai; public bool on { get { return j != J.Kie; } } public bool ikiteru { get { return j != J.Kie && j != J.Kowareru; } }
        public Kihei(int id) { this.id = id; }
        public void Set(J k) { j = k; jt = 0; utta = false; }
        public void Clip(string c, float dt, float rate = 1) { if (clip != c) { clip = c; ct = 0; } else ct += dt * rate; }
        public V3 Mune { get { return p + V3.up * 1.55f; } } public V3 Ro { get { return p + V3.up * 1.68f + V3.Dir(yaw) * 0.34f; } }
    }

    /// <summary>機兵の組と、その弾。攻めるのは、いつも一体ずつ</summary>
    public sealed class KiheiTai
    {
        public struct Tama { public bool on, kaeshi; public V3 p, v; public float t; public int kara; }
        public const float TAMA_V = 21; readonly Sekai w; public readonly Kihei[] k = new Kihei[8]; public readonly Tama[] tama = new Tama[12]; int ban = -1; float banT;
        public struct Koto { public string k; public V3 p, d; public int i; } public readonly List<Koto> koto = new List<Koto>(); void Ev(string k, V3 p, int i, V3 d = default) { koto.Add(new Koto { k = k, p = p, i = i, d = d }); }
        /// <summary>こわした数。弾を撃つか、つよさ（ふつう 1）</summary>
        public int kazu; public bool utsu = true; public float tsuyosa = 1;
        public KiheiTai(Sekai w) { this.w = w; for (int i = 0; i < k.Length; i++) k[i] = new Kihei(i); }
        public int Ikiteru { get { int n = 0; foreach (var q in k) if (q.ikiteru) n++; return n; } }
        /// <summary>機兵を出す。neru = 眠って待つ、so = 空から降りてくる</summary>
        /// <summary>大きな音（チョークが当たった、突いた、どすんと着いた）。近くの眠っている機兵が起きる</summary>
        float oto; V3 otoP; public void Oto(V3 p) { otoP = p; oto = 0.3f; }
        public Kihei Dasu(V3 p, float yaw, int bone, bool neru = false, bool sora = false, float hp = 3) { foreach (var q in k) if (q.j == Kihei.J.Kie) { q.p = p; q.yaw = yaw; q.bone = bone; q.v = V3.zero; q.hp = hp; q.matsu = 0.8f; q.koware = 0; q.niwaR = 0; q.ochi = false; q.clip = neru ? "sleep" : "idle"; q.ct = 0; q.Set(neru ? Kihei.J.Neru : sora ? Kihei.J.Tobu : Kihei.J.Aruku); Ev("deru", p, q.id); return q; } return null; }
        public void Kesu() { foreach (var q in k) q.j = Kihei.J.Kie; for (int i = 0; i < tama.Length; i++) tama[i].on = false; ban = -1; }

        bool Shita(V3 q, float up, float down, out Atari.Ten t) { bool ok = w.a.Ray(q + V3.up * up, -V3.up, up + down, Atari.MARUGOTO, out t); if (!w.naka) { float h = Shima.Take(q.x, q.z); if (h <= q.y + up && h >= q.y - down && (!ok || h > t.p.y)) { t = new Atari.Ten { p = new V3(q.x, h, q.z), n = V3.up, bone = -1 }; ok = true; } } return ok; }

        public void Tick(float dt)
        {
            var o = w.o; banT -= dt; oto -= dt; if (ban >= 0 && (!k[ban].ikiteru || k[ban].j == Kihei.J.Fura || k[ban].j == Kihei.J.Tobu || banT <= 0)) ban = -1; foreach (var q in k) if (q.on) Ugoku(q, dt);
            for (int i = 0; i < tama.Length; i++)
            {
                ref var t = ref tama[i]; if (!t.on) continue; t.t += dt; var from = t.p; float L = t.v.Len * dt; var d = t.v.Unit; if (t.t > 4 || w.a.Ray(from, d, L, Atari.MARUGOTO, out var h) && t.t > 0.05f) { t.on = false; Ev("tama_kabe", t.p, i, -d); continue; } t.p += t.v * dt; if (!w.naka && t.p.y < Shima.SUI) { t.on = false; Ev("tama_mizu", t.p, i); continue; }
                if (t.kaeshi) { foreach (var q in k) if (q.ikiteru && (Naname(q.p + V3.up * 0.3f, q.p + V3.up * 2.3f, t.p) < 0.95f)) { t.on = false; Ev("kaeshi_ataru", t.p, q.id, d); Itai(q, 3, d, 7); break; } continue; }
                if (o.j == Otoko.J.Ochita || o.j == Otoko.J.Engi) continue; if (Naname(o.p + V3.up * 0.3f, o.p + V3.up * 1.7f, t.p) > 0.55f) continue;
                if (o.ukeru && V3.Dot(o.Mae, d) < 0.15f) { if (o.ukeT < w.UKE) { t.kaeshi = true; t.t = 0; var to = k[t.kara].ikiteru ? (k[t.kara].Mune - t.p).Unit : -d; t.v = to * (TAMA_V * 1.9f); Ev("kaesu", t.p, i, to); w.Kaeshita(); } else { t.on = false; Ev("fusegu", t.p, i, -d); o.v -= o.Mae * 1.6f; } continue; } if (o.muteki > 0) continue; t.on = false; Ev("tama_hito", t.p, i, d); w.Itai(d, 6, "tama");
            }
        }
        static float Naname(V3 a, V3 b, V3 p) { var d = b - a; float t = Mt.Clamp(V3.Dot(p - a, d) / d.Sq, 0, 1); return (a + d * t - p).Len; }

        void Ugoku(Kihei q, float dt)
        {
            var o = w.o; var a = w.a; q.jt += dt; q.matsu -= dt; q.hikari = Mt.Damp(q.hikari, q.j == Kihei.J.Tame ? 1 + q.jt * 1.5f : q.j == Kihei.J.Neru || q.j == Kihei.J.Kowareru ? 0.05f : q.j == Kihei.J.Fura ? 0.4f : 0.8f, 0.06f, dt);
            if (Atari.Ugoku(q.bone)) { q.p += a.Hako(q.bone, q.p); var f = a.Mawasu(q.bone, V3.Dir(q.yaw)); f.y = 0; if (f.Sq > 0.2f) q.yaw = f.Yaw; }
            var to = (o.p - q.p); float L = to.Flat, dy = MathF.Abs(to.y); bool mieru = o.j != Otoko.J.Ochita && o.j != Otoko.J.Engi && dy < 7 && L < 26; float muki = Mt.Wrap(to.Yaw - q.yaw); if (w.u.yure > 0.4f && Atari.Ugoku(q.bone) && !w.naka && q.ikiteru && q.j != Kihei.J.Tobu) { q.v = V3.Dir(q.id * 2.1f + w.u.time) * 6 + V3.up * 6; q.Set(Kihei.J.Tobu); q.ochi = true; }
            switch (q.j)
            {
                case Kihei.J.Neru: q.Clip("sleep", dt); if (mieru && q.jt > 0.4f && (L < 4.6f || L < 12 && oto > 0 && (otoP - q.p).Len < 6.5f)) { q.Set(Kihei.J.Okiru); Ev("okiru", q.p, q.id); } break;
                case Kihei.J.Okiru: q.Clip("wake", dt); if (q.jt > 1.1f) q.Set(Kihei.J.Aruku); break;
                case Kihei.J.Aruku:
                    {
                        if (!mieru) { q.Clip("search", dt); break; } q.yaw += Mt.Clamp(muki, -2.6f * dt, 2.6f * dt); float want = 0; bool mine = ban == q.id; if (ban < 0 && q.matsu <= 0) { ban = q.id; banT = 5; mine = true; }
                        if (mine) { if (L < 2.7f && dy < 1.6f) { if (MathF.Abs(muki) < 0.5f) { q.Set(Kihei.J.Naguru); q.clip = ""; Ev("furi", q.p, q.id); break; } } else if (utsu && L > 4.2f && MathF.Abs(muki) < 0.35f && Tooru(q)) { q.Set(Kihei.J.Tame); Ev("tame", q.p, q.id); break; } want = L > 2.4f ? 2.9f : 0; } else if (L > 9.5f) want = 2.2f; else if (L < 4.5f) want = -1.6f;
                        if (want != 0) { var d = V3.Dir(q.yaw) * MathF.Sign(want); var n = q.p + d * (MathF.Abs(want) * dt); bool niwa = q.niwaR <= 0 || (n - a.Out(q.niwaB, q.niwa)).Flat < q.niwaR; if (niwa && Shita(n + d * 0.7f, 1.0f, 1.0f, out var g) && g.n.y > 0.6f && !Fusagari(n + V3.up * 1.2f, d)) { q.p = n; q.Clip(MathF.Abs(want) > 2.5f ? "run" : "walk", dt, want < 0 ? -0.8f : MathF.Abs(want) > 2.5f ? 0.8f : 1); } else { q.Clip("face", dt); want = 0; } } if (want == 0) q.Clip("face", dt); Tatsu(q); break;
                    }
                case Kihei.J.Tame: { q.Clip("face", dt); if (q.jt < Kihei.TAME - 0.22f) { q.yaw += Mt.Clamp(muki, -2.2f * dt, 2.2f * dt); q.nerai = o.p + V3.up * 1.15f + o.v.Ground * (o.j == Otoko.J.Tatsu ? 0.10f * tsuyosa : 0); } Tatsu(q); if (q.jt >= Kihei.TAME) { q.Set(Kihei.J.Utta); for (int i = 0; i < tama.Length; i++) if (!tama[i].on) { var f = q.Ro; tama[i] = new Tama { on = true, p = f, v = (q.nerai - f).Unit * TAMA_V, kara = q.id }; Ev("utsu", f, q.id, tama[i].v.Unit); break; } } break; }
                case Kihei.J.Utta: q.Clip("repel", dt, 0.8f); Tatsu(q); if (q.jt > 0.7f) { q.matsu = 1.7f / tsuyosa; if (ban == q.id) ban = -1; q.Set(Kihei.J.Aruku); } break;
                case Kihei.J.Naguru:
                    q.Clip("smash", dt); if (q.jt < 0.45f) q.yaw += Mt.Clamp(muki, -2.4f * dt, 2.4f * dt); Tatsu(q); if (!q.utta && q.jt >= 0.65f) { q.utta = true; Ev("naguru", q.p + V3.Dir(q.yaw) * 1.5f, q.id); if (L < 2.9f && dy < 1.7f && MathF.Abs(muki) < 0.95f) { if (o.ukeru && V3.Dot(o.Mae, V3.Dir(q.yaw)) < 0.2f) { if (o.ukeT < w.UKE) { Ev("hajiku", o.Mune, q.id, -V3.Dir(q.yaw)); Itai(q, 1, -V3.Dir(q.yaw), 4); w.Kaeshita(); break; } Ev("fusegu", o.Mune, q.id, V3.Dir(q.yaw)); o.v += V3.Dir(q.yaw) * 5; } else if (o.muteki <= 0) w.Itai(V3.Dir(q.yaw), 8, "naguru"); } } if (q.jt > 1.55f) { q.matsu = 1.1f / tsuyosa; if (ban == q.id) ban = -1; q.Set(Kihei.J.Aruku); } break;
                case Kihei.J.Fura: { q.Clip("daze", dt); q.v = q.v * MathF.Pow(0.05f, dt); var n = q.p + q.v.Ground * dt; if (!Fusagari(n + V3.up * 1.2f, q.v.Ground.Unit)) q.p = n; if (!Shita(q.p, 1.0f, 0.8f, out _)) { q.v.y = 0; q.Set(Kihei.J.Tobu); q.ochi = true; break; } Tatsu(q); if (q.jt > 1.25f) { q.matsu = 0.5f; q.Set(Kihei.J.Aruku); } break; }
                case Kihei.J.Tobu: { q.Clip(q.ochi ? "daze" : "idle", dt); q.v.y -= 20 * dt; var from = q.p; q.p += q.v * dt; float fall = MathF.Max(0, from.y - q.p.y); if (q.v.y < 0 && Shita(q.p + V3.up * fall, 0.6f, fall + 0.05f, out var g) && g.n.y > 0.35f) { q.p.y = g.p.y; q.bone = g.bone; Ev(g.bone < 0 && !w.naka ? "ochi_mizu" : "tsuku", q.p, q.id); if (q.ochi && from.y > -2 && q.v.y < -13) { Kowasu(q, V3.up); break; } q.v = V3.zero; q.ochi = false; q.Set(Kihei.J.Aruku); q.matsu = 0.7f; } if (q.p.y < -4 || q.jt > 6) q.j = Kihei.J.Kie; break; }
                case Kihei.J.Kowareru: q.koware = q.jt; if (q.jt > 1.6f) q.j = Kihei.J.Kie; break;
            }
        }
        void Tatsu(Kihei q) { if (Shita(q.p, 1.0f, 0.9f, out var g)) { q.p.y = g.p.y; q.bone = g.bone; } else { q.v = V3.zero; q.ochi = true; q.Set(Kihei.J.Tobu); } }
        bool Fusagari(V3 c, V3 d) { return w.a.Ray(c, d, 0.8f, Atari.MARUGOTO, out var h) && h.n.y < 0.5f; }
        bool Tooru(Kihei q) { var f = q.Ro; var d = w.o.Mune - f; float L = d.Len; return !w.a.Ray(f, d * (1 / L), L - 0.6f, Atari.MARUGOTO, out _); }
        /// <summary>打つ。power = とばす速さ</summary>
        public void Itai(Kihei q, float n, V3 d, float power) { if (!q.ikiteru) return; q.hp -= n; q.v = d.Ground.Unit * power; if (q.hp <= 0) { Kowasu(q, d); return; } q.yaw = (-q.v).Yaw; q.Set(Kihei.J.Fura); q.clip = ""; Ev("ataru", q.Mune, q.id, d); }
        void Kowasu(Kihei q, V3 d) { q.Set(Kihei.J.Kowareru); kazu++; Ev("kowareru", q.Mune, q.id, d); if (ban == q.id) ban = -1; }
    }
}
