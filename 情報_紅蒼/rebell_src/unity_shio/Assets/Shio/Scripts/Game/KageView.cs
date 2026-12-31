using UnityEngine;
using UnityEngine.Rendering;

namespace Shio
{
    /// <summary>影の敵を描く。体と刃の形は、ここで式から作る。姿勢は、決まりの側の様子（St と時刻）から毎コマ決める</summary>
    public sealed class KageView
    {
        readonly Material mat; readonly Mesh[] body = new Mesh[4]; readonly Mesh blade, claw; readonly MaterialPropertyBlock[] mp = new MaterialPropertyBlock[16]; readonly float[] lean = new float[16], side = new float[16]; readonly Vector3[] drift = new Vector3[16]; readonly float[][] arm = new float[16][]; float time;
        static readonly int K0 = Shader.PropertyToID("_K0"), K1 = Shader.PropertyToID("_K1"), K2 = Shader.PropertyToID("_K2");
        public KageView(Shader s) { mat = new Material(s) { hideFlags = HideFlags.HideAndDontSave, renderQueue = 2005 }; mat.SetFloat("_Mode", 0); for (int i = 0; i < 16; i++) { mp[i] = new MaterialPropertyBlock(); arm[i] = new float[6]; } body[0] = Kage(false); body[1] = Kurage(); body[2] = body[3] = Kage(true); blade = Blade(0.96f, 0.105f, 0.030f); claw = Blade(1.9f, 0.27f, 0.055f); }

        static float Ss(float a, float b, float x) { return Mathx.Step(a, b, x); }
        /// <summary>三日月の面。c = まん中、r = 大きさ、turn = かたむき</summary>
        static void Face(MeshKit k, Vector3 c, float r, float turn, float bulge)
        {
            k.color = new Color(1, 0, 0, 0); int n = 16, o = k.Count; for (int i = 0; i <= n; i++) { float u = (float)i / n, a = Mathf.Lerp(-125, 125, u) * Mathf.Deg2Rad + turn, w = Mathf.Sin(u * Mathf.PI) * r * 0.62f; for (int e = 0; e < 2; e++) { float q = r - e * w; var d = new Vector3(Mathf.Sin(a), -Mathf.Cos(a), 0) * q; k.Point(c + d + Vector3.back * (d.x * d.x * bulge), new Vector2(u, e)); } } for (int i = 0; i < n; i++) { int p = o + i * 2; k.Quad(p, p + 1, p + 3, p + 2); }
            // 小さな目を、ひとつ
            var m = c + new Vector3(Mathf.Sin(turn) * r * 0.12f, r * 0.18f, 0.004f); o = k.Count; k.Point(m, Vector2.zero); for (int i = 0; i <= 10; i++) { float a = i * Mathf.PI * 2 / 10; k.Point(m + new Vector3(Mathf.Sin(a) * r * 0.13f, Mathf.Cos(a) * r * 0.20f, 0), Vector2.zero); if (i > 0) k.Tri(o, o + i + 1, o + i); }
        }
        /// <summary>衣をかぶった影。big = 大きな影（肩が広く、角がある）</summary>
        static Mesh Kage(bool big)
        {
            var k = new MeshKit(); float H = big ? 2.55f : 1.42f; float R(float v) { float hood = Mathf.Sin(Mathf.Clamp01((v - 0.66f) / 0.34f) * Mathf.PI * 0.5f); if (big) { float b = Mathf.Lerp(0.72f, 0.46f, Ss(0, 0.42f, v)) + 0.36f * Mathf.Exp(-Mathf.Pow((v - 0.64f) / 0.13f, 2)); return v > 0.76f ? Mathf.Lerp(b, 0.30f, Ss(0.76f, 0.84f, v)) * Mathf.Sqrt(Mathf.Clamp01((1 - v) / 0.17f)) : b; } float t = Mathf.Lerp(0.40f, 0.185f, Ss(0, 0.62f, v)) + 0.055f * Mathf.Exp(-Mathf.Pow((v - 0.62f) / 0.07f, 2)); return v > 0.68f ? Mathf.Lerp(t, 0.225f, Ss(0.68f, 0.78f, v)) * Mathf.Sqrt(Mathf.Clamp01((1 - v) / 0.24f)) : t; }
            k.Patch(big ? 40 : 28, big ? 40 : 30, (u, v) => { float a = u * Mathf.PI * 2, r = R(v), low = 1 - Ss(0, 0.5f, v); r *= 1 + low * (0.13f * Mathf.Sin(a * 5 + 0.4f) + 0.07f * Mathf.Sin(a * 9)); float y = v * H, z = -(big ? 0.20f : 0.30f) * Mathf.Pow(v, 7) - low * low * 0.16f, tip = Ss(0.93f, 1, v); y += tip * (big ? 0 : 0.10f); z -= tip * (big ? 0 : 0.17f); float fr = Mathf.Cos(a); if (v > 0.70f && v < 0.95f && fr > 0) r *= 1 - 0.22f * Ss(0.55f, 1, fr); return new Vector3(Mathf.Sin(a) * r * (big ? 1.08f : 1), y + 0.02f, Mathf.Cos(a) * r * (big ? 0.80f : 0.92f) + z); }, (u, v) => new Color(0, 0.10f + 0.90f * (1 - Ss(0, 0.62f, v)) + 0.8f * Ss(0.92f, 1, v), 1 - Ss(0, 0.34f, v), 0), null, true);
            if (big) { Face(k, new Vector3(0, 2.18f, 0.215f), 0.185f, 0.35f, 1.4f); foreach (int e in new[] { -1, 1 }) { k.color = new Color(0, 0.05f, 0, 0); k.Tube(new[] { new Vector3(e * 0.14f, 2.32f, -0.05f), new Vector3(e * 0.42f, 2.48f, -0.06f), new Vector3(e * 0.56f, 2.82f, 0.02f), new Vector3(e * 0.40f, 3.16f, 0.10f) }, v => 0.085f * Mathf.Pow(1 - v, 0.7f) + 0.002f, 8); } k.color = new Color(1, 0, 0, 0); k.Ball(new Vector3(0, 1.42f, 0.43f), new Vector3(0.13f, 0.17f, 0.06f), 12, 8); }
            else { Face(k, new Vector3(0, 1.165f, 0.150f), 0.125f, 0.35f, 2.2f); k.color = new Color(1, 0, 0, 0); k.Ball(new Vector3(0, 0.74f, 0.185f), new Vector3(0.055f, 0.075f, 0.035f), 10, 7); }
            return k.Build(big ? "oo" : "kage");
        }
        static Mesh Kurage()
        {
            var k = new MeshKit(); k.Patch(28, 14, (u, v) => { float a = u * Mathf.PI * 2, b = v * 1.75f, r = 0.40f * Mathf.Sin(b), hem = Ss(0.75f, 1, v); r *= 1 + hem * 0.10f * Mathf.Sin(a * 8); return new Vector3(Mathf.Sin(a) * r, 0.60f + 0.36f * Mathf.Cos(b), Mathf.Cos(a) * r); }, (u, v) => new Color(0, 0.35f * v * v, 0, 0), null, false);
            for (int i = 0; i < 9; i++) { float a = i * 6.2832f / 9, r = i % 3 == 0 ? 0.14f : 0.29f, L = i % 3 == 0 ? 1.0f : 0.72f; var o = new Vector3(Mathf.Sin(a) * r, 0.56f, Mathf.Cos(a) * r); var t = new Vector3(Mathf.Cos(a), 0, -Mathf.Sin(a)); k.Patch(1, 10, (u, v) => o + t * ((u - 0.5f) * 0.085f * (1 - v * 0.85f)) + Vector3.down * (L * v) + new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)) * (0.10f * Mathf.Sin(v * 3)), (u, v) => new Color(0, 0.25f + 1.35f * v, v * 0.75f, 0)); }
            Face(k, new Vector3(0, 0.735f, 0.385f), 0.115f, 0.35f, 1.3f); k.color = new Color(1, 0, 0, 0); k.Ball(new Vector3(0, 0.46f, 0), new Vector3(0.12f, 0.12f, 0.12f), 12, 8); return k.Build("kurage");
        }
        /// <summary>うでの刃。根もとが原点、+z へのびて、下へ反る。外のふちが光る</summary>
        static Mesh Blade(float L, float w, float t)
        {
            var k = new MeshKit(); Vector3 At(float v) { return new Vector3(0, L * (0.16f * Mathf.Sin(v * 2.4f) - 0.34f * v * v), L * v * (1 - 0.10f * v * v)); } k.Patch(4, 18, (u, v) => { var d = (At(Mathf.Min(1, v + 0.02f)) - At(Mathf.Max(0, v - 0.02f))).normalized; var n = Vector3.Cross(Vector3.right, d); float W = w * (0.35f + 0.65f * Mathf.Sin(Mathf.Min(1, v * 1.35f + 0.10f) * Mathf.PI * 0.5f)) * Mathf.Pow(1 - v, 0.55f) + 0.002f; int e = Mathf.RoundToInt(u * 4) % 4; return At(v) + (e == 0 ? -n * W * 1.3f : e == 2 ? n * W * 0.8f : Vector3.right * ((e == 1 ? 1 : -1) * t * (1 - v))); }, (u, v) => { int e = Mathf.RoundToInt(u * 4) % 4; return new Color(e == 0 ? 1 : 0, 0.35f * v * v, 0, 0); }); return k.Build("blade");
        }

        static readonly Color ICE = new Color(0.66f, 0.92f, 1.22f), ROSE = new Color(1.25f, 0.42f, 0.86f);
        public void Draw(World w, float dt, float fd)
        {
            time += fd; for (int i = 0; i < w.f.Length; i++)
            {
                var o = w.f[i]; if (!o.on || o.k.twin) continue; var K = o.k; bool oo = K.big, ku = K.shoots; float t = o.t, u = o.dur > 0 ? Mathf.Clamp01(t / o.dur) : 0; var f = V3.Dir(o.yaw); float v = V3.Dot(o.vel, f), s = o.vel.x * f.z - o.vel.z * f.x; bool wind = o.st == Foe.St.Wind, act = o.st == Foe.St.Act; float q = 1 - Mathf.Exp(-12 * dt);
                float L = Mathf.Clamp(v * 5, -30, 34), gone = 0, y = 0, sx = 1, sy = 1, ch = 0; Quaternion spin = Quaternion.identity; switch (o.st)
                {
                    case Foe.St.Rise: gone = 1 - Ss(0, 1, u); y = -0.5f * (1 - u) * K.tall * 0.4f; sy = 0.6f + 0.4f * u; break;
                    case Foe.St.Wind: ch = u; L = -16 * Ss(0, 0.6f, u); sy = 1 - 0.10f * Ss(0, 0.8f, u); sx = 1 + 0.06f * u; if (ku) { sy = 1 + 0.16f * u; sx = 1 - 0.12f * u; } break;
                    case Foe.St.Act: L = oo ? 26 : 36; ch = 1 - u; if (ku) { L = -20 * (1 - u); sy = 0.84f; sx = 1.12f; } break;
                    case Foe.St.Rest: L = (oo ? 24 : 18) * (1 - Ss(0.5f, 1, u)); break;
                    case Foe.St.Hurt: L = -34 * (1 - u) * (oo && o.broken <= 0 ? 0.4f : 1); if (o.broken > 0) L = 20; break;
                    case Foe.St.Air: spin = Quaternion.AngleAxis(-70 * Mathf.Clamp01(t * 3) + Mathf.Sin(t * 5) * 10, Vector3.right); break;
                    case Foe.St.Down: spin = Quaternion.AngleAxis(-82 * (1 - Ss(0.7f, 1, u)), Vector3.right); y = 0.12f; break;
                    case Foe.St.Fade: gone = Ss(0.05f, 0.95f, u); y = u * u * 0.8f; sy = 1 + 0.3f * u; sx = 1 - 0.25f * u; L = lean[i]; break;
                }
                if (o.st == Foe.St.Rise && t < 0.05f) { lean[i] = side[i] = 0; drift[i] = Vector3.zero; for (int j = 0; j < 6; j++) arm[i][j] = 0; }
                lean[i] = Mathf.Lerp(lean[i], L, act ? 1 - Mathf.Exp(-40 * dt) : q); side[i] = Mathf.Lerp(side[i], Mathf.Clamp(-s * 5, -22, 22), q); drift[i] = Vector3.Lerp(drift[i], Vector3.ClampMagnitude(Hero.U(o.vel) * -0.055f, 0.75f), q);
                float bob = Mathf.Sin(time * (oo ? 1.7f : 2.6f) + o.seed * 9) * (ku ? 0.10f : 0.03f); var p = Hero.U(o.p) + Vector3.up * (y + bob + K.fly * (o.st == Foe.St.Down ? 0.25f : 1)); var yaw = Quaternion.Euler(0, o.yaw * Mathf.Rad2Deg, 0); var tilt = Quaternion.Euler(lean[i], 0, side[i]) * spin; float jig = o.flash > 0.4f ? (o.flash - 0.4f) * 0.09f : 0; p += new Vector3(Mathf.Sin(o.t * 190), 0, Mathf.Cos(o.t * 170)) * jig; float mid = K.tall * 0.35f; var M = Matrix4x4.TRS(p, yaw, Vector3.one * (K.guard ? 1.27f : 1)) * Matrix4x4.Translate(Vector3.up * mid * (spin == Quaternion.identity ? 0 : 1)) * Matrix4x4.TRS(Vector3.zero, tilt, new Vector3(sx, sy, sx)) * Matrix4x4.Translate(Vector3.down * mid * (spin == Quaternion.identity ? 0 : 1));
                var m = mp[i]; var hue = Color.Lerp(ICE, ROSE, Mathf.Clamp01(ch * 1.6f)); if (o.broken > 0) hue = Color.Lerp(new Color(0.35f, 0.42f, 0.62f), hue, 0.3f); m.SetVector(K0, new Vector4(gone, Mathf.Pow(Mathf.Clamp01(o.flash), 1.6f) * (oo ? 0.45f : 0.85f), o.seed, ch)); m.SetVector(K1, new Vector4(drift[i].x, drift[i].y, drift[i].z, oo ? 1.6f : 1)); m.SetVector(K2, hue);
                var rp = new RenderParams(mat) { matProps = m, worldBounds = new Bounds(p + Vector3.up * K.tall * 0.5f, Vector3.one * (oo ? 8 : 4)), shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false }; Graphics.RenderMesh(rp, body[o.kind], 0, M); if (ku) continue;
                // うで：上下（+ 下）、左右（+ 外）、ひねり
                var a = arm[i]; float rx = 52, ry = 22, rz = 0, lx = 52, ly = 22, lz = 0, sp = 12; float sway = Mathf.Sin(time * 2 + o.seed * 7) * 6; rx += sway; lx -= sway; if (v > 2) { rx = 40; lx = 40; ry = ly = 48; }
                if (wind) { sp = 14; if (oo && o.attack == 1) { rx = lx = -118; ry = ly = 14; } else if (oo) { rx = -12; ry = 128; rz = 70; lx = 30; ly = 30; } else { rx = -72; ry = 58; lx = -40; ly = 66; } } else if (act) { sp = 46; if (oo && o.attack == 1) { rx = lx = 48; ry = ly = 2; } else if (oo) { rx = 16; ry = -78; rz = 78; } else { rx = 38; ry = -34; lx = 44; ly = -22; } } else if (o.st == Foe.St.Rest) { rx = oo && o.attack == 0 ? 34 : 62; ry = oo && o.attack == 0 ? -58 : 4; lx = 60; ly = 6; } else if (o.st == Foe.St.Hurt || o.st == Foe.St.Air || o.st == Foe.St.Down) { rx = -20; lx = -34; ry = ly = 80; }
                float g = 1 - Mathf.Exp(-sp * Mathf.Min(dt, fd * 2 + 0.002f)); a[0] = Mathf.Lerp(a[0], rx, g); a[1] = Mathf.Lerp(a[1], ry, g); a[2] = Mathf.Lerp(a[2], rz, g); a[3] = Mathf.Lerp(a[3], lx, g); a[4] = Mathf.Lerp(a[4], ly, g); a[5] = Mathf.Lerp(a[5], lz, g);
                for (int e = 0; e < 2; e++) { int j = e * 3; float sg = e == 0 ? 1 : -1; var sh = oo ? new Vector3(sg * 0.66f, 1.72f, 0.05f) : new Vector3(sg * 0.215f, 0.90f, 0.05f); var rot = Quaternion.Euler(a[j], sg * a[j + 1], 0) * Quaternion.Euler(0, 0, -sg * a[j + 2]); Graphics.RenderMesh(rp, oo && e == 0 ? claw : blade, 0, M * Matrix4x4.TRS(sh, rot, Vector3.one * (oo ? e == 0 ? 1.15f : 1.75f : 1))); }
            }
        }
    }
}
