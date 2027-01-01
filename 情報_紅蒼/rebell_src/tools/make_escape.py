# REBELL 外伝（帝国の城からの脱出。主人公の名前は、ゲームの中ではまだ明かさない）を作る。
#   art/参照ゲーム/校内探索.html に、rebell_src/stages/escape/ のゲーム・会話・操作・封印・照明・地図・音の切りかえ・兵士と主人公の 3D モデル・うしろから追うカメラと各 CSS を差しこみ、
#   いくつかの行を置きかえて、帝国の城のステルスゲーム hime_escape.html（index.html のとなり）を書き出す。
#   置きかえる行は、もとのファイルにちょうど決まった回数だけ出てくることを確かめる（もとのゲームが変わったら、ここで止まる）。
#   手引きをする人（赤髪の近侍の 3D モデル）は、いまは出さない（下の KINJI）。出る版は、検査用に rebell_src/dev/hime_escape_kinji.html へ書き出す。
import base64, io, os, re, sys, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(ROOT, 'art', '参照ゲーム', '校内探索.html')
OUT = os.path.join(ROOT, 'hime_escape.html')
# 手引きをする人（赤髪の近侍。stages/escape/esc_kinji.js と、モデルの esc_kinji_data.js）を、ゲームに出すか。
#   2026-12-23 ユーザー「このキャラクターは脱出ゲームにまだ出さないように」 → False。出すことになったら True にして、作り直す（ほかは変えなくてよい）。
#   False のあいだ、公開するページ hime_escape.html には、代わりに「何もしない」版（stages/escape/esc_kinji_off.js）を差しこみ、結びの文も、姿を見せる前のものにする。
#   出る版は、いつも rebell_src/dev/hime_escape_kinji.html に書き出す（検査 T36 と、T38 の正門が使う。dev は公開しない）。
KINJI = False
OUT_KJ = os.path.join(ROOT, 'rebell_src', 'dev', 'hime_escape_kinji.html')
KJ_MARK = '/*@@ESC_KINJI@@*/'
KJ_FILES = ('esc_kinji_data.js', 'esc_kinji.js')
KJ_END = ('扉の鍵を開けたのは、あの人だった。――名前は、聞けなかった。', '扉の鍵を開けたのは、だれだったのか。――それは、まだ分からない。')      # 結びの文（出るとき, 出ないとき）
ESC_JS = os.path.join(ROOT, 'rebell_src', 'stages', 'escape', 'esc_game.js')
ESC_TALK = os.path.join(ROOT, 'rebell_src', 'stages', 'escape', 'esc_talk.js')      # 城で働く人たちとの会話・玉座の声・調べられる物
ESC_DREAD = os.path.join(ROOT, 'rebell_src', 'stages', 'escape', 'esc_dread.js')    # 灯り・気配・さまよう「何か」・落とし格子
ESC_TOUCH = os.path.join(ROOT, 'rebell_src', 'stages', 'escape', 'esc_touch.js')    # 指（スマホ・タブレット）とゲームパッドの操作（2026-12-07）
ESC_CSS = os.path.join(ROOT, 'rebell_src', 'stages', 'escape', 'esc.css')
ESC_FACES = os.path.join(ROOT, 'rebell_src', 'stages', 'escape', 'esc_faces.js')    # 主人公が話すときの顔（tools/make_hime_faces.py が作る。2026-12-07）

def read(p):
    with io.open(p, 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')

html = read(SRC)

def rep(old, new, count=1):
    global html
    n = html.count(old)
    if n != count:
        sys.exit('置きかえる場所が %d 個（%d 個のはず）: %s' % (n, count, old[:70]))
    html = html.replace(old, new)

# --- 見出し・読みこみ中の文字 ---
html, n = re.subn(r'<title>[^<]*</title>', '<title>REBELL 外伝</title>', html)      # 題も、主人公の名前も、出さない
assert n == 1
# --- 表札：城としての名前に。色は、黒い鉄の板に、くすんだ金の字 ---
rep("const S = MAT.sign, key = (style || 0) + '|' + text;", "text = ESC.name(text); const S = MAT.sign, key = (style || 0) + '|' + text;")
rep("g.fillStyle = style === 1 ? '#1d3557' : style === 2 ? '#1f6b45' : style === 3 ? '#d9d5c9' : style === 4 ? '#3a3d40' : '#fbfbf6';",
    "g.fillStyle = style === 1 ? '#2a0a10' : style === 2 ? '#3a0d14' : style === 3 ? '#d9d5c9' : style === 4 ? '#1a0508' : '#1c1114';")
rep("else if (style !== 3 && style !== 4) { g.strokeStyle = style ? '#f3e9c6' : '#2b2b2b';", "else if (style !== 3 && style !== 4) { g.strokeStyle = '#8a2a30';")
rep("g.fillStyle = style === 3 ? '#4a4d50' : style === 4 ? '#d9d2bd' : style === 5 ? '#1a1a1a' : style ? '#ffffff' : '#16233b';",
    "g.fillStyle = style === 3 ? '#5a1418' : style === 4 ? '#e0b070' : style === 5 ? '#1a1a1a' : style ? '#f0c890' : '#e4b878';")
# --- 空と水：紅い月を大きく、水は血の色に ---
rep("disc = smoothstep(0.99900, 0.99925, s)", "disc = smoothstep(0.99560, 0.99610, s)")
rep("dk = 7.0;", "dk = 9.0;")
rep("rgba(38,120,170,.80)", "rgba(120,8,18,.88)")
# --- 城の飾り ---
rep("  buildFantasy();\n  buildGrid();", "  buildFantasy();\n  ESC.build(); escAtmosphere.collect();\n  buildGrid();")
# --- 描画：見張りなど、毎コマ作り直す立体 ---
rep("  pass('opaque');", "  pass('opaque'); ESC.draw(P, E, time, sty, G); escHsDraw(P, E, time, vp, eye, sty, G); escKjDraw(P, E, time, vp, eye);")
# 手引きをする人（esc_kinji.js。2026-12-22）：城を描く前に、姿勢と自分の影
#   仕上げで付く「奥行きの輪かく線」と「すみの影」は、この人の点（絵の不透明度を負の数で書いてある）と、となりの点には掛けない（自分の輪かく線を持っているので、二重になる）
rep("  vec3 c = texture(uScene, uv).rgb;\n  if(uQ.w > 0.5){", "  vec4 s0 = texture(uScene, uv); vec3 c = s0.rgb;\n  if(uQ.w > 0.5){")
rep("(1.0 - smoothstep(40.0, 150.0, zn)) * uF.y;\n", "(1.0 - smoothstep(40.0, 150.0, zn)) * uF.y;\n    if(ol > 0.0 && min(s0.a, min(min(texture(uScene, uv - ox).a, texture(uScene, uv + ox).a), min(texture(uScene, uv + oy).a, texture(uScene, uv - oy).a))) < 0.004) ol = 0.0;\n")
rep("  float ao = texture(uAO, uv).r;\n", "  float ao = s0.a < 0.004 ? 1.0 : texture(uAO, uv).r;\n")
rep("  if (RD.shadowDirty) renderShadow();", "  if (RD.shadowDirty) renderShadow(); escKjPre(eye, yaw, pitch, fov, w / h); escHsPre(eye, yaw, pitch, fov, w / h, time, dt);")      # 兵士（esc_heishi.js）も、ここで姿勢を作る
# 煙玉の煙：校舎の半透明のあとに、半透明の板として描く
rep("  pass('blend');\n", "  pass('blend'); escAtmosphere.draw(vp, eye, E, time); ESC.fx(vp, eye, E, time);\n")
# --- 方位の帯：2 倍の細かさで描き、大きい画面では広げる（esc_size.css の #cmp。2026-12-22）。小さい字（北東など）も 13px に ---
rep('<canvas id="cmp" width="340" height="32"></canvas>', '<canvas id="cmp" width="680" height="64"></canvas>')
rep("const cv = $('cmp'), g = cv.getContext('2d'), W = cv.width, H = cv.height;", "const cv = $('cmp'), g = cv.getContext('2d'), W = cv.width / 2, H = cv.height / 2; g.setTransform(2, 0, 0, 2, 0, 0);")
rep("g.font = (a % 90 ? '11px' : 'bold 15px')", "g.font = (a % 90 ? '13.4px' : 'bold 16px')")
# --- 歩く：速さ・目の高さ・落ちたとき ---
rep("sp = P.fly ? (run ? 34 : 13) * (CF.calm ? 0.6 : 1) : (run ? S[1] : S[0]);", "sp = P.fly ? (run ? 34 : 13) * (CF.calm ? 0.6 : 1) : ESC.speed(run, S);")
# 指のスティック・パッドの左スティック（esc_touch.js の ESC.ax）を、WASD に足す。倒し方が小さいと、ゆっくり歩く（もとの式は、長さが 1 をこえたときだけ 1 にそろえる）
rep("const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);",
    "const f = clamp((keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + ESC.ax.f, -1, 1), s = clamp((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + ESC.ax.s, -1, 1);")
rep("const run = keys.ShiftLeft || keys.ShiftRight, S = CF_SP[CF.sp],", "const run = keys.ShiftLeft || keys.ShiftRight || ESC.ax.run, S = CF_SP[CF.sp],")
rep("  let ty = P.y + 1.6;", "  let ty = P.y + ESC.eyeH();")
rep("if (P.y < -40) { tp(SPAWN.x, SPAWN.y, SPAWN.z, SPAWN.yaw); return; }", "if (P.y < -40) { ESC.respawn(); return; }")
rep("if ((ST.jumpQ || (keys.Space && !P.jumped)) && P.grounded) {", "if ((ST.jumpQ || (keys.Space && !P.jumped)) && P.grounded && !ESC.crouch && !ESC.busy && !ESC.hidden && !ESC.carry) {")
# --- 現在地の表示。光のかけら（スタンプ）は使わない ---
rep("function label(r) { return isOut(r) ? r.name : r.bld + ' ' + r.fl + '階 ／ ' + r.name; }", "function label(r) { return ESC.label(r); }")
rep("$('locR').textContent = r ? label(r) : '屋外（校内）';", "$('locR').textContent = r ? label(r) : '城内（屋外）';")
rep("if (area !== ST.area && ST.started && RD.style) showArea(area);", "if (area !== ST.area && ST.started && RD.style) showArea(ESC.name(area));")
rep("  if (!r || r.pass || !ST.started) return;\n  const k = rkey(r);", "  if (ESC.on || !r || r.pass || !ST.started) return;\n  const k = rkey(r);")
rep("function refreshOrbs() {", "function refreshOrbs() {\n  if (ESC.on) { ESC.orbs(); return; }")
rep("function todFor() { return ", "function todFor() { if (ESC.on) return 3; return ")
rep("const voiceName = () => (ST.revealed ? VOICE.real : VOICE.name);", "const voiceName = () => ESC.speaker;")
rep("const SAVE = 'gyokuryu_tanken_v1';", "const SAVE = 'rebell_hime_escape_cfg_v1';")
rep("const finBusy = () => FIN.phase === 1 || FIN.phase === 2;", "const finBusy = () => FIN.phase === 1 || FIN.phase === 2 || ESC.won;")
# --- 地図：部屋の名前と色 ---
rep("let tw = g.measureText(r.name).width;", "const nm = ESC.name(r.name); let tw = g.measureText(nm).width;")
rep("g.fillStyle = ink; g.fillText(r.name, x + w / 2, z + h / 2); }", "g.fillStyle = ink; g.fillText(nm, x + w / 2, z + h / 2); }")
rep("g.fillStyle = ink; g.fillText(r.name, 0, 0); g.restore(); }", "g.fillStyle = ink; g.fillText(nm, 0, 0); g.restore(); }")
rep("const fan = !!RD.style, ink = fan ? '#4a3520' : '#23303f',", "const fan = !!RD.style, ink = fan ? '#f0d8c0' : '#23303f',")
rep("const C = fan ? { bg: '#efe3c2', bgA: 'rgba(239,227,194,.90)', line: 'rgba(96,70,38,.7)', court: '#d6dfae', field: '#e9d8a8', out: '#e4d6b0', pass: '#d8ccac', got: '#f3d98a', room: '#fbf5e3' }",
    "const C = fan ? { bg: '#1a0a0e', bgA: 'rgba(26,10,14,.90)', line: 'rgba(200,110,100,.7)', court: '#2a1a1c', field: '#3a2420', out: '#2e181a', pass: '#3a2226', got: '#5a4420', room: '#4a2a30' }")
rep("g.strokeStyle = fan ? '#6b4a22' : '#1d3557'; g.fillStyle = g.strokeStyle; g.lineWidth = 2;", "g.strokeStyle = fan ? '#ff9a8a' : '#1d3557'; g.fillStyle = g.strokeStyle; g.lineWidth = 2;")
rep("cell(r, r === ST.room ? '#ffe08a' :", "cell(r, r === ST.room ? '#6a4a2a' :")
rep("const fill = r === ST.room ? '#ffd24a' :", "const fill = r === ST.room ? '#8a5a30' :")
rep("drawPlan(m.getContext('2d'), m.width, m.height, P.x, P.z, 1.7, 0, false); }", "drawPlan(m.getContext('2d'), m.width, m.height, P.x, P.z, escAtlasOnTrail() ? 3.6 : 1.7, 0, false); ESC.mini(m); }")
rep("  g.fillStyle = '#fff'; g.fillRect(W / 2 - 1, 22, 2, 9);\n}", "  g.fillStyle = '#fff'; g.fillRect(W / 2 - 1, 22, 2, 9);\n  ESC.compass(g, W, yawDeg);\n}")
rep("    if (MAPV.moved) return;\n", "    if (MAPV.moved || ESC.on) return;\n")
# --- 操作・メニュー ---
rep("    if (e.code === 'KeyM') { if (!ST.menu) toggleMap(); }", "    if (ESC.key(e.code)) return;\n    if (e.code === 'KeyM') { if (!ST.menu) toggleMap(); }")
rep("function begin() { if (ST.started) return false; ST.started = true; tp(SPAWN.x, SPAWN.y, SPAWN.z, SPAWN.yaw);", "function begin() { if (ST.started || !ESC.ready) return false; ST.started = true; if (ESC.won) ESC.reset(); ESC.begin();")
rep("function startGame(mission) {\n", "function startGame(mission) {\n  if (!ESC.ready) return;\n")
rep("  $('kmBook').textContent = '青春のひとコマ：' + komaSeen.size + ' / ' + SCENES.length;", "  $('kmBook').textContent = ''; ESC.menu();")
rep("    initInput(); applyEnv(); showMenu(true, true);", "    initInput(); ESC.init(); applyEnv(); showMenu(true, true);")
# --- 毎コマ ---
rep("  if (!ST.started) {                       // タイトル画面", "  if (!ST.started) { ESC.pre();            // タイトル画面")
rep("    ST.t += dt; update(dt);", "    ST.t += dt; update(dt); ESC.tick(dt);")
rep("    if (!ST.menu && !ST.map) checkKoma(); else drawCompass();", "    if (!ST.menu && !ST.map) ESC.slow(); else drawCompass();")
# --- 絵（黒板・貼り紙・書・旗）を、帝国のものに描きかえる。教室には燭台や垂れ幕を足す ---
rep("g.clip(); def.d(g, w, h);", "g.clip(); (ESC.art(key) || def.d)(g, w, h);")
rep("CL[skey(r)] = decoClass(r, n++);", "{ CL[skey(r)] = decoClass(r, n++); ESC.deco(r, 3.6, true); }")
rep("pic(key, r.x0 + 0.165, r.y + 1.45, zc, 'x+', len / 3); pic('pClock', r.x0 + 0.115, r.y + 2.5, zc, 'x+', 0.36);",
    "pic(key, r.x0 + 0.165, r.y + 1.45, zc, 'x+', len / 3); pic('pClock', r.x0 + 0.115, r.y + 2.5, zc, 'x+', 0.36); ESC.deco(r, len, false);")
# --- 学校の小物を、城の物に（もとの関数の頭で ESC.later へまわし、城の色に塗ったあとで作る）。サッカーゴール・てるてる坊主・輪かざりは出さない ---
rep("function bike(x, y, z, c, pair) {", "function bike(x, y, z, c, pair) { if (ESC.on) return ESC.later(() => escBike(x, y, z, pair));")
rep("function bento(b, lx, ly, lz) {", "function bento(b, lx, ly, lz) { if (ESC.on) return ESC.later(() => escBento(b, lx, ly, lz));")
rep("function guitar(b, c) {", "function guitar(b, c) { if (ESC.on) return ESC.later(() => escGuitar(b));")
rep("function cat(b) {", "function cat(b) { if (ESC.on) return ESC.later(() => escCat(b));")
rep("function drums(b) {", "function drums(b) { if (ESC.on) return ESC.later(() => escDrums(b));")
rep("function amp(b) {", "function amp(b) { if (ESC.on) return ESC.later(() => escAmp(b));")
rep("function pingpong(b) {", "function pingpong(b) { if (ESC.on) return ESC.later(() => escPingpong(b));")
rep("function parkedCarZ(x, z, c) {", "function parkedCarZ(x, z, c) { if (ESC.on) return ESC.later(() => escCar(x, z));")
rep("function hoop(x, z, y, s) {", "function hoop(x, z, y, s) { if (ESC.on) return ESC.later(() => escHoop(x, z, y));")
rep("for (const gz of [fz0 + 0.2, fz1 - 0.2]) {", "if (!ESC.on) for (const gz of [fz0 + 0.2, fz1 - 0.2]) {")
rep("if (n % 4 === 1) { const xw", "if (!ESC.on && n % 4 === 1) { const xw")
rep("for (const xx of [r.x0 + 2.4, r.x0 + 4.2]) for (let i = 0; i < 26; i++) {", "if (!ESC.on) for (const xx of [r.x0 + 2.4, r.x0 + 4.2]) for (let i = 0; i < 26; i++) {")
# --- 天井の蛍光灯は、鉄の燭台のシャンデリアに（天井の高さ LAMP_H は呼ばれたときの値をとっておく）---
rep("function lamp(x0, z0, x1, z1, y) {", "function lamp(x0, z0, x1, z1, y) { if (ESC.on) { const lh = LAMP_H; return ESC.later(() => escLampRow(x0, z0, x1, z1, y, lh)); }")
rep("function ceilLamps(x0, z0, x1, z1, y, nx, nz) {", "function ceilLamps(x0, z0, x1, z1, y, nx, nz) { if (ESC.on) return ESC.later(() => escCeilLamps(x0, z0, x1, z1, y, nx, nz));")
rep("for (let x = s[0] + 2; x < s[1]; x += 6) box('lamp', x - 0.5, y + WH - 0.05, mid - 0.1, x + 0.5, y + WH - 0.01, mid + 0.1, { ns: 1, skip: 1 });",
    "for (let x = s[0] + 2; x < s[1]; x += 6) if (ESC.on) { const Y = y + WH, Z = mid; ESC.later(() => escChand(x, Y, Z, 0.26, 0.5, false)); } else box('lamp', x - 0.5, y + WH - 0.05, mid - 0.1, x + 0.5, y + WH - 0.01, mid + 0.1, { ns: 1, skip: 1 });")
# --- 交龍館（謁見の館）の天井の灯りと、謁見の間（安田ホール）の細長い灯りも、シャンデリアに ---
rep("box('lamp', x - 0.35, y1 + WH - 0.06, z - 0.35, x + 0.35, y1 + WH - 0.01, z + 0.35, { ns: 1, skip: 1, c: '#fffdf0' });   // 吹き抜けの下をさけて、天井の灯り",
    "if (ESC.on) { const Y = y1 + WH; ESC.later(() => escChand(x, Y, z, 0.3, 0.6, false)); } else box('lamp', x - 0.35, y1 + WH - 0.06, z - 0.35, x + 0.35, y1 + WH - 0.01, z + 0.35, { ns: 1, skip: 1, c: '#fffdf0' });   // 吹き抜けの下をさけて、天井の灯り")
rep("for (const x of [94.5, 98, 101.5, 105]) box('lamp', x - 0.08, y3 + WH + 0.4, Z0 + 1.5, x + 0.08, y3 + WH + 0.45, Z1 - 1.5, { ns: 1, skip: 1, c: '#fffdf0' });",
    "for (const x of [94.5, 98, 101.5, 105]) if (ESC.on) { const Y = y3 + WH + 0.45, za = Z0 + 1.5, zb = Z1 - 1.5; ESC.later(() => escHallLamps(x, Y, za, zb)); } else box('lamp', x - 0.08, y3 + WH + 0.4, Z0 + 1.5, x + 0.08, y3 + WH + 0.45, Z1 - 1.5, { ns: 1, skip: 1, c: '#fffdf0' });")
# --- 本城の玄関の庇の下の灯りは、つり灯籠に ---
rep("for (const x of [xg - 2.2, xg + 1.2]) box('lamp', x, 2.86, zc - 0.1, x + 1.0, 2.9, zc + 0.1, { ns: 1, skip: 1 });",
    "for (const x of [xg - 2.2, xg + 1.2]) if (ESC.on) { const Z = zc; ESC.later(() => escLantern(x + 0.5, 2.9, Z)); } else box('lamp', x, 2.86, zc - 0.1, x + 1.0, 2.9, zc + 0.1, { ns: 1, skip: 1 });")
# --- ステルス：背の高いロッカー（戸棚）には、隠れられる。置いた場所を ESC.cab で覚える（置き方 XF も、そこで直す）---
rep("function shelf(x0, z0, x1, z1, y, h, mat) { box(", "function shelf(x0, z0, x1, z1, y, h, mat) { if (ESC.on && mat === 'locker' && (h || 1.8) >= 1.6) ESC.cab(x0, z0, x1, z1, y, h || 1.8); box(")
# --- 表紙の本は出さない（読みこんだら、そのまま始まる。Esc は一時停止の画面）---
rep("function showMenu(on, closed) {\n  ST.menu = on;", "function showMenu(on, closed) {\n  if (ESC.on) { ESC.pause(on); return; }\n  ST.menu = on;")
rep('<div id="loading">校舎を建設中…</div>', '<div id="loading"></div>')      # 読みこみ中も、文字は出さない
# 地図・光源・封印。マウス、パッド、タッチからも同じ関数を呼ぶ。
rep("P = RD.prog.main; gl.useProgram(P.p);", "P = RD.prog.main; gl.useProgram(P.p); escAtmosphere.light(P, eye, E, time);")
rep("MAPV.zoom = 1; MAPV.cx = 56; MAPV.cz = -36;", "escAtlasOpen();")
rep("function buildMapSide() {", "function buildMapSide() { if (ESC.on) return escAtlasSide();")
rep("MAPV.sc = Math.min(W / 252, H / 352) * MAPV.zoom;", "if (ESC.on) return escAtlasDraw(cv, W, H); MAPV.sc = Math.min(W / 252, H / 352) * MAPV.zoom;")
rep("    keys[e.code] = true;", "    if (escSeals.active) { e.preventDefault(); escSeals.key(e.code); return; }\n    keys[e.code] = true;")
# 指で地図を閉じたとき、マウスをつかむとその後のタップが届かない。縦長では視野を少し広げる。
rep("else if (ST.started && !ST.menu) lock();", "else if (ST.started && !ST.menu && !ESCT.on && !ESCT.padUsed) lock();")
# --- 第三者視点（2026-12-31 の要望）：主人公の姿（esc_hime.js）と、うしろから追うカメラ（esc_cam.js）---
#   毎コマのおわりに、姿 → カメラ → 画面の印 → 城の絵 の順に進める（縦長の画面で視野を少し広げるのも、esc_cam.js）
rep("  renderWorld([P.x, P.eyeY, P.z], P.yaw, P.pitch, CF_FOV[CF.fov], w, h, now / 1000, dt);", "  HIME.frame(dt, w, h, now);")
rep("  const tgt = hmapAt(eye[0], eye[2]) > eye[1] ? E.expoIn : E.expo;", "  const tgt = (ST.started ? HIME.roof() : hmapAt(eye[0], eye[2]) > eye[1]) ? E.expoIn : E.expo;")      # 明るさは、カメラでなく主人公のいる所で
rep("pass('decal'); gl.disable(gl.POLYGON_OFFSET_FILL);", "pass('decal'); gl.disable(gl.POLYGON_OFFSET_FILL); HIME.draw(vp, eye, w, h, E, time); gl.useProgram(P.p);")
rep("  const fb = P.fly || f > 0 ? f : f * 0.7, sd = P.fly ? s : s * 0.7;", "  const bk = HIME.on ? 1 : 0.7, fb = P.fly || f > 0 ? f : f * bk, sd = P.fly ? s : s * bk;")      # 姿が見えるので、どちらへも同じ速さで（体は、進むほうを向く）
rep("  const acc = 1 - Math.exp(-(P.grounded || P.fly ? 13 : 3.5) * dt);", "  if (HIME.on) { const k = HIME.turnK(wx, wz); wx *= k; wz *= k; }\n  const acc = 1 - Math.exp(-(P.grounded || P.fly ? 13 : 3.5) * dt);")
rep("  P.pitch = clamp(P.pitch, -1.5, 1.5);", "  P.pitch = CAM.lim(P.pitch);")
rep("P.pitch = clamp(P.pitch - my * k, -1.5, 1.5);", "P.pitch = CAM.lim(P.pitch - my * k);")
#   足音は、足が着いたときに（歩みは、いままでより細かい。そのぶん小さく）
rep("      if (ST.stride >= 1) { ST.stride = 0; auStep(!!ST.indoor, run); }", "      if (HIME.on) { ST.stride = 0; if (HIME.step()) auStep(!!ST.indoor, run, ESC.crouch ? 0.22 : 0.55); } else if (ST.stride >= 1) { ST.stride = 0; auStep(!!ST.indoor, run); }")
rep("function auStep(indoor, run) {", "function auStep(indoor, run, vol = 1) {")
rep("v = (run ? 1.2 : 1) * (0.8 + Math.random() * 0.4);", "v = vol * (run ? 1.2 : 1) * (0.8 + Math.random() * 0.4);")
# --- 音のオン・オフ（2026-12-22）: 本体（REBELL）の消音を引きつぐ。端末に覚える設定（own）と、いま鳴らすか（AU.on）を分ける（esc_sound.js）---
rep("if (d.snd === 0 || d.snd === 1) AU.on = !!d.snd;", "if (d.snd === 0 || d.snd === 1) escSndLoad(!!d.snd);")
rep("snd: AU.on ? 1 : 0", "snd: ESC_SND.own ? 1 : 0")
rep("else if (e.code === 'KeyN') { AU.on = !AU.on; if (AU.on) auStart();", "else if (e.code === 'KeyN') { escSndSet(!AU.on); if (AU.on) auStart();")
rep("b.onclick = () => { AU.on = b.dataset.snd === '1';", "b.onclick = () => { escSndSet(b.dataset.snd === '1');")
# 主人公の 3D モデル（data/hime.kvz）は、同じページの中に、文字にして入れる（手元に無いとき＝GitHub から取った写しでは、いまの hime_escape.html から取り出す。page_data.py）
#   作り方は art/3Dモデル/このみ姫/作成用（公開しない）。骨 195 本・形・絵を、1 つのファイルにまとめて縮めた物（読むのは esc_hime.js の load と esc_hime_gl.js）
KVZ = os.path.join(ROOT, 'rebell_src', 'stages', 'escape', 'data', 'hime.kvz')
if os.path.exists(KVZ):
    with open(KVZ, 'rb') as f: kvz = f.read()
else:
    import page_data
    kvz = page_data.read('escape', 'hime.kvz')
size = len(zlib.decompress(kvz, -15))
if size < 4 << 20: sys.exit('主人公のモデルが小さすぎます')
rep("\n<script>\n", '\n<script type="application/octet-stream" id="glb-hime" data-size="%d">%s</script>\n<script>\n' % (size, base64.b64encode(kvz).decode('ascii')))
# 同一の script でゲームの初期化前に読み込む。
def extras(*names):
    return '\n'.join(read(os.path.join(ROOT, 'rebell_src', 'stages', 'escape', n)) for n in names)

rep("addEventListener('load', () => setTimeout(boot, 30));", read(ESC_FACES) + "\n" + read(ESC_JS) + "\n" + read(ESC_TALK) + "\n" + read(ESC_DREAD) + "\n" + read(ESC_TOUCH) + "\n" + extras('esc_seal.js', 'esc_atmosphere.js', 'esc_atlas.js', 'esc_sound.js') + "\n" + KJ_MARK + "\n" + extras('esc_heishi_data.js', 'esc_heishi.js', 'esc_cam.js', 'esc_hime_face.js', 'esc_hime_rig.js', 'esc_hime_pose.js', 'esc_hime_knife.js', 'esc_hime_gl.js', 'esc_hime.js') + "\naddEventListener('load', () => setTimeout(boot, 30));")
rep("</style>\n</head>", read(ESC_CSS) + extras('esc_seal.css', 'esc_atlas.css', 'esc_scene.css', 'esc_size.css') + "</style>\n</head>")

# 手引きをする人を、出す版と出さない版に分けて書き出す（ちがうのは、目印の所と、結びの 1 文だけ）
def finish(kinji):
    if html.count(KJ_MARK) != 1 or html.count(KJ_END[0]) != 1:
        sys.exit('手引きをする人の目印か、結びの文が、ちょうど 1 個ではない')
    t = html.replace(KJ_MARK, extras(*(KJ_FILES if kinji else ('esc_kinji_off.js',))))
    return t if kinji else t.replace(KJ_END[0], KJ_END[1])

def write(p, t):
    with io.open(p, 'w', encoding='utf-8', newline='') as f:
        f.write(t)
    print('wrote', p, len(t.encode('utf-8')), 'bytes')

import page_data      # 公開するページは、覚え書きと余白を落とす（page_data.py）。検査用は、そのまま
write(OUT, page_data.slim_page(finish(KINJI)))
if os.path.isdir(os.path.dirname(OUT_KJ)) and all(os.path.exists(os.path.join(ROOT, 'rebell_src', 'stages', 'escape', n)) for n in KJ_FILES):
    write(OUT_KJ, finish(True))      # 検査用（公開しない）
