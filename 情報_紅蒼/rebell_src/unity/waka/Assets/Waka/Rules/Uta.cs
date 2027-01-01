// 和歌と技法の決まり。UnityEngine は使わない
using System;

namespace Waka
{
    /// <summary>一首。ku = 五つの句、tuyo = 句が加わるたびの強まり方、imi = 歌の心（歌の帖に出す）</summary>
    public sealed class Uta
    {
        public string id, na, hito, imi, waza; public string[] ku, tuyo; public int iro, kumi;
        public const int SAKURA = 0, TATUTA = 1, TUKI = 2, YUKI = 3, SIKA = 4, TAKI = 5, KAZE = 6, TAMA = 7, KAZU = 8;
        static Uta U(string id, int iro, int kumi, string na, string hito, string ku, string waza, string tuyo, string imi) { return new Uta { id = id, iro = iro, kumi = kumi, na = na, hito = hito, ku = ku.Split(' '), waza = waza, tuyo = tuyo.Split('|'), imi = imi }; }
        public static readonly Uta[] ZEN = {
            U("sakura", 0xffb0d8, 1, "ひさかたの", "紀友則", "ひさかたの 光のどけき 春の日に しづ心なく 花の散るらむ", "花びらの 輪が 身を まもる", "花びらが 身の まわりを 舞う|花びらが ふえる|輪が 広く、強くなる|花びらが もっと ふえる|結び　花が 四方へ 散る", "日の光が のどかな 春の日に、\nなぜ 桜は 落ちつきなく 散るのだろう。"),
            U("tatuta", 0xff5a4a, 0, "ちはやぶる", "在原業平", "ちはやぶる 神代もきかず 竜田川 からくれなゐに 水くくるとは", "紅葉の 川が 敵を おし流す", "近くの 敵へ、紅葉の 川が 走る|川が 長くなる|川が 広く、強くなる|うしろへも 流れる|結び　川が 四方へ 走る", "神々の 時代にも 聞いた ことが ない。\n竜田川が 水を 紅の しぼり染めに するとは。"),
            U("tuki", 0xffe890, 2, "天の原", "阿倍仲麻呂", "天の原 ふりさけ見れば 春日なる 三笠の山に 出でし月かも", "三日月の 刃が 飛んで もどる", "三日月の 刃が 行って、もどる|刃が ふたつに なる|刃が 大きく、強くなる|刃が みっつに なる|結び　満ちた 月の 刃に なる", "空を あおぎ見れば、月が 出ている。\nあれは、ふるさとの 三笠の山に 出た 月だ。"),
            U("yuki", 0xbfe8ff, 2, "田子の浦に", "山部赤人", "田子の浦に うち出でてみれば 白妙の 富士の高嶺に 雪は降りつつ", "雪が 敵の 足を こおらせる", "敵の 上に 雪が ふり、足が にぶる|雪の 場所が 広くなる|雪が 長く、強くなる|二つの 場所に ふる|結び　雪が 敵を こおらせる", "田子の浦に 出て ながめると、\n真っ白な 富士の 峰に、雪が 降りつづいている。"),
            U("sika", 0xffb060, 0, "奥山に", "猿丸大夫", "奥山に 紅葉踏み分け 鳴く鹿の 声聞く時ぞ 秋は悲しき", "鹿の 声が 輪に なって ひびく", "鹿の 声が まわりの 敵を はじく|声が 遠くまで とどく|声が 強くなる|声が 二度 ひびく|結び　鹿の むれが 駆けぬける", "奥山で 紅葉を 踏みわけて 鳴く 鹿の 声。\nそれを 聞く ときこそ、秋は 悲しい。"),
            U("taki", 0x6ac8ff, 3, "瀬を早み", "崇徳院", "瀬を早み 岩にせかるる 滝川の われても末に 逢はむとぞ思ふ", "水が 割れて、また 出会う", "水の 矢が 割れ、先で 出会って はじける|水の 矢が ふえる|はじける 水が 大きくなる|水の 矢が もっと ふえる|結び　出会った 水が、もう一度 割れる", "岩に せかれた 川が 二つに 割れても、\nまた 一つに なるように、きっと また 逢おう。"),
            U("kaze", 0xa8f0d0, 1, "天つ風", "僧正遍昭", "天つ風 雲の通ひ路 吹きとぢよ をとめの姿 しばしとどめむ", "つむじ風が 敵を 吸いよせる", "つむじ風が 敵を 巻きこむ|風が 大きくなる|風が 長く、強くなる|つむじ風が ふたつに なる|結び　ときどき 敵の 時を とどめる", "空の 風よ、雲の 道を 閉ざしておくれ。\n舞う をとめたちを、もう しばらく 見て いたい。"),
            U("tama", 0xe0a0ff, 3, "玉の緒よ", "式子内親王", "玉の緒よ 絶えなば絶えね ながらへば 忍ぶることの 弱りもぞする", "光の 糸が 敵から 敵へ つたう", "光の 糸が 敵を つなぐ。傷つくほど 強い|糸が 長くなる|糸が 強くなる|糸が ふたすじに なる|結び　糸に ふれた 敵は 動けない", "わたしの 命よ、絶えるなら 絶えて しまえ。\n生きつづければ、かくす 心が 弱って しまう。") };
        /// <summary>月読の歌（万葉集 巻十三 3245）。結びの読みは、奈良県立万葉文化館の訓みに合わせた</summary>
        public static readonly string[] TUKUYOMI = { "天橋も", "長くもがも", "高山も", "高くもがも", "月読の", "持てるをち水", "い取り来て", "君に奉りて", "をちしめむはも" };
        public const string TUKUYOMI_IMI = "天への 橋が もっと 長ければ。山が もっと 高ければ。\n月の 神の もつ 若がえりの 水を 取ってきて、\nあなたに ささげ、若がえらせて あげたいのに。";
    }

    /// <summary>技法。歌ぜんぶに効く</summary>
    public sealed class Giho
    {
        public string id, na, imi; public string[] tuyo; public const int MAKURA = 0, KAKE = 1, KAKARI = 2, JO = 3, YOIN = 4, ENGO = 5, AMARI = 6, KAZU = 7;
        static Giho G(string id, string na, string imi, string tuyo) { return new Giho { id = id, na = na, imi = imi, tuyo = tuyo.Split('|') }; }
        public static readonly Giho[] ZEN = {
            G("makura", "枕詞", "決まった ことばを みちびく、五音の 前おき", "歌が 一割 早く 出る|歌が 二割 早く 出る|歌が 三割 早く 出る"),
            G("kake", "掛詞", "一つの 音に、二つの 意味を 重ねる", "四度に 一度、歌が 二重に なる|三度に 一度、歌が 二重に なる|二度に 一度、歌が 二重に なる"),
            G("kakari", "係り結び", "「ぞ」「こそ」で 受け、結びを 強める", "ときどき 二倍の 力で 当たる|二倍の 当たりが ふえる|二倍の 当たりが もっと ふえる"),
            G("jo", "序詞", "七音 いじょうの、長い 前おき", "歌の とどく 広さが ふえる|歌が もっと 広くなる|歌が さらに 広くなる"),
            G("yoin", "体言止め", "物の 名で 止めて、余韻を のこす", "歌の 力が 一割五分 ます|歌の 力が 三割 ます|歌の 力が 四割五分 ます"),
            G("engo", "縁語", "つながりの ある ことばを ちりばめる", "言の葉を 遠くから ひろい、足も 早まる|もっと 遠くから ひろう|さらに 遠くから ひろう"),
            G("amari", "字余り", "決まりより、音が こぼれる", "体力が ふえ、少しずつ もどる|体力が もっと ふえる|体力が さらに ふえる") };
    }

    /// <summary>本歌取り。結んだ二首から生まれる奥義</summary>
    public sealed class Honka { public string id, na, waza; public int a, b; public static readonly Honka[] ZEN = { new Honka { id = "nisiki", na = "錦秋", a = Uta.TATUTA, b = Uta.SIKA, waza = "鹿の 声に こたえて、\n紅葉の 川が 八方へ 走る" }, new Honka { id = "arasi", na = "花嵐", a = Uta.SAKURA, b = Uta.KAZE, waza = "花の 嵐が、浜を\n吹きぬけて いく" }, new Honka { id = "setu", na = "雪月", a = Uta.TUKI, b = Uta.YUKI, waza = "雪あかりの 月が、\n敵の 上に さしこむ" }, new Honka { id = "ouse", na = "逢瀬", a = Uta.TAKI, b = Uta.TAMA, waza = "右と 左の 流れが、\nまん中で 出会う" } }; }
}
