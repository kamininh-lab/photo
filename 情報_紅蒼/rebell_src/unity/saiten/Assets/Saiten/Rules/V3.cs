using System;

namespace Saiten
{
    /// <summary>3 つの数の組。Unity が無くても動くように、自分で持つ（きまりだけの部分は、クラウドの検査でも同じ式が走る）</summary>
    public struct V3
    {
        public float x, y, z;
        public V3(float x, float y, float z) { this.x = x; this.y = y; this.z = z; }
        public static readonly V3 zero = new V3(0, 0, 0), up = new V3(0, 1, 0), fwd = new V3(0, 0, 1), right = new V3(1, 0, 0);
        public static V3 operator +(V3 a, V3 b) { return new V3(a.x + b.x, a.y + b.y, a.z + b.z); }
        public static V3 operator -(V3 a, V3 b) { return new V3(a.x - b.x, a.y - b.y, a.z - b.z); }
        public static V3 operator -(V3 a) { return new V3(-a.x, -a.y, -a.z); }
        public static V3 operator *(V3 a, float k) { return new V3(a.x * k, a.y * k, a.z * k); }
        public static V3 operator *(float k, V3 a) { return new V3(a.x * k, a.y * k, a.z * k); }
        public float Sq { get { return x * x + y * y + z * z; } }
        public float Len { get { return MathF.Sqrt(x * x + y * y + z * z); } }
        /// <summary>水平の長さ</summary>
        public float Flat { get { return MathF.Sqrt(x * x + z * z); } }
        public V3 Unit { get { float l = Len; return l > 1e-9f ? new V3(x / l, y / l, z / l) : zero; } }
        public V3 Ground { get { return new V3(x, 0, z); } }
        public static float Dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
        public static V3 Cross(V3 a, V3 b) { return new V3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
        public static V3 Lerp(V3 a, V3 b, float t) { return new V3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t); }
        /// <summary>向き（ラジアン。0 = +z、右まわりに増える）</summary>
        public static V3 Dir(float yaw) { return new V3(MathF.Sin(yaw), 0, MathF.Cos(yaw)); }
        public float Yaw { get { return MathF.Atan2(x, z); } }
        public override string ToString() { return "(" + x.ToString("0.###") + "," + y.ToString("0.###") + "," + z.ToString("0.###") + ")"; }
    }

    /// <summary>回転（四元数）</summary>
    public struct Q4
    {
        public float x, y, z, w;
        public Q4(float x, float y, float z, float w) { this.x = x; this.y = y; this.z = z; this.w = w; }
        public static readonly Q4 id = new Q4(0, 0, 0, 1);
        public static Q4 operator *(Q4 a, Q4 b) { return new Q4(a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w, a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z); }
        public static V3 operator *(Q4 q, V3 v) { float tx = 2 * (q.y * v.z - q.z * v.y), ty = 2 * (q.z * v.x - q.x * v.z), tz = 2 * (q.x * v.y - q.y * v.x); return new V3(v.x + q.w * tx + q.y * tz - q.z * ty, v.y + q.w * ty + q.z * tx - q.x * tz, v.z + q.w * tz + q.x * ty - q.y * tx); }
        public Q4 Inv { get { return new Q4(-x, -y, -z, w); } }
        public Q4 Unit { get { float l = MathF.Sqrt(x * x + y * y + z * z + w * w); if (l < 1e-12f) return id; l = 1 / l; return new Q4(x * l, y * l, z * l, w * l); } }
        /// <summary>左右の向きだけを取り出す（かたむきを除く）</summary>
        public Q4 YawOnly { get { float l = MathF.Sqrt(y * y + w * w); return l < 1e-4f ? id : new Q4(0, y / l, 0, w / l); } }
        public static Q4 Axis(V3 ax, float rad) { float s = MathF.Sin(rad / 2); return new Q4(ax.x * s, ax.y * s, ax.z * s, MathF.Cos(rad / 2)); }
        /// <summary>x の軸で回す（正で鼻先が下がる）、z の軸で回す（正で右が上がる）</summary>
        public static Q4 Pit(float rad) { return new Q4(MathF.Sin(rad / 2), 0, 0, MathF.Cos(rad / 2)); } public static Q4 Rol(float rad) { return new Q4(0, 0, MathF.Sin(rad / 2), MathF.Cos(rad / 2)); }
        public static Q4 Yaw(float rad) { return new Q4(0, MathF.Sin(rad / 2), 0, MathF.Cos(rad / 2)); }
        /// <summary>a から b へ、いちばん短い回し方（どちらも長さ 1）</summary>
        public static Q4 FromTo(V3 a, V3 b)
        {
            float d = V3.Dot(a, b); if (d < -0.9999f) { var ax = V3.Cross(a, MathF.Abs(a.x) < 0.9f ? V3.right : V3.up).Unit; return new Q4(ax.x, ax.y, ax.z, 0); }
            var c = V3.Cross(a, b); return new Q4(c.x, c.y, c.z, 1 + d).Unit;
        }
        /// <summary>速い混ぜ方（近い回転どうし）</summary>
        public static Q4 Mix(Q4 a, Q4 b, float k) { float d = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w, u = d < 0 ? -k : k, v = 1 - k; return new Q4(a.x * v + b.x * u, a.y * v + b.y * u, a.z * v + b.z * u, a.w * v + b.w * u).Unit; }
        /// <summary>k 倍だけ回す（0 = 回さない, 1 = そのまま）</summary>
        public static Q4 Part(Q4 q, float k) { if (q.w < 0) q = new Q4(-q.x, -q.y, -q.z, -q.w); float s = MathF.Sqrt(q.x * q.x + q.y * q.y + q.z * q.z); if (s < 1e-7f) return id; float a = MathF.Atan2(s, q.w) * k, m = MathF.Sin(a) / s; return new Q4(q.x * m, q.y * m, q.z * m, MathF.Cos(a)); }
        /// <summary>列 X, Y, Z（直角な 3 本）から</summary>
        public static Q4 Basis(V3 X, V3 Y, V3 Z)
        {
            float t = X.x + Y.y + Z.z; if (t > 0) { float s = MathF.Sqrt(t + 1) * 2; return new Q4((Y.z - Z.y) / s, (Z.x - X.z) / s, (X.y - Y.x) / s, s / 4).Unit; }
            if (X.x > Y.y && X.x > Z.z) { float s = MathF.Sqrt(1 + X.x - Y.y - Z.z) * 2; return new Q4(s / 4, (X.y + Y.x) / s, (Z.x + X.z) / s, (Y.z - Z.y) / s).Unit; }
            if (Y.y > Z.z) { float s = MathF.Sqrt(1 + Y.y - X.x - Z.z) * 2; return new Q4((X.y + Y.x) / s, s / 4, (Y.z + Z.y) / s, (Z.x - X.z) / s).Unit; }
            { float s = MathF.Sqrt(1 + Z.z - X.x - Y.y) * 2; return new Q4((Z.x + X.z) / s, (Y.z + Z.y) / s, s / 4, (X.y - Y.x) / s).Unit; }
        }
    }

    /// <summary>よく使う式</summary>
    public static class Mt
    {
        public const float PI = 3.14159265f, TAU = 6.2831853f, D2R = 0.0174532925f;
        public static float Clamp(float v, float a, float b) { return v < a ? a : v > b ? b : v; }
        public static float Sat(float v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
        public static float Lerp(float a, float b, float t) { return a + (b - a) * t; }
        /// <summary>a〜b を、なめらかに 0〜1 へ</summary>
        public static float Step(float a, float b, float x) { float t = Sat((x - a) / (b - a)); return t * t * (3 - 2 * t); }
        public static float Wrap(float a) { a %= TAU; if (a > PI) a -= TAU; else if (a < -PI) a += TAU; return a; }
        /// <summary>角度を、1 回に d までで近づける</summary>
        public static float Turn(float a, float b, float d) { float q = Wrap(b - a); return a + Clamp(q, -d, d); }
        /// <summary>half 秒で半分まで近づく</summary>
        public static float Damp(float a, float b, float half, float dt) { return b + (a - b) * MathF.Pow(0.5f, dt / MathF.Max(half, 1e-4f)); }
        public static V3 Damp(V3 a, V3 b, float half, float dt) { return b + (a - b) * MathF.Pow(0.5f, dt / MathF.Max(half, 1e-4f)); }
        public static float DampAngle(float a, float b, float half, float dt) { return a + Wrap(b - a) * (1 - MathF.Pow(0.5f, dt / MathF.Max(half, 1e-4f))); }
        public static float Move(float a, float b, float d) { return MathF.Abs(b - a) <= d ? b : a + MathF.Sign(b - a) * d; }
        /// <summary>なめらかな揺れ（風など）</summary>
        public static float Wave(float t, float s) { return MathF.Sin(t + s) + 0.5f * MathF.Sin(2.03f * t + s * 1.7f) + 0.25f * MathF.Sin(3.1f * t + 2.3f * s); }
    }

    /// <summary>いつも同じ順で出る乱数</summary>
    public struct Rnd
    {
        uint s; public Rnd(uint seed) { s = seed * 2654435761u + 1013904223u; if (s == 0) s = 1; Next(); Next(); }
        public uint Next() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return s; }
        public float F { get { return (Next() & 0xffffff) / 16777216f; } }
        public float R(float a, float b) { return a + (b - a) * F; }
        public int I(int n) { return n <= 1 ? 0 : (int)(F * n); }
        public bool P(float p) { return F < p; }
    }
}
