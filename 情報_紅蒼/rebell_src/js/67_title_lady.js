// 題の画面: 青い月の前の少女。名前は出さない。
//   見る人に感じてほしいこと = 嵐のなかで、ひとりだけ揺らがない静けさ。そして、手の先に三日月がともる一瞬だけ、影の中から顔が浮かぶ。
//   2026-12-29 の要望「タイトルの月の影の龍と月詠ルイが少し雑なので、これを作りこめるだけ作りこんでください。」で、公式の絵「青月と紅月の背中合わせ決戦」から作りなおした。
//   形と絵は 07_title_shadow.js の lady（tools/make_shadow_lady.py）。顔・腕・ケープ・スカートを輪郭どおりに切り分けた 15 の部品と、毛束ごとの髪の帯で、ここの頂点の計算が 1 つずつ動かす:
//     腕は肩・ひじ・手首で曲がる。布と髪は、根もとから先へ波が走る。体は、ごくゆっくり左右へ向きを変え、手前の腕と奥の髪がずれて見える。
//   月を背にした影なので、内がわは暗い。ふちに月の光が回りこみ、うすい布は透ける。手の前に三日月がともると、その光が、手 → 腕 → 顔の順に届く。
//   龍と同じ 32 拍でひとまわり: 龍の羽ばたきの風が髪をゆらす → 龍がほえても、手は下がらない → 龍が去ると、手の前に三日月をともす。すその星座が光り、青い月が答えて、2 拍ごとに光の輪を広げる → 龍がもどる。
//   R.MoonLady.frame(b, t) … b = 拍、t = 秒。その瞬間の動きを、頂点の計算へわたす数（U）にして返す。.lit = 光る所（目・手）、.wave = 月の面へ広がる輪
(function () {
  'use strict';
  var R = window.REBELL, M = R.Mesh, A = window.REBELL_SHADOW, PI = Math.PI, LOOP = 32;
  function mid(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  // もとの絵の (690, 265)（顔のまん中）を、画面の AT に置く。AT[2] = もとの絵の 1 画素が、画面の何画素か
  var AT = [824, 118, 0.52], NECK = [706, 352], ARM = [[642, 408], [500, 391], [376, 385]], RINGAT = [252, 338, 96];
  // 腕を上げる 0〜1（1 = 絵のとおり）, ひじ, 手首, 頭のかしげ, 体の向き yaw, 目の光, 三日月
  var POSE = M.track(LOOP, [[0, 0.30, 0.2, 0.7, 0.035, 0.05, 0, 0], [4, 0.36, 0.3, 0.8, 0.02, 0.03, 0, 0], [9, 0.62, 0.5, 0.9, -0.02, -0.01, 0, 0], [12, 0.80, 0.8, 0.7, -0.045, -0.05, 0.1, 0.10], [15.6, 0.84, 0.9, 0.8, -0.03, -0.06, 0.1, 0.16], [18, 0.66, 0.6, 1, 0.01, -0.02, 0, 0],
    [20.6, 0.74, 0.7, 0.8, 0.03, 0.03, 0.2, 0.10], [22.2, 1, 1, 1, -0.02, 0.02, 0.9, 0.94], [23.4, 1.04, 1, 1.05, -0.035, -0.02, 1, 1], [26.4, 1, 1, 0.96, -0.02, -0.05, 0.8, 1], [28, 0.9, 0.8, 0.9, 0.0, -0.01, 0.3, 0.10], [28.8, 0.78, 0.7, 0.88, 0.01, 0.01, 0.1, 0], [30.2, 0.52, 0.4, 0.8, 0.03, 0.04, 0, 0]]);
  var qp = new Float64Array(7), lit = { eye: [[0, 0, 0, 0], [0, 0, 0, 0]], hand: [0, 0, 0, 0] }, U = { L: [0, 0, 0, 0], J: [0, 0, 0, 0], W: [0, 0, 0, 0], Y: [0, 0, 0, 0], E: [0, 0, 0, 0], C: [0, 0, 0, 0] };

  function turn(p, o, an) { var c = Math.cos(an), s = Math.sin(an), x = p[0] - o[0], y = p[1] - o[1]; p[0] = o[0] + x * c - y * s; p[1] = o[1] + x * s + y * c; }
  function spot(x, y, z, w, dst, k) {      // 頂点の計算と同じ動きを、光る所の 1 点だけ、こちらでもする
    var p = [x, y], j = U.J, q = Math.cos(U.Y[0]), r = Math.sin(U.Y[0]); turn(p, ARM[2], j[3] * w[3]); turn(p, ARM[1], j[2] * w[2]); turn(p, ARM[0], j[1] * w[1]); turn(p, NECK, j[0] * w[0]); turn(p, [700, 940], U.Y[1]);
    x = 700 + (p[0] - 700) * q + z * r; z = z * q - (p[0] - 700) * r; dst[0] = U.L[0] + (x - 690) * U.L[2] - M.CX; dst[1] = M.CY - U.L[1] - (p[1] - 265) * U.L[2]; dst[2] = z * U.L[2]; dst[3] = k;
  }
  function frame(b, t) {
    var q = POSE(b, qp), i, g = R.MoonDragon ? R.MoonDragon.gust : function () { return 0; }, k;
    U.L = [AT[0], AT[1] + 4 * Math.sin(t * 0.85), AT[2], t % 3600];
    k = 1 - q[0]; U.J = [q[3] + 0.010 * Math.sin(t * 0.9 + 1), -0.235 * k + 0.012 * Math.sin(t * 0.85 + 0.5), 0.15 * (1 - q[1]) + 0.010 * Math.sin(t * 1.1), 0.42 * (q[2] - 1) + 0.03 * Math.sin(t * 1.3 + 2)];
    for (i = 0; i < 4; i++) U.W[i] = Math.min(1.5, g(b - 0.45 - i * 0.28));      // 龍の風は、少しおくれて届き、根もとから先へ伝わる
    U.Y = [q[4] + 0.014 * Math.sin(t * 0.5), 0.010 * Math.sin(t * 0.62), 0.5 + 0.5 * Math.sin(t * 1.9), 0];
    U.E = [q[6], q[5] * blink(t), 0.10 + 0.9 * q[6], 0];
    spot(RINGAT[0], RINGAT[1], 84, [0, 1, 1, 0.7], lit.hand, q[6]); spot(645, 311, 25, [1, 0, 0, 0], lit.eye[0], U.E[1]); spot(690, 298, 25, [1, 0, 0, 0], lit.eye[1], U.E[1]);
    k = M.seen(lit.hand); U.C = [k[0], k[1], RINGAT[2] * AT[2] * (0.62 + 0.38 * mid(q[6])), q[6]]; return U;
  }
  function blink(t) { var u = t % 4.7; u = u > 4.2 ? u - 4.2 : t % 7.3 > 7 ? t % 7.3 - 7 : 9; return u < 0.18 ? Math.abs(u - 0.09) / 0.09 : 1; }
  // 三日月がともっている間、2 拍ごとに、手の先から月の面へ広がる光の輪 [場所 x・y, 半径, 強さ]（67_title_scene.js）
  function wave(b) {
    var u = b - Math.floor(b / LOOP) * LOOP, n = Math.floor(u / 2) * 2, h = lit.hand, z = M.seen(h); if (n < 22 || n > 28) return [0, 0, 0, 0];
    u = (u - n) / 2; return [z[0], z[1], 30 + 360 * (1 - (1 - u) * (1 - u)), 0.62 * h[3] * Math.pow(1 - u, 1.3)];
  }

  // ---------------------------------------------------------------- 描く道具（GLSL）。a〜d = 1 点の 16 の数（make_shadow_lady.py）
  var VS = 'precision highp float;attribute vec4 a,b,c,d;uniform vec4 B,L,J,W,Y,E,C;varying vec4 K,Z;varying vec3 F;\n' +
    'vec2 rt(vec2 p,vec2 o,float n){float c=cos(n),s=sin(n);p-=o;return o+vec2(p.x*c-p.y*s,p.x*s+p.y*c);}\n' +
    'float h1(float n){return fract(sin(n*12.9898)*43758.5453);}\n' +
    'vec3 sash(float i,float s){float n,R;if(i<.5){n=3.1416+s*5.75;R=mix(428.,244.,smoothstep(0.,.80,s));return vec3(690.+cos(n)*R,434.+290.*pow(s,.60)+26.*sin(n)+5.*sin(L.w*1.3+s*6.)*s,sin(n)*R*.85);}' +      // 光の帯: 陣の下の星から出て、腰の後ろをまわり、すその前へ
      'if(i<1.5){n=2.90+s*4.0;return vec3(545.+cos(n)*372.,300.+sin(n)*160.+4.*sin(L.w+s*6.),sin(n)*260.);}' +      // 頭の後ろの、大きな弧
      'n=2.15+s*3.0;return vec3(650.+cos(n)*456.,646.+sin(n)*44.,sin(n)*380.);}\n' +      // すそのまわり
    'void main(){float k=a.w;vec3 p=a.xyz/16.;vec4 u=b/32767.,w=c/32767.;vec2 n=d.xy/32767.;float A=d.z/256.,ph=d.w/1000.,t=L.w;K=vec4(u.xy,k,u.z);Z=vec4(u.w,0.,-n.y,1.);' +
    'if(k>.5&&k<1.5){Z.w=w.w;w.w=0.;}if(k<2.5){float s=k>.5&&k<1.5?u.x:min(1.,A/25.),e=s*3.,g=e<1.?mix(W.x,W.y,e):e<2.?mix(W.y,W.z,e-1.):mix(W.z,W.w,e-2.);' +
      'float o=k>.5&&k<1.5?2.7:2.15,wv=sin(t*o-ph)*.62+sin(t*o*1.73-ph*1.6+1.9)*.38,am=.62+.75*g;' +      // なびき: 二つの波が、根もとから先へ走る。龍の風で、大きくなる
      'p.xy+=n*A*wv*am+vec2(.34,-.62)*A*A*.030*g;p.z+=A*.8*cos(t*o-ph);Z.y=cos(t*o-ph)*min(1.,A/14.)*am;' +
      'if(k<.5||k>1.5)p.x+=(p.x-712.)*.010*Y.z*smoothstep(610.,520.,p.y)*smoothstep(430.,500.,p.y);}' +      // 息
    'else if(k<3.5){float i=floor(u.z*8.+.5),s=u.x;vec3 q=sash(i,s+.004);p=sash(i,s);vec2 v=normalize(q.xy-p.xy+vec2(1e-4));float g=.5+.5*sin(s*(i<.5?17.:13.)-t*2.3+i*2.),f=(i<.5?5.6+11.*g*g*g:4.6+6.*g*g*g)*smoothstep(0.,i<.5?.012:.03,s);p.xy+=vec2(-v.y,v.x)*f*(u.y*2.-1.);Z.x=g;' +
      'Z.w=smoothstep(.22,.5,C.w)*smoothstep(s*1.02-.10,s*1.02+.04,C.w*1.08-.02)*smoothstep(0.,i<.5?.004:.12,s)*smoothstep(1.,.76,s)*(i<.5?1.:.6)*(u.w>.5?smoothstep(-6.,14.,p.z):smoothstep(6.,-14.,p.z));w=i<.5?vec4(0.,1.,1.,.7)*smoothstep(.16,0.,s):vec4(0.);}' +      // 帯の始めは、手といっしょに動く
    'else if(k<4.5){float i=floor(u.w*32.+.5),r=u.z,v=.08+.11*h1(i+.3),x=t*v+h1(i+.7)*7.,m=floor(x);x-=m;float q=h1(i*3.1+m*1.7),y=t*(1.3+r*1.8)+i,z=t*(1.9+r)+i*2.,h=4.4+4.2*h1(i+.1);vec2 e=u.xy*2.-1.,g=e*vec2(h*2.,h*(.50+.50*abs(cos(z))));' +      // 花びら: 風にのって、右から左へ
      'p=vec3(1120.-x*900.,120.+760.*q+sin(t*1.3+i)*28.-90.*x,60.+190.*h1(i+.9));float al=sin(3.1416*x);if(i<9.5){float s=fract(i*.111+t*.045),o=smoothstep(.25,.95,C.w);p=mix(p,sash(0.,s)+vec3(0.,-6.+12.*r,0.),o);al=mix(al,smoothstep(0.,.08,s)*smoothstep(.9,.7,s)*smoothstep(-40.,20.,p.z+30.),o);}' +      // 三日月がともると、いくつかは光の帯にのって流れる
      'p.xy+=vec2(g.x*cos(y)-g.y*sin(y),g.x*sin(y)+g.y*cos(y));Z.w=al*(.45+.55*abs(sin(z)))*smoothstep(70.,150.,distance(p.xy,vec2(690.,275.)));}' +      // 顔の前は通らない
    'else{vec2 e=vec2(A,ph)*2.-1.;Z.xy=e;e=vec2(e.x*.90+e.y*.10,e.y);p=vec3(' + RINGAT[0].toFixed(1) + ',' + RINGAT[1].toFixed(1) + ',84.);p.xy+=e*C.z/L.z*1.32;w=vec4(0.,1.,1.,.7);}' +
    'p.xy=rt(p.xy,vec2(376.,385.),J.w*w.w);p.xy=rt(p.xy,vec2(500.,391.),J.z*w.z);p.xy=rt(p.xy,vec2(642.,408.),J.y*w.y);p.xy=rt(p.xy,vec2(706.,352.),J.x*w.x);' +
    'if(k<3.5||k>4.5)p.xy=rt(p.xy,vec2(700.,940.),Y.y);float q=cos(Y.x),r=sin(Y.x),x=700.+(p.x-700.)*q+p.z*r,z=p.z*q-(p.x-700.)*r;F=vec3(p.xy,0.);' +
    'vec3 m=vec3(L.x+(x-690.)*L.z-600.,L.y+(p.y-265.)*L.z-250.,z*L.z);float v=(1500.-m.z)/1500.;gl_Position=vec4(((vec2(600.,250.)-B.xy)*v+m.xy)*2./B.zw-v,0.,v);}';
  // F.xy = もとの絵の中の場所。K = u・v・種類・透ける度合い（髪は、その束の明るさ）、Z = 光る度合い（髪は緑のすじ）・ひだの明るさ・0・濃さ
  var N = A && A.lady ? A.lady.ring : [0, 0, 0, 0];      // 三日月の陣の絵の場所（はる絵の中の、まん中と、半分の大きさ）
  var FS = 'varying vec4 K,Z;varying vec3 F;uniform vec4 G,L,E,C;\n' +      // G = 描く範囲と 1 画素の大きさ、moon() は 67_title_scene.js
    '#ifdef LOD\n#define TX(u,b) texture2D(T,u,b)\n#else\n#define TX(u,b) texture2D(T,u)\n#endif\n' +
    'vec3 ring(vec2 p,float n,float b){float c=cos(n),s=sin(n);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c)/1.32;return TX(vec2(' + N[0] + ',' + N[1] + ')+clamp(p,-.99,.99)*vec2(' + N[2] + ',' + N[3] + '),b).rgb;}\n' +
    'void main(){vec2 q=G.xy+gl_FragCoord.xy*G.zw;vec3 m=moon(q);float k=K.z;vec4 o;' +
    'float dl=distance(q,C.xy),li=C.w*(1.25/(1.+dl*dl/9000.));' +      // 三日月の光が届く強さ
    'if(k<.5){vec4 t=TX(K.xy,-.5);if(t.a<.004)discard;vec3 c=t.rgb/t.a;float l=dot(c,vec3(.30,.55,.15)),i=TX(K.xy,2.6).a;' +
      'vec3 h=clamp(c/max(l,.001),0.,3.)*.40+.60,y=vec3(.012,.013,.050)+vec3(.31,.43,1.)*h*pow(l,1.06)*.46;y*=1.+.34*Z.y;' +
      'y+=m*K.w*(.10+.26*l)*(1.+.55*Z.y);y+=m*max(0.,1.-i)*.20+m*smoothstep(.62,1.,l)*(1.-K.w)*.12;' +      // うすい布を月の光が透ける。部品のふちの、かすかな光。ぬい目とつやが、月の色に光る
      'y+=mix(c,vec3(l),.40)*vec3(.46,.78,1.12)*li*(.16+1.05*l);o=vec4(y,1.)*t.a;}' +
    'else if(k<1.5){float s=K.x,e=K.y*2.-1.,a=abs(e),r=K.w,up=max(0.,e*Z.z),g=Z.x*smoothstep(.05,.30,s),f=.5+.5*sin(K.y*7.+r*40.+s*3.);' +      // 髪: 毛の流れ・緑のすじ・つや・月の側のふち
      'vec3 y=vec3(.011,.011,.041)+vec3(.044,.050,.138)*(.30+.70*f)*(.55+.45*Z.y)+vec3(.060,.135,.030)*g*(.4+.6*f);y+=vec3(.075,.105,.235)*exp(-pow((s-.30-.14*r)*6.5,2.))*(1.-a*a);' +
      'y+=m*(.03+.08*s+smoothstep(.30,1.,a)*(.05+.38*up)*smoothstep(0.,.14,s));y+=(vec3(.06,.10,.17)+vec3(.13,.27,.05)*g)*li*(.35+.8*f+up);o=vec4(y,1.)*Z.w*mix(min(1.,smoothstep(1.,.1,a)*1.7),1.,Z.w);}' +
    'else if(k<2.5){vec4 t=texture2D(T,K.xy);float w=Z.x<.2?E.y*1.5:Z.x<.6?.25+.9*C.w:E.z*(.62+.38*sin(L.w*1.7+F.x*.045+F.y*.03))*.95;o=vec4(t.rgb*w,0.);}' +      // 目・胸の石・すその星座
    'else if(k<3.5){float s=K.y*2.-1.,x=exp(-s*s*13.)*(.62+.9*Z.x)+(1.-s*s)*(1.-s*s)*.42;o=vec4(mix(vec3(.10,.40,1.),vec3(.86,.97,1.),exp(-s*s*18.)*(.5+.5*Z.x))*x*Z.w*1.2,min(.5,x*Z.w*.26));}' +
    'else if(k<4.5){vec2 e=K.xy*2.-1.;float d=(1.-e.x*e.x)*(.62+.38*e.x)-abs(e.y),x=smoothstep(0.,.30,d)*Z.w;o=vec4((mix(vec3(.78,.42,1.),vec3(.42,.80,1.),K.w)+smoothstep(.25,.9,d)*.35)*x*.92,x*.35);}' +      // 花びら: 先のとがった、しずくの形
    'else{vec2 p=Z.xy*1.32;float w=L.w*.16,r=length(p);if(r>1.30)discard;' +      // 三日月の陣: 速さのちがう 3 枚の輪を重ねて回す
      'vec3 a=ring(p,w*.5,-.4),b=ring(p,-w*.8,-.4),d=ring(p,w*1.4,-.4);float x=a.r+b.g*.92+d.b*.95,z=0.;\n#ifdef LOD\nz=ring(p,w*.5,2.6).r+ring(p,-w*.8,2.6).g+ring(p,w*1.4,2.6).b;\n#endif\n' +
      'for(int i=0;i<8;i++){float f=float(i)*.7854+w*.8;vec2 u=p-vec2(cos(f),sin(f))*.81;x+=(.0009/(abs(u.x*u.y)*8.+dot(u,u)*.9+.0009))*smoothstep(.26,0.,length(u))*(.55+.45*sin(L.w*3.+float(i)*2.4));}' +
      'vec2 u=p-vec2(0.,1.);float st=(.013/(abs(u.x*u.y)*16.+dot(u,u)*.42+.013))*smoothstep(.52,0.,length(u))*(1.5+.25*sin(L.w*4.));x+=st;' +      // 下の大きな星。光の帯は、ここから出る
      'float cr=smoothstep(.402,.384,length(p-vec2(-.02,.02)))*smoothstep(.322,.344,length(p-vec2(-.135,-.015))),in1=smoothstep(1.01,.97,r);' +
      'vec3 y=mix(vec3(.10,.42,1.),vec3(.86,.96,1.),min(1.,x*.75))*x+vec3(.10,.38,1.)*(z*.62+exp(-r*r*2.6)*.20*in1)+vec3(.010,.040,.16)*in1;y=mix(y,vec3(.93,.98,1.),cr);' +
      'float al=max(max(cr,min(.9,st)),max(min(.8,x*.4),in1*(.60-.12*r)));o=vec4(y,al)*C.w;}' +      // 陣の中は、青く暗いガラスのように。紅い月の前でも、青く見える
    'gl_FragColor=o;}';
  R.MoonLady = { LOOP: LOOP, AT: AT, art: A && A.lady, frame: frame, lit: lit, wave: wave, VS: VS, FS: FS };
})();
