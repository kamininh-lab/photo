// 線画のための絵に、景色の奥ゆきだけを書く（岩の後ろにいる人の線が、前へ出ないように）。
//   使う側は、場所を作る式 float3 OccPos(OccA i) を先に書いてから、これを読みこむ
#ifndef RYUGU_OCC
#define RYUGU_OCC
float4 _Dr;
struct OccO { float4 cs : SV_POSITION; float d : TEXCOORD0; float3 w : TEXCOORD1; };
OccO OccV(OccA i) { OccO o; float3 w = OccPos(i); o.cs = TransformWorldToHClip(w); o.d = dot(_Dr, float4(w, 1.0)); o.w = w; return o; }
#ifndef OCC_DOOR
#define OCC_DOOR(cs, w)
#endif
float4 OccF(OccO i) : SV_Target { OCC_DOOR(i.cs, i.w); return float4(0.0, i.d, 0.0, 0.0); }
#endif
