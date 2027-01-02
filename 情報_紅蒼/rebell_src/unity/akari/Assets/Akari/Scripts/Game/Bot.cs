using UnityEngine;

namespace Akari
{
    /// <summary>自動の遊び役。通しで進むか、灯りがどれだけともるか、重くないかを確かめる。umai = うまさ（0〜1）</summary>
    public sealed class Bot
    {
        readonly Butai b; public float umai = 0.7f; int me = -1; float me0; bool mawaru; public int Nerai { get { return me; } } readonly System.Collections.Generic.HashSet<int> sumi = new System.Collections.Generic.HashSet<int>();
        public Bot(Butai x) { b = x; }
        public Te Te()
        {
            var te = new Te(); var t = b.t; if (b.b == Butai.B.Ochiru) { for (int i = 0; i < Butai.SHIZUKU; i++) if (b.Tama(i, out var p) && p.y < t.p.y - 12) { var f = t.Mae; var d = p - t.p; float yoko = d.x * f.z - d.z * f.x, mae = d.x * f.x + d.z * f.z, s = Mathf.Max(0.3f, -d.y / 80); te.x = Mathf.Clamp(yoko / s / 42 * umai * 1.3f, -1, 1); te.y = Mathf.Clamp((mae / s - 22) / 15, -1, 1); break; } return te; }
            if (b.b != Butai.B.Tobu && b.b != Butai.B.Oriru) return te; var s2 = b.k.s; Vector3 to; bool kuko = b.b == Butai.B.Oriru || t.p.z > 47000;
            if (!kuko)
            {
                // 人の遊び方に近づける：北へ進みながら、道のりの近くの、大きい集落から寄る。おくれたら、先の集落だけをねらう
                float oku = 21900 + b.tobuT / Mathf.Lerp(470, 620, umai) * 25100 - t.p.z; if (me < 0 || sumi.Contains(me) || b.tobuT - me0 > 48 || s2.mura[me].p.z - t.p.z < -1800)
                {
                    if (me >= 0) sumi.Add(me); float best = -1; me = -1; for (int i = 0; i < s2.mura.Count; i++) { if (sumi.Contains(i) || b.muraT[i] > b.muraN[i] * 0.55f || b.muraN[i] < 8) continue; var q = s2.mura[i]; float dz = q.p.z - t.p.z; if (dz < (oku > 2500 ? 1200 : -900)) continue; float d = new Vector2(q.p.x - t.p.x, q.p.z - t.p.z).magnitude; if (d < 500) continue; var sen = new Vector2(Mathf.Lerp(25000, 60000, (q.p.z - 20000) / 30000), q.p.z); float v = Mathf.Pow(b.muraN[i] - b.muraT[i] + 20, 0.62f) / (d + 2200) * Mathf.Exp(-Mathf.Abs(q.p.x - sen.x) / Mathf.Lerp(7000, 15000, umai)); if (v > best) { best = v; me = i; } } me0 = b.tobuT;
                }
                if (me < 0) to = Butai.KUKO; else { to = s2.mura[me].p; if (b.muraT[me] > b.muraN[me] * (0.45f + 0.35f * umai)) sumi.Add(me); }
            }
            else to = Butai.MATO;
            var v2 = to - t.p; float dd = new Vector2(v2.x, v2.z).magnitude, muki = Mathf.Atan2(v2.x, v2.z) * Mathf.Rad2Deg, e = Mathf.DeltaAngle(t.yaw * Mathf.Rad2Deg, muki); te.x = Mathf.Clamp(e / 28, -1, 1);
            if (!kuko) { if (t.ageru > 5 && t.p.y < 520) mawaru = true; if (t.ageru < 2.5f || t.p.y > 800) mawaru = false; if (mawaru) { te.x = 0.85f; return te; } te.tatamu = dd < 2400 && t.agl > 430 && Mathf.Abs(e) < 40; if (dd < 900 && Mathf.Abs(e) > 60) te.x = Mathf.Sign(e) * 0.6f; }
            else { float mitai = dd * 0.11f + 60; if (dd > 1500) { if (t.p.y > mitai + 160) te.tatamu = true; else if (t.p.y > mitai + 30) te.y = 0.9f; } else if (dd < 90 && Mathf.Abs(e) > 80) te.x *= 0.5f; }
            return te;
        }
    }
}
