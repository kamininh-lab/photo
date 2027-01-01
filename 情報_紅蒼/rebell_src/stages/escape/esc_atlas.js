// 大地図。歩行網の探索は道筋を求めたときだけ。小地図やプレイヤーの位置には触れない。
const ESC_ATLAS = { guide: false, route: null, here: null, goal: null };

function escAtlasFloor(r) { return r && !isOut(r) ? clamp(r.fl, 1, 4) : 1; }
function escAtlasRoom(x, y, z) {
  // 建物ごとに基準の高さが異なる。例：練兵場の2階は本城の1階とほぼ同じ標高。
  let best = null, score = Infinity;
  for (const r of ROOMS) {
    if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1 || Math.abs(y - r.y) > 1.85) continue;
    const s = Math.abs(y - r.y) + (isOut(r) ? 4 : 0) + (r.x1 - r.x0) * (r.z1 - r.z0) * .00001;
    if (s < score) { best = r; score = s; }
  }
  return best;
}
// 家具の角や開き扉の両側が同じ格子に入ると、歩行網には壁を横切る辺ができる。
// 道案内では格子から外れた辺を実際に歩ける幅で再検査し、通れない近道は選ばない。
function escAtlasStep(i,j) {
  const x=NV.x[i], z=NV.z[i], dx=NV.x[j]-x, dz=NV.z[j]-z;
  if (Math.abs(dx)<=.501 && Math.abs(dz)<=.501 && x*2===Math.round(x*2) && z*2===Math.round(z*2)
      && dx*2===Math.round(dx*2) && dz*2===Math.round(dz*2)) return true;
  const p = {x, y:NV.y[i], z}, o = {floor:0,ceil:0}, n = Math.ceil(Math.hypot(dx,dz)*10);
  for(let k=1;k<=n;k++){
    p.x+=dx/n; p.z+=dz/n;
    collide(p,o);
    if (o.floor>p.y+STEPUP+.01 || o.floor<p.y-.62 || o.ceil-o.floor<PH ||
        Math.abs(p.x-x-dx*k/n)>.14 || Math.abs(p.z-z-dz*k/n)>.14) return false;
    p.y=o.floor;
  }
  return Math.abs(p.y-NV.y[j])<.45;
}
function escAtlasRoute() {
  const a = ESC_ATLAS, t = a.goal;
  if (!NV.done || a.route !== null) return;
  const path = nvPath(nvNear(P.x, P.y, P.z, 1.5), nvNear(t.x, t.y, t.z, 1.5), NV.x.length * 2, true);
  a.route = [];
  if (!path) return;
  // 階段の踊り場や屋根付きの渡り廊下では部屋が一瞬途切れる。前後の階が同じならつなぐ。
  const pts = path.map(i => {
    const x = NV.x[i], z = NV.z[i], r = escAtlasRoom(x, NV.y[i], z);
    return { x, z, y: NV.y[i], fl: r ? escAtlasFloor(r) : 0, bld: r && ESC.name(r.bld) };
  });
  pts[0].fl = a.here.fl;
  pts[pts.length - 1].fl = t.fl;
  for (let i = 1; i < pts.length - 1; i++) if (!pts[i].fl) {
    let j = i + 1;
    while (j < pts.length && !pts[j].fl) j++;
    const prev = pts[i - 1].fl, next = pts[j].fl;
    for (let k = i; k < j; k++) pts[k].fl = prev === next ? prev : Math.abs(NV.y[path[k]] - NV.y[path[i - 1]]) < 1.8 ? prev : next;
    i = j - 1;
  }
  for (let i = 1; i < pts.length - 1; i++) if (pts[i-1].fl === pts[i+1].fl) pts[i].fl = pts[i-1].fl;
  for (const p of pts) {
    let seg = a.route[a.route.length - 1];
    if (!seg || p.fl !== seg.fl) {
      if (seg) { seg.next = p.fl; seg.bld = p.bld || seg.pts[seg.pts.length - 1].bld; }
      seg = { fl: p.fl, pts: [] };
      a.route.push(seg);
    }
    seg.pts.push(p);
  }
}

function escAtlasOpen() {
  const a = ESC_ATLAS, t = ESC_OBJ[ESC.phase], r = findRoom() || escAtlasRoom(P.x, P.y, P.z);
  a.here = { x: P.x, z: P.z, fl: r ? escAtlasFloor(r) : ST.mapFloor, name: r ? ESC.name(r.name) : '城内', where: r && !isOut(r) ? ESC.name(r.bld) + ' ' + r.fl + '階' : '屋外' };
  a.goal = { x: t.px, y: t.py, z: t.pz, fl: [1, 4, 2, 1][ESC.phase], name: t.name, where: t.where };
  ST.mapFloor = a.here.fl;
  a.route = null; a.phase = ESC.phase;
  if (a.guide) escAtlasRoute();
  MAPV.cx = 72.5; MAPV.cz = 45; MAPV.zoom = 1; MAPV.drag = null;
  if (!$('atlasGuide')) escAtlasInit();
  $('mapside').scrollTop = 0;
  escAtlasFit();
}
function escAtlasScale(w, h) { return Math.max(.1, Math.min((w - 40) / 155, (h - 40) / 149)); }
function escAtlasFit() {
  const a = ESC_ATLAS, cv = $('mapcv'), w = cv.clientWidth, h = cv.clientHeight;
  const pts = [a.here, a.goal];
  if (a.guide && a.route) for (const seg of a.route) pts.push(...seg.pts);
  const xs = pts.map(p => p.x), zs = pts.map(p => p.z);
  MAPV.cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  MAPV.cz = (Math.max(...zs) + Math.min(...zs)) / 2;
  const sc = Math.min(w / (Math.max(...xs) - Math.min(...xs) + 33), h / (Math.max(...zs) - Math.min(...zs) + 35));
  MAPV.zoom = clamp(Math.min(13 * escU(), sc) / escAtlasScale(w, h), 1, 3.5);
}
function escAtlasInit() {
  const side = $('mapside'), cv = $('mapcv'), floors = $('floors'), close = $('mapClose');
  // 元の地図のボタンを再利用。ゲームパッドの階の切替・指の拡大操作もそのまま。
  const shell = document.createElement('div');
  shell.id = 'atlasSide';
  shell.innerHTML =
    '<header><strong>城内見取図</strong></header>' +
    '<button id="atlasHere" title="現在地を拡大"><b>▲　現在地</b><span></span><small></small></button>' +
    '<button id="atlasGoal" title="目的地を拡大"><b>◆　目的地</b><span></span><small></small></button>' +
    '<div id="atlasFloors"></div>' +
    '<button id="atlasGuide" aria-pressed="false"></button>' +
    '<div id="atlasHint" aria-live="polite"></div>' +
    '<div id="atlasZoom"><button aria-label="縮小">−</button><button>全体</button><button aria-label="拡大">＋</button></div>';
  close.textContent = '閉じる';
  close.removeAttribute('style');
  shell.querySelector('header').appendChild(close);
  shell.querySelector('#atlasFloors').appendChild(floors);
  for (const el of side.children) el.style.display = 'none';
  side.appendChild(shell);
  cv.setAttribute('aria-label', '帝国の城の地図');
  floors.replaceChildren();
  for (let f = 1; f <= 4; f++) {
    const b = document.createElement('button');
    b.textContent = f + '階';
    b.onclick = () => { ST.mapFloor = f; escAtlasSide(); drawMap(); };
    floors.appendChild(b);
  }
  for (const [id, key] of [['atlasHere', 'here'], ['atlasGoal', 'goal']]) $(id).onclick = () => {
    const p = ESC_ATLAS[key];
    MAPV.zoom = Math.min(7, Math.max(MAPV.zoom, 3.3));
    MAPV.cx = p.x; MAPV.cz = p.z;
    ST.mapFloor = p.fl;
    escAtlasSide(); drawMap();
  };
  $('atlasGuide').onclick = () => {
    const a = ESC_ATLAS;
    a.guide = !a.guide;
    if (a.guide) { escAtlasRoute(); ST.mapFloor = a.here.fl; escAtlasFit(); }
    escAtlasSide(); drawMap();
  };
  [...$('atlasZoom').children].forEach((b, i) => {
    b.onclick = () => {
      if (i === 1) MAPV.zoom = 1;
      else MAPV.zoom = clamp(MAPV.zoom * (i ? 1.4 : 1 / 1.4), 1, 7);
      drawMap();
    };
  });
  addEventListener('keydown', e => {
    if (ST.map && !e.repeat && e.code === 'KeyT') $('atlasGuide').click();
  });
}

function escAtlasSide() {
  const a = ESC_ATLAS;
  if (!a.here) return;
  for (const [id, p] of [['atlasHere', a.here], ['atlasGoal', a.goal]]) {
    $(id).querySelector('span').textContent = p.name;
    $(id).querySelector('small').textContent = p.where;
  }
  [...$('floors').children].forEach((b, i) => {
    b.classList.toggle('sel', ST.mapFloor === i + 1);
    b.setAttribute('aria-pressed', String(ST.mapFloor === i + 1));
    b.classList.toggle('hasHere', i + 1 === a.here.fl);
    b.classList.toggle('hasGoal', i + 1 === a.goal.fl);
  });
  $('atlasGuide').textContent = (a.guide ? '道筋を隠す' : '道筋を見る') + (ESCT.on ? '' : ESCT.padUsed ? '　X' : '　T');
  $('atlasGuide').setAttribute('aria-pressed', String(a.guide));
  let text = '現在地か目的地を押すと、その場所を拡大します。';
  if (a.guide) {
    const seg = a.route && a.route.find(s => s.fl === ST.mapFloor);
    if (!a.route || !a.route.length) text = 'ここからの道筋が見つかりません。少し移動してから開き直してください。';
    else if (!seg) text = 'この階は通りません。' + a.here.fl + '階から道筋をたどれます。';
    else if (seg.next) text = (seg.bld && seg.bld !== '城内' ? seg.bld + 'で' : '') + seg.next + '階へ' + (seg.next > seg.fl ? '上がる' : '下りる');
    else text = a.goal.name + 'まで、青緑の線をたどる';
  }
  $('atlasHint').textContent = text + (a.guide && a.route && a.route.length ? '　小地図にも表示中' : '');
}

// 画面上の座標とドラッグ・ピンチで使う倍率は CSS ピクセルでそろえる。
function escAtlasDraw(cv, W, H) {
  if (!W || !H || !ESC_ATLAS.here) return;
  const a = ESC_ATLAS, g = cv.getContext('2d'), fl = ST.mapFloor, u = escU();
  MAPV.sc = escAtlasScale(W, H) * MAPV.zoom;
  const sc = MAPV.sc / u; W /= u; H /= u;      // 絵は 1280×720 の寸法で描き、画面の大きさに合わせて広げる（字・印・線も同じ倍率）
  if (MAPV.zoom === 1) { MAPV.cx = 72.5; MAPV.cz = 45; }
  MAPV.cx = clamp(MAPV.cx, -5, 150);
  MAPV.cz = clamp(MAPV.cz, -29.5, 119.5);
  const X = x => (x - MAPV.cx) * sc + W / 2, Z = z => (z - MAPV.cz) * sc + H / 2;
  const gold = '#ffda8a', aqua = '#79f0d9', ink = '#0b121b';
  const rect = (r, fill, stroke) => {
    const x = X(r.x0), y = Z(r.z0), w = (r.x1 - r.x0) * sc, h = (r.z1 - r.z0) * sc;
    if (x + w < 0 || y + h < 0 || x > W || y > H) return;
    g.fillStyle = fill; g.fillRect(x,y,w,h);
    g.strokeStyle = stroke; g.strokeRect(x,y,w,h);
  };
  g.save(); g.scale(u,u);
  const grad = g.createRadialGradient(W*.5, H*.48, 0, W*.5, H*.48, Math.max(W,H)*.67);
  grad.addColorStop(0, '#1b2a32'); grad.addColorStop(1, '#0b1018');
  g.fillStyle = grad; g.fillRect(0,0,W,H);
  g.beginPath();
  const step = sc < 3 ? 20 : 10;
  for (let x = X(0) % (sc * step); x < W; x += sc * step) { g.moveTo(x,0); g.lineTo(x,H); }
  for (let z = Z(0) % (sc * step); z < H; z += sc * step) { g.moveTo(0,z); g.lineTo(W,z); }
  g.strokeStyle = 'rgba(173,201,194,.075)'; g.lineWidth = 1; g.stroke();
  g.save();
  g.beginPath(); g.rect(X(-5), Z(-29.5), 155*sc, 149*sc); g.clip();
  const rooms = ROOMS.filter(r => isOut(r) || r.fl === fl);
  const contains = (r,p) => p.fl === fl && p.x >= r.x0 && p.x <= r.x1 && p.z >= r.z0 && p.z <= r.z1;
  for (const r of rooms) if (isOut(r)) rect(r, '#21343a85', '#76929055');
  for (const r of rooms) if (!isOut(r)) {
    const h = contains(r,a.here), t = contains(r,a.goal), stair = r.name === '階段';
    rect(r, h ? '#245956' : t ? '#725632' : stair ? '#494a41' : r.pass ? '#1c2932' : '#303b46',
      h ? aqua : t ? gold : stair ? '#b4a988' : '#818682');
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const r of rooms) {
    if (r.pass && r.name !== '階段') continue;
    const x = X((r.x0+r.x1)/2), y = Z((r.z0+r.z1)/2), w = (r.x1-r.x0)*sc, h = (r.z1-r.z0)*sc;
    const outside = isOut(r);
    if (outside && fl !== 1 || x < -100 || y < -100 || x > W + 100 || y > H + 100) continue;
    const label = ESC.name(r.name);
    const fs = Math.round(clamp(Math.min(Math.max(w,h)/(label.length+.5), Math.min(w,h)*.65), 10.5, outside ? 16 : 14));
    if (Math.min(w,h) < fs + 2) continue;
    g.font = fs+'px "Yu Gothic UI",Meiryo,sans-serif';
    const width = g.measureText(label).width;
    if (Math.max(w,h) < width + 4) continue;
    const vertical = w < width + 4;
    if ([a.here,a.goal].some(p => p.fl === fl && Math.abs(X(p.x)-x) < (vertical ? fs : width)/2+13 && Math.abs(Z(p.z)-y) < (vertical ? width : fs)/2+13)) continue;
    g.fillStyle = outside ? '#96a9ac' : '#e8e1ce';
    if (vertical) {
      for (let i=0; i<label.length; i++) g.fillText(label[i],x,y+(i-(label.length-1)/2)*fs);
    } else g.fillText(label,x,y);
  }
  g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  // 道筋は選択中の階だけを描き、別の階の道と重ねない。
  if (a.guide && a.route) for (const seg of a.route) if (seg.fl === fl) {
    const pts = seg.pts;
    g.save();
    g.beginPath();
    for (const p of pts) g.lineTo(X(p.x), Z(p.z));
    g.lineJoin = g.lineCap = 'round';
    g.lineWidth = 5; g.strokeStyle = '#0c1b22d4'; g.stroke();
    g.lineWidth = 2.5; g.strokeStyle = aqua; g.stroke();
    // 長い区間の進行方向を示す。端や折り返しのすぐそばには描かない。
    const stride = Math.max(6,Math.round(115/sc));
    for (let j = Math.floor(stride/2); j < pts.length - 2; j += stride) {
      const p = pts[j], q = pts[j-2], t = pts[j+2];
      if (Math.hypot(q.x-t.x,q.z-t.z) < 1.75) continue;
      g.save(); g.translate(X(p.x),Z(p.z)); g.rotate(Math.atan2(t.z-q.z,t.x-q.x));
      g.beginPath(); g.moveTo(-4,-4); g.lineTo(2,0); g.lineTo(-4,4);
      g.lineWidth = 2; g.strokeStyle = '#defff8'; g.stroke(); g.restore();
    }
    g.restore();
    if (seg.next) {
      const p = pts[pts.length - 1], x = X(p.x), y = Z(p.z);
      const flip = x > W - 85 || (a.here.fl === fl && a.here.x > p.x && x > 85);
      const bx = clamp(flip ? x - 65 : x + 11, 4, W-58);
      const over = fl === a.here.fl && Math.abs(X(a.here.x)-bx-27)<43 && Math.abs(Z(a.here.z)-y)<29;
      const by = clamp(over ? y+(y+50>H?-48:20) : y-12, 4, H-28);
      if (x >= 0 && y >= 0 && x <= W && y <= H) {
        g.beginPath(); g.arc(x,y,4,0,Math.PI*2); g.fillStyle = aqua; g.fill();
        g.fillStyle = ink; g.fillRect(bx,by,54,24);
        g.strokeStyle = aqua; g.lineWidth = 1; g.strokeRect(bx,by,54,24);
        g.fillStyle = aqua; g.font = 'bold 14px sans-serif';
        g.fillText((seg.next > fl ? '↑ ' : '↓ ') + seg.next + '階',bx+27,by+12);
      }
    }
  }
  const marker = (p, here) => {
    if (p.fl !== fl) return;
    const x = X(p.x), y = Z(p.z), color = here ? aqua : gold;
    g.save();
    if (x < 12 || y < 12 || x > W-12 || y > H-12) {
      const d = Math.max(Math.abs(x-W/2)/(W/2-13),Math.abs(y-H/2)/(H/2-13));
      g.translate(W/2+(x-W/2)/d,H/2+(y-H/2)/d); g.rotate(Math.atan2(y-H/2,x-W/2));
      g.beginPath(); g.moveTo(8,0); g.lineTo(-3,-7); g.lineTo(-3,7); g.closePath();
      g.fillStyle = color; g.fill(); g.restore(); return;
    }
    g.translate(x,y);
    g.fillStyle = ink; g.lineWidth = 1.5; g.strokeStyle = color;
    g.beginPath(); g.arc(0,0,12,0,Math.PI*2); g.fill(); g.stroke();
    g.rotate(here ? P.yaw : Math.PI/4);
    g.fillStyle = color;
    if (here) {
      g.beginPath(); g.moveTo(0,-9); g.lineTo(7,7); g.lineTo(0,4); g.lineTo(-7,7); g.closePath(); g.fill();
    } else { g.fillRect(-5,-5,10,10); g.fillStyle = ink; g.fillRect(-2,-2,4,4); }
    g.restore();
  };
  marker(a.goal, false); marker(a.here, true);
  // 地図と同じ傾きの方位針、縮尺、階の印。
  g.save(); g.translate(W-37,39); g.rotate(NORTH_DEG*Math.PI/180);
  g.strokeStyle = '#bba274'; g.fillStyle = '#101720dc'; g.lineWidth = 1;
  g.beginPath(); g.arc(0,0,16,0,Math.PI*2); g.fill(); g.stroke();
  for (let i=0; i<4; i++) {
    g.beginPath(); g.moveTo(0,-20); g.lineTo(4,0); g.lineTo(-4,0); g.closePath();
    g.fillStyle = i ? '#948466' : gold; g.fill(); g.rotate(Math.PI/2);
  }
  g.fillStyle = gold; g.font = 'bold 13.4px Georgia,serif'; g.fillText('N',0,-27);
  g.restore();
  g.fillStyle = '#111820e6'; g.fillRect(10,10,56,26);
  g.fillStyle = gold; g.font = 'bold 14px "Yu Mincho",serif'; g.fillText(fl+' 階',38,23);
  const m = sc < 4 ? 20 : sc < 9 ? 10 : sc < 20 ? 5 : 2;
  const x = W-18-m*sc;
  g.fillStyle = '#0e141be6'; g.fillRect(x-8,H-35,m*sc+16,30);
  g.fillStyle = '#d8c9a7'; g.font = '13.4px sans-serif'; g.fillText(m+' m',x+m*sc/2,H-25);
  g.fillRect(x,H-14,m*sc,1); g.fillRect(x,H-17,1,5); g.fillRect(x+m*sc,H-17,1,5);
  g.restore();
}

// 地図で道筋を選んだときだけ、閉じた後にも同じ線を残す。次の鍵で案内を区切る。
// 直近で調べた経路を使い、探索中の再計算によるコマ落ちを避ける。
function escAtlasOnTrail() {
  const a = ESC_ATLAS;
  return a.guide && a.phase===ESC.phase && a.route && a.route.length;
}
function escAtlasMini(g, X, Z) {
  if (!escAtlasOnTrail()) return;
  const cx=X(P.x), cy=Z(P.z);
  g.save();
  g.beginPath(); g.arc(cx,cy,cx,0,Math.PI*2); g.moveTo(cx+11,cy); g.arc(cx,cy,11,0,Math.PI*2);
  g.clip('evenodd');
  g.lineCap=g.lineJoin='round';
  for (const seg of ESC_ATLAS.route) {
    g.beginPath();
    let start=true;
    for (const p of seg.pts) {
      if (Math.abs(p.y-P.y)>1.78) { start=true; continue; }
      if (start) g.moveTo(X(p.x),Z(p.z)); else g.lineTo(X(p.x),Z(p.z));
      start=false;
    }
    g.strokeStyle='#061b20'; g.lineWidth=5; g.stroke();
    g.strokeStyle='#75f4db'; g.lineWidth=2.5; g.stroke();
    if (seg.next && !start) {
      const end=seg.pts[seg.pts.length-1], x=X(end.x), y=Z(end.z), dy=seg.next>seg.fl?-1:1;
      g.beginPath(); g.arc(x,y,7,0,7);g.fillStyle='#0f1d26'; g.fill();g.lineWidth=1; g.stroke();
      g.beginPath(); g.moveTo(x-3,y+dy);g.lineTo(x,y+4*dy);g.lineTo(x+3,y+dy);g.moveTo(x,y+4*dy);g.lineTo(x,y-4*dy);g.lineWidth=1.5;g.stroke();
    }
  }
  g.restore();
}
