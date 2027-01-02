// 画面の外（ページ）とのやりとり：操作、音、覚え書き
namespace Hama
{
    /// <summary>この 1 こまの操作。x, y は画面の点（VW×VH の中）</summary>
    public struct Te
    {
        public float x, y; public bool ima, osu, hanasu, yubi, migi, ugoku;       // ima = 押している、osu = 押した、hanasu = 放した、yubi = 指
        public bool hidari, hidariOsu, migiKey, migiOsu, ueOsu, sitaOsu, kettei, modoru, kaeru, yasumi, oto, doro, ue, sita;      // キー
        public float juji;      // 左右のキーを押しつづけている向き（-1〜1）
    }

    public interface IPage
    {
        /// <summary>効果音。na = 名前、p = 高さ（半音）、v = 大きさ、w = 左右（-1〜1）、at = 何秒あとに鳴らすか</summary>
        void Oto(string na, float p, float v, float w, float at);
        void Kyoku(string na, int dan);          // 曲と、重ねる楽器の数
        string Yomu(string k); void Kaku(string k, string v); void Yobu(string na);
    }

    public sealed class Kara : IPage { public void Oto(string na, float p, float v, float w, float at) { } public void Kyoku(string na, int dan) { } readonly System.Collections.Generic.Dictionary<string, string> d = new System.Collections.Generic.Dictionary<string, string>(); public string Yomu(string k) { string v; return d.TryGetValue(k, out v) ? v : ""; } public void Kaku(string k, string v) { d[k] = v; } public void Yobu(string na) { } }

    /// <summary>場面ひとつ</summary>
    public abstract class Bamen
    {
        public App app; public float t; public virtual void Hajime() { } public abstract void Susumu(float dt, ref Te te); public abstract void Kaku(); public virtual string Nani() { return ""; }
        /// <summary>画面の広さが変わった（スマホの向き、窓の大きさ）。w0, h0 = 前の広さ</summary>
        public virtual void Kawaru(float w0, float h0) { }
        /// <summary>ひと休みできるか。0 できない、1 できるが札は出さない（見せ場）、2 札も出す</summary>
        public virtual int Yasumeru { get { return 0; } }
    }
}
