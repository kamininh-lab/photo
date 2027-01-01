// 島と海。1 枚の面で、陸も海も描く（海岸線は、線からの遠さの絵で決める）。地面の色は、空中写真（Jimen.cs が見る人のまわりへ貼る）と、その外は衛星の色
#define KZ_UKERU
#include "Sora.hlsl"
#include "Chika.hlsl"
TEXTURE2D(_Taka); SAMPLER(sampler_Taka); TEXTURE2D(_Nor); SAMPLER(sampler_Nor); TEXTURE2D(_Riku); SAMPLER(sampler_Riku); TEXTURE2D(_Kage); SAMPLER(sampler_Kage); TEXTURE2D(_Asa); SAMPLER(sampler_Asa); TEXTURE2D(_Jimen); SAMPLER(sampler_Jimen);
 TEXTURE2D(_Juka); SAMPLER(sampler_Juka); TEXTURE2D(_Nami); SAMPLER(sampler_Nami); TEXTURE2D(_Nami2); SAMPLER(sampler_Nami2); TEXTURE2D(_Mura); SAMPLER(sampler_Mura); TEXTURE2D(_Niji); SAMPLER(sampler_Niji); TEXTURE2D(_Akari); SAMPLER(sampler_Akari);
float4 _Clip[8]; float4 _ClipN;
float4 _KiHiro;      // 木の立つ遠さ。y は、はるかな森（見おろす角がきつい所では、ひっこむ）
float4 _Miokuri;      // x：最後の見送りで、村の明かりが強まる分（ふだんは 1）
float4 _JimenK;      // 地面の写真：見る人の xz, 貼りおえた広さ（m）, 1 / 絵の幅
static const float KEN = 65536.0;
float Takasa(float2 w, float lod) { float h = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, (w + 8.0) / KEN, lod).r; return h * h; }
struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; };
struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 w : TEXCOORD1; nointerpolation float4 uchi : TEXCOORD2; };
VO Vert(VI i)
{
    VO o; int l = (int)(i.pos.y + 0.5); float4 c = _Clip[l]; float n = _ClipN.x; float2 g = i.pos.xz; float t = saturate((max(abs(g.x), abs(g.y)) / n - 0.72) / 0.22); g -= frac(g * 0.5) * 2.0 * t;
    float2 w = c.xy + g * c.z; float h = Takasa(w, max(log2(c.z / 16.0) + t, 0.0)); o.w = float3(w.x, h, w.y); o.p = o.w - _Org.xyz; float3 q = o.p; q.y -= Marumi(q); o.cs = TransformWorldToHClip(q); o.p = q;
    o.uchi = l > 0 ? float4(_Clip[l - 1].xy, _Clip[l - 1].z * (n - 0.6), 1) : float4(0, 0, -1, 0); return o;
}
float KumoKage(float2 w) { if (_KumoK.z <= 0.0) return 1.0; float m = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, (w + _KumoK.xy) / _KumoK.w).r; return 1.0 - _KumoK.z * smoothstep(0.55, 0.68, m); }
float Hikage(float2 w, float h, out float4 kg) { kg = SAMPLE_TEXTURE2D(_Kage, sampler_Kage, w / KEN); float z = kg.b * kg.b * 0.6, e = _Hi.w + sqrt(max(h, 0.0)) * 0.00056; return smoothstep(z - 0.012, z + 0.040, e); }
// 写真の色（陸も、浅い海の底も、同じ絵に入っている）
// oku：山の中か（粗い写真だけの所の、小さな白い空き地は、近くで白い煙に見えるので、明るさをおさえる）
// tsu：まわりの明るさとの差（遠い森にも、木の一本ずつの明暗をのこす）
// ck：近くの写真（1 点 1 m）の a と、濃さ
// za zb zc：細かい模様。写真の 1 点より近くで見る時は、読む場所を模様でずらす（点と点のあいだが、ぼやけずに、草や土の形でまざる）
float3 Shashin(float2 w, float d, float oku, float3 za, float3 zb, float3 zc, out float tsu, out float2 ck)
{
    float2 q = abs(w - _JimenK.xy), j4 = ((zb.xy - 0.5) * 0.6 + zc.xy - 0.5) * float2(8.5, 9.5), j1 = ((za.xy - 0.5) * 0.5 + zb.xy - 0.5) * float2(1.9, 2.1); float k = saturate((_JimenK.z - max(q.x, q.y)) / 700.0); float3 j = Lin(SAMPLE_TEXTURE2D(_Jimen, sampler_Jimen, (w + j4) * _JimenK.w).rgb), m = Lin(SAMPLE_TEXTURE2D_BIAS(_Jimen, sampler_Jimen, w * _JimenK.w, 3.6).rgb); j /= 1.0 + 4.5 * oku * smoothstep(2600.0, 900.0, d) * max(max(j.r, j.g) - 0.09, 0.0); float3 c = lerp(Lin(SAMPLE_TEXTURE2D(_Riku, sampler_Riku, w / KEN).rgb), j, k); tsu = lerp(1.0, clamp((j.g + 0.004) / (m.g + 0.004), 0.35, 2.4), k);
    ck = float2(0.0, ChikaW(w)); float2 u = (w + j1) * _ChikaK.w; float4 t = SAMPLE_TEXTURE2D(_Chika, sampler_Chika, u); float3 tc = Lin(t.rgb), tb = Lin(SAMPLE_TEXTURE2D_LOD(_Chika, sampler_Chika, u, 1.8).rgb);
    // すぐ足もと（1 点が大きく伸びる所）では、強めずに、まわりの明るさへなじませる（車や白い舗装が、雪のようなむらにならないように）
    float ku = smoothstep(620.0, 170.0, d); tc *= clamp(1.0 + 0.85 * exp(-d / 700.0) * (1.0 - ku) * (tc.g - tb.g) / (tb.g + 0.01), 0.5, 1.9);
    if (ku > 0.0) { float3 tw = Lin(SAMPLE_TEXTURE2D_LOD(_Chika, sampler_Chika, u, 3.4).rgb); float r = (tc.g + 0.008) / (tw.g + 0.008), r2 = r > 1.0 ? 1.0 + (r - 1.0) / (1.0 + 1.7 * (r - 1.0)) : 1.0 - (1.0 - r) * 0.94; tc *= lerp(1.0, r2 / r, ku); tc.r = lerp(tc.r, min(tc.r, tc.g * max(1.22, tw.r / max(tw.g, 0.004) * 1.08)), ku); tc /= 1.0 + 1.5 * ku * max(tc.g - 0.14, 0.0); }
    ck.x = t.a; c = lerp(c, tc, ck.y); tsu = lerp(tsu, 1.0, ck.y); return c;
}
// kawa：海とつながらない、せまい水（川・水路・池）。底は暗い緑で、白い波は立たない
float3 Umi(float2 w, float sd, float3 V, float d, float hk, float4 kg, float3 soko, float W, float kawa)
{
    { float a = dot(soko, float3(0.30, 0.55, 0.15)), o = saturate((soko.r - soko.g * 0.96) / max(soko.g, 0.01) * 2.5); soko = lerp(soko, a * float3(0.80, 1.02, 0.98), o * (0.50 + 0.35 * _AmU.w)); }      // 浅い海の底の砂は、水の色をかぶる
    float T = _Org.w; float3 as = SAMPLE_TEXTURE2D(_Asa, sampler_Asa, w / KEN).rgb; float sh = as.r, hira = as.g * (1.0 - kawa); soko = lerp(soko, float3(0.026, 0.040, 0.026) * (0.55 + 3.2 * dot(soko, float3(0.30, 0.50, 0.20))), kawa);      // 浅さ、外海への開け
    // 波の傾き：長い波から短い波まで 4 段。遠くで見えなくなった分は、面のざらつきとして残す
    float2 r1 = float2(w.x * 0.8 - w.y * 0.6, w.x * 0.6 + w.y * 0.8), r2 = float2(w.x * 0.28 + w.y * 0.96, w.y * 0.28 - w.x * 0.96); float kaze = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, r1 / 5200.0 + T * 0.0004).r * 0.6 + SAMPLE_TEXTURE2D(_Mura, sampler_Mura, r2 / 1700.0 - T * 0.0011).r * 0.4; kaze = smoothstep(0.28, 0.66, kaze);
    float4 n1 = SAMPLE_TEXTURE2D(_Nami, sampler_Nami, w / 400.0 + float2(0.0062, -0.0170) * T), n2 = SAMPLE_TEXTURE2D(_Nami, sampler_Nami, r1 / 1130.0 + float2(0.0030, -0.0052) * T), n3 = SAMPLE_TEXTURE2D(_Nami2, sampler_Nami2, r2 / 52.0 + float2(0.022, -0.041) * T), n4 = SAMPLE_TEXTURE2D(_Nami2, sampler_Nami2, r1 / 15.7 + float2(-0.071, -0.060) * T);
    float una = smoothstep(0.20, 0.95, hira), shizuka = lerp(0.42, 1.0, una) * (1.0 - 0.6 * kawa), k3 = exp(-d / 1500.0), k4 = exp(-d / 420.0), k1 = exp(-d / 9000.0); float a = shizuka * lerp(0.62, 1.12, kaze) * (1.0 - 0.28 * saturate(_AmU.w * 1.6));
    float2 s = ((n1.xy - 0.5) * (0.07 + 0.25 * una) * k1 + (n2.xy - 0.5) * (0.05 + 0.17 * una) * exp(-d / 26000.0) + (n3.xy - 0.5) * 0.30 * k3 + (n4.xy - 0.5) * 0.26 * k4) * a; float va = a * a * (0.0036 + 0.0046 * (1.0 - k1) + 0.0036 * (1.0 - k3) + 0.0030 * (1.0 - k4)), zara = sqrt(va);
    float3 N = normalize(float3(-s.x, 1.0, -s.y)); float nv = saturate(dot(N, V)); float tei = smoothstep(0.130, 0.030, _Hi.y);      // 日の低さ。夕映えの海は、ななめに見るほど、空をよく映す（波のざらつきを入れた、水の映りの式）
    float F = lerp(0.02 + 0.98 * pow(1.0 - nv, 5.0) / (1.0 + 9.0 * zara), 0.02 + 0.98 * pow(1.0 - nv, 5.0 * exp(-2.69 * zara)) / (1.0 + 22.7 * zara * sqrt(zara)), tei); float3 R = reflect(-V, N); R.y = abs(R.y) + 0.02 + zara * lerp(0.9, 0.5, tei); R = normalize(R); float3 sora = SkyBase(R) + SkyGlow(R) * 0.15; sora = sora / (1.0 + max(max(sora.r, sora.g), sora.b) * 0.10);
    float3 E = _HiC.rgb * max(_Hi.y, 0.0) * hk + _AmU.rgb * pow(max(_AmS.w, 0.01), 0.62); float so = max(smoothstep(0.03, 0.62, sh), W * smoothstep(0.010, 0.035, dot(soko, float3(0.3, 0.5, 0.2)))); float3 fukai = float3(0.0032, 0.0165, 0.0370) * (1.0 + 2.2 * (s.x * 0.5 - s.y)) * lerp(0.92, 1.05, kaze); float3 c = lerp(fukai, soko * (0.72 + 1.1 * (n3.x - 0.5) * k3 + 0.5 * (n4.b - 0.3) * k4), so) * E; c = lerp(c, sora, F);
    // 日の道：波の一つ一つの面が、日をはね返す
    float3 H = normalize(V + _Hi.xyz); float2 q = H.xz / max(H.y, 0.05) + s; float g = va + 0.0011; float D = exp(-dot(q, q) / (2.0 * g)) / (6.2832 * g) / max(H.y * H.y * H.y * H.y, 0.02); float Fs = 0.02 + 0.98 * pow(1.0 - saturate(dot(V, H)), 5.0); float3 mi = _HiC.rgb * (D * Fs * 0.785 / max(nv, 0.06)); float mm = max(mi.r, max(mi.g, mi.b)); float ma = lerp(0.95, 0.62, smoothstep(0.010, 0.055, _Hi.y));
    // 沈む間ぎわ：地球は丸いので、沖の水には、まだ日が当たっている。日の道は、水平線の方へちぢみながら、消えていく
    float oki = dot(w - _Org.xz - _WorldSpaceCameraPos.xz, _Hi.xz) * 1.34e-7, yz = kg.b * kg.b * 0.6, hm = max(hk * saturate((_Hi.y + 0.012) * 60.0), smoothstep(yz - 0.0185, yz + 0.002, _Hi.w + oki) * smoothstep(0.040, 0.014, _Hi.y)); mi *= lerp(1.0, lerp(_HiC.rgb, _HiK.rgb, saturate(oki / 0.019)) / max(_HiC.rgb, 1e-4), tei); mi = lerp(mi, max(mi.r, mi.g) * float3(1.0, 0.38, 0.10), 0.40 * tei) * (0.50 + 0.72 * kaze) * (0.55 + 1.30 * n2.b);      // うすい照り返しが、赤茶のしみに見えないように、金色へ寄せる
    mm = max(mi.r, max(mi.g, mi.b)); c += mi * (ma * log(1.0 + mm / ma) / max(mm, 1e-4)) * hm;      // まぶしい所ほど、ゆるやかに明るくする（フィルムのように。白くつぶれた四角にしない）
    if (tei > 0.0)
    {
        // 見おろす角 V.y、明るい空の高さ el、日からの方角のずれ。たては波の傾きで、よこは空の明るい帯のはばで、ひろがる
        float2 hs = normalize(_Hi.xz + 1e-5), hv = normalize(-V.xz + 1e-5); float el = max(_Hi.y, 0.0) + 0.040, uy = max(V.y + el, 0.03), az = atan2(hv.x * hs.y - hv.y * hs.x, dot(hv, hs)), haba = lerp(0.26, 0.62, smoothstep(0.02, -0.07, _Hi.y)) / uy;
        float st = dot(s, hs), sy = dot(s, float2(hs.y, -hs.x)), gt = a * a * 0.0148 + 0.0010, gy = gt + haba * haba, tt = (V.y - el) * 0.5 - st * 0.7, ty = az / uy + sy; float3 Lh = normalize(float3(hs.x, el, hs.y)), yake = SkyBase(Lh) + SkyGlow(Lh) * 0.30; yake = yake / (1.0 + max(yake.r, yake.g) * 0.10);
        float cn = saturate((V.y + el) * 0.5 + 0.01), Fr = 0.02 + 0.98 * pow(1.0 - cn, 5.0);
        c += max(yake - sora * 0.6, 0.0) * (sqrt(0.0010 / gt) * haba / sqrt(gy) * exp(-tt * tt / (2.0 * gt) - ty * ty / (2.0 * gy)) * Fr * tei * (1.0 - 0.8 * kawa) * lerp(0.10, 1.0, smoothstep(0.42, 0.10, V.y)) * smoothstep(0.10, 0.60, length(V.xz)));      // 真下の海では、方角が決まらないので消す
    }
    // 川や水路の水面は、岸より低い。ほとんど真横から見る時は、水ではなく、岸の草が見える
    c = lerp(c, soko * E * 0.8, kawa * smoothstep(0.110, 0.035, V.y));
    // 岸へ寄せる波と、さんご礁のふちでくだける波。外海へ開けた所だけ、白くなる
    float f1 = SAMPLE_TEXTURE2D(_Nami, sampler_Nami, w / 96.0 + float2(0.004, 0.006) * T).b, f2 = SAMPLE_TEXTURE2D(_Nami2, sampler_Nami2, w.yx / 27.0 - float2(0.008, 0.005) * T).b, yura = SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, w / 1900.0, 4.5).r; float tk = exp(-d / 2600.0), t1 = exp(-d / 3200.0), aw = lerp(0.34, 0.406, tk) + (f1 - 0.347) * 0.62 * t1 + (f2 - 0.347) * 0.55 * exp(-d / 1100.0) + (n1.b - 0.347) * 0.55 * (1.0 - t1) * exp(-d / 18000.0);      // 遠いほど、大きなむらだけにする（1 画素より細かい泡は、点々に見える）
    float ph = frac(-sd / 24.0 + yura * 9.0 - T * 0.11), yose = smoothstep(0.0, 0.10, ph) * (1.0 - smoothstep(0.10, 0.75, ph)) * saturate(1.0 + sd / 44.0) * hira * hira * 0.95 + saturate(1.0 + sd / 5.0) * 0.85 * smoothstep(0.30, 0.75, hira);
    float kr = frac(sh * 3.2 + yura * 7.0 + T * 0.07), ishi = as.b * (0.30 + 0.95 * smoothstep(0.0, 0.12, kr) * (1.0 - smoothstep(0.15, 0.95, kr))) * (0.52 + 0.58 * smoothstep(0.08, 0.70, n1.b + n2.b * 0.5)); float m = saturate(yose + ishi); float fa = min(fwidth(aw) * 1.7, 0.60), shiro = smoothstep(1.0 - m - fa * 0.8, 1.30 - m * 0.75 + fa, aw) * saturate(m * 3.0);      // fa：遠くで点々にちらつかせず、ぼんやりした白い帯にする
    float hogu = smoothstep(0.80, 0.98, n1.b * (0.55 + 0.6 * kaze)) * smoothstep(0.45, 0.8, f2) * smoothstep(0.30, 0.85, hira) * tk * 0.5; shiro = max(shiro, hogu * (1.0 - so)) * exp(-d / 40000.0); c = lerp(c, (_HiC.rgb * max(_Hi.y * 1.15 + 0.06, 0.0) * hk + _AmU.rgb * 1.05) * 0.74, shiro * 0.90);
    // 村の灯りが、水にのびる
    if (_AmU.w > 0.01) { float2 v2 = normalize(V.xz + 1e-4); float3 li = 0.0; [unroll] for (int k = 1; k <= 4; k++) { float2 wq = w - v2 * (k * k * 26.0) + s * 130.0; li += SAMPLE_TEXTURE2D_LOD(_Niji, sampler_Niji, wq / KEN, 0).r * SAMPLE_TEXTURE2D_LOD(_Akari, sampler_Akari, wq / KEN, 0).r * (1.15 - k * 0.2); } c += li * li * float3(1.0, 0.52, 0.20) * 0.20 * _Miokuri.x * _AmU.w * (0.25 + F) * (1.0 - 0.9 * kawa); }
    return c;
}
float3 Riku(float2 w, float3 za, float3 zb, float3 zc, float h, float sd, float3 V, float d, float hk, float4 kg, float4 nr, float3 al, float tsu, float W)
{
    float2 g = nr.xy * 2.0 - 1.0; float g2 = dot(g, g);
    // 粗い写真だけの岸：陸の側に残った浅い海の青緑を、ぬれた砂と岩の色へ。砂と草のさかいは、模様でくっきり分ける（白い煙に見えないように）。坂は、低い木の森にする
    float hz = Hamazaka(sd, h, g2, W); al = lerp(al, float3(0.0452, 0.0666, 0.0252) * (0.62 + 0.76 * zc.x), hz * (1.0 - smoothstep(0.20, 0.36, (al.g - max(al.r, al.b)) / max(al.g, 0.004)))); kg.r = max(kg.r, hz);
    float ga = (1.0 - W) * (1.0 - smoothstep(700.0, 1500.0, d)) * (1.0 - hz) * (1.0 - saturate(kg.r * 1.5)), gan = ga * smoothstep(200.0, 120.0, sd);
    if (gan > 0.0) { float u = dot(al, float3(0.30, 0.55, 0.15)), ao = saturate((al.b - al.r * 0.78) / max(al.g, 0.01) * 4.0) * ga * smoothstep(64.0, 20.0, sd); al = lerp(al, u * float3(1.18, 1.0, 0.76), ao); float su0 = smoothstep(0.070, 0.090, u - 0.045 * smoothstep(40.0, 110.0, sd + (zc.x - 0.5) * 60.0) + (zc.y - 0.5) * 0.085 + (zb.y - 0.5) * 0.055 + (za.y - 0.5) * 0.030), nure = smoothstep(40.0, 16.0, sd + (zb.x - 0.5) * 22.0);
        // 水ぎわの暗い所は、草ではなく、ぬれた岩と砂。奥へ行くほど、草と低い木になる
        float3 kusa = u * float3(0.46, 0.56, 0.28) + float3(0.008, 0.013, 0.005), suna = max(u, 0.105) * float3(1.13, 1.0, 0.80); al = lerp(al, lerp(lerp(kusa, float3(0.078, 0.068, 0.053) * (0.55 + 0.9 * zb.z), nure), suna, su0), gan * 0.92); }
    float3 om = Sozai(al); al = lerp(al, dot(al, float3(0.30, 0.55, 0.15)), om.z * 0.45);
    float3 N = float3(g.x * 1.25, sqrt(saturate(1.0 - g2)), g.y * 1.25); N = normalize(N); float slope = 1.0 - N.y; float fo = smoothstep(0.10, 0.26, (al.g - max(al.r, al.b)) / max(al.g, 0.01)) * saturate(kg.r * 1.5);
    // 樹冠：空から見た、木の頭のならび（Juka.cs が焼いた絵。rg 面の傾き、b 低い日を隣の木がさえぎる角、a 葉の明るさ）。大きさを変えた 2 枚を、むらでまぜて、くりかえしを隠す
    float mu = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w / 1100.0).r, mu2 = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w.yx / 5200.0 + 0.3).r, mu3 = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w / 163.0).r; float4 jk = lerp(SAMPLE_TEXTURE2D(_Juka, sampler_Juka, w / 512.0), SAMPLE_TEXTURE2D(_Juka, sampler_Juka, w / 661.0 + 0.37), smoothstep(0.45, 0.55, mu));
    // ne：ほとんど横から見る斜面では、木の頭の絵が細長くのびて、筆のすじに見える。そこは、ならした明るさへもどす。yoi：暮れは、遠い木の粒の明暗もゆるめる
    float to = smoothstep(1400.0, 3200.0, d), yoi = 1.0 - smoothstep(0.015, 0.110, _Hi.y), ne = lerp(0.24, 1.0, smoothstep(0.08, lerp(0.42, 0.62, to), dot(N, V))), mk = clamp(1.0 + (jk.a * 2.0 - 1.0) * (1.0 + 2.2 * smoothstep(1800.0, 5600.0, d) * (1.0 - 0.85 * yoi)) * ne * (1.0 - 0.30 * yoi * to), 0.3, 1.9); al = lerp(al, al * mk * pow(max(tsu, 0.0), 0.95 - to * (0.25 + 0.30 * yoi)) * lerp(float3(0.80, 0.93, 1.08), float3(1.05, 1.02, 0.88), smoothstep(0.32, 0.68, mu2)) * lerp(float3(0.84, 0.90, 1.02), float3(1.16, 1.09, 0.94), smoothstep(0.25, 0.75, mu3)), fo);
    // 木の立つ所の下は、木かげ（すきまから、明るい地面が見えないように）。木のすぐ上を飛ぶ時は、まっ黒な穴に見えないように、低い草木のむらを見せる（shita）
    float shita = smoothstep(300.0, 110.0, d) * (_KiHiro.x > 2.0 ? 1.0 : 0.0); al = lerp(al, float3(0.050, 0.066, 0.026) * (0.30 + 1.9 * zb.x * zb.y * 2.0 * (0.55 + 0.9 * za.x)), fo * shita * 0.85); al *= 1.0 - fo * max((0.80 - 0.15 * shita - 0.26 * zb.x) * (1.0 - smoothstep(_KiHiro.x * 0.78, _KiHiro.x * 0.95, d)), 0.50 * (1.0 - smoothstep(_KiHiro.y * 0.78, _KiHiro.y * 0.95, d)) * (1.0 - smoothstep(0.24, 0.50, V.y)));
    // 岩はだ（急な海ぎわ。上から見た写真がのびる所）
    float iwa = saturate(slope * 6.0 - 1.5) * saturate(1.0 - sd / 90.0) * (1.0 - fo * 0.7); al = lerp(al, float3(0.145, 0.118, 0.092) * (0.45 + 1.05 * zb.z * zb.z * 4.0), iwa * 0.75);
    // 草・土・舗装：写真より細かい所を、色に合わせて足す。粗い写真しか無い所は、中くらいのむらも
    // kata：町なかの土は、踏みかためた地面や砂利なので、でこぼこを浅くする
    float hira = 1.0 - fo * 0.8, zb1 = dot(zb, om), kata = 1.0 - om.y * W * 0.64; al *= lerp(1.0, dot(za, om) * 2.0, (0.80 - 0.34 * om.y) * hira * (0.4 + 0.6 * kata)) * lerp(1.0, zb1 * 2.0, 0.72 * hira * kata) * lerp(1.0, dot(zc, om) * 2.0, 0.55 * hira * kata);
    // 低い日に、草や土のでこぼこが、かげを引く
    float deko = 1.0; if (d < 900.0 && hk > 0.01) { float2 l = normalize(_Hi.xz + 1e-4) * 0.24; deko = lerp(1.0, clamp(1.0 + (zb1 - dot(SAMPLE_TEXTURE2D(_Kome, sampler_Kome, KomeB(w + l)).rgb, om)) * 3.6, 0.22, 2.0), (1.0 - om.z * 0.7) * kata * hira * (1.0 - smoothstep(500.0, 900.0, d))); }
    // 日なたの木を見るか、日かげの側を見るか（日を背にするほど明るい）。草の葉は立っているので、低い日も受ける
    float nl = dot(N, _Hi.xyz), muki = dot(V, _Hi.xyz); float su = lerp(saturate(nl), saturate((nl + 0.16) / 1.16) * lerp(0.50, 1.00, muki * 0.5 + 0.5), fo); su = lerp(su, saturate(nl) * 0.55 + 0.15 + 0.09 * muki, (om.x * 0.85 + om.y * 0.30) * hira); 
    // 樹冠：木の頭の一つ一つが、低い日を受ける側と、隣の木のかげに入る側に分かれる（Juka.cs が焼いた絵。1 点が 5 m をこえる遠くでは、ならした明るさへもどる）
    float fp = length(fwidth(w)) * 0.7, kj = fo * (1.0 - smoothstep(4.5, 12.0, fp)) * ne; float2 jn = jk.xy * 2.0 - 1.0; float js = max(nl, 0.0), jd = 0.05 + 0.02 * fp, jl = smoothstep(jk.z * jk.z - jd, jk.z * jk.z + jd, js); float jf = saturate(dot(normalize(N + float3(jn.x, 0.0, jn.y) * 1.15), _Hi.xyz)) * jl / (0.80 * js + 0.012); su *= lerp(1.0, clamp(jf, 0.10, 3.0), kj);
    float3 kage = (_AmU.rgb * (0.5 + 0.5 * N.y) + _AmS.rgb * (1.0 - 0.6 * N.y)) * (0.30 + 0.70 * kg.g); kage *= lerp(1.0, 0.45 + 1.1 * jk.a, kj); float3 c = al * (_HiC.rgb * su * hk * deko + kage);
    // 夕日を透かす葉
    c += al * float3(1.3, 1.1, 0.35) * _HiC.rgb * pow(saturate(-muki), 4.0) * hk * fo * 0.32 * saturate(nl + 0.35);
    float li = SAMPLE_TEXTURE2D(_Niji, sampler_Niji, w / KEN).r; li *= li * SAMPLE_TEXTURE2D(_Akari, sampler_Akari, w / KEN).r; c += (al * 0.9 + 0.008) * float3(1.0, 0.50, 0.18) * li * (0.10 + 0.85 * _AmU.w) * 0.9 * _Miokuri.x * lerp(0.34, 1.0, smoothstep(350.0, 1300.0, d)); c += al * Tourou(float3(w.x, h, w.y), N) + lerp(al, dot(al, float3(0.33, 0.45, 0.22)), 0.65) * Toukou(float3(w.x, h, w.y), N); if (_Ashi[0].w > 0.0) c *= Ashi(w); return c;
}
float4 Frag(VO i) : SV_Target
{
    float2 iq = abs(i.w.xz - i.uchi.xy); clip(max(iq.x, iq.y) - i.uchi.z); float2 w = i.w.xz; float3 v = _WorldSpaceCameraPos - i.p; float d = length(v); float3 V = v / max(d, 0.01);
    bool soto = any(w < 0.0) || any(w > KEN); float4 nr = soto ? float4(0.5, 0.5, 0, 1) : SAMPLE_TEXTURE2D(_Nor, sampler_Nor, w / KEN); float n = SAMPLE_TEXTURE2D(_Nami2, sampler_Nami2, w / 83.0).b; float3 za = KomeA3(i.p.xz), zb = KomeB3(w), zc = KomeC3(w); float2 ck; float tsu; float3 al = Shashin(w, d, smoothstep(0.56, 0.62, nr.b), za, zb, zc, tsu, ck); float sd = (nr.b * 255.0 - 128.0) * 4.0 + (n - 0.35) * 7.0 * exp(-d / 2500.0), sc = (ck.x * 255.0 - 176.0) / 3.3 + (n - 0.35) * 1.2, kawa = ck.y * smoothstep(12.0, 24.0, sd - sc); sc = sc < -21.0 ? min(sc, sd) : sc > 21.0 ? max(sc, sd) : sc; sd = lerp(sd, sc, ck.y);
    // e：水ぎわのぼかし。遠さの数が跳ぶ所（水ぎわから 21 m）で線が出ないように、1 画素の広さまで
    float4 kg; float hk = Hikage(w, i.w.y, kg) * KumoKage(w); if (sd > -3.0) hk *= KzS(i.w + float3(0.0, 0.25, 0.0)); float e = clamp(min(fwidth(sd), length(fwidth(w))), lerp(0.8, 0.25, ck.y), 60.0); float k = smoothstep(-e, e, sd);
    float3 um = Umi(w, min(sd, 0.0), V, d, hk, kg, al, ck.y, kawa); float3 ri = Riku(w, za, zb, zc, i.w.y, max(sd, 0.0), V, d, hk, kg, nr, al, tsu, ck.y); ri *= lerp(0.62, 1.0, smoothstep(0.0, lerp(7.0, 3.0, ck.y), sd)); return float4(Dashi(Moya(lerp(um, ri, k), i.p)), 1.0);
}
