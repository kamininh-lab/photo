using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>1 コマの操作。x・y は、カメラから見た向き（倒した量 0〜1）。〜J は、いま押した所</summary>
    public struct Te { public float x, y, lx, ly; public bool tobu, tsuku, nage, uke, nigi, me, tobuJ, tsukuJ, nageJ, ukeJ, nigiJ, meJ; public float camYaw; public float Len { get { return MathF.Min(1, MathF.Sqrt(x * x + y * y)); } } }

    /// <summary>
    /// 採点する人（？？？）の体。歩く・跳ぶ・登る・よじ登る・滑る・かわす。
    /// 足場は動く巨人なので、毎コマ、のっている骨といっしょに運ばれる（Atari.Hako）。向きの「上」は、いつも世界の上
    /// </summary>
    public sealed partial class Otoko
    {
        /// <summary>Tatsu 立つ・歩く Tobu 空中 Noboru 登る Yojiru 縁をよじ登る Suberu 線を滑る Kawasu かわす Tsuku 突く Modoru 線で戻る Yoroke よろけ Ochita 海へ落ちた Engi 演技（台本が動かす） Uke 受ける</summary>
        public enum J { Tatsu, Tobu, Noboru, Yojiru, Suberu, Kawasu, Tsuku, Modoru, Yoroke, Ochita, Engi }
        public const float TAKASA = 1.85f, HABA = 0.34f, NOBORI = 0.42f;
        public readonly Atari a; public readonly Ugoki u; public V3 p, v, vb; public float yaw; public J j = J.Tobu; public float jt, time; /// <summary>のっている（つかんでいる）骨。-1 = なし</summary>
        public int bone = -1; public V3 ashi = V3.up; public float oy; /// <summary>足をついた面の種類</summary>
        public int menF;
        // 登る
        V3 lc, ln; public V3 cTen, cN = V3.up, cU = V3.up; public float toberu, tobiT, mute; V3 tobiD; public float aku = 1; public bool shigami; public float suberi; public float noboriV; public V3 noboriM;
        // よじ登る（はじめと終わりは、骨から見た場所）
        V3 y0, y1; int yb; float ylen;
        // 落ちる
        public float take, coyote; public struct Ashiba { public bool ok, tsuri; public int bone; public V3 l, n; public float yaw; } public Ashiba saigo; float saigoT;
        /// <summary>出来事（音・土けむり・ふるえ）</summary>
        public struct Koto { public string k; public V3 p; public float v; public Koto(string k, V3 p, float v = 1) { this.k = k; this.p = p; this.v = v; } }
        public readonly List<Koto> koto = new List<Koto>(); void Ev(string k, float w = 1) { koto.Add(new Koto(k, p, w)); }
        /// <summary>歩く速さの倍率、中（機関室）にいる、歩いた長さ（足音と、足の動きの位相）</summary>
        public float haya = 1, ayumi; public bool naka; public bool umi { get { return bone < 0 && p.y < Shima.SUI; } }
        /// <summary>演技の時の、体の向き（壁に立つ、など）。muku が true の間だけ使う</summary>
        public bool muku; public Q4 mukiQ = Q4.id; /// <summary>演技の動き（J.Engi のとき）。engiKara が 0 以上なら、その秒から始める</summary>
        public string engi = "taiki"; public float engiRate = 1, engiKara = -1, engiFade = 0.22f; public int engiCon = 2, engiTate = 2; public void Engi(string id, float rate = 1, float from = 0, float fade = 0.22f, int con = 2, int tate = 2) { if (j != J.Engi) Set(J.Engi); engi = id; engiRate = rate; engiKara = from; engiFade = fade; engiCon = con; engiTate = tate; }
        public Func<float, float, float> jimen = (x, z) => Shima.Take(x, z);

        public Otoko(Ugoki u, Atari a) { this.u = u; this.a = a; }
        public V3 Mae { get { return V3.Dir(yaw); } } public V3 Mune { get { return j == J.Noboru ? cTen + cN * NOBORI : p + V3.up * 1.15f; } } /// <summary>見える足もと（段をのぼった時のかくつきを、ならす）</summary>
        public V3 Mi { get { return p + V3.up * oy; } }
        public void Oku(V3 q, float y, J k = J.Tatsu) { p = q; yaw = y; v = vb = V3.zero; j = k; jt = 0; bone = -1; oy = 0; take = q.y; aku = 1; saigo = new Ashiba { ok = true, bone = -1, l = q, yaw = y }; }
        public void Set(J k) { j = k; jt = 0; if (k != J.Engi) muku = false; }

        // ---------- 1 コマ ----------
        public void Tick(ref Te t, float dt)
        {
            time += dt; jt += dt; mute -= dt; noruna -= dt; toberu -= dt; oy = Mt.Damp(oy, 0, 0.045f, dt); if (j == J.Engi) return;
            // のっている骨に運ばれる
            if (Atari.Ugoku(bone) && j != J.Noboru && j != J.Modoru) { var d = a.Hako(bone, p); if (d.Sq > 4) d = d.Unit * 2; p += d; vb = d * (1 / dt); var f = a.Mawasu(bone, Mae); f.y = 0; if (f.Sq > 0.2f) yaw = f.Yaw; } else if (bone < 0 && j != J.Tobu) vb = V3.zero;
            V3 want = V3.zero; float L = t.Len; if (L > 0.12f) want = (V3.Dir(t.camYaw) * t.y + V3.Dir(t.camYaw + Mt.PI / 2) * t.x).Unit * Mt.Step(0.1f, 0.85f, L); Waza(ref t, want, dt);
            switch (j)
            {
                case J.Tatsu: Aruku(ref t, want, dt); break; case J.Tobu: Tobu(ref t, want, dt); break; case J.Noboru: Noboru(ref t, dt); break; case J.Yojiru: Yojiru(dt); break;
                case J.Suberu: Suberu(ref t, dt); break; case J.Kawasu: Kawasu(want, dt); break; case J.Tsuku: Tsuku(ref t, want, dt); break; case J.Modoru: Modoru(dt); break; case J.Yoroke: Yoroke(dt); break; case J.Ochita: break;
            }
            // どこかで地面の下へ抜けても、地面の上へもどす（備え）
            if (!naka && j != J.Noboru && j != J.Yojiru && j != J.Modoru && j != J.Ochita && j != J.Suberu) { float h = jimen(p.x, p.z); if (p.y < h - 0.6f) { p.y = h; if (j == J.Tobu) Tsuku2(new Atari.Ten { p = p, n = V3.up, bone = -1, f = 0 }, p); } }
            if (j == J.Noboru) { float cost = 0.010f + 0.020f * Mt.Sat(noboriV / 2.4f); cost += u.yure * (shigami ? 0.075f : 0.30f); aku = MathF.Max(0, aku - cost * akuHeri * dt); if (aku <= 0) { Hanasu(cN * 1.5f); Ev("chikaratsuki"); } } else if (j == J.Tatsu || j == J.Suberu) aku = MathF.Min(1, aku + dt * 0.55f);
            Oboeru(dt);
        }
        public float akuHeri = 1;
        void Oboeru(float dt) { saigoT += dt; if (saigoT < 0.35f || u.yure > 0.15f || bone >= (int)Kyohei.B.UdeL0 && bone <= (int)Kyohei.B.UdeL2 || bone == (int)Kyohei.B.Tate) return; if (j == J.Tatsu && ashi.y > 0.8f && !kado) { saigoT = 0; saigo = new Ashiba { ok = true, bone = bone, l = a.In(bone, p), n = V3.up, yaw = yaw }; } else if (j == J.Noboru && tobiT <= 0) { saigoT = 0; saigo = new Ashiba { ok = true, tsuri = true, bone = bone, l = lc, n = ln, yaw = yaw }; } }
        /// <summary>最後の足場の、いまの場所</summary>
        public V3 Saigo { get { return a.Out(saigo.bone, saigo.l) + (saigo.tsuri ? a.OutD(saigo.bone, saigo.n) * NOBORI : V3.up * 0.1f); } }

        // ---------- 足場 ----------
        const float TATERU = 0.62f; bool kado; /// <summary>この面に立てるか。紅い毛は、ほぼ平らな所だけ（坂なら、つかまって登る）。首の装甲は、ゆれてすべる</summary>
        static float Tateru(in Atari.Ten g) { return (g.f & Atari.TSUKAMU) != 0 ? 0.90f : g.bone == (int)Kyohei.B.Kubi1 || g.bone == (int)Kyohei.B.Kubi2 ? 0.86f : TATERU; }
        /// <summary>q の真下の足場。up だけ上から、down だけ下まで</summary>
        bool Shita(V3 q, float up, float down, out Atari.Ten t)
        {
            bool ok = a.Ray(q + V3.up * up, -V3.up, up + down, Atari.MARUGOTO, out t); if (!naka) { float h = jimen(q.x, q.z); if (h <= q.y + up && h >= q.y - down && (!ok || h > t.p.y)) { t = new Atari.Ten { p = new V3(q.x, h, q.z), n = V3.up, bone = -1, f = 0, d = q.y + up - h }; ok = true; } } return ok;
        }
        /// <summary>壁から押し出す。触れた壁のうち、いちばん向かい合っている物を返す</summary>
        bool Kabe(V3 toward, out Atari.Ten wall)
        {
            wall = default; bool hit = false; float best = -0.2f; for (int it = 0; it < 3; it++)
            {
                bool any = false; for (int h = 0; h < 2; h++)
                {
                    var c = p + V3.up * (h == 0 ? 0.86f : 1.46f); a.Tama(c, HABA, Atari.MARUGOTO); float deep = 0.002f; V3 push = V3.zero; foreach (var e in a.ten) { if (e.n.y > TATERU || e.n.y < -0.75f) continue; var nh = e.n.Ground; float l = nh.Len; if (l < 0.2f) continue; float pen = HABA - e.d; if (pen > deep) { deep = pen; push = nh * (MathF.Min(pen / l, 0.5f) / l); } float g = -V3.Dot(e.n, toward); if (g > best) { best = g; wall = e; hit = true; } }
                    if (push.Sq > 0) { p += push; any = true; var pn = push.Unit; float vn = V3.Dot(v, pn); if (vn < 0) v -= pn * vn; }
                }
                if (!any) break;
            }
            return hit;
        }

        // ---------- 立つ・歩く ----------
        public float hashiri = 6.4f;
        void Aruku(ref Te t, V3 want, float dt)
        {
            float top = hashiri * haya * (ukeru ? 0.42f : 1) * (umi ? 0.86f : 1); var w = want * top; v.y = 0; var dv = w - v; float ac = (want.Sq > 0.01f ? 34 : 44) * dt; if (dv.Len > ac) dv = dv.Unit * ac; v += dv; if (want.Sq > 0.02f && !ukeru) yaw = Mt.DampAngle(yaw, want.Yaw, 0.045f, dt);
            float was = p.y; var from = p; p += v * dt; bool kabe = Kabe(want.Sq > 0.01f ? want.Unit : Mae, out var wall); ayumi += (p - from).Flat;
            if (!Ashimoto(0.72f, 0.55f, out var g)) { coyote = 0.10f; Set(J.Tobu); v += Kagiru(vb); take = p.y; bone = -1; return; }
            float dy = g.p.y - p.y; p.y = g.p.y; oy -= dy; oy = Mt.Clamp(oy, -0.7f, 0.7f); bone = g.bone; menF = g.f; ashi = g.n;
            if (g.n.y < Tateru(g)) { if ((g.f & Atari.TSUKAMU) != 0 && Tsukamaru(p + V3.up * 0.5f, 0.9f, -g.n, 0)) return; var dn = (g.n * g.n.y - V3.up); dn = dn.Unit; p += dn * ((TATERU - MathF.Min(g.n.y, TATERU)) * 16 * dt + 2.2f * dt); }
            if (t.tobuJ && !ukeru) { Haneru(); return; }
            if (kabe && want.Sq > 0.2f) { if ((wall.f & Atari.TSUKAMU) != 0 && Tsukamaru(p + V3.up * 1.15f + want.Unit * 0.2f, 0.75f, want.Unit, 0.35f)) return; osu += dt; if (osu > 0.09f && Yojireru(want.Unit, 1.30f)) return; } else osu = 0;
            if (t.nigi && (jt > 0.25f || t.nigiJ || u.yure > 0.05f) && ShigamiTsuku()) return;
            // 身ぶるい：立ったままだと、ほうり出される
            if (Atari.Ugoku(bone) && u.yure > 0.4f && !naka) { yureT += dt; if (yureT > 0.42f) { yureT = 0; var k = V3.Dir(yaw + 1.9f * MathF.Sin(time * 7)); Set(J.Tobu); v = k * 4.5f + V3.up * 7.5f; take = p.y; bone = -1; mute = 0.5f; Ev("furiotosu"); return; } } else yureT = 0;
        }
        float yureT; /// <summary>足もとか、まわりの、つかめる所にしがみつく</summary>
        public bool ShigamiTsuku() { if (menF == Atari.TSUKAMU && bone >= 0 && Tsukamaru(p + V3.up * 0.5f, 0.9f, V3.up * -1, 0.2f, true)) return true; return Tsukamaru(p + V3.up * 1.0f, 1.5f, Mae, -0.3f) || Tsukamaru(p + V3.up * 0.6f, 1.6f, V3.up * -1, 0.0f, true); }
        float osu;
        static V3 Kagiru(V3 b) { b.y = Mt.Clamp(b.y, -4, 4); float l = b.Flat; if (l > 9) { b.x *= 9 / l; b.z *= 9 / l; } return b; }
        /// <summary>足もとを、まん中と四方で調べる（ふちに立てるように）</summary>
        bool Ashimoto(float up, float down, out Atari.Ten g)
        {
            kado = false; if (Shita(p, up, down, out g) && g.n.y >= Tateru(g)) return true; bool ok = g.p.Sq > 0 && g.n.Sq > 0.5f && g.p.y > p.y - down - 0.01f && g.n.y > 0; var best = g; bool bok = false; for (int i = 0; i < 6; i++) { var o = V3.Dir(i * Mt.PI / 3) * 0.27f; if (Shita(p + o, up, down, out var q) && q.n.y >= Tateru(q) && (!bok || q.p.y > best.p.y)) { best = q; bok = true; } } if (bok) { g = best; kado = true; return true; } return ok;
        }
        void Haneru() { Set(J.Tobu); float h = 8.7f; v += Kagiru(vb); v.y = h + Mt.Clamp(vb.y, 0, 3); take = p.y; bone = -1; toberu = 0; Ev("tobu"); }

        // ---------- 空中 ----------
        public const float OMOSA = 22; public float ochiru;
        void Tobu(ref Te t, V3 want, float dt)
        {
            coyote -= dt; if (coyote > 0 && t.tobuJ) { v.y = 0; vb = V3.zero; Haneru(); return; } if (jt > 0.10f && !t.tobu && v.y > 3.2f) v.y -= 34 * dt; v.y -= OMOSA * dt; if (v.y < -38) v.y = -38; var h = v.Ground; var w = want * 6.2f; var dv = w - h; float ac = (want.Sq > 0.01f ? 15 : 3) * dt; if (dv.Len > ac) dv = dv.Unit * ac; if (want.Sq > 0.01f || h.Len > 7) { v.x += dv.x; v.z += dv.z; } if (want.Sq > 0.02f) yaw = Mt.DampAngle(yaw, want.Yaw, 0.10f, dt);
            var was = p; p += v * dt; take = MathF.Max(take, p.y); ochiru = take - p.y; bool kabe = Kabe(want.Sq > 0.01f ? want.Unit : v.Ground.Unit, out var wall);
            if (v.y > 0 && a.Ray(p + V3.up * 1.0f, V3.up, 0.95f, Atari.MARUGOTO, out _)) v.y = MathF.Min(v.y, 0);
            if (mute <= 0) { var dir = want.Sq > 0.05f ? want.Unit : v.Ground.Len > 1 ? v.Ground.Unit : Mae; if (Tsukamaru(p + V3.up * 1.15f + dir * 0.15f, t.nigi ? 1.5f : 0.85f, dir, t.nigi ? -0.4f : 0.15f)) return; if (v.y < 3 && want.Sq > 0.1f && kabe && Yojireru(want.Unit, 1.9f)) return; }
            if (v.y <= 0.5f) { float fall = MathF.Max(0, was.y - p.y); if (Shita(p + V3.up * fall, 0.75f, fall + 0.02f, out var g) && (g.p.y >= p.y - 0.02f)) { if (g.n.y >= Tateru(g)) { Tsuku2(g, was); return; } if ((g.f & Atari.TSUKAMU) != 0 && mute <= 0 && Tsukamaru(p + V3.up * 0.8f, 1.2f, -g.n, 0)) return; p.y = g.p.y; var nn = g.n; float vn = V3.Dot(v, nn); if (vn < 0) v -= nn * vn; p += nn * 0.03f; } }
        }
        void Tsuku2(Atari.Ten g, V3 was) { float hi = take - g.p.y; p.y = g.p.y; bone = g.bone; ashi = g.n; menF = g.f; v.y = 0; if (bone >= 0) { var b = Kagiru(a.Hako(bone, p) * 60); v -= b.Ground * 0.7f; } if (g.bone < 0 && !naka && hi > mizuOchi) { Ochita(); return; } Set(J.Tatsu); if (hi > 5.5f) { v *= 0.5f; Ev("chakuchi_o", hi); } else Ev("chakuchi", hi); osu = 0; }
        /// <summary>これより高い所から海へ落ちたら、余裕が 1 つへる</summary>
        public float mizuOchi = 13;
        void Ochita() { Set(J.Ochita); v = V3.zero; Ev("ochita"); }

        // ---------- つかまる・登る ----------
        /// <summary>q の近くの、つかめる所へつかまる。dir = その面へ向かう向き</summary>
        public bool Tsukamaru(V3 q, float rad, V3 dir, float min, bool fuse = false) { if (aku < 0.03f) return false; if (!a.Chikai(q, rad, Atari.TSUKAMU, -dir, min, out var r)) return false; if (r.n.y > 0.90f && !fuse) return false; if (Fusagari(r.p + r.n * NOBORI, r.n, 0.24f) > 0.12f) return false; bone = r.bone; lc = a.In(bone, r.p); ln = a.InD(bone, r.n); cTen = r.p; cN = r.n; cU = UeMuki(cN, yaw); v = V3.zero; Set(J.Noboru); tobiT = 0; suberi = 0; noboriV = 0; Ev("tsukamu"); Shisei(1); return true; }
        /// <summary>面の上での「上」。ほとんど水平な面では、カメラの奥が上</summary>
        static V3 UeMuki(V3 n, float cam) { var up = V3.up - n * n.y; var f = V3.Dir(cam) * (n.y < 0 ? -1 : 1); f = f - n * V3.Dot(f, n); float w = Mt.Step(0.70f, 0.90f, MathF.Abs(n.y)); return V3.Lerp(up.Unit, f.Unit, w).Unit; }
        /// <summary>胸のまわりが、装甲にめりこんでいる深さ</summary>
        float Fusagari(V3 c, V3 n, float r) { a.Tama(c, r, Atari.KABE); float d = 0; foreach (var e in a.ten) d = MathF.Max(d, r - e.d); return d; }
        void Hanasu(V3 kick) { Set(J.Tobu); v = kick; take = p.y; bone = -1; mute = 0.35f; Shisei(1); }
        void Noboru(ref Te t, float dt)
        {
            cTen = a.Out(bone, lc); var n = a.OutD(bone, ln); cN = n; shigami = t.nigi; cU = UeMuki(n, t.camYaw); var f = -n; var R = V3.Cross(cU, f).Unit; float sp = 2.7f; V3 m = cU * t.y + R * t.x; float L = MathF.Min(1, m.Len); if (L < 0.15f) { m = V3.zero; L = 0; } else m = m.Unit; float go = L * sp;
            // 身ぶるいのとき、ふんばっていないと、ずり落ちる
            if (u.yure > 0.25f) { go *= shigami ? 0 : 0.35f; if (!shigami) { suberi += dt * u.yure; go = 0; m = cU * -1; go = 1.6f * u.yure; if (suberi > 2.2f) { Hanasu(n * 4); Ev("furiotosu"); return; } } } else suberi = MathF.Max(0, suberi - dt);
            if (t.tobuJ && tobiT <= 0 && toberu <= 0) { if (t.Len > 0.3f && t.y > -0.5f) { tobiT = 0.40f; toberu = 0.62f; tobiD = m; aku = MathF.Max(0.02f, aku - 0.022f * akuHeri); Ev("tobitsuku"); } else { yaw = n.Yaw; Hanasu(n.Ground.Unit * 5.0f + V3.up * 5.5f); Ev("tobu"); return; } }
            float reach = NOBORI + 0.60f; if (tobiT > 0) { tobiT -= dt; m = tobiD - n * V3.Dot(tobiD, n); m = m.Sq < 0.01f ? cU : m.Unit; go = 7.4f * Mt.Step(0, 0.10f, tobiT + 0.02f); reach = 1.75f; }
            noboriV = Mt.Damp(noboriV, go, 0.05f, dt); noboriM = m; if (go > 0.01f && m.Sq > 0.1f)
            {
                // 体の中心 b を、面から NOBORI だけ離したまま動かす。面のかど（とがった所）でも、つかむ所が止まらない
                bool moved = false; for (int it = 0; it < 3 && !moved; it++)
                {
                    var b0 = cTen + n * NOBORI; var b1 = b0 + m * (go * dt); if (!a.Chikai(b1, reach, Atari.TSUKAMU, n, -0.15f, out var r)) break; var od = b1 - r.p; float ol = od.Len; var no = ol > 0.05f && V3.Dot(od, r.n) > 0 ? od * (1 / ol) : r.n; if (V3.Dot(no, r.n) < 0.2f) no = r.n; var b2 = r.p + no * NOBORI; if (V3.Dot(b2 - b0, m) < go * dt * 0.04f && tobiT <= 0) break;
                    a.Tama(b2, 0.27f, Atari.KABE); float deep = 0.05f; V3 wn = V3.zero; foreach (var e in a.ten) { float pen = 0.27f - e.d; if (pen > deep && V3.Dot(e.n, m) < -0.05f) { deep = pen; wn = e.n; } }
                    if (wn.Sq > 0.1f) { var m2 = m - wn * V3.Dot(m, wn); m2 -= n * V3.Dot(m2, n); if (m2.Len < 0.25f) break; m = m2.Unit; go *= 0.8f; continue; }
                    float mx = MathF.Max(go * dt * 1.8f, 0.07f); var st = b2 - b0; if (st.Len > mx) b2 = b0 + st.Unit * mx; var nn = V3.Lerp(n, no, 1 - MathF.Pow(0.5f, dt / 0.045f)).Unit; bone = r.bone; cTen = b2 - nn * NOBORI; lc = a.In(bone, cTen); ln = a.InD(bone, nn); cN = nn; moved = true;
                }
                if (!moved) { if (tobiT > 0) { if (tobiT < 0.2f) { var k = m * 5.5f + V3.up * 3; tobiT = 0; Hanasu(k + n * 0.5f); mute = 0.12f; return; } } if (V3.Dot(m, cU) > 0.35f && NoboriKiru()) return; noboriV = 0; }
                else if (V3.Dot(m, cU) > 0.35f && (jt > 0.25f) && NoboriKiru()) return;
            }
            if (MathF.Abs(t.x) > 0.5f && MathF.Abs(t.y) < 0.6f && tobiT <= 0 && jt > 0.3f && MathF.Abs(cN.y) < 0.5f && Yoko(t.x)) return;
            Shisei(dt); if (cN.y > 0.72f && !t.nigi && u.yure < 0.1f && !u.sao && tobiT <= 0 && Shita(p, 1.6f, 1.2f, out var g0) && g0.n.y > MathF.Max(0.72f, Tateru(g0))) { p = g0.p; bone = g0.bone; Set(J.Tatsu); v = V3.zero; return; }
            if (t.y < -0.35f && tobiT <= 0 && Shita(p, 0.55f, 0.12f, out var g) && g.n.y > 0.75f && ((g.f & Atari.TSUKAMU) == 0 || g.n.y > 0.90f)) { var q = g.p + n.Ground.Unit * 0.25f; p = new V3(q.x, g.p.y, q.z); bone = g.bone; Set(J.Tatsu); v = V3.zero; Ev("oriru"); return; }
        }
        /// <summary>登っている時の、足もとの場所と向き（つかんでいる所から決まる）</summary>
        void Shisei(float dt) { p = cTen + cN * NOBORI - cU * 1.12f; var f = -cN; if (f.Flat > 0.3f) yaw = f.Ground.Yaw; else yaw = cU.Yaw; oy = 0; }
        /// <summary>上に足場があれば、登りきる</summary>
        bool NoboriKiru()
        {
            var f = -cN; var fg = f.Flat > 0.3f ? f.Ground.Unit : cU.Ground.Unit; for (int i = 0; i < 3; i++) { var q = cTen + cU * 0.9f + fg * (0.55f + i * 0.35f); if (Shita(q, 1.15f, 0.55f, out var g) && g.n.y > MathF.Max(0.78f, Tateru(g)) && g.p.y > cTen.y + 0.15f && Akiteru(g.p) && Tooru(g.p, fg)) { Hajimeru(g, 0.62f); return true; } } return Yoko(0) ;
        }
        /// <summary>となりの足場へ、横から移る。side = 棒を倒した横の向き（0 なら両がわを調べる）</summary>
        bool Yoko(float side)
        {
            var R = V3.Cross(cU, -cN).Ground.Unit; var o = cTen + cN * NOBORI; for (int s = 0; s < 2; s++) { float g = side == 0 ? (s == 0 ? 1 : -1) : MathF.Sign(side); for (int i = 0; i < 3; i++) for (int z = 0; z < 2; z++) { var q = o + R * (g * (0.75f + 0.40f * i)) + cN.Ground.Unit * (z * 0.6f); q.y = p.y + 0.4f; if (!Shita(q, 0.95f, 0.75f, out var e) || e.n.y < MathF.Max(0.78f, Tateru(e)) || !Akiteru(e.p)) continue; if (e.bone < 0) continue; var from = new V3(o.x, MathF.Max(e.p.y + 0.9f, p.y + 0.9f), o.z); var d = new V3(e.p.x, from.y, e.p.z) - from; if (a.Ray(from, d.Unit, d.Len, Atari.MARUGOTO, out _)) continue; Hajimeru(e, 0.42f); return true; } if (side != 0) break; } return false;
        }
        /// <summary>つかんでいる所から、上の足場 q へ、面にさえぎられずに越えられるか</summary>
        bool Tooru(V3 q, V3 fg) { for (int i = 0; i < 2; i++) { var s = cTen + cN * 0.35f; s.y = q.y + 0.45f + i * 0.7f; float L = V3.Dot(q - s, fg) + 0.1f; if (L > 0 && a.Ray(s, fg, L, Atari.MARUGOTO, out _)) return false; } return true; }
        bool Akiteru(V3 q) { if (a.Ray(q + V3.up * 0.25f, V3.up, 1.55f, Atari.MARUGOTO, out _)) return false; a.Tama(q + V3.up * 1.15f, 0.26f, Atari.MARUGOTO); foreach (var e in a.ten) if (0.26f - e.d > 0.08f && e.n.y < 0.7f) return false; return true; }
        /// <summary>前の段（高さ max まで）を、よじ登る</summary>
        bool Yojireru(V3 dir, float max) { for (int i = 0; i < 3; i++) { var q = p + dir * (0.5f + 0.28f * i); if (Shita(q, max + 0.05f, -0.30f, out var g) && g.n.y > MathF.Max(0.75f, Tateru(g)) && g.p.y > p.y + 0.38f && Akiteru(g.p) && !a.Ray(p + V3.up * (g.p.y - p.y + 1.0f), dir, 0.5f + 0.28f * i, Atari.MARUGOTO, out _)) { yaw = dir.Yaw; Hajimeru(g, 0.22f + 0.20f * (g.p.y - p.y)); return true; } } return false; }
        void Hajimeru(Atari.Ten g, float len) { yb = g.bone; y0 = a.In(yb, p); y1 = a.In(yb, g.p); ylen = len; bone = yb; ashi = g.n; menF = g.f; Set(J.Yojiru); v = V3.zero; Ev("yojiru"); }
        /// <summary>よじ登る先のふち（世界）</summary>
        public V3 YojiruSaki { get { return a.Out(yb, y1); } }
        public float YojiruT { get { return Mt.Sat(jt / MathF.Max(ylen, 0.01f)); } }
        void Yojiru(float dt) { float s = YojiruT; V3 A = a.Out(yb, y0), B = a.Out(yb, y1); float uy = Mt.Step(0, 0.72f, s), h = Mt.Step(0.35f, 1, s); p = new V3(Mt.Lerp(A.x, B.x, h), Mt.Lerp(A.y, B.y, uy) + 0.12f * MathF.Sin(uy * Mt.PI), Mt.Lerp(A.z, B.z, h)); oy = 0; if (s >= 1) { p = B; Set(J.Tatsu); v = V3.zero; bone = yb; } }

        // ---------- かわす ----------
        public float muteki, yokeT, yokeru = 0.66f; public bool kawasuUshiro; V3 kd; void Kawasu(V3 want, float dt) { float s = jt / 0.44f; var from = p; p += kd * (13.5f * (1 - 0.75f * s) * dt); Kabe(kd, out _); if (Ashimoto(0.72f, 0.6f, out var g)) { float dy = g.p.y - p.y; p.y = g.p.y; oy -= dy; bone = g.bone; ashi = g.n; } else if (bone >= 0 && bone < Atari.JI) { p = from; fuchi = true; } else { Set(J.Tobu); v = kd * 7 + Kagiru(vb); take = p.y; bone = -1; return; } if (s >= 1) { v = fuchi ? V3.zero : kd * 4; Set(J.Tatsu); } } bool fuchi;
        public void HajimeKawasu(V3 dir) { kawasuUshiro = dir.Sq <= 0.05f; kd = dir.Sq > 0.05f ? dir.Unit : -Mae; if (dir.Sq > 0.05f) yaw = kd.Yaw; Set(J.Kawasu); fuchi = false; muteki = MathF.Max(muteki, 0.34f); yokeT = yokeru; Ev("kawasu"); }

        // ---------- よろけ ----------
        void Yoroke(float dt) { v *= MathF.Pow(0.03f, dt); p += v * dt; Kabe(v.Unit, out _); if (Ashimoto(0.72f, 0.6f, out var g)) { p.y = g.p.y; bone = g.bone; ashi = g.n; } else { Set(J.Tobu); take = p.y; bone = -1; return; } if (jt > 0.55f) Set(J.Tatsu); }
        /// <summary>打たれる。from = 来た向き、力は m/秒</summary>
        public bool Utareru(V3 dir, float power) { if (muteki > 0 || j == J.Engi || j == J.Ochita || j == J.Modoru) return false; muteki = 1.3f; var k = dir.Ground.Unit; if (j == J.Noboru || j == J.Tobu || j == J.Suberu) { if (j == J.Noboru) { aku = MathF.Max(0.05f, aku - 0.25f); Ev("utareta"); return true; } Hanasu(k * power * 0.6f + V3.up * 2); } else { v = k * power; Set(J.Yoroke); } Ev("utareta"); return true; }
    }
}
