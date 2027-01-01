// 霊のむれと折り鶴。1 つの面に同じ形を何体ぶんも並べ、動きと場所は絵（_Anim・_Inst）から読む
Shader "Tsuru/Crowd"
{
    Properties { [NoScaleOffset] _Tex ("Picture", 2D) = "white" {} _Hull ("Outline", Float) = 0 [Enum(UnityEngine.Rendering.CullMode)] _Cull ("Cull", Float) = 2 _Paper ("Paper", Float) = 0 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Night.hlsl"
        TEXTURE2D(_Tex); SAMPLER(sampler_Tex); TEXTURE2D_FLOAT(_Inst); TEXTURE2D_FLOAT(_Anim);
        float _Hull, _Base, _Num, _Paper; float4 _Kl; float4 _CrowdL; float4 _CrowdRim;
        struct A { float3 p : POSITION; float3 n : NORMAL; float4 c : COLOR; float2 uv : TEXCOORD0; float4 b : TEXCOORD1; };      // b: x 骨, y ゆれ, z すそ（霧に消える）, w 何体め
        struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float2 uv : TEXCOORD2; half4 c : TEXCOORD3; half4 k : TEXCOORD4; half3 l : TEXCOORD5; float3 o : TEXCOORD6; };
        float4 I(int x, int y) { return LOAD_TEXTURE2D_LOD(_Inst, int2(x, y), 0); }
        // 1 秒 15 こまの動きを、前後のこまのあいだで なめらかにつなぐ（どの動きも、おわりに 1 行よけいに入っている）
        float4 AR(int x, int r, float f) { return lerp(LOAD_TEXTURE2D_LOD(_Anim, int2(x, r), 0), LOAD_TEXTURE2D_LOD(_Anim, int2(x, r + 1), 0), f); }
        float3x4 Bone(int b, float row) { int r = (int)row; float f = row - r; return float3x4(AR(b * 3, r, f), AR(b * 3 + 1, r, f), AR(b * 3 + 2, r, f)); }
        void Pose(A a, out float3 p, out float3 n, out float4 i2, out float4 i3, out float scale)
        {
            int k = (int)(a.b.w + _Base + 0.5), b = (int)(a.b.x + 0.5); float4 i0 = I(0, k), i1 = I(1, k); i2 = I(2, k); i3 = I(3, k); float3x4 m = Bone(b, i1.x); if (i1.z < 0.98) m = lerp(Bone(b, i1.y), m, i1.z); float t = _NightSet.w;
            float3 q = a.p; float w = a.b.y; q += float3(sin(t * 2.3 + i3.w * 6.3 + a.p.y * 3.0) * 0.045, 0, sin(t * 1.9 + i3.w * 9.1 + a.p.y * 2.2) * 0.055) * w; p = mul(m, float4(q, 1)); n = mul((float3x3)m, a.n);
            scale = i1.w; p *= scale; if (abs(i2.x) > 0.001) { float s, c; sincos(i2.x, s, c); float h = 0.95 * scale; p.y -= h; p.yz = float2(p.y * c - p.z * s, p.y * s + p.z * c); n.yz = float2(n.y * c - n.z * s, n.y * s + n.z * c); p.y += h; } if (_Paper > 0.5 && abs(i3.x) > 0.001) { float s, c; sincos(i3.x, s, c); p.xy = float2(p.x * c - p.y * s, p.x * s + p.y * c); n.xy = float2(n.x * c - n.y * s, n.x * s + n.y * c); }
            float s1, c1; sincos(i0.w, s1, c1); p = float3(p.x * c1 + p.z * s1, p.y, p.z * c1 - p.x * s1) + i0.xyz; n = float3(n.x * c1 + n.z * s1, n.y, n.z * c1 - n.x * s1);
        }
        V Vert(A a)
        {
            V o = (V)0; if (a.b.w > _Num - 0.5) { o.cs = float4(3, 3, 3, 1); return o; } float4 i2, i3; float sc; float3 p, n; Pose(a, p, n, i2, i3, sc); n = normalize(n); o.o = a.p; if (_Hull > 0) { float d = length(p - _WorldSpaceCameraPos); p += n * (min(_Hull * d, 0.018) * (1 - a.b.z)); } o.p = p; o.n = n; o.cs = TransformWorldToHClip(p); o.uv = a.uv; o.c = a.c; o.k = half4(i2.y, i2.z, a.b.z, i2.w); o.l = NightLamps(p, n) + i3.rgb * (_Paper > 0.5 ? 0 : 1); if (_Paper > 0.5) o.l = NightLamps(p, n) + i3.y; return o;
        }
        float Hash(float3 p) { p = frac(p * 0.3183099 + 0.1); p *= 17.0; return frac(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float Noise(float3 x) { float3 i = floor(x), f = frac(x); f = f * f * (3 - 2 * f); return lerp(lerp(lerp(Hash(i), Hash(i + float3(1, 0, 0)), f.x), lerp(Hash(i + float3(0, 1, 0)), Hash(i + float3(1, 1, 0)), f.x), f.y), lerp(lerp(Hash(i + float3(0, 0, 1)), Hash(i + float3(1, 0, 1)), f.x), lerp(Hash(i + float3(0, 1, 1)), Hash(i + float3(1, 1, 1)), f.x), f.y), f.z); }
        // 目から千鶴への筋をふさぐ霊は、あみ目にすかす（むれのまん中でも、千鶴を見うしなわないように）。千鶴の形に合わせて、たてに長い筒。_Thru 千鶴の胸 xyz, つよさ
        float4 _Thru;
        float See(float3 p)
        {
            if (_Thru.w < 0.004) return 0; float3 e = _WorldSpaceCameraPos, d = _Thru.xyz - e, q = p - e; float l = max(length(d), 0.1); d /= l; float t = dot(q, d); q -= d * t; q.y *= 0.5;
            return saturate((lerp(0.12, 0.78, saturate(t / l)) - length(q)) * 3.0) * saturate((l - 0.6 - t) * 2.0) * 0.72 * _Thru.w;
        }
        float4 Frag(V i, bool front : SV_IsFrontFace) : SV_Target
        {
            Door(i.cs, max(saturate((_NearFade.x - distance(i.p, _WorldSpaceCameraPos)) * _NearFade.y), See(i.p)));
            float flash = i.k.x, gone = i.k.y, mist = i.k.z; if (mist > 0.01) { float m = Noise(i.p * 5 + float3(0, -_NightSet.w * 0.9, 0)); Door(i.cs, saturate(mist * 1.25 - 0.12 + (m - 0.5) * 0.7)); } float edge = 0; if (gone > 0.002) { float d = Noise(i.o * 9) * 0.75 + Noise(i.o * 23) * 0.25 - gone * 1.15 + 0.08; clip(d); edge = saturate(1 - d * 9); }
            if (_Hull > 0) { float3 h = lerp(float3(0.055, 0.045, 0.085), _CrowdRim.rgb * 0.9, i.k.w); return float4(NightFog(h + flash * 0.16 + edge * float3(2.4, 1.3, 0.5), i.p), 1); }
            half4 t = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, i.uv); clip(t.a - 0.4); float3 n = normalize(front ? i.n : -i.n), v = normalize(_WorldSpaceCameraPos - i.p); float d = dot(n, _CrowdL.xyz); float s = smoothstep(-0.06, 0.06, d + (i.c.a - 0.5) * 0.7); float3 b = t.rgb * i.c.rgb; float3 c = b * lerp(_Kl.rgb * 0.60, _Kl.rgb * 1.12, s) + b * i.l; float r = pow(1 - saturate(dot(n, v)), 2.6); c += _CrowdRim.rgb * (r * (0.55 + 0.45 * s) * (0.5 + 0.9 * i.k.w)); if (_Paper > 0.5) c = b * lerp(float3(0.72, 0.74, 0.92), 1.12, s) * (0.92 + i.l * 0.5);
            if (i.c.a > 0.99 && _Paper < 0.5) c = b * (1.15 + 0.5 * i.k.w);
            { float fl = saturate(flash); c = lerp(c, c * 0.5 + float3(0.95, 0.78, 0.56), fl * fl * 0.72); } c += edge * float3(3.0, 1.5, 0.5); return float4(NightFog(c, i.p), 1);
        }
        ENDHLSL
        Pass { Name "Crowd" Tags { "LightMode" = "UniversalForward" } Cull [_Cull] ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            ENDHLSL }
        Pass { Name "Occ" Tags { "LightMode" = "TsuruOcc" } Cull [_Cull] ZWrite On HLSLPROGRAM
            #pragma vertex OV
            #pragma fragment OF
            float4 _Dr; struct O { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float g : TEXCOORD1; };
            O OV(A a) { O o; float4 i2, i3; float sc; float3 p, n; Pose(a, p, n, i2, i3, sc); o.p = p; o.g = a.b.z; o.cs = TransformWorldToHClip(p); return o; }
            float4 OF(O i) : SV_Target { Door(i.cs, i.g * 1.1); clip(0.36 - See(i.p)); return float4(0, dot(_Dr, float4(i.p, 1)), 0, 0); }
            ENDHLSL }
    }
}
