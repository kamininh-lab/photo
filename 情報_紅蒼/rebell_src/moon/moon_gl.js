// 志布志「紅い月へ」: 3D を描く土台（WebGL2 を自前で。外の部品は使わない）。
//   1 コマの流れ: 影の地図 → 立体（まとめ描き）→ 空・月・地球 → 海 → 光るもの（盾・光線・粒）→ 光のにじみ → 色の仕上げ
//   G.put(mesh, 向き, 場所, 大きさ, {色…}) / G.spr(...) 粒 / G.strk(...) 光線 を毎コマよんで、G.render(E) で描く
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, G = M.gl = { scale: 1, q: 2, ok: false, stat: {}, org: [0, 0, 0] }, gl = null, cv = null, FMT, FT, FF;
  var C0 = `#version 300 es
precision highp float; precision highp int; precision highp samplerCube; precision highp sampler2DShadow;
`;
  var COM = `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
  // 三角形 1 枚で画面全体
  var FULL = C0 + 'out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); vU=p; gl_Position=vec4(p*2.-1.,1.,1.); }';
  var INST = 'layout(location=4) in vec4 i0; layout(location=5) in vec4 i1; layout(location=6) in vec4 i2; layout(location=7) in vec4 iT; layout(location=8) in vec4 iF;\n';
  var BEND = 'uniform vec4 uBend; vec3 bend(vec3 w){ float d=max(w.z-uBend.z,0.); d=d*d/(1.+d*uBend.w); w.xy+=uBend.xy*d; return w; }\n';      // 奥ほど曲げて見せる（道のカーブ）

  var VS_MESH = C0 + `layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aM;
` + INST + BEND + `uniform mat4 uVP;
out vec3 vW; out vec3 vB; out vec3 vN; out vec3 vO; out vec3 vON; out vec4 vC; out vec3 vT; flat out vec4 vM; flat out vec4 vF; flat out float vE; flat out float vS;
void main(){ vec4 p=vec4(aP,1.); vS=length(vec3(i0.x,i1.x,i2.x)); vW=vec3(dot(i0,p),dot(i1,p),dot(i2,p)); vN=vec3(dot(i0.xyz,aN.xyz),dot(i1.xyz,aN.xyz),dot(i2.xyz,aN.xyz)); vO=aP; vON=aN.xyz; vC=aC; vM=vec4(aM.xyz/255.,aM.w); vT=iT.xyz; vE=iT.w; vF=iF; vB=bend(vW); gl_Position=uVP*vec4(vB,1.); }`;

  var FS_MESH = C0 + COM + `in vec3 vW; in vec3 vB; in vec3 vN; in vec3 vO; in vec3 vON; in vec4 vC; in vec3 vT; flat in vec4 vM; flat in vec4 vF; flat in float vE; flat in float vS; out vec4 o;
uniform vec3 uEye,uSunD,uSunC,uUp,uDn,uFogC; uniform vec4 uFog; uniform samplerCube uEnv; uniform float uEnvK,uPan,uTime; uniform mat3 uSkyR; uniform sampler2D uNoi; uniform vec4 uPt[4]; uniform vec3 uPc[4];
uniform mat4 uSM; uniform sampler2DShadow uShad; uniform float uShK;
float shade(vec3 w,vec3 n,float nl){ if(uShK<=0.) return 1.; vec4 s=uSM*vec4(w+n*.35,1.); vec3 q=s.xyz*.5+.5; vec2 e=abs(q.xy-.5); float k=smoothstep(.5,.44,max(e.x,e.y))*step(q.z,1.); if(k<=0.) return 1.; q.z-=.0012; float t=1./1024.;
 float r=texture(uShad,q+vec3(-.6*t,-.3*t,0.))+texture(uShad,q+vec3(.6*t,-.4*t,0.))+texture(uShad,q+vec3(-.4*t,.6*t,0.))+texture(uShad,q+vec3(.5*t,.5*t,0.)); return mix(1.,r*.25,k*uShK); }
void plates(vec2 uv,float s,float sd,out float ln,out float id,out float ed){ vec2 g=uv/s; float r=floor(g.y),h=h11(r*7.31+sd+3.),w=1.+floor(h*2.99),x=(g.x+h*13.)/w,c=floor(x); vec2 f=vec2((x-c)*w,g.y-r),d=min(f,vec2(w,1.)-f)*s; float m=min(d.x,d.y),px=(fwidth(uv.x)+fwidth(uv.y))*.55+1e-5,lw=s*.016; ln=(1.-smoothstep(lw*.5,lw*.5+px,m))*clamp(lw*1.6/px,0.,1.); ed=smoothstep(lw*6.,lw,m)*clamp(lw*2./px,0.,1.); id=h21(vec2(r,c)+sd*1.7); }
void main(){
 vec3 N=normalize(vN),V=uEye-vB; float dist=length(V); V/=dist;
 vec3 base=vC.rgb*vC.rgb*(vC.rgb*.305+.695); float ao=vC.a*vC.a*.35+vC.a*.65,metal=vM.x,rough=vM.y,emi=vM.z; int pat=int(vM.w+.5); vec3 glow=vec3(0.);
 vec3 an=abs(vON); vec2 uv=an.x>an.y&&an.x>an.z?vO.zy:an.y>an.z?vO.xz:vO.xy; float sd=an.x>an.y&&an.x>an.z?1.:an.y>an.z?2.:3.;
 if(pat==1||pat==2){ float s=pat==1?uPan:uPan*.42,a,b,c; plates(uv,s,sd,a,b,c); float t=(b-.5); base*=1.+t*.34; rough=clamp(rough+t*.26,.08,1.); base*=1.-a*.72; rough=mix(rough,.8,a); base+=base*c*(1.-a)*.35;
  float a2,b2,c2; if(b>.52){ plates(uv+vec2(b*9.,b*4.),s*.36,sd+b,a2,b2,c2); base*=1.+(b2-.5)*.22; base*=1.-a2*.5; rough+=(b2-.5)*.12; } }
 else if(pat==3){ vec2 g=uv/(uPan*vec2(.3,.42)),c=floor(g),f=fract(g); float fw=fwidth(g.x)+fwidth(g.y),lod=clamp(1.4-fw*1.1,0.,1.),on=step(.36,h21(c+sd*31.)),w=smoothstep(.16,.2,f.x)*smoothstep(.84,.8,f.x)*smoothstep(.28,.32,f.y)*smoothstep(.74,.7,f.y); glow=base*mix(.16,on*w*(.35+.9*h21(c+7.)),lod)*7.*vE; base=vec3(.012); rough=.3; metal=.6; emi=0.; }
 else if(pat==4){ float sc=max(1.,vS*.25); uv*=sc; vec4 n1=texture(uNoi,uv/uPan*.21),n2=texture(uNoi,uv.yx/uPan*.83); float h=n1.b*.7+n2.b*.3; vec3 dx=dFdx(vB),dy=dFdy(vB),r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec2 gr=(4.34*(n1.rg-.5)+7.36*(n2.gr-.5))/uPan; float hx=dot(gr,dFdx(uv)),hy=dot(gr,dFdy(uv)); N=normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2)*uPan*vS/sc*vM.z*1.7*clamp(1.5-dist*.0012,.25,1.)); base*=.42+h*1.2; base*=mix(vec3(1.),vec3(1.12,.96,.88),n1.a); emi=0.; }
 else if(pat==5){ metal=0.; rough=.06; }
 else if(pat==6){ glow=base*emi*(7.+1.6*sin(uTime*3.+vF.z*9.))*vE; base*=.1; emi=0.; }
 else if(pat==7){ float g=abs(fract(uv.y/uPan*3.)-.5)*2.,fw=fwidth(uv.y/uPan*3.)*2.; float l=mix(smoothstep(.35-fw,.35+fw,g),.6,clamp(fw,0.,1.)); base*=.25+.9*l; rough=mix(.75,rough,l); }
 else if(pat==8){ vec2 g=uv/uPan; float w=.5+.5*sin(g.x*190.)*sin(g.y*190.); float lod=clamp(1.-fwidth(g.x)*70.,0.,1.); base*=mix(1.,.86+.2*w,lod); float s=abs(fract(g.x*1.2+.5)-.5); base*=1.-.25*smoothstep(.03,.012,s); metal=0.; }
 else if(pat==9){ glow=base*emi*9.*vE*(.35+vF.y*1.1); base*=.05; emi=0.; }
 else if(pat==10){ vec2 g=uv/(uPan*vec2(.34,.5)); float r=floor(g.y); vec2 f=fract(g+vec2(.5*mod(r,2.),0.)); float fw=fwidth(g.x)+fwidth(g.y); float l=smoothstep(0.,.12+fw,min(f.x,1.-f.x))*smoothstep(0.,.18+fw,f.y); base*=mix(.35+.8*l*(.75+.25*f.y),.8,clamp(fw*.8,0.,1.)); }
 else if(pat==11){ float n=texture(uNoi,uv/uPan*.4).b; metal=0.; rough=.08+n*.15; float f=pow(1.-max(dot(N,V),0.),2.); vec3 q=refract(-V,N,.72); float n2=texture(uNoi,q.xy*.22+uv/uPan*.10+N.xz*.3).b; glow=base*(emi*2.6*(.25+n*.9)+f*1.2+pow(n2*1.5,5.)*.5)*vE; base*=.35; emi=0.; }
 else if(pat==12){ float s=fract((uv.x+uv.y)/uPan*1.1),fw=fwidth((uv.x+uv.y)/uPan*1.1); base=mix(vec3(.72,.42,.02),vec3(.012),smoothstep(.5-fw,.5+fw,s)); }
 base*=vT; float NV=max(dot(N,V),.001),NL=dot(N,uSunD),sh=NL>0.?shade(vW,N,NL):0.,nl=max(NL,0.)*sh;
 vec3 F0=mix(vec3(.04),base,metal),H=normalize(V+uSunD); float NH=max(dot(N,H),0.),a=rough*rough+.003,a2=a*a,dd=NH*NH*(a2-1.)+1.,D=a2/(3.1416*dd*dd);
 vec3 amb=mix(uDn,uUp,N.y*.5+.5)*ao, col=base*(1.-metal)*(uSunC*nl+amb), F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-NV,5.);
 vec3 R=reflect(-V,N); col+=textureLod(uEnv,uSkyR*R,rough*6.5).rgb*uEnvK*F*(ao*.85+.15); col+=uSunC*nl*F0*min(D,40.)*.3; col+=base*metal*amb*.35;
 for(int i=0;i<4;i++){ vec3 l=uPt[i].xyz-vW; float d=length(l); l/=d+1e-4; float k=max(1.-d/uPt[i].w,0.); if(k>0.){ float n=max(dot(N,l),0.); vec3 h=normalize(l+V); col+=uPc[i]*k*k*(base*n+F0*pow(max(dot(N,h),0.),24.)*1.4)*ao; } }
 col+=base*emi*emi*9.*vE+glow; float ht=vF.y; if(ht>0.&&pat!=9){ vec4 q=texture(uNoi,uv/uPan*.17); float m=smoothstep(.92-ht*1.5,1.2-ht*1.5,q.b),c=1.-smoothstep(.0,.03+.09*m,abs(q.a-.5)),k=m*c; col*=1.-.72*m; col+=vec3(1.5,.13,.02)*m*(.10+.30*c)+vec3(3.4,1.15,.24)*k*k*(.5+.9*ht); }
 col=mix(col,vec3(2.6,1.5,1.1),vF.x*(.35+.65*pow(1.-NV,1.5)));
 float fg=1.-exp(-pow(max(dist-uFog.y,0.)*uFog.x,1.4)); if(uFog.z>0.) fg=max(fg,uFog.w*exp(-max(vW.y-uFog.z+1000.,0.)*.04)); vec3 fc=mix(uFogC,textureLod(uEnv,uSkyR*-V,4.).rgb*uEnvK,.55); col=mix(col,fc,min(fg,1.)); o=vec4(col,1.); }`;

  var VS_SHAD = C0 + 'layout(location=0) in vec3 aP;\n' + INST + 'uniform mat4 uVP; void main(){ vec4 p=vec4(aP,1.); gl_Position=uVP*vec4(dot(i0,p),dot(i1,p),dot(i2,p),1.); }';
  var FS_NONE = C0 + 'out vec4 o; void main(){ o=vec4(1.); }';

  // 光るうすい面（盾・光の壁・衝撃波の球・大気をぬける炎）。iT = 色と強さ、iF = [種類, 進み 0〜1, 種, 当たった強さ]
  var FS_FX = C0 + COM + `in vec3 vW; in vec3 vB; in vec3 vN; in vec3 vO; in vec3 vON; in vec4 vC; in vec3 vT; flat in vec4 vM; flat in vec4 vF; flat in float vE; out vec4 o; uniform vec3 uEye; uniform float uTime; uniform sampler2D uNoi;
float hexa(vec2 p){ p*=vec2(1.,1.1547); vec2 r=vec2(1.,1.1547*1.5); vec2 a=mod(p,vec2(1.,1.732))-vec2(.5,.866),b=mod(p-vec2(.5,.866),vec2(1.,1.732))-vec2(.5,.866); vec2 g=dot(a,a)<dot(b,b)?a:b; g=abs(g); return max(dot(g,vec2(.5,.866)),g.x); }
void main(){ vec3 N=normalize(vN),V=normalize(uEye-vB); float f=pow(1.-abs(dot(N,V)),2.); int k=int(vF.x+.5); vec3 c=vT*vE; float a=0.; vec3 an=abs(vON); vec2 uv=an.x>an.y&&an.x>an.z?vO.zy:an.y>an.z?vO.xz:vO.xy;
 if(k==0){ float h=smoothstep(.40,.5,hexa(uv*vF.z)); a=f*.9+h*(.10+vF.w*.9)+vF.w*.3; }
 else if(k==1){ float n=texture(uNoi,uv*.05+vec2(0.,-uTime*.25)).b; a=(.25+h21(floor(uv*2.))*.1+n*.5)*(.6+.4*sin(uTime*14.)); }
 else if(k==2){ a=pow(f,1.4)*(1.-vF.y)*1.6; }
 else if(k==3){ float s=abs(dot(N,V)),g=clamp(vO.z*.5+.5,0.,1.),n=texture(uNoi,vec2(atan(vO.y,vO.x)*.4775,vO.z*.22+uTime*1.5)).b; a=pow(clamp(g*1.25+(n-.5)*1.1-.42,0.,1.),1.5)*smoothstep(.02,.8,s)*vF.y*1.5; c*=mix(vec3(1.,.55,.4),vec3(1.15,1.2,1.5),g*g*n*1.6); }
 else if(k==4){ float n=texture(uNoi,uv*.09+uTime*.06).b,n2=texture(uNoi,uv*.21-uTime*.09).b; a=pow(n*n2*2.1,2.)*1.5+f*.8; }
 else { a=.7; }
 o=vec4(c*a,0.); }`;

  // 空（立方体の内がわに焼きこんだ絵）
  var FS_SKYBAKE = C0 + COM + `in vec2 vU; out vec4 o; uniform mat3 uFace; uniform vec3 uZen,uMid,uHor,uGnd,uNebA,uNebB,uGlowC,uGlowD; uniform vec4 uP; uniform float uSeed;
void main(){ vec3 d=normalize(uFace*vec3(vU*2.-1.,1.)); float y=d.y; vec3 c=y>0.?mix(uHor,mix(uMid,uZen,smoothstep(.12,.75,y)),smoothstep(0.,.22,y)):mix(uHor,uGnd,smoothstep(0.,-.12,y));
 float g=max(dot(d,normalize(uGlowD)),0.); c+=uGlowC*(pow(g,6.)*.35+pow(g,40.)*.8);
 if(uP.y>0.){ vec3 q=d*2.1+uSeed; float a=fbm(q+fbm(q*1.7+3.)*1.3),b=fbm(d*3.7-uSeed*2.+a); float m=smoothstep(.46,.86,a)*uP.y; c+=mix(uNebA,uNebB,smoothstep(.35,.7,b))*m*(.35+b*b*1.8); c*=1.-smoothstep(.5,.8,fbm(d*5.3+9.))*.45*uP.y; }
 if(uP.x>0.){ vec3 ax=normalize(vec3(.35,.55,-.75)); float bd=exp(-pow(dot(d,ax)*3.2,2.)); float n=fbm(d*6.+uSeed),k=fbm(d*19.); c+=(vec3(.62,.66,.95)*bd*pow(n,2.2)*.16+vec3(.9,.5,.4)*bd*pow(k*n,2.)*.22)*uP.x*uP.z*smoothstep(-.02,.2,y+uP.w); vec3 p=d*230.,ip=floor(p); vec3 r=h33(ip); float t=length(fract(p)-.5-(r-.5)*.5); c+=vec3(.7,.75,1.)*step(1.-.05*uP.x*(.4+bd),h31(ip+3.))*smoothstep(.4,.0,t)*r.x*.45*uP.z*smoothstep(-.02,.2,y+uP.w); }
 o=vec4(max(c,0.),1.); }`;
  // 星: 画面の点の大きさで描く、くっきりした星（向き・大きさ・色を 1 回だけ GPU へ）
  var VS_STAR = C0 + `layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform mat4 uVP; uniform mat3 uInv; uniform vec3 uEye; uniform vec2 uPx; uniform float uTime,uK; out vec2 vU; out vec3 vC; void main(){ vec2 q=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1))*2.-1.; vec4 p=uVP*vec4(uEye+uInv*a.xyz*100.,1.); float w=.78+.22*sin(uTime*(1.+b.w*3.)+b.w*40.); p.z=p.w*.99999; p.xy+=q*uPx*a.w*p.w; vU=q; vC=b.rgb*w*uK; gl_Position=p; }`;
  var FS_STAR = C0 + 'in vec2 vU; in vec3 vC; out vec4 o; void main(){ float r=length(vU); float a=max(1.-r,0.); a=a*a*(.55+a*2.2); vec2 k=abs(vU); a+=(max(.05-k.x,0.)+max(.05-k.y,0.))*max(1.-r,0.)*6.*step(1.2,vC.r+vC.b); o=vec4(vC*a,0.); }';
  var FS_SKY = C0 + `in vec2 vU; out vec4 o; uniform samplerCube uA,uB; uniform float uMix,uK; uniform mat3 uRay,uSkyR; void main(){ vec3 d=uSkyR*(uRay*vec3(vU*2.-1.,1.)); vec3 c=textureLod(uA,d,0.).rgb; if(uMix>0.) c=mix(c,textureLod(uB,d,0.).rgb,uMix); o=vec4(c*uK,1.); }`;

  // 月と地球の表面（立方体の絵に焼く）。月 = 法線 xy・明るさ・高さ、地球 = 陸・街の明かり・雲・ざらつき
  var FS_MOONBAKE = C0 + COM + `in vec2 vU; out vec4 o; uniform mat3 uFace;
float crat(vec3 d,float k,float dn,float sd){ vec3 p=d*k-.5,ip=floor(p); float h=0.; for(int i=0;i<8;i++){ vec3 c=ip+vec3(i&1,(i>>1)&1,i>>2); vec3 r=h33(c+sd); if(r.x>dn) continue; vec3 q=normalize(c+.5+(r.yzx-.5)*.66); float R=(.12+.25*r.z*r.z)/k,t=length(d-q)/R; if(t<1.7){ float bowl=t<1.?(t*t-1.)*.9:0.; float rim=exp(-pow((t-1.)*3.6,2.))*.62*smoothstep(1.7,1.4,t); h+=(bowl+rim)*R*(.6+.6*r.y); } } return h; }
float hgt(vec3 d){ float h=(fbm(d*2.6+4.)-.5)*.034; h+=crat(d,2.2,.5,1.)*.6+crat(d,5.,.5,5.)*.62+crat(d,12.,.5,9.)*.62+crat(d,29.,.5,13.)*.55; h+=(fbm(d*20.)-.5)*.0024; return h; }
void main(){ vec3 d=normalize(uFace*vec3(vU*2.-1.,1.)); vec3 t=normalize(cross(abs(d.y)<.95?vec3(0,1,0):vec3(1,0,0),d)),b=cross(d,t); float h=hgt(d); vec3 px=dFdx(d),py=dFdy(d),r1=cross(py,d),r2=cross(d,px); vec3 g=(dFdx(h)*r1+dFdy(h)*r2)/dot(px,r1); float mr=smoothstep(.44,.58,fbm(d*1.55+11.+fbm(d*4.)*.35)); float al=.66-mr*.40+(fbm(d*7.)-.5)*.26+clamp(h*4.,-.1,.16); o=vec4(clamp(-dot(g,t)*.45+.5,0.,1.),clamp(-dot(g,b)*.45+.5,0.,1.),clamp(al,0.,1.),clamp(h*8.+.5,0.,1.)); }`;
  var FS_EARTHBAKE = C0 + COM + `in vec2 vU; out vec4 o; uniform mat3 uFace; uniform sampler2D uMap;
void main(){ vec3 d=normalize(uFace*vec3(vU*2.-1.,1.)); float lon=atan(d.x,d.z),lat=asin(clamp(d.y,-1.,1.)); vec2 uv=vec2(lon/6.28318+.5,lat/3.14159+.5); vec4 m=textureLod(uMap,uv,0.); vec3 w=vec3(fbm(d*5.),fbm(d*5.+9.),fbm(d*5.+21.))-.5; float c=fbm(d*vec3(4.,7.,4.)+w*2.4+2.); c=smoothstep(.47,.78,c+fbm(d*31.+w*6.)*.22-.08); float r=fbm(d*40.); o=vec4(m.r,m.g*(.35+r*1.2),c,r); }`;
  var FS_PLANET = C0 + COM + `in vec2 vU; out vec4 o; uniform mat3 uRay,uRot; uniform vec3 uC,uSunD,uAtm,uTint,uBlue; uniform float uD,uKind,uK,uTime; uniform samplerCube uTex; uniform vec4 uQ;
void main(){ vec3 rd=normalize(uRay*vec3(vU*2.-1.,1.)); float b=dot(rd,uC)*uD,c=uD*uD-1.,di=b*b-c; vec3 L=uSunD; float h0=b>0.?sqrt(max(uD*uD-b*b,0.))-1.:uD-1.-b*.9; h0=max(h0,0.); vec3 pc=normalize(rd*max(b,0.)-uC*uD); float nl0=dot(pc,L); vec3 gw; if(uKind<.5){ gw=uAtm*(exp(-h0*9.)*.26+exp(-h0*2.8)*.06)+uBlue*(exp(-h0*26.)*1.5+exp(-h0*6.)*.24); } else gw=uAtm*exp(-h0*34.)*(max(nl0+.3,0.)*1.9+.06)+vec3(1.,.45,.18)*exp(-h0*60.)*exp(-pow(nl0*6.,2.))*1.3; if(di>0.&&b>0.){ float t=b-sqrt(di); vec3 n=normalize(rd*t-uC*uD); float ed=max(dot(n,-rd),0.); vec3 p=uRot*n; vec4 s=texture(uTex,p); vec3 col; float aa=smoothstep(0.,.0035*uD+.0,di);
  if(uKind<.5){ vec3 up=abs(p.y)<.95?vec3(0,1,0):vec3(1,0,0); vec3 T=normalize(cross(up,p)),B=cross(p,T); vec3 q=normalize(p+(T*(s.r-.5)+B*(s.g-.5))*1.5); vec3 Lp=uRot*L; float nl=max(dot(q,Lp),0.),rim=pow(1.-ed,2.6); float al=s.b; col=uTint*al*al*(nl*2.5+uQ.x); col+=uTint*uTint*pow(max(1.-abs(s.a-.42)*5.,0.),2.)*uQ.y*.35; col+=uAtm*rim*(.35+nl*.65)*.55; float bl=smoothstep(.25,1.,1.-ed); col+=uBlue*(pow(bl,2.2)*2.2+pow(bl,7.)*4.); }
  else { float nl=dot(n,L),day=smoothstep(-.08,.22,nl); vec3 sea=vec3(.008,.035,.10),land=mix(vec3(.05,.085,.03),vec3(.16,.13,.07),s.a); vec3 g=mix(sea,land,s.r); vec3 h=normalize(L-rd); float sp=pow(max(dot(n,h),0.),90.)*(1.-s.r)*(1.-s.b)*1.6; col=(g*2.3+sp*vec3(1.,.75,.55))*max(nl,0.)*uK+g*.05; col=mix(col,vec3(.85,.88,.95)*(max(nl,0.)*uK*1.25+.018)+vec3(.0,.006,.018),s.b*.86); col+=vec3(1.,.62,.26)*s.g*(1.-day)*(1.-s.b*.8)*2.6; float rim=pow(1.-ed,3.2); col+=uAtm*rim*(max(nl+.28,0.)*1.7+.05); col+=vec3(1.,.42,.16)*pow(1.-ed,2.4)*exp(-pow(nl*7.,2.))*1.1; }
  o=vec4(mix(gw,col,aa)*uQ.w,aa); }
 else o=vec4(gw*uQ.w,0.); }`;

  // 海
  var VS_SEA = C0 + 'layout(location=0) in vec2 aP; ' + BEND + `uniform mat4 uVP; uniform vec3 uOff; uniform float uTime,uScl; centroid out vec3 vW; centroid out vec3 vB;
float wv(vec2 p){ return sin(p.x*.045+uTime*.9)*.55+sin(p.y*.062-uTime*1.15+p.x*.021)*.7+sin((p.x+p.y)*.11+uTime*1.7)*.26; }
void main(){ vec3 w=vec3(sign(aP.x)*aP.x*aP.x*1500.*uScl+uOff.x, uOff.y, (aP.y*aP.y*2400.-60.)*uScl); vec2 q=vec2(w.x,w.z+uOff.z); w.y+=wv(q)*exp(-w.z*.004); vW=w; vB=bend(w); gl_Position=uVP*vec4(vB,1.); }`;
  var FS_SEA = C0 + COM + `centroid in vec3 vW; centroid in vec3 vB; out vec4 o; uniform vec3 uOff,uEye,uMoonD,uMoonC,uDeep,uFogC,uShip,uSunD,uSunC; uniform float uTime,uEnvK,uScl,uLandK,uCl; uniform vec4 uFog,uLd; uniform samplerCube uEnv; uniform mat3 uSkyR; uniform sampler2D uNoi,uLand; uniform vec4 uPt[4]; uniform vec3 uPc[4];
void main(){ vec3 V=uEye-vB; float dist=length(V); V/=dist; vec2 p=vec2(vW.x,vW.z+uOff.z); float lod=clamp(1.-dist*.0011,.12,1.);
 vec2 n=(texture(uNoi,p*.021+vec2(uTime*.013,uTime*.021)).rg-.5)*1.1+(texture(uNoi,p*.0061-vec2(uTime*.006,uTime*.004)).rg-.5)*1.3+(texture(uNoi,p*.083+vec2(-uTime*.05,uTime*.03)).rg-.5)*.8*lod; n*=.52*mix(.35,1.,lod); vec3 N=normalize(vec3(-n.x,1.,-n.y));
 float NV=max(dot(N,V),.02),F=.02+.98*pow(clamp(1.-NV,0.,1.),5.); vec3 R=reflect(-V,N); R.y=abs(R.y); vec3 c=uDeep*(.6+.5*N.y); c=mix(c,textureLod(uEnv,uSkyR*R,1.5).rgb*uEnvK,F);
 float m=max(dot(R,uMoonD),0.); c+=uMoonC*(pow(m,900.)*9.+pow(m,120.)*.9+pow(m,18.)*.06); c+=uSunC*(pow(max(dot(R,uSunD),0.),500.)*3.);
 vec2 s=vec2(vW.x-uShip.x,vW.z-uShip.z); float al=max(1.-uShip.y*.09,0.); if(al>0.){ float z=-s.y,w=2.+z*.42,k=exp(-pow((abs(s.x)-w)*.9,2.))*smoothstep(0.,6.,z)*exp(-max(z,0.)*.035)+exp(-dot(s,s)*.05)*.8; float t=texture(uNoi,p*.13).b; c+=vec3(.55,.48,.62)*k*al*smoothstep(.35,.75,t+k*.25)*.9; }
 float fo=texture(uNoi,p*.035+uTime*.004).b*texture(uNoi,p*.011).a; c+=vec3(.20,.16,.24)*smoothstep(.44,.66,fo)*lod*.34;
 if(uLandK>0.){ vec2 q=(p-uLd.xy)*uLd.zw; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 t=texture(uLand,q); vec2 e=vec2(.0012,.0008); float hx=texture(uLand,q+vec2(e.x,0.)).b-texture(uLand,q-vec2(e.x,0.)).b,hy=texture(uLand,q+vec2(0.,e.y)).b-texture(uLand,q-vec2(0.,e.y)).b; float li=clamp(.55+hx*3.2+hy*4.5,0.,2.); vec3 g=mix(vec3(.010,.020,.022),vec3(.030,.034,.040),t.b)*li*(1.+.4*uMoonC*max(uMoonD.y,0.)); float r=smoothstep(.35,.62,t.r),sh=smoothstep(.12,.42,t.r)*(1.-r); c=mix(c,g,r*uLandK); c+=vec3(.020,.045,.06)*sh*uLandK; float w=texture(uNoi,p*.021).b; c+=vec3(1.,.60,.24)*t.g*t.g*(1.2+w*3.4)*uLandK; } }
 if(uCl>0.){ vec2 q=p+vec2(uTime*3.,uTime*1.4); float a=texture(uNoi,q*.00031).b,b=texture(uNoi,q*.00093+.3).b,e=texture(uNoi,q*.0031).b,f=a*.5+b*.32+e*.18; float g=texture(uNoi,q*.00031+vec2(.004,.012)).b*.5+texture(uNoi,q*.00093+.3+vec2(.006,.018)).b*.32+e*.18; float v=smoothstep(.485,.70,f); c=mix(c,vec3(.115,.098,.165)*(.75+clamp((f-g)*7.,-.5,1.1))+uMoonC*.012,v*uCl*.93); }
 for(int i=0;i<4;i++){ vec3 l=uPt[i].xyz-vW; float d=length(l); l/=d+1e-4; float k=max(1.-d/uPt[i].w,0.); c+=uPc[i]*k*k*(.05+pow(max(dot(R,l),0.),26.)*1.6); }
 float f=1.-exp(-pow(max(dist/uScl-uFog.y,0.)*uFog.x,1.4)); vec3 fc=mix(uFogC,textureLod(uEnv,uSkyR*vec3(-V.x,abs(V.y)*.15+.02,-V.z),3.).rgb*uEnvK,.7); c=mix(c,fc,min(f,1.)); o=vec4(min(max(c,vec3(0.)),vec3(60.)),1.); }`;

  // 粒（板）。s0 = 場所と大きさ、s1 = 回り・絵の番号・光り方（1 = 足し算）・縦横の比、s2 = 色
  var VS_SPR = C0 + `layout(location=0) in vec4 s0; layout(location=1) in vec4 s1; layout(location=2) in vec4 s2; ` + BEND + `uniform mat4 uVP; uniform vec3 uR,uU,uF,uEye; out vec2 vU; out vec4 vC; flat out float vA; out float vD;
void main(){ vec2 q=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1))*2.-1.; vec3 c=bend(s0.xyz); float z=dot(c-uEye,uF); float s=sin(s1.x),k=cos(s1.x); vec2 r=vec2(q.x*s1.w,q.y); r=vec2(r.x*k-r.y*s,r.x*s+r.y*k)*s0.w; float f=floor(s1.y+.5); vU=(vec2(mod(f,8.),floor(f/8.))+vec2(q.x*.485+.5,.5-q.y*.485))/8.; vU.y=1.-vU.y; vC=s2; vA=s1.z; vD=clamp((z-1.)*.22,0.,1.); gl_Position=uVP*vec4(c+uR*r.x+uU*r.y,1.); }`;
  var FS_SPR = C0 + 'in vec2 vU; in vec4 vC; flat in float vA; in float vD; out vec4 o; uniform sampler2D uAt; void main(){ vec4 t=texture(uAt,vU); float a=t.a*min(vC.a,1.)*vD; o=vec4(t.rgb*vC.rgb*vC.a*vD, a*(1.-vA)); }';

  // 光線。a = はじめの場所と太さ、b = 終わりの場所と太さ、c = 色と強さ、d = 種類・進み・種・_
  var VS_STR = C0 + `layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; layout(location=3) in vec4 d; ` + BEND + `uniform mat4 uVP; uniform vec3 uEye; out vec2 vU; out vec4 vC; flat out vec4 vK; flat out float vL;
void main(){ float s=float(gl_VertexID&1)*2.-1.,t=float((gl_VertexID>>1)&1); vec3 p=bend(a.xyz),q=bend(b.xyz); vec3 e=q-p; float L=length(e); e/=L+1e-5; float w=mix(a.w,b.w,t); bool cap=d.x<.5||(d.x>4.5&&d.x<5.5); vec3 m=mix(p,q,t); if(cap) m+=e*(t*2.-1.)*w; vec3 v=normalize(uEye-m); vec3 n=cross(e,v); float l=length(n); n=l>1e-3?n/l:vec3(0.,1.,0.); vU=vec2(s,cap?mix(-w,L+w,t)/max(w,1e-4):t); vC=c; vK=d; vL=L/max(w,1e-4); gl_Position=uVP*vec4(m+n*s*w,1.); }`;
  var FS_STR = C0 + COM + `in vec2 vU; in vec4 vC; flat in vec4 vK; flat in float vL; out vec4 o; uniform sampler2D uNoi; uniform float uTime;
void main(){ int k=int(vK.x+.5); float a=0.; vec3 w=vec3(0.); float x=min(abs(vU.x),1.),yy=clamp(vU.y,0.,1.);
 if(k==0){ float d=length(vec2(vU.x,vU.y<0.?vU.y:max(vU.y-vL,0.))); a=pow(max(1.-d,0.),2.)*1.1; w=vec3(smoothstep(.62,.05,d)*1.6); }
 else if(k==1){ float n=texture(uNoi,vec2(vU.x*.18+vK.z,vU.y*.5-uTime*2.3+vK.z)).b; float y=yy,r=mix(1.,.18,y); a=smoothstep(r,r*.15,x)*pow(1.-y,1.5)*(.65+n*.8); w=vec3(smoothstep(r*.55,0.,x)*pow(1.-y,3.4)*1.4); }
 else if(k==2){ a=(1.-x*x)*(1.-x*x)*pow(1.-yy,1.3); }
 else if(k==3){ float n=texture(uNoi,vec2(vU.y*.8+vK.z,uTime*3.+vK.z)).b-.5; float d=abs(vU.x*.9-n*1.5*sin(vU.y*3.1416)); a=smoothstep(.22,.0,d)+smoothstep(.7,0.,d)*.25; w=vec3(smoothstep(.09,0.,d)); }
 else if(k==4){ float n=texture(uNoi,vec2(vU.x*.16,vU.y*vL*.02-uTime*2.)).b; a=pow(1.-x,1.6)*(.75+n*.6); w=vec3(smoothstep(.5,.1,x)*1.5); a*=smoothstep(0.,.02,vU.y); }
 else if(k==6){ a=(1.-x*x)*(1.-x*x)*smoothstep(0.,.35,yy)*smoothstep(1.,.4,yy); }
 else { float d=length(vec2(vU.x,vU.y<0.?vU.y:max(vU.y-vL,0.))); a=smoothstep(1.,.2,d); }
 o=vec4((vC.rgb*a+w*dot(vC.rgb,vec3(.33))*.9)*vC.a,0.); }`;

  // 粒の絵を焼く（8 x 8 マス）: 0〜31 = 爆発の火の玉（うつり変わり）、32〜39 = けむり・雲、40 = にじむ光、41 = 輪、42 = 星の光、43 = 三日月、44 = 花びら、45 = 六角、46 = 長い光、47 = 結晶、48〜55 = 雲（大きい）
  var FS_ATLAS = C0 + COM + `in vec2 vU; out vec4 o;
void main(){ vec2 g=vU*8.; g.y=8.-g.y; vec2 c=floor(g),p=(fract(g)-.5)*2.; p.y=-p.y; float id=c.x+c.y*8.; float r=length(p),e=smoothstep(1.,.86,r); vec4 q=vec4(0.);
 if(id<32.){ float t=id/31.,R=mix(.34,.93,1.-pow(1.-t,2.4)); vec3 s=vec3(p*(2.3-t*.7),t*1.9+3.); float n=fbm(s*1.3+fbm(s*2.6)*1.1); float d=R-r+(n-.5)*(.55+t*.35); float a=smoothstep(0.,.32-.1*t,d)*(1.-smoothstep(.62,1.,t))*smoothstep(1.,.74,r); float h=clamp(d*2.6+(n-.45)*2.2-t*2.15+.75,0.,1.); vec3 f=mix(vec3(.05,.035,.045),mix(vec3(.75,.12,.02),mix(vec3(1.,.55,.12),vec3(1.,.95,.75),smoothstep(.55,.95,h)),smoothstep(.2,.6,h)),smoothstep(.02,.25,h)); q=vec4(f*a,a*(1.-smoothstep(.1,.6,h)*.75)); }
 else if(id<40.){ vec3 s=vec3(p*1.7,id*3.7); float n=fbm(s+fbm(s*2.)*.9); float a=smoothstep(.0,.6,(1.-r)+(n-.55)*1.5)*e; float l=.55+.45*clamp(p.y*.5+.5+(n-.5),0.,1.); q=vec4(vec3(l)*a,a); }
 else if(id<41.){ float a=pow(max(1.-r,0.),2.2); q=vec4(vec3(a*.8+pow(max(1.-r,0.),9.)),a); }
 else if(id<42.){ float a=exp(-pow((r-.88)*30.,2.))+exp(-pow((r-.80)*9.,2.))*.20; q=vec4(vec3(a),a)*e; }
 else if(id<43.){ float a=pow(max(1.-abs(p.x)*1.02,0.),3.)*exp(-abs(p.y)*26.)+pow(max(1.-abs(p.y)*1.02,0.),3.)*exp(-abs(p.x)*26.)+pow(max(1.-r,0.),4.)*.7; q=vec4(vec3(a),a); }
 else if(id<44.){ float d=length(p-vec2(0.,-.42)),a=smoothstep(.86,.8,r)*smoothstep(.72,.80,d)*(.35+.65*smoothstep(-.3,.8,p.y)); float k=exp(-pow((r-.84)*18.,2.))*smoothstep(.7,.85,d); q=vec4(vec3(a+k),a); }
 else if(id<45.){ vec2 z=p*vec2(1.5,1.); float d=length(z-vec2(0.,-.1))+abs(z.x)*.25*(1.-z.y); float a=smoothstep(.8,.7,d)*smoothstep(-.02,.04,.86-p.y-smoothstep(.16,0.,abs(p.x))*.22); q=vec4(vec3(.72+.28*p.y)*a,a); }
 else if(id<46.){ vec2 h=abs(p)*1.12; float d=max(h.x*.866+h.y*.5,h.y); float a=smoothstep(.93,.88,d)*(.16+smoothstep(.7,.9,d)); q=vec4(vec3(a),a); }
 else if(id<47.){ float a=exp(-abs(p.y)*22.)*pow(max(1.-abs(p.x),0.),1.6); q=vec4(vec3(a),a); }
 else if(id<48.){ vec2 h=abs(p); float d=h.x*1.7+h.y*.9; float a=smoothstep(.9,.8,d),l=.5+.5*step(0.,p.x*p.y); q=vec4(vec3(.5+.5*l)*a,a); }
 else if(id<56.){ vec3 s=vec3(p*1.25,id*5.3); float n=fbm(s+fbm(s*1.8)*1.4),m=fbm(s*3.4+n); float a=smoothstep(.05,.75,(1.-r*1.02)*1.15+(n-.5)*1.55)*e; a*=.72+.28*m; a*=.92; float l=clamp(.80+p.y*.20-a*.30+(m-.5)*.55+(n-.5)*.25,.25,1.); q=vec4(vec3(l)*a,a); }
 o=q; }`;
  // くり返せるでこぼこ（法線 xy・高さ・別のむら）
  var FS_NOI = C0 + `in vec2 vU; out vec4 o; float h2(vec2 p,float n){ p=mod(p,n); vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float v2(vec2 p,float n){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h2(i,n),h2(i+vec2(1,0),n),f.x),mix(h2(i+vec2(0,1),n),h2(i+vec2(1,1),n),f.x),f.y); }
float hh(vec2 u){ float a=.5,s=0.,n=6.; for(int i=0;i<6;i++){ s+=a*v2(u*n+float(i)*7.,n); n*=2.; a*=.52; } return s; } float h3(vec2 u){ float a=.5,s=0.,n=4.; for(int i=0;i<5;i++){ s+=a*v2(u*n+float(i)*3.+40.,n); n*=2.; a*=.5; } return s; }
void main(){ float e=1./512.,h=hh(vU),x=hh(vU+vec2(e,0.)),y=hh(vU+vec2(0.,e)); o=vec4(clamp((x-h)*26.+.5,0.,1.),clamp((y-h)*26.+.5,0.,1.),clamp((h-.5)*1.5+.5,0.,1.),h3(vU)); }`;

  var FS_DOWN = C0 + `in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uTh; vec3 g(vec2 d){ return min(textureLod(uT,vU+d*uPx,0.).rgb,vec3(24.)); } void main(){ vec3 c=g(vec2(0.))*4.+g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)); c*=.125; if(uTh>0.){ float l=max(c.r,max(c.g,c.b)); c*=max(l-uTh,0.)/(l+.35); } o=vec4(c,1.); }`;
  var FS_UP = C0 + `in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uK; vec3 g(float x,float y){ return textureLod(uT,vU+vec2(x,y)*uPx,0.).rgb; } void main(){ vec3 c=(g(-2.,0.)+g(2.,0.)+g(0.,2.)+g(0.,-2.))+2.*(g(-1.,1.)+g(1.,1.)+g(-1.,-1.)+g(1.,-1.)); o=vec4(c/12.*uK,1.); }`;
  // 仕上げ: 加速のにじみ・光のにじみ・明るさの圧縮・色あい・すみの暗さ・細かなざらつき・ふちのなめらか処理
  var FS_POST = C0 + COM + `in vec2 vU; out vec4 o; uniform sampler2D uT,uBl; uniform vec2 uPx; uniform float uBloom,uExp,uBlur,uTime,uFade,uSat,uCa; uniform vec3 uTintA,uTintB,uFadeC,uFlash; uniform vec2 uCen;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 d=vU-uCen; vec3 c; float r2=dot(d,d);
 if(uBlur>.001){ c=vec3(0.); float j=h21(gl_FragCoord.xy+fract(uTime)*61.); for(int i=0;i<7;i++){ float k=(float(i)+j)/7.; vec2 u=vU-d*k*uBlur*smoothstep(.02,.45,r2*2.2); c+=textureLod(uT,u,0.).rgb; } c/=7.; }
 else if(uCa>.0005){ c=vec3(textureLod(uT,vU+d*uCa,0.).r,textureLod(uT,vU,0.).g,textureLod(uT,vU-d*uCa,0.).b); } else c=textureLod(uT,vU,0.).rgb;
 c+=textureLod(uBl,vU,0.).rgb*uBloom; c*=uExp; c*=1.-r2*.62; float l=dot(c,vec3(.25,.6,.15)); c=mix(vec3(l),c,uSat); c*=mix(uTintB,uTintA,smoothstep(0.,.6,l)); c=aces(c); c=pow(c,vec3(1./2.2)); c+=(h21(gl_FragCoord.xy+fract(uTime*7.)*97.)-.5)*.022; c=mix(c,uFadeC,uFade); c+=uFlash; o=vec4(c,1.); }`;

  // ---------------------------------------------------------------- 部品
  function sh(t, s) { var q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }
  var progs = {};
  function prog(name, vs, fs) { var p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); progs[name] = { p: p, a: a, b: b, u: null, name: name }; }
  function use(name) {
    var q = progs[name]; if (!q.u) {
      if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { var e = name + ': ' + (gl.getShaderInfoLog(q.a) || '') + (gl.getShaderInfoLog(q.b) || '') + gl.getProgramInfoLog(q.p); G.err = e; throw new Error('shader ' + e); }
      q.u = {}; var n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS), i; for (i = 0; i < n; i++) { var f = gl.getActiveUniform(q.p, i), k = f.name.replace(/\[0\]$/, ''); q.u[k] = { l: gl.getUniformLocation(q.p, f.name), t: f.type }; }
    }
    gl.useProgram(q.p); G.cur = q; return q;
  }
  function set(k, v) {
    var u = G.cur.u[k]; if (!u) return; var l = u.l, t = u.t;
    if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v); else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(l, false, v); else gl.uniform1i(l, v);
  }
  function tex(unit, target, t, name) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); if (name) set(name, unit); }
  G.set = set; G.use = use;
  // 絵を描くプログラムを、読みこみのあいだに全部つかえる形にしておく（遊んでいる途中で、はじめて使う瞬間に待たされないように）。1 つ = 1 手順
  G.readies = function () { return Object.keys(progs).map(function (k) { return function () { use(k); }; }); };

  function texture(w, h, ifmt, fmt, type, data, o) {
    o = o || {}; var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data || null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : o.near ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, o.near ? gl.NEAREST : gl.LINEAR); var w2 = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w2); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w2);
    return t;
  }
  function fbo(t, target, level) { var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (t) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, target || gl.TEXTURE_2D, t, level || 0); return f; }
  function full() { gl.bindVertexArray(G.vaoE); gl.drawArrays(gl.TRIANGLES, 0, 3); }

  // 立方体の 6 面の向き（GL の決まり。縦横は、焼くときと読むときで合えばよい）
  var FACES = [[0, 0, -1, 0, -1, 0, 1, 0, 0], [0, 0, 1, 0, -1, 0, -1, 0, 0], [1, 0, 0, 0, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, -1, 0, -1, 0], [1, 0, 0, 0, -1, 0, 0, 0, 1], [-1, 0, 0, 0, -1, 0, 0, 0, -1]];
  function cube(n, ifmt, fmt, type) { var t = gl.createTexture(), i; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); gl.texStorage2D(gl.TEXTURE_CUBE_MAP, Math.floor(Math.log2(n)) + 1, ifmt, n, n); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return { t: t, n: n }; }
  function bake(c, name, un) {
    use(name); for (var k in un) if (k[0] === 'u') set(k, un[k]); if (un.map) tex(0, gl.TEXTURE_2D, un.map, 'uMap'); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.viewport(0, 0, c.n, c.n);
    for (var i = 0; i < 6; i++) { var f = fbo(c.t, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0); set('uFace', new Float32Array(FACES[i])); full(); gl.deleteFramebuffer(f); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_CUBE_MAP, c.t); gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
  }

  // ---------------------------------------------------------------- はじめ
  G.init = function (canvas) {
    cv = canvas; gl = G.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!G.keep }); if (!gl) return false;
    if (gl.getExtension('EXT_color_buffer_float')) { FMT = gl.R11F_G11F_B10F; FF = gl.RGB; FT = gl.HALF_FLOAT; G.hdr = 1; } else if (gl.getExtension('EXT_color_buffer_half_float')) { FMT = gl.RGBA16F; FF = gl.RGBA; FT = gl.HALF_FLOAT; G.hdr = 1; } else { FMT = gl.RGBA8; FF = gl.RGBA; FT = gl.UNSIGNED_BYTE; G.hdr = 0; }
    G.timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'); G.vaoE = gl.createVertexArray();
    prog('mesh', VS_MESH, FS_MESH); prog('shad', VS_SHAD, FS_NONE); prog('fx', VS_MESH, FS_FX); prog('skybake', FULL, FS_SKYBAKE); prog('sky', FULL.replace('1.,1.); }', '1.,1.); }'), FS_SKY); prog('moonbake', FULL, FS_MOONBAKE); prog('earthbake', FULL, FS_EARTHBAKE); prog('planet', FULL, FS_PLANET);
    prog('star', VS_STAR, FS_STAR); prog('sea', VS_SEA, FS_SEA); prog('spr', VS_SPR, FS_SPR); prog('str', VS_STR, FS_STR); prog('atlas', FULL, FS_ATLAS); prog('noi', FULL, FS_NOI); prog('down', FULL, FS_DOWN); prog('up', FULL, FS_UP); prog('post', FULL, FS_POST); prog('ui', VS_UI, FS_UI);
    gl.frontFace(gl.CW); gl.cullFace(gl.BACK);
    // 影の地図
    G.shT = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, G.shT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    G.shF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, G.shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, G.shT, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // 粒と光線の入れ物
    G.nS = 0; G.S = new Float32Array(3600 * 12); G.nK = 0; G.K = new Float32Array(3600 * 16); G.bI = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, G.bI); gl.bufferData(gl.ARRAY_BUFFER, 1400 * 80, gl.DYNAMIC_DRAW);
    G.vS = dyn(G.bS = gl.createBuffer(), G.S.byteLength, 3, 48); G.vK = dyn(G.bK = gl.createBuffer(), G.K.byteLength, 4, 64); G.vU = dyn(G.bU = gl.createBuffer(), G.U.byteLength, 3, 48);
    // 海の網
    var nx = 96, nz = 110, p = new Float32Array((nx + 1) * (nz + 1) * 2), id = new Uint16Array(nx * nz * 6), i, j, k = 0; for (j = 0; j <= nz; j++) for (i = 0; i <= nx; i++) { p[k++] = i / nx * 2 - 1; p[k++] = j / nz; } k = 0; for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var a = j * (nx + 1) + i; id[k++] = a; id[k++] = a + nx + 1; id[k++] = a + 1; id[k++] = a + 1; id[k++] = a + nx + 1; id[k++] = a + nx + 2; }
    G.vW = gl.createVertexArray(); gl.bindVertexArray(G.vW); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, id, gl.STATIC_DRAW); gl.bindVertexArray(null); G.nW = id.length;
    var ns = 1500, sd = new Float32Array(ns * 8), R = M.rng(77); for (i = 0; i < ns; i++) { var zz = R.r(-1, 1), th = R.r(0, 6.283), rr = Math.sqrt(1 - zz * zz), mg = Math.pow(R(), 9), kk = 0.28 + R() * 0.5 + mg * 3, hu = R(); sd.set([Math.cos(th) * rr, zz, Math.sin(th) * rr, 1.1 + mg * 3.2 + R() * 0.45, kk * (hu < 0.3 ? 1.1 : hu < 0.8 ? 0.95 : 0.7), kk * (hu < 0.3 ? 0.78 : 0.95), kk * (hu < 0.3 ? 0.6 : 1.1), R()], i * 8); }
    G.vT = gl.createVertexArray(); gl.bindVertexArray(G.vT); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.STATIC_DRAW); for (i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); G.nT = ns;
    G.ok = true; return true;
  };
  function dyn(b, size, n, stride) { var v = gl.createVertexArray(), i; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, size, gl.DYNAMIC_DRAW); for (i = 0; i < n; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, stride, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); return v; }

  // 絵の焼きこみ（1 つずつ呼べるように分けてある: 読みこみ中の画面を止めない）
  G.bakes = [
    function () { G.noi = texture(512, 512, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, { rep: true, mip: true }); var f = fbo(G.noi); use('noi'); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.viewport(0, 0, 512, 512); full(); gl.deleteFramebuffer(f); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, G.noi); gl.generateMipmap(gl.TEXTURE_2D); var e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); },
    function () { G.atl = texture(2048, 2048, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, { mip: true }); var f = fbo(G.atl); use('atlas'); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.viewport(0, 0, 2048, 2048); full(); gl.deleteFramebuffer(f); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, G.atl); gl.generateMipmap(gl.TEXTURE_2D); },
    function () { G.moonT = cube(1024, gl.RGBA8); bake(G.moonT, 'moonbake', {}); }
  ];
  G.bakeLand = function (canvas) { var t = G.landT || (G.landT = gl.createTexture()); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); var A = gl.getExtension('EXT_texture_filter_anisotropic'); if (A) gl.texParameterf(gl.TEXTURE_2D, A.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  G.bakeEarth = function (canvas) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); G.earthT = cube(1024, gl.RGBA8); bake(G.earthT, 'earthbake', { map: t }); gl.deleteTexture(t); };
  G.bakeSky = function (slot, o) {      // o = { zen, mid, hor, gnd, nebA, nebB, glowC, glowD, star, neb, starK, starLow, seed }
    var c = G['sky' + slot] || (G['sky' + slot] = cube(1024, FMT)); bake(c, 'skybake', { uZen: o.zen, uMid: o.mid, uHor: o.hor, uGnd: o.gnd, uNebA: o.nebA || [0, 0, 0], uNebB: o.nebB || [0, 0, 0], uGlowC: o.glowC || [0, 0, 0], uGlowD: o.glowD || [0, 0, 1], uP: [o.star || 0, o.neb || 0, o.starK || 1, o.starLow || 0], uSeed: o.seed || 1 });
  };

  // ---------------------------------------------------------------- 立体
  G.meshes = [];
  G.mesh = function (d, o) {      // d = Kit.build() の結果
    o = o || {}; var m = { n: d.n, it: d.i instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, pan: o.pan || d.pan || 1, rad: d.rad, cap: 8, cnt: 0, I: new Float32Array(8 * 20), fx: !!o.fx, noSh: !!o.noShadow, name: o.name || '', lo: d.lo, hi: d.hi };
    m.vao = gl.createVertexArray(); gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d.v, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 24, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, 24, 20);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.i, gl.STATIC_DRAW); for (var i = 4; i < 9; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); G.meshes.push(m); return m;
  };
  var W1 = [1, 1, 1];
  G.put = function (m, b, p, s, o) {      // b = { r, u, f }、s = 大きさ（数か [x, y, z]）、o = { c 色のかけ算, e 光る強さ, f 白く光る, h 熱, s 種, k… }
    if (!m) return; var cam = G.cam, px = p[0] - G.org[0], py = p[1] - G.org[1], pz = p[2] - G.org[2], x = px - cam.p[0], y = py - cam.p[1], z = pz - cam.p[2], d = x * cam.b.f[0] + y * cam.b.f[1] + z * cam.b.f[2], sx, sy, sz; if (typeof s === 'number') sx = sy = sz = s; else if (s) { sx = s[0]; sy = s[1]; sz = s[2]; } else sx = sy = sz = 1;
    var R = m.rad * Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz)); if (d < -R - 60 || d - R > cam.far) return;
    if (m.cnt >= m.cap) { m.cap *= 2; var n = new Float32Array(m.cap * 20); n.set(m.I); m.I = n; }
    var I = m.I, i = m.cnt++ * 20, r = b.r, u = b.u, f = b.f; o = o || 0;
    I[i] = r[0] * sx; I[i + 1] = u[0] * sy; I[i + 2] = f[0] * sz; I[i + 3] = px; I[i + 4] = r[1] * sx; I[i + 5] = u[1] * sy; I[i + 6] = f[1] * sz; I[i + 7] = py; I[i + 8] = r[2] * sx; I[i + 9] = u[2] * sy; I[i + 10] = f[2] * sz; I[i + 11] = pz;
    var c = o.c || W1; I[i + 12] = c[0]; I[i + 13] = c[1]; I[i + 14] = c[2]; I[i + 15] = o.e === undefined ? 1 : o.e; I[i + 16] = o.f || 0; I[i + 17] = o.h || 0; I[i + 18] = o.s || 0; I[i + 19] = o.w || 0;
  };
  // 粒: 場所・大きさ・絵の番号・色・濃さ・足し算か（1 = 光、0 = けむり）・回り・縦横の比
  G.spr = function (x, y, z, size, fr, r, g, b, a, add, rot, asp) { if (G.nS >= 3600) return; var i = G.nS++ * 12, S = G.S; S[i] = x - G.org[0]; S[i + 1] = y - G.org[1]; S[i + 2] = z - G.org[2]; S[i + 3] = size; S[i + 4] = rot || 0; S[i + 5] = fr; S[i + 6] = add === undefined ? 1 : add; S[i + 7] = asp || 1; S[i + 8] = r; S[i + 9] = g; S[i + 10] = b; S[i + 11] = a; };
  // 光線: はじめ・終わり・太さ 2 つ・色・強さ・種類（0 弾 1 噴射 2 尾 3 いなずま 4 太い光線 5 線）
  G.strk = function (x0, y0, z0, x1, y1, z1, w0, w1, r, g, b, a, kind, seed) { if (G.nK >= 3600) return; var i = G.nK++ * 16, S = G.K, O = G.org; S[i] = x0 - O[0]; S[i + 1] = y0 - O[1]; S[i + 2] = z0 - O[2]; S[i + 3] = w0; S[i + 4] = x1 - O[0]; S[i + 5] = y1 - O[1]; S[i + 6] = z1 - O[2]; S[i + 7] = w1; S[i + 8] = r; S[i + 9] = g; S[i + 10] = b; S[i + 11] = a; S[i + 12] = kind || 0; S[i + 13] = 0; S[i + 14] = seed || 0; S[i + 15] = 0; };

  // ---------------------------------------------------------------- 画面の大きさ
  function rt(w, h, ms) {      // HDR の描き先（なめらか処理つき）
    if (G.R) { [G.R.c, G.R.d].forEach(function (x) { gl.deleteRenderbuffer(x); }); gl.deleteFramebuffer(G.R.f); gl.deleteFramebuffer(G.R.f2); gl.deleteTexture(G.R.t); G.R.bl.forEach(function (b) { gl.deleteTexture(b.t); gl.deleteFramebuffer(b.f); }); }
    var R = G.R = { w: w, h: h, ms: ms, bl: [] }; R.c = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.c); if (ms > 1) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, FMT, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, FMT, w, h);
    R.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.d); if (ms > 1) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT24, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    R.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, R.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, R.c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, R.d);
    R.t = texture(w, h, FMT, FF, FT); R.f2 = fbo(R.t); var x = w, y = h, i; for (i = 0; i < 5; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); var t = texture(x, y, FMT, FF, FT); R.bl.push({ t: t, f: fbo(t), w: x, h: y }); } gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  G.size = function (w, h) {      // w・h = 画面の実際の点の数。3D は G.scale 倍の細かさで描く
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var k = Math.min(1, 1600 / w) * G.scale, x = Math.max(320, Math.round(w * k / 2) * 2), y = Math.max(180, Math.round(h * k / 2) * 2), ms = G.q >= 2 ? 4 : G.q === 1 ? 2 : 1, a = gl.getInternalformatParameter(gl.RENDERBUFFER, FMT, gl.SAMPLES), mx = a && a.length ? a[0] : 0; ms = Math.min(ms, mx || 1);
    if (!G.R || G.R.w !== x || G.R.h !== y || G.R.ms !== ms) rt(x, y, ms); G.vw = w; G.vh = h;
  };

  // ---------------------------------------------------------------- 1 コマ
  function draw(list, progName, E) {
    var bound = false, tot = 0; for (var k = 0; k < list.length; k++) {
      var m = list[k]; if (!m.cnt) continue; if (!bound) bound = true; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, G.bI);
      if (m.cnt * 80 > (G.iCap || 1400 * 80)) { G.iCap = m.cnt * 160; gl.bufferData(gl.ARRAY_BUFFER, G.iCap, gl.DYNAMIC_DRAW); G.off = 0; }
      if (m.pass !== G.frame) { if ((G.off || 0) + m.cnt * 80 > (G.iCap || 1400 * 80)) { gl.bufferData(gl.ARRAY_BUFFER, G.iCap || 1400 * 80, gl.DYNAMIC_DRAW); G.off = 0; G.gen = (G.gen || 0) + 1; } m.off = G.off || 0; m.gen = G.gen; gl.bufferSubData(gl.ARRAY_BUFFER, m.off, m.I, 0, m.cnt * 20); G.off = m.off + m.cnt * 80; m.pass = G.frame; }
      else if (m.gen !== G.gen) { m.pass = -1; k--; continue; }
      for (var i = 0; i < 5; i++) gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 80, m.off + i * 16);
      if (progName !== 'shad') set('uPan', m.pan); gl.drawElementsInstanced(gl.TRIANGLES, m.n, m.it, 0, m.cnt); tot += m.n / 3 * m.cnt; G.stat.dc++;
    }
    return tot;
  }
  G.camera = function (p, b, fov, near, far) { var c = G.cam = { p: V.sub(p, G.org), b: b, fov: fov, near: near || 0.6, far: far || 5200 }; G.VP = M.mul4(M.persp(fov, G.R.w / G.R.h, c.near, c.far), M.view(c.p, b)); };
  G.frame = 0;
  G.begin = function () { G.frame++; for (var i = 0; i < G.meshes.length; i++) G.meshes[i].cnt = 0; G.nS = 0; G.nK = 0; G.nU = 0; };
  // 世界の場所 → 画面（0〜1、上が 0）と奥行き。照準の印を重ねるときに使う（道のカーブもふくめる）
  G.project = function (x, y, z) { x -= G.org[0]; y -= G.org[1]; z -= G.org[2]; var B = G.bend || [0, 0, 0, 0], d = Math.max(z - B[2], 0); d = d * d / (1 + d * B[3]); x += B[0] * d; y += B[1] * d; var m = G.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15], a = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, b = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; return [a * 0.5 + 0.5, 0.5 - b * 0.5, w]; };
  function m3(b) { return new Float32Array([b.r[0], b.r[1], b.r[2], b.u[0], b.u[1], b.u[2], b.f[0], b.f[1], b.f[2]]); }

  G.render = function (E) {
    var c = G.cam, R = G.R, asp = R.w / R.h, VP = G.VP, t = Math.tan(c.fov / 2), i, ray = new Float32Array([c.b.r[0] * t * asp, c.b.r[1] * t * asp, c.b.r[2] * t * asp, c.b.u[0] * t, c.b.u[1] * t, c.b.u[2] * t, c.b.f[0], c.b.f[1], c.b.f[2]]), op = [], fx = [], sR = m3(E.skyB || M.BASE); G.bend = E.bend || [0, 0, 0, 0]; G.stat = { dc: 0, tri: 0, spr: G.nS, str: G.nK }; G.off = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, G.bI); gl.bufferData(gl.ARRAY_BUFFER, G.iCap || 1400 * 80, gl.DYNAMIC_DRAW);
    G.meshes.forEach(function (m) { (m.fx ? fx : op).push(m); });
    var sunD = V.norm(E.sunD), envT = (G['sky' + (E.envSlot || E.skyA)] || G.skyA).t, shK = 0, SM = null;
    // 影
    if (E.shadow && G.q >= 1) {
      var S = E.shadow, b = M.look(V.mul(sunD, -1), Math.abs(sunD[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]), h = S.r, D = S.d || S.r * 3, e = V.mad(V.sub(S.c, G.org), sunD, D * 0.5), snap = h * 2 / 1024, q = [V.dot(e, b.r), V.dot(e, b.u)]; e = V.mad(V.mad(e, b.r, Math.round(q[0] / snap) * snap - q[0]), b.u, Math.round(q[1] / snap) * snap - q[1]);
      var O = new Float32Array(16); O[0] = 1 / h; O[5] = 1 / h; O[10] = 2 / D; O[14] = -1; O[15] = 1; SM = M.mul4(O, M.view(e, b)); shK = S.k === undefined ? 1 : S.k;
      gl.bindFramebuffer(gl.FRAMEBUFFER, G.shF); gl.viewport(0, 0, 1024, 1024); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); use('shad'); set('uVP', SM); draw(op.filter(function (m) { return !m.noSh; }), 'shad', E); gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.f); gl.viewport(0, 0, R.w, R.h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var L = (E.lights || []).slice(0, 4), PT = new Float32Array(16), PC = new Float32Array(12); for (i = 0; i < 4; i++) { var l = L[i]; if (l) { PT.set([l.x - G.org[0], l.y - G.org[1], l.z - G.org[2], l.r], i * 4); PC.set([l.c[0] * l.k, l.c[1] * l.k, l.c[2] * l.k], i * 3); } else PT.set([0, -9999, 0, 1], i * 4); }
    function common() { set('uVP', VP); set('uEye', c.p); set('uBend', G.bend); set('uSunD', sunD); set('uSunC', E.sunC); set('uUp', E.up); set('uDn', E.dn); set('uFogC', E.fogC || [0, 0, 0]); set('uFog', E.fog || [0, 0, 0, 0]); set('uEnvK', E.envK === undefined ? 1 : E.envK); set('uTime', E.time % 600); set('uSkyR', sR); set('uPt', PT); set('uPc', PC); }
    // 立体
    use('mesh'); common(); tex(0, gl.TEXTURE_CUBE_MAP, envT, 'uEnv'); tex(1, gl.TEXTURE_2D, G.noi, 'uNoi'); tex(2, gl.TEXTURE_2D, G.shT, 'uShad'); set('uShK', shK); if (SM) set('uSM', SM); G.stat.tri = draw(op, 'mesh', E);
    // 海
    if (E.sea) { gl.disable(gl.CULL_FACE); use('sea'); common(); tex(0, gl.TEXTURE_CUBE_MAP, envT, 'uEnv'); tex(1, gl.TEXTURE_2D, G.noi, 'uNoi'); var sc = E.sea.scl || 1, LD = E.sea.land; tex(2, gl.TEXTURE_2D, G.landT || G.noi, 'uLand'); set('uScl', sc); set('uCl', E.sea.cloud || 0); set('uLandK', LD && G.landT ? LD.k : 0); set('uLd', LD ? [LD.x, LD.z, 1 / LD.w, 1 / LD.h] : [0, 0, 1, 1]); set('uOff', [c.p[0] * 0, E.sea.y, E.sea.off % 100000]); set('uMoonD', E.sea.refD ? V.norm(E.sea.refD) : E.moon ? V.norm(E.moon.d) : [0, 1, 0]); set('uMoonC', E.sea.moonC || [1, 0.2, 0.25]); set('uDeep', E.sea.deep || [0.01, 0.02, 0.05]); set('uShip', E.sea.ship ? [E.sea.ship[0], E.sea.ship[1], E.sea.ship[2] - G.org[2]] : [0, 999, 0]); gl.bindVertexArray(G.vW); gl.drawElements(gl.TRIANGLES, G.nW, gl.UNSIGNED_SHORT, 0); }
    // 空
    gl.disable(gl.CULL_FACE); gl.depthMask(false); use('sky'); tex(0, gl.TEXTURE_CUBE_MAP, G['sky' + (E.skyA || 'A')].t, 'uA'); tex(1, gl.TEXTURE_CUBE_MAP, (G['sky' + (E.skyB2 || E.skyA || 'A')]).t, 'uB'); set('uMix', E.skyMix || 0); set('uK', E.skyK === undefined ? 1 : E.skyK); set('uRay', ray); set('uSkyR', sR); full();
    if (E.stars !== 0) { var sI = new Float32Array([sR[0], sR[3], sR[6], sR[1], sR[4], sR[7], sR[2], sR[5], sR[8]]), px = Math.max(1, R.h / 720); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); use('star'); set('uVP', VP); set('uInv', sI); set('uEye', c.p); set('uPx', [px * 2 / R.w, px * 2 / R.h]); set('uTime', E.time % 600); set('uK', E.stars === undefined ? 1 : E.stars); gl.bindVertexArray(G.vT); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.nT); }
    // 月・地球
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    [E.moon, E.earth].forEach(function (p, k) { if (!p) return; use('planet'); set('uRay', ray); set('uRot', m3(p.rot || M.BASE)); set('uC', V.norm(p.d)); set('uD', 1 / Math.sin(Math.min(1.5, p.ang))); set('uKind', k); set('uSunD', V.norm(p.sun || sunD)); set('uAtm', p.atm || (k ? [0.18, 0.42, 1.0] : [1, 0.16, 0.2])); set('uTint', p.tint || [1.5, 0.2, 0.2]); set('uBlue', p.blue || [0, 0, 0]); set('uK', p.k || 1); set('uTime', E.time % 600); set('uQ', [p.amb === undefined ? 0.2 : p.amb, p.vein || 0, 0, p.lum === undefined ? 1 : p.lum]); tex(0, gl.TEXTURE_CUBE_MAP, (k ? G.earthT : G.moonT).t, 'uTex'); full(); });
    // 光るもの
    if (fx.some(function (m) { return m.cnt; })) { use('fx'); common(); tex(1, gl.TEXTURE_2D, G.noi, 'uNoi'); draw(fx, 'fx', E); }
    if (G.nS) { use('spr'); set('uVP', VP); set('uBend', G.bend); set('uR', c.b.r); set('uU', c.b.u); set('uF', c.b.f); set('uEye', c.p); tex(0, gl.TEXTURE_2D, G.atl, 'uAt'); gl.bindVertexArray(G.vS); gl.bindBuffer(gl.ARRAY_BUFFER, G.bS); gl.bufferData(gl.ARRAY_BUFFER, G.S.byteLength, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.S, 0, G.nS * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.nS); }
    if (G.nK) { use('str'); set('uVP', VP); set('uBend', G.bend); set('uEye', c.p); set('uTime', E.time % 600); tex(1, gl.TEXTURE_2D, G.noi, 'uNoi'); gl.bindVertexArray(G.vK); gl.bindBuffer(gl.ARRAY_BUFFER, G.bK); gl.bufferData(gl.ARRAY_BUFFER, G.K.byteLength, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.K, 0, G.nK * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.nK); }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    // なめらか処理を 1 枚にまとめる → にじみ
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.f2); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    var F = E.post || {}, nb = R.bl.length, src = R.t, sw = R.w, shh = R.h; use('down');
    for (i = 0; i < nb; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, R.bl[i].f); gl.viewport(0, 0, R.bl[i].w, R.bl[i].h); tex(0, gl.TEXTURE_2D, src, 'uT'); set('uPx', [1 / sw, 1 / shh]); set('uTh', i ? 0 : F.th === undefined ? 0.85 : F.th); full(); src = R.bl[i].t; sw = R.bl[i].w; shh = R.bl[i].h; }
    use('up'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (i = nb - 1; i > 0; i--) { gl.bindFramebuffer(gl.FRAMEBUFFER, R.bl[i - 1].f); gl.viewport(0, 0, R.bl[i - 1].w, R.bl[i - 1].h); tex(0, gl.TEXTURE_2D, R.bl[i].t, 'uT'); set('uPx', [1 / R.bl[i].w, 1 / R.bl[i].h]); set('uK', 0.85); full(); }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G.vw, G.vh); use('post'); tex(0, gl.TEXTURE_2D, R.t, 'uT'); tex(1, gl.TEXTURE_2D, R.bl[0].t, 'uBl');
    set('uPx', [1 / R.w, 1 / R.h]); set('uBloom', F.bloom === undefined ? 0.42 : F.bloom); set('uExp', F.exp || 1); set('uBlur', F.blur || 0); set('uCa', F.ca || 0); set('uTime', E.time % 600); set('uFade', F.fade || 0); set('uFadeC', F.fadeC || [0, 0, 0]); set('uFlash', F.flash || [0, 0, 0]); set('uSat', F.sat === undefined ? 1.08 : F.sat); set('uTintA', F.tintA || [1, 1, 1]); set('uTintB', F.tintB || [1, 1, 1]); set('uCen', F.cen || [0.5, 0.5]); full(); G.uiDraw();
    gl.bindVertexArray(null);
  };

  // 画面に重ねる印: x・y = まん中（画面の点。上が 0）、hw・hh = 半分の幅と高さ、種類 0 かぎ枠 1 輪（p = どこまで、q = 太さ）2 ひし形 3 四角 4 三角 5 にじむ点 6 六角 7 十字 8 点線の輪
  var VS_UI = C0 + 'layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; uniform vec2 uRes; out vec2 vP; flat out vec4 vB; flat out vec2 vH; out vec4 vC; void main(){ vec2 q=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1))*2.-1.; vec2 p=q*(a.zw+1.5); float s=sin(b.x),k=cos(b.x); vec2 r=vec2(p.x*k-p.y*s,p.x*s+p.y*k)+a.xy; vP=p; vB=b; vH=a.zw; vC=c; gl_Position=vec4(r.x/uRes.x*2.-1.,1.-r.y/uRes.y*2.,0.,1.); }';
  var FS_UI = C0 + `in vec2 vP; flat in vec4 vB; flat in vec2 vH; in vec4 vC; out vec4 o; float bx(vec2 p,vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
void main(){ int k=int(vB.y+.5); float a=0.; vec2 p=vP,h=vH; float R=min(h.x,h.y),r=length(p),an=atan(p.x,-p.y)/6.28318; an=an<0.?an+1.:an;
 if(k==0){ float d=abs(bx(p,h-1.-vB.z))-vB.z; a=smoothstep(.7,-.4,d)*step(h.x*vB.w,abs(p.x))*step(h.y*vB.w,abs(p.y)); }
 else if(k==1){ float d=abs(r-(R-vB.w*.5-.5))-vB.w*.5; a=smoothstep(.7,-.4,d)*step(an,vB.z); }
 else if(k==2){ float d=abs(abs(p.x)+abs(p.y)-R+1.5+vB.z)-vB.z; a=smoothstep(1.,-.4,d)*step(vB.w*R,max(abs(p.x),abs(p.y))); }
 else if(k==3){ a=smoothstep(.7,-.4,bx(p,h-.5)); }
 else if(k==4){ vec2 q=p/h; a=smoothstep(.7,-.5,max((abs(q.x)-(q.y+1.)*.5)*h.x*.9,(q.y-1.)*h.y)); }
 else if(k==5){ a=pow(max(1.-r/R,0.),max(vB.z,.2)); }
 else if(k==6){ vec2 q=abs(p); float d=abs(max(q.x*.866+q.y*.5,q.y)-R*.9)-vB.z; a=smoothstep(.8,-.4,d); }
 else if(k==7){ vec2 q=abs(p); a=max(smoothstep(.7,-.4,q.x-vB.z)*step(vB.w*R,q.y),smoothstep(.7,-.4,q.y-vB.z)*step(vB.w*R,q.x)); }
 else { float d=abs(r-(R-vB.w*.5-.5))-vB.w*.5; a=smoothstep(.7,-.4,d)*step(.5,fract(an*vB.z)); }
 a*=vC.a; o=vec4(vC.rgb*a,a); }`;
  G.nU = 0; G.U = new Float32Array(420 * 12);
  G.ui = function (x, y, hw, hh, rot, kind, p, q, r, g, b, a) { if (G.nU >= 420) return; var i = G.nU++ * 12, S = G.U; S[i] = x; S[i + 1] = y; S[i + 2] = hw; S[i + 3] = hh; S[i + 4] = rot; S[i + 5] = kind; S[i + 6] = p; S[i + 7] = q; S[i + 8] = r; S[i + 9] = g; S[i + 10] = b; S[i + 11] = a; };
  G.uiDraw = function () { if (!G.nU) return; use('ui'); set('uRes', [G.vw, G.vh]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(G.vU); gl.bindBuffer(gl.ARRAY_BUFFER, G.bU); gl.bufferData(gl.ARRAY_BUFFER, G.U.byteLength, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.U, 0, G.nU * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.nU); gl.disable(gl.BLEND); gl.bindVertexArray(null); };

  // GPU の時間を測る（確認と、細かさの自動調整に使う。測れない所では null）
  var qs = [], qa = null; G.gpu = 0;
  G.qBegin = function () { if (!G.timer || qa || qs.length > 3) return; qa = gl.createQuery(); gl.beginQuery(G.timer.TIME_ELAPSED_EXT, qa); };
  G.qEnd = function () { if (qa) { gl.endQuery(G.timer.TIME_ELAPSED_EXT); qs.push(qa); qa = null; } while (qs.length && gl.getQueryParameter(qs[0], gl.QUERY_RESULT_AVAILABLE)) { var q = qs.shift(); if (!gl.getParameter(G.timer.GPU_DISJOINT_EXT)) { var ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; G.gpu = G.gpu ? G.gpu * 0.9 + ms * 0.1 : ms; } gl.deleteQuery(q); } };
})(typeof window !== 'undefined' ? window : globalThis);
