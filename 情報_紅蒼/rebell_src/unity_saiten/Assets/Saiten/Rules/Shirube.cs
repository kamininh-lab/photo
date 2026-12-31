using System;

namespace Saiten
{
    /// <summary>道しるべ：骨から見た点（静かな姿の座標）へ向かって、棒を倒す試し役。検査と、工房のお披露目が使う（遊びでは使わない）</summary>
    public sealed class Shirube
    {
        public readonly Otoko o; public int b = -1; public V3 p; public bool on; public float r = 0.7f; float best, bt, tj, ht; int nige; /// <summary>身ぶるいのとき、自分でしがみつく</summary>
        public bool shigamu = true;
        public Shirube(Otoko o) { this.o = o; }
        public void Iku(int bone, V3 rest, float r = 0.7f) { b = bone; p = rest; this.r = r; on = true; best = 1e9f; bt = 0; tj = 0; nige = 0; }
        public V3 Saki { get { return b < 0 || b >= Atari.JI ? p : o.u.At((Kyohei.B)b, p); } }
        public float Nokori { get { return (Saki - (o.j == Otoko.J.Noboru ? o.cTen + o.cN * Otoko.NOBORI : o.p)).Len; } }
        /// <summary>1 コマの操作。着いたら on が false になる</summary>
        public Te Te(float dt)
        {
            var t = new Te { camYaw = o.yaw }; if (o.u.yure > 0.2f && shigamu) { t.nigi = true; ht += dt; t.nigiJ = ht < dt * 1.5f; if (o.j == Otoko.J.Noboru || o.j == Otoko.J.Tatsu) return t; } else ht = 0; if (!on) return t; var q = Saki; bt += dt; tj -= dt;
            if (o.j == Otoko.J.Noboru)
            {
                var d = q - (o.cTen + o.cN * Otoko.NOBORI); float L = d.Len; if (L < r) { on = false; return t; } var R = V3.Cross(o.cU, -o.cN).Unit; float y = V3.Dot(d, o.cU), x = V3.Dot(d, R), m = MathF.Max(MathF.Sqrt(x * x + y * y), 0.01f); t.x = x / m; t.y = y / m; if (MathF.Abs(t.x) < 0.25f) t.x = 0; if (MathF.Abs(t.y) < 0.25f) t.y = 0; t.camYaw = o.yaw; if (L < best - 0.05f) { best = L; bt = 0; }
                if (bt > 1.2f) { if (nige % 3 == 0) { t.tobuJ = tj <= 0; tj = 0.8f; } else t.x = nige % 3 == 1 ? 1 : -1; if (bt > 1.9f) { nige++; bt = 0; best = L; } }
            }
            else
            {
                var d = (q - o.p).Ground; float L = (q - o.p).Len; if (d.Len < r && MathF.Abs(q.y - o.p.y) < 1.6f) { on = false; return t; } var u = d.Unit; t.camYaw = 0; t.x = u.x; t.y = u.z; t.tobu = true; if (L < best - 0.05f) { best = L; bt = 0; } if (bt > 0.8f && o.j == Otoko.J.Tatsu && tj <= 0) { t.tobuJ = true; tj = 0.9f; if (++nige > 3) { t.x = u.z; t.y = -u.x; } }
            }
            return t;
        }
    }
}
