// 面のデータ。10 面と、クリアのあとの「朝まで」
namespace Nagisa
{
    public sealed class Men
    {
        public int no, syu, mato, aite, tane, par, ookii;     // syu = 落ちてくる物の種類、mato = めざす数、aite = この面の相手（0 組、1 子ガメ）、par = ★の手数、ookii = ★の大きい卵の数（4 匹より上）
        public float v, kane;                                 // v = 落ちる速さ（1 秒に何段）、kane = 鉄の輪の出やすさ
        public int sio, aka;                                  // sio = 何手ごとに潮が上がるか、aka = 何手ごとに探照灯が動くか（0 = 無し）
        public bool hima, reo, tuki, asa;                     // hima = 撮影、reo = 結界が使える。tuki = 巡視機の面、asa = 終わりのない面
        public int hajime;                                    // はじめから積んである段
        public string na, oshie;

        public static readonly Men[] ZEN = {
            new Men { no = 1, na = "おなじと、おなじ", syu = 3, aite = 0, mato = 10, v = 1.7f, tane = 11, par = 14, oshie = "おなじ 物を 重ねると、消えます" },
            new Men { no = 2, na = "ちがう ふたつで", syu = 3, aite = 1, mato = 8, v = 1.8f, tane = 23, par = 26, ookii = 1, oshie = "下の殻と 上の殻で、月の卵に なります" },
            new Men { no = 3, na = "大きく つつむ", syu = 4, aite = 1, mato = 16, v = 1.9f, tane = 31, par = 42, ookii = 2, hajime = 1, oshie = "あいだに はさむほど、たくさん 生まれます" },
            new Men { no = 4, na = "待つ、シャッター", syu = 4, aite = 1, mato = 18, v = 2.2f, tane = 47, par = 46, ookii = 2, hima = true, hajime = 1, oshie = "ひまりの 撮影で、落ちる物が 止まります" },
            new Men { no = 5, na = "鉄の輪", syu = 4, aite = 1, mato = 18, v = 2.1f, kane = .08f, tane = 53, par = 42, ookii = 2, hima = true, hajime = 1, oshie = "鉄の輪は、卵で つつむと 消えます" },
            new Men { no = 6, na = "ほどく、結界", syu = 4, aite = 1, mato = 20, v = 2.2f, kane = .10f, tane = 61, par = 52, ookii = 2, hima = true, reo = true, hajime = 1, oshie = "レオナの 結界で、いちばん高い 山が くずれます" },
            new Men { no = 7, na = "満ち潮", syu = 4, aite = 1, mato = 22, v = 2.1f, sio = 9, tane = 79, par = 54, ookii = 2, hima = true, reo = true, oshie = "潮が 満ちると、下から 一段 ふえます" },
            new Men { no = 8, na = "探照灯", syu = 4, aite = 1, mato = 22, v = 2.3f, aka = 5, kane = .05f, tane = 83, par = 54, ookii = 2, hima = true, reo = true, hajime = 1, oshie = "照らされた 列は、中身が 見えません" },
            new Men { no = 9, na = "潮と、灯りと", syu = 5, aite = 1, mato = 24, v = 2.2f, sio = 10, aka = 6, kane = .07f, tane = 97, par = 54, ookii = 3, hima = true, reo = true, oshie = "撮影は、探照灯も はねかえします" },
            new Men { no = 10, na = "月の道", syu = 4, aite = 1, mato = 30, v = 2.2f, aka = 7, kane = .08f, tane = 101, par = 70, ookii = 4, hima = true, reo = true, tuki = true, oshie = "卵の 光で、巡視機を 押しかえします" },
        };
        public static readonly Men ASA = new Men { no = 11, na = "朝まで", syu = 5, aite = 1, mato = 9999, v = 2.0f, sio = 12, aka = 11, kane = .07f, tane = 0, hima = true, reo = true, asa = true, oshie = "どこまで、帰せるか" };
    }
}
