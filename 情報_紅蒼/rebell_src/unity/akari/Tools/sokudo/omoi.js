// 絵が引っかかる元をさがす：GL の呼び出しのうち、1 回で 3 ミリ秒をこえた物（L）と、34 ミリ秒をこえたこまの中身（F：時・長さ・そのうち台本が動いていた時間・重い呼び出し 4 つ）を書き出す
(()=>{const P=WebGL2RenderingContext.prototype,N=()=>performance.now(),O=window.__omoi={L:[],F:[],T:[],on:0,t0:0};let f={},js=0,mae=0;
for(const n of Object.getOwnPropertyNames(P)){const d=Object.getOwnPropertyDescriptor(P,n);if(!d||typeof d.value!=='function')continue;const o=d.value;
P[n]=function(...a){if(!O.on)return o.apply(this,a);const t=N(),r=o.apply(this,a),e=N()-t;const q=f[n]||(f[n]=[0,0]);q[0]+=e;q[1]++;if(e>3)O.L.push([n,Math.round(t-O.t0),+e.toFixed(1),a.map(x=>typeof x==='number'?x:x&&x.byteLength?x.byteLength+'B':'-').slice(0,9).join(',')]);return r}}
const R=window.requestAnimationFrame;window.requestAnimationFrame=c=>R.call(window,t=>{const s=N();try{c(t)}finally{js+=N()-s}});
try{new PerformanceObserver(l=>{if(O.on)for(const e of l.getEntries())O.T.push([Math.round(e.startTime-O.t0),Math.round(e.duration)])}).observe({entryTypes:['longtask']})}catch(e){}
(function k(t){R.call(window,k);if(O.on&&mae&&t-mae>34)O.F.push([Math.round(t-O.t0),Math.round(t-mae),+js.toFixed(0),Object.entries(f).sort((a,b)=>b[1][0]-a[1][0]).slice(0,4).map(q=>q[0]+' '+q[1][0].toFixed(1)+'/'+q[1][1]).join(' ')]);mae=t;f={};js=0})(0);
O.hajime=()=>{O.L=[];O.F=[];O.T=[];O.t0=N();O.on=1;return 1};O.toru=()=>{O.on=0;return{F:O.F.slice(0,40),L:O.L.sort((a,b)=>b[2]-a[2]).slice(0,40),T:O.T.slice(0,30)}}})();
