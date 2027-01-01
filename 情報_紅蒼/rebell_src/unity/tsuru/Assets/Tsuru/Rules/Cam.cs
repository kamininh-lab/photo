using System;

namespace Tsuru
{
    /// <summary>カメラ。ふだんは後ろから追い、物語の場面では決めた所を通る</summary>
    public sealed class Cam
    {
        readonly World w; public float yaw, pitch = 0.24f, fov = 48, dist = 5.6f; public V3 pos, look; V3 at; float idle, wantD = 5.6f, zoom = 1; public float shake, roll; float st; public float baseD = 5.6f, baseP = 0.24f, baseF = 48, speed = 1; public bool lockOn; float side = 1, lean, rise;
        public Cam(World w) { this.w = w; }
        // 物語の場面
        struct Key { public V3 p, l; public float f; } Key a, b; float ct, cd; public bool cine; string cineOn; float blend;
        public V3 fwd { get { return (look - pos).Unit; } }
        public void Snap() { var h = w.hero; at = h.p + V3.up * 1.25f; idle = 0; blend = 0; lean = 0; cine = false; Place(0, true); }
        public void Behind() { yaw = w.hero.yaw; Snap(); }
        public bool Sees(V3 p) { var v = (p - pos).Ground; float l = v.Len; if (l < 1.2f) return true; var f = V3.Dir((look - pos).Yaw); return V3.Dot(v, f) / l > 0.72f; }
        public void Add(float s) { shake = MathF.Min(1.4f, MathF.Max(shake, s)); }

        /// <summary>人の足もとを原点、その人の正面を +z、左右を x にして、カメラの場所と見る所を決める。on = hero / rival / abs / duo（二人のまん中が原点、千鶴から相手への向きが +z）</summary>
        public void Shoot(string on, V3 p0, V3 l0, float f0, V3 p1, V3 l1, float f1, float sec) { cine = true; cineOn = on; a = new Key { p = p0, l = l0, f = f0 }; b = new Key { p = p1, l = l1, f = f1 }; ct = 0; cd = sec; Cine(0); }
        /// <summary>場面から、遊びのカメラへ。顔を見せていた（向きがちがう）ときは、なめらかに回さずに、後ろへ切りかえる</summary>
        public void Release(bool cutTo) { if (!cine) return; cine = false; if (cutTo || MathF.Abs(Mt.Wrap((look - pos).Yaw - w.hero.want)) > 1.15f) { w.hero.Face(); yaw = w.hero.yaw; Snap(); } else { blend = 1; bp = pos; bl = look; bf = fov; yaw = (look - pos).Yaw; at = w.hero.p + V3.up * 1.25f; } } V3 bp, bl; float bf;
        void Cine(float h)
        {
            ct += h; float k = cd > 0 ? Mt.Sat(ct / cd) : 1; k = k * k * (3 - 2 * k); var p = V3.Lerp(a.p, b.p, k); var l = V3.Lerp(a.l, b.l, k); fov = Mt.Lerp(a.f, b.f, k); if (cineOn == "abs") { pos = p; look = l; return; } V3 o = cineOn == "rival" ? w.rival.p : w.hero.p; float y = cineOn == "rival" ? w.rival.yaw : w.hero.yaw; if (cineOn == "duo") { o = (w.hero.p + w.rival.p) * 0.5f; y = (w.rival.p - w.hero.p).Yaw; } var q = Q4.Yaw(y); pos = o + q * p; look = o + q * l;
        }

        public void Step(float h, in Cmd c)
        {
            st += h; shake = MathF.Max(0, shake - h * (1.6f + shake * 2.2f)); if (cine) { Cine(h); cutK = 0; return; }
            var H = w.hero; yaw += c.cx; pitch = Mt.Clamp(pitch + c.cy, -0.12f, 0.85f); zoom = Mt.Clamp(zoom * (1 + c.cz * 0.6f), 0.7f, 1.5f); if (MathF.Abs(c.cx) + MathF.Abs(c.cy) > 0.0004f) idle = 0; else idle += h; if ((c.press & Cmd.LOCK) != 0) { lockOn = !lockOn; if (!lockOn) { yaw = H.yaw; } }
            V3 focus = V3.zero; float want = baseD, wp = baseP; bool boss = false; if (w.rival.on && w.rival.fight) { focus = w.rival.p; boss = true; } else if (w.rusui.on && w.rusui.fight) { focus = w.rusui.Focus; boss = true; } else if (lockOn) { var f = w.crowd.Nearest(H.p, 12, false); if (f != null) { focus = f.p; boss = true; } }
            bool one = boss && !(w.rusui.on && w.rusui.fight);
            float v = H.vel.Flat; if (boss && idle > 0.7f)
            {
                // 一人の強敵は、千鶴のかげにかくれないように、少し横から見る（近いほど大きく回りこむ）。どちら側から見るかは、いま近いほう
                var d = (focus - H.p).Ground; float l = d.Len; want = baseD + Mt.Clamp(l * 0.12f, 0, 1.6f); if (!one) yaw = Mt.DampAngle(yaw, Mt.Clamp(d.Yaw, -0.50f, 0.50f), 0.34f, h); /* 留守居は、いつも舞台（+z）を正面にして見る。くずれた顔のわきに立つと、向きが真横になって、カメラが大きな体の中へ入っていた */ else if (l > 0.55f) { float th = 0; if (one) { if (Mt.Wrap(yaw - d.Yaw) * side < -0.3f) side = -side; th = MathF.Asin(MathF.Min(0.74f, 0.15f * (want + l) / l)); } yaw = Mt.DampAngle(yaw, d.Yaw + side * th, l > 1.8f ? 0.32f : 0.32f + (1.8f - l) * 0.35f, h); }
            }
            else if (idle > 0.9f && v > 2 && H.st == Chi.St.Free) { float a = Mt.Wrap(H.yaw - yaw); if (MathF.Abs(a) < 2.5f) yaw += MathF.Sin(a) * 1.35f * h * speed * (v / 6.2f); pitch = Mt.Damp(pitch, wp, 1.1f, h); }
            else if (idle > 1.1f && H.st == Chi.St.Atk) { float a = Mt.Wrap(H.yaw - yaw); if (MathF.Abs(a) > 0.95f) yaw += MathF.Sign(a) * MathF.Min(0.85f, (MathF.Abs(a) - 0.95f) * 2.4f) * h * speed; } // 手前へ向かって打っているあいだは、ゆっくり回りこむ
            else if (idle > 2.5f) pitch = Mt.Damp(pitch, wp, 1.6f, h); yaw = Mt.Wrap(yaw); want += w.crowd.near > 14 ? 0.7f : w.crowd.near > 6 ? 0.35f : 0; if (H.sprint > 0) want += 0.35f; wantD = Mt.Damp(wantD, want * zoom, 0.35f, h); fov = Mt.Damp(fov, baseF + (H.sprint > 0 ? 4 : 0) + (H.st == Chi.St.Dodge ? 2 : 0), 0.16f, h);
            lean = Mt.Damp(lean, one ? -side * 0.40f : 0, 0.3f, h); var g = H.p + V3.up * 1.25f; at.x = Mt.Damp(at.x, g.x, 0.045f, h); at.z = Mt.Damp(at.z, g.z, 0.045f, h); at.y = Mt.Damp(at.y, g.y, 0.10f, h); var d0 = (g - at).Ground; float dl = d0.Len; if (dl > 1.4f) at += d0 * ((dl - 1.4f) / dl); Place(h, false);
            if (blend > 0) { blend = MathF.Max(0, blend - h / 0.7f); float k = blend * blend * (3 - 2 * blend); pos = V3.Lerp(pos, bp, k); look = V3.Lerp(look, bl, k); fov = Mt.Lerp(fov, bf, k); Open(h, false); }
        }
        // ---- 壁を背にしても、引いたまま見せる。カメラと千鶴のあいだの壁だけを、芝居の舞台のように消す（消すのは絵の側。ここでは、どの面から手前かを決める） ----
        /// <summary>消す面の向き（部屋の内がわが +）と場所、つよさ（0〜1）、床の高さ</summary>
        public V3 cutN = new V3(0, 0, 1); public float cutW, cutK, foot;
        /// <summary>手前に消した所の物か（たき火など、絵の側で別に描く物が使う）</summary>
        public bool Cut(V3 p) { return cutK > 0.5f && V3.Dot(cutN, p) < cutW && V3.Dot((p - pos).Ground, (at - pos).Ground.Unit) < (at - pos).Flat; }
        bool Shut(V3 p) { return w.field.Sd(p.x, p.z) < 0.24f && !w.field.Open(p); }
        /// <summary>千鶴からカメラまでのあいだの、壁の面。柱のような細い物は、壁と見ない</summary>
        bool Wall(out V3 n, out float at0)
        {
            n = V3.zero; at0 = 0; var d = pos - at; float len = d.Len; if (len < 0.5f) return false; d = d * (1 / len); for (float t = 0.3f; t <= len; t += 0.16f)
            {
                var p = at + d * t; if (!Shut(p)) continue; const float e = 0.3f; var F = w.field; float s0 = F.Sd(p.x, p.z); n = new V3(F.Sd(p.x + e, p.z) - F.Sd(p.x - e, p.z), 0, F.Sd(p.x, p.z + e) - F.Sd(p.x, p.z - e)); float l = n.Len; var b = d.Ground.Unit; n = l < 0.05f ? b * -1 : n * (1 / l); if (V3.Dot(n, b) > -0.02f) continue;
                var side = new V3(n.z, 0, -n.x); var q = p - n * 0.4f; if (!Shut(q + side * 1.0f) && !Shut(q - side * 1.0f)) { t += 0.3f; continue; }
                at0 = V3.Dot(n, p) + 0.22f - s0; return true;
            }
            return false;
        }
        void Open(float h, bool now)
        {
            foot = w.hero.p.y; float k = 0; if (Wall(out var n, out var a0)) { k = Mt.Sat((a0 - V3.Dot(n, pos)) / 0.3f); if (now || cutK < 0.02f) { cutN = n; cutW = a0; } else { cutN = new V3(Mt.Damp(cutN.x, n.x, 0.05f, h), 0, Mt.Damp(cutN.z, n.z, 0.05f, h)); float l = cutN.Len; cutN = l < 0.2f ? n : cutN * (1 / l); cutW = Mt.Damp(cutW, a0, 0.05f, h); } }
            cutK = now ? k : Mt.Damp(cutK, k, 0.05f, h);
        }
        void Place(float h, bool now)
        {
            var f = V3.Dir(yaw); if (w.field.tall.Count > 0 || rise > 0.001f) { float need = 0; foreach (var q in w.field.tall) for (int i = 2; i <= 8; i++) { float s = wantD * i * 0.14f, x = at.x - f.x * s, z = at.z - f.z * s; if (x > q[0] - 0.7f && x < q[2] + 0.7f && z > q[1] - 0.7f && z < q[3] + 0.7f) need = MathF.Max(need, MathF.Atan2(q[4] + 0.5f - at.y, s) - pitch); } need = Mt.Clamp(need, 0, 1.0f - Mt.Clamp(pitch, 0, 0.6f)); rise = now ? need : Mt.Damp(rise, need, need > rise ? 0.12f : 0.35f, h); } else rise = 0;
            float cp = MathF.Cos(pitch + rise), sp = MathF.Sin(pitch + rise); pos = at + new V3(-f.x * cp, sp, -f.z * cp) * wantD; float g = MathF.Max(w.field.Height(pos), at.y - 1.25f) + 0.3f; if (pos.y < g) pos.y = g; if (pos.y > w.field.ceil - 0.15f) pos.y = w.field.ceil - 0.15f; look = at + f * 0.6f + V3.up * 0.05f + new V3(f.z, 0, -f.x) * lean; Open(h, now);
        }
        /// <summary>ゆれ（画面に出すときに足す）</summary>
        public float soft = 1; public V3 Jolt { get { if (shake <= 0.001f) return V3.zero; float s = shake * shake * 0.22f * soft; return new V3(MathF.Sin(st * 71) * s, MathF.Sin(st * 83 + 1) * s, MathF.Sin(st * 62 + 2) * s); } }
    }
}
