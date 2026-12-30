// 鶴丸城の形（石垣・御殿・庭・空・水）。色は 1 枚の絵（城の絵の具箱）、光は点に焼きつけてある。
//   _Mode 0 ふつう 1 床（灯のうつりこみと、人の影） 2 空（霧と光をかけない） 3 水 4 葉・布（すかしぬき、ゆれる）
Shader "Tsuru/Stage"
{
    Properties { [NoScaleOffset] _Atlas ("Picture", 2D) = "white" {} _Mode ("Mode", Float) = 0 [Enum(UnityEngine.Rendering.CullMode)] _Cull ("Cull", Float) = 2 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Night.hlsl"
        TEXTURE2D(_Atlas); SAMPLER(sampler_Atlas);
        float _Mode, _Near, _Own; float4 _StageTint; float4 _StageBurn;      // x 焼ける広がり（0〜1）, y 高さ, z 時刻
        float4 _HeroAt[2]; float4x4 _HeroShM[2]; TEXTURE2D_SHADOW(_HeroSh0); TEXTURE2D_SHADOW(_HeroSh1); SAMPLER_CMP(sampler_LinearClampCompare);
        struct A { float3 p : POSITION; float3 n : NORMAL; float4 amb : COLOR; float2 uv : TEXCOORD0; float4 lamp : TEXCOORD1; };
        struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float2 uv : TEXCOORD2; half4 amb : TEXCOORD3; half4 lamp : TEXCOORD4; half3 dyn : TEXCOORD5; };
        // 舞台のように開く：カメラと千鶴のあいだの壁（_CutP の面より手前）と、千鶴をかくす柱や木（目から千鶴への筋のまわり。布と葉は、広めに）を、すかす。床は残す
        float4 _CutP, _CutS, _Thru;      // _CutP 面の向き xyz, 場所 / _CutS x つよさ, y 床の高さ / _Thru 千鶴の胸 xyz, つよさ
        float Hole(float3 p)
        {
            if (_CutS.x + _Thru.w < 0.004) return 0; float up = saturate((p.y - _CutS.y - 0.14) * 8.0); if (up <= 0) return 0;
            float3 e = _WorldSpaceCameraPos, d = _Thru.xyz - e, q = p - e; float lh = max(length(d.xz), 0.1), th = dot(q.xz, d.xz) / lh, l = length(d); d /= l;
            float k = saturate((_CutP.w - dot(_CutP.xyz, p)) * 8.0) * _CutS.x * saturate((lh + 0.5 - th) * 2.0);
            float t = dot(q, d), r = length(q - d * t); return max(k, saturate((lerp(_Mode > 3.5 ? 0.62 : 0.30, _Mode > 3.5 ? 2.4 : 1.15, saturate(t / l)) - r) * 2.5) * saturate(_Mode > 3.5 ? (l - 0.2 - t) * 4.0 : (l - 0.5 - t) * 2.0) * _Thru.w) * up;
        }
        float Hash(float2 p) { p = frac(p * float2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return frac((p.x + p.y) * p.x); }
        float Noise(float2 p) { float2 i = floor(p), f = frac(p); f = f * f * (3 - 2 * f); return lerp(lerp(Hash(i), Hash(i + float2(1, 0)), f.x), lerp(Hash(i + float2(0, 1)), Hash(i + float2(1, 1)), f.x), f.y); }
        V Vert(A a)
        {
            V o; float3 p = TransformObjectToWorld(a.p); float k = a.lamp.a * 255.0; if (_Mode > 3.5) { float w = saturate(k / 32.0), t = _NightSet.w; float s = sin(t * 1.3 + p.x * 0.7 + p.z * 0.5) + 0.5 * sin(t * 2.9 + p.x * 1.9 - p.z); p += float3(0.10, 0.02, 0.07) * (s * w); }
            o.p = p; o.cs = TransformWorldToHClip(p); o.n = TransformObjectToWorldNormal(a.n); o.uv = a.uv; o.amb = a.amb; o.lamp = a.lamp; o.dyn = _Mode > 1.5 && _Mode < 2.5 ? 0 : NightLamps(p, o.n); return o;
        }
        // 水：空の色と灯をうつす。細い波の筋（浮世絵の水のように、線で見せる）と、舟のまわりの輪、舟と人の影
        float4 _Boat, _BoatR, _Sun, _SunC;      // _Boat 場所 x,z と 向き cos,sin / _BoatR 半分の幅・長さ、へりの高さ（y）、つよさ / _Sun 日の向き xyz, 強さ / _SunC 日の色
        float InBoat(float2 q) { q -= _Boat.xy; float2 l = float2(q.x * _Boat.z - q.y * _Boat.w, q.x * _Boat.w + q.y * _Boat.z) / _BoatR.xy; return sqrt(l.x * l.x + pow(abs(l.y), 3.0)); }
        float3 Mizu(float3 p, float3 v, float3 amb, float3 lampB, float3 tex)
        {
            float2 q = p.xz; float t = _NightSet.w, dist = distance(p, _WorldSpaceCameraPos), nearK = saturate(1.0 - dist / 60.0);
            float n1 = Noise(q * 1.7 + t * 0.35), n2 = Noise(q * 1.7 + 7.3 - t * 0.30), n3 = Noise(q * 1.6 - t * 0.33 + 3.1), n4 = Noise(q * 1.8 + 11.7 + t * 0.28);
            float2 g = float2(n1 - n2, n3 - n4); float boat = 9.0, ds = 9.0; if (_BoatR.w > 0.01) { boat = InBoat(q); ds = (boat - 1.0) * _BoatR.x * 1.25; }
            float ring = 0.0; if (ds < 2.6) { float a = ds * 5.2 - t * 1.1 + n1 * 0.9; ring = saturate(1.0 - ds / 2.6) * saturate(ds * 6.0); g += normalize(q - _Boat.xy + 1e-3) * (cos(a) * ring * 0.55); }
            float3 wn = normalize(float3(g.x * 0.15, 1.0, g.y * 0.15)); float f = 0.06 + 0.94 * pow(1.0 - saturate(dot(v, wn)), 4.0); float3 r = reflect(-v, wn); r.y = abs(r.y);
            float3 c = amb * tex; float3 skyc = _StageTint.rgb * lerp(_NightFog.rgb * 1.25, _NightFog.rgb * 0.55, saturate(r.y * 1.6)); c = lerp(c, skyc, f);
            // 波の筋：まがった等高線を、とぎれとぎれに
            float2 w = q + float2(n2, n4) * 0.55; float h = Noise(w * float2(0.62, 1.15) + float2(t * 0.10, -t * 0.07)) + 0.45 * Noise(w * float2(1.5, 2.6) - t * 0.12); float k = h * 5.0, fw = max(fwidth(k), 1e-4), e = abs(frac(k) - 0.5);
            float wd = 0.045 + 0.05 * n3, ln = (1.0 - smoothstep(wd, wd + fw * 1.2, 0.5 - e)) * saturate(1.35 - fw * 2.2) * smoothstep(0.42, 0.62, Noise(q * 0.42 + 5.0 + t * 0.05)) * nearK;
            float3 lineC = skyc * 1.20 + amb * 0.34 + float3(0.014, 0.018, 0.034); c = lerp(c, lineC, ln * 0.55);
            float a0 = ds * 5.2 - t * 1.1 + n1 * 1.6, fr = max(fwidth(a0), 1e-3);
            if (_BoatR.w > 0.01 && ds < 2.8)
            {   // 舟のへりの、白い輪と、舟の影
                float wv = 0.5 + 0.5 * cos(a0); float rl = smoothstep(0.965 - fr * 0.10, 0.992, wv) * saturate(1.0 - ds / 2.4) * smoothstep(0.30, 0.55, n3 + 0.25 * saturate(1.0 - ds)); float edge = 1.0 - smoothstep(0.03, 0.09, ds + n2 * 0.05);
                c *= lerp(0.38, 1.0, saturate(ds * 2.2)); c = lerp(c, lineC * 1.5 + 0.02, saturate(rl * 0.50 + edge * 0.35) * _BoatR.w);
            }
            // うつりこみ：舟と、立っている人
            float hit = 0.0, man = 0.0; if (_BoatR.w > 0.01) { float2 dq = q - _Boat.xy; if (dot(dq, dq) < 90.0) { [unroll] for (int j = 0; j < 7; j++) { float s = 0.22 * exp2(float(j) * 0.72); float3 x = p + r * s; float ib = InBoat(x.xz); hit = max(hit, saturate((1.04 - ib) * 9.0) * saturate((_BoatR.z - x.y) * 7.0)); [unroll] for (int m = 0; m < 2; m++) { float2 dh = x.xz - _HeroAt[m].xz; float hy = x.y - _HeroAt[m].y; man = max(man, saturate((0.34 - length(dh)) * 9.0) * saturate((1.62 - hy) * 5.0) * saturate(hy * 6.0) * step(0.5, _HeroAt[m].w)); } } } }
            c = lerp(c, amb * float3(0.20, 0.10, 0.07), hit * 0.75); c = lerp(c, amb * float3(0.22, 0.05, 0.08), man * 0.7);
            [unroll] for (int i = 0; i < 6; i++) { float3 d = _LampP[i].xyz - p; float l = length(d); float s = pow(saturate(dot(r, d / max(l, 0.01))), 90.0); s = lerp(s, smoothstep(0.35, 0.60, s), 0.6); c += _LampC[i].rgb * (s * saturate(1.2 - l / max(_LampP[i].w * 3.5, 0.1)) * 0.8 * (1.0 - hit)); }
            if (_Sun.w > 0.001) { float s = saturate(dot(r, _Sun.xyz)); float a = pow(s, 160.0), b = pow(s, 14.0); c = lerp(c, _SunC.rgb, saturate((smoothstep(0.22, 0.50, a) * 0.80 + b * 0.16) * _Sun.w) * (1.0 - hit)); }
            c += lampB * ((0.35 + 0.65 * n3) * 0.55); return c;
        }
        float3 SunSky(float3 c, float s, float own) { float k = _Sun.w * (1.0 - own); c = lerp(c, _SunC.rgb, saturate(pow(s, 700.0) * 0.42 * k)); return lerp(c, float3(1.02, 0.80, 0.62), saturate((pow(s, 60.0) * 0.42 + pow(s, 9.0) * 0.16) * k)); }
        half HeroShadow(float3 p)
        {
            half s = 1; float3 a = p - _HeroAt[0].xyz; if (_HeroAt[0].w > 0.5 && dot(a.xz, a.xz) < 9.0) { float4 q = mul(_HeroShM[0], float4(p, 1)); if (all(abs(q.xy - 0.5) < 0.49)) s = SAMPLE_TEXTURE2D_SHADOW(_HeroSh0, sampler_LinearClampCompare, q.xyz); }
            a = p - _HeroAt[1].xyz; if (_HeroAt[1].w > 0.5 && dot(a.xz, a.xz) < 9.0) { float4 q = mul(_HeroShM[1], float4(p, 1)); if (all(abs(q.xy - 0.5) < 0.49)) s = min(s, SAMPLE_TEXTURE2D_SHADOW(_HeroSh1, sampler_LinearClampCompare, q.xyz)); } return s;
        }
        float4 Frag(V i, bool front : SV_IsFrontFace) : SV_Target
        {
            half4 t = SAMPLE_TEXTURE2D(_Atlas, sampler_Atlas, i.uv); float glow = i.amb.a; float3 c; if (_Near > 0.01) Door(i.cs, saturate((_Near - distance(i.p, _WorldSpaceCameraPos)) * 0.9));      // 留守居の手や袖が、カメラと千鶴のあいだに来たら、すかす
            if (_Mode < 1.5 || _Mode > 3.5) Door(i.cs, Hole(i.p));
            if (_Mode > 1.5 && _Mode < 2.5) { c = t.rgb * i.amb.rgb * 2.0 * _StageTint.rgb; float cl = Noise(i.uv * 0 + i.n.xz * 6 / max(0.15, abs(i.n.y) + 0.12) + _NightSet.w * 0.012); c += (cl - 0.5) * 0.05 * i.lamp.rgb; if (_Sun.w > 0.001) c = SunSky(c, saturate(dot(normalize(i.p - _WorldSpaceCameraPos), _Sun.xyz)), glow); return float4(c, 1); }
            float3 n = normalize(front ? i.n : -i.n), v = normalize(_WorldSpaceCameraPos - i.p); float flick = 0.93 + 0.07 * sin(_NightSet.w * 9.1 + i.p.x * 0.9) * sin(_NightSet.w * 5.3 + i.p.z * 0.7);
            float3 L = i.amb.rgb * 2.0 * _NightSky.rgb + i.lamp.rgb * (2.0 * _NightSky.a * flick) + i.dyn;
            if (_Mode > 2.5 && _Mode < 3.5)
                return float4(NightFog(Mizu(i.p, v, i.amb.rgb * 2.0 * _NightSky.rgb, i.lamp.rgb, t.rgb), i.p), 1);      // 水
            if (_Mode > 3.5) clip(t.a - 0.42);
            c = t.rgb * L * _StageTint.rgb;
            if (_Mode > 0.5 && _Mode < 1.5)
            {   // 床：灯が、みがいた板や畳のへりに、うすくうつる
                float3 r = reflect(-v, n); float gl = i.lamp.a; float3 s = 0; if (gl > 0.02) { [unroll] for (int k = 0; k < 6; k++) { float3 d = _LampP[k].xyz - i.p; d.y *= 0.55; float l = length(d); s += _LampC[k].rgb * (pow(saturate(dot(r, d / max(l, 0.01))), 26.0) * saturate(1.0 - l / max(_LampP[k].w * 2.4, 0.1))); } s += i.lamp.rgb * pow(1 - saturate(dot(v, n)), 3.0) * 0.5; } c += s * gl * (0.35 + t.rgb);
                half sh = HeroShadow(i.p); c *= lerp(float3(0.42, 0.40, 0.56), 1, sh);
            }
            float kL = max(_NightSky.a, _Own); c = lerp(c, t.rgb * (0.15 + 1.9 * i.lamp.rgb) * (0.9 + 0.1 * flick) * kL, glow * saturate(kL));      // _Own：城の灯が消えていても、ともっている物（舟のあんどん）
            if (_StageBurn.x > 0.001) { float b = Noise(i.p.xz * 1.1 + i.p.y * 0.9) * 0.6 + Noise(i.p.xy * 3.3 + i.p.z * 2.1) * 0.4 + (i.p.y - _StageBurn.y) * 0.05, e = _StageBurn.x * 1.5 - 0.15; clip(b - e); c = lerp(float3(2.2, 0.75, 0.18), c, saturate((b - e) * 9)); }
            return float4(NightFog(c, i.p), 1);
        }
        ENDHLSL
        Pass { Name "Stage" Tags { "LightMode" = "UniversalForward" } Cull [_Cull] ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            ENDHLSL }
        // 線画（主人公の輪かく）の前をふさぐ物として、奥ゆきだけを写す
        Pass { Name "Occ" Tags { "LightMode" = "TsuruOcc" } Cull [_Cull] ZWrite On HLSLPROGRAM
            #pragma vertex OV
            #pragma fragment OF
            float4 _Dr; struct O { float4 cs : SV_POSITION; float3 p : TEXCOORD0; };
            O OV(A a) { O o; o.p = TransformObjectToWorld(a.p); o.cs = TransformWorldToHClip(o.p); return o; }
            float4 OF(O i) : SV_Target { if (_Mode < 1.5 || _Mode > 3.5) clip(0.5 - Hole(i.p)); return float4(0, dot(_Dr, float4(i.p, 1)), 0, 0); }
            ENDHLSL }
    }
}
