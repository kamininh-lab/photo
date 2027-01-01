// 魚の群れ。1 つの面に何百匹も入れておき、泳ぐ場所と体のうねりは、ここで計算する（計算は画像の部品がするので軽い）
//   群れの形：_Kind 0 = 輪になって回る, 1 = 道にそって流れる（_Path の点を通る）
Shader "Ryugu/Fish"
{
    Properties
    {
        _Back ("Back", Color) = (0.20, 0.42, 0.60, 1)
        _Side ("Side", Color) = (0.86, 0.94, 0.98, 1)
        _Belly ("Belly", Color) = (1.0, 0.98, 0.92, 1)
        _Band ("Band", Color) = (0.98, 0.84, 0.36, 1)
        _BandK ("Band place, width, strength, spots", Vector) = (0.10, 0.10, 0, 0)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+30" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            CBUFFER_START(UnityPerMaterial) float4 _Back, _Side, _Belly, _Band, _BandK; CBUFFER_END
            float4 _Path[24];     // xyz 道の点, w 広さ
            float4 _Sch;          // x 種類, y 速さ（m/秒）, z 体長（m）, w 時刻
            float4 _Cen;          // xyz 輪の中心, w 半径
            float4 _Fear;         // xyz こわい物の場所, w とどく広さ（負 = 寄ってくる）
            float4 _Spd;          // x 輪の高さの広がり, y 道の長さ（m）, z まとまり（1 = ゆるい）, w うねりの速さ
            struct A { float3 pos : POSITION; float4 r : TANGENT; float2 uv : TEXCOORD0; };      // pos = 体の中の点（長さ 1、頭が +z）, r = 1 匹ごとの乱れ 4 つ
            struct O { float4 cs : SV_POSITION; float3 wp : TEXCOORD0; float3 n : TEXCOORD1; float3 q : TEXCOORD2; float k : TEXCOORD3; };
            float3 Cat(float3 a, float3 b, float3 c, float3 d, float t) { return 0.5 * ((2.0 * b) + (c - a) * t + (2.0 * a - 5.0 * b + 4.0 * c - d) * t * t + (3.0 * b - a - 3.0 * c + d) * t * t * t); }
            float3 Where(float4 r, float t)
            {
                float3 w = float3(sin(t * 0.9 + r.x * 40.0), sin(t * 0.7 + r.y * 37.0), cos(t * 0.8 + r.z * 43.0));
                if (_Sch.x < 0.5) { float R = _Cen.w * (0.45 + 0.75 * sqrt(r.y)), a = r.x * 6.2832 + t * _Sch.y / max(R, 0.5); return _Cen.xyz + float3(cos(a) * R, (r.z - 0.5) * 2.0 * _Spd.x + sin(a * 2.0 + t * 0.4) * _Spd.x * 0.35, sin(a) * R) + w * 0.12 * _Spd.z; }
                float s = frac(r.x + t * _Sch.y / max(_Spd.y, 1.0)) * 21.0; int i = min((int)s, 20); float f = s - i; float4 b = _Path[i + 1], c = _Path[i + 2]; float3 p = Cat(_Path[i].xyz, b.xyz, c.xyz, _Path[i + 3].xyz, f), d = normalize(c.xyz - b.xyz), sx = normalize(cross(float3(0, 1, 0), d)), sy = cross(d, sx); float wd = lerp(b.w, c.w, f), an = r.y * 6.2832 + t * 0.25 + s * 0.35, rr = wd * sqrt(r.z); return p + (sx * cos(an) + sy * sin(an) * 0.75) * rr + w * 0.16 * _Spd.z;
            }
            O V(A i)
            {
                O o; float t = _Sch.w; float3 a = Where(i.r, t), b = Where(i.r, t + 0.12); if (abs(_Fear.w) > 0.01) { float3 e = a - _Fear.xyz; float d = length(e), k = saturate(1.0 - d / abs(_Fear.w)); float3 g = e / max(d, 0.05) * k * k * _Fear.w * (_Fear.w > 0.0 ? 0.9 : 0.35); a += g; b += g * 1.04; }
                float3 z = normalize(b - a + 1e-5), x = normalize(cross(float3(0, 1, 0), z)), y = cross(z, x); float sc = _Sch.z * (0.75 + 0.5 * i.r.w), bend = sin(t * _Spd.w * (0.8 + 0.4 * i.r.w) + i.r.x * 60.0 - i.pos.z * 4.2) * 0.13 * saturate(0.55 - i.pos.z) ; float3 q = i.pos; q.x += bend; float3 p = a + (x * q.x + y * q.y + z * q.z) * sc;
                if (_Sch.x > 0.5) { float s = frac(i.r.x + t * _Sch.y / max(_Spd.y, 1.0)); p = lerp(a, p, smoothstep(0.0, 0.05, s) * smoothstep(1.0, 0.95, s)); }
                o.wp = p; o.cs = TransformWorldToHClip(p); o.n = normalize(x * (i.pos.x > 0.0 ? 1.0 : -1.0) + y * i.pos.y * 3.0); o.q = i.pos; o.k = i.r.w; return o;
            }
            float4 F(O i, bool front : SV_IsFrontFace) : SV_Target
            {
                float y = i.q.y * 5.0; float3 c = lerp(_Side.rgb, _Back.rgb, smoothstep(0.10, 0.24, y)); c = lerp(c, _Belly.rgb, smoothstep(-0.18, -0.40, y)); c = lerp(c, _Band.rgb, step(abs(i.q.y * 5.0 - _BandK.x), _BandK.y) * _BandK.z); float2 e = float2(i.q.z - 0.36, i.q.y - 0.022); float ey = length(e * float2(1.0, 1.0)); c = lerp(c, 1.0, step(ey, 0.030)); c = lerp(c, float3(0.06, 0.07, 0.12), step(ey, 0.021));
                float3 n = normalize(i.n), v = normalize(_WorldSpaceCameraPos - i.wp); float l = dot(n, _SeaSun.xyz) * 0.5 + 0.5, s = step(0.90, dot(n, normalize(_SeaSun.xyz + v))); c *= lerp(float3(0.62, 0.70, 0.90), 1.0, smoothstep(0.40, 0.46, l)); c += _SeaTop.rgb * s * 0.55; return float4(SeaFog(c * (1.0 + SeaNet(i.wp, float3(0, 1, 0)) * _SeaSun.w * 0.5), i.wp), 1.0);
            }
            ENDHLSL
        }
    }
}
