// 面のならび。岩場（サンゴ）の形は、手で置いた。字は、影のつく所：r 紅、b 蒼、g 金、? どれか
namespace Siomati
{
    public sealed class Men
    {
        public int no, sio, suu, nusi; public string na, yomi, setu, setu2; public float hayasa; public string[] iwa; public int san, ni;      // sio = 何手ごとに潮が動くか、suu = 何手ごとに光が吸われるか、san・ni = 星 3 つ・2 つの手数
        public const int W = 8, H = 16;

        public static readonly Men[] ZEN = {
            new Men { no = 1, na = "浅瀬の 枝サンゴ", setu = "同じ色を 四つ、たてか よこに ならべる。", setu2 = "影を ぜんぶ 消せば、サンゴが 息をする。", hayasa = .80f, san = 14, ni = 26, iwa = new[] {
                "........", "r......b", "r......b", ".r....b.", "..g..g.." } },
            new Men { no = 2, na = "テーブルサンゴ", setu = "つながった 光は、片方が 消えると 落ちる。", setu2 = "落ちた 先で 四つ そろえば、れんさ。", hayasa = .74f, san = 30, ni = 48, iwa = new[] {
                "bbr..rgg", "........", "..gbbg..", "........", "r..gg..b" } },
            new Men { no = 3, na = "小魚の かくれ家", setu = "れんさと 手当てで、マンタの 力が たまる。", setu2 = "光の粒と 同じ 高さを、およぎぬける。", hayasa = .68f, san = 44, ni = 70, iwa = new[] {
                ".r.bg.r.", "b.g..b.g", "........", "g.b..r.b", ".r.gb.g.", "r......b" } },
            new Men { no = 4, na = "潮の かよい路", setu = "六手ごとに、潮が 光を 横へ 流す。", setu2 = "流れた 先で そろえば、それも れんさ。", hayasa = .74f, sio = 6, san = 40, ni = 64, iwa = new[] {
                "...rb...", "........", "g.b..r.g", "........", "r.g..b.r" } },
            new Men { no = 5, na = "段々の 岩だな", setu = "潮の 向きは、行っては もどる。", setu2 = "矢じるしを 見て、ひと手 先に 置く。", hayasa = .68f, sio = 5, san = 46, ni = 72, iwa = new[] {
                "r.......", "gb......", "..r....b", "..bg..r.", "....b.g.", "r...gr.b" } },
            new Men { no = 6, na = "海峡の はやせ", setu = "四手ごとに、潮が 動く。", setu2 = "せまい 海峡ほど、流れは 速い。", hayasa = .62f, sio = 4, san = 54, ni = 84, iwa = new[] {
                "b..rg..b", "..g..r..", "r..b..g.", ".g....b.", "b..g.r..", "..r..b.g" } },
            new Men { no = 7, na = "色を 失った 海", setu = "しるしの ついた 光は、もうすぐ 色を 吸われる。", setu2 = "白い粒は、となりで 光を そろえると 消える。", hayasa = .70f, suu = 6, san = 40, ni = 64, iwa = new[] {
                ".g....r.", "r.b..g.b", "...rb...", "b.g..r.g", ".r....b." } },
            new Men { no = 8, na = "光を 吸う 影", setu = "潮と 影が、かわるがわる 来る。", setu2 = "吸われる 前に 消せば、光は 守れる。", hayasa = .66f, sio = 6, suu = 6, san = 50, ni = 78, iwa = new[] {
                "gr....bg", "........", "b.r..g.r", "...bg...", "r.g..b.b", "........", "..b..r.." } },
            new Men { no = 9, na = "白い 大サンゴ", setu = "入り江で いちばん 古い サンゴ。", setu2 = "あわてずに。咲なら、できる。", hayasa = .60f, sio = 5, suu = 7, san = 66, ni = 105, iwa = new[] {
                "...rb...", "..g..g..", ".b.rb.r.", "r.g..g.b", ".r.bg.r.", "g.b..r.g", "..g..b.." } },
            new Men { no = 10, na = "吸光の うき", setu = "だれかが 沈めた、光を 吸う うき。", setu2 = "すぐ そばで 光を そろえると、ひびが 入る。", hayasa = .66f, sio = 6, suu = 7, nusi = 20, san = 70, ni = 112, iwa = new[] {
                "r......b", ".g....g.", "b......r", ".r....b.", "g......g" } },
        };
        /// <summary>クリアのあとの、終わりのない夜。なみ n が進むほど、影がふえて、速くなる</summary>
        public static Men Yoru(int n)
        {
            var r = new System.Random(n * 7919 + 13); int dan = System.Math.Min(10, 4 + n / 2), kazu = System.Math.Min(40, 6 + n * 3); var a = new char[dan, W]; for (int y = 0; y < dan; y++) for (int x = 0; x < W; x++) a[y, x] = '.';
            for (int i = 0, t = 0; i < kazu && t < 900; t++) { int x = r.Next(4), y = r.Next(dan); if (a[y, x] != '.') continue; int c = r.Next(3), d = (c + 1 + r.Next(2)) % 3; if (San(a, x, y, "rbg"[c], dan) || San(a, 7 - x, y, "rbg"[d], dan)) continue; a[y, x] = "rbg"[c]; a[y, 7 - x] = "rbg"[d]; i += 2; }
            var s = new string[dan]; for (int y = 0; y < dan; y++) { var z = new char[W]; for (int x = 0; x < W; x++) z[x] = a[y, x]; s[y] = new string(z); }
            return new Men { no = 11, na = "終わりのない 夜", setu = "", setu2 = "", hayasa = System.Math.Max(.28f, .74f - n * .04f), sio = n < 2 ? 0 : System.Math.Max(4, 7 - n / 3), suu = n < 4 ? 0 : System.Math.Max(5, 9 - n / 3), iwa = s, san = 999, ni = 999 };
        }
        static bool San(char[,] a, int x, int y, char c, int dan) { return x > 1 && a[y, x - 1] == c && a[y, x - 2] == c || x < 6 && a[y, x + 1] == c && a[y, x + 2] == c || y > 1 && a[y - 1, x] == c && a[y - 2, x] == c || y < dan - 2 && a[y + 1, x] == c && a[y + 2, x] == c || x > 0 && x < 7 && a[y, x - 1] == c && a[y, x + 1] == c || y > 0 && y < dan - 1 && a[y - 1, x] == c && a[y + 1, x] == c; }
    }
}
