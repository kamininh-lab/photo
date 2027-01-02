using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Akari
{
    /// <summary>紅・蒼 1 人ぶんの、形と色（GPU に送る物）。動きは Hero が持つ</summary>
    public sealed class HeroModel
    {
        /// <summary>1 回で描ける面。sub = Mesh の中の番号（粗い面と影の面は、同じ点を使う別の番号）</summary>
        public struct Draw { public int all, lod, sil; public bool line, shadow; public int kind; public Material mat; }
        public sealed class Part { public string name; public int node; public bool skinned; public Mesh mesh; public Draw[] draws; public bool face; }

        public readonly HeroFile file; public readonly Part[] parts; public readonly Texture2D matTable; public readonly Texture2D[] tex;
        public readonly int[] joints; public readonly Matrix4x4[] bind;
        static readonly VertexAttributeDescriptor[] LAYOUT =
        {
            new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Normal, VertexAttributeFormat.SNorm16, 4),
            new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.Float32, 2),
            new VertexAttributeDescriptor(VertexAttribute.TexCoord1, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord2, VertexAttributeFormat.UNorm8, 4),
            new VertexAttributeDescriptor(VertexAttribute.TexCoord3, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord4, VertexAttributeFormat.UNorm8, 4),
        };
        [System.Runtime.InteropServices.StructLayout(System.Runtime.InteropServices.LayoutKind.Sequential)]
        struct Vtx { public Vector3 pos; public short nx, ny, nz, nw; public Color32 col; public Vector2 uv; public Color32 gid, joint, weight, mat; }

        const MeshUpdateFlags FAST = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices | MeshUpdateFlags.DontNotifyMeshUsers | MeshUpdateFlags.DontResetBoneBounds;

        public HeroModel(byte[] bytes, Shader shader)
        {
            file = new HeroFile(bytes); joints = file.joints; bind = file.bind;
            // 色の決まりの表：1 種 = 5 画素（影の色 1・2、光の色、線の色、色味）。a には、影の境目など
            matTable = new Texture2D(5, file.mats.Length, TextureFormat.RGBAFloat, false, true) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave, name = file.who + " colours" };
            var t = new Color[5 * file.mats.Length]; for (int i = 0; i < file.mats.Length; i++) { var m = file.mats[i]; t[i * 5] = Rgb(m.s1, m.edge); t[i * 5 + 1] = Rgb(m.s2, m.gap); t[i * 5 + 2] = Rgb(m.hi, m.ao); t[i * 5 + 3] = Rgb(m.ink, 0); t[i * 5 + 4] = Rgb(m.tint, 0); }
            matTable.SetPixels(t); matTable.Apply(false, true);
            tex = new Texture2D[file.images.Length]; for (int i = 0; i < tex.Length; i++) { tex[i] = new Texture2D(2, 2, TextureFormat.RGBA32, true) { hideFlags = HideFlags.HideAndDontSave, anisoLevel = 8, wrapMode = TextureWrapMode.Repeat, name = file.who + " picture " + i }; tex[i].LoadImage(file.images[i], true); }      // 蒼のくつしたの模様は、横に 2 回くり返す
            foreach (var m in file.mats) if (m.face == 1 && m.tex >= 0) tex[m.tex].wrapMode = TextureWrapMode.Clamp;      // 顔の絵は、くり返さない（はしに反対がわの色がにじまないように）
            var made = new Dictionary<string, Material>(); parts = new Part[file.parts.Length]; for (int i = 0; i < parts.Length; i++) parts[i] = Build(file.parts[i], shader, made);
        }
        static Color Rgb(Vector3 v, float a) { return new Color(v.x, v.y, v.z, a); }

        Part Build(HeroFile.Part f, Shader shader, Dictionary<string, Material> made)
        {
            var v = new Vtx[f.count]; Vector3 lo = Vector3.one * 9e9f, hi = -lo;
            for (int i = 0; i < f.count; i++) { var n = f.nor[i]; v[i] = new Vtx { pos = f.pos[i], nx = S16(n.x), ny = S16(n.y), nz = S16(n.z), col = f.col[i], uv = f.uv[i], gid = f.gid[i], joint = f.skinned ? f.joint[i] : default, weight = f.skinned ? f.weight[i] : default, mat = new Color32(f.mat[i], 0, 0, 0) }; lo = Vector3.Min(lo, f.pos[i]); hi = Vector3.Max(hi, f.pos[i]); }
            if (f.groups.Count == 1 && f.groups[0].face == 1) { var mi = (lo + hi) * 0.5f; for (int i = 0; i < f.count; i++) v[i].pos = mi + (v[i].pos - mi) * 1.0016f; }      // 顔の絵のふちを 0.1 mm だけ広げて、頭の肌に重ねる（座標の丸めで 0.02 mm のすきまが空き、ひたいに点々が出ていた）
            var mesh = new Mesh { name = file.who + " " + f.name, hideFlags = HideFlags.HideAndDontSave }; mesh.SetVertexBufferParams(f.count, LAYOUT); mesh.SetVertexBufferData(v, 0, 0, f.count, 0, FAST);
            var ix = new List<int>(); var sub = new List<SubMeshDescriptor>(); var draws = new Draw[f.groups.Count]; bool face = false;
            int Add(int[] a) { if (a.Length == 0) return -1; sub.Add(new SubMeshDescriptor(ix.Count, a.Length, MeshTopology.Triangles) { firstVertex = 0, vertexCount = f.count }); ix.AddRange(a); return sub.Count - 1; }
            for (int i = 0; i < draws.Length; i++)
            {
                var g = f.groups[i]; int all = Add(g.all), lod = g.face != 0 || g.lod.Length == g.all.Length ? all : Add(g.lod) /* 顔と頭は、遠くでも粗くしない（粗い面どうしはふちが合わず、ひたいに点々の線が出る） */, sil = g.sil.Length == g.all.Length ? all : Add(g.sil); face |= g.face == 1;
                var key = g.line ? "line" : g.kind + "," + g.face + "," + (g.noReceive ? 1 : 0) + "," + g.tex; if (!made.TryGetValue(key, out var mat)) { made[key] = mat = new Material(shader) { hideFlags = HideFlags.HideAndDontSave, name = file.who + " " + key }; mat.SetFloat("_Kind", g.kind); mat.SetFloat("_Face", g.face); mat.SetFloat("_NoSh", g.noReceive ? 1 : 0); mat.SetTexture("_Tex", g.tex >= 0 ? tex[g.tex] : Texture2D.whiteTexture); }
                draws[i] = new Draw { all = all, lod = lod, sil = sil, line = g.line, shadow = !g.noShadow && !g.line, kind = g.kind, mat = mat };
            }
            mesh.SetIndexBufferParams(ix.Count, IndexFormat.UInt32); mesh.SetIndexBufferData(ix, 0, 0, ix.Count, FAST); mesh.subMeshCount = sub.Count; for (int i = 0; i < sub.Count; i++) mesh.SetSubMesh(i, sub[i], FAST); mesh.bounds = new Bounds((lo + hi) / 2, hi - lo + Vector3.one * 2); mesh.UploadMeshData(true);
            return new Part { name = f.name, node = f.node, skinned = f.skinned, mesh = mesh, draws = draws, face = face };
        }
        static short S16(float x) { return (short)Mathf.RoundToInt(Mathf.Clamp(x, -1, 1) * 32767); }

        /// <summary>顔の絵を差しかえる（表情を描いた絵）</summary>
        public void FaceTexture(Texture t) { foreach (var p in parts) if (p.face) foreach (var d in p.draws) d.mat.SetTexture("_Tex", t); }

        public void Release()
        {
            foreach (var p in parts) { foreach (var d in p.draws) Kill(d.mat); Kill(p.mesh); } foreach (var x in tex) Kill(x); Kill(matTable);
        }
        static void Kill(Object o) { if (o == null) return; if (Application.isPlaying) Object.Destroy(o); else Object.DestroyImmediate(o); }
    }
}
