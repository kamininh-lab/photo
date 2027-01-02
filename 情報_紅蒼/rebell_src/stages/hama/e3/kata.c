// 立体（距離の場）を、上から平行に写して、点ごとの「部品の番号・向き・奥ゆき・かげ」を返す
// gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC -o kata.so kata.c -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>
#define NF 44
typedef struct { float x, y, z; } v3;
static inline v3 V(float x, float y, float z) { v3 r = { x, y, z }; return r; }
static inline v3 add(v3 a, v3 b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline v3 sub(v3 a, v3 b) { return V(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline v3 mul(v3 a, float k) { return V(a.x * k, a.y * k, a.z * k); }
static inline float dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(v3 a) { return sqrtf(dot(a, a)); }
static inline float mn(float a, float b) { return a < b ? a : b; }
static inline float mx(float a, float b) { return a > b ? a : b; }
static inline float cl(float a, float b, float c) { return a < b ? b : a > c ? c : a; }
static inline float mixf(float a, float b, float t) { return a + (b - a) * t; }
static inline float hy(float a, float b) { return sqrtf(a * a + b * b); }
static inline v3 loc(const float *m, v3 p) { return V(m[0] * p.x + m[1] * p.y + m[2] * p.z + m[3], m[4] * p.x + m[5] * p.y + m[6] * p.z + m[7], m[8] * p.x + m[9] * p.y + m[10] * p.z + m[11]); }
enum { ELL, CONE, BOX, ROT, PANEL, BEZ, TOR, EXT };

static float dell(const float *a, v3 p) { v3 q = V(p.x / a[0], p.y / a[1], p.z / a[2]), w = V(q.x / a[0], q.y / a[1], q.z / a[2]); float k0 = len(q), k1 = len(w); if (k1 < 1e-6f) return -mn(a[0], mn(a[1], a[2])); return k0 * (k0 - 1) / k1; }
// (0,0,0) から (0,h,0)。h r1 r2 sx sz
static float dcone(const float *a, v3 p) { float h = a[0], r1 = a[1], r2 = a[2], s = mn(1, mn(a[3], a[4])); p.x /= a[3]; p.z /= a[4]; float b = (r1 - r2) / h; if (b > .98f) b = .98f; if (b < -.98f) b = -.98f; float c = sqrtf(1 - b * b), q = hy(p.x, p.z), k = -b * q + c * p.y, d; if (k < 0) d = hy(q, p.y) - r1; else if (k > c * h) d = hy(q, p.y - h) - r2; else d = c * q + b * p.y - r1; return d * s; }
// 角の丸い箱。hx hy hz r 上すぼまり(x z)
static float dbox(const float *a, v3 p) { float v = cl((p.y / a[1] + 1) * .5f, 0, 1), kx = 1 - a[4] * v, kz = 1 - a[5] * v, r = a[3]; float qx = fabsf(p.x) - a[0] * kx + r, qy = fabsf(p.y) - a[1] + r, qz = fabsf(p.z) - a[2] * kz + r; return (hy(hy(mx(qx, 0), mx(qy, 0)), mx(qz, 0)) + mn(mx(qx, mx(qy, qz)), 0) - r) * (a[4] != 0 || a[5] != 0 ? .85f : 1); }
// 回した形。h r0..r5（下から上） sz かど ひだ数 ひだ下 ひだ上 位相 うすさ ゆれx ゆれz 丸み ねじり 折れ線か
static float drot(const float *a, v3 p)
{
    float h = a[0], y = cl(p.y, 0, h), v = y / h, f = v * 5; int i = (int)f; if (i > 4) i = 4; float t = f - i; const float *R = a + 1; float r, dr; if (a[18] > 0) { r = mixf(R[i], R[i + 1], t); dr = (R[i + 1] - R[i]) * 5 / h; } else { float p0 = i > 0 ? R[i - 1] : 2 * R[0] - R[1], p1 = R[i], p2 = R[i + 1], p3 = i < 4 ? R[i + 2] : 2 * R[5] - R[4]; r = .5f * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); dr = (p2 - p0) * .5f * 5 / h; }
    float w = 1 - v, x = p.x - a[14] * w * w, z = (p.z - a[15] * w * w) / a[7], q = hy(x, z), s = mn(1, a[7]), sl = 1; float ang = 0; if (a[8] > 0 || a[9] > 0) ang = atan2f(x, z);
    if (a[8] > 0) { float sg = 6.2831853f / a[8], m = ang + a[12]; m -= sg * floorf(m / sg + .5f); q *= cosf(m); }
    if (a[9] > 0) { float am = a[10] * w + a[11] * v; r *= 1 + am * cosf(a[9] * ang + a[12] + a[17] * v); sl += fabsf(am) * a[9] * .45f; }
    float d = (q - r) * s / (sqrtf(1 + dr * dr) * sl); if (a[13] > 0) d = fabsf(d) - a[13]; float e = mx(-p.y, p.y - h), c = a[16]; d += c; e += c; return mn(mx(d, e), 0) + hy(mx(d, 0), mx(e, 0)) - c;
}
// たれた布。上は y=0、下は -h。w0 w1 h t 波の数 波の深さ 位相 そり よこ流れ まるまり ぎざ ぎざ数 たね
static float dpanel(const float *a, v3 p)
{
    float h = a[2], v = cl(-p.y / h, 0, 1), u = p.x - a[8] * v * v, w = mixf(a[0], a[1], v), un = u / mx(w, .1f), z0 = a[7] * v * v + a[5] * (.25f + .75f * v) * sinf(a[4] * un * 3.14159f + a[6] + v * 1.3f) + a[9] * un * un; float s = 1 / sqrtf(1 + powf(a[5] * a[4] * 3.14f / mx(w, .1f), 2) * .6f + a[7] * a[7] * 1.5f / (h * h) + a[9] * a[9] * 1.5f / (w * w)); float d = fabsf(p.z - z0) * s - a[3];
    float bot = -h; if (a[10] > 0) { float q = un * a[11] + a[12]; float f = q - floorf(q); float n = sinf(floorf(q) * 12.9898f + a[12] * 7.1f) * 43758.5453f; n -= floorf(n); bot += a[10] * (fabsf(f - .5f) * 1.2f + n * .7f); }
    float e = mx(mx(p.y, bot - p.y) * .8f, (fabsf(u) - w) * .9f); return mn(mx(d, e), 0) + hy(mx(d, 0), mx(e, 0));
}
// まがった筒。p0 p1 p2 r0 r1 r2 ひらたさ n
static float dbez(const float *a, v3 p, float *T)
{
    v3 A = V(a[0], a[1], a[2]), B = V(a[3], a[4], a[5]), C = V(a[6], a[7], a[8]), q0 = sub(B, A), q1 = add(sub(A, mul(B, 2)), C); float best = 1e9f, bt = 0; for (int i = 0; i <= 8; i++) { float t = i / 8.f; v3 c = add(A, add(mul(q0, 2 * t), mul(q1, t * t))); float d = dot(sub(p, c), sub(p, c)); if (d < best) { best = d; bt = t; } }
    for (int i = 0; i < 3; i++) { v3 c = add(A, add(mul(q0, 2 * bt), mul(q1, bt * bt))), d1 = add(mul(q0, 2), mul(q1, 2 * bt)), e = sub(c, p); float g = dot(e, d1), g2 = dot(d1, d1) + dot(e, mul(q1, 2)); if (fabsf(g2) < 1e-6f) break; bt = cl(bt - g / g2, 0, 1); }
    float t = bt; v3 c = add(A, add(mul(q0, 2 * t), mul(q1, t * t))), e = sub(p, c); float r = t < .5f ? mixf(a[9], a[10], t * 2) : mixf(a[10], a[11], t * 2 - 1); *T = t; if (a[12] > 1) { v3 n = V(a[13], a[14], a[15]); float k = dot(e, n); v3 f = sub(e, mul(n, k)); return (sqrtf(dot(f, f) + k * k * a[12] * a[12]) - r) / a[12]; } return len(e) - r;
}
static float dtor(const float *a, v3 p) { p.z /= a[2]; float q = hy(p.x, p.z) - a[0]; return (hy(q, p.y * a[3]) - a[1]) * mn(1, a[2]) / mx(1, a[3]); }
// 平たい板。n 厚み 丸み 点(x,y)…
static float dext(const float *a, v3 p) { int n = (int)a[0]; const float *q = a + 3; float d = 1e9f, s = 1; for (int i = 0, j = n - 1; i < n; j = i, i++) { float ex = q[j * 2] - q[i * 2], ey = q[j * 2 + 1] - q[i * 2 + 1], wx = p.x - q[i * 2], wy = p.y - q[i * 2 + 1], t = cl((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-9f), 0, 1), bx = wx - ex * t, by = wy - ey * t; d = mn(d, bx * bx + by * by); int c1 = p.y >= q[i * 2 + 1], c2 = p.y < q[j * 2 + 1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s; } d = s * sqrtf(d) + a[2]; float w = fabsf(p.z) - a[1] + a[2]; return mn(mx(d, w), 0) + hy(mx(d, 0), mx(w, 0)) - a[2]; }

typedef struct { int n; const float *F; const int *I; } Scene;
static inline float prim(int ty, const float *f, v3 w, float *T) { v3 p = loc(f, w); const float *a = f + 20; switch (ty) { case ELL: return dell(a, p); case CONE: return dcone(a, p); case BOX: return dbox(a, p); case ROT: return drot(a, p); case PANEL: return dpanel(a, p); case BEZ: return dbez(a, p, T); case TOR: return dtor(a, p); case EXT: return dext(a, p); } return 1e9f; }
// 部品の番号つきの距離。組（grp）の中だけ、なめらかにつなぐ。op 1 = けずる、2 = 中だけ残す
static float map(const Scene *S, const int *cd, int nc, v3 p, int *id)
{
    float best = 1e9f, dg = 1e9f, di = 1e9f; int bi = -1, gi = -1, g = -999; for (int c = 0; c <= nc; c++)
    {
        int i = c < nc ? cd[c] : -1; int gg = i >= 0 ? S->I[i * 4 + 1] : -1000; if (gg != g) { if (g != -999 && dg < best) { best = dg; bi = gi; } if (i < 0) break; g = gg; dg = di = 1e9f; gi = i; }
        const float *f = S->F + i * NF; int op = S->I[i * 4 + 2]; float lb = len(sub(p, V(f[12], f[13], f[14]))) - f[15], k = f[16], T; if (op == 0) { if (lb > mn(best, dg) + k + .01f) continue; float d = prim(S->I[i * 4], f, p, &T) * f[18]; if (d < di) { di = d; gi = i; } if (k > 0 && dg < 1e8f) { float h = mx(k - fabsf(dg - d), 0) / k; dg = mn(dg, d) - h * h * k * .25f; } else dg = mn(dg, d); }
        else if (op == 1) { if (lb > 3 + k) continue; float d = -prim(S->I[i * 4], f, p, &T) * f[18]; if (k > 0) { float h = mx(k - fabsf(dg - d), 0) / k; float o = mx(dg, d) + h * h * k * .25f; if (d > dg) gi = i; dg = o; } else if (d > dg) { dg = d; gi = i; } }
        else { float d = prim(S->I[i * 4], f, p, &T) * f[18]; if (d > dg) dg = d; }
    }
    if (id) *id = bi; return best;
}
// 写す。x = (i+.5)/ss + x0、y = y1 - (j+.5)/ss。手前が +z
void utusu(int n, const float *F, const int *I, int W, int H, float x0, float y1, float ss, float z0, float z1, const float *L, int *oi, float *ol, float *on, float *oz, float *oa, float *os, float *ot)
{
    Scene S = { n, F, I }; const int T = 24; int tx = (W + T - 1) / T, ty = (H + T - 1) / T; int *all = malloc(sizeof(int) * (n + 1)); for (int i = 0; i < n; i++) all[i] = i; float hmax = -1e9f; for (int i = 0; i < n; i++) if (I[i * 4 + 2] == 0) hmax = mx(hmax, F[i * NF + 14] + F[i * NF + 15]); v3 l = V(L[0], L[1], L[2]);
#pragma omp parallel for schedule(dynamic, 1)
    for (int q = 0; q < tx * ty; q++)
    {
        int bx = q % tx * T, by = q / tx * T, *cd = malloc(sizeof(int) * (n + 1)), nc = 0; float ax = x0 + bx / ss, cx = x0 + (bx + T) / ss, ay = y1 - (by + T) / ss, cy = y1 - by / ss, zt = -1e9f; for (int i = 0; i < n; i++) { const float *f = F + i * NF; float dx = mx(mx(ax - f[12], f[12] - cx), 0), dy = mx(mx(ay - f[13], f[13] - cy), 0), R = f[15] + f[16] + .2f; if (dx * dx + dy * dy < R * R) { cd[nc++] = i; if (I[i * 4 + 2] == 0) zt = mx(zt, f[14] + f[15] + f[16]); } }
        for (int j = by; j < by + T && j < H; j++) for (int i = bx; i < bx + T && i < W; i++)
            {
                int o = j * W + i; oi[o] = -1; if (nc == 0) continue; v3 p = V(x0 + (i + .5f) / ss, y1 - (j + .5f) / ss, mn(zt + .1f, z1)); int id = -1, hit = 0; for (int s = 0; s < 160; s++) { float d = map(&S, cd, nc, p, &id); if (d < .018f) { hit = 1; break; } p.z -= mx(d * .82f, .012f); if (p.z < z0) break; } if (!hit || id < 0) continue;
                const float e = .07f; float a = map(&S, cd, nc, V(p.x + e, p.y - e, p.z - e), 0), b = map(&S, cd, nc, V(p.x - e, p.y - e, p.z + e), 0), c = map(&S, cd, nc, V(p.x - e, p.y + e, p.z - e), 0), d = map(&S, cd, nc, V(p.x + e, p.y + e, p.z + e), 0); v3 N = V(a - b - c + d, -a - b + c + d, -a + b - c + d); float ln = len(N); N = ln > 1e-9f ? mul(N, 1 / ln) : V(0, 0, 1);
                float ao = 0, k = 1; for (int s = 1; s < 5; s++) { float h = .35f + s * s * .42f; float m = map(&S, all, n, add(p, mul(N, h)), 0); ao += mx(0, h - m) * k / h; k *= .72f; } ao = cl(1 - ao * .62f, 0, 1);
                float sh = 1; if (dot(N, l) > 0) { float t = .5f; v3 p0 = add(p, mul(N, .18f)); for (int s = 0; s < 48; s++) { v3 r = add(p0, mul(l, t)); if (r.z > hmax + 1 || t > 70) break; float m = map(&S, all, n, r, 0); if (m < .02f) { sh = 0; break; } sh = mn(sh, 7 * m / t); t += mx(m * .9f, .12f); } } else sh = 0;
                const float *f = F + id * NF; v3 u = loc(f, p); float t = 0; if (I[id * 4] == BEZ) dbez(f + 20, u, &t); oi[o] = id; ol[o * 3] = u.x; ol[o * 3 + 1] = u.y; ol[o * 3 + 2] = u.z; on[o * 3] = N.x; on[o * 3 + 1] = N.y; on[o * 3 + 2] = N.z; oz[o] = p.z; oa[o] = ao; os[o] = sh; ot[o] = t;
            }
        free(cd);
    }
    free(all);
}
