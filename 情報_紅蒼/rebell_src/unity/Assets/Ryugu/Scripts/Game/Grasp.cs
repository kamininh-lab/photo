using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// とじこめられた相方の手をとって、引き起こす。もとの動き「p_help」は、紅が助ける役だけなので、蒼が助ける時は、体の動きを、たがいに借りる。
    /// 助ける人は右手、助けられる人は左手。二人の向きは同じ（face = カメラのほう）で、向きあう分は、動きの中に入っている
    /// </summary>
    public static class Grasp
    {
        /// <summary>動きの時刻（秒）：始める所・手がつながる・立ちあがる・そのあと、手をつないだまま息をしている間</summary>
        public const float START = 0.15f, MEET = 2.05f, UP = 3.40f, REST = 5.0f, END = 6.2f;
        const float GAP = 0.60f; const string OWN = "p_help", SWAPPED = "p_help2";
        /// <summary>二人のモデルを読んだあと、1 回だけ</summary>
        public static void Prepare(Hero kurenai, Hero aoi) { if (kurenai.Model == null || aoi.Model == null) return; HeroFile k = kurenai.Model.file, a = aoi.Model.file; k.Borrow(a, OWN, SWAPPED); a.Borrow(k, OWN, SWAPPED); }
        /// <param name="helper">助ける人（0 = 紅, 1 = 蒼）</param>
        public static string Motion(int helper) { return helper == 0 ? OWN : SWAPPED; }
        /// <summary>足もとの場所。face から見て、助ける人が左に立つ</summary>
        public static Vector3 Place(Vector3 floor, Vector3 face, bool helps) { return floor + Quaternion.LookRotation(face) * new Vector3(helps ? GAP / 2 : -GAP / 2, 0, 0); }
        /// <summary>始まって t 秒の、動きの時刻。終わりまで来たら、手をつないだまま、ゆっくり息をくり返す</summary>
        public static float Clock(float t) { t += START; if (t <= END) return t; const float half = (END - REST) / 2; return END - half + half * Mathf.Cos((t - END) * 1.3f); }
    }
}
