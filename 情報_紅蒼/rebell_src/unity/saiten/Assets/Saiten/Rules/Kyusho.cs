using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>鋲。チョークが刺さる点。hon = 急所からの長さが、ほかの本物とそろっている物</summary>
    public sealed class Byo { public Kyusho k; public V3 l, n; public bool hon, on = true; public float ang, r, hikaru, utare; /// <summary>刺さっているチョークの番号（-1 = なし）</summary>
        public int choku = -1; public V3 P { get { return k.a.Out(k.bone, l); } } public V3 N { get { return k.a.OutD(k.bone, n); } } }

    /// <summary>
    /// 急所。三点から同じ長さの所に、中心がある。三本のチョークで円をかくと、羽根（しぼり）がひらき、コンパスで突ける。
    /// 場所は、骨から見た座標で持つ（巨人が動いても、いっしょに動く）
    /// </summary>
    public sealed class Kyusho
    {
        public const float HIRAKU = 14; public readonly string id; public readonly Atari a; public readonly int bone; public readonly V3 l, n, U, W; public readonly float R; /// <summary>丸い座がある（鋲の輪が平ら）。無い急所は、鋲が体の面にじかに付く</summary>
        public readonly bool za; public readonly List<Byo> byo = new List<Byo>(); readonly V3[] wa = new V3[73], waN = new V3[73];
        /// <summary>on = ねらえる。hiraku = 羽根のひらき 0〜1。nokori = ひらいている残りの秒。mieru = 座が見えている</summary>
        public bool on, koware, mieru = true; public float hiraku, hirakuTo, nokori, kowareT; /// <summary>円を引く動き：0〜1 で一まわり。負 = 引いていない</summary>
        public float en = -1; /// <summary>鋲が回る速さ（ラジアン/秒）</summary>
        public float mawaru; /// <summary>とどめの突きが、とどく長さ（人の胸から）</summary>
        public float todoku = 4.6f;
        public Kyusho(Atari a, string id, Kyohei.B b, V3 rest, V3 nn, float R, bool za, float taka = 0.55f, V3? up = null)
        {
            this.a = a; this.id = id; this.R = R; this.za = za; bone = (int)b; n = nn.Unit; var o = rest - Kyohei.Rest[bone]; if (Omote(o + n * 5, -n, 12, out var h)) o = h.p; l = o + n * (za ? taka : 0.05f); var u = up ?? (MathF.Abs(n.y) > 0.8f ? V3.fwd : V3.up); W = (u - n * V3.Dot(u, n)).Unit; U = V3.Cross(W, -n).Unit;
            for (int i = 0; i < 73; i++) wa[i] = Saguru(i / 72f * Mt.TAU, R, out waN[i]);
        }
        /// <summary>機関室の急所：場所をじかに決める（世界に固まった、丸い座）</summary>
        public Kyusho(Atari a, string id, V3 c, V3 nn, float R, float zaR) { this.a = a; this.id = id; this.R = R; this.zaR = zaR; za = true; bone = Atari.JI; n = nn.Unit; l = c; W = (V3.up - n * n.y).Unit; U = V3.Cross(W, -n).Unit; for (int i = 0; i < 73; i++) wa[i] = Saguru(i / 72f * Mt.TAU, R, out waN[i]); }
        /// <summary>丸い座の、外の半径（0 なら R + 0.5）。鋲が回った角の合計</summary>
        public float zaR, kaku;
        bool Omote(V3 o, V3 d, float len, out Atari.Ten r) { r = default; float L = len; foreach (var m in a.men) if (m.bone == bone && m.Ray(o, d, ref L, Atari.MARUGOTO, out int t)) { r.p = o + d * L; r.n = m.n[t]; r.d = L; } return L < len; }
        /// <summary>角 ang（上が 0、右まわり）で、中心からの長さが r になる面の上の点</summary>
        V3 Saguru(float ang, float r, out V3 nn)
        {
            var t = W * MathF.Cos(ang) + U * MathF.Sin(ang); nn = n; if (za) return l + t * r; float lo = r * 0.25f, hi = r; var best = l + t * r; for (int i = 0; i < 20; i++) { float s = i == 0 ? hi : (lo + hi) * 0.5f; if (!Omote(l + t * s + n * 3.2f, -n, 9, out var h)) { hi = s; continue; } float d = (h.p - l).Len; best = h.p + h.n * 0.06f; nn = h.n; if (MathF.Abs(d - r) < 0.01f) break; if (d > r) hi = s; else { if (i == 0) break; lo = s; } } return best;
        }
        public Kyusho Tasu(float deg, float rs = 1, bool hon = true) { float g = deg * Mt.D2R; var b = new Byo { k = this, ang = g, r = R * rs, hon = hon }; b.l = Saguru(g, R * rs, out b.n); byo.Add(b); return this; }
        public V3 C { get { return a.Out(bone, l); } } public V3 N { get { return a.OutD(bone, n); } } public V3 Ue { get { return a.OutD(bone, W); } } public V3 Migi { get { return a.OutD(bone, U); } }
        /// <summary>輪の上の点（骨から見た場所）。ang はラジアン</summary>
        public V3 Wa(float ang, out V3 nn) { float x = ang / Mt.TAU; x -= MathF.Floor(x); x *= 72; int i = Math.Min((int)x, 71); nn = V3.Lerp(waN[i], waN[i + 1], x - i).Unit; return V3.Lerp(wa[i], wa[i + 1], x - i); }
        float mawK = 1; public bool Aki { get { return hiraku > 0.6f && !koware; } }
        public void Hiraku(float sec = HIRAKU) { hirakuTo = 1; nokori = sec; }
        public void Tojiru() { hirakuTo = 0; nokori = 0; }
        public void Kowasu() { koware = true; kowareT = 0; on = false; hirakuTo = 1; hiraku = 1; }
        public void Tick(float dt)
        {
            if (koware) { kowareT += dt; return; } if (nokori > 0 && hiraku > 0.99f) { nokori -= dt; if (nokori <= 0) Tojiru(); } hiraku = Mt.Move(hiraku, hirakuTo, dt * (hirakuTo > hiraku ? 2.6f : 1.8f)); if (en >= 0 && en < 1) en = MathF.Min(1, en + dt / 0.38f); if (hirakuTo <= 0 && hiraku <= 0) en = -1;
            mawK = Mt.Damp(mawK, hirakuTo > 0 ? 0 : 1, 0.10f, dt); float go = mawaru * mawK * dt; kaku += go; foreach (var b in byo) { b.utare = MathF.Max(0, b.utare - dt * 2.4f); if (go != 0 && mawK > 0.002f) { b.ang += go; b.l = b.r == R ? Wa(b.ang, out b.n) : b.l; } }
        }
    }
}
