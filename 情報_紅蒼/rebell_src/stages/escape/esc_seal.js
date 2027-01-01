// 三つの封印。開いている間は一時停止と同じ扱いで、閉じるまで城の時間は進まない。
const escSeals = (() => {
  const phases = [
    { title: '月暦の印', line: '「光なき夜から、月が満ちるまでをたどれ」', names: ['半月','満月','新月','三日月'], answer: [2,3,0,1],
      hints: ['幽閉の間の織物を思い出そう。光る面が小さい順に、四つの月を押す。','新月 → 三日月 → 半月 → 満月 の順に押す。'] },
    { title: '星の導管', line: '管を回し、左上の星から右下の星へ光を通す。', names: Array.from({ length: 9 }, (_,i) => '導管 ' + (i+1)),
      hints: ['一段目は右へ、二段目は左へ。端で折り返しながら、すべての管をつなぐ。','管に示された回数だけ押すと、正しい向きで数字が消える。'] },
    { title: '帰還の鐘', line: '「夜番の合図を返せ。五つの響きを、同じ順で」', names: ['低い鐘','中の鐘','高い鐘'], answer: [0,2,1,0,1],
      hints: ['鐘が光る順を覚えよう。「もう一度聴く」で何度でも確かめられる。','低 → 高 → 中 → 低 → 中 の順に鳴らす。'] }
  ];
  const start = [0,1,1, 0,0,2, 2,1,0], target = [1,1,2, 1,1,3, 0,1,1];
  const bend = i => i === 2 || i === 3 || i === 5 || i === 6;
  let panel, s = null, draft = null;
  const one = q => panel.querySelector(q), all = q => [...panel.querySelectorAll(q)];
  const near = () => {
    const o = ESC_OBJ[ESC.phase];
    return ESC.phase < 3 && Math.abs(P.y - o.py) < 1.55 && Math.hypot(P.x - o.px, P.z - o.pz) < 1.95;
  };
  const star = '<path d="M0-10 2-2 8 0 2 2 0 10-2 2-8 0-2-2Z" fill="currentColor"/>';
  const svg = body => '<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor">' + body + '</svg>';
  function moon(i) {
    const disk = ['<path d="M50 24a26 26 0 0 1 0 52Z"/>','<circle cx="50" cy="50" r="26"/>','',
      '<path d="M50 24a26 26 0 0 1 0 52C71 71 71 29 50 24Z"/>'][i];
    return svg('<circle cx="50" cy="50" r="46" opacity=".4"/><circle cx="50" cy="50" r="40" stroke-dasharray="1 4"/>' +
      '<circle cx="50" cy="50" r="26" fill="#151521" stroke-width="1.3"/><g fill="url(#moonGold)" stroke="none">' + disk + '</g>' +
      '<g transform="translate(50 6) scale(.65)">'+star+'</g><g transform="translate(50 94) scale(.48)">'+star+'</g>' +
      '<path d="M14 50h6m60 0h6"/><circle cx="13" cy="50" r="1.7"/><circle cx="87" cy="50" r="1.7"/>');
  }
  function bell(i) {
    return svg('<path d="M13 14h74M50 2v9M5 45l5-8m80 0 5 8" opacity=".6"/>' +
      '<g class="chime"><circle cx="50" cy="15" r="6" stroke-width="2"/>' +
      '<g transform="translate(50 21) scale(' + (1-.14*i) + ') translate(-50 0)">' +
      '<path d="M50 0C20 2 35 33 17 48H83C65 33 80 2 50 0Z" fill="url(#bellMetal)" stroke-width="2"/>' +
      '<path d="M18 48H82L87 55H13Z" fill="currentColor"/><circle cx="50" cy="60" r="4" fill="currentColor"/>' +
      '<path d="M24 39h52M22 43h56M33 12h34M33 15h34"/><g transform="translate(50 27) scale(.8)">'+star+'</g></g></g>');
  }
  function pipe(i) {
    const line = bend(i) ? 'M50 0V32Q50 50 68 50H100' : 'M50 0V100';
    return svg('<path d="M12 20V12H20M80 12H88V20M12 80V88H20M80 88H88V80" stroke-width="2" opacity=".45"/>' +
      '<path d="'+line+'" stroke="#070812" stroke-width="25"/><path d="'+line+'" stroke-width="18" opacity=".32"/>' +
      '<path d="'+line+'" stroke-width="6"/><circle cx="50" cy="50" r="12" fill="#272033" stroke-width="2"/><path d="M50 43l7 7-7 7-7-7Z" fill="currentColor"/>');
  }
  function note(i, bad) {
    if (!auLive()) return;
    const t = AU.ctx.currentTime + .01;
    if (bad) auTone(t,.26,178,104,.047,.02,AU.sfx,'triangle');
    else {
      auBell(s.id === 2 ? [60,64,67][i] : s.id === 0 ? [76,79,67,72][i] : 71+i, t, s.id === 1 ? .025 : .068, s.id === 2 ? 1.6 : .75, AU.sfx);
      if (s.id === 1) auNoise(t,.07,'bandpass',1150,3,.07,.004,AU.sfx);
    }
  }
  function flow() {
    // 上・右・下・左を0～3とし、入口から実際につながった管だけを点灯する。
    const lit = new Set();
    let i = 0, enter = 3;
    while (!lit.has(i)) {
      const a = s.rot[i] % 4, b = (a + (bend(i) ? 1 : 2)) % 4;
      if (a !== enter && b !== enter) break;
      lit.add(i);
      const exit = a === enter ? b : a;
      if (i === 8 && exit === 1) return { lit, done:true };
      if ((exit === 1 && i%3 === 2) || (exit === 3 && i%3 === 0)) break;
      i += [-3,1,3,-1][exit]; enter = (exit+2)%4;
      if (i < 0 || i > 8) break;
    }
    return { lit, done:false };
  }
  function focus(i, keyboard) {
    const buttons = all('[data-piece]');
    s.pos = (i+buttons.length)%buttons.length;
    buttons.forEach((b,j)=>b.classList.toggle('aim',keyboard && j===s.pos));
    if (keyboard) buttons[s.pos].focus({preventScroll:true});
  }
  function paint() {
    const d = phases[s.id], nodes = all('[data-piece]'), power = s.id===1 ? flow() : null;
    if (power) {
      nodes.forEach((b,i)=>{
        b.firstChild.style.transform = 'rotate(' + (s.rot[i]*90) + 'deg)';
        b.classList.toggle('lit',power.lit.has(i));
        const n = (target[i] - s.rot[i]%4 + 4) % (bend(i)?4:2);
        b.lastChild.textContent = s.hint===2 && n ? n : '';
        b.setAttribute('aria-label', d.names[i] + (power.lit.has(i)?' 点灯':'') + (s.hint===2 && n?' あと'+n+'回':''));
      });
      if (power.done) s.solved=true;
    } else {
      nodes.forEach((b,i)=>b.classList.toggle('lit',s.id===0 ? s.seq.includes(i) : s.flash===i));
      all('.sealScore i').forEach((e,i)=>{
        const v = s.play ? (i===s.step ? s.flash : -1) : s.seq[i];
        e.className = v>=0?'filled':'';
        e.textContent = v>=0 ? s.id===0 ? d.names[v] : d.names[v][0] : '◇';
      });
    }
    const norm = s.id===0 ? '四つの月に順番に触れる' : s.id===1 ? '点灯　'+power.lit.size+' / 9' :
      s.play ? '合図を聴いている…' : '五つの音を返す';
    one('.sealStatus').textContent = s.solved ? '封印がほどけた' : s.error || norm;
    one('.sealStatus').classList.toggle('wrong',!!s.error);
    one('.sealHint').textContent = s.hint ? d.hints[s.hint-1] : '';
    one('[data-seal="hint"]').textContent = ['ヒント','解き方を見る','ヒントを閉じる'][s.hint];
    if (s.solved) {
      escSfx('found');
      panel.classList.add('unsealed');
      for (const b of nodes) { b.classList.remove('aim'); b.tabIndex=-1; }
      one('.sealClaim').focus({preventScroll:true});
    }
  }
  function stopTune() {
    clearTimeout(s.timer); clearTimeout(s.fade); s.play=false; s.flash=-1;
  }
  function playTune() {
    stopTune(); s.step=-1; s.play=true; s.error=''; s.seq=[];
    const next=()=>{
      if (++s.step>=phases[2].answer.length) { stopTune(); paint(); return; }
      s.flash=phases[2].answer[s.step]; note(s.flash); paint();
      s.fade=setTimeout(()=>{s.flash=-1;paint();},570);
      s.timer=setTimeout(next,740);
    };
    paint(); s.timer=setTimeout(next,450);
  }
  function choose(i) {
    if (s.solved || s.play) return;
    focus(i,!ESCT.on);
    s.error='';
    if (s.id===1) { s.rot[i]++; note(i); paint(); return; }
    if (s.id===0 && s.seq.includes(i)) {
      s.seq.splice(s.seq.indexOf(i)); paint(); return;
    }
    note(i);
    if (s.id===2) { clearTimeout(s.fade); s.flash=i; s.fade=setTimeout(()=>{ if (!s.solved) { s.flash=-1; paint(); } },310); }
    s.seq.push(i);
    const a=phases[s.id].answer;
    if (s.seq.length===a.length) {
      s.solved=a.every((v,k)=>v===s.seq[k]);
      if (!s.solved) {
        note(0,true); s.seq=[]; s.error=s.id===0?'月が翳った。最初の夜から、もう一度。':'返事がない。もう一度、合図を聴こう。';
      }
    }
    paint();
  }
  function action(name) {
    if (!s) return;
    if (s.solved || name==='back') { close(); return; }
    if (name==='again' && s.id===2) { playTune(); return; }
    if (name==='reset') { stopTune(); s.seq=[]; s.rot=start.slice(); s.error=''; }
    if (name==='hint') s.hint=(s.hint+1)%3;
    paint();
  }
  function open() {
    if (s || ESC.busy || ST.menu || ST.map || !near()) return;
    const id=ESC.phase, d=phases[id];
    s={id,seq:[],rot:start.slice(),hint:0,pos:0,flash:-1,solved:false,play:false,error:'',locked:!!document.pointerLockElement};
    if (draft && draft.id===id) Object.assign(s,draft);
    ESC.busy=true; ST.menu=true; ST.drag=false; P.vx=P.vz=0;
    if (s.locked) document.exitPointerLock();
    escTouchRelease();
    for (const k in keys) keys[k]=false;
    if (!panel) {
      panel=document.createElement('section'); panel.id='escSeal';
      panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); panel.setAttribute('aria-labelledby','sealName');
      document.body.appendChild(panel);
      panel.addEventListener('click',e=>{
        const b=e.target.closest('button');
        if (!b || !s) return;
        if (b.dataset.piece!==undefined) choose(+b.dataset.piece); else action(b.dataset.seal);
      });
    }
    panel.className='seal'+id;
    panel.innerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<linearGradient id="moonGold" x2=".65" y2="1"><stop stop-color="#fff9da"/><stop offset=".58" stop-color="#f1cb85"/><stop offset="1" stop-color="#b27538"/></linearGradient>' +
      '<linearGradient id="bellMetal"><stop stop-color="#6c3829"/><stop offset=".24" stop-color="#d39957"/><stop offset=".53" stop-color="#553226"/><stop offset=".82" stop-color="#251721"/><stop offset="1" stop-color="#ca8b47"/></linearGradient></defs></svg>' +
      '<div class="sealFrame"><header>第'+'一二三'[id]+'の封印　／　'+ESC_OBJ[id].name+'</header><h2 id="sealName">'+d.title+'</h2><p class="sealLine">'+d.line+'</p>' +
      '<div class="sealBoard">'+d.names.map((name,i)=>'<button type="button" data-piece="'+i+'" aria-label="'+name+'">'+
        (id===1?pipe(i)+'<b></b>':(id===0?moon(i):bell(i))+'<span>'+name+'</span>')+'</button>').join('')+'</div>'+
      (d.answer ? '<div class="sealScore">'+d.answer.map(()=>'<i></i>').join('')+'</div>' : '') +
      '<div class="sealStatus" aria-live="polite"></div><p class="sealHint"></p><footer>' +
      (id===2?'<button data-seal="again">もう一度聴く</button>':'')+
      '<button data-seal="reset">やり直す</button><button data-seal="hint">ヒント</button><button data-seal="back">離れる</button></footer>' +
      '<small>'+(ESCT.on?'':ESCT.padUsed?'十字で選ぶ　A 決定　X ヒント　Y '+(id===2?'再生':'やり直す')+'　B 離れる':'矢印で選ぶ　Enter 決定　H ヒント　Esc 離れる')+'</small>' +
      '<button class="sealClaim" data-seal="claim">'+ESC_OBJ[id].item+'を手に取る</button></div>';
    document.body.classList.add('sealing'); panel.hidden=false;
    focus(0,!ESCT.on); paint(); panel.scrollTop=0;
    if (id===2 && !s.seq.length) playTune();
  }
  function close() {
    stopTune();
    const ok=s.solved, locked=s.locked;
    draft=ok?null:{id:s.id,seq:s.seq,rot:s.rot,hint:s.hint};
    panel.hidden=true; document.body.classList.remove('sealing');
    s=null; ST.jumpQ=0; ST.menu=false; ESC.busy=false;
    for (const k in keys) keys[k]=false;
    if (ok) { escPick(); ESC.ifr=Math.max(ESC.ifr,1.5); }
    if (locked && !ESCT.on) lock();
  }
  function key(code) {
    if (s.solved) {
      if (['Escape','Enter','Space','KeyE'].includes(code)) close();
      return;
    }
    if (code==='Escape') close();
    else if (code==='KeyH') { focus(s.pos,true); action('hint'); }
    else if (code==='KeyR') { focus(s.pos,true); action(s.id===2?'again':'reset'); }
    else if (code==='Enter' || code==='Space' || code==='KeyE') {
      const b=document.activeElement;
      if (b && b.dataset.seal) action(b.dataset.seal); else choose(s.pos);
    }
    else if (code==='Tab') {
      const bs=all('[data-piece],footer button'), b=bs[(bs.indexOf(document.activeElement)+1)%bs.length];
      if (b.dataset.piece!==undefined) focus(+b.dataset.piece,true); else b.focus();
    } else {
      const n=s.id===1?3:1;
      const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[code];
      if (move) focus(s.pos+move,true);
      const num=Number(code.replace(/^(Digit|Numpad)/,''))-1;
      if (Number.isInteger(num) && num>=0 && num<phases[s.id].names.length) choose(num);
    }
  }
  return { near,open,key, get active(){ return !!s; }, get title(){return phases[ESC.phase].title;} };
})();
