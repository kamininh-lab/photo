using UnityEngine;

namespace Ryugu
{
    /// <summary>海の地図を作って、岩と草に渡す。Unity の画面で開いただけでも、海が見えるようにする役も持つ</summary>
    [ExecuteAlways, DefaultExecutionOrder(-40)]
    public sealed class SeaWorld : MonoBehaviour
    {
        public static SeaWorld I { get; private set; }
        public RockField rocks; public GrassField grass; public Level Level { get; private set; } [Tooltip("1 コマで岩づくりに使う時間（ミリ秒）")] public float budget = 5;
        void OnEnable() { I = this; Level = new Level(); if (rocks != null) { rocks.Use(Level.world); rocks.route = Level.route; } if (grass != null) grass.Use(Level.world, Level.Grass); }
        void OnDisable() { if (I == this) I = null; }
        /// <summary>水の上の場面のあいだに、先に作っておく所</summary>
        [System.NonSerialized] public Vector3 ahead = new Vector3(0, -2.5f, 0);
        void Update() { var c = Camera.main; if (c == null || Level == null) return; Work(Sea.I != null && !Sea.I.under ? ahead : c.transform.position, Application.isPlaying ? budget : 60); }
        public void Work(Vector3 p, float ms) { if (rocks != null) rocks.Work(p, ms); if (grass != null) grass.Work(p, ms > 1000 ? 9999 : 1); }
    }
}
