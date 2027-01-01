using System;

namespace Shio
{
    /// <summary>うしろから追うカメラ。登り道では、つぎの足場の方へゆっくり向き、立っている床の高さを追う。塔の壁では寄らない（壁は、中から見ると透ける）</summary>
    public sealed class Cam
    {
        readonly World w; public float yaw, pitch = 0.20f, fov = 50, shake; public V3 pos, look; V3 at; float idle, up, d = 4.6f, st, zoom = 1, fy, tilt, lift; public Foe locked;
        /// <summary>おだやか：揺れ・広がり・ひとりでに回る動きをおさえ、酔いにくくする（はじめから、こちら）。false = 迫力</summary>
        public bool mild = true;
        /// <summary>走る向きへ、うしろからついてくる強さ。0 なし、1 ゆっくり、2 しっかり</summary>
        public int follow = 1; /* 高く吹き上がる間は、カメラが先まわりして、ルイを画面の中ほどに置く */ public static float SAKI = 0.085f; float saki; bool fuki; float kata, turn, cenT = -1, cenA, cenB, cenP; V3 naka;
        public Cam(World w) { this.w = w; }
        public void Snap() { fy = w.hero.p.y; at = w.hero.p + V3.up * 1.15f; tilt = lift = turn = 0; naka = V3.zero; cenT = -1; saki = 0; fuki = false; Place(1); }
        public void Face(float y) { yaw = Mt.Wrap(y); turn = 0; cenT = -1; }
        public void Add(float s) { shake = MathF.Min(1.2f, MathF.Max(shake, s)); }
        public bool Sees(V3 p) { var v = (p - pos).Ground; float l = v.Len; return l < 1.2f || V3.Dot(v, V3.Dir(yaw)) / l > 0.70f; }
        public void Step(float h, in Cmd c)
        {
            st += h; shake = MathF.Max(0, shake - h * (1.5f + shake * 2.4f)); var H = w.hero; yaw += c.cx; pitch = Mt.Clamp(pitch + c.cy, -0.62f, 1.12f); zoom = Mt.Clamp(zoom * (1 + c.cz * 0.6f), 0.7f, 1.5f); if (MathF.Abs(c.cx) + MathF.Abs(c.cy) > 0.0004f) idle = 0; else idle += h;
            bool cen = (c.press & Cmd.CENTER) != 0; if ((c.press & Cmd.LOCK) != 0) { if (locked != null) locked = null; else { locked = w.Nearest(H.p, 14); cen |= locked == null; } } if (cen) { cenT = 0; cenA = yaw; cenB = Mt.Wrap((locked != null ? (locked.p - H.p).Yaw - Naname : Duel ? (w.twin.me.p - H.p).Yaw - Naname : H.yaw) - yaw); cenP = pitch; } if (!cen && cenT > 0.15f && MathF.Abs(c.cx) + MathF.Abs(c.cy) > 0.012f) cenT = -1;
            // 背中へもどす：合図の時だけ、なめらかに
            if (cenT >= 0) { cenT += h / (0.28f + 0.10f * MathF.Abs(cenB)); float e = Mt.Clamp(cenT, 0, 1); e = e * e * (3 - 2 * e); yaw = cenA + cenB * e; pitch = cenP + (0.20f - cenP) * e; if (cenT >= 1) cenT = -1; turn = 0; } if (locked != null && locked.Gone) locked = w.Nearest(H.p, 14); float want = 4.6f, v = H.vel.Flat;
            if (locked != null) { var q = (locked.p - H.p).Ground; if (mild) { float a = Mt.Wrap(q.Yaw - Naname - yaw), n = MathF.Abs(a), to = q.Len > 1.6f && idle > 0.4f && cenT < 0 && n > 0.20f ? MathF.Sign(a) * MathF.Min(1.3f, (n - 0.20f) * 5.0f) : 0; turn = Mt.Damp(turn, to, idle == 0 ? 0.03f : 0.18f, h); yaw += turn * h; } else if (q.Len > 0.8f) yaw = Mt.DampAngle(yaw, q.Yaw, 0.16f, h); if (!mild && idle > 1.5f) pitch = Mt.Damp(pitch, 0.24f, 0.4f, h); want += Mt.Clamp(q.Len * 0.18f, 0, 1.8f); }
            else if (cenT < 0 && (mild || Duel || w.Climb && w.alive == 0)) Ease(h, v);
            else if (!mild && idle > 0.9f && v > 2 && H.st == Rui.St.Free) { float a = Mt.Wrap(H.yaw - yaw); if (MathF.Abs(a) < 2.5f) yaw += MathF.Sin(a) * 1.3f * h * (v / 6); }
            else if (!mild && idle > 1.0f && H.st == Rui.St.Atk) { float a = Mt.Wrap(H.yaw - yaw); if (MathF.Abs(a) > 0.9f) yaw += MathF.Sign(a) * MathF.Min(1.0f, (MathF.Abs(a) - 0.9f) * 2.4f) * h; }
            yaw = Mt.Wrap(yaw); bool climb = w.Climb && w.alive == 0; if (w.alive > 3) want += 0.5f; if (!H.ground) want += 0.8f; if (climb) want += 1.6f; bool big = false; for (int i = 0; i < w.f.Length; i++) if (!w.f[i].Gone && w.f[i].k.big) { big = true; if (w.f[i].k.guard) want += 0.7f; } if (big) want += 0.9f; float to2 = 0; if (H.clip == "aotsuki" && H.st == Rui.St.Atk) { want += 2.6f; to2 = -0.14f; } else if (climb && w.Lead(out var ld) && ld.y - H.p.y > 2.4f) to2 = -0.15f; bool duel = Duel; if (duel && w.twin.ph < Utsushi.Ph.Kneel && to2 == 0) to2 = 0.09f; tilt = Mt.Damp(tilt, to2, 0.55f, h); kata = Mt.Damp(kata, duel ? 1 : 0, 0.7f, h);
            // 一騎うち：二人のまん中へ、目を寄せる（回るより、ずらす方が酔いにくい）
            { var q = duel ? (w.twin.me.p - H.p).Ground * 0.45f : V3.zero; float ql = q.Len; if (ql > 3) q = q * (3 / ql); naka.x = Mt.Damp(naka.x, q.x, 0.40f, h); naka.z = Mt.Damp(naka.z, q.z, 0.40f, h); }
            float hi = 0; for (int i = 0; i < w.f.Length; i++) { var o = w.f[i]; if (o.Gone || (o.p - H.p).Ground.Len > 5) continue; hi = MathF.Max(hi, o.p.y - H.p.y); } up = Mt.Damp(up, Mt.Clamp((hi - 0.8f) * 0.42f, 0, 1.1f), 0.14f, h); want += up * 1.2f; if (mild) { want = 5.0f + (want - 4.6f) * 0.40f; fov = 56; } if (duel) want = w.twin.ph < Utsushi.Ph.Kneel ? 6.8f + Mt.Clamp(((w.twin.me.p - H.p).Flat - 4) * 0.25f, 0, 1.2f) : 5.4f; d = Mt.Damp(d, want * zoom, mild ? 0.9f : 0.30f, h); if (!mild) fov = Mt.Damp(fov, 50 + (H.sprint > 0 ? 5 : 0) + (H.st == Rui.St.Dodge ? 3 : 0) - (w.moon > 0 ? 5 : 0), 0.12f, h);
            // 高さ：立っている床をなめらかに追う。ふつうに跳ぶ間は、ほとんど動かない。高く吹き上がる時と落ちる時は、遅れるほど速く追いつく
            if (H.ground) fy = Mt.Damp(fy, H.p.y, 0.16f, h); float rel = H.p.y - fy; if (rel > 1.6f) fy = H.p.y - 1.6f; else if (rel < -1.0f) fy = H.p.y + 1.0f; rel = H.p.y - fy; var g = H.p + V3.up * 1.15f; at.x = Mt.Damp(at.x, g.x, 0.05f, h); at.z = Mt.Damp(at.z, g.z, 0.05f, h);
            { float y = mild ? H.p.y + 1.15f + up * 0.5f - Mt.Clamp(rel, -0.6f, 1.2f) * 0.75f : g.y + up; if (!H.ground && H.vel.y < -5) { float fl = w.room.Floor(H.p); if (fl < H.p.y - 5) y = MathF.Max(y, w.safe.y + 0.2f); else if (mild) y += MathF.Min(0, H.vel.y + 9) * 0.10f; } fuki = !H.ground && H.vel.y > (fuki ? 0.5f : 11); saki = Mt.Damp(saki, fuki ? 1 : 0, fuki ? 0.05f : 0.30f, h); if (mild) y += saki * (Mt.Clamp(rel, -0.6f, 1.2f) * 0.75f + MathF.Max(0, H.vel.y) * SAKI); float e = MathF.Abs(y - at.y), hf = mild ? Mt.Lerp(0.26f, 0.075f, Mt.Sat((e - 0.7f) / 2.6f)) : H.ground ? 0.10f : 0.12f; at.y = Mt.Damp(at.y, y, hf, h); } Place(h);
            if (cine) { cine = false; cineT += h; float k = Mt.Step(0, MathF.Max(0.01f, cineS), cineT); cP = V3.Lerp(c0, cineP, k); cL = V3.Lerp(l0, cineL, k); cF = Mt.Lerp(f0, cineF, k); pos = cP; look = cL; fov = cF; } else shot = -1;
        }
        /// <summary>もうひとりのルイと向きあっている間</summary>
        bool Duel { get { return w.twin.On && w.twin.ph < Utsushi.Ph.Touch && w.twin.ph != Utsushi.Ph.Melt; } }
        /// <summary>一騎うちでは、ルイを左、影を右の奥に置く（ルイの真後ろに、影がかくれないように）。歩みよる時は、まっすぐ</summary>
        float Naname { get { return !Duel ? 0 : w.twin.ph < Utsushi.Ph.Kneel ? 0.15f : 0.04f; } }
        // ---- 見せ場のカメラ ----
        bool cine; int shot = -1; float cineT, cineS, cineF, cF, f0; V3 cineP, cineL, cP, cL, c0, l0;
        /// <summary>見せ場：この所から、ここを見る。n = 何番めの絵か（替わったら、sec 秒でうつる）。毎コマ呼ぶ間だけ続く</summary>
        public void Cine(int n, V3 p, V3 l, float f, float sec) { if (n != shot) { c0 = pos; l0 = look; f0 = fov; shot = n; cineT = 0; cineS = sec; } cine = true; cineP = p; cineL = l; cineF = f; }
        /// <summary>おだやかの時の、手だすけ。出だしも止まりもなめらかに、回る速さを変える
        ///   登る時：つぎの足場の方へ、ゆっくり向く（自分で見まわした後は、しばらく待つ）
        ///   歩く時：ななめ前へ走れば、その向きへゆっくり回る。まっすぐ手前へ走る時は回らない
        ///   戦う時：近くの影が画面の外へ出たら、そちらへゆっくり向く。走って離れる時は、走る向きを先にする
        ///   一騎うち：もうひとりのルイを、遠くても、いつも右の奥に入れておく</summary>
        void Ease(float h, float v)
        {
            float to = 0; var H = w.hero; if (follow > 0 && idle > (follow > 1 ? 0.35f : 0.6f))
            {
                float K = follow > 1 ? 1.5f : 1; bool run = v > 2 && H.st == Rui.St.Free; Foe b = null; bool du = Duel; if (du) { var q = (w.twin.me.p - H.p).Ground; if (q.Len > 1.5f) { float a = Mt.Wrap(q.Yaw - Naname - yaw), n = MathF.Abs(a), z = run ? 0.55f : 0.45f, s = n > 2.5f && MathF.Abs(turn) > 0.1f ? MathF.Sign(turn) : MathF.Sign(a); if (n > z) to = s * MathF.Min(Mt.Lerp(0.45f, 0.75f, Mt.Sat((n - 1.0f) / 0.8f)) * K, (n - z) * 1.2f + 0.05f); } }
                else if (w.alive > 0) { float m = run ? 4.5f : 9; for (int i = 0; i < w.f.Length; i++) { var o = w.f[i]; if (o.Gone) continue; float l = (o.p - H.p).Flat; if (o.st == Foe.St.Wind) l -= 3; if (l < m) { m = l; b = o; } } } if (du) { } else if (b != null) { if ((b.p - H.p).Flat > 1.4f) { float a = Mt.Wrap((b.p - pos).Yaw - yaw), n = MathF.Abs(a); if (n > 0.48f) to = MathF.Sign(a) * MathF.Min(0.75f * K, (n - 0.48f) * 1.8f + 0.1f); } }
                else if (w.alive == 0 && w.Lead(out var q) && Guide(q, out float gy) && (H.ground ? v > 1.2f && MathF.Abs(Mt.Wrap(H.vel.Yaw - gy)) < 1.9f : true) && idle > 0.9f) { float a = Mt.Wrap(gy - yaw), n = MathF.Abs(a); if (n > 0.22f) to = MathF.Sign(a) * MathF.Min(0.95f * K, (n - 0.22f) * 1.5f); }
                else if (run) { float a = Mt.Wrap(H.yaw - yaw), n = MathF.Abs(a); if (n > 0.10f) to = MathF.Sign(a) * MathF.Min(1.1f, (n - 0.10f) * 1.6f) * K * (n < 1.0f ? 0.85f : n < 1.75f ? 0.85f - 0.38f * MathF.Min(1, (n - 1.0f) / 0.4f) : MathF.Max(0, 0.47f - (n - 1.75f) * 0.55f)); }
            }
            turn = Mt.Damp(turn, to, idle == 0 ? 0.03f : 0.28f, h); yaw += turn * h;
        }
        /// <summary>道しるべと、その先をならした向き</summary>
        bool Guide(V3 q, out float gy) { var H = w.hero; var g = (q - H.p).Ground; var L = w.room.ways[w.area]; if (w.wi + 1 < L.Count) { var n = (L[w.wi + 1].p - H.p).Ground; g = g.Unit * 0.5f + n.Unit * 0.5f; } gy = g.Yaw; return (q - H.p).Flat > 1.0f && g.Len > 0.25f; }
        void Place(float h)
        {
            var f = V3.Dir(yaw); float pt = pitch + tilt, po = MathF.Max(pt, -0.10f), cp = MathF.Cos(po), sp = MathF.Sin(po); var u = new V3(-f.x * cp, sp, -f.z * cp); pos = at + naka + u * d; float fl = MathF.Max(w.room.sea + 0.1f, w.room.Floor(new V3(pos.x, w.hero.p.y + 3.2f, pos.z), 0)), need = MathF.Max(0, fl + 0.35f - pos.y); lift = h >= 1 ? need : Mt.Damp(lift, need, need > lift ? (need > 1.6f ? 0.17f : 0.07f) : 0.30f, h); if (need < 1.6f && lift < need - 0.25f) lift = MathF.Max(lift, MathF.Min(need - 0.25f, lift + 9 * h)); pos.y += lift; look = at + naka + f * 0.6f; if (kata > 0.001f) { var o = new V3(f.z, 0, -f.x) * (kata * (1.1f + 0.05f * d)); pos += o; look += o; } if (pt < po) look.y += MathF.Tan(po - pt) * (d + 0.6f);
        }
        public V3 Jolt { get { if (mild || shake <= 0.001f) return V3.zero; float s = shake * shake * 0.20f; return new V3(MathF.Sin(st * 71) * s, MathF.Sin(st * 83 + 1) * s, MathF.Sin(st * 62 + 2) * s); } }
    }
}
