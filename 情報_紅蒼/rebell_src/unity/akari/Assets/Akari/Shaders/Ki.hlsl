// 近くの木の、立て方と塗り（Ki.shader の二つの段が使う）
#define KZ_UKERU
#include "Sora.hlsl"
#include "Chika.hlsl"
TEXTURE2D(_Taka); SAMPLER(sampler_Taka); TEXTURE2D(_Nor); SAMPLER(sampler_Nor); TEXTURE2D(_Kage); SAMPLER(sampler_Kage); TEXTURE2D(_Riku); SAMPLER(sampler_Riku); TEXTURE2D(_Jimen); SAMPLER(sampler_Jimen); TEXTURE2D(_KiI); SAMPLER(sampler_KiI); TEXTURE2D(_KiR); SAMPLER(sampler_KiR); TEXTURE2D(_KiF); SAMPLER(sampler_KiF); TEXTURE2D(_Niji); SAMPLER(sampler_Niji);
// 輪ごとの表：0 内の輪、1 外の輪、2 並木、3 はるかな森（1 枚の板に、木を 4 本ならべる。KiTo.shader が RETSU を立てて使う）。中身は 数, 間（m）, 遠さ, 大きさ。どの輪かは、点の uv.w が持つ。_KiMae：見る向き xz と、見える角の cos。_KiYoko：画面の右
// （材に分けて持たせると、本物の Unity は、はじめの材の数字のまま全部を描く。SRP Batcher が、同じ塗りをまとめるため）
float4 _JimenK, _KiK[4], _KiMae, _KiYoko, _KiOku; float _Fuchi;      // _Fuchi：葉のふちを、点の中の細かい目（MSAA）でなめらかにするか（1 か 0）
struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; };
struct VO { float4 cs : SV_POSITION; float4 p : TEXCOORD0; float4 uv : TEXCOORD1; float4 c : TEXCOORD2; float4 a : TEXCOORD3; float4 b : TEXCOORD4; float4 k : TEXCOORD5; };      // p・c・a の 4 つめ：里の木が、家や裏山の影に入るかを見る場所
#include "Men.hlsl"
float2 H2(float2 p) { float3 q = frac(float3(p.xyx) * float3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return frac((q.xx + q.yz) * q.zy); }
float Midori(float3 a) { return (a.g - max(a.r, a.b)) / max(a.g, 0.004); }
// kage：日の側から見た影の絵のために、日へ向けて立てる
void Tate(VI i, bool kage, out VO o)
{
    int wa = (int)(i.uv.w + 0.5); bool ue = wa == 2, retsu = wa == 3;      // 並木：場所（pos.xz）・種（pos.y）・大きさ（uv.z）が決まっている木
    float4 K = _KiK[wa]; float uchi = wa == 1 ? _KiK[0].z : retsu ? _KiK[1].z : 0.0; o = (VO)0; o.cs = float4(2, 2, 2, 1);
    float n = K.x, s = K.y; float2 cam = _WorldSpaceCameraPos.xz + _Org.xz, cc = floor(cam / s), slot = i.uv.xy, id = ue ? floor(i.pos.xz * 3.0) : slot + floor((cc - slot) / n + 0.5) * n, r = H2(id + 7.0), r2 = H2(id + 91.0), r3 = H2(id + 177.0), w = ue ? i.pos.xz : (id + 0.08 + r * 0.84) * s, dv = w - cam; float dh = length(dv), cy = _WorldSpaceCameraPos.y + _Org.y;      // cy：見る人の高さ。輪の境は、上下もふくめた遠さで決める（高い所から真下を見た時に、木の立たない穴があかないように）
   
    bool niwa = false; if (wa == 0 && dh < 620.0 && SAMPLE_TEXTURE2D_LOD(_Niji, sampler_Niji, w / 65536.0, 0).r > 0.26 && ChikaW(w) > 0.5)
    {
        float sc = -9.0; float3 mk = 1.0; float2 w0 = w; [unroll] for (int k = 0; k < 6; k++) { float t = k * 2.4 + r.x * 6.28; float2 q = (id + 0.5 + float2(cos(t), sin(t)) * (0.10 + 0.075 * k)) * s; float3 l = Lin(SAMPLE_TEXTURE2D_LOD(_Chika, sampler_Chika, q * _ChikaK.w, 1).rgb); float v = Midori(l) * 0.6 - l.g * 4.0; if (v > sc) { sc = v; mk = l; w0 = q; } }
        niwa = Midori(mk) > 0.07 && mk.g < 0.105; if (niwa) { w = w0; dv = w - cam; dh = length(dv); }
    }
    if (dh > K.z || (!kage && dh > 60.0 && dot(dv, _KiMae.xy) < dh * _KiMae.z - (retsu ? 70.0 : 30.0)) || dh * dh + cy * cy < uchi * uchi * 0.49) return;
    float2 u = w / 65536.0, qj = abs(w - _JimenK.xy); bool uti = max(qj.x, qj.y) < _JimenK.z - 40.0; float h = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, u + 8.0 / 65536.0, 0).r; h *= h; float3 kg = SAMPLE_TEXTURE2D_LOD(_Kage, sampler_Kage, u, 0).rgb; float4 nr = SAMPLE_TEXTURE2D_LOD(_Nor, sampler_Nor, u, 0); float sd = (nr.b * 255.0 - 128.0) * 4.0;
    float3 al = Lin(uti ? SAMPLE_TEXTURE2D_LOD(_Jimen, sampler_Jimen, w * _JimenK.w, 2).rgb : SAMPLE_TEXTURE2D_LOD(_Riku, sampler_Riku, u, 0).rgb), a0 = uti ? Lin(SAMPLE_TEXTURE2D_LOD(_Jimen, sampler_Jimen, w * _JimenK.w, 0).rgb) : al; float cw = ChikaW(w); if (cw > 0.5) { float4 c1 = SAMPLE_TEXTURE2D_LOD(_Chika, sampler_Chika, w * _ChikaK.w, 1); if (!ue && c1.a * 255.0 < 185.0) return; a0 = Lin(c1.rgb); al = lerp(al, Lin(SAMPLE_TEXTURE2D_LOD(_Chika, sampler_Chika, w * _ChikaK.w, 3).rgb), 0.6); }
    // 森の木と、里の木（写真の上で、濃い緑の所だけ）
    { float2 g = nr.xy * 2.0 - 1.0; float hz = Hamazaka(sd, h, dot(g, g), cw); al = lerp(al, float3(0.0452, 0.0666, 0.0252), hz * (1.0 - smoothstep(0.20, 0.36, Midori(al)))); a0 = lerp(a0, al, hz); kg.r = max(kg.r, hz); }
    float fo = smoothstep(0.10, 0.26, Midori(al)) * saturate(kg.r * 1.5), sato = step(0.09, Midori(a0)) * step(a0.g, max(0.060, min(0.092, al.g * 0.80))) * step(r2.y, 0.90); bool mori = fo > 0.35 + 0.3 * r3.y; if (ue) mori = false; else if (!(mori || niwa || (sato > 0.5 && !retsu)) || sd < (retsu ? 26.0 : 9.0)) return;
    float2 ng = nr.xy * 2.0 - 1.0; float ny = 1.0 - dot(ng, ng); float3 Ns = normalize(float3(ng.x * 1.25, sqrt(saturate(ny)), ng.y * 1.25)); float nl = dot(Ns, _Hi.xyz);      // nl：斜面が、日をどれだけ正面から受けるか
    float2 kq = w - float2(60275.5, 50614.5); float ax = kq.x * 0.9018 - kq.y * 0.4321, az = kq.x * 0.4321 + kq.y * 0.9018; if (!ue && abs(ax) < 330.0 && abs(az) < 1400.0 && (!mori || abs(ax) < 170.0)) return;
    float T = r3.x < 0.80 ? floor(r3.x * 6.2499) : r3.x < (mori ? 0.86 : 0.93) ? 6.0 : (kg.g < 0.84 && h < 260.0 && wa == 0) ? 7.0 : 2.0; bool hama = sd < 62.0 && h < 9.0 && ny > 0.9; if (hama && r3.x < 0.34) T = 5.0; float z = K.w * (mori ? 0.84 + 0.62 * r2.x * r2.x : niwa ? 0.24 + 0.34 * r2.x * r2.x : 0.47 + 0.36 * r2.x); niwa = niwa && !mori; if (T == 7.0) z *= 0.74; if (mori) z *= lerp(1.0, 0.66, smoothstep(0.50, 0.95, SAMPLE_TEXTURE2D_LOD(_Niji, sampler_Niji, u, 0).r));      // 村のすぐ裏の木は、低い（灯りをともす家に、かぶさらないように）
    if (ue) { T = i.pos.y; z = i.uv.z; }
    float d = distance(float3(w.x, h, w.y) - _Org.xyz, _WorldSpaceCameraPos), dj = d * (1.0 + 0.16 * (r3.y - 0.5)); z *= (1.0 - smoothstep(K.z * 0.80, K.z * 0.93, dj)) * (uchi > 0.0 ? smoothstep(uchi * 0.80, uchi * 0.93, dj) : 1.0); if (z < 0.05) return;
    // 森の木は、となりと枝を組んで、ひとつづきの屋根（林冠）になる：幹が見えないように根もとを沈め、横へひろげ、すこし傾ける。坂では、坂の面を見る角で絵をえらぶ（坂の木は、谷の側へ張り出すので、上からの姿が見える）
    float si = mori ? 2.5 : niwa ? 1.9 : 0.0, wi = mori ? 1.04 + 0.30 * frac(r.x * 7.3) : niwa ? 1.15 : 1.0;
    h = min(h, Nemoto(w)); float3 b = float3(w.x, h - 0.2 - 0.4 * saturate(d / 1500.0) - si * z, w.y) - _Org.xyz; b.y -= Marumi(b); float3 c = b + float3(0.0, 5.3 * z, 0.0), V = kage ? normalize(_Hi.xyz + float3(0.0, 0.01, 0.0)) : normalize(_WorldSpaceCameraPos - c), X = cross(float3(0, 1, 0), -V); X = normalize(X + _KiYoko.xyz * smoothstep(0.90, 0.99, abs(V.y))); float3 Y = cross(-V, X); float ev = mori && !kage ? saturate(dot(V, normalize(float3(Ns.x * 0.85, Ns.y, Ns.z * 0.85)))) : V.y; float gs = 1.0;
    // 画面のすみの木は、広く写す時の伸びで、筆のあとのように斜めに引きのばされる。森の木の板は、画面と平行に立てて、伸びないようにする（その分、すきまがあかないように大きく）
    if (mori && !retsu && !kage) { float3 B = -_KiOku.xyz; float ct = max(dot(V, B), 0.4); float3 S = (V + B) / (1.0 + ct); float kx = dot(B, X), ky = dot(B, Y); X -= S * kx; Y -= S * ky; gs = 1.0 / sqrt(ct); }
    if (mori && !retsu) { float ka = (frac(r2.y * 5.7) - 0.5) * (0.36 + 0.5 * ev); float3 X0 = X; X = X0 * cos(ka) + Y * sin(ka); Y = Y * cos(ka) - X0 * sin(ka); }
    float dy = 0.0, hx = retsu ? 4.0 : 1.0, zu = 0.0;
    if (retsu)
    {
        // 板は、山の斜面にそって かたむく。見おろす角がきつい所では、上から写した写真の方が本物らしいので、ひっこむ。はしが森の外へ出る板は、立てない
        float2 sx = X.xz * 18.6 * z * wi; if (V.y > 0.62 || min(SAMPLE_TEXTURE2D_LOD(_Kage, sampler_Kage, (w + sx) / 65536.0, 0).r, SAMPLE_TEXTURE2D_LOD(_Kage, sampler_Kage, (w - sx) / 65536.0, 0).r) < 0.25) return;
        float2 wx = w + X.xz * i.pos.x * 24.8 * z * wi, vh = normalize(-V.xz), wo = w + vh * 40.0; float h2 = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, (wx + 8.0) / 65536.0, 0).r, h3 = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, (wo + 8.0) / 65536.0, 0).r; dy = min(h2 * h2, Nemoto(wx)) - h - 12.4 * z * smoothstep(0.34, 0.60, V.y);
        // zu：4 本の根もとを、次の列までの間で、ばらばらに奥へずらす（列が、しまに見えないように）。斜面の上り方と見おろす角から、画面での上へのずれ（木の丈をもとに）
        zu = clamp((K.y * 0.9 * ((h3 * h3 - h) / 40.0 + V.y)) / (12.4 * z), 0.0, 1.6);
    }
    float e = degrees(asin(clamp(ev, -1.0, 1.0))) + (r.y - 0.5) * 10.0, fr = e < 16.0 ? 0.0 : e < 41.0 ? 1.0 : e < 68.0 ? 2.0 : 3.0; bool ura = r.x > 0.5 && !retsu; float2 q = ue ? i.uv.xy : i.pos.xy; float3 pp = c + (X * q.x * hx * wi + Y * (q.y + zu * (q.y + 1.0))) * 6.2 * z * gs; pp += normalize(_WorldSpaceCameraPos - pp) * (1.6 + (mori && !retsu && !kage ? 3.0 * (0.92 - max(abs(q.x), abs(q.y))) : 0.0)) * z; pp.y += dy; pp += X * (q.y + 1.0) * sin(_Org.w * 1.1 + r.y * 6.28 + w.x * 0.02) * 0.05 * z;
    o.uv = float4((retsu ? 2.0 + 2.0 * q.x : T + 0.5 + (ura ? -0.5 : 0.5) * q.x) / 8.0, retsu ? fr : (fr + 0.5 + 0.5 * q.y) / 4.0, (q.y * 0.5 + 0.5) * (1.0 + zu), smoothstep(0.35, 0.85, ev));
    float3 L = _Hi.xyz, Hm = normalize(float3(V.x, 0.0001, V.z)); float lx = dot(L, X) * (ura ? -1.0 : 1.0), lf = dot(L, Hm); float3 la = float3(max(lx, 0.0), max(-lx, 0.0), max(L.y, 0.0)); o.b = float4(pow(max(lf, 0.0), 2.0), pow(max(-lf, 0.0), 2.0), lerp(0.64, 0.20, smoothstep(-0.05, 0.42, nl)) + (r2.x - 0.5) * -0.12, mori ? 0.86 : 0.2);
    al *= min(1.0, 0.125 / max(al.g, 0.002)); al.b = min(al.b, al.g * 0.66); al.r = min(al.r, al.g * (mori || retsu ? 1.02 : 0.90));      // となりの水や舗装の色を、葉にうつさない
    float3 ci = al * lerp(float3(0.90, 0.95, 1.05), float3(1.16, 1.06, 0.84), r2.y) * (mori ? 0.66 + 0.62 * r.y : 0.62 + 0.42 * r.y); if (mori && frac(r2.y * 13.7) > 0.93) ci *= float3(1.30, 1.22, 0.95); if (T == 6.0 && !retsu) ci *= float3(0.90, 0.94, 0.92); if (T == 7.0 && !retsu) ci *= float3(0.86, 0.90, 0.78); if (T == 5.0 && !retsu) ci = lerp(ci, float3(0.055, 0.085, 0.026), 0.6);
    float zz = kg.b * kg.b * 0.6; o.k = float4(smoothstep(zz - 0.012, zz + 0.04, _Hi.w + sqrt(h + 5.0) * 0.00056), kg.g, retsu ? zu : 0.020 * smoothstep(380.0, 900.0, d), retsu ? 1.0 + floor(r.x * 61.0) : mori ? 1.0 + r.y * 40.0 : 0.0); float3 ks = c + L * 4.6 * z + float3(0.0, 4.0 * z * q.y, 0.0) + X * (2.2 * z * q.x); o.p = float4(pp, ks.x); o.c = float4(ci, ks.y); o.a = float4(la * la, ks.z); o.cs = kage ? KzClip(pp + _Org.xyz) : TransformWorldToHClip(pp); return;
}
VO Vert(VI i) { VO o; Tate(i, false, o); return o; }
VO VertK(VI i) { VO o; Tate(i, true, o); return o; }
float4 FragK(VO i) : SV_Target { clip(SAMPLE_TEXTURE2D(_KiI, sampler_KiI, i.uv.xy).b - 0.42); return 0.0; }
float4 Frag(VO i) : SV_Target
{
    float2 uv = i.uv.xy; float v = i.uv.z; float3 iro = i.c.rgb; float hk = i.k.x;
#ifdef RETSU
    // 板の中の 4 本：種・丈・葉の色・根もとの場所を、1 本ずつ変える
    float ban = floor(uv.x * 8.0); float4 rr = frac(sin((ban + round(i.k.w) * 7.0) * float4(12.9898, 39.346, 73.156, 51.73)) * 43758.5453); float T = rr.x < 0.80 ? floor(rr.x * 6.2499) : rr.x < 0.87 ? 6.0 : 2.0, ta = 0.72 + 0.28 * rr.y; float2 gx = float2(ddx(uv.x), ddx(v) / (4.0 * ta)), gy = float2(ddy(uv.x), ddy(v) / (4.0 * ta)), f = abs(gx * float2(2048.0, 1024.0)) + abs(gy * float2(2048.0, 1024.0));
    v = (v - i.k.z * frac(rr.w * 2.0)) / ta; clip(min(v, 0.995 - v)); uv = float2((T + (rr.w > 0.5 ? frac(uv.x * 8.0) : 1.0 - frac(uv.x * 8.0))) / 8.0, (floor(uv.y + 0.5) + v) / 4.0); iro *= (0.90 + 0.20 * rr.z) * (T == 6.0 ? float3(0.86, 0.89, 0.93) : 1.0);
    #define KI(t, s) SAMPLE_TEXTURE2D_GRAD(t, s, uv, gx, gy).rgb
#else
    // 同じ絵でも、木ごとに樹冠の形をゆがめる（丸い木の並びに見えないように）
    if (i.k.w > 0.5) { float cu = floor(uv.x * 8.0), cv = floor(uv.y * 4.0); float2 l = frac(uv * float2(8.0, 4.0)), e = 4.0 * l * (1.0 - l); float p = i.k.w; l += (float2(sin(l.y * 6.0 + p * 3.1), sin(l.x * 6.5 + p * 4.7)) * (0.040 + 0.55 * i.k.z) + float2(sin(l.y * 17.0 + l.x * 5.0 + p * 5.3), sin(l.x * 16.0 - l.y * 6.0 + p * 2.9)) * i.k.z) * e.x * e.y; uv = (float2(cu, cv) + clamp(l, 0.006, 0.994)) / float2(8.0, 4.0); }
    float2 f = fwidth(uv * float2(2048.0, 1024.0));
    #define KI(t, s) SAMPLE_TEXTURE2D(t, s, uv).rgb
#endif
    float m = log2(max(max(f.x, f.y), 1.0)), ha = 0.0;
#ifndef RETSU
    // すぐ近くの木（絵の 1 点が、画面の 1 点より大きい）：同じ絵のまん中を 2.6 倍に細かくして、葉の明暗だけを重ねる。ぼけた葉に見えないように
    float chi = max(f.x, f.y), oki = saturate(2.2 - chi * 2.4); if (oki > 0.0) { float2 l = uv * float2(8.0, 4.0), g = abs(frac(l * 4.06 + i.k.w * 0.37) * 2.0 - 1.0), u2 = (floor(l) + 0.34 + 0.32 * g) / float2(8.0, 4.0); float sd = log2(max(chi * 2.6, 1.0)); ha = dot(SAMPLE_TEXTURE2D_LOD(_KiR, sampler_KiR, u2, sd).rgb - SAMPLE_TEXTURE2D_LOD(_KiR, sampler_KiR, u2, 3.6).rgb, 0.5) * oki; }
    // ヒカゲヘゴ：羽のような葉の、細かい小葉のすじ（絵の細かさでは出ない）を、近くでだけ重ねる。葉ごとに、すじの間と始まりを変える（輪に見えないように）。すじが 2 画素より細かくなる遠さでは消す（ちらつかないように）
    bool hego = uv.x > 0.875; float shoyo = 1.0, kire = 0.0; { float fr = floor(uv.y * 4.0); float2 l = frac(uv * float2(8.0, 4.0)) - float2(0.51, 0.625 - 0.012 * fr * fr); float ro = length(l), w = hego ? saturate(1.7 - 190.0 * fwidth(ro)) * smoothstep(0.02, 0.07, ro) : 0.0; if (w > 0.0) { float th = atan2(l.y, l.x + 1e-5) * 2.38732, ban = floor(th), h = frac(sin(ban * 12.9898) * 43758.5453), su = smoothstep(-0.9, 0.7, sin(310.0 * ro * (0.90 + 0.20 * h) - 13.0 * abs(sin(th * 3.14159265)) + 6.2832 * h + 1.3 * sin(ro * 53.0 + h * 9.0))); shoyo = lerp(1.0, 0.62 + 0.20 * h + 0.42 * su, w); kire = w * (1.0 - su); } }
#endif
    float3 q = KI(_KiI, sampler_KiI); q.b += ha * 0.8 * step(0.06, q.g);
#ifndef RETSU
    q.b -= kire * 0.24 * step(0.06, q.g);
#endif
    float a = q.b * (1.0 + m * 0.32) - 0.46 + 0.05 * min(m, 3.0); a = lerp(step(0.0, a), saturate(a / max(fwidth(a), 0.02) + 0.5), _Fuchi); clip(a - 0.06);
    float3 R = KI(_KiR, sampler_KiR), F = KI(_KiF, sampler_KiF);
#ifndef RETSU
    // 葉のかたまりの明暗を、まわりとの差でくっきりさせる（縮めて見える遠さでは、ちらつくので掛けない）
    float kuki = (hego ? 2.4 : 0.9) * saturate(1.0 - m), kl = m + (hego ? 3.0 : 1.6); if (kuki > 0.0) { R = max(R + (R - SAMPLE_TEXTURE2D_LOD(_KiR, sampler_KiR, uv, kl).rgb) * kuki, 0.0); F = max(F + (F - SAMPLE_TEXTURE2D_LOD(_KiF, sampler_KiF, uv, kl).rgb) * kuki, 0.0); }
#endif
    R *= R * 1.25; F *= F * 1.25;
    // となりの木のかげ：日が低いほど、梢だけに光が当たる
    float y = lerp(v, 0.40 + 0.85 * R.b, i.uv.w), ko = lerp(1.0, smoothstep(i.b.z - 0.14, i.b.z + 0.20, y), i.b.w), ao = F.b * lerp(1.0, saturate(y * 2.0 - 0.42), i.b.w * 0.85);
    float uzu = i.b.w > 0.5 ? lerp(0.34, 1.0, smoothstep(lerp(0.22, 0.02, i.uv.w), lerp(0.54, 0.40, i.uv.w), v)) : 1.0; float suke = 1.6;
    // 1 本が数点にしかならない遠さ（tii：1 に近いほど小さい）では、明暗をゆるめる。1 画素ごとの細かい光の点が、動いた時にちらつかないように
    float tii = smoothstep(3.0, 5.4, m); uzu = lerp(uzu, 0.74, 0.80 * tii); ko = lerp(ko, 0.52, 0.62 * tii); ao = lerp(ao, 0.66, 0.60 * tii); suke *= 1.0 - 0.70 * tii;
    float miki = step(q.g, 0.06); float3 al = miki > 0.5 ? float3(0.047, 0.055, 0.058) : iro * (0.70 + 1.9 * q.r * q.r * 1.3) * lerp(float3(1.10, 1.02, 0.86), float3(0.94, 1.0, 1.06), q.g) * 2.1;
    #ifndef RETSU
    if (i.b.w < 0.5 && hk > 0.0) hk *= KzS(float3(i.p.w, i.c.w, i.a.w) + _Org.xyz);      // 里の木には、家や裏山の影がかかる（頂点の段では読めない。Windows の D3D11 は、影の絵を画素の段でしか比べられない）
#endif
    float hi = dot(R, i.a.xyz) + F.r * i.b.x + F.g * i.b.y; 
    // 日かげと暮れの木：空の明るさは上から来る。葉のふちは まわりが空いているので、焼いた絵ではふちだけが光り、切りぬきの線に見える。ふちをおさえ、上からの光で丸みを出す
    float ak = ao * lerp(1.0, 0.56, smoothstep(0.34, 0.56, F.b)); float3 c = al * uzu * (_HiC.rgb * hi * ko * hk * 1.15 + (_AmU.rgb * (ak * 0.66 + R.b * 0.74) + _AmS.rgb * 0.56 * ak) * (0.35 + 0.65 * i.k.y)); c += al * float3(1.35, 1.1, 0.35) * _HiC.rgb * F.g * i.b.y * ko * hk * suke;
    
#ifndef RETSU
    if (miki < 0.5) c *= shoyo;
#endif
    c *= clamp(exp2(ha * 6.0), 0.25, 2.6); return float4(Dashi(Moya(c, i.p.xyz)), a);
}
