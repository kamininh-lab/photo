using UnityEngine;

namespace Ryugu
{
    /// <summary>カメラの向きの決まり</summary>
    public static class Framing
    {
        /// <summary>人のいるほう（to）から、max 度より大きく外れた向き（look）を、ちょうど max 度まで戻す。壁や床に押されたカメラでも、泳いでいる人が画面から出ないように</summary>
        public static Vector3 Keep(Vector3 look, Vector3 to, float max)
        {
            float m = max * Mathf.Deg2Rad, c = Vector3.Dot(look, to); if (c >= Mathf.Cos(m)) return look; var side = look - to * c; float l = side.magnitude; return l < 1e-4f ? to : to * Mathf.Cos(m) + side * (Mathf.Sin(m) / l);
        }
    }
}
