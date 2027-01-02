// Unity の置き場（WebAssembly のメモリー）の大きさと、ふえた時を書きとめる。ふえた分は、ページを閉じるまで返らない。iPad や、メモリー 4 GB の機械では、600 MB をこえると落ちやすい
(()=>{const C=WebAssembly.Memory,O=window.__omosa={m:[],L:[]},t0=performance.now(),tasu=m=>{if(m instanceof C&&!O.m.includes(m))O.m.push(m)},mb=m=>Math.round(m.buffer.byteLength/1048576),g=C.prototype.grow;
C.prototype.grow=function(n){tasu(this);const a=mb(this),r=g.call(this,n);O.L.push([Math.round(performance.now()-t0),a,mb(this)]);return r};
WebAssembly.Memory=new Proxy(C,{construct(t,a){const m=new t(...a);tasu(m);return m}});
for(const k of['instantiate','instantiateStreaming']){const o=WebAssembly[k];if(o)WebAssembly[k]=async function(...a){const r=await o.apply(this,a),x=(r.instance||r).exports||{};for(const n in x)tasu(x[n]);return r}}
O.ima=()=>({MB:Math.max(0,...O.m.map(mb)),fue:O.L})})();
