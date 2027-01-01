using System;

namespace Ryugu
{
    public enum Timing { None, Normal, Perfect, Early }
    public struct StrokeResult { public Timing timing; /// <summary>前へ出る速さ（m/s）</summary>
        public float push; /// <summary>使う息</summary>
        public float cost; }

    /// <summary>ひとかき。かいたあと、体がのびきった瞬間（beat 秒あと）にもう一度かくと、よく進んで息も減らない</summary>
    public sealed class Stroke
    {
        const float WINDOW = 0.12f, LET_GO = 4; const int FULL = 5;
        /// <summary>のびきるまでの時間。紅は短くて速い、蒼は長くすべる</summary>
        public readonly float beat; readonly float push; float since = float.MaxValue; int flow;

        public Stroke(bool aoi) { beat = aoi ? 1.10f : 0.75f; push = aoi ? 2.3f : 2.9f; }
        public float Since { get { return since; } }
        /// <summary>息の輪の外側の合図：1 → 0。0 になった瞬間が、かきどき</summary>
        public float Ring { get { return Math.Max(0, 1 - since / beat); } }
        /// <summary>のびきってから、まだ「ちょうど」のうち</summary>
        public bool Now { get { return Math.Abs(since - beat) <= WINDOW; } }
        /// <summary>つづけて合った数（0〜5）。多いほど速い</summary>
        public int Flow { get { return flow; } }

        public void Tick(float dt) { if (since < float.MaxValue) since += dt; if (since > LET_GO) flow = 0; }

        public StrokeResult Do()
        {
            var r = new StrokeResult { timing = Timing.Normal, push = push, cost = 0.012f };
            if (Now) { r.timing = Timing.Perfect; r.push = push * (1.35f + 0.05f * flow); r.cost = 0; flow = Math.Min(FULL, flow + 1); }
            else if (since < beat) { float k = since / beat; r.timing = Timing.Early; r.push = push * 0.5f * k * k; r.cost = 0.02f; flow = 0; }
            else flow = Math.Max(0, flow - 1);
            since = 0; return r;
        }
    }
}
