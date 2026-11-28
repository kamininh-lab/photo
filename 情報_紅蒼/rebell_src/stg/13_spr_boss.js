// ボスの絵（持ち主: C）: 帝国の機械竜の頭（bossHead・暴走の bossHeadRun）、竜の背の機兵（knight）、中ボスの機兵長（dknight）、僚機ドローン（knightClone）、体節（bSeg）
//   絵の名前（SPR.◯◯）は元の作品のまま。中身だけ、帝国の機械に描きかえた（設計書 C.1〜C.3）
//   順番に意味があるのは「bossHead → bossHeadBig」だけ（scaleSprite は 10_sprites.js の関数宣言なので、先に呼べる）
// ボスの名前の表（担当の間の約束）。名前を替えるときは、ここ 1 か所だけ直す（口上と会話の文には名前を入れていない）。
//   mid = 中ボス / boss = ボス / rage = 暴走（第二形態）/ warn = WARNING の副題（F が HUD の層に描く）
const BOSS_NAMES = {
  mid:  "帝国機兵長 グリフォン",
  boss: "帝国機竜 リヴァイアサン",
  rage: "暴走機竜 リヴァイアサン",
  warn: "―― 帝国機竜、錦江湾ヨリ来タル ――"
};
// 帝国の機械の色（中ボス・背の機兵・機竜で同じ表を使う。同じ部隊に見えるように）
// A 明るい装甲 / B 中の装甲 / D 暗い装甲 / K 骨組み / U ふち / O 橙（肩・角・放熱板）/ J 噴射 / j 噴射の弱い所 / F 赤い旗 / f 旗の影 / E 目（消えているときの色）/ r 目（機竜）/ W 目の光 / H 赤い熱
const BOSS_PAL = {
  A: "#ebe6fb", B: "#b2aadc", D: "#7b72b6", K: "#241e50", U: "#160d2a",
  O: "#f8b430", J: "#ff4fb0", j: "#ffb0dc", F: "#a00a1e", f: "#6c0614",
  E: "#8a1428", r: "#ff2036", W: "#ffd0d0", H: "#ff5a3a",
};
// 帝国機竜の頭（16x11・左向き）。装甲の上あご・骨組みの下あご・赤い目 2x1・橙の角（アンテナ）
SPR.bossHead = makeSprite([
  "............O..O",
  ".........UUUOOO.",
  "......UUUAAAUO..",
  "...UUUAKKKABBU..",
  ".UUAAAArrKABBDU.",
  "UAAAAAAAKKABDDU.",
  "UABAAAAAAABBDDU.",
  ".UAUAUAUKKBDDU..",
  "..KKKKKKKKDDU...",
  "..UDADADDDDU....",
  "...UUUUUUUU.....",
], BOSS_PAL);
// 暴走した機竜の頭: 目が 3x2 に開き、装甲にひび（骨組みの色）と赤い熱
SPR.bossHeadRun = makeSprite([
  "............O..O",
  ".........UUUOOO.",
  "......UUUAKAUO..",
  "...UUUAKKKHKBU..",
  ".UUAAAArrrKBHDU.",
  "UAAKAAArrrKHDDU.",
  "UABAKAAAAKBBDKU.",
  ".UAUAUAUKKBHDU..",
  "..KHHHHHHKDDU...",
  "..UDADADDKDU....",
  "...UUUUUUUU.....",
], BOSS_PAL);

// 竜の背の機兵（16x15・2 コマ）。中ボスと同じ機兵に見える色。長いライフルを左へ（銃口は絵のまん中から (-9, -2)。drawBoss がそこを光らせる）
SPR.knight0 = makeSprite([
  "......O.........",
  ".....KAK........",
  "....KAAAK..F....",
  "....KABAK.FFF...",
  "...KrrKAK.FFFF..",
  "....KBAKOOfFFFF.",
  "ABBBBBBKAOOfFF..",
  "...OABBBAKfFFF..",
  "...KABBBAK.fF...",
  "...KDBBBDK..F...",
  "....KDBDK.......",
  "....KAKAK.......",
  "...KAK.KAK......",
  "...KDK.KDK......",
  "....K...K.......",
], BOSS_PAL);
SPR.knight1 = makeSprite([
  "......O.........",
  ".....KAK........",
  "....KAAAK.......",
  "....KABAK..FF...",
  "...KrrKAK.FFFF..",
  "....KBAKOOfFFFFF",
  "ABBBBBBKAOOfFFF.",
  "...OABBBAKfFF...",
  "...KABBBAK.fFF..",
  "...KDBBBDK...F..",
  "....KDBDK.......",
  "....KAKAK.......",
  "...KAK.KAK......",
  "...KDK.KDK......",
  "....K...K.......",
], BOSS_PAL);
// 中ボス: 帝国の機兵長（20x18・2 コマ）。空を飛ぶ大きめの機兵。背に噴射つきの翼（コマで噴射が点滅）、肩に橙、赤い旗（背の機兵と同じ印）、左へライフル。
//   目は絵のまん中から (-7, -4) に 2x1（drawBoss が、そこに赤を明滅させる）
SPR.dknight0 = makeSprite([
  "....O...........DD..",
  "....OO.........DBD..",
  "...KAAK.......DBBDJ.",
  "..KAAAAK.....DBBDJJj",
  "..KABBAK....DBBDKJj.",
  "..KEEKAKK..DBBDK....",
  "...KBBAKOODBBDK.....",
  "..KKAAAOOOOKKFF.....",
  "ABBBBBBBKAOOKfFFF...",
  "..KOABBBBAKKfFFFFF..",
  "...KABBBBAK.fFFFF...",
  "...KDBBBBDK..fFFF...",
  "....KDBBDKK...fFF...",
  "....KAAKAAK....fF...",
  "....KBK.KBK.....F...",
  "....KBK.KBK.........",
  "...KDDK.KDDK........",
  "....Jj...Jj.........",
], BOSS_PAL);
SPR.dknight1 = makeSprite([
  "....O...........DD..",
  "....OO.........DBD..",
  "...KAAK.......DBBDj.",
  "..KAAAAK.....DBBDJ..",
  "..KABBAK....DBBDKj..",
  "..KEEKAKK..DBBDK....",
  "...KBBAKOODBBDK.....",
  "..KKAAAOOOOKKF......",
  "ABBBBBBBKAOOKfFF....",
  "..KOABBBBAKKfFFFF...",
  "...KABBBBAK.fFFFFF..",
  "...KDBBBBDK..fFFFF..",
  "....KDBBDKK...fFFF..",
  "....KAAKAAK....fFF..",
  "....KBK.KBK.....fF..",
  "....KBK.KBK.........",
  "...KDDK.KDDK........",
  "....j....j..........",
], BOSS_PAL);
// 僚機ドローン（12x12・2 コマ）。中ボスの体力が半分になると 2 機来る（敵の種類の名前は kclone のまま。60_enemies.js が描く）。
//   敵弾（丸くて芯が明るい）と見まちがえないよう、上下にひれのある角ばった形。色は本編のドローン（胴は藤色・目は水色・噴射は桃色）
// L 明るい胴 / M 胴 / C 目 / c 目の光
const BOSS_DRONE_PAL = { K: "#241e50", L: "#cfc9e4", M: "#9d97c4", C: "#37e6ff", c: "#d8fbff", J: "#ff4fb0", j: "#ffb0dc", O: "#f8b430" };
SPR.knightClone0 = makeSprite([
  "......KKKK..",
  ".....KLLMK..",
  "....KLMMK...",
  ".KKKKLMMKKK.",
  "KLLLLLMMMMKJ",
  "KcCKLMMMMMKJ",
  "KCCKLMMMMMKj",
  "KLLLLMMMMMK.",
  ".KKKKLMMKKK.",
  "....KOMMK...",
  ".....KMMMK..",
  "......KKKK..",
], BOSS_DRONE_PAL);
SPR.knightClone1 = makeSprite([
  "......KKKK..",
  ".....KLLMK..",
  "....KLMMK...",
  ".KKKKLMMKKK.",
  "KLLLLLMMMMKj",
  "KcCKLMMMMMKJ",
  "KCCKLMMMMMKJ",
  "KLLLLMMMMMK.",
  ".KKKKLMMKKK.",
  "....KOMMK...",
  ".....KMMMK..",
  "......KKKK..",
], BOSS_DRONE_PAL);

// 機竜の体節（半径 7 → 2 の円 12 個）。元の暗い紫は夜空にとけたので、明るい藤色に
SPR.bSeg = [7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 2].map(r => pixCircle(r, "#7b72b6", "#241e50"));
// 暴走の赤い点滅に使う、赤く焼けた体節（drawBoss が、6f ごとに 3 つおきの体節をこれに替える → 赤い熱が体を流れて見える）
SPR.bSegHot = [7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 2].map(r => pixCircle(r, "#ff5a3a", "#a00a1e"));
// 元の裏ボス（2 倍の大きさ）の絵。暴走は大きくしないので、いまは使わない（boss.big を true にしたときだけ drawBoss が使う）
SPR.bSegBig = [14, 12, 12, 10, 10, 8, 8, 6, 6, 4, 4, 4].map(r => pixCircle(r, "#7b72b6", "#241e50"));
SPR.bossHeadBig = scaleSprite(SPR.bossHeadRun, 2);
