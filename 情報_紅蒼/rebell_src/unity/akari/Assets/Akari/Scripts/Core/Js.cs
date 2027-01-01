using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace Akari
{
    /// <summary>小さな JSON の読み手</summary>
    public sealed class Js
    {
        enum K { Null, Bool, Num, Str, Arr, Obj }
        K k; double n; string s; List<Js> a; Dictionary<string, Js> o; public static readonly Js Null = new Js();
        public bool IsNull { get { return k == K.Null; } }
        public bool IsArray { get { return k == K.Arr; } }
        public bool IsString { get { return k == K.Str; } }
        public float Num { get { return (float)n; } }
        public int Int { get { return (int)Math.Round(n); } }
        public bool True { get { return k == K.Bool && n != 0 || k == K.Num && n != 0; } }
        public string Str { get { return k == K.Str ? s : k == K.Num ? n.ToString(CultureInfo.InvariantCulture) : ""; } }
        public int Count { get { return a != null ? a.Count : o != null ? o.Count : 0; } }
        public Js this[int i] { get { return a != null && i >= 0 && i < a.Count ? a[i] : Null; } }
        public Js this[string q] { get { return o != null && o.TryGetValue(q, out var v) ? v : Null; } }
        public bool Has(string q) { return o != null && o.ContainsKey(q); }
        public IEnumerable<string> Keys { get { return o != null ? (IEnumerable<string>)o.Keys : new string[0]; } }
        public float F(string q, float d = 0) { var v = this[q]; return v.k == K.Num ? (float)v.n : d; }
        public int I(string q, int d = 0) { var v = this[q]; return v.k == K.Num ? v.Int : d; }
        public string S(string q, string d = "") { var v = this[q]; return v.k == K.Str ? v.s : d; }
        public bool B(string q, bool d = false) { var v = this[q]; return v.k == K.Null ? d : v.True; }
        public float[] Floats { get { var r = new float[Count]; for (int i = 0; i < r.Length; i++) r[i] = this[i].Num; return r; } }

        public static Js Parse(string t) { int p = 0; var v = Read(t, ref p); return v; }
        static void Skip(string t, ref int p) { while (p < t.Length && (t[p] == ' ' || t[p] == '\n' || t[p] == '\r' || t[p] == '\t')) p++; }
        static Js Read(string t, ref int p)
        {
            Skip(t, ref p); if (p >= t.Length) return Null; char c = t[p]; if (c == '{')
            {
                var r = new Js { k = K.Obj, o = new Dictionary<string, Js>() }; p++; Skip(t, ref p); if (t[p] == '}') { p++; return r; }
                while (true) { Skip(t, ref p); string key = Text(t, ref p); Skip(t, ref p); p++; r.o[key] = Read(t, ref p); Skip(t, ref p); if (t[p++] == '}') return r; }
            }
            if (c == '[') { var r = new Js { k = K.Arr, a = new List<Js>() }; p++; Skip(t, ref p); if (t[p] == ']') { p++; return r; } while (true) { r.a.Add(Read(t, ref p)); Skip(t, ref p); if (t[p++] == ']') return r; } }
            if (c == '"') return new Js { k = K.Str, s = Text(t, ref p) };
            if (c == 't') { p += 4; return new Js { k = K.Bool, n = 1 }; } if (c == 'f') { p += 5; return new Js { k = K.Bool, n = 0 }; } if (c == 'n') { p += 4; return Null; }
            int q = p; while (p < t.Length && "+-0123456789.eE".IndexOf(t[p]) >= 0) p++; if (p == q) throw new Exception("JSON の形がちがいます: " + q); return new Js { k = K.Num, n = double.Parse(t.Substring(q, p - q), CultureInfo.InvariantCulture) };
        }
        static string Text(string t, ref int p)
        {
            var b = new StringBuilder(); p++; while (t[p] != '"') { char c = t[p++]; if (c == '\\') { c = t[p++]; if (c == 'n') c = '\n'; else if (c == 't') c = '\t'; else if (c == 'r') c = '\r'; else if (c == 'b') c = '\b'; else if (c == 'f') c = '\f'; else if (c == 'u') { c = (char)int.Parse(t.Substring(p, 4), NumberStyles.HexNumber); p += 4; } } b.Append(c); } p++; return b.ToString();
        }
    }
}
