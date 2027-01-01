using System.Collections.Generic;
using UnityEngine;

namespace Akari
{
    /// <summary>
    /// 地面の写真（国土地理院の空中写真）。ますごとの札のうち、見る人のまわり 8 × 8 ますだけを、1 枚の大きな絵へ貼りかえながら持つ。
    /// 絵は、ますの番地を 8 で割った余りの所へ貼る。だから、塗りの側は「世界の場所 ÷ 絵の幅」を、くりかえしで読むだけでよい。
    /// jimen は島ぜんたい（ます 2,048 m、1 点 4 m）、chika は村と港と空港（ます 512 m、1 点 1 m、a は水ぎわからの遠さ）
    /// </summary>
    public sealed class Jimen
    {
        const int N = 8; readonly string hako, na; readonly float F; readonly int W, px; readonly bool chika; readonly int[] aru = new int[N * N]; readonly float[] koi = new float[N * N], jd = new float[N * N]; readonly int[] jn = new int[N * N]; readonly HashSet<int> nai = new HashSet<int>(); readonly Vector4[] kado = new Vector4[N * N / 4]; readonly RenderTexture rt; float hani; int machi;
        public Jimen(string hako, string e, float masu, int haba, int px, bool chika)
        {
            this.hako = hako; na = e + "K"; F = masu; W = haba; this.px = px; this.chika = chika; for (int i = 0; i < aru.Length; i++) aru[i] = -1;
            rt = new RenderTexture(N * px, N * px, 0, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear) { name = hako, useMipMap = true, autoGenerateMips = false, wrapMode = TextureWrapMode.Repeat, filterMode = FilterMode.Trilinear, anisoLevel = 8, hideFlags = HideFlags.HideAndDontSave }; rt.Create(); Shader.SetGlobalTexture(e, rt); if (chika) Shader.SetGlobalVectorArray("_ChikaA", kado);
        }
        static int Am(int a) { return a & N - 1; }
        /// <summary>毎コマ。見る人に近い札から、kazu 枚まで貼る。あと何枚のこっているかを返す</summary>
        public int Tick(Vector3 cam, float dt, int kazu)
        {
            int cx = Mathf.FloorToInt(cam.x / F + 0.5f) - N / 2, cz = Mathf.FloorToInt(cam.z / F + 0.5f) - N / 2, n = 0; float tooi = 1e9f; if (!rt.IsCreated()) { rt.Create(); for (int i = 0; i < aru.Length; i++) { aru[i] = -1; koi[i] = 0; } hani = 0; }
            for (int j = cz; j < cz + N; j++) for (int i = cx; i < cx + N; i++) { int s = Am(j) * N + Am(i), id = i < 0 || j < 0 || i >= W || j >= W ? -2 : j * W + i; if (id >= 0 && nai.Contains(id)) id = -2; if (aru[s] == id) continue; if (aru[s] != -1) koi[s] = 0; if (id == -2) { aru[s] = -2; continue; } aru[s] = -1; jd[n] = Mathf.Max(Mathf.Max(i * F - cam.x, cam.x - (i + 1) * F), Mathf.Max(j * F - cam.z, cam.z - (j + 1) * F)); jn[n++] = id; }
            System.Array.Sort(jd, jn, 0, n); bool kita = false; int nokori = 0; for (int q = 0; q < n && q < 10; q++)
            {
                if (kazu <= 0) break; int id = jn[q], i = id % W, j = id / W, r = Host.Fuda(hako, id, rt, Am(i) * px, Am(j) * px, px); if (r == 1) { aru[Am(j) * N + Am(i)] = id; kazu--; kita = true; jd[q] = 1e9f; } else if (r < 0) { nai.Add(id); aru[Am(j) * N + Am(i)] = -2; jd[q] = 1e9f; }
            }
            for (int q = 0; q < n; q++) if (jd[q] < 1e9f) { nokori++; tooi = Mathf.Min(tooi, Mathf.Max(jd[q], 0)); } if (kita) rt.GenerateMips();
            float mado = (N / 2 - 0.5f) * F - 20;
            if (chika)
            {
                // 札のある所は 1、無い所は 0。角ごとの濃さにして、塗りの側でなめらかにつなぐ
                for (int s = 0; s < aru.Length; s++) koi[s] = aru[s] >= 0 ? Mathf.MoveTowards(koi[s], 1, dt * 1.6f) : 0;
                for (int s = 0; s < aru.Length; s++) { int x = s % N, z = s / N; kado[s >> 2][s & 3] = Mathf.Min(Mathf.Min(koi[s], koi[z * N + Am(x - 1)]), Mathf.Min(koi[Am(z - 1) * N + x], koi[Am(z - 1) * N + Am(x - 1)])); } Shader.SetGlobalVectorArray("_ChikaA", kado); hani = mado;
            }
            // 貼りおえた所までを、ゆっくり広げて見せる（端は、島ぜんたいの粗い絵へとける）
            else { float h = Mathf.Min((N / 2 - 1) * F - 60, tooi); hani = h < hani ? h : Mathf.MoveTowards(hani, h, dt * 5000); }
            Shader.SetGlobalVector(na, new Vector4(cam.x, cam.z, hani, 1 / (N * F))); return nokori;
        }
    }
}
