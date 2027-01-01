// 1 こまの描く順と、塗りの中身を書き出す（本物の書き出しで、どの塗りが、どの順で、どう重ねられるか）
(()=>{const P=WebGL2RenderingContext.prototype,src=new WeakMap(),prog=new WeakMap(),J=window.__jun={on:0,L:[],P:{},n:0};
const w=(n,f)=>{const o=P[n];P[n]=function(...a){const r=o.apply(this,a);f.call(this,a,r);return r}};
w('shaderSource',function(a){src.set(a[0],a[1])});
w('attachShader',function(a){const p=prog.get(a[0])||{s:[]};p.s.push(src.get(a[1])||'');prog.set(a[0],p)});
const na=p=>{const q=prog.get(p);if(!q)return'?';if(q.n)return q.n;const t=q.s.join('\n'),K=[['Tomo','_TomoK'],['Kumo','_KumoA'],['Ki','_KiI'],['Shima','_Jimen'],['Ie','_Madobe'],['Ten','_SoraT'],['Mono','_Michi'],['Nuno','_Moyou'],['Kusa','_KusaE'],['Final','_Glow']];q.n=(K.filter(k=>t.includes(k[1])).map(k=>k[0]).join('+')||('?'+t.length))+(t.includes('0.00427')||t.includes('0.0063')?'(kasa)':'');return q.n};
let cur=null,b=[1,0],en=0,fb=null,dw=1;
w('useProgram',function(a){cur=a[0]});w('blendFuncSeparate',function(a){b=[a[0],a[1]]});w('blendFunc',function(a){b=[a[0],a[1]]});w('enable',function(a){if(a[0]===3042)en=1});w('disable',function(a){if(a[0]===3042)en=0});w('depthMask',function(a){dw=a[0]?1:0});w('bindFramebuffer',function(a){fb=a[1]});
const d=function(a){if(J.on){J.L.push([na(cur),en?b.join('/'):'-',dw,a[1]])}};
w('drawElements',d);w('drawElementsInstanced',d);w('drawArrays',d);w('drawArraysInstanced',d);
const ps=new Set();w('linkProgram',function(a){ps.add(a[0])});J.shurui=()=>{const o={};for(const p of ps){const n=na(p);o[n]=(o[n]||0)+1}return o};
J.toru=()=>new Promise(r=>{requestAnimationFrame(()=>{J.L=[];J.on=1;requestAnimationFrame(()=>{J.on=0;const o=[];for(const q of J.L){const k=q.slice(0,3).join(' ');const e=o[o.length-1];if(e&&e[0]===k){e[1]++;e[2]+=q[3]}else o.push([k,1,q[3]])}r(o.map(e=>e.join(' ')))})})})})();
