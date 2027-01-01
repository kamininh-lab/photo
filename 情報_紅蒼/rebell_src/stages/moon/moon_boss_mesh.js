// 志布志「紅い月へ」: ボスの形。ハルピュイア（迎撃艦）・ケートス（旗艦）・カルキノス（採掘機械）・ヒュドラ（機械蛇）・ベヒーモス（要塞の炉）
(function (root) {
  'use strict';
  var M = root.MOON, P = M.PAT, PI = Math.PI, B = M.build = M.build || {}, hull = M.hullSec, oval = M.ovalSec, noz = M.nozzle, cres = M.crescent;
  function mats(K) { var m = M.impMats(K); m.hl = K.mat({ c: '#46424f', m: 0.82, r: 0.36, p: P.panel }); m.pale = K.mat({ c: '#8d8794', m: 0.8, r: 0.4, p: P.panel }); return m; }

  // ================================================================ ハルピュイア: 前 = こちらを向く顔。幅 約 80
  B.harpyB = function () {
    var K = M.Kit(), m = mats(K);
    K.use(m.hl); K.loft([hull(-26, 2.5, 2, 1.6, 1.4, 1.2, 0), hull(-18, 5.5, 4.2, 3.4, 3.0, 2.6, 0), hull(-4, 7.5, 6, 5, 4.0, 4.2, 0), hull(6, 6.4, 5.4, 4.6, 3.4, 3.8, 0), hull(13, 3.8, 3.8, 3.2, 2.2, 2.4, 1.2)]);
    K.use(m.crm); K.box(0, 6.3, -5, 4.6, 1.6, 18, { b: 0.4, t: [0.6, 0.8] }); K.use(m.gold); K.pipe([[0, 7.4, -16], [0, 7.6, -4], [0, 6.6, 6], [0, 5.6, 12]], 0.35, 6);
    // 顔（くちばしと面）
    K.use(m.pale); K.loft([hull(12, 3.4, 3.4, 2.6, 2.0, 2.0, 2), hull(16, 3.6, 3.4, 2.6, 2.0, 1.8, 2), hull(19.5, 2.6, 2.3, 1.7, 1.2, 1.0, 1.6), hull(23, 1.1, 1.1, 0.9, 0.5, 0.4, 0.6), hull(27, 0.12, 0.2, 0.2, 0.06, 0.06, -1.6)]); K.use(m.gold); K.pipe([[0, 5.5, 13], [0, 5.5, 16], [0, 4.0, 19.6], [0, 1.8, 23], [0, -1.3, 27]], 0.28, 6);
    K.mirror(function () {
      K.use(m.eye); K.at(2.5, 3.2, 18.2, { yaw: 0.75, roll: -0.5 }, function () { K.box(0, 0, 0, 1.9, 0.55, 0.5, { b: 0.1 }); }); K.use(m.gold); K.at(2.6, 4.0, 17.8, { yaw: 0.75, roll: -0.5 }, function () { K.box(0, 0, 0, 2.8, 0.3, 0.7, { b: 0.06 }); });
      for (var i = 0; i < 4; i++) { K.use(i % 2 ? m.crm : m.gold); K.at(2.0 + i * 0.35, 5.0, 13.5 - i * 1.4, { roll: -0.5 - i * 0.22, pitch: -0.5 }, function () { K.plate([[-0.5, 0], [0.5, 0], [0.24, 5.5 - i * 0.6], [-0.1, 6.4 - i * 0.6]], 'xy', -0.12, 0.12, { b: 0.05 }); }); }      // 冠羽
      K.use(m.red); K.pipe([[5.4, 2.2, 10], [7.2, 1.6, 2], [7.4, 1.4, -6], [5.2, 1.0, -18]], 0.24, 6); K.use(m.dk); K.greeble([5.8, 1.6, -18], [1.4, 3.0, 4], [0, 0, 20], 24, 0.8, 3, [m.dk, m.gun]);
      // 尾羽
      for (i = 0; i < 4; i++) { K.use(i % 2 ? m.crm : m.blk); K.at(1.2 + i * 1.3, 0.4 - i * 0.2, -22, { yaw: 0.12 + i * 0.16 }, function () { K.plate([[-0.9, 0], [0.9, 0], [1.2, -14 + i * 1.4], [0, -18 + i * 1.6], [-1.0, -14 + i * 1.4]], 'xz', -0.2, 0.2, { b: 0.08 }); K.use(m.red); K.box(0, 0.24, -8, 0.16, 0.1, 9, {}); }); }
      // 足（つかむ爪）
      K.use(m.gun); K.pipe([[3, -4.4, 0], [3.8, -8.4, 1.4], [3.4, -11, 4]], 0.6, 8); K.use(m.gold); for (i = 0; i < 3; i++) K.at(3.4, -11, 4, { yaw: (i - 1) * 0.6 }, function () { K.pipe([[0, 0, 0], [0, 0.4, 2.2], [0, -1.6, 4.0]], 0.3, 6); });
    });
    noz(K, m, 2.6, 0.8, -22, 1.6, 4, { seg: 16 }); noz(K, m, -2.6, 0.8, -22, 1.6, 4, { seg: 16 }); return K.build({ pan: 2.4 });
  };
  function harpyWing(s) {
    return function () {
      var K = M.Kit(), m = mats(K), i; K.at(0, 0, 0, { sx: s }, function () {
        K.use(m.hl); K.wing([{ x: 5, y: 1.5, z0: -9, z1: 7, h: 3.4 }, { x: 14, y: 5.4, z0: -8, z1: 5.5, h: 2.6 }, { x: 24, y: 8.4, z0: -7, z1: 2.5, h: 1.9 }, { x: 33, y: 8.6, z0: -6, z1: -0.5, h: 1.1 }, { x: 40, y: 6.4, z0: -6, z1: -4, h: 0.3 }]);
        K.use(m.gold); K.pipe([[5, 1.5, 7.2], [14, 5.4, 5.8], [24, 8.4, 2.8], [33, 8.6, -0.2], [40.2, 6.4, -3.8]], 0.5, 7); K.use(m.red); K.pipe([[7, 3.6, 0], [14, 7.0, 0], [24, 9.5, -1.6], [32, 9.2, -3.2]], 0.26, 6);
        // 羽: 長い刃を 9 枚
        for (i = 0; i < 9; i++) { var t = i / 8, x = 8 + t * 30, y = 2.6 + Math.sin(t * 2.0) * 6.2, L = 13 + Math.sin(t * PI) * 10; K.use(i % 3 === 1 ? m.crm : m.blk); K.at(x, y, -7, { yaw: 0.05 + t * 0.55, pitch: -0.10 + t * 0.32, roll: 0.35 - t * 0.7 }, function () { K.plate([[-1.6, 1], [1.7, 1], [1.9, -L * 0.6], [0.2, -L], [-1.4, -L * 0.72]], 'xz', -0.2, 0.2, { b: 0.1 }); K.use(m.gold); K.box(0.1, 0.24, -L * 0.42, 0.14, 0.1, L * 0.7, {}); }); }
        K.use(m.dk); K.greeble([8, 3.6, -5], [14, 5.2, 0], [0, 0, 8], 30, 0.9, 5, [m.dk, m.gun, m.blk]); K.use(m.gun); K.cyl(20, 5.6, 5, 0.5, 0.36, 7, 10); K.use(m.gold); K.torus(20, 5.6, 8.4, 0.44, 0.12, 12, 6);
      }); return K.build({ pan: 2.2 });
    };
  }
  B.harpyWR = harpyWing(1); B.harpyWL = harpyWing(-1);
  B.harpyE = function () { var K = M.Kit(), m = mats(K); K.use(m.hl); K.lathe(0, 0, 0, [[-7, 2.2], [-5, 3.0], [1, 3.4], [5, 2.8], [6.4, 2.2]], 20, {}); K.use(m.gold); K.torus(0, 0, 5.6, 2.6, 0.32, 24, 8); K.torus(0, 0, -1, 3.35, 0.24, 24, 6); K.use(m.eye); K.lathe(0, 0, 0, [[6.3, 2.0], [7.2, 1.4], [7.6, 0.02]], 18, { cap0: false }); K.use(m.crm); K.spin(6, function () { K.box(0, 3.5, -1.5, 1.1, 0.7, 7, { b: 0.16, t: 0.7 }); }); K.use(m.red); K.spin(6, function () { K.box(0, 3.0, 4.6, 0.3, 0.2, 1.4, {}); }); noz(K, m, 0, 0, -6, 2.3, 4, { seg: 18 }); return K.build({ pan: 1.8 }); };
  B.harpyC = function () { var K = M.Kit(), m = mats(K); K.use(m.dk); K.box(0, 1.6, -1, 6, 3, 9, { b: 0.5, t: 0.85 }); K.use(m.hl); K.lathe(0, -1.2, 0, [[-6, 1.8], [-3, 2.6], [3, 2.6], [6, 2.0], [11, 1.7]], 18, {}); K.use(m.gold); K.torus(0, -1.2, 10.6, 1.7, 0.36, 22, 8); K.torus(0, -1.2, 4, 2.5, 0.26, 22, 6); K.use(m.dk); K.lathe(0, -1.2, 0, [[11.1, 1.5], [7, 1.1]], 18, { inside: true, cap0: false, cap1: false }); K.use(m.eye); K.lathe(0, -1.2, 0, [[7.2, 1.15], [8.4, 0.7], [8.8, 0.02]], 16, { cap0: false }); K.use(m.crm); K.mirror(function () { K.box(2.7, -1.0, 0, 1.0, 2.6, 7, { b: 0.24, t: 0.8 }); }); K.use(m.red); K.spin(8, function () { K.at(0, 0, 0, function () { }); }); return K.build({ pan: 1.6 }); };

  // ================================================================ ケートス: 旗艦。長さ 約 440。前 = +z
  B.cetusH = function () {
    var K = M.Kit(), m = mats(K), i;
    // 船体（くじらの背と、下あご）
    K.use(m.hl); K.loft([hull(-200, 14, 12, 10, 9, 8, 6), hull(-184, 26, 22, 18, 15, 15, 4), hull(-130, 34, 30, 24, 17, 20, 2), hull(-50, 38, 34, 26, 18, 22, 0), hull(30, 36, 30, 22, 17, 20, 0), hull(100, 28, 22, 14, 13, 16, 2), hull(160, 18, 13, 7, 8, 11, 6), hull(214, 5, 4, 2.5, 2, 3, 9)]);
    K.use(m.blk); K.loft([hull(20, 22, 8, 10, 14, 13, -24), hull(70, 21, 7, 9, 13, 12, -23), hull(130, 14, 5, 6, 9, 8, -17), hull(178, 4, 2, 2.4, 2, 2, -9)]);
    K.use(m.gold); K.mirror(function () { K.pipe([[14.2, 7, -200], [26.4, 6, -184], [34.6, 4, -130], [38.6, 2, -50], [36.6, 2, 30], [28.5, 4, 100], [18.4, 8, 160], [5.2, 10, 214]], 0.9, 7); K.pipe([[22.4, -23, 20], [21.4, -22, 70], [14.4, -16, 130], [4.2, -8, 178]], 0.6, 6); });
    // 口の奥の光
    K.use(m.red); K.mirror(function () { K.pipe([[20, -14, 60], [19, -13, 90], [13, -9, 130], [6, -4, 160]], 0.7, 6); }); K.use(m.eye); K.mirror(function () { K.at(27.5, 7, 112, { yaw: 1.25, roll: 0.0 }, function () { K.box(0, 0, 0, 10, 2.6, 1.6, { b: 0.4 }); }); });
    // 背中の段と艦橋
    K.use(m.crm); K.box(0, 32, -60, 24, 8, 150, { b: 1.4, t: [0.55, 0.7] }); K.use(m.blk); K.box(0, 38, -84, 20, 12, 60, { b: 1.6, t: [0.7, 0.7] }); K.use(m.hl); K.box(0, 52, -104, 15, 22, 24, { b: 1.8, t: [0.72, 0.72], sh: [0, -2] }); K.use(m.win); K.box(0, 50, -103, 15.4, 2.2, 23, { t: [0.74, 1] }); K.box(0, 57, -103.5, 14, 2.0, 22, { t: [0.74, 1], sh: [0, -0.6] }); K.box(0, 40, -84, 20.4, 1.6, 58, { t: [0.72, 1], sh: [0, -1.2] });
    K.use(m.blk); K.box(0, 66, -106, 22, 5, 13, { b: 1.2, t: [0.7, 0.8] }); K.use(m.win); K.box(0, 66.4, -101, 19, 1.8, 6, { t: [0.86, 1] }); K.use(m.gun); K.cyl(0, 80, -108, 0.9, 0.3, 26, 8, { ax: 'y' }); [74, 80, 86].forEach(function (y, k) { K.box(0, y, -108, 18 - k * 5, 0.6, 1.2, {}); }); K.use(m.gold); K.at(0, 74, -98, function () { cres(K, 11, 3.2, 0.25, PI - 0.25, 0.7, 20); }); K.use(m.red); K.sph(0, 93.4, -108, 1.0, 8);
    // 艦尾側から進入する星砂号に見える、艦橋の観測窓と甲板の誘導灯。
    var lamps=K.mat({c:'#ffb355',e:2.35}), trim=K.mat({c:'#d9ae68',m:.73,r:.29});
    K.use(trim); K.box(0,68,-112.4,20,.5,.55);
    for(i=-4;i<=4;i++){
      K.use(lamps);K.box(i*2.12,66,-112.57,1.58,1.05,.29);
    }
    K.mirror(function(){
      K.use(m.gun);K.box(5.86,51,-116.2,1.26,17,1.72,{b:.26});
      for(var j=0;j<4;j++){
        K.use(trim);K.box(3.1,45+j*4,-116.34,4.4,.36,.51);
        K.use(lamps);K.box(3.1,46+j*4,-116.24,2.65,.42,.52);
      }
      K.use(trim);K.pipe([[10,36.14,-131],[8,36.08,-101],[7,35.71,-45],[5,34.96,9]],.28,5);
      for(var n=0;n<8;n++){
        K.use(lamps);K.box(10-n*.69,36.24-n*.13,-129+n*17,.75,.38,3.22);
        K.use(m.gun);K.box(13.4,31,-125+n*14,3.2,3,10,{b:.49,t:.8});
      }
      K.use(m.gold);K.pipe([[35,1,-142],[56,-5,-146],[81,-14,-153],[101,-26,-170]],.59,6);
    });
    // 側面の大きなひれ
    K.mirror(function () {
      K.use(m.hl); K.wing([{ x: 32, y: -2, z0: -150, z1: -40, h: 9 }, { x: 58, y: -8, z0: -160, z1: -80, h: 6 }, { x: 84, y: -18, z0: -172, z1: -122, h: 3 }, { x: 104, y: -30, z0: -184, z1: -164, h: 0.8 }]); K.use(m.gold); K.pipe([[32, -2, -39], [58, -8, -79], [84, -18, -121], [104.4, -30, -163]], 0.9, 7); K.use(m.red); K.pipe([[38, 2.8, -62], [58, -4.4, -98], [82, -15.8, -136]], 0.6, 6); K.use(m.crm); for (i = 0; i < 4; i++) K.box(48 + i * 11, -2.6 - i * 3.4, -118 - i * 8, 7, 1.4, 34 - i * 6, { b: 0.3 });
      // 砲の台と、こまかい機械
      K.use(m.dk); K.greeble([18, 28, -170], [14, -20, 0], [0, 0, 120], 90, 3.2, 21, [m.dk, m.gun, m.blk]); K.greeble([18, 26, -40], [15, -20, 0], [0, 0, 130], 80, 2.8, 22, [m.dk, m.gun, m.blk]); K.greeble([20, -24, 10], [14, 20, 0], [0, 0, -170], 90, 2.6, 23, [m.dk, m.gun, m.hl]);
      K.use(m.win); for (i = 0; i < 3; i++) K.box(37.2 - Math.abs(i - 1) * 1.6, -5 + i * 0.1, -120 + i * 62, 1.0, 2.4, 44, {}); K.use(m.pale); for (i = 0; i < 5; i++) K.at(34.5, 10, -150 + i * 46, { roll: -0.75 }, function () { K.box(0, 0, 0, 4, 1.6, 20, { b: 0.4 }); });
      noz(K, m, 11, 15, -196, 8, 14, { seg: 22 }); noz(K, m, 14, -4, -194, 9, 14, { seg: 22 }); noz(K, m, 60, -9, -158, 4.5, 9, { seg: 16 });
    }); noz(K, m, 0, 4, -198, 7, 14, { seg: 20 });
    // 腹の発進口（わくと、おくの部屋）
    K.use(m.dk); K.box(0, -24, -64, 34, 6, 76, { b: 1.0 }); K.use(m.gold); [[-17.2, 0], [17.2, 0]].forEach(function (q) { K.box(q[0], -27.4, -64, 1.4, 1.4, 77, {}); }); [-102, -26].forEach(function (z) { K.box(0, -27.4, z, 36, 1.4, 1.4, {}); }); K.use(m.haz); [-101, -27].forEach(function (z) { K.box(0, -27.6, z + (z < -60 ? 3 : -3), 30, 0.8, 3, {}); }); K.use(m.red); K.mirror(function () { for (i = 0; i < 6; i++) K.box(14.4, -27.4, -96 + i * 13, 0.8, 0.6, 6, {}); });
    K.use(m.dk); K.greeble([-16, -24.5, -30], [0, 0, -68], [32, 0, 0], 60, 2.0, 24, [m.dk, m.gun]); return K.build({ pan: 9 });
  };
  B.cetusD = function () { var K = M.Kit(), m = mats(K); K.use(m.pale); K.box(0, 0, 0, 16, 1.8, 72, { b: 0.5 }); K.use(m.crm); K.box(-4, -1.1, 0, 5, 0.8, 66, { b: 0.2 }); K.use(m.gold); for (var i = 0; i < 6; i++) K.box(0, -1.2, -30 + i * 12, 14.6, 0.6, 0.8, {}); K.use(m.haz); K.box(7.2, -1.0, 0, 1.2, 0.5, 70, {}); return K.build({ pan: 6 }); };      // 発進口の扉（片方。原点 = まん中）
  B.core = function () { var K = M.Kit(), m = mats(K), c = K.mat({ c: '#ff5a3c', e: 1, p: P.ice }); K.use(c); K.blob(3, function (d) { return 1 + 0.05 * Math.sin(d[0] * 9) * Math.sin(d[1] * 8 + d[2] * 7); }); K.use(m.gold); K.torus(0, 0, 0, 1.24, 0.08, 32, 6); K.at(0, 0, 0, { yaw: PI / 2 }, function () { K.torus(0, 0, 0, 1.24, 0.08, 32, 6); }); K.at(0, 0, 0, { pitch: PI / 2 }, function () { K.torus(0, 0, 0, 1.24, 0.08, 32, 6); }); K.use(m.dk); K.spin(4, function () { K.box(0, 1.36, 0, 0.24, 0.26, 0.4, { b: 0.05 }); }); return K.build({ pan: 0.8 }); };      // 動力（大きさ 1）
  B.gen = function () {      // 盾を作る装置。底 = y0、高さ 約 16
    var K = M.Kit(), m = mats(K), c = K.mat({ c: '#ff4a6a', e: 1, p: P.ice }); K.use(m.dk); K.lathe(0, 0, 0, [[0, 7], [1.6, 7], [2.6, 5]], 12, { ax: 'y' }); K.use(m.gold); K.at(0, 1.7, 0, { pitch: PI / 2 }, function () { K.torus(0, 0, 0, 6.6, 0.4, 28, 6); }); K.use(c); K.at(0, 9, 0, function () { K.blob(2, function () { return 3.3; }); }); K.spin(4, function () { K.use(m.crm); K.pipe([[0, 2, 5], [0, 7, 6.2], [0, 12, 5.0], [0, 15.4, 1.6]], 0.7, 8); K.use(m.gold); K.sph(0, 15.8, 1.2, 0.6, 8); K.use(m.red); K.pipe([[0, 3, 5.9], [0, 7, 7.0], [0, 11, 6.2]], 0.16, 5); }, 'y'); K.use(m.gold); K.at(0, 9, 0, { pitch: PI / 2 }, function () { K.torus(0, 0, 0, 4.6, 0.26, 30, 6); }); return K.build({ pan: 2 });
  };

  // ================================================================ カルキノス: 蟹の採掘機械。前 = +z
  B.crabB = function () {
    var K = M.Kit(), m = mats(K), i; K.use(m.hl); K.loft([oval(-11, 7, 3.4, 0, 20), oval(-7, 13, 5.2, 0, 20), oval(0, 17, 6.2, 0, 20), oval(6, 14, 5.4, -0.4, 20), oval(10, 8, 3.6, -1, 20)]); K.use(m.haz); K.box(0, -4.2, 3, 16, 2.4, 11, { b: 0.6, t: 0.8 });
    K.use(m.dk); K.box(0, -0.8, 10.4, 11, 3.4, 2.4, { b: 0.6, t: 0.85 }); K.use(m.gun); for (i = 0; i < 6; i++) K.at(-4 + i * 1.6, -1.2, 12, { pitch: 0.3 }, function () { K.box(0, 0, 0, 0.9, 2.6, 0.8, { b: 0.14, t: 0.5 }); });      // 口のくだき歯
    K.mirror(function () { K.use(m.gun); K.pipe([[3.4, 3.6, 8], [4.2, 6.2, 9.4], [4.6, 7.4, 10]], 0.45, 7); K.use(m.eye); K.sph(4.7, 7.9, 10.2, 1.05, 12); K.use(m.gold); K.torus(4.7, 7.9, 10.2, 1.12, 0.16, 16, 6); K.use(m.dk); K.sph(14.6, 0, 5, 3.0, 12); K.use(m.gold); K.at(14.6, 0, 5, { yaw: 0.9 }, function () { K.torus(0, 0, 0, 3.05, 0.3, 20, 6); }); K.use(m.dk); for (i = 0; i < 3; i++) K.sph(14 - i * 1.6, -1.6, -1 - i * 4, 1.7, 10); });
    noz(K, m, 5, 0.4, -9, 2.4, 4.4, { seg: 16 }); noz(K, m, -5, 0.4, -9, 2.4, 4.4, { seg: 16 }); K.use(m.dk); K.greeble([-7, 5, -5], [14, 0, 0], [0, 0, 9], 40, 1.4, 31, [m.dk, m.gun, m.gold]); return K.build({ pan: 2.6 });
  };
  function shell(s) { return function () { var K = M.Kit(), m = mats(K), i, j, R = []; K.at(0, 0, 0, { sx: s }, function () { K.use(m.crm); for (i = 0; i <= 6; i++) { var z = -12 + i * 4, w = 19 * Math.sqrt(Math.max(0.06, 1 - Math.pow((z - 0) / 13.4, 2))), a = [], b = []; for (j = 0; j <= 8; j++) { var t = j / 8 * PI / 2; a.push([Math.sin(t) * w, Math.cos(t) * 9.4 * (0.55 + 0.45 * w / 19) - 0.6, z]); b.push([Math.sin(t) * (w - 1.3), Math.cos(t) * 8.2 * (0.55 + 0.45 * w / 19) - 0.6, z]); } R.push(a.concat(b.reverse())); } K.loft(R, {}); K.use(m.gold); K.pipe(R.map(function (r) { return [r[0][0] + 0.2, r[0][1] + 0.1, r[0][2]]; }), 0.4, 6); K.pipe(R.map(function (r) { return [r[8][0] + 0.1, r[8][1], r[8][2]]; }), 0.4, 6); for (i = 0; i < 5; i++) { K.use(m.gun); K.at(9 + (i % 2) * 3.5, 7.4 - (i % 2) * 2, -8 + i * 4, { roll: -0.7 }, function () { K.lathe(0, 0, 0, [[0, 1.1], [1.6, 0.6], [3.2, 0.03]], 8, { ax: 'y' }); }); } K.use(m.red); K.pipe([[5, 8.5, -8], [6, 8.9, 0], [5, 8.4, 8]], 0.24, 6); }); return K.build({ pan: 2.4 }); }; }
  B.crabSR = shell(1); B.crabSL = shell(-1);
  B.crabA = function () { var K = M.Kit(), m = mats(K); K.use(m.hl); K.at(0, 0, 0, function () { K.box(0, 0, 5, 3.6, 3.6, 9, { b: 0.7, t: 0.8 }); }); K.use(m.crm); K.box(0, 1.7, 5, 2.6, 1.0, 7, { b: 0.24, t: 0.8 }); K.use(m.gun); K.sph(0, 0, 10.4, 2.0, 12); K.use(m.gold); K.at(0, 0, 10.4, { yaw: PI / 2 }, function () { K.torus(0, 0, 0, 2.05, 0.22, 18, 6); }); K.use(m.gun); K.mirror(function () { K.cyl(1.9, -1.2, 5, 0.34, 0.34, 8, 8); }); return K.build({ pan: 1.6 }); };      // 腕（原点 → 前 10）
  B.crabC1 = function () { var K = M.Kit(), m = mats(K), i; K.use(m.crm); K.loft([oval(-3, 3, 2.6, 0.6, 14), oval(2, 5, 3.6, 1.4, 14), oval(8, 4.4, 2.8, 2.2, 14), oval(14, 2.6, 1.6, 1.8, 14), oval(19.5, 0.3, 0.3, 0, 14)]); K.use(m.gold); K.pipe([[0, 3.2, -3], [0, 5.1, 2], [0, 5.1, 8], [0, 3.5, 14], [0, 0.5, 19.4]], 0.35, 6); K.use(m.gun); for (i = 0; i < 5; i++) K.at(0, 0.2 - Math.abs(i - 2) * 0.1, 5 + i * 2.8, { pitch: PI }, function () { K.lathe(0, 0, 0, [[0, 0.9], [1.6, 0.04]], 6, { ax: 'y' }); }); K.use(m.red); K.mirror(function () { K.pipe([[4.4, 1.6, 0], [4.5, 2.2, 7], [2.7, 1.9, 13]], 0.2, 5); }); return K.build({ pan: 2 }); };      // はさみの上
  B.crabC2 = function () { var K = M.Kit(), m = mats(K), i; K.use(m.hl); K.loft([oval(-1, 2.2, 1.6, -1.2, 12), oval(4, 3.2, 1.9, -2.2, 12), oval(10, 2.4, 1.4, -2.2, 12), oval(16.5, 0.2, 0.2, -0.6, 12)]); K.use(m.gun); for (i = 0; i < 4; i++) K.at(0, -0.7, 5 + i * 2.8, {}, function () { K.lathe(0, 0, 0, [[0, 0.8], [1.4, 0.04]], 6, { ax: 'y' }); }); K.use(m.gold); K.pipe([[0, -2.8, -1], [0, -4.1, 4], [0, -3.6, 10], [0, -0.9, 16.4]], 0.28, 6); return K.build({ pan: 2 }); };

  // ================================================================ ヒュドラ: 首は節をつなぐ
  B.hydH = function () {
    var K = M.Kit(), m = mats(K), i; K.use(m.hl); K.loft([hull(-4, 2.0, 1.5, 1.3, 1.1, 1.1, 0), hull(-1, 3.0, 2.2, 1.6, 1.5, 1.6, 0.2), hull(3, 2.5, 1.7, 0.7, 1.2, 1.7, 0.5), hull(7, 1.4, 0.9, 0.5, 0.6, 0.9, 0.5), hull(9.2, 0.5, 0.3, 0.3, 0.2, 0.3, 0.3)]); K.use(m.crm); K.loft([hull(-2, 2.0, 0.5, 0.9, 1.6, 1.3, -1.5), hull(2, 1.9, 0.4, 0.8, 1.5, 1.2, -1.9), hull(7.4, 0.8, 0.3, 0.4, 0.5, 0.4, -1.7)]);
    K.use(m.gold); K.pipe([[0, 1.6, -4], [0, 2.5, -1], [0, 2.3, 3], [0, 1.5, 7], [0, 0.6, 9.3]], 0.2, 6); K.use(m.hot); K.lathe(0, -0.5, 0, [[3.6, 0.9], [4.4, 0.5], [4.6, 0.02]], 12, { cap0: false });
    K.mirror(function () { K.use(m.eye); K.at(2.1, 1.2, 2.8, { yaw: 1.0, roll: 0.35 }, function () { K.box(0, 0, 0, 1.7, 0.42, 0.36, { b: 0.08 }); }); K.use(m.gun); for (i = 0; i < 4; i++) K.at(1.5 - i * 0.24, -0.1, 4.2 + i * 1.2, { pitch: PI }, function () { K.lathe(0, 0, 0, [[0, 0.24], [1.1 - i * 0.12, 0.02]], 6, { ax: 'y' }); }); for (i = 0; i < 3; i++) { K.use(i % 2 ? m.gold : m.crm); K.at(1.4 + i * 0.5, 1.2 - i * 0.5, -2.6, { yaw: 0.35 + i * 0.3, pitch: -0.35 + i * 0.25 }, function () { K.lathe(0, 0, 0, [[-6 + i, 0.03], [-1, 0.42], [0.6, 0.3]], 7, {}); }); } }); return K.build({ pan: 1.6 });
  };
  B.hydS = function () { var K = M.Kit(), m = mats(K); K.use(m.hl); K.lathe(0, 0, 0, [[-2.2, 1.3], [-1.6, 1.9], [0.8, 1.9], [1.9, 1.2]], 14, {}); K.use(m.gold); K.torus(0, 0, 0.7, 1.9, 0.16, 20, 6); K.use(m.crm); K.box(0, 1.95, -0.5, 0.9, 0.9, 2.0, { b: 0.14, t: 0.5, sh: [0, -0.3] }); K.use(m.red); K.mirror(function () { K.box(1.88, 0, -0.5, 0.14, 0.34, 1.4, {}); }); return K.build({ pan: 1.3 }); };
  B.hydB = function () { var K = M.Kit(), m = mats(K); K.use(m.hl); K.loft([oval(-16, 2, 2, 0, 18), oval(-10, 6, 5.4, 0, 18), oval(0, 9.4, 8, 0, 18), oval(6, 8, 7, 0, 18), oval(9, 5, 4.4, 0, 18)]); K.use(m.crm); K.spin(6, function (i) { K.at(0, 7.6, -1, { pitch: 0.12 }, function () { K.box(0, 0, 0, 4.6, 1.6, 12, { b: 0.4, t: 0.75 }); }); }); K.use(m.gold); K.torus(0, 0, 6.4, 7.4, 0.5, 30, 6); K.use(m.eye); K.lathe(0, 0, 0, [[8.8, 4.6], [10.4, 3.2], [11, 0.02]], 18, { cap0: false }); noz(K, m, 0, 0, -13, 3.6, 6, { seg: 18 }); K.spin(5, function () { K.use(m.dk); K.sph(0, 7.0, 5.4, 2.4, 10); }); return K.build({ pan: 2.6 }); };

  // ================================================================ ベヒーモス: 炉と、まわりの物
  B.furB = function () {      // 炉の上下の柱（まん中があいている）。中心 = 原点、上下 ±70
    var K = M.Kit(), m = mats(K), i; [1, -1].forEach(function (s) { K.at(0, 0, 0, { sy: s }, function () {
      K.use(m.hl); K.lathe(0, 0, 0, [[19, 9], [23, 15], [30, 17], [44, 19], [58, 26], [72, 40]], 16, { ax: 'y' }); K.use(m.gold); [22.6, 30, 44].forEach(function (y, k) { K.at(0, y, 0, { pitch: PI / 2 }, function () { K.torus(0, 0, 0, [15.4, 17.4, 19.6][k], 0.7, 36, 6); }); });
      K.spin(8, function (k) { K.use(m.crm); K.pipe([[0, 20, 10], [0, 24, 17], [0, 34, 20], [0, 48, 23], [0, 70, 38]], 1.5, 8); K.use(m.red); K.pipe([[0, 25, 18.8], [0, 34, 21.8], [0, 48, 24.8]], 0.4, 5); }, 'y'); K.spin(8, function () { K.at(0, 0, 0, { yaw: PI / 8 }, function () { K.use(m.dk); K.box(0, 36, 18, 5, 14, 4, { b: 0.6 }); K.use(m.win); K.box(0, 38, 20.2, 3.6, 7, 0.6, {}); }); }, 'y');
      K.use(m.gun); K.spin(3, function () { K.lathe(0, 0, 9, [[13, 0.4], [17, 1.6], [22, 2.0]], 8, { ax: 'y' }); }, 'y');
    }); }); return K.build({ pan: 6 });
  };
  B.furA = function () {      // 厚い装甲の花びら（1 枚。原点 = 炉の中心、前 = +z に立つ）
    var K = M.Kit(), m = mats(K), i, R = [], n = 8, a0 = 0.46; function ring(y, r, d) { var a = [], b = [], j; for (j = 0; j <= n; j++) { var t = (j / n * 2 - 1) * a0; a.push([Math.sin(t) * r, y, Math.cos(t) * r]); b.push([Math.sin(t) * (r - d), y, Math.cos(t) * (r - d)]); } return a.concat(b.reverse()); }
    K.use(m.pale); K.loft([ring(-15, 17.5, 2.0), ring(-13, 20, 3.4), ring(0, 21.4, 3.6), ring(13, 20, 3.4), ring(15, 17.5, 2.0)]); K.use(m.crm); K.loft([ring(-9, 21.4, 1.5), ring(0, 22.6, 1.6), ring(9, 21.4, 1.5)].map(function (r) { return r.map(function (p) { return [p[0] * 0.72, p[1], p[2]]; }); })); K.use(m.gold); K.at(0, 0, 22.6, function () { cres(K, 5, 1.6, -2.3, 0.9, 0.5, 18); }); K.pipe([[-9.2, -13, 17.6], [-9.8, 0, 18.8], [-9.2, 13, 17.6]], 0.5, 6); K.pipe([[9.2, -13, 17.6], [9.8, 0, 18.8], [9.2, 13, 17.6]], 0.5, 6); K.use(m.red); K.box(0, -11, 20.6, 8, 0.6, 0.6, {}); K.box(0, 11, 20.6, 8, 0.6, 0.6, {}); return K.build({ pan: 3.4 });
  };
  B.furG = function () {      // まわりの砲（原点 = 台のまん中、前 = +z）
    var K = M.Kit(), m = mats(K); K.use(m.dk); K.box(0, 0, -4, 9, 9, 6, { b: 1.2, t: 0.85 }); K.use(m.hl); K.lathe(0, 0, 0, [[-2, 4.6], [1, 5.0], [4, 4.2], [6, 3.2]], 16, {}); K.use(m.gold); K.torus(0, 0, 1, 5.0, 0.45, 26, 6); K.use(m.crm); K.spin(4, function () { K.box(0, 5.2, 1.4, 2.6, 2.0, 7, { b: 0.4, t: 0.7 }); }); K.use(m.gun); K.cyl(0, 0, 9, 1.9, 1.5, 9, 14); K.use(m.gold); K.torus(0, 0, 13.2, 1.6, 0.4, 20, 6); K.use(m.eye); K.lathe(0, 0, 0, [[13.4, 1.2], [13.9, 0.02]], 12, { cap0: false }); K.use(m.red); K.spin(8, function () { K.box(0, 3.9, 4.6, 0.5, 0.4, 1.2, {}); }); return K.build({ pan: 2.6 });
  };
  B.furO = function () {      // 制御球
    var K = M.Kit(), m = mats(K); K.use(m.blk); K.sph(0, 0, 0, 1.9, 16); K.use(m.gold); K.torus(0, 0, 0, 2.5, 0.2, 26, 6); K.at(0, 0, 0, { pitch: PI / 2 }, function () { K.torus(0, 0, 0, 2.9, 0.16, 26, 6); }); K.use(m.blu); K.lathe(0, 0, 0, [[1.6, 1.0], [2.0, 0.7], [2.15, 0.02]], 14, { cap0: false }); K.lathe(0, 0, 0, [[-2.15, 0.02], [-2.0, 0.7], [-1.6, 1.0]], 14, { cap1: false }); K.spin(4, function () { K.box(0, 2.5, 0, 0.5, 0.5, 0.8, { b: 0.1 }); }); return K.build({ pan: 1.1 });
  };
  B.furW = function () {      // 炉の部屋のかべ（全周の 1/16。半径 110、高さ ±70、内を向く）
    var K = M.Kit(), m = mats(K), a = PI / 16, R = 110, w = Math.tan(a) * R * 2; K.at(0, 0, R, {}, function () { K.use(m.hl); K.box(0, 0, 3, w + 1, 142, 5, {}); K.use(m.dk); K.box(0, 0, 0.4, w * 0.82, 128, 2, { b: 0.6 }); K.use(m.crm); K.box(w / 2, 0, -1.6, 5, 142, 8, { b: 0.9 }); K.use(m.gold); K.box(w / 2, 0, -5.8, 1.2, 142, 0.8, {}); K.use(m.win); K.box(-4, 34, -0.8, 14, 16, 0.8, {}); K.box(4, -30, -0.8, 14, 12, 0.8, {}); K.use(m.red); K.box(-w * 0.3, 0, -0.9, 0.9, 100, 0.6, {}); K.box(0, 8, -0.9, w * 0.7, 0.8, 0.6, {}); K.use(m.gun); K.pipe([[12, -70, -2.6], [12, -10, -2.6], [6, 0, -2.6], [6, 70, -2.6]], 1.3, 8); K.pipe([[-14, -70, -2.2], [-14, 20, -2.2], [-8, 26, -2.2], [-8, 70, -2.2]], 0.9, 7); K.use(m.dk); K.greeble([w * 0.4, -60, -0.6], [-w * 0.8, 0, 0], [0, 120, 0], 44, 2.6, 41, [m.dk, m.gun, m.hl]); }); return K.build({ pan: 7, ao: true });
  };
  B.furF = function () {      // 炉の部屋の床と天井（中心 = 原点。y = -70 と 70）。まん中の柱へ向かう光のみぞ
    var K = M.Kit(), m = mats(K); [1, -1].forEach(function (s) { K.at(0, 0, 0, { sy: s }, function () {
      K.use(m.hl); K.lathe(0, 0, 0, [[71, 118], [69.4, 112], [69.4, 92], [71.4, 90], [71.4, 66], [69, 63], [69, 44], [71, 40]], 48, { ax: 'y', cap0: false, cap1: false }); K.use(m.dk); K.lathe(0, 0, 0, [[70.6, 90], [70.6, 66]], 48, { ax: 'y', cap0: false, cap1: false });
      K.use(m.gold); [[69, 91], [68.6, 64]].forEach(function (q) { K.at(0, q[0], 0, { pitch: PI / 2 }, function () { K.torus(0, 0, 0, q[1], 0.7, 64, 5); }); });
      K.spin(16, function (k) { K.use(m.red); K.box(0, 68.9, 78, 1.0, 0.8, 25, {}); K.use(m.crm); K.box(9.4, 68.6, 101, 9, 2.4, 15, { b: 0.7 }); K.use(m.win); K.box(9.4, 67.2, 101, 5, 0.4, 9, {}); K.use(k % 2 ? m.gun : m.dk); K.box(0, 68.4, 53, 7, 2.2, 14, { b: 0.8 }); K.use(m.red); K.box(0, 67.2, 53, 0.8, 0.4, 11, {}); }, 'y');
    }); }); return K.build({ pan: 6, ao: false });
  };
})(typeof window !== 'undefined' ? window : globalThis);
