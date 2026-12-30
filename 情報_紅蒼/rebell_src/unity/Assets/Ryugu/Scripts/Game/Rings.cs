using UnityEngine;

namespace Ryugu
{
    public enum Pass { None, Good, Wrong, Miss }
    public struct Ring { public Vector3 pos, dir; public bool aoi; public Ring(Vector3 p, Vector3 d, bool a) { pos = p; dir = d.normalized; aoi = a; } }

    /// <summary>大潮にならぶ、紅と蒼の泡の輪。その色の人でくぐると、つながって音が重なる。はずしても、進むのは止まらない</summary>
    public sealed class Rings
    {
        public const float R = 2.4f; public readonly Ring[] all; readonly bool[] got;
        /// <summary>くぐれた数・いまのつながり・いちばん長いつながり</summary>
        public int Good { get; private set; }
        public int Chain { get; private set; }
        public int Best { get; private set; }
        /// <summary>つぎの輪（もう無ければ、輪の数）</summary>
        public int Next { get; private set; }
        public Rings(params Ring[] r) { all = r; got = new bool[r.Length]; }

        /// <summary>a から b へ動いた。つぎの輪の面を横切ったら、答えを返す（lead = 0 紅, 1 蒼）</summary>
        public Pass Move(Vector3 a, Vector3 b, int lead)
        {
            if (Next >= all.Length) return Pass.None; var o = all[Next]; float x = Vector3.Dot(a - o.pos, o.dir), y = Vector3.Dot(b - o.pos, o.dir); if (x > 0 || y <= 0) return Pass.None;
            var at = Vector3.Lerp(a, b, x == y ? 1 : -x / (y - x)); int i = Next++; if ((at - o.pos).magnitude > R) { Chain = 0; return Pass.Miss; } if (o.aoi != (lead == 1)) { Chain = 0; return Pass.Wrong; }
            got[i] = true; Good++; Chain++; Best = Mathf.Max(Best, Chain); return Pass.Good;
        }
        /// <summary>もどって、n 番目の輪からやり直す</summary>
        public void Rewind(int n) { Next = Mathf.Clamp(n, 0, all.Length); Chain = 0; for (int i = Next; i < all.Length; i++) if (got[i]) { got[i] = false; Good--; } }
    }
}
