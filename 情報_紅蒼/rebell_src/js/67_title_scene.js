// 題の一枚絵を、重ねて動かす（2026-12-27 の要望「タイトル画面や、ロゴ等も行けるところまでクオリティを上げてほしい」）。
//   絵は 07_title_art.js（tools/make_title.py）。奥から: 空・噴く桜島・帝国の学院 → 青い月 → 紅い月 → 龍と少女の影 → 影のあいだをぬける月の光のすじ → 街と魔法陣 → 紅 → 蒼 → 火の粉。
//   二つの月の影は、絵ではなく、毎コマ動かす立体（67_title_dragon.js・67_title_lady.js。2026-12-28 の要望「青い月・赤い月の影をもっと迫力ある陰にしてほしい」）。
//     影だけの裏の絵に描く → 月の光が、影にどれだけ さえぎられるかを、小さな絵に数える（ray）→ 影を重ねる（shadow）→ 光のすじと、影の落ちた暗がりを重ねる（haze）。
//   止まった絵を、動きの地図（どこを、どちらへ、どれだけ動かすか）で少しずつずらして、髪と布がなびき、噴煙がわき、溶岩が流れるように見せる。
//   WebGL の裏の画面に描いて、できた絵を、いつもの 2D の画面へ写す。WebGL が使えないとき・落ちたときは、奥と手前の 2 枚に焼いた絵のあいだに、同じ立体を 2D で塗った影をはさむ（動くのは、影と火の粉だけ）。
//   R.Scene.load()          … 絵をほどく（裏で。パスワードの画面のあいだに終わる）
//   R.Scene.prepare(all)    … GPU へ送る。1 回に 1 つずつ（起動のロゴのあいだに、少しずつ呼ぶ）。all = のこりを全部。返すのは、使えるようになったか
//   R.Scene.draw(g, t, o)   … t = 時計（コマ）。o = { zoom: 引きの進み 0〜1, z: 引きの大きさ, beat: 拍の強さ 0〜1, star: いま光る魔法陣の星 0〜3, dark: 1 なら火の粉だけ, burn: 強い光 0〜1, still: ずらし（奥行き）を止めるか, song: 二つの月の影の時計（曲の拍） }
//   R.Scene.release()       … GPU の物を手ばなす（題から離れたとき。つぎに要るときは、また prepare から）
(function () {
  'use strict';
  var R = window.REBELL, A = window.REBELL_TITLE, PI = Math.PI;
  var COL = ['sky', 'red', 'blue', 'city', 'kurenai', 'aoi'], MAP = ['skyMap', 'cityMap', 'kurenaiMap', 'aoiMap'];
  var pic = {}, left = -1;      // ほどいた絵と、のこりの枚数（-1 = まだ始めていない）
  var RED = { x: 404, y: 146, r: 238 }, BLUE = { x: 742, y: 262, r: 206 }, RING = { x: 512, y: 677, r: 156 }, VP = { x: 640, y: 470 };      // 二つの月、魔法陣、引くときの中心
  var AIR = { x: -20, y: -12, w: 1024, h: 512 }, HAZE = { x: -120, y: -70, w: 1240, h: 620 };      // 龍と少女の影を描く範囲と、影のあいだをぬける光のすじの範囲
  // 奥行き: [ずれやすさ（奥 → 手前）, 登場のときの大きさ, ふだんの大きさ（空は、ずれても はしが見えないように、少し大きく）]
  var DEEP = { sky: [0.25, 1.05, 1.02], blue: [0.4, 1.09, 1], red: [0.45, 1.11, 1], shadow: [0.6, 1.14, 1], city: [0.75, 1.15, 1], kurenai: [1, 1.24, 1], aoi: [1.25, 1.38, 1], front: [2, 1.6, 1] };
  function fl(n) { return n.toFixed(3); }
  function fhash(n) { n = Math.imul(n ^ 0x2545f491, 0x9e3779b1); n ^= n >>> 15; n = Math.imul(n, 0x85ebca6b); n ^= n >>> 13; return (n >>> 0) / 4294967296; }

  // ---------------------------------------------------------------- 絵をほどく
  function load() {
    if (!A || left >= 0) return; left = COL.length + MAP.length;
    COL.concat(MAP).forEach(function (k) {
      function got(p) { pic[k] = p; left--; }
      function plain() { var im = new Image(); im.onload = im.onerror = function () { got(im); }; im.src = A[k][1]; }
      if (!window.fetch || !window.createImageBitmap) { plain(); return; }
      try {      // 裏でほどく（主な流れを止めない）。地図は、色の直しをしないで、数のまま
        fetch(A[k][1]).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b, { premultiplyAlpha: MAP.indexOf(k) < 0 ? 'premultiply' : 'none', colorSpaceConversion: 'none' }); }).then(got, plain);
      } catch (e) { plain(); }
    });
  }

  // ---------------------------------------------------------------- 描く道具（GLSL）
  var VS = 'attribute vec2 a;uniform vec4 uR,uX;varying vec2 v;void main(){v=a;vec2 p=(uR.xy+a*uR.zw)*uX.x+uX.yz;gl_Position=vec4(p.x/960.-1.,1.-p.y/540.,0.,1.);}';      // uR = 場所（1920 × 1080）、uX = 大きさ・ずれ
  var HEAD = 'precision highp float;varying vec2 v;uniform sampler2D T,M;uniform vec4 P,Q,S;\n' +
    'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n' +
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}\n' +
    'float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.1)*.25+ns(p*4.1+3.7)*.125;}\n';
  var MOON = '#define RED ' + [RED.x, RED.y, RED.r].map(fl) + '\n#define BLUE ' + [BLUE.x, BLUE.y, BLUE.r].map(fl) + '\n' +      // その場所の後ろから来る、二つの月の光
    'vec3 moon(vec2 q){float r=length(q-vec3(RED).xy)/vec3(RED).z,b=length(q-vec3(BLUE).xy)/vec3(BLUE).z,x=r<1.?1.:exp((1.-r)*3.6),y=(b<1.?1.:exp((1.-b)*3.6))*smoothstep(.98,1.02,r);return vec3(1.,.13,.22)*x+vec3(.17,.52,1.)*y;}\n';
  var FS = {
    // 空: 地図の向きへ、2 枚をずらしながら重ねて流す（片方が元の位置へ戻るあいだは、もう片方が見えている）。P = 2 枚の進み・混ぜぐあい・流す長さ、Q = 時計・脈・旗・稲妻、S = 稲妻の場所と広さ
    sky: 'void main(){vec2 u=v;' +
      'vec2 b=vec2((v.x*1920.-1095.)/210.,(v.y*1080.-745.)/265.);' +      // 龍の旗が、風でゆれる
      'float k=smoothstep(0.,.14,b.x)*smoothstep(1.,.86,b.x)*smoothstep(0.,.55,b.y)*smoothstep(1.06,.9,b.y),wv=b.y*5.6+b.x*2.4-Q.z;' +
      'u.x-=k*6./1920.*sin(wv);u.y-=k*2.5/1080.*cos(wv*.8);' +
      'vec4 m=texture2D(M,u);vec2 f=(m.rg*255.-128.)/127.;f*=smoothstep(.012,.05,length(f));vec2 d=f*P.w/vec2(1920.,1080.);' +
      'vec3 c=mix(texture2D(T,u-d*(P.x-.5)).rgb,texture2D(T,u-d*(P.y-.5)).rgb,P.z);' +
      'c*=1.+k*.22*cos(wv);' +
      'float g=m.b*(.5+.5*sin(Q.y+u.x*11.+u.y*6.))+m.b*.35*ns(vec2(u.x*90.,u.y*50.+Q.x*1.7));c+=c*g*.62;' +      // 溶岩・火口・塔の炎・窓の光が、脈打つ
      '\n#ifdef LOD\nvec3 h=texture2D(T,u,4.).rgb;float hm=texture2D(M,u,3.).b;c+=h*(hm*.9+.12*max(h.r,h.b))*(.62+.38*sin(Q.y*.7));\n#endif\n' +      // まわりへにじむ光
      'vec2 z=(v*vec2(1920.,1080.)-S.xy)/S.z;float pl=smoothstep(.16,.5,length(f));c+=(c*1.7+vec3(.16,.09,.24))*Q.w*exp(-dot(z,z))*(.25+.75*pl);' +      // 噴煙の中の稲妻で、煙が内から光る
      'float fg=smoothstep(.40,.72,fb(vec2(v.x*7.-Q.x*.055,v.y*11.+Q.x*.02)))*smoothstep(.70,.93,v.y)*smoothstep(.46,.62,v.x);c=mix(c,vec3(.24,.15,.46),fg*.34);' +      // 城の下を流れる霧
      'gl_FragColor=vec4(c,1.);}',
    // 月: 絵を回す。光と影の向きは回さない。P = cos・sin・ふちのなめらかさ・うす雲の向き、Q = 時計・脈、S = ふちの光の色
    moon: 'void main(){vec2 p=v*2.-1.;float r=length(p);vec4 t=texture2D(T,vec2(p.x*P.x-p.y*P.y,p.x*P.y+p.y*P.x)*.5+.5);vec3 c=t.rgb;' +
      'c*=1.06-.30*r*r*r;c*=1.-.16*smoothstep(-.2,1.1,dot(p,vec2(.3,.8)));' +
      'float n=fb(vec2(p.x*1.05-Q.x*.035*P.w,p.y*4.6+P.w*3.));float cl=smoothstep(.40,.66,n)*.42;c=mix(c,S.rgb*.10,cl);' +
      'c+=S.rgb*smoothstep(.72,1.,r)*(.26+.10*Q.y);' +
      'float e=t.a*smoothstep(1.,1.-P.z,r);gl_FragColor=vec4(c*e,e);}',
    // まわりの光（足し算）。P.x = 円の半径（四角の半分を 1 として）、P.y = 強さ
    halo: 'void main(){vec2 p=v*2.-1.;float r=length(p),g=clamp(1.-(r-P.x)/(1.-P.x),0.,1.);g=r<P.x?1.:g*g*g;gl_FragColor=vec4(S.rgb*g*P.y,0.);}',
    // 紅・蒼・街: 地図の向きへ、波でずらす。P = 波の時計 3 つ・強さ、Q = 絵の幅と高さ（画面の px）・ずれの大きさ・時計、S = 魔法陣の場所（絵の中）・光の強さ、G = 刃の線、H = 光のすじの場所と幅
    wave: 'uniform vec4 G,H;void main(){vec4 m=texture2D(M,v);vec2 d=(m.rg*255.-128.)/127.;d*=smoothstep(.008,.03,length(d));' +
      'float p=m.b,w=sin(P.x-p*5.2)*.55+sin(P.y-p*7.9+1.3)*.30+P.w*exp(-pow((fract(P.z)-p*.10-.12)*13.,2.));' +
      'vec2 q=v*Q.xy,e=vec2(0.);' +
      '\n#ifdef CITY\n' +      // 空中の映像: ときどき、横すじごとにずれて、ぱっと明るむ（暗くすると、黒い四角が出たように見える）
      'float ho=smoothstep(888.,900.,q.x)*smoothstep(992.,980.,q.x)*smoothstep(584.,596.,q.y)*smoothstep(718.,706.,q.y),gt=ho*step(.955,h2(vec2(floor(Q.w*13.),2.)));e.x=gt*(h2(vec2(floor(q.y/7.),floor(Q.w*26.)))-.5)*18./Q.x;' +
      '\n#endif\n' +
      'vec4 c=texture2D(T,v-d*Q.z*w/Q.xy+e);' +
      '\n#ifdef CITY\n' +      // 街の窓は、ついたり消えたり
      '\n#ifdef LOD\nfloat st=(1.-smoothstep(.02,.10,length(d)))*smoothstep(178.,196.,length(q-S.xy)),ce=h2(floor(q/vec2(26.,17.))+3.);vec3 lo=texture2D(T,v,3.4).rgb,hi=c.rgb-lo;' +
      'float wi=smoothstep(.05,.20,max(hi.r,max(hi.g,hi.b))),tw=sin(Q.w*(.22+ce*.9)+ce*57.);c.rgb+=st*wi*step(.35,ce)*(smoothstep(.30,.42,tw)*c.rgb*.55-smoothstep(-.02,-.14,tw)*hi*.85);\n#endif\n' +      // まわりより明るい所 = 窓。光るときと、消えるとき
      'c.rgb*=1.-ho*(.11+.11*sin(q.y*1.5-Q.w*7.))+gt*.16;\n' +
      '#else\n' +
      'vec2 z=q-S.xy;float li=exp(-dot(z,z)/(S.w*S.w))*S.z;c.rgb+=c.rgb*mix(vec3(1.,.22,.42),vec3(.16,.62,1.),smoothstep(-60.,60.,z.x))*li;' +      // 魔法陣の光が、二人にうつる
      'vec2 ab=G.zw-G.xy;float L=length(ab),t=dot(q-G.xy,ab)/(L*L),ds=abs((q.x-G.x)*ab.y-(q.y-G.y)*ab.x)/L,lu=dot(c.rgb,vec3(.34));' +      // 刃を、光のすじがすべる
      'c.rgb+=c.a*vec3(1.,.96,1.)*exp(-pow((t-H.x)*L/H.z,2.))*smoothstep(H.y,H.y*.5,ds)*step(0.,t)*step(t,1.)*smoothstep(.30,.62,lu)*H.w;\n' +
      '#endif\n' +
      'gl_FragColor=c;}',
    // 魔法陣の上で回る光の輪（足し算）。P = 時計・拍の強さ・濃さ・いま光る星
    ring: 'float bn(float x,float w){return smoothstep(w,0.,abs(x));}\nvoid main(){vec2 p=(v*2.-1.)*1.55;float r=length(p),an=atan(p.y,p.x)/6.2832;' +
      'float a=bn(r-1.,.020)*(.35+.65*smoothstep(.55,.95,fract(an*3.-P.x*.045)));' +
      'a+=bn(r-1.055,.030)*step(.62,fract(an*72.+P.x*.36))*.42;' +
      'a+=bn(r-.80,.016)*(.25+.75*smoothstep(.45,.95,fract(an*2.+P.x*.07)));' +
      'a+=bn(r-.735,.028)*step(.5,fract(an*48.-P.x*.30))*.30;' +
      'a+=bn(r-.52,.014)*(.3+.7*smoothstep(.4,.9,fract(an*4.-P.x*.10)));' +
      'float sw=fract(an-P.x*.05);a+=smoothstep(1.02,.98,r)*smoothstep(.86,1.,sw)*.13;' +      // ぐるりと回る光の扇
      'a+=exp(-r*r*7.)*(.16+.55*P.y);a+=exp(-pow((r-.12-(1.-P.y)*1.25)*16.,2.))*P.y*.34;' +      // 拍ごとに、中から広がる輪
      'float s=0.;for(int i=0;i<4;i++){float fi=float(i),th=fi*1.5708-1.5708;vec2 q=p-vec2(cos(th),sin(th));float on=.30+.70*P.y*step(abs(fi-P.w),.5);s+=on*(.0016/(abs(q.x*q.y)*9.+dot(q,q)*.75+.0016))*smoothstep(.42,.0,length(q));}' +
      'vec3 c=mix(vec3(1.,.20,.40),vec3(.18,.62,1.),smoothstep(-.35,.35,p.x));c=mix(c,vec3(.86,.5,1.),smoothstep(.45,.0,abs(p.x))*.4);gl_FragColor=vec4((c*a+mix(c,vec3(1.),.6)*s)*P.z,0.);}',
    // 龍と少女の影（裏の絵 T に、立体で描いてある）を重ねる。後ろの月の光が、ふちから回りこむ。P = 範囲、Q.x = 月の光の強さ
    shadow: MOON + 'void main(){vec2 q=P.xy+v*P.zw;vec4 c=texture2D(T,v);float n=c.a,f=c.a;\n#ifdef LOD\nn=texture2D(T,v,2.).a;f=texture2D(T,v,3.6).a;\n#endif\n' +
      'vec3 m=moon(q)*Q.x;c.rgb+=m*c.a*(1.-(n+f)*.5)*mix(.50,1.05,smoothstep(690.,730.,q.x));float o=max(0.,n-c.a);gl_FragColor=vec4(c.rgb+m*o*.40,c.a+o*.30);}',
    // 影のあいだをぬけてくる、月の光のすじ。1 回め（小さな裏の絵へ）: 月のまん中へ向かって、光がどれだけ さえぎられているかを数える。R・G = 紅・蒼の光、B・A = 紅・蒼の影。P = 影の絵の範囲、Q = この絵の範囲
    ray: MOON + 'vec2 ray(vec2 q,vec3 C,float j){vec2 d=C.xy-q;float a=0.,b=0.;for(int i=0;i<30;i++){float t=(float(i)+j)/30.;vec2 s=q+d*t*.94;float l=smoothstep(C.z*1.02,C.z*.90,distance(s,C.xy))*(1.-t*.55);a+=l;b+=l*(1.-texture2D(T,(s-P.xy)/P.zw,2.8).a);}return vec2(b/30.,(a-b)/max(a,.9));}\n' +
      'void main(){vec2 q=Q.xy+v*Q.zw;float j=.25+.5*h2(gl_FragCoord.xy*.37+.1);vec2 r=ray(q,vec3(RED),j),b=ray(q,vec3(BLUE),j);gl_FragColor=vec4(r.x,b.x,r.y,b.y);}',
    // 2 回め: 画面へ重ねる。光は足し算、影は暗く。P.x = 光の強さ、P.y = 影の濃さ、P.z = 蒼の光を強める分、Q = 範囲、G = 影の絵 M の範囲、S = 広がる輪（場所・半径・強さ。龍がほえた時は紅、三日月がともった時は蒼 = 強さが負）
    haze: MOON + 'uniform vec4 G;void main(){vec4 m=texture2D(T,v);vec2 q=Q.xy+v*Q.zw,e=smoothstep(vec2(0.),vec2(.10,.12),v)*smoothstep(vec2(0.),vec2(.10,.22),1.-v);float k=e.x*e.y,r=length(q-vec3(RED).xy)/vec3(RED).z,b=length(q-vec3(BLUE).xy)/vec3(BLUE).z;' +
      'float ro=smoothstep(.96,1.25,r),bo=smoothstep(.96,1.25,b),l=length(q-S.xy),rg=exp(-pow((l-S.z)/(9.+S.z*.05),2.))*abs(S.w);gl_FragColor=vec4((S.w<0.?vec3(.34,.70,1.)*(.35+.65*smoothstep(1.06,.94,b))*(1.-.85*texture2D(M,(q-G.xy)/G.zw).a):vec3(1.,.36,.52))*rg*k+(vec3(1.,.16,.27)*m.r*mix(.06,1.,ro)+vec3(.16,.46,1.)*m.g*mix(.06,1.,bo)*(1.+P.z))*P.x*k,min(.7,(m.b*exp(-max(0.,r-1.)*1.5)*ro+m.a*exp(-max(0.,b-1.)*1.5)*bo)*P.y)*k);}',
    // 下とまわりの暗がり、登場の暗さ。P.x = 暗さ、P.y = 右下（メニューの後ろ）の濃さ
    shade: 'void main(){float a=smoothstep(.83,1.,v.y)*.72,g=length((v-vec2(.5,.46))*vec2(1.,.92));a=1.-(1.-a)*(1.-smoothstep(.50,.80,g)*.46);' +
      'vec2 m=(v-vec2(.865,.625))/vec2(.21,.25);a=1.-(1.-a)*(1.-P.y*exp(-dot(m,m)*1.1));gl_FragColor=vec4(vec3(.018,.008,.05)*a*(1.-P.x),1.-(1.-a)*(1.-P.x));}'
  };
  // 龍と少女の立体（67_title_dragon.js・67_title_lady.js）。a = 場所、b = 面の向き、c = 種類・u・v・光り。B = 描く範囲
  var MVS = 'precision highp float;attribute vec3 a,b;attribute vec4 c;uniform vec4 B;varying vec3 N,W;varying vec4 K;void main(){float w=(1500.-a.z)/1500.;N=b;W=a;K=c;gl_Position=vec4(((vec2(600.,250.)-B.xy)*w+vec2(a.x,-a.y))*2./B.zw-w,1.00837*w-.1004,w);}';
  // 月を背にした影。ふちだけが月の光で光り、内がわは、ほとんど闇。薄い膜は、向こうの月が赤く透ける。F = 遠さのかすみ・紅い月のうしろに隠れるか・月の光の強さ・時計、C = 照らす月の場所と、色（0 紅〜1 蒼）、G = 描く範囲と 1 画素の大きさ
  var MFS = 'precision highp float;varying vec3 N,W;varying vec4 K;uniform vec4 F,C,G;\n' + MOON +
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n' +
    'void main(){vec2 q=G.xy+gl_FragCoord.xy*G.zw;if(F.y>.5&&distance(q,vec3(RED).xy)<vec3(RED).z)discard;' +
    'vec3 V=normalize(vec3(-W.xy,1500.-W.z)),n=normalize(N),m=moon(q)*F.z,tone=mix(vec3(1.,.17,.25),vec3(.22,.58,1.),C.w);float f=dot(n,V);if(f<0.){n=-n;f=-f;}' +
    'vec2 d=C.xy-q;d=vec2(d.x,-d.y)/max(50.,length(d));float si=.5+.5*dot(n.xy,d),e=(1.-f)*(1.-.45*smoothstep(.86,1.,1.-f)),rim;vec4 o;' +
    'if(K.x<.5||(K.x>1.5&&K.x<2.5)){float sc=1.;if(K.x<.5){vec2 g=vec2(K.y*1.3,K.z*7.);g.x+=.5*mod(floor(g.y),2.);vec2 h=fract(g)-.5;sc=mix(.70+.55*smoothstep(.52,.08,length(h*vec2(1.,.8))),1.,step(55.,abs(K.y))*.8);}' +      // うろこ
      'rim=pow(e,2.6)*(.25+1.1*si*si)*sc;vec3 c=vec3(.020,.006,.032)+vec3(.10,.03,.20)*max(0.,-n.y*.8+n.z*.15)*.35*sc+tone*rim*(.35+.65*max(m.r,m.b))*1.05;if(K.x>1.5)c+=tone*(.05+.30*rim)+vec3(.02);o=vec4(c,1.);}' +
    'else if(K.x<1.5){float vn=abs(sin(K.y*9.42+sin(K.z*7.)*.7)),fi=smoothstep(.0,.22,vn),v2=smoothstep(.0,.35,abs(sin(K.z*13.+K.y*6.+sin(K.y*11.)*.8)));float th=mix(.62,1.,fi)*mix(.86,1.,v2)*(.55+.45*f);' +      // 膜: 血のすじ
      'vec3 c=vec3(m.r+m.b*.22,m.g*.30+m.r*.02,m.b*.42)*th*.36+vec3(.030,.004,.030);c+=m*pow(e,3.)*.20;o=vec4(c*.95,.95);}' +
    'else if(K.x<3.5){float a=clamp(K.w,0.,1.5);o=vec4(mix(vec3(1.,.10,.30),vec3(1.,.80,.90),a*.7)*a,min(1.,a));}' +
    'else if(K.x<4.5){rim=pow(e,2.2)*(.2+1.1*si*si);vec3 c=vec3(.006,.012,.046)+tone*rim*(.35+.65*max(m.r,m.b))*.95+m*K.w*(.02+.20*K.z*K.z)*(.5+.5*f);o=vec4(c,1.);}' +      // 布
    'else if(K.x<5.5){float al=1.-.45*smoothstep(.45,1.,K.y);rim=pow(e,2.4)*(.15+.85*si);vec3 c=vec3(.006,.012,.046)+mix(tone,vec3(.36,1.,.42),K.w)*(rim*.55+.16*K.w*smoothstep(.04,.3,K.y))*(.35+.65*max(m.r,m.b))+m*.10*K.y;o=vec4(c*al,al);}' +      // 髪
    'else if(K.x>9.5){float s=K.z*2.-1.,a=K.w*(1.-s*s);o=vec4(mix(vec3(.14,.48,1.),vec3(.80,.95,1.),exp(-s*s*7.)*K.y)*a*1.15,a*.30);}' +      // 体をめぐる光の帯
    'else if(K.x>8.5){o=vec4(vec3(.42,1.,.50)*(1.+K.w*.6)*K.w,min(1.,K.w));}' +      // 少女の目
    'else if(K.x>7.5){vec2 p=vec2(K.y,1.-K.z)*2.-1.;float r=length(p),an=atan(p.y,p.x)/6.2832,c=smoothstep(.385,.355,r)*smoothstep(.300,.345,length(p-vec2(.155,-.078))),w=F.w*.25;' +      // 手の上の三日月と、回る陣（二重の輪・星の形・月の満ち欠けの点）
      'vec2 g=abs(mat2(cos(w),sin(w),-sin(w),cos(w))*p),h=abs(mat2(cos(w+.7854),sin(w+.7854),-sin(w+.7854),cos(w+.7854))*p);float q1=abs(max(g.x,g.y)-.57),q2=abs(max(h.x,h.y)-.57),k=fract(an*12.-F.w*.05)-.5;' +
      'float a=c*1.5+smoothstep(.034,0.,abs(r-.83))*(.45+.55*smoothstep(.3,.9,fract(an*3.-F.w*.12)))+smoothstep(.040,0.,abs(r-.94))*step(.5,fract(an*48.+F.w*.2))*.6+smoothstep(.026,0.,abs(r-.52))*.55+(smoothstep(.030,0.,q1)+smoothstep(.030,0.,q2))*step(r,.82)*step(.50,r)*.55' +
      '+smoothstep(.052,.030,length(vec2(k*r*.5236,r-.885)))*.9+exp(-r*r*5.)*.20*step(r,.98);a*=K.w;o=vec4(mix(vec3(.20,.62,1.),vec3(.86,.96,1.),c)*a,c*K.w*.8);}' +
    'else if(K.x>6.5){o=vec4(mix(vec3(.62,.42,1.),vec3(.42,.86,1.),K.y)*K.w*.95,K.w*.35);}' +      // 花びら
    'else{vec2 p=vec2(K.y,K.z)*2.-1.;float r=length(p),an=atan(p.y,p.x),a=smoothstep(.06,0.,abs(r-.88))+smoothstep(.05,0.,abs(r-.60))*.8+smoothstep(.10,0.,abs(sin(an*4.)))*step(.30,r)*step(r,.88)*.55+exp(-r*r*16.)*1.6;a*=K.w*step(r,.96);o=vec4(mix(vec3(1.,.12,.42),vec3(1.,.8,.92),exp(-r*r*10.))*a,0.);}' +      // 胸の魔法陣
    'vec3 far=mix(m*.30+vec3(.05,.01,.07),vec3(.02,.01,.06),.35);o.rgb=mix(o.rgb,far*o.a,F.x);gl_FragColor=o;}';
  // 火の粉と光の粒。b.x = 種類（0 城と桜島から昇る火の粉、1 紅のまわりの紅いかけら、2 蒼のまわりの蒼いかけら、3 手前のぼけた光）
  var PVS = 'precision highp float;attribute vec4 a;attribute vec2 b;uniform vec4 P,X;varying vec4 c;varying float s;\n' +
    'void main(){float k=b.x,lf=mix(6.,13.,a.w),t=P.x/lf+a.z,u=fract(t),n=floor(t),r=fract(a.x+n*.6180),q=fract(a.y+n*.3819);vec2 p;float z=2.,al=sin(3.1416*u);vec3 l;\n' +
    'if(k<.5){p=vec2(960.+r*1040.-u*(120.+q*160.)+sin(u*11.+a.y*40.)*16.,1040.-u*(420.+q*620.));z=2.2+q*4.4;l=mix(vec3(1.,.30,.10),vec3(1.,.62,.26),a.y);al*=.55+.45*sin(P.x*(5.+a.x*9.)+a.y*50.);}\n' +
    'else if(k<1.5){p=vec2(-40.+r*560.+u*(150.+q*130.)+sin(u*8.+a.x*30.)*22.,1060.-q*300.-u*(430.+r*330.));z=2.6+q*5.2;l=mix(vec3(1.,.16,.30),vec3(1.,.45,.62),a.y);al*=.8;}\n' +
    'else if(k<2.5){p=vec2(560.+r*560.+u*(120.+q*150.),1050.-q*340.-u*(330.+r*320.)+sin(u*7.+a.x*30.)*20.);z=2.4+q*5.;l=mix(vec3(.16,.52,1.),vec3(.50,.90,1.),a.y);al*=.8;}\n' +
    'else{p=vec2(-80.+r*2080.-u*220.,1130.-u*(560.+q*760.)+sin(u*5.+a.x*30.)*40.);z=26.+q*58.;l=mix(vec3(1.,.22,.42),vec3(.20,.50,1.),smoothstep(.36,.62,p.x/1920.+(a.y-.5)*.5));al*=.15;}\n' +
    'p=p*X.x+X.yz;c=vec4(l,al*P.z);s=k;gl_Position=vec4(p.x/960.-1.,1.-p.y/540.,0.,1.);gl_PointSize=max(1.5,z*P.y*X.x);}';
  var PFS = 'precision highp float;varying vec4 c;varying float s;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),g=s>2.5?smoothstep(1.,.82,r)*(.62+.38*r):pow(max(0.,1.-r),1.6);vec3 l=s>2.5?c.rgb:mix(c.rgb,vec3(1.),smoothstep(.45,1.,g)*.7);gl_FragColor=vec4(l*g*c.a,0.);}';

  // ---------------------------------------------------------------- GPU
  var cv = null, gl = null, two = false, par = null, pr = {}, tx = {}, buf = null, pts = null, steps = null, mode = 0, W = 0, H = 0, lost = false;      // mode: 0 = まだ、1 = GL、2 = 焼いた 1 枚
  var KIND = [[0, 84], [1, 26], [2, 26], [3, 16]], total = 0;
  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  function program(key, vs, fs) {      // できたかどうかは、使うときに見る（ここで待つと、画面が止まる）
    var p = gl.createProgram(), a = shader(gl.VERTEX_SHADER, vs), b = shader(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.bindAttribLocation(p, 2, 'c'); gl.linkProgram(p); pr[key] = { p: p, u: {}, a: a, b: b };
  }
  function linked(key) {
    var q = pr[key]; if (gl.getProgramParameter(q.p, gl.LINK_STATUS)) return true;
    if (window.console) console.warn('title scene: ' + key + '\n' + gl.getShaderInfoLog(q.a) + gl.getShaderInfoLog(q.b) + gl.getProgramInfoLog(q.p)); return false;
  }
  function texture(key, src, map, mip) {
    var t = tx[key] = gl.createTexture(), im = window.HTMLImageElement && src instanceof HTMLImageElement;
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !map); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, im || map ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (mip && two) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip && two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  }
  // 龍と少女の影: 立体を裏の絵に描く（WebGL2 なら、ふちをなめらかにして）。そこから、月の光がどれだけ さえぎられるかを、小さな絵に数える
  var cast = null, WHO = ['MoonDragon', 'MoonLady'];
  function target(w, h) {      // 裏の絵。大きさは 2 の何乗か（WebGL1 でも、縮めた絵を作れるように）
    var t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, f: f, w: w, h: h };
  }
  function depth(f, w, h, n) {      // 奥行きの表（と、WebGL2 なら、ふちをなめらかにする 4 倍の絵）
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); var d = gl.createRenderbuffer(), c;
    if (n) { c = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); }
    gl.bindRenderbuffer(gl.RENDERBUFFER, d); if (n) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  }
  function stage() {
    var w = 1024, h = 512, n = two ? Math.min(4, gl.getParameter(gl.MAX_SAMPLES)) : 0, c = { view: target(w, h), ray: target(256, 128), msaa: null, who: [] }, ok;
    if (n > 1) { c.msaa = gl.createFramebuffer(); ok = depth(c.msaa, w, h, n); } else ok = depth(c.view.f, w, h, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); tx.shadow = c.view.t; tx.ray = c.ray.t; if (ok) cast = c;      // できなければ、影なしで続ける
  }
  function body(i) {      // 立体の形（どの点を結ぶか）は、始めに 1 度だけ送る
    var k = WHO[i], m = R[k], S, b; if (!cast || !m) return; S = m.pose(0); b = { m: m, v: gl.createBuffer(), i: gl.createBuffer(), n: S.solid.length, f: S.film.length };
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(S.solid.concat(S.film)), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, b.v); gl.bufferData(gl.ARRAY_BUFFER, S.v.byteLength, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, buf); cast.who.push(b);
  }
  function begin() {      // 送る順。1 つずつ
    var L = [function () {
      cv = R.mk(16, 9); lost = false; cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (cv === e.target) { lost = true; mode = 2; } });
      var o = { alpha: false, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: !R.Scene.force };      // GPU の無い端末では、焼いた 1 枚のほうが軽い（force = 確認用）
      gl = cv.getContext('webgl2', o); two = !!gl; if (!gl) gl = cv.getContext('webgl', o); if (!gl) return false; par = gl.getExtension('KHR_parallel_shader_compile');
      var d = two ? '#define LOD\n' : '';
      Object.keys(FS).forEach(function (k) { program(k, VS, d + HEAD + FS[k]); }); program('city', VS, d + '#define CITY\n' + HEAD + FS.wave); program('dust', PVS, PFS); program('mesh', MVS, MFS);
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      var v = [], n = 0; total = 0; KIND.forEach(function (q) { for (var i = 0; i < q[1]; i++, n++) v.push(fhash(n * 5 + 1), fhash(n * 5 + 2), fhash(n * 5 + 3), fhash(n * 5 + 4), q[0], 0); total += q[1]; });
      pts = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pts); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    }];
    COL.forEach(function (k) { L.push(function () { texture(k, pic[k], false, k === 'sky' || k === 'city'); }); });
    MAP.forEach(function (k) { L.push(function () { texture(k, pic[k], true, k === 'skyMap'); }); });
    L.push(stage); WHO.forEach(function (k, i) { L.push(body.bind(null, i)); });
    Object.keys(FS).concat('city', 'dust', 'mesh').forEach(function (k) { var f = function () { return linked(k); }; f.busy = function () { return par && !gl.getProgramParameter(pr[k].p, par.COMPLETION_STATUS_KHR); }; L.push(f); });
    return L;
  }
  function prepare(all) {
    if (mode || !A) return !!mode; load(); if (left > 0) return false;
    steps = steps || begin();
    do {
      if (!all && steps[0].busy && steps[0].busy()) return false;      // まだ裏で組み立てている。起動のロゴを止めないように、つぎのコマで見なおす
      var ok = false; try { ok = steps.shift()() !== false && !lost && !(gl && gl.isContextLost()); } catch (e) { if (window.console) console.warn('title scene', e); }
      if (!ok) { drop(); mode = 2; return true; }
    } while (all && steps.length);
    if (!steps.length) { steps = null; mode = 1; } return !!mode;
  }
  function drop() {
    var c = cv, x = gl; cv = gl = steps = buf = pts = cast = null; pr = {}; tx = {}; W = H = 0;
    if (x && !x.isContextLost()) { var e = x.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } if (c) c.width = c.height = 1;
  }
  function release() { if (mode === 1 || steps) { drop(); mode = 0; } baked = ink = null; }

  // ---------------------------------------------------------------- 描く
  var cur = null, view = { x: 0, y: 0, s: 1 };
  function use(k) { cur = pr[k]; gl.useProgram(cur.p); }
  function U(n, a, b, c, d) { var l = cur.u[n]; if (l === undefined) l = cur.u[n] = gl.getUniformLocation(cur.p, n); if (l) gl.uniform4f(l, a, b, c, d); }
  function bind(n, unit, key) { var l = cur.u[n]; if (l === undefined) l = cur.u[n] = gl.getUniformLocation(cur.p, n); if (!l) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx[key]); gl.uniform1i(l, unit); }
  function place(k, o) {      // その層の大きさと、ずれ
    var d = DEEP[k], s = d[2] * (1 + (d[1] - 1) * (1 - o.zoom) * (o.z === undefined ? 1 : o.z)); return { s: s, x: VP.x * (1 - s) + view.x * d[0], y: VP.y * (1 - s) + view.y * d[0] };
  }
  function quad(x, y, w, h, q) { U('uR', x, y, w, h); U('uX', q.s, q.x, q.y, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  // 影を、裏の絵に描く。b = 拍
  function shadows(b, t) {
    var c = cast, L = gl.FLOAT; gl.bindFramebuffer(gl.FRAMEBUFFER, c.msaa || c.view.f); gl.viewport(0, 0, c.view.w, c.view.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); use('mesh'); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); U('B', AIR.x, AIR.y, AIR.w, AIR.h); U('G', AIR.x, AIR.y, AIR.w / c.view.w, AIR.h / c.view.h);
    c.who.forEach(function (q) { var S = q.m.pose(b); gl.bindBuffer(gl.ARRAY_BUFFER, q.v); gl.bufferSubData(gl.ARRAY_BUFFER, 0, S.v); });
    [0, 1].forEach(function (film) {      // 先に、向こうの見えない所を全部。つぎに、うすい膜
      if (film) { gl.enable(gl.BLEND); gl.depthMask(false); } else gl.disable(gl.BLEND);
      c.who.forEach(function (q) {
        var m = q.m, l = m.light; if (l.off || (film && !q.f)) return; gl.bindBuffer(gl.ARRAY_BUFFER, q.v); gl.vertexAttribPointer(0, 3, L, false, 40, 0); gl.vertexAttribPointer(1, 3, L, false, 40, 12); gl.vertexAttribPointer(2, 4, L, false, 40, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i);
        U('F', l.haze, l.hide, l.k, (t / 60) % 3600); U('C', l.x, l.y, 0, l.blue); gl.drawElements(gl.TRIANGLES, film ? q.f : q.n, gl.UNSIGNED_SHORT, film ? q.n * 2 : 0);
      });
    });
    gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(1); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(0, 2, L, false, 0, 0);
    if (c.msaa) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, c.msaa); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, c.view.f); gl.blitFramebuffer(0, 0, c.view.w, c.view.h, 0, 0, c.view.w, c.view.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.view.t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, c.ray.f); gl.viewport(0, 0, c.ray.w, c.ray.h); use('ray'); bind('T', 0, 'shadow'); U('P', AIR.x, AIR.y, AIR.w, AIR.h); U('Q', HAZE.x, HAZE.y, HAZE.w, HAZE.h); U('uR', 0, 1080, 1920, -1080); U('uX', 1, 0, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  var FLASH = 660;      // 桜島の稲妻は、11 秒ごとの 1 そろい（2〜3 回、つづけて光る）
  function bolt(t) { var c = Math.floor(t / FLASH), u = t - c * FLASH - 60 - fhash(c * 7) * 380, a = 0; if (u < 0 || u > 60) return null; [[0, 1], [9, 0.55], [22 + Math.floor(fhash(c * 7 + 2) * 9), 0.85]].forEach(function (q) { var k = u - q[0]; if (k >= 0) a = Math.max(a, q[1] * Math.exp(-k * 0.2)); }); return { a: a, c: c, x: 1590 + fhash(c * 7 + 3) * 150, y: 250 + fhash(c * 7 + 4) * 130, u: u }; }
  function render(w, h, t, o) {
    var s = t / 60, sc = w / 1920, q, b = bolt(t), beat = o.beat || 0, a, i;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (cast && !(o.dark >= 1)) shadows(o.song || 0, t);
    gl.viewport(0, 0, w, h);
    if (o.dark >= 1) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); dust(t, sc, { s: 1, x: 0, y: 0 }, 0, total); return; }      // 暗やみの中の火の粉だけ
    gl.disable(gl.BLEND);
    use('sky'); bind('T', 0, 'sky'); bind('M', 1, 'skyMap'); var f0 = (s / 7.5) % 1, f1 = (f0 + 0.5) % 1;
    U('P', f0, f1, Math.abs(f0 * 2 - 1), 36); U('Q', s % 3600, (s * 1.15) % (PI * 20), (s * 1.9) % (PI * 20), b ? b.a : 0); U('S', b ? b.x : 0, b ? b.y : 0, 170, 0);
    quad(0, 0, 1920, 1080, place('sky', o));
    gl.enable(gl.BLEND);
    [['blue', BLUE, [0.16, 0.44, 1], -1], ['red', RED, [1, 0.16, 0.27], 1]].forEach(function (m) {      // 紅い月は右回り、青い月は左回り。約 150 秒で 1 回転。光の脈打ちは、逆の拍子
      var B = m[1], C = m[2], up = cast && m[3] < 0 ? R.MoonLady.lit.hand[3] : 0, pu = 0.5 + 0.5 * m[3] * Math.sin(s * 1.8) + 1.6 * up, an = -m[3] * s * PI * 2 / 150; q = place(m[0], o);      // up = 三日月がともると、青い月が明るむ
      use('halo'); U('P', 0.36, 0.30 + 0.09 * pu, 0, 0); U('S', C[0], C[1], C[2], 0); quad(B.x - B.r / 0.38, B.y - B.r / 0.38, B.r * 2 / 0.38, B.r * 2 / 0.38, q);
      use('moon'); bind('T', 0, m[0]); U('P', Math.cos(an), Math.sin(an), 2.4 / (B.r * sc * q.s), m[3]); U('Q', s % 3600, pu, 0, 0); U('S', C[0], C[1], C[2], 0); quad(B.x - B.r, B.y - B.r, B.r * 2, B.r * 2, q);
    });
    if (cast) {      // 月の前の、龍と少女。その上から、影のあいだをぬけてくる光のすじ
      q = place('shadow', o); a = R.MoonDragon.lit; i = R.MoonLady.lit;
      use('halo'); [[500, 150, 270, 0.26 + 0.30 * a.mouth[3], 1, 0.22, 0.24], [796, 150, 230, 0.34 + 0.20 * i.hand[3], 0.30, 0.62, 1]].forEach(function (p) { U('P', 0.05, p[3], 0, 0); U('S', p[4], p[5], p[6], 0); quad(p[0] - p[2], p[1] - p[2], p[2] * 2, p[2] * 2, q); });      // 影の輪郭が立つように、後ろを明るく
      use('shadow'); bind('T', 0, 'shadow'); U('P', AIR.x, AIR.y, AIR.w, AIR.h); U('Q', 1, 0, 0, 0); quad(AIR.x, AIR.y, AIR.w, AIR.h, q);
      use('haze'); bind('T', 0, 'ray'); bind('M', 1, 'shadow'); U('G', AIR.x, AIR.y, AIR.w, AIR.h); U('P', 0.42, 0.62, 1.1 * i.hand[3], 0); U('Q', HAZE.x, HAZE.y, HAZE.w, HAZE.h); b = R.MoonDragon.roar(o.song || 0); if (!(b[3] > 0.01)) { b = R.MoonLady.wave(o.song || 0); b[3] = -b[3]; } U('S', b[0], b[1], b[2], b[3]); quad(HAZE.x, HAZE.y, HAZE.w, HAZE.h, q);
      use('halo'); [[a.eye[0], 20, 0.9, 1, 0.30, 0.42, 1], [a.eye[1], 20, 0.9, 1, 0.30, 0.42, 1], [a.core, 92, 0.55, 1, 0.20, 0.50, 1], [a.mouth, 110, 0.6, 1, 0.30, 0.34, 1], [i.eye[0], 11, 0.35, 0.36, 1, 0.50], [i.eye[1], 11, 0.35, 0.36, 1, 0.50], [i.hand, 190, 0.34, 0.24, 0.62, 1]].forEach(function (p) {      // 目・胸・口のまわりへ、にじむ光
        var k = p[0][3], z = R.Mesh.seen(p[0]), e = p[1] * z[2]; if (!(k > 0.02) || (p[6] && (R.MoonDragon.light.off || R.MoonDragon.light.hide))) return; U('P', 0.04, p[2] * k, 0, 0); U('S', p[3], p[4], p[5], 0); quad(z[0] - e, z[1] - e, e * 2, e * 2, q);
      });
    }
    var gu = 0.9 * Math.max(0, Math.sin(s * 0.37)) + 0.25, amp = A.amp * (1 + (cast ? 0.36 * Math.min(1.3, R.MoonDragon.gust((o.song || 0) - 0.4)) : 0)), li = 0.20 + 0.34 * beat;
    q = place('city', o); use('city'); bind('T', 0, 'city'); bind('M', 1, 'cityMap'); a = A.city[0]; wind(s, gu); U('Q', a[2], a[3], A.amp, s % 3600); U('S', RING.x - a[0], RING.y - a[1], 0, 0); quad(a[0], a[1], a[2], a[3], q);
    use('ring'); U('P', s % 3600, beat, o.ring === undefined ? 0.9 : o.ring, (o.star || 0) % 4); i = RING.r * 1.55; quad(RING.x - i, RING.y - i, i * 2, i * 2, q);
    dust(t, sc, place('city', o), 0, KIND[0][1]);
    [['kurenai', [470, 540, 542, 190], 62, 0], ['aoi', [846, 884, 132, 1086], 17, 260]].forEach(function (m) {      // 刃の線 = 紅の大鎌、蒼の刀（画面の上の場所）
      a = A[m[0]][0]; q = place(m[0], o); use('wave'); bind('T', 0, m[0]); bind('M', 1, m[0] + 'Map'); wind(s + (m[0] === 'aoi' ? 1.7 : 0), gu);
      var br = 1 + 0.0016 * Math.sin(s * 1.5 + (m[0] === 'aoi' ? 2 : 0)), G = m[1], gt = ((t + m[3]) % 520) / 70 - 0.3;      // 息: 足もとを動かさずに、ほんの少しのびる
      U('Q', a[2], a[3], amp, s % 3600); U('S', RING.x - a[0], RING.y - a[1], li, 330); U('G', G[0] - a[0], G[1] - a[1], G[2] - a[0], G[3] - a[1]); U('H', gt, m[2], 34, gt < 1.3 ? 0.85 : 0);
      quad(a[0], a[1] + a[3] * (1 - br), a[2], a[3] * br, q);
      dust(t, sc, q, m[0] === 'kurenai' ? KIND[0][1] : KIND[0][1] + KIND[1][1], m[0] === 'kurenai' ? KIND[1][1] : KIND[2][1]);
    });
    dust(t, sc, place('front', o), total - KIND[3][1], KIND[3][1]);
    use('shade'); U('P', o.dark || 0, 0.52, 0, 0); quad(0, 0, 1920, 1080, { s: 1, x: 0, y: 0 });
  }
  function wind(s, gu) { U('P', (s * 1.12) % (PI * 20), (s * 1.86) % (PI * 20), (s / 9.5) % 1, gu); }
  function dust(t, sc, q, from, n) {
    use('dust'); gl.bindBuffer(gl.ARRAY_BUFFER, pts); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
    U('P', (t / 60) % 3600, sc, 1, 0); U('X', q.s, q.x, q.y, 0); gl.drawArrays(gl.POINTS, from, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  // 焼いた 1 枚（WebGL が使えないとき）
  var baked = null, ink = null, inkAt = -9;
  function bake() {      // 奥（空と月）と、手前（街と二人）の 2 枚。あいだに、龍と少女の影をはさむ
    return [['sky', 'blue', 'red'], ['city', 'kurenai', 'aoi']].map(function (L, i) {
      var c = R.mk(1920, 1080), g = c.getContext('2d'), b; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; L.forEach(function (k) { b = A[k][0]; g.drawImage(pic[k], b[0], b[1], b[2], b[3]); }); if (!i) return c;
      b = g.createLinearGradient(0, 896, 0, 1080); b.addColorStop(0, 'rgba(5,2,13,0)'); b.addColorStop(1, 'rgba(5,2,13,.72)'); g.fillStyle = b; g.fillRect(0, 896, 1920, 184);
      b = g.createRadialGradient(1660, 675, 0, 1660, 675, 430); b.addColorStop(0, 'rgba(5,2,13,.5)'); b.addColorStop(1, 'rgba(5,2,13,0)'); g.fillStyle = b; g.fillRect(1200, 240, 720, 840); return c;
    });
  }
  function trace(t, b) {      // 同じ立体を、2D で塗る。組み立てなおすのは 2 コマに 1 回
    if (ink && t - inkAt < 2 && t >= inkAt) return ink; inkAt = t; ink = ink || R.mk(AIR.w, AIR.h); var g = ink.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, AIR.w, AIR.h); g.translate(-AIR.x, -AIR.y);
    WHO.forEach(function (k) { var m = R[k], S; if (!m) return; S = m.pose(b); g.fillStyle = m.light.blue ? 'rgba(6,16,58,.9)' : 'rgba(66,6,26,.92)'; S.trace(g, S.film, true); g.fillStyle = m.light.blue ? '#040a26' : '#090310'; S.trace(g, S.solid); }); return ink;
  }
  function shine(g) {      // 影の、光る所: 龍の目・胸・口と、少女の手の三日月
    var a = R.MoonDragon.lit, h = R.MoonLady.lit.hand, L = R.MoonDragon.light, th = -0.466, z, r; g.save(); g.globalCompositeOperation = 'lighter';
    [[a.eye[0], 16, '255,90,120', 1], [a.eye[1], 16, '255,90,120', 1], [a.core, 60, '255,50,120', 0.6], [a.mouth, 90, '255,90,80', 0.8], [h, 150, '70,160,255', 0.5]].forEach(function (p) {
      var k = Math.min(1, p[0][3] * p[3]), q; if (!(k > 0.02) || (p[0] !== h && (L.off || L.hide))) return; z = R.Mesh.seen(p[0]); r = p[1] * z[2];
      q = g.createRadialGradient(z[0], z[1], 0, z[0], z[1], r); q.addColorStop(0, 'rgba(' + p[2] + ',' + k.toFixed(3) + ')'); q.addColorStop(0.4, 'rgba(' + p[2] + ',' + (k * 0.3).toFixed(3) + ')'); q.addColorStop(1, 'rgba(' + p[2] + ',0)'); g.fillStyle = q; g.fillRect(z[0] - r, z[1] - r, r * 2, r * 2);
    });
    if (h[3] > 0.02) {
      z = R.Mesh.seen(h); r = 42 * (0.45 + 0.55 * h[3]) * z[2]; g.globalAlpha = Math.min(1, h[3]); g.strokeStyle = '#7cc4ff'; g.lineWidth = 1.5; g.beginPath(); [0.52, 0.83, 0.94].forEach(function (k) { g.moveTo(z[0] + r * k, z[1]); g.arc(z[0], z[1], r * k, 0, PI * 2); }); g.stroke();
      g.fillStyle = '#e8f6ff'; g.beginPath(); g.arc(z[0], z[1], r * 0.37, th + 1.056, th - 1.056 + PI * 2); g.arc(z[0] + r * 0.155, z[1] - r * 0.078, r * 0.322, th - 1.599, th + 1.599, true); g.fill();
    }
    g.restore();
  }
  function flat(g, t, o) {
    baked = baked || bake(); var s = 1 + 0.12 * (1 - o.zoom) * (o.z === undefined ? 1 : o.z), i;
    g.save(); g.imageSmoothingEnabled = true; g.translate(VP.x * (1 - s), VP.y * (1 - s)); g.scale(s, s); g.drawImage(baked[0], 0, 0); if (R.Mesh) { g.drawImage(trace(t, o.song || 0), AIR.x, AIR.y); shine(g); } g.drawImage(baked[1], 0, 0);
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 46; i++) { var lf = 360 + fhash(i * 5) * 420, tt = t / lf + fhash(i * 5 + 1), u = tt % 1, r = fhash(i * 5 + 2 + Math.floor(tt) * 131), z = 2 + fhash(i * 5 + 3) * 4; g.globalAlpha = Math.sin(PI * u) * 0.8; g.fillStyle = r < 0.3 ? '#ff4a70' : r < 0.5 ? '#4aa8ff' : '#ff9a4a'; g.beginPath(); g.arc(r * 1960 - u * 130, 1050 - u * (420 + z * 90), z, 0, PI * 2); g.fill(); }
    g.restore(); if (o.dark) { g.fillStyle = 'rgba(5,2,13,' + o.dark + ')'; g.fillRect(0, 0, 1920, 1080); }
  }

  // 稲妻の線（噴煙の中。2D で上から重ねる）
  function strike(g, t, o) {
    var b = bolt(t); if (!b || b.a < 0.06 || o.zoom < 1) return; var i, k, x = b.x, y = b.y - 70, n = b.c * 97, L = [[x, y]];
    for (i = 0; i < 11; i++) { x += (fhash(n + i) - 0.52) * 44; y += 10 + fhash(n + i + 40) * 15; L.push([x, y]); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
    [['rgba(190,120,255,', 9, 0.20], ['rgba(225,190,255,', 3.4, 0.55], ['rgba(255,255,255,', 1.4, 0.95]].forEach(function (q) {
      g.strokeStyle = q[0] + (q[2] * b.a).toFixed(3) + ')'; g.lineWidth = q[1]; g.beginPath(); L.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      for (k = 3; k < 9; k += 3) { var bx = L[k][0], by = L[k][1], d = fhash(n + k * 9) < 0.5 ? -1 : 1; g.moveTo(bx, by); for (i = 0; i < 3; i++) { bx += d * (10 + fhash(n + k * 5 + i) * 18); by += 4 + fhash(n + k * 7 + i) * 14; g.lineTo(bx, by); } } g.stroke();
    });
    g.restore();
  }

  // 重い端末では、裏の画面を細かくしすぎない。90 コマ（遅ければ 2.4 秒）ずつ見て、間のまん中の値が 22 ms をこえたら 1 段下げる。いちばん粗くしても間に合わなければ、焼いた 1 枚にする。
  // 画素を減らしても間が変わらないのは、画面のほうが毎秒 30 コマに止められているとき（省電力など）。そのときは、元の細かさへ戻して、そのままにする
  var tier = 0, SIZE = [1, 0.75, 0.55], clock = 0, spans = [], spent = 0, first = 0, fixed = false;
  function pace() {
    var n = window.performance ? performance.now() : 0, d = n - clock, m; clock = n; if (fixed || R.Scene.force) return;
    if (d <= 0 || d > 1500) { spans = []; spent = 0; return; }      // 画面が隠れていた
    spans.push(d); spent += d; if (spans.length < 90 && spent < 2400) return;
    spans.sort(function (a, b) { return a - b; }); m = spans[spans.length >> 1]; spans = []; spent = 0; if (!tier) first = m;
    if (m <= 22) return;
    if (m > 90) { drop(); mode = 2; } else if (tier < 2) tier++; else if (m > first * 0.88 && m < 40) { tier = 0; fixed = true; } else if (m > 30) { drop(); mode = 2; }
  }
  var ptr = { x: 0, y: 0 };
  window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { ptr.x = e.clientX / window.innerWidth * 2 - 1; ptr.y = e.clientY / window.innerHeight * 2 - 1; } }, { passive: true });
  function draw(g, t, o) {
    if (!prepare(true)) return false;
    if (o.still) view.x = view.y = 0; else { view.x += (-ptr.x * 7 + Math.sin(t * 0.0021) * 4 - view.x) * 0.05; view.y += (-ptr.y * 4 + Math.sin(t * 0.0029) * 2.5 - view.y) * 0.05; }      // 奥行き: ゆっくりただよい、マウスのほうへ少しのぞきこむ
    if (mode === 1) pace();
    if (mode === 1) {
      var w = Math.round(Math.min(1920, g.canvas.width) * SIZE[tier] / 16) * 16, h = w * 9 / 16;
      try { render(w, h, t, o); } catch (e) { drop(); mode = 2; if (window.console) console.warn('title scene', e); }
      if (lost || (gl && gl.isContextLost())) { drop(); mode = 2; }
    }
    if (mode === 1) {
      g.imageSmoothingEnabled = true; g.drawImage(cv, 0, 0, 1920, 1080);
      if (o.burn > 0.02) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = o.burn; g.drawImage(cv, 0, 0, 1920, 1080); g.restore(); }      // 強い光: 明るい所から白くとぶ
    } else flat(g, t, o);
    strike(g, t, o); return true;
  }
  R.Scene = { load: load, prepare: prepare, ready: function () { return !A || !!mode || (left === 0 && prepare(true)); }, draw: draw, release: release, force: false, drift: function (k) { return mode === 1 ? [view.x * DEEP[k][0], view.y * DEEP[k][0]] : [0, 0]; }, state: function () { return { mode: mode, left: left, tier: tier, two: two, w: cv ? cv.width : 0 }; } };
  if (document.readyState === 'complete') load(); else window.addEventListener('load', load);
})();
