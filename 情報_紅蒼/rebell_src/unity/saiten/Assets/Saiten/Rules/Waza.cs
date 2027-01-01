using System;

namespace Saiten
{
    using B = Kyohei.B;

    /// <summary>巨大騎兵のわざ。どれも、予備動作 → 動き → すき、の順。時刻 wt（秒）で、ばねの行き先を置きかえるだけなので、とちゅうで変わっても姿がとばない</summary>
    public sealed partial class Ugoki
    {
        /// <summary>頭の上をはらう手の速さ</summary>
        public float haraiOm = 6.0f;
        public enum Waza { Nashi, Fumi, Buru, Sao, Hiza, Tatsu, Ojigi, Tsuki, Nuku, Udeochi, Harai, Kuzure, Tateru, Nemuri }
        public Waza waza; public float wt; int wi; V3 wp; float wn; bool wflag; /// <summary>槍が刺さっている、ひざをついている、右腕が動かない、立ち上がっている</summary>
        public bool sasatta, hiza, udeDame, sao; /// <summary>身ぶるいの強さ 0〜1（つかまる人の、握力のへり）</summary>
        public float yure;
        public void Yare(Waza w, int i = 0, V3 p = default, float n = 0) { waza = w; wt = 0; wi = i; wp = p; wn = n; wflag = false; }
        public bool Hima { get { return waza == Waza.Nashi; } }
        bool T(float t, float dt) { return wt >= t && wt - dt < t; }
        void Owari() { waza = Waza.Nashi; yure = 0; }
        /// <summary>深く刺す時の、槍のひねり（穂先の平らな面が上を向き、わたれる）</summary>
        public static float MAKI1 = 157.9f * D;
        void Kubi(float n1, float n2, float h, float ago, float om) { To(K.N1p, n1 * D, om); To(K.N2p, n2 * D, om); To(K.Hp, h * D, om); To(K.Ago, ago * D, om * 1.3f); }
        void Modoru(float om) { foreach (var k in new[] { K.X, K.Y, K.Z, K.Pit, K.Rol, K.Yaw, K.N1p, K.N1y, K.N2p, K.N2y, K.Hp, K.Hy, K.Hr, K.Ago, K.Kp, K.Ky, K.Kr, K.Mp, K.My, K.Mr, K.Tp, K.Ty, K.Tr, K.O1, K.O2, K.O3, K.Oy }) To(k, 0, om); }

        void WazaTick(float dt)
        {
            if (waza == Waza.Nashi) { yure = Mt.Damp(yure, 0, 0.2f, dt); return; } wt += dt; float t = wt; var m = Mae;
            switch (waza)
            {
                // 前足 wi を、wp へ踏みつける。1.9 秒かけて上げ、海に影を落としてから、落とす
                case Waza.Fumi:
                    if (T(0.01f, dt)) { { float hi = wn > 0 ? wn : 17; Ageru(wi, wp.Ground + V3.up * hi - m * (3 * hi / 17), 2.3f, 74 * D * hi / 17, 34 * D * hi / 17); } To(K.Pit, -5.5f * D, 1.7f); To(K.Y, 0.8f, 1.7f); To(K.Rol, (wi == 0 ? -2.4f : 2.4f) * D, 1.8f); To(K.X, wi == 0 ? -1.6f : 1.6f, 1.8f); Kubi(-8, -6, 12, 6, 2); To(K.Mp, 4 * D, 1.8f); }
                    if (wn > 0) yure = 0.34f * Mt.Step(0.2f, 0.7f, t) * (1 - Mt.Step(2.4f, 2.9f, t)); if (T(1.95f, dt)) { Ageru(wi, wp.Ground, wn > 0 ? 5 : 12, 0, 0); To(K.Pit, 4.2f * D, 7); To(K.Y, -2.6f, 7); To(K.Rol, (wi == 0 ? 1.4f : -1.4f) * D, 6); Kubi(14, 6, -4, 16, 5); To(K.Mp, 9 * D, 5); }
                    if (t > 1.95f && !wflag && ashi[wi].at.y < 0.6f) { wflag = true; Tsukeru(wi, ashi[wi].at, 1); }
                    if (T(3.0f, dt)) { Modoru(1.2f); To(K.Pit, 1.6f * D, 1.2f); To(K.Y, -1.2f, 1.2f); } if (t > 4.8f) { Modoru(1.1f); Owari(); } break;
                // 身ぶるい：首を下げて息を吸い（0.9 秒）、体をゆする
                case Waza.Buru:
                    {
                        float len = wn > 0 ? wn : 2.6f; if (T(0.01f, dt)) { Kubi(13, 11, 9, 14, 2.4f); To(K.Y, -1.4f, 2.4f); } if (T(0.95f, dt)) koto.Add(new Koto(5, 0, At(B.Dou, new V3(0, 56, 0)), 1));
                        if (t > 0.95f && t < 0.95f + len) { float u = t - 0.95f, e = Mt.Step(0, 0.35f, u) * (1 - Mt.Step(len - 0.5f, len, u)), s = MathF.Sin(u * 5.6f), c = MathF.Sin(u * 5.6f - 1.1f); yure = e; To(K.Rol, 5.2f * D * e * s, 9); To(K.X, 1.5f * e * c, 9); To(K.Yaw, 3.0f * D * e * c, 8); To(K.N1y, -9 * D * e * c, 8); To(K.N2y, -13 * D * e * MathF.Sin(u * 5.6f - 2.0f), 8); To(K.Hr, 12 * D * e * MathF.Sin(u * 5.6f - 2.8f), 8); To(K.Mr, -4 * D * e * c, 7); To(K.Oy, 26 * D * e * c, 6); To(K.N1p, (13 - 12 * u) * D * e, 3); }
                        if (T(0.95f + len, dt)) Modoru(1.6f); if (t > 0.95f + len + 1.0f) Owari(); break;
                    }
                // 棹立ち：沈む → 立つ（wn 秒）→ 落ちる
                case Waza.Sao:
                    {
                        float hold = wn > 0 ? wn : 5.0f, up = 1.15f, dn = up + 1.7f + hold; if (T(0.01f, dt)) { To(K.Y, -4.2f, 2.4f); To(K.Pit, 5 * D, 2.4f); To(K.Piv, 1, 2.4f); Kubi(-10, -8, 22, 20, 2.4f); To(K.Mp, 8 * D, 2.2f); }
                        if (T(up, dt)) { sao = true; koto.Add(new Koto(6, 0, At(B.Atama, new V3(0, 80, 52)), 1)); To(K.Pit, -47 * D, 1.75f); To(K.Y, -8.5f, 2); To(K.Z, 3, 2); Kubi(16, 14, 24, 26, 2); To(K.Kp, 14 * D, 1.8f); To(K.Mp, 14 * D, 1.8f); To(K.Tp, 10 * D, 1.8f); To(K.O1, 24 * D, 1.6f); To(K.O2, 14 * D, 1.5f); }
                        if (t > up && t < dn) { float u = t - up; for (int i = 0; i < 2; i++) { float s = MathF.Sin(u * 2.3f + i * 2.6f); Ageru(i, new V3(i == 0 ? 10 : -10, -31 + 4 * s, 33 + 5 * MathF.Cos(u * 2.3f + i * 2.6f)), 2.4f, (72 + 14 * s) * D, 40 * D, true); } float g = Mt.Step(1.5f, 2.2f, u); yure = 0.35f * g; To(K.Rol, 1.8f * D * g * MathF.Sin(u * 1.7f), 3); To(K.Yaw, 2.4f * D * g * MathF.Sin(u * 1.1f), 2.4f); }
                        if (T(dn, dt)) { To(K.Pit, 3 * D, 3.0f); To(K.Y, -3.2f, 3.0f); To(K.Z, 0, 2.4f); Kubi(6, 4, 0, 8, 3); To(K.Kp, 0, 2); To(K.Mp, 10 * D, 2.4f); To(K.Tp, 0, 2); To(K.O1, 0, 2); To(K.O2, 0, 2); To(K.Rol, 0, 3); To(K.Yaw, 0, 3); for (int i = 0; i < 2; i++) Ageru(i, Koko(i), 4.6f, 20 * D, 10 * D); }
                        if (t > dn && !wflag && A(K.Pit) > -7 * D && MathF.Min(ashi[0].at.y, ashi[1].at.y) < 2.5f) { wflag = true; sao = false; for (int i = 0; i < 2; i++) Tsukeru(i, ashi[i].at, 0); koto.Add(new Koto(4, 0, (ashi[0].at + ashi[1].at) * 0.5f, 1)); To(K.Pit, 5 * D, 6); To(K.Y, -4.5f, 6); yure = 0; }
                        if (T(dn + 1.9f, dt)) { Modoru(1.3f); To(K.Piv, 0, 1.2f); } if (t > dn + 3.0f) { sao = false; Owari(); } break;
                    }
                // 片ひざをつく（wi の前足）
                case Waza.Hiza:
                    {
                        int o = 1 - wi; float sg = wi == 1 ? 1 : -1; if (T(0.01f, dt)) { Kubi(-16, -12, -6, 30, 3.2f); To(K.Rol, 2.4f * sg * D, 5); To(K.X, -1.4f * sg, 4); To(K.Mp, -7 * D, 3); koto.Add(new Koto(5, 1, At(B.Atama, new V3(0, 78, 56)), 0.6f)); } if (T(0.75f, dt)) Fumidasu(o, Koko(o) + m * 17, 1.25f, 4.5f);
                        if (T(1.35f, dt)) { Ageru(wi, pos + Q4.Yaw(yaw) * new V3(Moto[wi].x, -3.6f, -13), 2.6f, 108 * D, 84 * D); To(K.Y, -15.5f, 2.2f); To(K.Pit, 15.5f * D, 2.2f); To(K.Rol, 5.0f * sg * D, 2.2f); To(K.X, -1.8f * sg, 2); To(K.Z, 2, 2); Kubi(10, 4, 10, 12, 1.8f); To(K.Mp, 12 * D, 2); To(K.Tp, 8 * D, 2); }
                        if (!wflag && t > 1.6f && W[(int)B.MaeR2 + wi * 4].y < 6.2f) { wflag = true; hiza = true; var kn = W[(int)B.MaeR2 + wi * 4]; koto.Add(new Koto(2, wi, kn.Ground, 1)); Kick(K.Y, -2); } if (t > 4.2f) { hiza = true; Kubi(16, 10, 8, 6, 1); Owari(); } break;
                    }
                case Waza.Tatsu:
                    if (T(0.01f, dt)) { hiza = false; Modoru(1.15f); To(K.Piv, 0, 1.2f); for (int i = 0; i < 4; i++) if ((ashi[i].at - Koko(i)).Flat > 2 || ashi[i].mode >= 2) { if (ashi[i].mode == 3) Ageru(i, Koko(i), 2, 0, 0); } }
                    if (T(0.6f, dt)) for (int i = 0; i < 2; i++) if (ashi[i].mode >= 2) { ashi[i].at.y = MathF.Max(ashi[i].at.y, 0); Fumidasu(i, Koko(i), 1.7f, 5); } if (T(2.4f, dt)) for (int i = 0; i < 4; i++) if (ashi[i].mode == 0 && (ashi[i].at - Koko(i)).Flat > 3) Fumidasu(i, Koko(i), 1.5f, 4); if (t > 4.2f) Owari(); break;
                // お辞儀（始まりの場面）
                case Waza.Ojigi:
                    if (T(0.01f, dt)) { Fumidasu(0, Koko(0) + m * 9, 1.6f, 4); Kubi(-6, -4, 10, 0, 1.8f); } if (T(1.2f, dt)) { To(K.Y, -4.5f, 1.6f); To(K.Pit, 8 * D, 1.6f); Kubi(34, 22, 20, 0, 1.7f); To(K.Kp, 9 * D, 1.7f); To(K.Mp, 15 * D, 1.7f); To(K.Tp, 20 * D, 1.7f); koto.Add(new Koto(8, 0, At(B.Atama, new V3(0, 66, 66)).Ground, 1)); }
                    if (T(4.2f, dt)) Modoru(1.3f); if (T(5.2f, dt)) Fumidasu(0, Koko(0), 1.6f, 4); if (t > 7) Owari(); break;
                // 槍：wp（世界。毎コマ Nerau で動かせる）をねらい、ふりおろす。wi = 1 なら刺さったままになる
                case Waza.Tsuki:
                    {
                        if (T(0.01f, dt)) { sasatta = false; te = W[(int)B.UdeR2]; teV = V3.zero; yariD = G[(int)B.Yari] * V3.up; yariV = V3.zero; yariMakiTo = wi == 1 ? MAKI1 : Mt.PI / 2; To(K.Yw, 1, 5); To(K.My, 16 * D, 2); To(K.Ky, 5 * D, 2); To(K.Mp, -8 * D, 2); }
                        if (t < 2.0f) { teTo = At(B.Mune, new V3(19, 97, -15)); teOm = 3.4f; var d = (wp - teTo).Unit; yariTo = (d + V3.up * (0.95f * Mt.Step(0, 0.9f, t)) - At3(B.Mune, V3.right) * -0.25f).Unit; yariOm = 3.2f; }
                        if (T(2.0f, dt)) { To(K.My, -8 * D, 7); To(K.Mp, 13 * D, 7); To(K.Kp, 5 * D, 6); }
                        if (t >= 2.0f && t < 2.0f + (wi == 1 ? 999 : 1.15f)) { teTo = TeNoBasho(); teOm = 13; yariTo = (wp - te).Unit; yariOm = 15; if (!wflag && t > 2.12f && V3.Dot(yariD, yariTo) > 0.9985f) { wflag = true; koto.Add(new Koto(3, wi, wp, 1)); if (wi == 1) { sasatta = true; Kubi(-4.9f, 0, 4.9f, 0, 3.4f); } } if (wi == 1 && t > 2.9f) { waza = Waza.Nashi; break; } }
                        if (wi == 0 && T(3.15f, dt)) { To(K.My, 0, 1.8f); To(K.Mp, 0, 1.8f); To(K.Kp, 0, 1.8f); To(K.Ky, 0, 1.8f); teOm = 2.2f; yariOm = 2.2f; } if (wi == 0 && t >= 3.15f) { teTo = At(B.UdeR2, R[(int)B.UdeR2]); teTo = At(B.Mune, R[(int)B.UdeR2]); yariTo = At3(B.Mune, V3.up); if (T(4.3f, dt)) { To(K.Yw, 0, 3); yariMakiTo = 0; } if (t > 5.2f) Owari(); } break;
                    }
                case Waza.Nuku: sasatta = false; if (T(0.01f, dt)) { Kubi(0, 0, 0, 0, 1.6f); To(K.My, 0, 1.8f); To(K.Mp, 0, 1.8f); To(K.Kp, 0, 1.8f); To(K.Ky, 0, 1.8f); teOm = 2; yariOm = 2; } teTo = At(B.Mune, R[(int)B.UdeR2]); yariTo = At3(B.Mune, V3.up); if (T(1.6f, dt)) To(K.Yw, 0, 3); if (t > 2.6f) Owari(); break;
                // 右肩を解かれて、腕がだらりと落ちる。槍は、はなさない
                case Waza.Udeochi: if (T(0.01f, dt)) { if (sasatta) Kubi(0, 0, 0, 0, 1.6f); sasatta = false; udeDame = true; To(K.Yw, 1, 6); To(K.Mr, -7 * D, 2.2f); To(K.Mp, 6 * D, 2); To(K.My, 5 * D, 2); koto.Add(new Koto(5, 2, W[(int)B.UdeR0], 0.7f)); } if (t > 3.0f) Owari(); break;
                // 左手で、頭の上をはらう。wi = 0 左から右 / 1 右から左
                case Waza.Harai:
                    {
                        float g = wi == 0 ? -1 : 1; if (T(0.01f, dt)) { hte = W[(int)B.UdeL2]; hteV = V3.zero; To(K.Hw, 1, 4); To(K.Mr, 3 * D, 2); koto.Add(new Koto(10, wi, W[(int)B.UdeL2], 1)); }
                        if (t < 1.35f) { hteTo = At(B.Mune, new V3(wi == 0 ? -19 : 9, 111.5f, wi == 0 ? 3 : 7)); hteOm = 4.2f; } if (T(1.35f, dt)) koto.Add(new Koto(11, wi, W[(int)B.UdeL2], 1)); if (t >= 1.35f && t < 2.2f) { hteTo = At(B.Mune, new V3(wi == 0 ? 12 : -17, 108.6f, 0)); hteOm = haraiOm; }
                        if (t >= 2.2f) { hteTo = At(B.Mune, R[(int)B.UdeL2]); hteOm = 2.4f; } if (T(3.1f, dt)) { To(K.Hw, 0, 3); To(K.Mr, 0, 2); } if (t > 3.9f) Owari(); break;
                    }
                // 町の方へ、くずれはじめる
                case Waza.Kuzure:
                    if (T(0.01f, dt)) { Kubi(-10, -8, 6, 24, 1.8f); To(K.Pit, -3 * D, 1.6f); To(K.Mp, -10 * D, 1.6f); } if (T(1.6f, dt)) { Fumidasu(1, Koko(1) + m * 11, 1.6f, 3); To(K.Pit, 9 * D, 0.9f); To(K.Y, -7, 0.9f); To(K.Mp, 20 * D, 0.9f); To(K.Kp, 8 * D, 0.9f); Kubi(18, 12, 10, 10, 0.9f); } if (T(3.6f, dt)) { Fumidasu(0, Koko(0) + m * 14, 1.5f, 2.4f); To(K.Pit, 15 * D, 0.8f); To(K.Y, -11, 0.8f); To(K.Z, 6, 0.8f); } if (t > 6.5f) Owari(); break;
                // 動かないはずの右腕が動き、槍を海へ立てる。体は、そこで止まる
                case Waza.Tateru:
                    if (T(0.01f, dt)) { te = W[(int)B.UdeR2]; teV = V3.zero; yariD = G[(int)B.Yari] * V3.up; udeDame = false; To(K.Yw, 1, 6); } { var ft = pos + Q4.Yaw(yaw) * new V3(15, 0, 47); if (t < 1.5f) { teTo = At(B.Mune, new V3(20, 104, 12)); teOm = 2.4f; yariTo = (V3.up * -1 + m * 0.5f).Unit; yariOm = 2.6f; } else { teTo = V3.Lerp(ft + V3.up * 59, At(B.Mune, new V3(16, 86, 22)), 0.35f); teTo = ft + (teTo - ft).Unit * 59; teOm = 7; yariTo = (ft - te).Unit; yariOm = 9; if (!wflag && t > 1.75f && V3.Dot(yariD, yariTo) > 0.998f && (te - teTo).Len < 3) { wflag = true; koto.Add(new Koto(3, 2, ft, 1.4f)); Kick(K.Pit, -5 * D); To(K.Pit, 11 * D, 2.6f); To(K.Y, -9.5f, 2.4f); } } }
                    if (wflag && t > 5) waza = Waza.Nemuri; break;
                case Waza.Nemuri: break;
            }
        }
        /// <summary>槍の先 wp まで、柄の長さだけはなれた、手の場所。近い所（馬の頭）を突く時は、わきの下にかかえる形になる</summary>
        public const float YARI_L = 60.5f; V3 TeNoBasho() { var s = W[(int)B.UdeR0]; var d = wp - s; if (d.Len < 57) d = wp - At(B.Mune, WAKI); return wp - d.Unit * YARI_L; } public static V3 WAKI = new V3(21, 82.5f, -13);
        V3 At3(B b, V3 d) { return G[(int)b] * d; }
        /// <summary>槍のねらい先を動かす（ふりおろす直前まで）</summary>
        public void Nerau(V3 p) { if (waza == Waza.Tsuki && wt < 1.75f || sasatta) wp = p; }
        /// <summary>刺さった槍と、垂れた腕を、体について行かせる。毎コマ、Tick の前に呼ぶ</summary>
        public void Tsuzuki()
        {
            if (sasatta && waza != Waza.Tsuki) { teTo = TeNoBasho(); teOm = 13; yariTo = (wp - te).Unit; yariOm = 15; }
            if (udeDame) { teTo = At(B.Mune, new V3(18, 66.5f, 1)); teOm = 3; yariTo = (Mae * 0.55f + V3.up * -1 + Q4.Yaw(yaw) * V3.right * 0.10f).Unit; yariOm = 2.2f; }
        }
    }
}
