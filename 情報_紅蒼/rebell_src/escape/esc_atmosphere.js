// ===== esc_atmosphere.js  城の石積み・幽閉の間の月の刺繍・火の光 =====
// ESC.build() の直後に collect、地形の描画直前に light、煙の直前に draw を呼ぶ。
const escAtmosphere = (() => {
  // 壁と回廊の模様は GPU に送る前に一度だけ描く。元の材質の風合いを残す。
  function masonry(name, rows, cols) {
    const m = MAT[name], s = m.cv.width, g = m.cv.getContext('2d');
    const R = mkRnd(715 + rows), h = s / rows, w = s / cols;
    for (let j = 0; j < rows; j++) {
      const y = j * h, shift = (j % 2) * w * 0.5;
      for (let i = 0; i < cols; i++) {
        const tone = R(), chip = R() * 5, dent = R() * w * 0.65;
        for (let x = i * w - shift; x < s; x += s) {
          g.fillStyle = 'rgba(24,20,38,' + (0.015 + tone * 0.11) + ')';
          g.fillRect(x, y, w, h);
          g.fillStyle = 'rgba(19,14,28,.47)';
          g.fillRect(x, y, w, 1.7); g.fillRect(x, y, 1.6, h);
          g.beginPath(); g.moveTo(x + dent, y); g.lineTo(x + dent + chip, y + chip);
          g.lineTo(x + dent + chip * 3, y); g.fill();
          g.fillStyle = 'rgba(255,232,188,.36)';
          g.fillRect(x + 2, y + 2, w - 3, 1.6);
          g.fillStyle = 'rgba(26,12,30,.14)';
          g.fillRect(x + 1, y + h - 2, w - 1, 2); g.fillRect(x + w - 1.5, y + 2, 1.5, h - 2);
        }
      }
    }
    const img = g.getImageData(0, 0, s, s), data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const k = 1.02 + (R() - .5) * .115 - (R() < .022 ? .18 : 0);
      data[i] *= k * .96; data[i + 1] *= k; data[i + 2] *= k * 1.07;
    }
    g.putImageData(img, 0, 0); m.m[2] = .95;
  }

  // 左から新月、三日月、半月、満月。金糸と黒藍の糸で縫った掛け布。
  function embroidery(g, s) {
    g.canvas.height = s / 2;
    const R = mkRnd(619), dark = '#16132a';
    const band = g.createLinearGradient(0, 0, 0, 512);
    ['#351024','#820f31','#380f29','#670f29','#260d24'].forEach((c, i) => band.addColorStop(i / 4, c));
    g.fillStyle = band; g.fillRect(0, 0, s, 512);
    const gold = g.createLinearGradient(0, 90, 0, 402);
    ['#a87339','#ffd892','#ffefbf','#ebaf5c','#b37943'].forEach((c, i) => gold.addColorStop(i / 4, c));
    function line(pts, w = 3, c = gold, fill = false) {
      g.beginPath(); g.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.strokeStyle = g.fillStyle = c; g.lineWidth = w;
      if (fill) g.fill(); else g.stroke();
    }
    function ring(x, y, r, w, c = gold) {
      g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.lineWidth = w;
      g.strokeStyle = g.fillStyle = c; if (w) g.stroke(); else g.fill();
    }
    const star = (x,y,r) => line([x,y-r*1.55,x+r*.24,y-r*.22,x+r,y,x+r*.24,y+r*.22,x,y+r*1.55,x-r*.24,y+r*.22,x-r,y,x-r*.24,y-r*.22], 1, gold, true);
    g.lineJoin = 'round';
    for (const p of [14,28,49]) {
      g.lineWidth = p === 28 ? 6 : 2.5; g.strokeStyle = gold; g.strokeRect(p,p,1024-2*p,512-2*p);
    }
    for (let i = 0; i < 30; i++) {
      const x = 48 + i * 32;
      for (const y of [39,473]) line([x-8,y,x,y-5,x+8,y,x,y+5], 1, gold, true);
    }
    for (const x of [73,951]) for (const y of [73,439]) {
      line([x-32,y,x,y-32,x+32,y,x,y+32,x-32,y],3); star(x,y,15);
    }
    // 星図の二重の弧と、その中心を貫く流れ星
    for (const sign of [-1,1]) {
      for (const amp of [130,159]) {
        g.beginPath(); g.moveTo(77,256); g.bezierCurveTo(240,256+amp*sign*1.35,784,256+amp*sign*1.35,947,256);
        g.lineWidth = 2.4; g.strokeStyle = gold; g.stroke();
      }
      for (let i = -5; i <= 5; i++) star(512+i*68,256+sign*(182-i*i*2.7),i ? 4 : 11);
    }
    for (let i = 0; i < 140; i++) {
      const x = 72+R()*880, y = 68+R()*376;
      if (i%7) ring(x,y,1+R()*1.4,0); else star(x,y,3+R()*3);
    }
    for (let i = 0; i < 4; i++) {
      const x = 206 + 204*i;
      ring(x,256,89,0,dark); ring(x,256,89,3.5); ring(x,256,81,1.7);
      for (let j = 0; j < 24; j++) {
        const a = j * Math.PI / 12;
        ring(x + 77*Math.cos(a),256+77*Math.sin(a),j%3 ? 1.7 : 3,0);
      }
      ring(x,256,64,4);
      if (i) {
        g.save(); g.beginPath(); g.arc(x,256,63,0,2*Math.PI); g.clip();
        g.fillStyle = gold; g.fillRect(x-(i===2 ? 0 : 65),191,130,130);
        if (i === 1) ring(x-33,246,64,0,dark);
        g.restore();
      }
      if (i < 3) {
        line([x+95,243,x+108,256,x+95,269],5);
        line([x+104,243,x+117,256,x+104,269],2);
      }
    }
    for (let x = 0; x < 1024; x++) {
      const op = .11 + .09*Math.cos(.048*x) + .05*Math.sin(.105*x) + .06*R();
      g.fillStyle = 'rgba(14,6,15,'+Math.max(0,op)+')'; g.fillRect(x,0,1,512);
    }
    g.fillStyle = 'rgba(30,4,17,.085)';
    for (let y = 0; y < 512; y += 4) g.fillRect(0,y,1024,1);
  }

  function hangCloth() {
    defMat('escLunarCloth', 1, 'opaque', 1024, embroidery, {m:[.06,.30,.24]});
    const x = 102.78, y = 13.72, z = 10.74, w = 2.90, B = MAT.escLunarCloth.batch;
    const metal = [187,130,67], silk = [124,21,45];
    // わずかにひだを寄せた布。額縁と房はすべて飾りにし、通行と視線判定を変えない。
    const at = (u, v) => {
      const a = u * Math.PI * 16, t = .019*Math.cos(a)+.007*Math.sin(a*2);
      return B.vert(x+(u-.5)*w, y-.06-v*w*.5-.042*Math.sin(u*Math.PI), z+t, .31*Math.sin(a),0,1,u,v,WHITE,0);
    };
    for (let i=0; i<64; i++) {
      const a=i/64, b=(i+1)/64;
      B.tri4(at(a,1),at(b,1),at(b,0),at(a,0));
    }
    const trim = (dx,dy,rx,ry,col) => box('plain',x+dx-rx,y+dy-ry,z-.035,x+dx+rx,y+dy+ry,z+.035,{ns:1,c:col});
    trim(0,0,1.63,.027,metal);
    for (const dir of [-1,1]) {
      trim(dir*1.63,0,.044,.055,metal);
      trim(dir*1.41,-1.64,.01,.13,metal);
      trim(dir*1.41,-1.82,.035,.09,silk);
      trim(dir*1.41,-1.74,.031,.026,metal);
    }
    for (let i=-4;i<=4;i++) trim(.35*i,-.05,.043,.08,silk);
    for (let i=-16;i<=16;i++) trim(.084*i,-1.565-.045*Math.cos(i*.09),.016,.048,metal);
  }

  // 一つの燭台に並ぶ炎をまとめ、近くの明かりだけを地形シェーダーに渡す。
  // 位置は箱の上面から採る。世界座標への変換後なので、別棟の向き・階の高さも一致する。
  const lights = [], near = [], packed = new Float32Array(16);
  function collect() {
    masonry('wall', 8, 4); masonry('ext', 8, 4); masonry('conc', 6, 3);
    hangCloth();
    const B = MAT.lamp.batch;
    lights.length = 0;
    for (let i=0; i+3<B.nv; i+=4) {
      const f=B.f, a=i*8, c=i*4;
      if (f[a+4] < .99) continue;
      const red=B.c[c], green=B.c[c+1], blue=B.c[c+2];
      // かがり火・旗の足元、燭台・天井のろうそく、つり灯籠の順。窓や標識は除く。
      const fire = red===200 && green===50 && blue===20 || red===255 && green===96 && blue===40;
      const hanging = green===150 && blue===64, lantern = green===112 && blue===52;
      if (!fire && !(red===255 && (hanging || lantern || green===120 && blue===40 || green===140 && blue===56))) continue;
      const x=(f[a]+f[a+16])*.5, y=f[a+1]+(fire ? .19 : lantern ? -.15 : 0), z=(f[a+2]+f[a+18])*.5;
      const last=lights[lights.length-1];
      if (!fire && !lantern && last && !last.fire && hanging===last.hanging && Math.abs(y-last.y)<.12 && Math.hypot(x-last.x,z-last.z)<1.1) {
        last.wicks.push([x,y,z]); last.x+=(x-last.x)/last.wicks.length; last.z+=(z-last.z)/last.wicks.length;
      } else lights.push({x,y,z,fire,hanging,lantern,wicks:[[x,y,z]],seed:hash2(i,7,49)*6.28});
    }
    for (const l of lights) l.power = l.fire ? 2.55 : l.lantern ? 1.55 : .88 + Math.sqrt(l.wicks.length)*.36;
  }

  // 屋内の影に夜の青を少し残す。照明は距離と面の向きで減衰し、壁の裏面には当たらない。
  const target = 'float spec = mix(uMat.x,';
  if (GLSL.meshFS.includes(target)) GLSL.meshFS = GLSL.meshFS
    .replace('out vec4 o;', 'uniform vec4 uEscLamp[4]; uniform int uEscLit; out vec4 o;')
    .replace(target, `
  c += alb * (0.08 + 0.14 * hemi) * vec3(-0.22, 0.16, 0.52) * (1.0 - sky) * uIndoor.r;
  if (dist < 14.0 && uEscLit > 0) {
    float localLight = 0.0;
    for(int i=0;i<4;i++){
      if (i >= uEscLit) break;
      vec4 lit = uEscLamp[i];
      vec3 D = lit.xyz - vW;
      float d2 = dot(D,D);
      float falloff = max(0.0, 1.0 - d2 * .0625);
      float nl = max(0.0,dot(N,D)) * inversesqrt(.075 + d2);
      localLight += lit.w * nl * falloff * falloff / (.37+d2);
    }
    c += (alb+.006) * vec3(1.0,.47,.125) * localLight;
  }
  `+target);
  const byScore = (a,b)=>a.score-b.score;
  function light(program, eye, E, time) {
    near.length = 0;
    const [x,y,z]=eye, k=Math.min(1,E.lamp/3);
    for (const l of lights) {
      const dx=l.x-x, dy=l.y-y, dz=l.z-z;
      if (Math.abs(dy)>4 || Math.abs(dx)>19 || Math.abs(dz)>19) continue;
      l.d2=dx*dx+dy*dy+dz*dz;
      if(l.d2>361) continue;
      l.score=l.d2+dy*dy*3;
      l.a=k*(RD.calm ? 1 : 1+.075*Math.sin(4.6*time+l.seed)+.055*Math.cos(time*8.7+l.seed*4));
      near.push(l);
    }
    near.sort(byScore);
    const cap=RD.q===0 ? 0 : RD.q===1 ? 3 : 4;
    const count=Math.min(cap,near.length), limit=Math.min(100,near[cap]?.score ?? 100);
    let n=0;
    for(let i=0;i<count;i++) {
      const l=near[i], fade=clamp((limit-l.score)/Math.max(3,limit*.4),0,1);
      if (fade<=0) continue;
      packed[n++]=l.x; packed[n++]=l.y+.055; packed[n++]=l.z; packed[n++]=l.power*fade*l.a;
    }
    if (program.u.uEscLit) {
      gl.uniform1i(program.u.uEscLit,n/4);
      if (n) gl.uniform4fv(program.u['uEscLamp[0]'],packed);
    }
  }

  // どの粒も 3D の座標で描き、壁と家具で隠れるようにする。1回の描画にまとめる。
  const VS = `#version 300 es
  in vec3 aPos; in vec3 aNrm; in vec2 aUV;
  uniform mat4 uVP; uniform float uSize;
  out vec3 vCol; out float vShape;
  void main(){
    vec4 pos = uVP*vec4(aPos,1.0);
    gl_Position = pos;
    gl_PointSize = clamp(aUV.x * uSize / max(.25,pos.w), 1.5, 192.);
    vCol = aNrm * smoothstep(.22,.75,pos.w);
    vShape = aUV.y;
  }`;
  const FS = `#version 300 es
  precision mediump float;
  in vec3 vCol; in float vShape; out vec4 o;
  void main(){
    vec2 p = gl_PointCoord*2.0-1.0;
    if(vShape>1.5) p.x *= 2.3 - p.y*.85;
    float d = dot(p,p), r=max(1.0-d,0.);
    float a = r*r;
    if(vShape<.5) a *= a;
    else if(vShape<1.5) a *= .28+.72*max(0.,1.-abs(p.x*p.y)*18.);
    o = vec4(vCol*a,0.);
  }`;
  const data=new Float32Array(8*640);
  let pg, vao, buf, used;
  function point(x,y,z,d,r,g,b,k,shape=0) {
    if (used+8>data.length || !(k>.0001)) return;
    data[used++]=x; data[used++]=y; data[used++]=z;
    data[used++]=r*k; data[used++]=g*k; data[used++]=b*k;
    data[used++]=d; data[used++]=shape;
  }
  function init() {
    pg=mkProg(VS,FS);
    vao=gl.createVertexArray(); gl.bindVertexArray(vao);
    buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
    for(let i=0;i<3;i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,i===2 ? 2 : 3,gl.FLOAT,false,32,i*12);
    }
  }

  function draw(vp,eye,E,time) {
    if (!ESC.ready || RD.q===0) return;
    used=0;
    const [cx,cy,cz]=eye, still=RD.calm, t=still ? 0 : time;
    const obj=ESC_OBJ[ESC.phase];
    if (!ESC.won && ESC.phase<3 && obj && obj.px!==undefined && Math.abs(cy-obj.py)<5) {
      const x=obj.px, y=obj.py+1.05, z=obj.pz;
      if (Math.hypot(cx-x,cz-z)<22) {
        point(x,y,z,1.52,1,.45,.075,.17+.036*Math.cos(2.2*t));
        if (!still) for (let i=0;i<24;i++) {
          const p=(t*.36+i/24)%1, a=i*9.61+t*1.25, k=Math.sin(p*Math.PI), r=.12+.32*k;
          point(x+r*Math.cos(a),y-.57+p*1.28,z+r*Math.sin(a),i%5 ? .038 : .10,1,.62,.18,k*k*1.12,1);
        }
      }
    }
    // 明かりの周囲の柔らかい光。手前の炎そのものに隠れないよう、わずかに視点側へ寄せる。
    for (const l of near) {
      const a=l.a*clamp((361-l.d2)/144,0,1);
      if (a<.09) continue;
      const bias=(l.fire ? .34 : l.lantern ? .22 : .042)/Math.max(.5,Math.sqrt(l.d2));
      for (const wick of l.wicks) {
        const x=wick[0]+(cx-wick[0])*bias, y=wick[1]+(cy-wick[1])*bias, z=wick[2]+(cz-wick[2])*bias;
        point(x,y,z,l.fire ? 2.4 : l.lantern ? 1.4 : .9,1,.36,.056,a*(l.fire ? .42 : .18));
        if (!l.lantern && l.d2<100) {
          const w=Math.sin(t*9.6+x*3+z), h=l.fire ? .46 : .12;
          point(x+.095*h*w,y+h*.2,z,h*(1.25+w*.25),1,.5,.11,a*2.6,2);
        }
      }
      if (!still && l.fire) for(let i=0;i<12;i++){
        const p=(t*(.5+i*.013)+i*.378+l.seed)%1, w=i*2.37+l.seed+t;
        point(l.x+.18*Math.sin(w)+.19*p, l.y+p*1.4, l.z+.14*Math.cos(w*2),.033+.02*p,1,.25,.05,a*(1-p)*1.6,2);
      }
    }
    // 室内のほこり。視点の周りを範囲とし、移動しても粒の位置が画面に貼り付かないようにする。
    if (!still && hmapAt(cx,cz)>cy) {
      const d=ESC_DK.k, count=RD.q>1 ? 220 : 128;
      for(let i=0;i<count;i++){
        const x=i*2.6381+.19*Math.sin(t*.59+i*7), y=i*1.4082+.12*Math.sin(t*.62+i), z=i*3.7913+.24*Math.cos(t*.56+i*11);
        const dx=x-9*Math.round((x-cx)/9)-cx, dy=y-4*Math.round((y-cy)/4)-cy, dz=z-9*Math.round((z-cz)/9)-cz;
        const v=(1-(dx*dx+dz*dz)/20)*(1-dy*dy/4);
        if (v<=0) continue;
        point(cx+dx,cy+dy,cz+dz,.013+.007*Math.sin(i*32),1-d*.53,.69,.35+d*.58,v*(.2+.14*Math.sin(i*7+t))*(1-.5*d));
      }
    }
    if (!used) return;
    if (!pg) init();
    gl.useProgram(pg.p); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,used);
    gl.uniformMatrix4fv(pg.u.uVP,false,vp);
    gl.uniform1f(pg.u.uSize,.5*RD.h*Math.hypot(vp[1],vp[5],vp[9]));
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.drawArrays(gl.POINTS,0,used/8);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(null);
  }
  // (x,y,z) のまわりの火：近くて明るく、あいだに壁のない灯りを 5 つまで集めて、明るさ k と、光の来る向きを返す（esc_hime.js が、主人公を照らすのに使う）
  const ring=[]; let ringT=0;
  function around(x,y,z,E,time,dt) {
    ringT-=dt;
    if (ringT<=0) {
      ringT=.15; ring.length=0;
      const c=[];
      for (const l of lights) {
        const dx=l.x-x, dy=l.y-y, dz=l.z-z, d2=dx*dx+dy*dy+dz*dz;
        if (Math.abs(dy)<=4 && d2<49) c.push([l.power/(.6+d2),l,Math.sqrt(d2)]);
      }
      c.sort((a,b)=>b[0]-a[0]);
      for (const [,l,d] of c.slice(0,8)) {
        const k=Math.max(0,1-.32/Math.max(d,.33));      // 燭台そのものに当たらないよう、少し手前まで
        if (CAM.ray(x,y,z,x+(l.x-x)*k,y+(l.y-y)*k,z+(l.z-z)*k)>.999) ring.push(l);
        if (ring.length>4) break;
      }
    }
    const lamp=Math.min(1,E.lamp/3), s={k:0,x:0,y:0,z:0};
    for (const l of ring) {
      const dx=l.x-x, dy=l.y-y, dz=l.z-z, d2=dx*dx+dy*dy+dz*dz, f=Math.max(0,1-d2/49);
      const w=l.power*lamp*f*f/(.6+d2)*(RD.calm ? 1 : 1+.075*Math.sin(4.6*time+l.seed)+.055*Math.cos(time*8.7+l.seed*4)), i=w/Math.sqrt(d2+.01);
      s.k+=w; s.x+=dx*i; s.y+=dy*i; s.z+=dz*i;
    }
    const n=Math.hypot(s.x,s.y,s.z);
    if (n>1e-5) { s.x/=n; s.y/=n; s.z/=n; } else s.y=1;
    return s;
  }
  return {collect,light,draw,around};
})();
