// 第5章の外伝「月の裏側」: 部屋の形。
//   数の単位は 1 ます = 12 px（MB.T）。画面 1 つ = 32 x 18 ます。床は、ふつう y = 15。
//   w・h = 広さ、sky = 天井がなく、上へ何ます分カメラが上がれるか（0 なら、天井と左右の壁を自動で付ける）
//   solid = 地形 [x, y, 幅, 高さ]、plat = 下から乗れる足場 [x, y, 幅]
//   doors = 出入り口。L・R で始まる名 = 左右の戸口（y = 床の高さ）、U・D = 天井と床の穴（x0〜x1）、E = 昇降機（x, y。↑ で乗る）。to = 行き先の部屋、at = 行き先の出入り口
//   map = ポーズの地図での場所 [x, y, 幅, 高さ]（画面 1 つ = 1）
//   things = 置いてある物 [種類, ...]。中身は mb_gim.js。敵は ['foe', 種類, x, y, {…}]（mb_foe.js）
//   通り道は、紅だけでも蒼だけでも、ダッシュなしで抜けられる（上り 9 ます・すき間 8 ますまで）。dev/mb_nav.js が、本編の動きのまま確かめる
(function () {
  'use strict';
  var MB = window.MB;
  MB.LAYERS = [null, { name: 'アケロン', sub: '第一層　月面・渡し場' }, { name: 'ステュクス', sub: '第二層　竹の温室' }, { name: 'プレゲトン', sub: '第三層　機兵の工場' }, { name: 'レテ', sub: '第四層　記録の書庫' }, { name: 'コキュートス', sub: '第五層　氷と時の環' }];
  MB.ROOMS = {
    // ---- 第一層 アケロン（月面。体が軽い）----
    a1: {
      name: '月のふち', layer: 1, w: 64, h: 18, sky: 12, theme: 'moon', grav: 0.22, bgm: 'moon', map: [0, 0, 2, 1],
      solid: [[0, 15, 25, 3], [25, 13, 9, 5], [40, 15, 24, 3]],
      plat: [[46, 9, 5]],
      doors: { R: { to: 'a2', at: 'L', y: 15 } },
      things: [['deco', 'ship', 7, 15], ['lamp', 18, 15], ['deco', 'relay', 23, 15], ['item', 'crystal', 48, 8], ['foe', 'usagi', 53, 15], ['deco', 'rock', 29, 13], ['hint', 28, 'jump']]
    },
    a2: {
      name: '渡し場', layer: 1, w: 128, h: 18, sky: 12, theme: 'moon', grav: 0.22, bgm: 'moon', map: [2, 0, 4, 1],
      solid: [[0, 15, 20, 3], [29, 15, 14, 3], [34, 12, 5, 3], [55, 15, 16, 3], [61, 11, 7, 4], [82, 15, 16, 3], [101, 15, 27, 3], [116, -12, 12, 23]],
      plat: [[47, 12, 4], [62, 5, 5], [87, 9, 6], [104, 8, 5]],
      doors: { L: { to: 'a1', at: 'R', y: 15 }, R: { to: 'a3', at: 'L', y: 15 }, D: { to: 'ax', at: 'U', x0: 98, x1: 101, y: 15 } },
      things: [['foe', 'usagi', 36, 12], ['foe', 'me', 49, 7], ['foe', 'hodai', 64, 11], ['rec', 'r1', 64, 5], ['lift', 72, 14, 5, 5, 0, 260, 0], ['foe', 'hodai', 90, 9], ['foe', 'usagi', 92, 15],
        ['brk', 'ax', 98, 15, 3, 3, 'floor'], ['item', 'crystal', 106, 7], ['foe', 'me', 106, 5], ['foe', 'usagi', 110, 15], ['deco', 'crate', 6, 15], ['deco', 'light', 14, 15], ['deco', 'light', 57, 15], ['deco', 'light', 84, 15], ['deco', 'crate', 104, 15], ['say', 6, 'a2']]
    },
    a3: {
      name: '気密室', layer: 1, w: 32, h: 18, theme: 'lock', bgm: 'base', map: [6, 0, 1, 1],
      solid: [[0, 15, 32, 3]],
      doors: { L: { to: 'a2', at: 'R', y: 15 }, R: { to: 'b1', at: 'L', y: 15 } },
      things: [['lamp', 15, 15], ['talk', 7, 'lock']]
    },
    ax: {
      name: '地下の穴', layer: 1, w: 64, h: 18, theme: 'cave', grav: 0.22, bgm: 'moon', map: [5, 1, 2, 1], hidden: true,
      solid: [[0, 0, 10, 2], [15, 0, 49, 2], [0, 15, 64, 3], [20, 11, 6, 4], [34, 8, 5, 7], [45, 12, 6, 3], [55, 13, 8, 2]], noCeil: true,
      doors: { U: { to: 'a2', at: 'D', x0: 10, x1: 15 } },
      things: [['rec', 'r2', 30, 15], ['foe', 'me', 30, 5], ['foe', 'usagi', 48, 12], ['stone', 's1', 60, 13], ['item', 'potion', 36, 8]]
    },
    // ---- 第二層 ステュクス（竹の温室）----
    b1: {
      name: '竹の回廊', layer: 2, w: 96, h: 18, theme: 'bamboo', bgm: 'base', map: [7, 0, 3, 1],
      solid: [[0, 15, 24, 3], [36, 15, 16, 3], [60, 15, 36, 3]],
      plat: [[39, 10, 5], [69, 5, 6], [79, 6, 6]],
      doors: { L: { to: 'a3', at: 'R', y: 15 }, R: { to: 'b2', at: 'L1', y: 15 } },
      things: [['pool', 24, 16, 12, 2, 'water'], ['pool', 52, 16, 8, 2, 'water'], ['sun', 15, 15], ['leaf', 26, 14, 4, 'day'], ['leaf', 31, 13, 4, 'day'], ['leaf', 54, 13, 4, 'night'], ['leaf', 46, 7, 4, 'day'], ['plat', 52, 5, 6],
        ['rec', 'r3', 55, 5], ['foe', 'guard', 43, 15], ['foe', 'usagi', 67, 15], ['foe', 'toge', 76, 15], ['foe', 'guard', 87, 15], ['sun', 62, 15], ['say', 8, 'b1'],
        ['say', 64, 'hop'], ['hop', 72, 15], ['item', 'potion', 71, 4], ['item', 'crystal', 82, 5]]
    },
    b2: {
      name: '大温室', layer: 2, w: 64, h: 54, theme: 'bamboo', bgm: 'base', map: [10, 0, 2, 3],
      solid: [[0, 15, 13, 2], [30, 0, 3, 40], [0, 51, 64, 3], [50, 33, 14, 12], [52, 15, 12, 2]],
      plat: [[17, 20, 6], [4, 30, 8], [18, 35, 7], [6, 41, 7], [19, 45, 6]],
      doors: { L1: { to: 'b1', at: 'R', y: 15 }, L2: { to: 'b3', at: 'R', y: 51 }, R1: { to: 'b4', at: 'L', y: 33 }, R2: { to: 'c5', at: 'L', y: 51, lock: 'sc' }, R3: { to: 'bx', at: 'L', y: 15 } },
      things: [['leaf', 15, 25, 5, 'day'], ['leaf', 23, 25, 5, 'night'], ['sun', 9, 15], ['sun', 27, 51], ['lamp', 15, 51], ['foe', 'toge', 9, 30], ['foe', 'me', 24, 29], ['foe', 'toge', 24, 35], ['hop', 20, 45], ['foe', 'me', 41, 24], ['foe', 'usagi', 38, 51], ['foe', 'toge', 57, 33],
        ['ring', 40, 43], ['ring', 46, 36], ['ring', 46, 26], ['ring', 47, 18], ['item', 'crystal', 8, 40], ['say', 6, 'b2', 51]]
    },
    b3: {
      name: '花の台', layer: 2, w: 64, h: 24, theme: 'bamboo', bgm: 'base', map: [8, 2, 2, 1],
      solid: [[38, 8, 26, 16], [0, 21, 38, 3]],
      doors: { R: { to: 'b2', at: 'L2', y: 8 } },
      things: [['pow', 'k', 11, 21], ['ring', 21, 12], ['ring', 31, 10], ['item', 'crystal', 5, 20], ['item', 'crystal', 21, 9]]
    },
    b4: {
      name: '望月の間', layer: 2, w: 80, h: 18, theme: 'bamboo', bgm: 'base', map: [12, 1, 3, 1],
      solid: [[0, 15, 80, 3]],
      doors: { L: { to: 'b2', at: 'R1', y: 15 }, R: { to: 'c1', at: 'L', y: 15 } },
      things: [['lamp', 8, 15], ['shut', 'mochi', 20, 9, 2, 6], ['shut', 'mochi', 72, 9, 2, 6], ['elite', 'mochi', 58, 15, 22, 72, 27]]
    },
    bx: {
      name: '光る竹', layer: 2, w: 32, h: 18, theme: 'bamboo', bgm: 'base', map: [12, 0, 1, 1], hidden: true,
      solid: [[0, 15, 32, 3]],
      doors: { L: { to: 'b2', at: 'R3', y: 15 } },
      things: [['brk', 'kaguya', 18, 5, 2, 10, 'bamboo'], ['stone', 's2', 19, 15, 'kaguya'], ['rec', 'r4', 27, 15]]
    },
    // ---- 第三層 プレゲトン（機兵の工場）----
    c1: {
      name: '鋳こみ場', layer: 3, w: 96, h: 18, theme: 'forge', bgm: 'forge', map: [15, 1, 3, 1],
      solid: [[0, 15, 13, 3], [33, 15, 9, 3], [62, 15, 10, 3], [82, 15, 14, 3]],
      plat: [[45, 12, 4], [57, 12, 3]],
      doors: { L: { to: 'b4', at: 'R', y: 15 }, R: { to: 'c2', at: 'L1', y: 15 } },
      things: [['lamp', 5, 15], ['pool', 13, 16, 20, 2, 'iron'], ['pool', 42, 16, 20, 2, 'iron'], ['pool', 72, 16, 10, 2, 'iron'], ['lift', 14, 14, 5, 5, 0, 240, 0], ['lift', 28, 14, 5, -5, 0, 240, 0], ['plat', 51, 12, 4], ['press', 51, 1, 4, 4, 7, 210, 0],
        ['lift', 75, 14, 4, 0, -5, 220, 0], ['foe', 'mushi', 23, 7], ['foe', 'guard', 37, 15], ['foe', 'mushi', 48, 6], ['foe', 'mech', 67, 15], ['foe', 'mushi', 78, 6], ['foe', 'guard', 89, 15], ['say', 8, 'c1']]
    },
    c2: {
      name: '型打ちの塔', layer: 3, w: 64, h: 36, theme: 'forge', bgm: 'forge', map: [18, 1, 2, 2],
      solid: [[0, 15, 46, 4], [0, 33, 64, 3]],
      plat: [[57, 8, 6], [50, 12, 5], [52, 21, 6], [57, 27, 6]],
      doors: { L1: { to: 'c1', at: 'R', y: 15 }, L2: { to: 'c3', at: 'R', y: 33 } },
      things: [['press', 13, 1, 5, 4, 10, 200, 0], ['press', 23, 1, 5, 4, 10, 200, 66], ['press', 33, 1, 5, 4, 10, 200, 133], ['foe', 'mushi', 28, 7], ['foe', 'guard', 42, 15], ['rec', 'r5', 60, 8], ['foe', 'mushi', 56, 17],
        ['foe', 'mech', 48, 33], ['press', 33, 19, 5, 4, 10, 200, 0], ['press', 21, 19, 5, 4, 10, 200, 100], ['foe', 'guard', 12, 33], ['item', 'crystal', 60, 26]]
    },
    c3: {
      name: '炉の裏', layer: 3, w: 64, h: 18, theme: 'forge', bgm: 'forge', map: [16, 2, 2, 1],
      solid: [[0, 15, 64, 3], [44, 8, 14, 1], [57, 1, 1, 7]],
      plat: [[36, 8, 4], [35, 12, 6]],
      doors: { R: { to: 'c2', at: 'L2', y: 15 }, L: { to: 'c4', at: 'R', y: 15 } },
      things: [['pow', 'a', 50, 15], ['grid', 24, 1, 2, 14], ['grid', 45, 1, 2, 7], ['stone', 's3', 54, 8], ['lamp', 9, 15], ['item', 'potion', 17, 14]]
    },
    c4: {
      name: '零型の間', layer: 3, w: 80, h: 18, theme: 'forge', bgm: 'forge', map: [13, 2, 3, 1],
      solid: [[0, 15, 24, 3], [36, 15, 10, 3], [58, 15, 22, 3]],
      doors: { R: { to: 'c3', at: 'L', y: 15 }, L: { to: 'c5', at: 'R', y: 15 } },
      things: [['pool', 24, 16, 12, 2, 'iron'], ['pool', 46, 16, 12, 2, 'iron'], ['lift', 24, 14, 5, 7, 0, 220, 0], ['lift', 46, 14, 5, 7, 0, 220, 110],
        ['shut', 'zerotype', 68, 9, 2, 6], ['shut', 'zerotype', 10, 9, 2, 6], ['elite', 'zerotype', 41, 15, 12, 68, 62]]
    },
    c5: {
      name: '昇降機の間', layer: 3, w: 32, h: 18, theme: 'forge', bgm: 'forge', map: [12, 2, 1, 1],
      solid: [[0, 15, 32, 3]],
      doors: { R: { to: 'c4', at: 'L', y: 15 }, L: { to: 'b2', at: 'R2', y: 15, lock: 'sc' }, E: { to: 'd1', at: 'E', x: 14, y: 15 } },
      things: [['lamp', 23, 15], ['lever', 'sc', 6, 15, 1]]
    },
    // ---- 第四層 レテ（記録の書庫）----
    d1: {
      name: '数の書庫', layer: 4, w: 96, h: 18, theme: 'library', bgm: 'library', map: [10, 3, 3, 1],
      solid: [[76, 15, 20, 3], [46, 15, 8, 3], [0, 15, 22, 3]],
      plat: [[48, 9, 4]],
      doors: { E: { to: 'c5', at: 'E', x: 88, y: 15 }, L: { to: 'd2', at: 'R', y: 15 } },
      things: [['count', 65, 5], ['bit', 71, 13, 4, 1], ['bit', 65, 13, 4, 2], ['bit', 60, 13, 4, 4], ['bit', 55, 13, 4, 8], ['foe', 'zero', 80, 15], ['foe', 'one', 50, 15], ['rec', 'r6', 50, 9],
        ['count', 34, 5], ['bit', 41, 13, 4, 1], ['bit', 35, 12, 4, 2], ['bit', 29, 12, 4, 4], ['bit', 23, 13, 4, 8], ['foe', 'me', 37, 6], ['foe', 'zero', 19, 15], ['numgate', 'n10', 9, 9, 2, 6, 10, 15], ['foe', 'one', 5, 15], ['say', 84, 'd1']]
    },
    d2: {
      name: '論理の間', layer: 4, w: 96, h: 18, theme: 'library', bgm: 'library', map: [7, 3, 3, 1],
      solid: [[0, 15, 41, 3], [44, 15, 52, 3]],
      plat: [[60, 10, 5], [30, 10, 5]],
      doors: { R: { to: 'd1', at: 'L', y: 15 }, L: { to: 'd3', at: 'R', y: 15 }, D: { to: 'dx', at: 'U', x0: 41, x1: 44, y: 15 } },
      things: [['lever', 'A', 86, 15], ['gate', 'g1', 74, 9, 2, 6, 'A'], ['lever', 'B', 66, 15], ['gate', 'g2', 53, 9, 2, 6, 'A AND B'], ['gate', 'gx', 41, 15, 3, 1, 'A XOR B'], ['lever', 'A', 36, 15], ['lever', 'B', 29, 15], ['gate', 'g3', 18, 9, 2, 6, 'NOT (A OR B)'],
        ['foe', 'one', 80, 15], ['foe', 'zero', 60, 15], ['foe', 'one', 48, 15], ['foe', 'me', 33, 6], ['foe', 'zero', 10, 15]]
    },
    dx: {
      name: '四角の机', layer: 4, w: 32, h: 18, theme: 'library', bgm: 'library', map: [8, 4, 1, 1], hidden: true, noCeil: true,
      solid: [[0, 0, 13, 1], [18, 0, 14, 1], [0, 15, 32, 3]],
      plat: [[11, 10, 6], [15, 5, 5]],
      doors: { U: { to: 'd2', at: 'D', x0: 13, x1: 18 } },
      things: [['desk', 24, 15], ['item', 'potion', 5, 14]]
    },
    d3: {
      name: '刻戻しの間', layer: 4, w: 64, h: 18, theme: 'library', bgm: 'library', map: [5, 3, 2, 1],
      solid: [[34, 15, 30, 3], [0, 15, 16, 3]],
      doors: { R: { to: 'd2', at: 'L', y: 15 }, L: { to: 'e1', at: 'R', y: 15 } },
      things: [['pow', 'r', 48, 15], ['rew', 'bridge', 16, 15, 18, [37, 13]], ['lamp', 57, 15], ['talk', 13, 'silent']]
    },
    // ---- 第五層 コキュートス（氷と時の環）----
    e1: {
      name: '氷の湖', layer: 5, w: 96, h: 18, theme: 'ice', bgm: 'ice', map: [2, 3, 3, 1],
      solid: [[84, 15, 12, 3], [56, 15, 10, 3], [30, 15, 8, 3], [0, 15, 10, 3]],
      plat: [[33, 9, 4]],
      doors: { R: { to: 'd3', at: 'L', y: 15 }, L: { to: 'e2', at: 'R1', y: 15 } },
      things: [['pool', 66, 16, 18, 2, 'ice'], ['pool', 38, 16, 18, 2, 'ice'], ['pool', 10, 16, 20, 2, 'ice'], ['crumb', 79, 14, 4], ['crumb', 73, 13, 4], ['crumb', 67, 14, 4], ['foe', 'knight', 61, 15], ['rew', 'bridge', 38, 15, 18, [58, 36]], ['foe', 'me', 47, 6], ['foe', 'hexa', 34, 15], ['rec', 'r8', 35, 9],
        ['crumb', 25, 14, 4], ['crumb', 18, 13, 4], ['crumb', 11, 14, 4], ['foe', 'me', 20, 6], ['foe', 'knight', 5, 15]]
    },
    e2: {
      name: '時の環の塔', layer: 5, w: 64, h: 54, theme: 'tower', bgm: 'ice', map: [0, 3, 2, 3],
      solid: [[14, 15, 50, 3], [0, 33, 50, 3], [0, 51, 64, 3]],
      plat: [[1, 6, 5], [22, 27, 6], [34, 26, 6], [28, 45, 6], [1, 40, 6]],
      doors: { R1: { to: 'e1', at: 'L', y: 15 }, R2: { to: 'e3', at: 'L', y: 51 } },
      things: [['up', 2, 3, 11, 30, 420, 230], ['item', 'potion', 3, 5], ['foe', 'knight', 32, 15], ['foe', 'hexa', 20, 33], ['foe', 'me', 30, 22], ['foe', 'knight', 42, 33], ['up', 51, 20, 9, 31, 420, 230], ['foe', 'hexa', 38, 51], ['item', 'crystal', 31, 44], ['foe', 'me', 20, 41], ['rew', 'lift', 7, 51, 5, [9.5], 11], ['stone', 's4', 3, 40]]
    },
    e3: {
      name: '月の廊下', layer: 5, w: 64, h: 18, theme: 'hall', bgm: 'ice', map: [2, 5, 2, 1],
      solid: [[0, 15, 64, 3]],
      doors: { L: { to: 'e2', at: 'R2', y: 15 }, R: { to: 'e4', at: 'L', y: 15 } },
      things: [['lamp', 44, 15], ['talk', 20, 'corridor']]
    },
    e4: {
      name: '再会の広間', layer: 5, w: 44, h: 18, theme: 'hall', bgm: null, map: [4, 5, 2, 1],
      solid: [[0, 15, 44, 3]],
      doors: { L: { to: 'e3', at: 'R', y: 15 } },
      things: [['shut', 'shikaku', 0, 11, 1, 4], ['boss', 32, 15]]
    }
  };
  // 旧聖堂区。東の二つの戸は、従来の経路を逆走せず開けられるようにする。
  var rooms=MB.ROOMS;
  function annex(id,name,theme,map,solid,plat,doors,things){
    var late=map[1]>=3;
    rooms[id]={name:name,annex:true,layer:late?4:1,theme:theme,map:map,w:map[2]*32,h:map[3]*18,
      bgm:late?'library':theme==='forge'?'forge':'base',solid:solid,plat:plat,doors:doors,things:things};
  }
  rooms.a1.doors.E={to:'n1',at:'E',x:28,y:13};
  rooms.ax.doors.L={to:'n3',at:'R',y:15,lock:'east'};
  rooms.b3.doors.L={to:'n5',at:'R',y:21,lock:'root'};
  rooms.b3.things.push(['lever','root',5,21,1]);
  rooms.d1.doors.R={to:'n7',at:'L',y:15};
  annex('n1','星蝕の礼拝堂','hall',[0,1,2,1],
    [[0,15,12,3],[15,15,21,3],[43,13,8,5],[51,15,13,3]],
    [[4,9,6],[18,10,5],[35,10,6],[45,7,6],[54,10,5]],
    {E:{to:'a1',at:'E',x:28,y:15},R:{to:'n2',at:'L1',y:15},D:{to:'n6',at:'U',x0:12,x1:15,y:15}},
    [['brk','crypt',12,15,3,3,'floor'],['item','crystal',7,8],['foe','me',8,6],['foe','guard',48,13],['foe','me',55,6],['item','potion',48,6],['tablet',21,15,'左の床に、ひび。二度斬ると地下墓所へ']]);
  annex('n2','鎖の鐘楼','tower',[2,1,2,2],
    [[0,15,16,3],[48,15,16,3],[0,33,64,3],[28,26,8,7]],
    [[15,10,7],[25,6,6],[35,10,7],[22,16,7],[35,16,7],[16,21,6],[41,21,7],[10,26,6],[49,26,6],[21,28,5],[38,28,5]],
    {L1:{to:'n1',at:'R',y:15},L2:{to:'n6',at:'R',y:33,lock:'grave'},R1:{to:'n3',at:'L',y:15},R2:{to:'n4',at:'L',y:33}},
    [['foe','me',32,10],['foe','guard',54,15],['foe','guard',17,33],['foe','usagi',47,33],['ring',32,13],['item','crystal',28,5],['tablet',9,33,'墓所の戸のレバーは、礼拝堂の床下にある']]);
  annex('n3','月影の連絡橋','lock',[4,1,1,1],
    [[0,15,10,3],[22,15,10,3]],[[12,12,4],[18,10,4]],
    {L:{to:'n2',at:'R1',y:15},R:{to:'ax',at:'L',y:15,lock:'east'}},
    [['lever','east',26,15,1],['foe','me',17,6],['item','crystal',20,9]]);
  annex('n4','灰の鋳造廊','forge',[4,2,2,1],
    [[0,15,15,3],[26,15,11,3],[50,15,14,3]],[[17,12,5],[24,9,5],[43,8,5]],
    {L:{to:'n2',at:'R2',y:15},R:{to:'n5',at:'L',y:15}},
    [['pool',15,16,11,2,'iron'],['pool',37,16,13,2,'iron'],['lift',38,13,6,6,0,165,0],['foe','mushi',22,6],['foe','mech',31,15],['foe','guard',55,15],['item','potion',45,7]]);
  annex('n5','棘薔薇の庭','bamboo',[6,2,2,1],
    [[0,15,64,3],[18,12,7,3],[39,11,6,4]],[[7,9,6],[25,7,6],[33,8,5],[48,7,7]],
    {L:{to:'n4',at:'R',y:15},R:{to:'b3',at:'L',y:15,lock:'root'}},
    [['foe','toge',14,15],['foe','me',25,6],['foe','guard',32,15],['foe','toge',51,15],['seal','rose',51,7],['tablet',58,15,'花の台でレバーを引くと、庭の東門が開く']]);
  annex('n6','白銀の地下墓所','cave',[0,2,2,1],
    [[0,0,11,1],[16,0,48,1],[0,15,64,3],[33,11,6,4]],
    [[10,5,7],[17,10,6],[28,8,5],[42,7,6],[51,10,5]],
    {U:{to:'n1',at:'D',x0:11,x1:16},R:{to:'n2',at:'L2',y:15,lock:'grave'}},
    [['foe','usagi',26,15],['foe','guard',48,15],['foe','me',37,6],['seal','bone',45,7],['lever','grave',58,15,1]]);
  rooms.n6.noCeil=true;rooms.n6.hidden=true;
  annex('n7','封書の翼廊','library',[13,3,2,1],
    [[0,15,13,3],[16,15,48,3],[34,11,8,4]],[[23,9,6],[44,7,6],[54,11,5]],
    {L:{to:'d1',at:'R',y:15},R:{to:'n8',at:'L1',y:15},D:{to:'n9',at:'U',x0:13,x1:16,y:15}},
    [['brk','vault',13,15,3,3,'floor'],['foe','one',27,15],['foe','guard',38,11],['foe','zero',53,15],['item','crystal',46,6]]);
  annex('n8','さかのぼる針の塔','tower',[15,3,2,2],
    [[0,15,26,3],[40,15,24,3],[0,33,64,3],[32,26,10,7]],
    [[26,10,6],[36,6,6],[43,10,5],[49,21,6],[41,22,6],[23,21,6],[17,27,6],[48,28,6],[32,15,5]],
    {L1:{to:'n7',at:'R',y:15},L2:{to:'n9',at:'R',y:33}},
    [['foe','knight',16,15],['foe','hexa',52,15],['foe','me',32,19],['foe','knight',19,33],['foe','one',50,33],['item','crystal',39,5],['ring',31,18],['item','potion',58,32]]);
  annex('n9','蒼玻璃の宝庫','ice',[13,4,2,1],
    [[0,0,12,1],[17,0,47,1],[0,15,64,3],[31,11,6,4]],[[10,5,7],[18,10,6],[37,7,5],[47,10,6]],
    {U:{to:'n7',at:'D',x0:12,x1:17},R:{to:'n8',at:'L2',y:15}},
    [['seal','glass',7,15],['grid',25,1,2,14],['foe','knight',42,15],['foe','hexa',51,15],['tablet',34,11,'蒼の月影なら、青い格子を抜けられる']]);
  rooms.n9.noCeil=true;
  MB.sealCount=function(){return ['rose','bone','glass'].filter(function(k){return MB.P.got[k];}).length;};
  MB.annexCount=function(){return Object.keys(rooms).filter(function(k){return rooms[k].annex&&MB.P.seen[k];}).length;};
  MB.lampOf = function (id) { var d = MB.ROOMS[id], i; if (d) for (i = 0; i < d.things.length; i++) if (d.things[i][0] === 'lamp') return d.things[i]; return null; };
  MB.LAMPS = Object.keys(MB.ROOMS).filter(function (id) { return MB.lampOf(id); });
})();
