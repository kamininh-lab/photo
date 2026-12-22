// 桜島桟橋「宵の渡し」  Web Audio / 都節音階
// 原音を一度だけ合成し、同じ音色を移調・強弱・定位を変えて使う。
//   HanaAudio.unlock()（操作のたびに呼ぶ）/ .bgm(true|false) / .scene(0 会話・1〜2 対局・3 終盤) / .sfx(名前) / .cut(カットインの名前, 高速か)
//     / .role(役の名前, 音階の番号の列, 秒) / .stopCue() / .mute(true|false) / .volume(0 音楽・1 効果音[, 0〜1]) → 0〜100 / .playing()
//   音色の計算は、ページを開いたときから少しずつ進める（work）。音が出せないとき・途中で失敗したときは、何もしない（safe。ゲームは止めない）。
var HanaAudio = (function () {
  'use strict';
  var ac, master, music, effects, duck, sum, bank={}, raw={}, muted=false, timer=null;
  var D=293.6648, scale=[0,1,5,7,8], tau=Math.PI*2;
  var next=0, step=0, stage=0, accent=null, prefs=[.8,.8], lastTalk=-1;
  try {
    var stored=JSON.parse(localStorage.getItem('rebell_hana_mix1'));
    if(Array.isArray(stored) && stored.length===2 && stored.every(function(n){return typeof n==='number' && n>=0 && n<=1;})) prefs=stored;
  } catch(ignore){}
  function pitch(k){
    return D*Math.pow(2,Math.floor(k/5)+scale[(k%5+5)%5]/12);
  }
  function gain(value,to){
    var g=ac.createGain();g.gain.value=value;g.connect(to);return g;
  }
  function random(seed){
    return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
  }

  // 音色の計算は重い（この PC で全部で 0.7 秒ほど）。はじめの操作でまとめて計算すると、そのあいだ画面が止まるので、
  // ページを開いたときから 1 回に SLICE ミリ秒ずつ進め、あいだの REST ミリ秒は画面にゆずる（計算の途中の yield が、ひと休みできる所）。
  // まだ用意できていない音色は、計算せずに鳴らさない。曲は、出だしに要る OPENING がそろってから、頭から始める。
  var SLICE=4, REST=8, RATE=32000, job=null, busy=false;
  var OPENING=['koto','bass','skin','kane','bow','fue','hall'];
  var todo=['wood','paper','koto','bass','skin','kane','bow','fue','shami','odaiko','shime','fan','dora','spray','storm'];
  function clock(){return window.performance?window.performance.now():Date.now();}
  function work(){
    var end=clock()+SLICE,r;
    try{
      while(todo.length && clock()<end){
        if(!job)job=todo[0]==='hall'?hall():synth(todo[0]);
        r=job.next();
        if(r.done){if(r.value)raw[todo[0]]=r.value;todo.shift();job=null;}
      }
    }catch(e){todo.shift();job=null;}      // その音色だけ、あきらめる
    busy=false;wake();
  }
  function wake(){
    if(busy || !todo.length)return;
    busy=true;window.setTimeout(work,REST);
  }
  function ready(){return !todo.some(function(name){return OPENING.indexOf(name)>=0;});}
  // 音の不具合で、ゲームを止めない
  function safe(f){return function(){try{return f.apply(null,arguments);}catch(ignore){}};}

  // 残響。出口（AudioContext）の周波数に合わせるので、出口ができてから、少しずつ計算する。
  function* hall(){
    if(!ac.createConvolver)return;
    var ir=ac.createBuffer(2,Math.floor(ac.sampleRate*1.52),ac.sampleRate);
    for(var ch=0;ch<2;ch++){
      var a=ir.getChannelData(ch),rng=random(346+ch),lp=0;
      for(var i=0;i<a.length;i++){
        if(!(i&2047))yield;
        var t=i/ac.sampleRate;lp+=.38*(rng()-lp);
        if(t>.023)a[i]=lp*Math.exp(-4.25*t)*Math.min(1,(t-.023)*80);
      }
      [.029,.043,.068,.092,.15].forEach(function(s,j){
        a[Math.floor((s+ch*.004)*ac.sampleRate)]+=4/(1+j);
      });
    }
    var reverb=ac.createConvolver();reverb.buffer=ir;
    reverb.connect(gain(.47,sum));duck.connect(reverb);effects.connect(reverb);
  }
  function ctx(){
    if(ac || typeof window==='undefined')return ac;
    try{
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return null;
      ac=new AC();master=gain(muted?0:.5,ac.destination);
      var out=master;
      if(ac.createDynamicsCompressor){
        out=ac.createDynamicsCompressor();out.threshold.value=-10;out.knee.value=8;
        out.ratio.value=5;out.attack.value=.003;out.release.value=.18;out.connect(master);
      }
      sum=gain(1.5,out);duck=gain(1,sum);music=gain(prefs[0],duck);effects=gain(prefs[1],sum);
      todo.splice(job?1:0,0,'hall');wake();
    }catch(e){ac=null;}
    return ac;
  }

  // 箏・三味線は弦の部分音と撥の摩擦。笛は息の立上がり、しゃくり、揺れをつける。
  function* synth(name){
    var lengths={koto:2.8,shami:1.35,bass:3.2,bow:4.2,fue:2.6,kane:3.3,dora:3.6,
      odaiko:1.75,shime:.56,wood:.24,skin:.88,fan:.54,paper:.13,spray:1.65,storm:2.2};
    var sr=RATE,N=Math.ceil(lengths[name]*sr),a=new Float32Array(N);
    var i,t,j,lp=0,lo=0,peak=.001,phase=0,rng=random(name.length*321);
    var sin=Math.sin,exp=Math.exp,pluck=name==='koto'||name==='shami'||name==='bass';
    if(pluck||name==='kane'||name==='dora'){
      var sh=name==='shami',bell=name==='kane',gong=name==='dora',f=gong?115:bell?660:name==='bass'?D/2:D;
      var ratios=gong?[1,1.47,1.52,2.03,2.72,3.91,5.32,7.71,9.6]:
        bell?[1,2.013,2.72,4.105,5.44,7.03]:[1,2.003,3.008,4.019,5.042,6.066,7.098,8.11,10.2,12.3];
      var amps=gong?[1,.65,.44,.53,.34,.26,.15,.09,.045]:bell?[1,.33,.13,.06,.04,.02]:
        sh?[.78,.75,.21,.48,.28,.25,.2,.14,.12,.09]:[1,.52,.32,.12,.23,.095,.08,.04,.035,.04];
      // 遅く消える胴鳴りと、速く消える高次倍音
      for(j=0;j<ratios.length;j++){
        var rate=tau*f*ratios[j]/sr,amp=amps[j],bend=pluck?(sh ? .042:.018):gong ? .012:.001;
        var decay=exp(-(gong?1.36+.39*j:bell?1.7+.77*j:sh?5.1+j*2.3:2.2+.81*j)/sr);
        var stretch=bend,fall=exp(-30/sr);phase=.49*j;
        for(i=0;i<N && amp>.00008;i++){
          if(!(i&2047))yield;
          phase+=rate*(1+stretch);stretch*=fall;a[i]+=amp*sin(phase);amp*=decay;
        }
      }
      for(i=0;i<N;i++){
        if(!(i&2047))yield;
        t=i/sr;
        a[i]*=Math.min(1,t*(gong?22:750));
        if(pluck && t<.14){
          var scratch=rng();lp+=.63*(scratch-lp);
          a[i]+=lp*(sh ? .86:.34)*exp(-63*t);
          if(sh)a[i]+=.28*sin(tau*D*4*t)*Math.max(0,sin(tau*D*t))*exp(-18*t);
        }
        if(pluck)a[i]+=(.16*sin(tau*f*.996*t)+.095*sin(tau*f*3.014*t))*
          Math.min(1,t*28)*exp(-(sh?6:2)*t);
      }
    }else if(name==='bow'){
      // 三本の擦弦。わずかに違う調弦と周期でうなり、低弦からゆっくり立ち上がる。
      for(j=0;j<3;j++){
        phase=j*1.64;
        var freq=tau*(D/2)*(1+(j-1)*.005)/sr;
        for(i=0;i<N;i++){
          if(!(i&2047))yield;
          t=i/sr;lp+=.14*(rng()-lp);
          phase+=freq*(1+.003*sin((25+2*j)*t+j)+.005*lp);
          var x=sin(phase),y=sin(phase*2),z=sin(phase*3);
          a[i]+=(x+.49*y+.31*z+.19*sin(phase*4)+.11*sin(phase*5)+.066*lp)*
            (1+.18*sin(6*t+2*j))*Math.min(1,t*(4-j*.8));
        }
      }
    }else if(name==='fue'){
      for(i=0;i<N;i++){
        if(!(i&2047))yield;
        t=i/sr;lp+=.38*(rng()-lp);lo+=.14*(lp-lo);
        phase+=tau*D/sr*(1-.092*exp(-23*t)+.006*sin(24*t)*Math.min(1,t*2)+.004*lp);
        var breath=1+.1*sin(23*t)+.085*sin(13*t)-.12*sin(8*t);
        var body=sin(phase)+(.15+.22*exp(-6*t))*sin(2*phase+.8)+.095*sin(3*phase+.12)+.04*sin(4*phase);
        a[i]=(body*Math.min(1,t*11)+(lp-lo)*(.28+.64*exp(-10*t)))*breath*Math.min(1,100*t);
      }
    }else if(name==='wood'||name==='odaiko'||name==='shime'||name==='skin'){
      // 太鼓の皮と胴を別々の共鳴として合成。小さなスピーカー用に中域の打音も残す。
      var deep=name==='odaiko',wood=name==='wood',rim=name==='shime';
      var tone=deep?66:wood?835:rim?237:116, speed=deep?3.35:wood?34:rim?14:7.6;
      for(i=0;i<N;i++){
        if(!(i&2047))yield;
        t=i/sr;phase+=tau*tone*(1+(wood ? .04:.72)*exp(-47*t))/sr;
        lp+=(deep ? .15:.51)*(rng()-lp);
        a[i]=Math.min(1,t*1200)*(sin(phase)*exp(-speed*t)+.55*sin(phase*1.58)*exp(-1.8*speed*t)+
          .33*sin(phase*2.17)*exp(-2*speed*t)+.19*sin(phase*3.32)*exp(-3*speed*t)+
          lp*(deep?2.4:1.2)*exp(-45*t)+.43*sin(phase*5.84)*exp(-105*t));
        if(deep){
          lo+=.057*(lp-lo);
          a[i]+=(.32*sin(phase*1.08)+.18*sin(phase*2.54)+lo*.91)*Math.min(1,t*70)*exp(-4.8*t);
        }
      }
    }else{
      for(i=0;i<N;i++){
        if(!(i&2047))yield;
        t=i/sr;var u=i/N,air=rng();
        var wind=name==='fan',paper=name==='paper',thunder=name==='storm';
        lp+=(thunder ? .022:paper ? .7:wind ? .035+.48*exp(-100*(u-.38)*(u-.38)):.105)*(air-lp);
        lo+=.07*(lp-lo);
        if(paper)a[i]=(lp-lo)*Math.min(1,t*900)*exp(-35*t);
        else if(thunder)a[i]=(lo+sin(tau*50*t)*.052)*Math.min(1,45*t)*exp(-2*t)*(1+.28*sin(20*t));
        else a[i]=(lp-.83*lo)*Math.sin(Math.PI*u)*exp(-1.7*u)*(1+.15*sin(18*t));
      }
    }
    yield;
    for(i=0;i<N;i++)peak=Math.max(peak,Math.abs(a[i]));
    yield;
    for(i=0;i<N;i++)a[i]=a[i]/peak*Math.min(1,(N-i)/400);
    return a;
  }
  function sample(name){      // 計算ずみの音色。まだのときは undefined
    if(!bank[name] && raw[name]){
      var buf=ac.createBuffer(1,raw[name].length,RATE);
      buf.getChannelData(0).set(raw[name]);bank[name]=buf;raw[name]=null;
    }
    return bank[name];
  }

  function voice(to,name,t,rate,level,pan,len){
    var buf=sample(name);if(!buf)return;
    var src=ac.createBufferSource();src.buffer=buf;
    if(src.playbackRate)src.playbackRate.value=rate;
    var end=Math.min(len||9,src.buffer.duration/rate),amp=ac.createGain();
    if(!isFinite(end))end=.5;
    amp.gain.setValueAtTime(level,t);
    var fade=Math.min(end*.43,name==='bow' ? .46 : name==='fue' ? .23:.07);
    amp.gain.setValueAtTime(level,t+end-fade);
    amp.gain.linearRampToValueAtTime(0,t+end);
    if(pan && ac.createStereoPanner){
      var p=ac.createStereoPanner();p.pan.value=pan;amp.connect(p);p.connect(to);
    }else amp.connect(to);
    src.connect(amp);src.start(t);src.stop(t+end+.01);
  }
  function note(to,name,t,k,level,pan,len){
    voice(to,name,t,pitch(k)/(name==='kane'?660:name==='bass'||name==='bow'?D/2:D),level,pan,len);
  }
  function ramp(param,to,at){
    if(param.cancelScheduledValues)param.cancelScheduledValues(at);
    param.setValueAtTime(param.value,at);param.linearRampToValueAtTime(to,at+.035);
  }
  function stopCue(){
    if(!ac||!accent)return;
    var now=ac.currentTime;
    ramp(accent.gain,0,now);ramp(duck.gain,1,now);accent=null;
  }
  function cue(len){
    stopCue();
    var t=ac.currentTime;accent=gain(1,effects);
    var v=duck.gain;
    if(v.cancelScheduledValues)v.cancelScheduledValues(t);
    v.setValueAtTime(v.value,t);v.linearRampToValueAtTime(.36,t+.055);
    v.setValueAtTime(.36,t+len*.72);v.linearRampToValueAtTime(1,t+len+.17);
    return accent;
  }

  // 「宵の渡し」一巡32小節。8分音符単位で四つの節をつなぐ。
  var beat=60/104/2;
  var bassLine=[-5,-5,-3,-2,-5,-3,-2,-5,-3,-2,-1,-2,-3,-5,-2,-5];
  // [拍位置,音階,長さ ...]  主旋律の箏と笛が応答する
  var song=[
    [0,3,3, 3,4,1, 4,5,3, 7,3,1],[0,2,4, 5,1,1, 6,0,2],
    [1,2,2, 3,3,1, 4,5,2, 6,7,2],[0,5,3, 3,4,1, 4,3,4],
    [0,0,2, 2,1,1, 3,2,2, 6,3,2],[0,4,2, 2,3,2, 4,2,3],
    [0,3,3, 4,1,2, 6,0,1, 7,-2,1],[0,0,6],
    [0,5,2, 2,7,2, 5,8,3],[0,7,3, 3,5,1, 4,4,2, 6,3,2],
    [1,4,2, 3,5,1, 4,7,4],[0,5,4, 4,3,2, 7,2,1],
    [0,2,1, 1,3,2, 4,4,3],[0,3,2, 2,2,2, 4,1,2, 6,0,2],
    [0,-2,3, 3,0,1, 4,1,3, 7,-2,1],[0,0,5, 6,2,1, 7,3,1],
    [0,5,3, 4,3,1, 5,4,1, 6,5,2],[0,8,3, 3,7,1, 4,5,4],
    [0,7,1, 1,5,2, 4,3,2, 6,2,2],[0,3,3, 3,4,1, 4,3,2],
    [0,5,2, 2,8,2, 4,7,3],[0,5,2, 3,4,1, 4,2,3, 7,3,1],
    [0,4,1, 1,3,2, 4,1,2, 6,0,2],[0,-2,3, 4,0,3],
    [0,2,3, 4,3,1, 5,4,1, 6,5,2],[0,3,2, 2,2,2, 4,0,4],
    [0,1,3, 3,2,1, 4,4,2, 6,5,2],[0,3,5, 6,2,1, 7,0,1],
    [0,2,2, 2,4,2, 4,3,3],[0,1,1, 1,2,2, 4,0,4],
    [0,-2,2, 2,0,1, 3,1,2, 6,3,2],[0,0,6]
  ];
  function barTick(n,t){
    var bar=(n>>3)%32, b=n%8, base=bassLine[bar%16], phrase=song[bar];
    var live=stage>0, tense=stage>=3, bamboo=bar%8<2 || bar%8===5 || bar%8===6;
    var groove=b%2 ? .012:0, lead=live ? .245:.206;
    if(!b && (live || bar%4<2)){
      note(music,'bow',t,base-5,tense ? .164:live ? .126:.082,-.29,beat*9);
      if(live && (tense || bar%4<2)){
        note(music,'bow',t+.056,base===-5?-2:-5,.078,.38,beat*8.6);
      }
    }
    if(b===0 || (live && b===4)){
      note(music,'bass',t,base+(b? (bar%2?0:3):0),b ? .18:.27,-.08,beat*(b?3:6));
      if(!b)note(music,'koto',t+.024,base+5,.116,-.47);
    }
    for(var i=0;i<phrase.length;i+=3){
      if(phrase[i]!==b)continue;
      var k=phrase[i+1],len=phrase[i+2];
      var useFlute=bamboo && len>=2;
      if(useFlute && k>=6)k-=5;
      if(b===0 && bar%4===0)note(music,'kane',t,k+5,.068,.61,1.65);
      if(!useFlute && len>=3)note(music,'koto',t+groove,k-1,.088,-.34,.092);
      note(music,useFlute?'fue':'koto',t+groove+(!useFlute && len>=3 ? .065:.008),k,
          useFlute?lead*.62:lead,useFlute ? .18:-.26,beat*len+(useFlute ? .08:.36));
    }
    if(!live){
      if(b===6 && bar%2===0)note(music,'koto',t,base+8,.11,.47);
      if(b===0 && bar%4===0)voice(music,'skin',t,.85,.13,0);
      return;
    }
    // 掛け合い。終盤は裏拍の撥と締太鼓を重ねる。
    if(b===0 || b===3 || b===6 || (tense && (b===2||b===7))){
      note(music,'shami',t+groove,base+[5,5,7,8,5,7,5,8][b],b ? .155:.188,.35,.33);
    }
    if(b===0 || (b===4 && (tense || bar%2===1)))voice(music,'odaiko',t,b ? .94:1,b ? .32:.415,0);
    if(b===3 || b===6)voice(music,'skin',t+groove,b===3?1.12:.94,.217,-.24);
    if(tense && b===6)voice(music,'odaiko',t+beat*.5,1.14,.264,.14);
    if(b===2 || b===6)voice(music,'wood',t,1.06,.066,.41);
    if(stage>=2 && (b===1||b===5||b===7)){
      voice(music,'shime',t+groove,1+(b%3)*.04,b===5 ? .168:.128,.22);
      if(tense && b===7)voice(music,'shime',t+beat*.5,.92,.122,-.27);
    }
    if(bar%4===3 && b===7){
      for(var j=0;j<3;j++)voice(music,'skin',t+beat*j/3,1+j*.09,.125+j*.047,.21-j*.18);
    }
    if(bar%8===7 && (b===5 || b===6)){
      voice(music,'skin',t+.018,.91,.145,-.22);
      voice(music,'skin',t+beat*.5,1.11,.124,.26);
    }
    if(tense && bar%2 && b===4)note(music,'koto',t+.08,base+10,.106,.48);
  }
  function tick(){
    if(!ac || muted || ac.state==='suspended')return;
    var now=ac.currentTime;
    if(!ready()){next=now+.045;return;}
    // 一時停止や別タブから復帰したとき、過去の音をまとめて鳴らさない。
    if(next<now-.06)next=now+.045;
    while(next<now+.24){
      if(prefs[0]>0)barTick(step,next);
      step=(step+1)%256;next+=beat;
    }
  }
  function bgm(on){
    if(timer!==null){clearInterval(timer);timer=null;}
    if(!on || !ctx())return;
    next=ac.currentTime+.14;step=0;timer=setInterval(safe(tick),75);tick();
  }
  function scene(n){stage=n;}
  function unlock(){
    if(!ctx())return;
    if(ac.state==='running')return;      // iPhone は、電話や別のアプリのあと 'interrupted' になる
    var p=ac.resume();if(p && p.catch)p.catch(function(){});
  }
  function mute(v){
    muted=!!v;
    if(!ac)return;
    if(muted)stopCue();
    master.gain.value=muted?0:.5;
    if(!muted && next<ac.currentTime)next=ac.currentTime+.035;
  }
  function volume(i,value){
    if(value!==undefined){
      prefs[i]=Math.min(1,Math.max(0,value));
      if(ac)safe(ramp)((i?effects:music).gain,prefs[i],ac.currentTime);
      try{localStorage.setItem('rebell_hana_mix1',JSON.stringify(prefs));}catch(ignore){}
    }
    return Math.round(prefs[i]*100);
  }

  // 技と役。数字は演出全体に対する相対位置。高速・複合役でも打点を合わせる。
  function ensemble(seconds){
    var to=cue(seconds), start=ac.currentTime+.008;
    function drum(pos,name,amp,rate,pan,len){
      voice(to,name,start+pos*seconds,rate||1,amp,pan||0,len);
    }
    function play(pos,name,k,amp,pan,len){
      note(to,name,start+pos*seconds,k,amp,pan||0,len);
    }
    function run(pos,span,name,keys,amp,left,right){
      keys.forEach(function(k,i){
        var u=i/Math.max(keys.length-1,1);
        play(pos+span*u,name,k,amp*(.76+.24*u),left+(right-left)*u,u===1?1.2:.44);
      });
    }
    return {drum:drum,play:play,run:run};
  }
  function role(key,notes,seconds){
    if(muted||!prefs[1]||!ctx())return;
    var a=ensemble(seconds),d=a.drum,p=a.play,r=a.run;
    var light=/ko$/.test(key);
    d(0,'fan',.28,1.38,-.42);
    d(.208,light?'odaiko':'skin',light ? .78:.52,light ? .95:1.06);
    d(.338,'wood',.18,.84,.22);
    if(light){
      p(0,'bow',-10,.34,-.32,seconds*1.09);
      p(.14,'bow',-2,.21,.42,seconds*.92);
      p(.34,'bow',0,.15,.06,seconds*.78);
    }
    switch(key){
      case 'goko':
        d(.015,'skin',.43);d(.085,'skin',.42,1.18);d(.21,'dora',.61,.92);
        r(.015,.395,'koto',notes,.4,-.85,.85);
        p(.34,'bass',-5,.5); p(.39,'kane',5,.29,.2);
        r(.46,.27,'shami',[2,3,5],.31,.57,-.33);d(.72,'odaiko',.58,1.04);
        p(.47,'fue',5,.21,.22,seconds*.45);
        p(.72,'kane',8,.19,-.24);break;
      case 'shiko':
        r(.02,.45,'koto',notes,.36,.74,-.74);
        [0,1,2,3].forEach(function(i){p(.2+i*.118,'kane',[3,5,7,8][i],.21,i%2 ? .56:-.56);});
        d(.56,'skin',.5);break;
      case 'ameshiko':
        d(0,'spray',.38,1,-.4);d(.11,'storm',.75,1.16,.25);d(.215,'paper',.38,.55);
        d(.25,'shime',.45);d(.37,'odaiko',.61,.81);r(.22,.38,'shami',notes,.41,.6,-.6);
        p(.59,'kane',3,.27);break;
      case 'sanko':
        [0,.135,.29].forEach(function(v,i){d(v,'skin',.43,1+i*.18,i*.5-.5);});
        r(.11,.34,'koto',notes,.45,-.68,.68);p(.45,'kane',5,.22);break;
      case 'inoshikacho':
        d(.01,'odaiko',.57);d(.11,'skin',.51,1.08,-.5);d(.335,'shime',.47,1.1,.6);
        p(.11,'bow',-7,.25,.23,seconds*.78);
        r(.04,.42,'shami',notes,.38,-.66,.6);r(.46,.18,'koto',[5,7,8,10],.24,.55,-.58);break;
      case 'akatan':
        d(.12,'fan',.29,1.65,.76);r(.015,.28,'shami',notes,.42,-.87,.87);
        r(.37,.15,'shami',[3,3,5],.32,.3,-.4);d(.52,'skin',.49,1.28);break;
      case 'aotan':
        d(0,'spray',.33,1.58,.5);r(.01,.38,'koto',notes,.41,.85,-.8);
        p(.22,'kane',8,.17);p(.45,'fue',3,.22,-.38,seconds*.49);break;
      case 'hanami':
        r(.02,.38,'koto',notes,.33,-.72,.53);p(.23,'kane',7,.17,.21);
        r(.44,.24,'koto',[2,3,5,7,8],.215,.66,-.68);p(.41,'fue',5,.185,.18,seconds*.53);break;
      case 'tsukimi':
        d(.01,'spray',.24,1.15,-.42);p(.04,'kane',3,.29,.45);r(.16,.43,'koto',notes,.32,.56,-.72);
        p(.28,'fue',0,.22,-.1,seconds*.61);p(.58,'bass',-5,.33);break;
      case 'tane':
        p(.015,'fue',3,.25,.36,seconds*.34);r(.14,.37,'shami',notes,.35,-.46,.62);
        d(.51,'shime',.27,1.3);break;
      case 'tan':
        r(.016,.44,'koto',notes,.34,-.79,.79);
        [0,.115,.23,.345,.46].forEach(function(v,i){d(v,'wood',.18,.74+i*.112,i*.35-.7);});break;
      case 'kasu':
        d(.02,'spray',.22,1.46);r(.07,.4,'koto',notes,.36,.68,-.66);
        for(var j=0;j<10;j++)d(.046*j,'paper',.13,.85+j*.063,.81-j*.18);break;
    }
  }
  function cut(key,fast){
    if(muted||!prefs[1]||!ctx())return;
    var pair=key==='koikoi'||key==='agari',a=ensemble((pair?1.85:1.5)/(fast?1.75:1));
    var d=a.drum,p=a.play,r=a.run;
    if(pair){
      // 衝突は画面の HIT_TIME で別途鳴らす。
      p(0,'bow',-10,.33,-.26,fast?1.1:1.95);
      p(.15,'bow',key==='agari'?-2:-3,.235,.4,fast?.9:1.65);
      d(0,'fan',.47,1.4,-.78);d(.059,'fan',.48,1.18,.78);
      p(.01,'shami',0,.46,-.66);p(.067,'koto',3,.46,.66);
      if(key==='koikoi'){
        r(.2,.27,'shami',[0,3,3,5],.43,-.42,.47);
        d(.48,'odaiko',.61);p(.49,'kane',5,.19,.31);
      }else{
        r(.18,.47,'koto',[0,2,3,4,5,7,8,10],.33,-.8,.8);
        d(.34,'skin',.34);d(.46,'skin',.39,1.24);d(.65,'odaiko',.58);
        p(.35,'fue',5,.23,.05,.87);p(.65,'kane',5,.26);
      }
      return;
    }
    d(.115,'odaiko',.63,1.1);
    p(0,'bow',key==='tide'||key==='moon'?-8:-10,.248,.07,fast?.94:1.62);
    if(key==='petals'){
      d(0,'fan',.5,1.42,-.73);d(.1,'fan',.35,1.6,.61);
      r(.015,.17,'shami',[-2,0,2,3],.47,-.8,.74);d(.204,'shime',.39);
      r(.23,.23,'koto',[5,7,8],.3,.35,-.4);
    }else if(key==='tide'){
      d(0,'spray',.47,1.34,.52);p(.055,'kane',8,.27,.66);
      r(.02,.36,'koto',[8,7,5,3,2,0],.36,.76,-.8);
      p(.33,'fue',2,.25,-.23,.74);
    }else if(key==='crane'){
      d(.01,'fan',.32,.78,-.38);d(.21,'fan',.29,1.21,.48);
      r(.01,.32,'koto',[0,2,3,5,7],.34,-.53,.72);p(.28,'fue',5,.28,.06,.73);
    }else if(key==='moon'){
      d(0,'dora',.54,1.28);p(.16,'kane',3,.34,.42);
      p(.045,'bass',-5,.43);r(.24,.23,'koto',[5,4,3],.28,.64,-.42);
    }else{
      d(.01,'fan',.4,1.75,.71);d(.11,'shime',.35,1.14);d(.17,'wood',.25,.86);
      r(.025,.28,'shami',[3,4,5,3],.43,.8,-.8);r(.36,.16,'koto',[7,5,4,3],.21,-.6,.64);
    }
  }
  function sfx(name){
    if(muted||!prefs[1]||!ctx())return;
    var t=ac.currentTime+.007;
    function hit(id,vol,rate,dt,pan){voice(effects,id,t+(dt||0),rate||1,vol,pan||0);}
    function string(k,vol,dt,len){note(effects,'koto',t+(dt||0),k,vol,0,len);}
    switch(name){
      case 'flip':hit('paper',.22,1.34);hit('fan',.075,3.4);break;
      case 'card':hit('paper',.35,.9);hit('wood',.195,.55,.006);hit('shime',.12,1.2);break;
      case 'take':hit('paper',.21,1.2,0,-.27);hit('paper',.18,1,.048,.2);string(5,.13,.036,.25);break;
      case 'deal':
        hit('skin',.39,.98);string(0,.24);string(3,.16,.09);
        for(var i=0;i<8;i++)hit('paper',.19,.91+.09*(i%3),.035+i*.063,i*.17-.63);break;
      case 'cursor':hit('wood',.088,1.34);break;
      case 'back':string(2,.14,0,.23);break;
      case 'ok':string(3,.16,0,.26);string(5,.135,.06,.33);break;
      case 'talk':if(t-lastTalk>.084){hit('wood',.039,1.58);lastTalk=t;}break;
      case 'clash':hit('odaiko',.84,.92);hit('dora',.52,1.12);hit('paper',.27,.78);break;
      case 'yaku':hit('wood',.14,.7);string(5,.12,.04,.36);break;
      case 'koikoi':hit('skin',.45);hit('skin',.45,1.17,.12);string(4,.35,.15);string(5,.38,.29);break;
      case 'agari':hit('odaiko',.5);[0,3,5,7,8,10].forEach(function(k,j){string(k,.29,j*.099);});hit('kane',.22,1,.49);break;
      case 'lose':hit('dora',.36,.75);[5,4,3,1,0].forEach(function(k,j){string(k,.23,j*.146);});break;
    }
  }
  if(typeof window!=='undefined' && (window.AudioContext||window.webkitAudioContext))wake();
  return {unlock:safe(unlock),mute:safe(mute),bgm:safe(bgm),scene:scene,sfx:safe(sfx),cut:safe(cut),role:safe(role),
    stopCue:safe(stopCue),volume:volume,playing:function(){return timer!==null;}};
})();
if(typeof module!=='undefined')module.exports=HanaAudio;
