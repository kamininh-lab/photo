// 地面の面の高さ。_Taka と sampler_Taka を宣言したあとに読みこむ
#ifndef AKARI_MEN
#define AKARI_MEN
float4 _Clip[8]; float4 _ClipN;
// 地面の面と同じ粗さで、高さを読む（遠い尾根の木が、面から浮かないように）
float Nemoto(float2 w) { float2 q = abs(w - _Clip[0].xy); float r = max(q.x, q.y), s = _Clip[0].z * exp2(clamp(ceil(log2(max(r / (_ClipN.x * _Clip[0].z), 1.0))), 0.0, 7.0)), t = saturate((r / (s * _ClipN.x) - 0.72) / 0.22), h = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, (w + 8.0) / 65536.0, max(log2(s / 16.0) + t, 0.0)).r; return h * h; }
#endif
