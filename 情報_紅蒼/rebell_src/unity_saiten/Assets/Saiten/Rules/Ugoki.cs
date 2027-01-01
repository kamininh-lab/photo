using System;
using System.Collections.Generic;

namespace Saiten
{
    using B = Kyohei.B;

    /// <summary>
    /// 巨大騎兵の動き。骨の回転の表は持たず、体の重さ（ばね）と、蹄を置く場所から、毎コマ姿を出す。
    /// 蹄は地面に止まったまま動かない（足がすべらない）。脚は、付け根と蹄のあいだを 3 本の骨で折って合わせる。
    /// W・G = 骨の、世界での場所と向き。W0・G0 = 1 コマ前（上に立つ人を、いっしょに運ぶため）
    /// </summary>
    public sealed partial class Ugoki
    {
        public const int N = (int)B.N; public readonly V3[] W = new V3[N], W0 = new V3[N]; public readonly Q4[] G = new Q4[N], G0 = new Q4[N]; public V3 pos; public float yaw, time; static readonly V3[] R = Kyohei.Rest; static readonly Kyohei.B[] P = Kyohei.Par;

        // ---------- ばねで動く値 ----------
        public enum K { X, Y, Z, Pit, Rol, Yaw, Piv, N1p, N1y, N2p, N2y, Hp, Hy, Hr, Ago, Kp, Ky, Kr, Mp, My, Mr, Tp, Ty, Tr, O1, O2, O3, Oy, Go, Yw, Hw, Nx }
        const int KN = (int)K.Nx; readonly float[] a = new float[KN], v = new float[KN], q = new float[KN], w = new float[KN]; public float this[K k] { get { return a[(int)k]; } }
        /// <summary>k を、値 to へ。om = 速さ（1 = 大きな体がゆっくり、10 = たたきつける）</summary>
        public void To(K k, float to, float om = 1.6f) { q[(int)k] = to; w[(int)k] = om; }
        public void Kick(K k, float d) { v[(int)k] += d; }
        const float D = Mt.D2R;

        // ---------- 蹄 ----------
        /// <summary>mode 0 地についている 1 一歩ふみ出している 2 世界の場所 to へ引かれる 3 胴から見た場所 to へ引かれる（前足を上げる時）</summary>
        public struct Ashi { public V3 at, from, to, vel; public float t, dur, high, pitch, pit, bend, ben, yaw; public int mode; public bool fumi; }
        public readonly Ashi[] ashi = new Ashi[4]; static readonly V3[] Moto = { new V3(11, 0, 15), new V3(-11, 0, 15), new V3(12, 0, -27.5f), new V3(-12, 0, -27.5f) };
        /// <summary>出来事（音・水しぶき・ゆれ）。k: 0 足がつく 1 踏みつけ 2 膝がつく 3 槍が刺さる 4 両足が落ちる 5 身ぶるい始まり 6 棹立ち始まり 7 倒れた</summary>
        public struct Koto { public int k, i; public V3 p; public float v; public Koto(int k, int i, V3 p, float v) { this.k = k; this.i = i; this.p = p; this.v = v; } }
        public readonly List<Koto> koto = new List<Koto>();

        /// <summary>膝の裏の足場（足が地についてしばらくすると開く）と、腹の点検口の扉（0 閉じる 1 開く）</summary>
        public readonly float[] tana = { 1, 1 }, tanaT = new float[2]; public bool tanaOk = true; public float tobira, tobiraTo; const float TOJI = 1.047f; /// <summary>鎖ばしご 0 = 腹の中 1 = たれている</summary>
        public float hashigo, hashigoTo; float hyV, hy;
        // ---------- 腕・槍・盾・目 ----------
        public V3 te, teV, teTo, yariD = V3.up, yariTo = V3.up, hte, hteV, hteTo, miru; public float teOm = 2, yariOm = 2, hteOm = 2, miruW; /// <summary>槍を、柄のまわりに回した角（穂先のひらを上へ）。旗は、いつも下へたれる</summary>
        public float yariMaki, yariMakiTo, hata, hataTo; V3 yariV;
        /// <summary>歩く速さ（m/秒）と、歩みの位相</summary>
        public float haya; /// <summary>海の下へ沈んでいる深さ（始まりの場面で、海から立ち上がる時だけ）</summary>
        public float shizumi; public float phase = 0.30f; public bool aruku; public const float ISSHU = 7.2f, TSUKU = 0.66f; static readonly float[] Zure = { 0.75f, 0.25f, 0.0f, 0.5f };

        public Ugoki() { for (int i = 0; i < KN; i++) w[i] = 1.6f; for (int i = 0; i < 4; i++) ashi[i].at = Moto[i]; Oku(V3.zero, 0); }
        /// <summary>場所と向きを決めて、立たせる</summary>
        public void Oku(V3 p, float y) { pos = p; yaw = y; var r = Q4.Yaw(y); for (int i = 0; i < 4; i++) { ashi[i] = new Ashi { at = p + r * Moto[i], yaw = y }; } haya = 0; wantV = 0; phase = 0.30f; aruku = false; for (int i = 0; i < KN; i++) { a[i] = q[i] = 0; v[i] = 0; } waza = Waza.Nashi; yure = 0; sasatta = hiza = udeDame = sao = false; shizumi = 0; yariD = yariTo = V3.up; yariMaki = yariMakiTo = hata = hataTo = 0; Sugata(); te = teTo = W[(int)B.UdeR2]; hte = hteTo = W[(int)B.UdeL2]; Array.Copy(W, W0, N); Array.Copy(G, G0, N); }
        public V3 Mae { get { return V3.Dir(yaw); } }
        /// <summary>もとの姿の場所 p（m）が、いま世界のどこか</summary>
        public V3 At(B b, V3 p) { int i = (int)b; return W[i] + G[i] * (p - R[i]); }
        public V3 In(B b, V3 world) { int i = (int)b; return G[i].Inv * (world - W[i]) + R[i]; }
        /// <summary>骨 b にのった点 p が、この 1 コマで動いた量</summary>
        public V3 Hako(int b, V3 p) { return W[b] + G[b] * (G0[b].Inv * (p - W0[b])) - p; }

        // ---------- 1 コマ ----------
        public void Tick(float dt)
        {
            if (dt <= 0) return; time += dt; Array.Copy(W, W0, N); Array.Copy(G, G0, N); int n = Math.Max(1, (int)MathF.Ceiling(dt * 120)); float h = dt / n; for (int s = 0; s < n; s++) for (int i = 0; i < KN; i++) { v[i] += (w[i] * w[i] * (q[i] - a[i]) - 2 * w[i] * v[i]) * h; a[i] += v[i] * h; }
            Hiku(ref te, ref teV, teTo, teOm, dt); Hiku(ref hte, ref hteV, hteTo, hteOm, dt); Hiku(ref yariD, ref yariV, yariTo, yariOm, dt); yariD = yariD.Unit; yariMaki = Mt.Damp(yariMaki, yariMakiTo, 0.16f, dt); hata = Mt.DampAngle(hata, hataTo, 0.12f, dt);
            WazaTick(dt); pos += Mae * (haya * dt); Aruki(dt); for (int i = 0; i < 4; i++) Susumu(i, dt); for (int i = 0; i < 2; i++) { bool open = tanaOk && ashi[i].mode == 0 && (!aruku || haya < 0.1f) && !hiza; tanaT[i] = open ? tanaT[i] + dt : 0; float to = tanaT[i] > 0.5f ? 1 : 0, was = tana[i]; tana[i] = Mt.Move(tana[i], to, dt * (to > 0.5f ? 1.9f : 3.4f)); if (was < 1 && tana[i] >= 1) koto.Add(new Koto(9, i, W[(int)B.TanaR + i], 1)); } tobira = Mt.Move(tobira, tobiraTo, dt * 0.8f); hashigo = Mt.Move(hashigo, tobira > 0.6f ? hashigoTo : 0, dt * 0.62f); Sugata();
        }
        static void Hiku(ref V3 x, ref V3 vel, V3 to, float om, float dt) { int n = Math.Max(1, (int)MathF.Ceiling(dt * 120)); float h = dt / n; for (int i = 0; i < n; i++) { vel += ((to - x) * (om * om) - vel * (2 * om)) * h; x += vel * h; } }

        // ---------- 歩く ----------
        float wantV; /// <summary>歩けの合図。0 で止まる</summary>
        public void Aruke(float speed) { wantV = speed; if (speed > 0) aruku = true; }
        void Aruki(float dt)
        {
            haya = Mt.Move(haya, wantV, dt * 1.7f); if (!aruku) return; float was = phase; phase += dt / ISSHU; if (phase >= 1) phase -= 1; float go = Mt.Sat(haya / 3.4f), f = phase * Mt.TAU;
            for (int i = 0; i < 4; i++) { float p0 = Fr(was + Zure[i]), p1 = Fr(phase + Zure[i]); if (p0 < TSUKU && p1 >= TSUKU && ashi[i].mode == 0 && haya > 0.4f) { float d = (1 - TSUKU) * ISSHU; Fumidasu(i, pos + Mae * (haya * (d + TSUKU * ISSHU * 0.5f)) + Q4.Yaw(yaw) * Moto[i], d, i < 2 ? 6.2f : 4.6f); } }
            To(K.Y, -2.6f * go + 0.75f * go * MathF.Cos(2 * f + 0.6f), 3.2f); To(K.Rol, 1.5f * D * go * MathF.Sin(f + 0.9f), 2.6f); To(K.X, 1.1f * go * MathF.Sin(f + 0.5f), 2.4f); To(K.Pit, 1.1f * D * go * MathF.Sin(2 * f + 1.4f), 2.6f); To(K.Yaw, 1.3f * D * go * MathF.Sin(f + 2.1f), 2.4f); To(K.N1p, (3 + 3.6f * MathF.Sin(2 * f)) * D * go, 2.4f); To(K.N2p, (-1 + 2.4f * MathF.Sin(2 * f - 0.6f)) * D * go, 2.4f); To(K.Mp, 1.6f * D * go * MathF.Sin(2 * f + 2.4f), 2.2f); To(K.Mr, -1.8f * D * go * MathF.Sin(f + 0.4f), 2.2f); To(K.Oy, 7 * D * go * MathF.Sin(f + 1.8f), 1.6f);
            if (wantV <= 0 && haya < 0.05f) { bool all = true; for (int i = 0; i < 4; i++) if (ashi[i].mode == 1) all = false; if (all && !Soroeru()) { aruku = false; foreach (var k in new[] { K.Y, K.Rol, K.X, K.Pit, K.Yaw, K.N1p, K.N2p, K.Mp, K.Mr, K.Oy }) To(k, 0, 1.4f); } }
        }
        static float Fr(float x) { return x - MathF.Floor(x); }
        /// <summary>そろっていない足を、1 本ずつもどす。もどす足があれば true</summary>
        bool Soroeru() { int o = -1; float m = 3.2f; for (int i = 0; i < 4; i++) { if (ashi[i].mode != 0) continue; float d = (ashi[i].at - Koko(i)).Flat; if (d > m) { m = d; o = i; } } if (o < 0) return false; Fumidasu(o, Koko(o), 1.5f, 3.4f); return true; }
        public V3 Koko(int i) { return pos + Q4.Yaw(yaw) * Moto[i]; }
        /// <summary>足 i を、dur 秒で to へ踏み出す。high = 上げる高さ</summary>
        public void Fumidasu(int i, V3 to, float dur, float high, bool fumi = false) { ref var s = ref ashi[i]; s.from = Now(i); s.to = to.Ground; s.t = 0; s.dur = dur; s.high = high; s.mode = 1; s.fumi = fumi; s.vel = V3.zero; }
        V3 Now(int i) { return ashi[i].at; }
        /// <summary>足 i を、世界の場所へ引く（上げて待つ、膝を折る）</summary>
        public void Ageru(int i, V3 to, float om, float bend, float pit, bool dou = false) { ref var s = ref ashi[i]; int m = dou ? 3 : 2; if (s.mode != m) { s.vel = V3.zero; if (dou) s.at = Ue(s.at); else if (s.mode == 3) s.at = Shita(s.at); } s.mode = m; s.to = to; s.dur = om; s.ben = bend; s.pit = pit; }
        V3 Ue(V3 world) { return G[(int)B.Dou].Inv * (world - W[(int)B.Dou]); } V3 Shita(V3 lo) { return W[(int)B.Dou] + G[(int)B.Dou] * lo; }
        /// <summary>足 i の、いまの蹄の場所（世界）</summary>
        public V3 Hizume(int i) { return W[(int)B.MaeR3 + i * 4] - V3.up * 6.5f; }
        /// <summary>足 i を、その場所で地につける</summary>
        public void Tsukeru(int i, V3 at, int ev = 0) { ref var s = ref ashi[i]; s.mode = 0; s.at = at.Ground; s.pit = 0; s.ben = 0; s.vel = V3.zero; koto.Add(new Koto(ev, i, s.at, 1)); }
        void Susumu(int i, float dt)
        {
            ref var s = ref ashi[i]; s.yaw = Mt.DampAngle(s.yaw, yaw, 0.5f, dt); if (s.mode == 1)
            {
                s.t += dt / s.dur; float t = Mt.Sat(s.t), e = t * t * (3 - 2 * t); e = Mt.Lerp(e, t, 0.25f); var p = V3.Lerp(s.from, s.to, e); float up = MathF.Sin(MathF.PI * MathF.Pow(t, 0.82f)); if (s.fumi) up = t < 0.72f ? Mt.Step(0, 0.5f, t) : 1 - MathF.Pow((t - 0.72f) / 0.28f, 1.6f); p.y = Mt.Lerp(s.from.y, 0, t) + up * s.high; s.at = p;
                s.pitch = (t < 0.35f ? 38 * MathF.Sin(t / 0.35f * MathF.PI * 0.5f) : 38 * MathF.Cos((t - 0.35f) / 0.65f * MathF.PI * 0.62f)) * D * (s.fumi ? 0.4f : 1); s.bend = (i < 2 ? 62 : 22) * D * MathF.Sin(MathF.PI * MathF.Pow(t, 0.75f)); if (s.t >= 1) { s.mode = 0; s.at = s.to; s.pitch = 0; s.bend = 0; s.pit = 0; s.ben = 0; koto.Add(new Koto(s.fumi ? 1 : 0, i, s.at, s.fumi ? 1 : Mt.Sat(0.4f + haya / 6))); }
            }
            else if (s.mode >= 2) { Hiku(ref s.at, ref s.vel, s.to, s.dur, dt); s.pitch = Mt.Damp(s.pitch, s.pit, 0.7f / MathF.Max(s.dur, 0.5f), dt); s.bend = Mt.Damp(s.bend, s.ben, 0.7f / MathF.Max(s.dur, 0.5f), dt); }
            else
            {
                s.bend = Mt.Damp(s.bend, 0, 0.15f, dt); float bk = V3.Dot(W[(int)B.MaeR0 + i * 4] - s.at, Mae) - (i < 2 ? 2 : 2.5f); s.pitch = aruku ? Mt.Clamp((bk - 6) * 4.2f, 0, 30) * D : Mt.Damp(s.pitch, 0, 0.15f, dt);
            }
        }

        // ---------- 姿 ----------
        static float An(V3 d) { return MathF.Atan2(d.z, -d.y); }
        void Sugata()
        {
            var root = Q4.Yaw(yaw); W[0] = pos; G[0] = root; int d = (int)B.Dou; var gd = root * Q4.Axis(V3.up, A(K.Yaw)) * Q4.Axis(V3.right, A(K.Pit)) * Q4.Axis(V3.fwd, A(K.Rol)); G[d] = gd;
            // Piv = 1 のとき、後ろ足の付け根を軸に回る（棹立ち）
            var pv = new V3(0, 2, -19); W[d] = pos + root * (R[d] + new V3(A(K.X), A(K.Y), A(K.Z))) + (root * pv - gd * pv) * A(K.Piv);
            Ko(B.Kubi1, Ang(A(K.N1p), A(K.N1y), 0)); Ko(B.Kubi2, Ang(A(K.N2p), A(K.N2y), 0)); Ko(B.Atama, Ang(A(K.Hp), A(K.Hy), A(K.Hr))); Ko(B.Ago, Ang(A(K.Ago), 0, 0));
            for (int i = 0; i < 4; i++) Leg(i, gd); float t = time; float sw = Mt.Wave(t * 0.55f, 0) * 1.6f * D;
            Ko(B.O1, Ang(A(K.O1) + sw, A(K.Oy) * 0.6f + Mt.Wave(t * 0.42f, 2) * 2.4f * D, 0)); Ko(B.O2, Ang(A(K.O2) + sw * 1.4f, A(K.Oy) + Mt.Wave(t * 0.42f - 0.5f, 2) * 4 * D, 0)); Ko(B.O3, Ang(A(K.O3) + sw * 2, A(K.Oy) * 1.4f + Mt.Wave(t * 0.42f - 1, 2) * 6 * D, 0));
            float br = MathF.Sin(t * 0.9f) * 0.5f * D; Ko(B.Koshi, Ang(A(K.Kp), A(K.Ky), A(K.Kr))); Ko(B.Mune, Ang(A(K.Mp) + br, A(K.My), A(K.Mr))); Q4 kb = Ang(A(K.Tp) - br, A(K.Ty), A(K.Tr)); if (miruW > 0.001f) kb = Q4.Mix(kb, Miru(), miruW); Ko(B.Kabuto, kb);
            Ude(0, a[(int)K.Yw], te, new V3(0.55f, -0.75f, -0.5f)); Ude(1, a[(int)K.Hw], hte, new V3(-0.85f, -0.5f, -0.35f)); int y = (int)B.Yari; W[y] = W[(int)B.UdeR2]; var yq = Q4.FromTo(V3.up, yariD) * Q4.Yaw(yaw + yariMaki); G[y] = a[(int)K.Yw] < 0.001f ? G[(int)B.UdeR2] : Q4.Mix(G[(int)B.UdeR2], yq, Mt.Sat(a[(int)K.Yw])); { var dn = G[y].Inv * new V3(0, -1, 0); float m = MathF.Sqrt(dn.x * dn.x + dn.z * dn.z), kk = Mt.Step(0.35f, 0.75f, m); hataTo = MathF.Atan2(-dn.x * kk, -(dn.z * kk - (1 - kk))); int ht = (int)B.Hata; G[ht] = G[y] * Q4.Yaw(hata); W[ht] = W[y] + G[y] * (R[ht] - R[y]); } Ko(B.Tate, Q4.id);
            for (int i = 0; i < 2; i++) Ko(B.TanaR + i, Ang((1 - tana[i]) * -86 * D, 0, 0)); Ko(B.Tobira, Ang(0, 0, (1 - tobira) * TOJI)); { int hs = (int)B.Hashigo; W[hs] = At(B.Dou, R[hs]) + V3.up * ((1 - Mt.Step(0, 1, hashigo)) * (Kyohei.HASHIGO_L - 1)); G[hs] = Q4.Yaw(yaw + A(K.Yaw)) * Q4.Axis(V3.fwd, Mt.Wave(t * 0.5f, 7) * 1.1f * D) * Q4.Axis(V3.right, Mt.Wave(t * 0.43f, 8) * 1.6f * D); } float kz = 1 + 0.4f * Mt.Wave(t * 0.7f, 1); Ko(B.Man1, Ang(-1.2f * D * kz - A(K.Mp) * 0.7f, 0, 0)); Ko(B.Man2, Ang(-1.6f * D * kz * Mt.Wave(t * 0.8f, 3) - A(K.Mp) * 0.3f, Mt.Wave(t * 0.6f, 2) * 1.2f * D, 0)); Ko(B.Man3, Ang((-2.2f - 2.4f * Mt.Wave(t * 0.9f, 5)) * D, Mt.Wave(t * 0.6f - 0.6f, 2) * 2 * D, 0)); if (shizumi > 0) for (int i = 0; i < N; i++) W[i].y -= shizumi;
        }
        float A(K k) { return a[(int)k]; }
        static Q4 Ang(float p, float y, float r) { return Q4.Yaw(y) * Q4.Axis(V3.right, p) * Q4.Axis(V3.fwd, r); }
        void Ko(B b, Q4 loc) { int i = (int)b, p = (int)P[i]; G[i] = G[p] * loc; W[i] = W[p] + G[p] * (R[i] - R[p]); }
        Q4 Miru() { int k = (int)B.Kabuto, m = (int)B.Mune; var o = W[m] + G[m] * (R[k] - R[m]) + G[m] * new V3(0, 6, 4); var l = G[m].Inv * (miru - o); float yy = Mt.Clamp(l.Yaw, -1.15f, 1.15f), pp = Mt.Clamp(-MathF.Atan2(l.y, MathF.Max(l.Flat, 0.1f)), -0.6f, 0.85f); return Ang(pp, yy, 0); }

        void Leg(int i, Q4 gd)
        {
            int b = (int)B.MaeR0 + i * 4; bool mae = i < 2; ref var s = ref ashi[i]; V3 H = W[(int)B.Dou] + gd * (R[b] - R[(int)B.Dou]); Q4 ry, foot; V3 T; if (s.mode == 3) { ry = gd; foot = gd * Q4.Axis(V3.right, s.pitch); T = Shita(s.at) + gd * new V3(0, 6.5f, 0); } else { ry = Q4.Yaw(s.yaw); foot = ry * Q4.Axis(V3.right, s.pitch); float z = s.pitch >= 0 ? 7.1f : -3.7f; T = s.at + ry * new V3(0, 0, z) + foot * new V3(0, 6.5f, -z); }
            var dl = gd.Inv * (T - H); float dx = R[b + 3].x - R[b].x, r2 = dl.x * dl.x + dl.y * dl.y, yy = -MathF.Sqrt(MathF.Max(r2 - dx * dx, 1)), psi = MathF.Atan2(dl.y, dl.x) - MathF.Atan2(yy, dx), tau = MathF.Atan2(dl.z, -yy), Ds = MathF.Sqrt(yy * yy + dl.z * dl.z);
            V3 ra = R[b + 1] - R[b], rb = R[b + 2] - R[b + 1], rc = R[b + 3] - R[b + 2]; float la = MathF.Sqrt(ra.y * ra.y + ra.z * ra.z), lb = MathF.Sqrt(rb.y * rb.y + rb.z * rb.z), lc = MathF.Sqrt(rc.y * rc.y + rc.z * rc.z), ta0 = An(ra), tb0 = An(rb), tc0 = An(rc), f1, f2;
            if (mae)
            {
                float fk = (tc0 - tb0) * 0.6f - s.bend, E = MathF.Sqrt(lb * lb + lc * lc + 2 * lb * lc * MathF.Cos(fk)); if (Ds > la + E - 0.03f) { E = MathF.Min(Ds - la + 0.03f, lb + lc); fk = -MathF.Acos(Mt.Clamp((E * E - lb * lb - lc * lc) / (2 * lb * lc), -1, 1)); } float de = MathF.Atan2(lc * MathF.Sin(fk), lb + lc * MathF.Cos(fk));
                float cs = Mt.Clamp((Ds * Ds - la * la - E * E) / (2 * la * E), -0.98f, 1); f1 = MathF.Acos(cs) - de; f2 = fk;
            }
            else
            {
                float lo = 0.02f, hi = 2.05f, m = 1; for (int it = 0; it < 18; it++) { m = (lo + hi) * 0.5f; if (Han(la, lb, lc, (tb0 - ta0) * m, (tc0 - tb0) * m + s.bend * Mt.Sat(m)) > Ds) lo = m; else hi = m; } f1 = (tb0 - ta0) * m; f2 = (tc0 - tb0) * m + s.bend * Mt.Sat(m);
            }
            float ez = lb * MathF.Sin(f1) + lc * MathF.Sin(f1 + f2), ed = la + lb * MathF.Cos(f1) + lc * MathF.Cos(f1 + f2), ta = tau - MathF.Atan2(ez, ed), tb = ta + f1, tc = tb + f2; var sd = gd * Q4.Axis(V3.fwd, psi); G[b] = sd * Q4.Axis(V3.right, ta0 - ta); G[b + 1] = sd * Q4.Axis(V3.right, tb0 - tb); G[b + 2] = sd * Q4.Axis(V3.right, tc0 - tc); G[b + 3] = foot; W[b] = H; W[b + 1] = H + G[b] * ra; W[b + 2] = W[b + 1] + G[b + 1] * rb; W[b + 3] = W[b + 2] + G[b + 2] * rc;
        }
        static float Han(float a, float b, float c, float f1, float f2) { float x = a + b * MathF.Cos(f1) + c * MathF.Cos(f1 + f2), y = b * MathF.Sin(f1) + c * MathF.Sin(f1 + f2); return MathF.Sqrt(x * x + y * y); }

        /// <summary>腕（s = 0 右 1 左）。k = 0 なら胸について行くだけ、1 なら手を H へ</summary>
        void Ude(int s, float k, V3 H, V3 pole)
        {
            int b = (int)B.UdeR0 + s * 3, m = (int)B.Mune; Ko((B)b, Q4.id); Ko((B)(b + 1), Q4.id); Ko((B)(b + 2), Q4.id); if (k < 0.001f) return; k = Mt.Sat(k); var S = W[b]; V3 ra = R[b + 1] - R[b], rb = R[b + 2] - R[b + 1]; float la = ra.Len, lb = rb.Len; var d = H - S; float D = Mt.Clamp(d.Len, MathF.Abs(la - lb) + 0.5f, la + lb - 0.05f); d = d.Unit; var pl = G[m] * pole; pl = (pl - d * V3.Dot(pl, d)).Unit; float c = Mt.Clamp((la * la + D * D - lb * lb) / (2 * la * D), -1, 1); var E = S + d * (la * c) + pl * (la * MathF.Sqrt(1 - c * c)); var h = S + d * D;
            var g0 = Q4.FromTo((G[m] * ra).Unit, (E - S).Unit) * G[m]; var g1 = Q4.FromTo((g0 * rb).Unit, (h - E).Unit) * g0; G[b] = Q4.Mix(G[b], g0, k); W[b + 1] = W[b] + G[b] * ra; G[b + 1] = Q4.Mix(G[b + 1], g1, k); W[b + 2] = W[b + 1] + G[b + 1] * rb; G[b + 2] = G[b + 1];
        }
    }
}
