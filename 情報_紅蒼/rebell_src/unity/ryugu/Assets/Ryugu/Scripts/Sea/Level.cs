using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// 海の地図。道（Route）と、そのまわりの岩の形を、ここで全部決める。
    /// 沖へ向かう向きが +z。水面が y = 0。場面：0 朝の草原, 1 溶岩の門, 2 沈んだ機亀, 3 大潮, 4 竜宮
    /// </summary>
    public sealed class Level
    {
        public readonly Route route; public readonly World world = new World();
        /// <summary>空気のたまる岩の天井（場所と、道の何 m の所か）。ここが、続きの場所にもなる</summary>
        public struct Pocket { public Vector3 p; public float s; }
        public readonly List<Pocket> pockets = new List<Pocket>();
        /// <summary>わきの細い洞窟：入口・部屋・カメが待つ所</summary>
        public Vector3 caveMouth, caveRoom, caveWait; public float caveAt = 212;
        /// <summary>沈んだ機亀の場所（砂の上。頭は手前 −z を向く）</summary>
        public Vector3 wreckAt; public const float WRECK_YAW = 0; /** 機亀の入口・上のひび・うしろ（World.Open で開け閉めする番号） */ public int doorFront, doorTop, doorRear;
        /// <summary>大潮の途中で、水が滝のように落ちこむ所（道の何 m か）</summary>
        public float fall;
        /// <summary>竜宮の広間のまん中（砂の上）と、奥の門のまん中</summary>
        public Vector3 hall, gate; public const float HALL = 27;
        public Level()
        {
            route = new Route(
                N(0, -2.6f, 0, 8, 0), N(0, -4.4f, 24, 7, 0), N(5, -6.2f, 48, 7, 0), N(3, -7.8f, 74, 7, 0), N(-5, -9.6f, 98, 6.5f, 0), N(-4, -11.4f, 120, 6, 0),
                N(1, -14.2f, 140, 5.5f, 1), N(8, -17, 160, 4.8f, 1), N(11, -20, 180, 4.2f, 1), N(3, -22, 200, 5.2f, 1), N(-9, -24.5f, 218, 4.6f, 1), N(-10, -28, 240, 4.8f, 1), N(-2, -31, 260, 6, 1),
                N(4, -33, 282, 9, 2), N(6, -36, 306, 9, 2), N(3, -38.5f, 326, 5, 2), N(0, -39.5f, 344, 5, 2), N(0, -40, 362, 6, 2),
                // 大潮。前半は、金色の谷。z 664〜700 で、海の中の滝を落ちて、後半は、柱の岩の谷
                N(0, -42.5f, 388, 7, 3), N(-12, -44.0f, 424, 8, 3), N(-13, -45.2f, 460, 8, 3), N(6, -46.2f, 498, 8, 3), N(18, -47.2f, 536, 8, 3), N(10, -48.0f, 574, 8, 3), N(-10, -48.8f, 612, 8, 3), N(-12, -49.6f, 648, 8.5f, 3),
                N(-4, -51.0f, 672, 9, 3), N(3, -61.4f, 694, 9, 3), N(8, -64.0f, 716, 8, 3), N(16, -64.6f, 752, 7.6f, 3), N(4, -65.4f, 790, 7.6f, 3), N(-14, -66.2f, 828, 7.6f, 3), N(-16, -67.0f, 866, 7.6f, 3), N(2, -67.8f, 904, 7.6f, 3), N(14, -68.4f, 942, 7.8f, 3), N(4, -69.0f, 980, 8, 3), N(-2, -69.4f, 1010, 9, 3),
                N(0, -70, 1048, 13, 4), N(0, -70, 1086, 20, 4));
            Ground(); Rocks();
        }
        static Route.Node N(float x, float y, float z, float r, int s) { return new Route.Node(x, y, z, r, s); }

        // ---------- 地面：道の下に、谷の形の砂地。左右は、岩の土手がせり上がる ----------
        float[] cx, cy, cw; const float STEP = 4;
        void Ground()
        {
            int n = Mathf.CeilToInt((route.At(route.length).z + 40 + 96) / STEP); cx = new float[n]; cy = new float[n]; cw = new float[n]; float s = 0; for (int i = 0; i < n; i++) { float z = i * STEP - 40; while (s < route.length && route.At(s).z < z) s += 0.5f; var p = route.At(s); cx[i] = p.x; float r = route.Radius(s); int k = route.Scene(s); cy[i] = p.y - (k == 0 ? 2.3f + 0.012f * Mathf.Clamp(z, 0, 120) : k == 4 ? 4 : r * 0.92f); cw[i] = k == 0 ? 25 : k == 1 ? 13 : k == 2 ? 26 : k == 3 ? 15 : 34; }
            for (int q = 0; q < 6; q++) { Smooth(cy); Smooth(cw); Smooth(cx); } world.ground = GroundAt;
        }
        static void Smooth(float[] a) { float p = a[0]; for (int i = 1; i < a.Length - 1; i++) { float c = a[i]; a[i] = (p + 2 * c + a[i + 1]) * 0.25f; p = c; } }
        static float Lin(float[] a, float z) { float q = Mathf.Clamp((z + 40) / STEP, 0, a.Length - 1.001f); int i = (int)q; return a[i] + (a[i + 1] - a[i]) * (q - i); }
        public float Middle(float z) { return Lin(cx, z); }
        public float GroundAt(float x, float z)
        {
            float c = Lin(cx, z), y = Lin(cy, z), w = Lin(cw, z), d = Mathf.Abs(x - c) + Mathx.Noise(x * 0.05f, 3, z * 0.05f) * 5, k = Mathf.Max(0, d - w), up = k * k * 0.10f / (1 + k * 0.10f); if (z < 6) { float b = 6 - z; up += b * 0.11f + Mathf.Max(0, b - 18) * 0.12f; }
            float deep = Mathf.Max(0, z - route.At(route.length).z - 25); y -= deep * deep * 0.16f / (1 + deep * 0.05f); return y + Mathf.Min(up, 60) + Mathx.Noise(x * 0.055f, 0, z * 0.055f) * 0.75f + Mathx.Noise(x * 0.17f, 9, z * 0.17f) * 0.16f;
        }

        // ---------- 岩 ----------
        static float H(int i, int k) { return Mathx.Hash(i, k, 77); }
        void Rocks()
        {
            // 場面 1：土手にそった岩と、草原にぽつぽつ立つ岩
            for (int i = 0; i < 46; i++) { float z = -6 + i * 2.9f, side = (i & 1) == 0 ? 1 : -1, w = Lin(cw, z), x = Middle(z) + side * (w + 1 + 9 * H(i, 1)), y = GroundAt(x, z), r = 2.4f + 3.4f * H(i, 2); world.Rock(new Vector3(x, y + r * 0.15f, z + 3 * H(i, 3)), new Vector3(r * (0.8f + 0.5f * H(i, 4)), r * (0.65f + 0.7f * H(i, 5)), r * (0.8f + 0.5f * H(i, 6))), 360 * H(i, 7)); }
            for (int i = 0; i < 9; i++) { float z = 18 + i * 11.5f, x = Middle(z) + ((i & 1) == 0 ? 1 : -1) * (8 + 9 * H(i, 11)), y = GroundAt(x, z), r = 1.3f + 1.5f * H(i, 12); world.Rock(new Vector3(x, y + r * 0.1f, z), new Vector3(r * 1.3f, r, r * 1.1f), 360 * H(i, 13)); world.Rock(new Vector3(x + r * 1.1f, y, z + r * 0.8f), new Vector3(r * 0.7f, r * 0.55f, r * 0.8f), 360 * H(i, 14)); }
            // 場面 2：門。両側の岩が高くなり、上でつながってアーチになる
            var g = route.Span(1); Arch(g.x + 6, 5.6f, 3.4f, 0.10f); Arch(g.x + 18, 5.2f, 2.8f, -0.25f); for (float s = g.x + 30; s < g.x + 62; s += 4.5f) Arch(s, 4.6f, 3.6f, Mathx.Noise(s, 1, 1) * 0.4f); for (float s = g.x + 84; s < g.y - 14; s += 6.5f) Arch(s, 4.9f, 3.1f, Mathx.Noise(s, 2, 1) * 0.5f);
            for (int i = 0; i < 40; i++) { float s = Mathf.Lerp(g.x - 4, g.y + 6, i / 39f); var p = route.At(s); var d = route.Dir(s); var x = Vector3.Cross(Vector3.up, d).normalized * ((i & 1) == 0 ? 1 : -1); float r = 3.0f + 3.4f * H(i, 21); world.Rock(p + x * (route.Radius(s) + r * 0.9f + 2 * H(i, 22)) + Vector3.up * (5 * H(i, 23) - 2.4f), new Vector3(r, r * (0.9f + 0.9f * H(i, 24)), r * 1.1f), 360 * H(i, 25)); }
            // 場面 4：大潮の谷。左右の岩壁
            var t = route.Span(3); fall = route.Nearest(new Vector3(0, -58, 684)); int half = Mathf.RoundToInt((fall - t.x) / 3.5f); for (int i = 0; i < half; i++) { float s = Mathf.Lerp(t.x + 6, fall + 6, i / (half - 1f)); var p = route.At(s); var d = route.Dir(s); var x = Vector3.Cross(Vector3.up, d).normalized * ((i & 1) == 0 ? 1 : -1); float r = 4 + 4.5f * H(i, 31); world.Rock(p + x * (route.Radius(s) + r * 0.95f + 3 * H(i, 32)) + Vector3.up * (9 * H(i, 33) - 4), new Vector3(r * 0.9f, r * (1.1f + 1.1f * H(i, 34)), r * 1.2f), Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg + 30 * (H(i, 35) - 0.5f)); if (i % 9 == 4 && s < fall - 16) Arch(s, 8.5f, 3.2f, 0.2f); }
            Columns(fall + 4, t.y);
            // 場面 5：竜宮のうつわ（まるい広間をかこむ、六角の柱の列）
            var c = route.At(route.length); for (int ring = 0; ring < 3; ring++) for (int i = 0; i < 26 + ring * 6; i++) { float a = (i + 0.5f * ring) / (26 + ring * 6) * Mathf.PI * 2, R = 27 + ring * 3.4f; if (Mathf.Sin(a) < -0.86f || Mathf.Sin(a) > 0.955f) continue; float h = 6 + 9 * H(i, 41 + ring) + ring * 5 + 7 * Mathf.Max(0, Mathf.Sin(a)); var b = new Vector3(c.x + Mathf.Cos(a) * R, c.y - 6, c.z + Mathf.Sin(a) * R); world.Pillar(b, b + Vector3.up * h, 1.9f, 1.75f, 0.35f); }
            foreach (var p in route.Points(3.2f)) { if (p.Key.z > 300 && p.Key.z < 341) continue; float at = route.Nearest(p.Key), wide = Mathf.Lerp(p.Value * 0.86f, 4.4f, Mathx.Step(t.y - 14, t.y + 10, at)); var n = route.At(at + 3.4f); world.Carve(p.Key, n, wide, wide); }
            Air(150, 1.2f, 4.7f); Air(214, -1.0f, 4.5f); Air(284, 2.5f, 5.0f); Cave(); Grave(); Gate();
        }
        /// <summary>大潮の後半：六角の柱の岩が、左右に立ちならぶ谷。ところどころで、柱が上へのびて門になる（竜宮のうつわと同じ岩）</summary>
        void Columns(float a, float b)
        {
            int n = Mathf.RoundToInt((b - a) / 3.4f); for (int i = 0; i < n; i++) for (int e = -1; e <= 1; e += 2)
            {
                float s = a + (b - a) * (i + (e > 0 ? 0.5f : 0)) / n; var p = route.At(s); var d = route.Dir(s); var x = Vector3.Cross(Vector3.up, d).normalized * e; int k = i * 2 + (e > 0 ? 1 : 0); float r = route.Radius(s), low = p.y - r - 4; var o = p + x * (r + 1.6f + 1.4f * H(k, 81)); o.y = low; float h = 8 + 9 * H(k, 82) + 5 * Mathf.Max(0, Mathx.Noise(s * 0.045f, e * 3, 7)); var q = o + Vector3.up * h - x * (1.2f * H(k, 83)); world.Pillar(o, q, 1.9f, 1.6f, 0.45f); if (k % 2 == 0) { var w = o + x * 3.3f + d * 1.4f; world.Pillar(w, w + Vector3.up * (h + 4 + 5 * H(k, 84)), 2.1f, 1.9f, 0.45f); }
                // 折れた柱が、谷をまたいでいる
                if (e > 0 && i % 13 == 7) { var m = p - x * (r + 2.4f) + Vector3.up * (r * 0.9f + 1.2f); world.Pillar(p + x * (r + 2.4f) + Vector3.up * (r * 0.9f + 3.0f), m, 1.5f, 1.3f, 0.5f); }
            }
        }
        /// <summary>道の上に、下が丸くくぼんだ岩をかぶせて、空気のたまる天井を作る（x = 右へ, up = 上へ）</summary>
        void Air(float s, float x, float up)
        {
            var d = route.Dir(s); var r = Vector3.Cross(Vector3.up, d).normalized; var p = route.At(s) + r * x + Vector3.up * up; float yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; world.Rock(p + Vector3.up * 3.2f, new Vector3(6.6f, 3.4f, 5.6f), yaw); world.Rock(p + r * 5.5f + Vector3.up * 1.4f, new Vector3(3.6f, 3.4f, 3.4f), yaw + 30); world.Rock(p - r * 5.5f + Vector3.up * 1.6f, new Vector3(3.4f, 3.2f, 3.8f), yaw - 20);
            world.Carve(p - Vector3.up * 1.4f, p + Vector3.up * 1.2f, 2.5f, 2.0f); pockets.Add(new Pocket { p = p, s = s });
        }
        /// <summary>門のわきの、カメの入れない細い洞窟。奥に、まるい部屋がある</summary>
        void Cave()
        {
            float s = caveAt; var d = route.Dir(s); var r = Vector3.Cross(Vector3.up, d).normalized; var o = route.At(s); var m = o + r * (route.Radius(s) + 0.8f) - Vector3.up * 0.6f; caveMouth = m; caveWait = o + r * 0.6f - d * 1.5f; var a = m + r * 5.5f - Vector3.up * 1.6f + d * 1.2f; var b = a + r * 5 + Vector3.up * 0.6f + d * 2.2f; caveRoom = b + r * 3.4f + Vector3.up * 0.5f; float yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg;
            world.Rock(m + r * 5 + Vector3.up * 1.2f, new Vector3(6, 7, 7), yaw); world.Rock(a + r * 3 + Vector3.up * 2, new Vector3(7, 7, 7.5f), yaw + 15); world.Rock(caveRoom + Vector3.up * 1.6f, new Vector3(8.6f, 7.4f, 8.6f), yaw); world.Rock(caveRoom + r * 4 - Vector3.up * 1, new Vector3(6, 7, 7), yaw);
            world.Carve(m - r * 2.5f, a, 1.9f, 1.55f); world.Carve(a, b, 1.55f, 1.6f); world.Carve(b, caveRoom, 1.6f, 3.4f); world.Carve(caveRoom - d * 1.6f, caveRoom + d * 1.6f, 3.5f, 3.2f);
        }
        /// <summary>沈んだ機亀：しっぽが、がけの穴（大潮への道）につまって、海を止めている</summary>
        void Grave()
        {
            var o = route.At(route.Nearest(new Vector3(4, -38, 322))); wreckAt = new Vector3(o.x, GroundAt(o.x, 322) + 0.1f, 322); var c = wreckAt; world.Hull(c, new Vector3(Wreck.A, Wreck.H, Wreck.B), WRECK_YAW, 0.4f); doorFront = Door(Wreck.FRONT, 1.9f); doorTop = Door(Wreck.TOP, 1.8f); doorRear = Door(Wreck.REAR, 2.3f);
            // がけ。奥の道（z 341 から先）だけが、くりぬいてある
            for (int i = 0; i < 18; i++) { float u = i / 17f, x = Mathf.Lerp(-34, 34, u), h = 9 + 7 * H(i, 51); world.Rock(new Vector3(c.x + x, c.y + 6 + 8 * H(i, 52), 345 + 5 * H(i, 53)), new Vector3(6.5f + 2 * H(i, 54), h, 8 + 2.5f * H(i, 55)), 360 * H(i, 56)); world.Rock(new Vector3(c.x + x + 2, c.y + 17 + 5 * H(i, 57), 349 + 4 * H(i, 58)), new Vector3(6.5f, 7 + 4 * H(i, 59), 7), 360 * H(i, 60)); }
            world.Slab(new Vector3(c.x, c.y + 5, 344), new Vector3(30, 12, 9.5f), Quaternion.identity, 2.5f); world.Rock(c + new Vector3(0.4f, 7.2f, 8.8f), new Vector3(10, 4.2f, 4.4f), 0); world.Rock(c + new Vector3(-7.5f, 3.6f, 8.6f), new Vector3(4.4f, 5.4f, 4.4f), 20); world.Rock(c + new Vector3(8.4f, 3.4f, 8.6f), new Vector3(4.4f, 5.2f, 4.4f), -20);
            // 甲羅の中は、岩が入らないようにあけておく
            world.Carve(c + new Vector3(-5.5f, 2.0f, 0), c + new Vector3(5.5f, 2.0f, 0), 3.6f, 3.6f); world.Carve(c + new Vector3(0, 1.8f, -4), c + new Vector3(0.2f, 1.7f, 6.8f), 3.2f, 2.9f);
            Vector3 q = c + Wreck.On(Wreck.REAR), n = Wreck.Up(Wreck.REAR); var t = route.At(route.Nearest(new Vector3(0, -39.5f, 342))); world.Carve(c + new Vector3(0.1f, 2.6f, 6.6f), q - n * 0.5f, 3.0f, 2.5f); world.Carve(q + n * 0.3f, q + n * 2.4f, 1.85f, 2.6f); world.Carve(q + n * 2.4f, t, 2.6f, 4.3f);
            // まわりに散らばる岩
            for (int i = 0; i < 14; i++) { float a = i * 2.4f, R = 17 + 8 * H(i, 61), x = c.x + Mathf.Cos(a) * R, z = c.z - 3 + Mathf.Sin(a) * R * 0.8f; if (z > 334 || Mathf.Abs(x - Middle(z)) < 5 && z < c.z) continue; float r = 1.4f + 2.6f * H(i, 62); world.Rock(new Vector3(x, GroundAt(x, z) + r * 0.2f, z), new Vector3(r * 1.2f, r, r), 360 * H(i, 63)); }
        }
        int Door(Vector2 q, float r) { Vector3 o = wreckAt + Wreck.On(q), n = Wreck.Up(q); return world.Hatch(o - n * 1.6f, o + n * 1.6f, r, false); }
        /// <summary>竜宮の奥：岩がひとりでに、門と屋根の形をしている。門の向こうは、底の見えない青</summary>
        void Gate()
        {
            var c = route.At(route.length); hall = new Vector3(c.x, GroundAt(c.x, c.z), c.z); gate = new Vector3(c.x, GroundAt(c.x, c.z + 19), c.z + 19); var g = gate;
            // 太い 2 本の足と、そのあいだの丸い通り口
            for (int e = -1; e <= 1; e += 2) { for (int i = 0; i < 5; i++) { float a = i * 1.256f; var b = g + new Vector3(e * 8.4f + Mathf.Cos(a) * 1.9f, -2, Mathf.Sin(a) * 1.9f); world.Pillar(b, b + Vector3.up * (10.6f + H(i, 71 + e)), 1.75f, 1.5f, 0.35f); } }
            world.Slab(g + new Vector3(0, 9.6f, 0), new Vector3(8.6f, 2.6f, 2.5f), Quaternion.identity, 0.8f); world.Carve(g + new Vector3(0, 3.2f, -5), g + new Vector3(0, 3.2f, 5), 5.0f, 5.0f, 0.5f);
            // 反りかえった屋根を 2 段
            Roof(g + new Vector3(0, 12.4f, 0), 15.5f, 3.6f, 1.25f); for (int e = -1; e <= 1; e += 2) world.Pillar(g + new Vector3(e * 4.6f, 12, 0), g + new Vector3(e * 4.3f, 17, 0), 1.2f, 1.1f, 0.4f); world.Slab(g + new Vector3(0, 14.6f, 0.4f), new Vector3(4.2f, 1.9f, 1.4f), Quaternion.identity, 0.6f); Roof(g + new Vector3(0, 17.6f, 0), 10, 2.7f, 1.05f);
            // 門へ上がる、六角の段
            for (int k = 0; k < 3; k++) for (int i = -4 - k; i <= 4 + k; i++) { float x = i * 2.0f + (k & 1), z = -4.2f - k * 2.1f; var b = g + new Vector3(x, -5, z); world.Pillar(b, b + Vector3.up * (5.9f - k * 0.62f + 0.28f * H(i + 20, 74 + k)), 1.12f, 1.12f, 0.25f); }
        }
        void Roof(Vector3 o, float half, float deep, float thick)
        {
            const int K = 8; for (int j = -1; j <= 1; j++) for (int i = 0; i < K; i++) { Vector3 At(float u) { float x = u * 2 - 1, e = Mathf.Abs(x); return o + new Vector3(x * half, 2.9f * e * e * e - (Mathf.Abs(j) * 0.55f) + 0.35f * (1 - e), j * deep * 0.62f); } world.Pillar(At((float)i / K), At((float)(i + 1) / K), thick, thick, 0.5f); }
        }
        /// <summary>道の上に、アーチをかける（s = 道の何 m の所, r = 内がわの半径, w = 太さ, lean = かたむき）</summary>
        void Arch(float s, float r, float w, float lean)
        {
            var p = route.At(s); var d = route.Dir(s); var x = Vector3.Cross(Vector3.up, d).normalized; Vector3 On(float a) { return p + x * (Mathf.Cos(a) * (r + w * 0.75f)) + Vector3.up * (Mathf.Sin(a) * (r + w * 0.62f)) + d * (Mathf.Sin(a * 2 + s) * 0.9f + lean * 3 * Mathf.Sin(a)); }
            const int K = 7; for (int i = 0; i < K; i++) { float a = Mathf.Lerp(-0.35f, Mathf.PI + 0.35f, (float)i / K), b = Mathf.Lerp(-0.35f, Mathf.PI + 0.35f, (float)(i + 1) / K); world.Pillar(On(a), On(b), w * (0.86f + 0.3f * H(i, (int)s)), w * (0.86f + 0.3f * H(i + 1, (int)s)), 1.6f); }
        }

        /// <summary>海草の濃さ（0〜1）。草原は場面 1 だけ。かたまりで生え、まん中に砂の道ができる</summary>
        public float Grass(float x, float z)
        {
            float a = Mathx.Step(-8, 6, z) * Mathx.Step(134, 112, z); if (a <= 0) return 0; float w = Lin(cw, z), d = Mathf.Abs(x - Middle(z)), n = Mathx.Noise(x * 0.075f, 5, z * 0.075f) * 0.62f + Mathx.Noise(x * 0.21f, 6, z * 0.21f) * 0.38f; return a * Mathx.Step(-0.22f, 0.20f, n) * Mathx.Step(w + 7, w - 1, d) * (0.35f + 0.65f * Mathx.Step(1.2f, 4.5f, d + n * 3));
        }
    }
}
