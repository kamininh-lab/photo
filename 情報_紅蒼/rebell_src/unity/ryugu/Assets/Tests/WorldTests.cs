using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>海の形：見える岩と、当たる岩が、同じ場所にあるか。道は、いつも通れるか</summary>
    public sealed class WorldTests
    {
        static Level level; static Level L { get { return level ?? (level = new Level()); } }
        [Test] public void Drawn_rock_and_solid_rock_are_the_same_surface()
        {
            float worst = 0; for (int i = 0; i < 400; i++) { var p = L.route.At(i * 1.9f) + new Vector3(Mathx.Hash(i, 1, 1) * 16 - 8, Mathx.Hash(i, 2, 1) * 12 - 7, Mathx.Hash(i, 3, 1) * 16 - 8); var o = new Vector3(Mathf.Floor(p.x / 12.8f), Mathf.Floor(p.y / 12.8f), Mathf.Floor(p.z / 12.8f)) * 12.8f; if (Mathf.Abs(L.world.Dist(p)) < 1.5f) worst = Mathf.Max(worst, RockMesher.Error(L.world, o, 0.8f, p)); }
            Assert.Less(worst, 0.06f);
        }
        /** 機亀の体の中（z 300〜341）は、入口を開けて通る所なので、LevelTests の The_wreck_plugs_the_way_until_it_is_opened で見る */
        [Test] public void The_whole_route_is_open_water() { for (float s = 0; s < L.route.length; s += 0.5f) { var p = L.route.At(s); if (p.z < 300 || p.z > 341) Assert.Greater(L.world.Dist(p), 1.6f, "at " + s + " m"); } }
        [Test] public void The_route_only_goes_down_after_the_meadow() { float was = 0; for (float s = 0; s < L.route.length; s += 4) { float y = L.route.At(s).y; Assert.LessOrEqual(y, was + 0.4f, "at " + s + " m"); was = y; } }
        [Test] public void A_hull_is_hollow_and_has_a_door()
        {
            var w = new World { ground = (x, z) => -50, rough = 0 }; w.Hull(Vector3.zero, new Vector3(12, 7, 14), 0, 0.4f); int door = w.Hatch(new Vector3(0, 0, -20), new Vector3(0, 0, -8), 2, false); Assert.Greater(w.Dist(Vector3.zero), 3); Assert.Less(w.Dist(new Vector3(12, 0, 0)), 0); Assert.Less(w.Dist(new Vector3(0, 0, -14)), 0); w.Open(door, true); Assert.Greater(w.Dist(new Vector3(0, 0, -14)), 1);
        }
        [Test] public void A_carved_route_does_not_cut_the_hull() { var w = new World { ground = (x, z) => -50, rough = 0 }; w.Hull(Vector3.zero, new Vector3(12, 7, 14), 0, 0.4f); w.Carve(new Vector3(0, 0, -30), new Vector3(0, 0, 30), 5, 5); Assert.Less(w.Dist(new Vector3(0, 0, -14)), 0); }
    }
}
