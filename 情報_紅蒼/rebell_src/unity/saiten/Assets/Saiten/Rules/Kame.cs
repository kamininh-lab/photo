using System;

namespace Saiten
{
    /// <summary>
    /// うしろから追うカメラ。巨人の体に当たれば手前へ寄り、登る時は背中がわへ、ゆっくり回る。
    /// 酔わないように：ひとりでに回る速さは 1 秒に 50 度まで、体がゆれても画面はゆらさない（人だけがゆれる）
    /// </summary>
    public sealed class Kame
    {
        readonly Sekai w; public float yaw, pitch = 0.05f, fov = 56, shita = 1; public V3 pos, look, mae = V3.fwd; V3 at; float d = 7.5f, idle, turn, tp, atY; public float zoom = 1; /// <summary>画面のゆれの大きさ（0 = なし。はじめから 0）</summary>
        public float yureK; float yure, tm; /// <summary>巨人を見る（ボタンを押しているあいだ）</summary>
        public bool miru; float miruK, y0, p0; /// <summary>ひとりでに向いてほしい所（無ければ使わない）。強さ 0〜1</summary>
        public V3 mato; public float matoK; /// <summary>人が、カメラに近すぎて見えない割合</summary>
        public float sukasu; public bool jidou = true; /// <summary>人とカメラのあいだにある物を、切りぬいて見せる割合</summary>
        public float kiri; float wantS; /// <summary>画面の横 ÷ 縦（見える側が、毎こま書く）。縦長の画面では、物語の絵の置き方を変える</summary>
        public float yoko = 1.78f;
        public Kame(Sekai w) { this.w = w; }
        public void Muku(float y, float p = 0.05f) { yaw = Mt.Wrap(y); pitch = p; turn = 0; idle = 0; }
        /// <summary>カメラを、人の背中（登っている時は、体の面の正面）へ、すっともどす</summary>
        public void Senaka() { var o = w.o; seT = 0.42f; seY = o.j == Otoko.J.Noboru && o.cN.Flat > 0.25f ? (-o.cN).Yaw : o.yaw; } float seT, seY;
        public void Tobu() { at = Goal(); atY = at.y; d = 7.5f; wantS = 0; Oku(1); }
        public void Yurasu(float a) { yure = MathF.Min(1, MathF.Max(yure, a)); }
        V3 Goal() { var o = w.o; return o.j == Otoko.J.Noboru ? o.cTen + o.cN * Otoko.NOBORI + V3.up * 0.45f : o.Mi + V3.up * 1.45f; }
        static V3 Muki(float y, float p) { float c = MathF.Cos(p); return new V3(MathF.Sin(y) * c, -MathF.Sin(p), MathF.Cos(y) * c); }
        public V3 Migi { get { return new V3(MathF.Cos(yaw), 0, -MathF.Sin(yaw)); } }

        public void Tick(float dt, float lx, float ly)
        {
            var o = w.o; var u = w.u; tm += dt; yure = MathF.Max(0, yure - dt * 1.6f); if (MathF.Abs(lx) + MathF.Abs(ly) > 0.0004f) { idle = 0; miruK = MathF.Max(0, miruK - dt * 3); } else idle += dt; yaw += lx; pitch = Mt.Clamp(pitch + ly, -1.15f, 1.25f); if (seT > 0) { seT -= dt; float k = 1 - MathF.Exp(-dt * 13); yaw = Mt.Wrap(yaw + Mt.Wrap(seY - yaw) * k); pitch += (0.05f - pitch) * k; if (MathF.Abs(lx) + MathF.Abs(ly) > 0.01f) seT = 0; }
            float to = 0, tq = 0, oc = u.yure > 0.1f && !w.naka ? 0.11f : 0.040f; bool nob = o.j == Otoko.J.Noboru; if (jidou && !miru)
            {
                if (nob && idle > 0.8f) { float a = MathF.Abs(o.cN.y) < 0.92f && o.cN.Flat > 0.25f ? Mt.Wrap((-o.cN).Yaw - yaw) : 0, n = MathF.Abs(a); if (n > 0.20f) to = MathF.Sign(a) * MathF.Min(0.86f, (n - 0.20f) * 1.5f); float gp = o.cN.y < -0.25f ? -0.55f : o.cN.y > 0.45f ? 0.42f : -0.06f, b = gp - pitch; if (MathF.Abs(b) > 0.12f) tq = Mt.Clamp(b * 1.2f, -0.55f, 0.55f); }
                else if (matoK > 0 && idle > 1.2f && !nob) { var q = mato - o.p; float a = Mt.Wrap(q.Yaw - yaw), n = MathF.Abs(a); bool nige = o.v.Flat > 2 && V3.Dot(o.v.Ground.Unit, q.Ground.Unit) < -0.1f; if (n > 0.30f && !nige) to = MathF.Sign(a) * MathF.Min(0.80f, (n - 0.30f) * 1.4f) * matoK; float gp = Mt.Clamp(-MathF.Atan2(q.y, MathF.Max(q.Flat, 4)) * 0.55f, -0.55f, 0.3f), b = gp - pitch; if (MathF.Abs(b) > 0.14f && !nige) tq = Mt.Clamp(b * 1.0f, -0.45f, 0.45f) * matoK; }
                else if (o.v.Flat > 2 && o.j == Otoko.J.Tatsu && idle > 0.7f) { float a = Mt.Wrap(o.yaw - yaw), n = MathF.Abs(a); if (n > 0.10f) to = MathF.Sign(a) * MathF.Min(0.95f, (n - 0.10f) * 1.4f) * (n < 1.9f ? 1 : MathF.Max(0, 1 - (n - 1.9f) * 1.4f)); }
            }
            turn = Mt.Damp(turn, to, idle == 0 ? 0.03f : 0.26f, dt); tp = Mt.Damp(tp, tq, idle == 0 ? 0.03f : 0.30f, dt); yaw = Mt.Wrap(yaw + turn * dt); pitch = Mt.Clamp(pitch + tp * dt, -1.15f, 1.25f);
            // 巨人を見る：押すと、顔の方へ向き、はなすと元へもどる
            if (miru) { if (miruK <= 0) { y0 = yaw; p0 = pitch; } miruK = MathF.Min(1, miruK + dt * 2.2f); } else miruK = MathF.Max(0, miruK - dt * 2.6f);
            var g = Goal(); at.x = Mt.Damp(at.x, g.x, oc, dt); at.z = Mt.Damp(at.z, g.z, oc, dt); at.y = Mt.Damp(at.y, g.y, nob ? 0.05f : o.j == Otoko.J.Tobu && o.v.y > -6 ? 0.10f : 0.055f, dt); if ((at - g).Len > 6) at = g + (at - g).Unit * 6; Oku(dt);
        }
        void Oku(float dt)
        {
            var o = w.o; float yy = yaw, pp = pitch; if (miruK > 0) { var h = w.KyoKao - at; float e = miruK * miruK * (3 - 2 * miruK); yy = yaw + Mt.Wrap(h.Yaw - yaw) * e; pp = Mt.Lerp(pitch, Mt.Clamp(-MathF.Atan2(h.y, h.Flat) * 0.80f, -1.0f, 0.9f), e); }
            float want = w.naka ? 5.4f : o.j == Otoko.J.Noboru ? 7.6f : o.j == Otoko.J.Suberu ? 8.4f : o.bone < 0 && o.p.y < 6 ? 8.6f : 7.2f; if (o.j == Otoko.J.Tobu && o.ochiru > 5) want += 1.6f; want *= zoom; var f = Muki(yy, pp); var R = new V3(MathF.Cos(yy), 0, -MathF.Sin(yy)); var top = V3.Cross(f, R); if (top.y < 0) top = -top;
            // 頭（at）から、肩ごしのうしろ（E）へのびる一本の棒の上を、カメラが前後する。どこまで寄っても、頭は画面の同じ所にある
            wantS = wantS <= 0 ? want : Mt.Damp(wantS, want, 0.12f, dt); want = wantS; var E = top * (0.95f * shita) + R * 0.30f - f * want; float fr = 1; for (int i = 0; i < 5; i++) { var q = E + (i == 0 ? V3.zero : (i == 1 ? R : i == 2 ? -R : i == 3 ? top : -top) * 0.28f); float L = q.Len; if (w.a.Ray(at, q * (1 / L), L + 0.25f, Atari.MARUGOTO, out var h)) fr = MathF.Min(fr, MathF.Max(h.d - 0.25f, 0.2f) / L); }
            // せまい所では、3 m より近くへは寄らず、あいだにある物の方を、丸く切りぬいて見せる
            float room = want * fr, sai = MathF.Min(want, w.naka ? 3.0f : 3.4f); bool semai = room < sai; if (semai) room = sai;
            if (!w.naka) { var e = at + E * (room / want); float low = MathF.Max(Shima.Take(e.x, e.z) + 0.55f, Shima.SUI + 0.35f); if (e.y < low && E.y < -0.02f * want) room = MathF.Min(room, MathF.Max((at.y - low) / (-E.y) * want, 1.2f)); }
            d = room < d ? Mt.Damp(d, room, 0.030f, dt) : Mt.Damp(d, room, 0.24f, dt); if (d > room + 0.8f) d = room + 0.8f; pos = at + E * (d / want); if (!w.naka) { float low = MathF.Max(Shima.Take(pos.x, pos.z) + 0.5f, Shima.SUI + 0.30f); if (pos.y < low) pos.y = low; } mae = f; look = pos + f * 10;
            if (!semai) { var mu = o.j == Otoko.J.Noboru ? o.cTen + o.cN * Otoko.NOBORI + V3.up * 0.1f : o.Mi + V3.up * 1.1f; var q = pos - mu; float L = q.Len; semai = L > 0.8f && w.a.Ray(mu, q * (1 / L), L - 0.3f, Atari.MARUGOTO, out _); } if (w.naka && !semai) { float ex = MathF.Abs(pos.x) / 9.5f, ey = MathF.Abs(pos.y - 4.2f) / 11.3f; semai = MathF.Pow(ex, 2.7f) + MathF.Pow(ey, 2.7f) > 1; } kiri = dt >= 1 ? (semai ? 1 : 0) : Mt.Damp(kiri, semai ? 1 : 0, semai ? 0.045f : 0.16f, dt); sukasu = Mt.Sat((1.5f - (pos - Goal()).Len) / 0.8f);
            if (yureK > 0 && yure > 0) { float a = yure * yure * 0.22f * yureK; var j = R * (a * MathF.Sin(tm * 41)) + V3.up * (a * MathF.Sin(tm * 53 + 1)); pos += j; look += j * 0.7f; } fov = 56;
            if (cine) { cine = false; cineT += dt; float k = Mt.Step(0, MathF.Max(0.01f, cineS), cineT); cP = V3.Lerp(c0, cineP, k); cL = V3.Lerp(l0, cineL, k); cF = Mt.Lerp(f0, cineF, k); pos = cP; look = cL; fov = cF; mae = (cL - cP).Unit; back = 1; sukasu = 0; kiri = 0; }
            else { shot = -1; if (back > 0) { back = MathF.Max(0, back - dt / 0.7f); float k = back * back * (3 - 2 * back); pos = V3.Lerp(pos, cP, k); look = V3.Lerp(look, cP + (cL - cP).Unit * 10, k); fov = Mt.Lerp(fov, cF, k); mae = (look - pos).Unit; } }
        }
        // ---- 場面のカメラ ----
        bool cine; int shot = -1; float cineT, cineS, cineF, cF, f0, back; V3 cineP, cineL, cP, cL, c0, l0; public bool Bamen { get { return shot >= 0; } }
        /// <summary>場面：この所から、ここを見る。n = 何番めの絵か（変わると、sec 秒でうつる。0 なら、切りかえ）。毎コマ呼ぶ間だけ続く</summary>
        public void Cine(int n, V3 p, V3 l, float f, float sec) { if (n != shot) { c0 = pos; l0 = look; f0 = fov; shot = n; cineT = 0; cineS = sec; } cine = true; cineP = p; cineL = l; cineF = f; }
        /// <summary>場面が終わった時、つないで戻さずに、すぐ遊びのカメラへ切りかえる</summary>
        public void Kiru() { back = 0; shot = -1; }
    }
}
