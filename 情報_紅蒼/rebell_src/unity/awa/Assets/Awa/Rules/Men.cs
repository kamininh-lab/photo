// 面のデータ。a 花（紅）／b 波（藍）／k 星（黄）／m 葉（緑）／u 月（紫）／d 泥で染まった黒／S スイジガイ／K 黒糖／C 封じ具
using System;

namespace Awa
{
    public sealed class Men
    {
        public int no; public string na, kotoba, gara, basho; public string[] zu; public int tama, dan; public string hajime = ""; public int tane; public int hosiTama, hosiOti, hosiKae;
        public int me, neru = 6;                                                   // 赤い目の組の数（0〜2）、黒糖で眠る長さ
        public int[] sio; public int sioKazu = 3; public string sioMuki = ">";      // 潮で動く段、何発ごとか、向きの順
        public int doro; public bool kikai; public int yo;                         // 泥玉の数、巻き取り機の面か、夜ふけの玉の数
        public float sen = 236;                                                    // ねらいの線の長さ（はね返りを読む面は、長くする）
        public Ban Ban()
        {
            var b = new Ban();
            for (int r = 0; r < zu.Length; r++) { var s = zu[r].Trim().Replace(" ", ""); for (int c = 0; c < s.Length && c < Awa.Ban.Cols(r); c++) b.k[r, c] = Iro(s[c]); }
            return b;
        }
        public static int Iro(char c) { switch (c) { case 'a': return 1; case 'b': return 2; case 'k': return 3; case 'm': return 4; case 'u': return 5; case 'd': return Awa.Ban.KURO; case 'S': return Awa.Ban.SUIJI; case 'K': return Awa.Ban.SATOU; case 'C': return Awa.Ban.KANE; } return 0; }

        public static readonly Men[] ZEN =
        {
            new Men { no = 1, na = "三つ そろえる", kotoba = "同じ色を 三つ つなげると、ほどける", gara = "hana", basho = "niwa", tama = 14, yo = 9, dan = 22, tane = 3047, hosiTama = 6, hosiOti = 3, hosiKae = 2, 
                zu = new[] {
                "b a b b k a k b b a b",
                " b k b k a a k b k b",
                "a k a k . S . k a k a",
                " . k a . . . . a k .",
                ". . a . . . . . a . ." } },
            new Men { no = 2, na = "壁で はねる", kotoba = "まっすぐ 届かない泡は、壁に 当てて ねらう", gara = "hana", basho = "niwa", tama = 10, yo = 7, dan = 32, tane = 9621, hosiTama = 4, hosiOti = 8, hosiKae = 2, sen = 420, 
                zu = new[] {
                ". . k k . . . a a . .",
                " . . a . . . . k . .",
                ". . . b . S . a . . .",
                " . . a k a k k b . .",
                ". . . k b a b a . . ." } },
            new Men { no = 3, na = "まとめ落とし", kotoba = "つけねを ほどけば、下の泡も みんな 落ちる", gara = "nagare", basho = "niwa", tama = 10, yo = 8, dan = 44, tane = 4633, hosiTama = 4, hosiOti = 10, hosiKae = 1, 
                zu = new[] {
                ". k k . . . . . m m .",
                " . k . . . . . . m .",
                "b b a . . . . . a b b",
                " m k b . . . . a m a",
                "b m a . . . . . b k m",
                " k a . . . . . . m b",
                ". m . . . . . . . S ." } },
            new Men { no = 4, na = "赤い目", kotoba = "目が ひらくと、線は うそを つく", gara = "me", basho = "gaju", tama = 15, yo = 9, dan = 33, tane = 4395, hosiTama = 6, hosiOti = 6, hosiKae = 2, me = 1, 
                zu = new[] {
                "b b k k m K k m m a a",
                " a a b b k m a a b b",
                "m k k . m a k . m m k",
                " a b . . k m . . a b",
                "b k . . . m . . . m a",
                " b . . . . S . . . a" } },
            new Men { no = 5, na = "さかさの 壁", kotoba = "うその線を、壁の むこうまで 読む", gara = "me", basho = "gaju", tama = 13, yo = 10, dan = 50, tane = 9209, hosiTama = 4, hosiOti = 11, hosiKae = 2, me = 1, sen = 420, 
                zu = new[] {
                ". k a a . . . m m . .",
                " . . m . . . . b . .",
                ". . . b . . . m . . .",
                " . . m a . S . m k .",
                ". . b a k k b k a . .",
                " . a m b a b k m a .",
                ". . . k k m a a . . .",
                " . . . . m k . . . ." } },
            new Men { no = 6, na = "目が ふた組", kotoba = "黒糖を、どちらに わたすか", gara = "me", basho = "gaju", tama = 15, yo = 9, dan = 40, tane = 6126, hosiTama = 6, hosiOti = 8, hosiKae = 2, me = 2, neru = 99, 
                zu = new[] {
                "a k k . m m m . b a k",
                " a m m . k a . b m a",
                "b k a . b K a . m b k",
                " b k a . a b . k a k",
                ". m K k . S . a k m .",
                " . m b k . . m a b .",
                ". . a . . . . . k . ." } },
            new Men { no = 7, na = "潮の門", kotoba = "潮が うごくと、門の すきまも うごく", gara = "nami", basho = "mizu", tama = 14, yo = 11, dan = 44, tane = 625, hosiTama = 4, hosiOti = 11, hosiKae = 2, sio = new[] { 4, 5 }, sioKazu = 3, 
                zu = new[] {
                "b k k . b b S . m m a",
                " b a . . . . . . k b",
                "a k . . . . . . . m k",
                " a m . . . . . . m a",
                "b k k . . m b m k a m",
                " m m b . . b m a b k" } },
            new Men { no = 8, na = "泥つぼ", kotoba = "泥玉は、ふれた泡を 黒に 染める", gara = "nami", basho = "mizu", tama = 13, yo = 8, dan = 46, tane = 6331, hosiTama = 5, hosiOti = 11, hosiKae = 2, doro = 2, 
                zu = new[] {
                ". d d a d d m d d . .",
                " . k k . k m . m a .",
                ". a a m . S . a b k .",
                " . m b a m b k b m .",
                ". k m a . b . a a m .",
                " . k . . k a . . b ." } },
            new Men { no = 9, na = "潮と 泥", kotoba = "ずらしてから、染める", gara = "nami", basho = "mizu", tama = 15, yo = 8, dan = 56, tane = 6382, hosiTama = 4, hosiOti = 14, hosiKae = 2, doro = 1, sio = new[] { 2 }, sioKazu = 3, 
                zu = new[] {
                "k m . b . . . d d d .",
                " k m a . . . . d d .",
                "b a b . d d d . a b k",
                " . m k k . . a b k m",
                "b a a . . . . a b a k",
                " m k k . . . . k m k",
                ". S . b . . . . k a ." } },
            new Men { no = 10, na = "封じ具", kotoba = "封じ具は、ささえの泡を ほどくと 落ちる", gara = "kikko", basho = "fune", tama = 14, yo = 9, dan = 56, tane = 8207, hosiTama = 4, hosiOti = 12, hosiKae = 2, 
                zu = new[] {
                ". k k . b a k . m m .",
                " . a . . a a . . a .",
                ". C C . . k . . C C .",
                " m C k . C C . k C a",
                "b a m a . S . b m b k",
                " . b k a . . b m b .",
                ". . m . . . . . a . ." } },
            new Men { no = 11, na = "山づみの 荷", kotoba = "どこから ほどくか、順番を 決める", gara = "kikko", basho = "fune", tama = 16, yo = 10, dan = 62, tane = 7703, hosiTama = 7, hosiOti = 12, hosiKae = 3, me = 1, neru = 99, doro = 2, sio = new[] { 3 }, sioKazu = 3, sioMuki = "<", 
                zu = new[] {
                "b d d a k k k b d d a",
                " . m k . m m . b a .",
                ". C k a . K . k a C .",
                " m a m . . . . m b a",
                "k C k k . . . m a C a",
                " . a b m . . a k m .",
                ". . S . . . . . b . ." } },
            new Men { no = 12, na = "巻き取り機", kotoba = "せまる泡を 落として、布を 守る", gara = "tatugo", basho = "fune", tama = 99, yo = 99, dan = 96, tane = 2718, hosiTama = 10, hosiOti = 6, hosiKae = 25, kikai = true, 
                zu = new[] {
                "a a b k k m m b a a k",
                " a b b k m m u b a k",
                "k b u k k a u u m m a",
                " k u u a a k k m b b",
                "m m b b a k u u b b k",
                " m a a k k u m m a a",
                ". b k k u u m a a k ." } },
        };
    }
}
