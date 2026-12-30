using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>何を、どこに置くか。願いごとの貝・助ける生き物・潮の流れ・続きの場所。計算だけなので、「ちゃんと取れる所にあるか」を検査できる</summary>
    public sealed class Layout
    {
        public struct Shell { public int id; public Vector3 p; }
        /// <summary>助ける生き物。net = 網（蒼がほどく）、ちがえば岩（紅がくだく）。p = 網や岩の場所、home = 生き物の場所</summary>
        public struct Trap { public int id; public Friend.Kind kind; public bool net; public Vector3 p, home; public float r; }
        public readonly List<Shell> shells = new List<Shell>(); public readonly List<Trap> traps = new List<Trap>(); /** 案内のカメがからまっている網 */ public readonly Vector3 guide; public const float GUIDE_R = 1.75f;
        readonly Route route; readonly World world;

        public Layout(Level L)
        {
            route = L.route; world = L.world; var w = L.wreckAt; Vector3 G(float x, float y, float z) { return w + new Vector3(x, y, z); }
            // はじめの 1 枚（0 番）は、水の上で手わたされる
            S(1, Spot(15, 2, 0.35f, true)); S(2, Spot(29, -6, 0.35f, true)); S(3, Spot(55, 8, 0.35f, true)); S(4, Spot(73, -9, 0.35f, true)); S(5, Spot(107, 6, 0.35f, true));
            S(6, L.pockets[0].p + new Vector3(0.9f, -1.0f, 0.4f)); S(7, Spot(172, -1.8f, -1.6f)); S(8, Spot(193, 1.0f, 1.2f)); S(9, L.caveRoom + new Vector3(0.9f, -1.3f, 1.4f)); S(10, L.caveRoom + new Vector3(-0.6f, 1.5f, -1.3f)); S(11, Spot(248, -1.8f, -1.8f));
            S(12, Spot(291, -8, 0.35f, true)); S(13, G(0, 5.6f, -Wreck.B - 3.4f)); S(14, G(-16.4f, 2.0f, -6.5f)); S(15, G(5.2f, 1.3f, -3.4f)); S(16, G(-5.6f, 2.6f, 4.2f));
            // 大潮：ふしが長くのびる所（輪と輪のあいだが広い所）に、少し横へ寄せて。3 つ目は、滝のとちゅう
            var tide = new TidePlay(route, world); int[] rest = { 6, 13, 21, 31, 44 }; for (int i = 0; i < 5; i++) { Vector3 a = tide.rings.all[rest[i]].pos, b = tide.rings.all[rest[i] + 1].pos, m = Vector3.Lerp(a, b, 0.5f); float s = route.Nearest(m); var x = Vector3.Cross(Vector3.up, route.Dir(s)).normalized; float to = Vector3.Dot(route.At(s) - m, x) >= 0 ? 1 : -1; S(17 + i, (rest[i] == TidePlay.FIRST - 1 ? route.At(s) + x * 2.0f : m + x * (2.2f * to)) + Vector3.up * 0.3f); }
            S(22, Down(L.hall + new Vector3(-15.5f, 6, -7)) + Vector3.up * 0.4f); S(23, Down(L.hall + new Vector3(13.5f, 7, 5)) + Vector3.up * 0.4f);

            guide = Spot(40, -3.0f, 1.7f, true);
            T(0, Friend.Kind.School, true, Spot(82, 6, 1.9f, true), 1.5f); T(1, Friend.Kind.Turtle, true, Spot(98, -7, 1.2f, true), 1.15f); T(2, Friend.Kind.Ray, false, Spot(177, -1.4f, -2.0f), 1.6f); T(3, Friend.Kind.Turtle, true, L.caveRoom + new Vector3(0.7f, -0.2f, -0.5f), 1.15f);
            T(4, Friend.Kind.BigFish, true, Spot(243, 1.7f, 0.2f), 1.35f); T(5, Friend.Kind.Dolphin, true, Spot(301, 9.5f, 2.2f, true), 1.9f); T(6, Friend.Kind.BigFish, false, G(17.5f, 1.6f, -1.5f), 1.7f); T(7, Friend.Kind.Turtle, true, Spot(309, -13.5f, 1.3f, true), 1.15f);
        }
        void S(int id, Vector3 p) { for (int i = 0; i < 30 && world.Dist(p) < 0.42f; i++) p.y += 0.15f; shells.Add(new Shell { id = id, p = p }); }
        void T(int id, Friend.Kind k, bool net, Vector3 p, float r) { for (int i = 0; i < 30 && world.Dist(p) < 0.8f; i++) p.y += 0.15f; traps.Add(new Trap { id = id, kind = k, net = net, p = p, home = p, r = r }); }
        /// <summary>道の s m の所から、右へ x m・上へ y m。floor = 海の底からの高さで決める</summary>
        public Vector3 Spot(float s, float x, float y, bool floor = false) { var p = route.At(s); p += Vector3.Cross(Vector3.up, route.Dir(s)).normalized * x; if (floor) { p.y = world.ground(p.x, p.z) + 0.1f; for (int i = 0; i < 60 && world.Dist(p) < 0.3f; i++) p.y += 0.15f; } return p + Vector3.up * y; }
        Vector3 Down(Vector3 p) { for (int i = 0; i < 160 && world.Dist(p) > 0.35f; i++) p.y -= 0.1f; return p; }
    }
}
