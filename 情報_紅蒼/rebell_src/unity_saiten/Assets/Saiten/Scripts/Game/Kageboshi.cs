using System.Collections.Generic;
using UnityEngine;

namespace Saiten
{
    /// <summary>騎兵の落とす、大きな影の絵の決まり。描くのは HeroFeature（Unity の影のしくみは使わない：遠くまで 1 枚で足りるため）</summary>
    public static class Kageboshi
    {
        public static readonly List<Renderer> r = new List<Renderer>(); public static Vector3 mid = new Vector3(0, 52, 6); public static float hiro = 92; public static int size = 2048, pass = 2; public static bool on = true;
        /// <summary>光から見た向きと、写す広さ</summary>
        public static void Mado(out Matrix4x4 view, out Matrix4x4 proj)
        {
            var L = Yoru.Light; var q = Quaternion.LookRotation(-L, Mathf.Abs(L.y) > 0.98f ? Vector3.forward : Vector3.up); float px = hiro * 2 / size; var o = Quaternion.Inverse(q) * mid; o.x = Mathf.Round(o.x / px) * px; o.y = Mathf.Round(o.y / px) * px; var c = q * o; view = Matrix4x4.TRS(c + L * 170, q, new Vector3(1, 1, -1)).inverse; proj = Matrix4x4.Ortho(-hiro, hiro, -hiro, hiro, 1, 470);
        }
    }
}
