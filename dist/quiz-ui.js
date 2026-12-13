(() => {
  const $=s=>document.querySelector(s), panel=$('#quiz-panel'), title=$('#quiz-title'), prompt=$('#quiz-question');
  const answers=$('#quiz-answers'), feedback=$('#quiz-feedback'), nextBtn=$('#quiz-continue'), setSelect=$('#question-set');
  const fileInput=$('#question-file'), status=$('#question-status'), typeLabel=$('#quiz-type'), hintButton=$('#quiz-show-hint'), hintBox=$('#quiz-hint');
  const scormMode=new URLSearchParams(location.search).get('scorm')==='1';
  if(scormMode){document.body.classList.add('scorm-mode');const gear=$('#settings-toggle'),settings=$('#settings-panel');if(gear)gear.hidden=true;if(settings)settings.hidden=true;}
  if(window.LearnMarioSCORM)window.LearnMarioSCORM.initialize();
  let bank=null,pool=[],wrongPool=[],current=null,currentMario=null,answered=false,correctCount=0,askedCount=0,rewardedQuestions=new Set();
  let superMode=false,sourceReward='question',currentCorrect=0;
  let finalMode=false,finalQuestions=[],finalIndex=0,finalCorrect=0,finalFinished=false,finalPassed=false;
  const labels={question:'❓ Fragebox',quiz:'❓ Fragebox',challenge:'🌟 Superfrage',graph:'📈 Graphenfrage',slider:'🎚️ Parameter-Challenge',function:'📈 Funktion einstellen'};
  function math(el){if(window.renderMathInElement)window.renderMathInElement(el,{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false});}
  function normalize(d){if(Array.isArray(d.items))return d.items;if(Array.isArray(d.questions))return d.questions.map(q=>({...q,type:q.type||'question'}));throw Error('Keine items- oder questions-Liste gefunden.');}
  const eligible=q=>['question','quiz','challenge','graph','slider','function'].includes(q.type||'question');
  function validate(d){
    if(!d||typeof d!=='object')throw Error('JSON muss ein Objekt sein.');
    d.items=normalize(d);
    d.items.forEach((q,i)=>{
      const t=q.type||'question';
      if(['question','quiz','challenge','graph'].includes(t)){
        const a=t==='graph'?q.graphs:q.answers;
        if(!q.question||!Array.isArray(a)||a.length<2||!Number.isInteger(q.correct)||q.correct<0||q.correct>=a.length)throw Error('Aufgabe '+(i+1)+' ist unvollständig.');
      }else if(t==='slider'){
        if(!q.question||!q.slider||typeof q.slider.correct!=='number')throw Error('Slider-Aufgabe '+(i+1)+' ist unvollständig.');
      }else if(t==='function'){
        if(!q.question||!q.function||!q.function.m||!(q.function.t||q.function.b)||typeof q.function.m.correct!=='number'||typeof (q.function.t||q.function.b).correct!=='number')throw Error('Funktions-Aufgabe '+(i+1)+' benötigt Zielwerte für m und t.');
      }else if(!['fact','hint'].includes(t)||!(q.content||q.text))throw Error('Lernbaustein '+(i+1)+' ist unvollständig.');
    });return d;
  }
  function updateScore(){
    const m=currentMario;$('#quiz-score').textContent='♥ '+(m?m.hearts:3)+'   🟡 '+(m?m.coins:0)+'   ⭐ '+(m?m.score:0)+'   Richtig: '+correctCount+'/'+askedCount;
  }
  function useBank(d,label){
    bank=validate(d);pool=bank.items.filter(eligible);wrongPool=[];rewardedQuestions=new Set();correctCount=0;askedCount=0;
    title.textContent=bank.title||label||'Lernabenteuer';status.textContent=title.textContent+': '+pool.length+' Aufgaben geladen';updateScore();
  }
  async function loadSet(file){const r=await fetch('fragen/'+encodeURIComponent(file));if(!r.ok)throw Error('Fragensatz konnte nicht geladen werden.');useBank(await r.json(),file);}
  async function manifest(){
    try{const r=await fetch('fragen/index.json');if(!r.ok)throw Error();const d=await r.json();
      (d.sets||[]).forEach(s=>{const o=document.createElement('option');o.value=s.file;o.textContent=s.title||s.file;setSelect.append(o);});
      if(d.sets&&d.sets.length){
        let preferred=null;
        try{preferred=localStorage.getItem('learnmario-question-set');}catch(e){}
        const initial=scormMode?d.sets[0]:(d.sets.find(s=>s.file===preferred)||d.sets.find(s=>s.file==='nt7-dichte-magnetismus.json')||d.sets[0]);
        setSelect.value=initial.file;
        await loadSet(initial.file);
      }
    }catch(e){status.textContent='Noch kein Fragensatz geladen – bitte JSON auswählen.';}
  }
  setSelect.addEventListener('change',()=>{
    try{localStorage.setItem('learnmario-question-set',setSelect.value);}catch(e){}
    loadSet(setSelect.value).catch(e=>status.textContent=e.message);
  });
  fileInput.addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{useBank(JSON.parse(await f.text()),f.name);try{localStorage.removeItem('learnmario-question-set');}catch(ignore){}}catch(err){status.textContent='JSON-Fehler: '+err.message;}});
  function shuffle(a, correctIndex){
    const b=a.map((value,index)=>({value,index}));
    for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}
    if(b.length>1 && b.findIndex(o=>o.index===correctIndex)===0){const j=1+Math.floor(Math.random()*(b.length-1));[b[0],b[j]]=[b[j],b[0]];}
    return b;
  }
  function levelPool(){
    const all=bank.items.filter(eligible);
    const stage=new URLSearchParams(location.search).get('level')||'1';
    const selected=all.filter(q=>stage==='3'?q.level3===true:stage==='2'?q.level2===true:(q.level2!==true&&q.level3!==true));
    return selected.length?selected:all;
  }
  function choose(mode){
    let candidates=levelPool();
    if(mode==='super'){const special=candidates.filter(q=>['challenge','graph','slider','function'].includes(q.type));if(special.length)candidates=special;}
    const wi=wrongPool.findIndex(q=>candidates.includes(q));
    if(wi>=0&&Math.random()<0.22)return wrongPool.splice(wi,1)[0];
    let avail=pool.filter(q=>candidates.includes(q));
    if(!avail.length){pool=candidates.slice();avail=pool;}
    const q=avail[Math.floor(Math.random()*avail.length)];pool=pool.filter(x=>x!==q);
    return q||candidates[Math.floor(Math.random()*candidates.length)];
  }
  function plot(canvas,s){
    const c=canvas.getContext('2d'),w=320,h=240,L=38,R=308,T=12,B=207;
    canvas.width=w*2;canvas.height=h*2;c.scale(2,2);
    const fn=x=>s.kind==='quadratic'?s.a*x*x+s.b*x+s.c:s.kind==='rational'?s.a/Math.pow(x-(s.h||0),s.power||1)+(s.k||0):s.m*x+(s.t??s.b);
    const xMin=-5,xMax=5,yMin=-5,yMax=5;
    const X=x=>L+(x-xMin)/(xMax-xMin)*(R-L),Y=y=>B-(y-yMin)/(yMax-yMin)*(B-T);
    c.fillStyle='#fff';c.fillRect(0,0,w,h);
    c.font='12px Arial';c.textAlign='center';c.textBaseline='top';
    c.strokeStyle='#dce3ed';c.lineWidth=.8;
    for(let x=-5;x<=5;x++){
      c.beginPath();c.moveTo(X(x),T);c.lineTo(X(x),B);c.stroke();
      if(x!==0){c.fillStyle='#42516a';c.fillText(String(x),X(x),B+5);}
    }
    for(let y=-5;y<=5;y++){
      c.beginPath();c.moveTo(L,Y(y));c.lineTo(R,Y(y));c.stroke();
      if(y!==0){c.textAlign='right';c.textBaseline='middle';c.fillStyle='#42516a';c.fillText(String(y),L-7,Y(y));}
    }
    c.strokeStyle='#26364d';c.lineWidth=1.8;
    c.beginPath();c.moveTo(L,Y(0));c.lineTo(R,Y(0));c.moveTo(X(0),T);c.lineTo(X(0),B);c.stroke();
    c.fillStyle='#17263c';c.font='bold 12px Arial';c.textAlign='center';c.textBaseline='top';c.fillText('0',X(0)-9,B+5);
    c.fillText('x',R+3,Y(0)-7);c.textAlign='left';c.textBaseline='top';c.fillText('y',X(0)+6,T-1);
    c.save();c.beginPath();c.rect(L,T,R-L,B-T);c.clip();
    c.strokeStyle='#1769c2';c.lineWidth=3;c.lineJoin='round';c.beginPath();
    let started=false;
    for(let px=L;px<=R;px+=1){
      const x=xMin+(px-L)/(R-L)*(xMax-xMin),y=fn(x);
      if(!Number.isFinite(y)||y<yMin-1||y>yMax+1){started=false;continue;}
      if(!started){c.moveTo(px,Y(y));started=true;}else c.lineTo(px,Y(y));
    }
    c.stroke();c.restore();
  }
  function answer(index,button){
    if(answered)return;answered=true;askedCount++;
    [...answers.querySelectorAll('button')].forEach((b,i)=>{b.disabled=true;if(i===currentCorrect)b.classList.add('right');});
    if(index===currentCorrect){
      correctCount++;feedback.textContent='⭐ Richtig! '+(current.explanation||'Sehr gut!');feedback.className='quiz-feedback good';
      if(currentMario){
        if(!rewardedQuestions.has(current)){
          rewardedQuestions.add(current);
          currentMario.score=(currentMario.score||0)+100;
        }else{
          feedback.textContent+=' Diese Aufgabe kennst du schon – sie zählt weiter als Übung, bringt aber keine zusätzlichen Punkte.';
        }
        if(finalMode)finalCorrect++;
        if(sourceReward==='heart'){currentMario.hearts=Math.min(5,(currentMario.hearts||0)+1);feedback.textContent+=' ❤️ Ein Herz eingesammelt!';}
        if(superMode){currentMario.lives=2;currentMario.hearts=Math.min(5,(currentMario.hearts||0)+1);feedback.textContent+=' 🏆 Extra-Herz und Power-up!';}
      }
    }else{
      if(button)button.classList.add('wrong');feedback.textContent='Noch nicht ganz. '+(current.explanation||'Die richtige Lösung ist markiert.');feedback.className='quiz-feedback bad';
      if(!finalMode&&!wrongPool.includes(current))wrongPool.push(current);
    }
    math(feedback);updateScore();nextBtn.hidden=false;
    nextBtn.textContent=finalMode?(finalIndex===finalQuestions.length-1?'Test auswerten ▶':'Nächste Frage ▶'):'Weiter spielen ▶';
  }
  function next(mode){
    if(!bank){feedback.textContent='Bitte zuerst einen Fragensatz laden.';return;}
    current=finalMode?finalQuestions[finalIndex]:choose(mode);answered=false;currentCorrect=current.correct;
    prompt.textContent=current.question||'';answers.replaceChildren();feedback.textContent='';feedback.className='quiz-feedback';
    nextBtn.hidden=true;hintButton.hidden=!current.hint;hintBox.hidden=true;hintBox.textContent='';
    typeLabel.textContent=finalMode?'🏁 ABSCHLUSS '+(finalIndex+1)+'/'+finalQuestions.length:(labels[current.type||'question']||'❓ Frage');math(prompt);
    if(current.type==='function'){
      currentCorrect=0;
      const cfg=current.function,interceptCfg=cfg.t||cfg.b,w=document.createElement('div');w.className='slider-task function-task';
      const canvas=document.createElement('canvas');canvas.className='function-preview';canvas.setAttribute('aria-label','Aktueller Graph der eingestellten linearen Funktion');
      const equation=document.createElement('output');equation.className='function-equation';
      const controls=[];
      const fmt=n=>Number(n).toLocaleString('de-DE',{maximumFractionDigits:2});
      const update=()=>{
        const m=Number(controls[0].range.value),t=Number(controls[1].range.value);
        equation.textContent='y = '+(m===1?'':m===-1?'−':fmt(m)+' · ')+'x '+(t<0?'− '+fmt(Math.abs(t)):'+ '+fmt(t));
        plot(canvas,{kind:'linear',m,t});
      };
      [['Steigung m',cfg.m],['y-Achsenabschnitt t',interceptCfg]].forEach(([name,s])=>{
        const group=document.createElement('div'),label=document.createElement('label'),out=document.createElement('output'),range=document.createElement('input');
        label.textContent=name;range.type='range';range.min=s.min;range.max=s.max;range.step=s.step;range.value=s.value;
        out.textContent=fmt(s.value);range.addEventListener('input',()=>{out.textContent=fmt(range.value);update();});
        group.append(label,out,range);w.append(group);controls.push({range,out});
      });
      const check=document.createElement('button');check.type='button';check.className='quiz-answer';check.textContent='Funktion prüfen';
      check.addEventListener('click',()=>{
        const m=Number(controls[0].range.value),t=Number(controls[1].range.value);
        const ok=Math.abs(m-cfg.m.correct)<=Number(cfg.m.tolerance||0.01)&&Math.abs(t-interceptCfg.correct)<=Number(interceptCfg.tolerance||0.01);
        currentCorrect=ok?0:-1;answer(ok?0:1,check);
      });
      w.prepend(canvas,equation);w.append(check);answers.append(w);update();return;
    }
    if(current.type==='graph'){
      const opts=shuffle(current.graphs,current.correct);currentCorrect=opts.findIndex(o=>o.index===current.correct);
      opts.forEach((o,i)=>{const b=document.createElement('button');b.className='quiz-answer graph-answer';const c=document.createElement('canvas');c.setAttribute('aria-label','Graph '+(i+1));const l=document.createElement('span');l.textContent='Graph '+String.fromCharCode(65+i);b.append(c,l);plot(c,o.value);b.addEventListener('click',()=>answer(i,b));answers.append(b);});return;
    }
    if(current.type==='slider'){
      currentCorrect=0;const s=current.slider,w=document.createElement('div');w.className='slider-task';
      const label=document.createElement('label');label.textContent=s.label||'Stelle den Wert ein';const out=document.createElement('output');out.textContent=Number(s.value).toLocaleString('de-DE');
      const range=document.createElement('input');range.type='range';range.min=s.min;range.max=s.max;range.step=s.step;range.value=s.value;range.addEventListener('input',()=>out.textContent=Number(range.value).toLocaleString('de-DE'));
      const check=document.createElement('button');check.type='button';check.className='quiz-answer';check.textContent='Wert prüfen';
      check.addEventListener('click',()=>{const ok=Math.abs(Number(range.value)-s.correct)<=Number(s.tolerance||0.01);currentCorrect=ok?0:-1;answer(ok?0:1,check);});
      w.append(label,out,range,check);answers.append(w);return;
    }
    const opts=shuffle(current.answers||[],current.correct);currentCorrect=opts.findIndex(o=>o.index===current.correct);
    opts.forEach((o,i)=>{const b=document.createElement('button');b.className='quiz-answer';b.textContent=o.value;math(b);b.addEventListener('click',()=>answer(i,b));answers.append(b);});
  }
  hintButton.addEventListener('click',()=>{if(!current||!current.hint)return;hintBox.textContent=current.hint;hintBox.hidden=false;hintButton.hidden=true;math(hintBox);});
  nextBtn.addEventListener('click',()=>{
    if(finalMode){
      if(!finalFinished){
        if(finalIndex<finalQuestions.length-1){finalIndex++;next('final');return;}
        finalFinished=true;
        finalPassed=finalCorrect>=Math.ceil(finalQuestions.length*0.8);
        answers.replaceChildren();
        hintButton.hidden=true;hintBox.hidden=true;
        title.textContent=finalPassed?'🏆 Abschlusstest bestanden!':'📘 Fast geschafft!';
        prompt.textContent='Du hast '+finalCorrect+' von '+finalQuestions.length+' Aufgaben richtig beantwortet.';
        feedback.textContent=finalPassed?'Du hast den Abschlusstest bestanden! Das Level ist geschafft.':'Du brauchst mindestens 80 Prozent richtige Antworten. Du kannst den Test direkt wiederholen.';
        feedback.className='quiz-feedback '+(finalPassed?'good':'bad');
        nextBtn.textContent=finalPassed?'Abschluss anzeigen ▶':'Weiter üben ↩';
        if(finalPassed)window.dispatchEvent(new CustomEvent('mario-final-test-passed',{detail:{mario:currentMario}}));
        else window.dispatchEvent(new CustomEvent('mario-final-test-failed',{detail:{mario:currentMario}}));
        updateScore();return;
      }
      if(finalPassed){
        panel.hidden=true;window.__marioQuizPaused=false;currentMario=null;finalMode=false;finalQuestions=[];nextBtn.textContent='Weiter spielen ▶';return;
      }
      // Nach einem nicht bestandenen Test zurück ins Level: erst üben, dann erneut zur Tür.
      panel.hidden=true;window.__marioQuizPaused=false;currentMario=null;finalMode=false;finalQuestions=[];nextBtn.textContent='Weiter spielen ▶';return;
    }
    panel.hidden=true;window.__marioQuizPaused=false;currentMario=null;superMode=false;sourceReward='question';nextBtn.textContent='Weiter spielen ▶';
  });
  window.addEventListener('mario-quiz-question',e=>{
    currentMario=e.detail&&e.detail.mario;sourceReward=(e.detail&&e.detail.rewardType)||'question';
    superMode=false;window.__marioQuizPaused=true;panel.hidden=false;
    title.textContent=sourceReward==='heart'?'❤️ Herzbox – verdiene ein Extra-Herz!':'Fragebox – knacke die Aufgabe!';next();
  });
  window.addEventListener('mario-door-locked',e=>{
    currentMario=e.detail&&e.detail.mario;finalMode=false;superMode=false;
    window.__marioQuizPaused=true;panel.hidden=false;answers.replaceChildren();
    typeLabel.textContent='🔒 ZIELTÜR';
    title.textContent='Noch nicht genug Punkte!';
    prompt.textContent='Du kannst umkehren und weiterüben: Die Frageboxen kommen nach kurzer Zeit wieder. Falsche Aufgaben tauchen erneut auf. Sammle '+e.detail.requiredScore+' Punkte – aktuell hast du '+(currentMario.score||0)+'. Jede Aufgabe bringt die Punkte nur beim ersten richtigen Lösen.';
    feedback.textContent='Für fünf verschiedene richtig gelöste Aufgaben gibt es genug Punkte. Wiederholen ist jederzeit möglich – ohne endlos Punkte oder Power-ups zu sammeln.';
    feedback.className='quiz-feedback';
    hintButton.hidden=true;hintBox.hidden=true;nextBtn.hidden=false;nextBtn.textContent='Weiter spielen ▶';updateScore();
  });
  window.addEventListener('mario-final-test',e=>{
    currentMario=e.detail&&e.detail.mario;superMode=false;sourceReward='final';finalMode=true;
    finalQuestions=bank?levelPool().slice():[];
    for(let i=finalQuestions.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[finalQuestions[i],finalQuestions[j]]=[finalQuestions[j],finalQuestions[i]];}
    finalQuestions=finalQuestions.slice(0,5);finalIndex=0;finalCorrect=0;finalFinished=false;finalPassed=false;
    window.__marioQuizPaused=true;panel.hidden=false;title.textContent='🏁 Der große Abschlusstest';
    typeLabel.textContent='🏁 LEVELABSCHLUSS';
    prompt.textContent='Fünf Fragen. Mindestens vier müssen richtig sein, damit sich die Tür öffnet.';
    next('final');updateScore();
  });
  window.addEventListener('mario-game-over',()=>{
    panel.hidden=true;window.__marioQuizPaused=true;
    const over=$('#game-over-panel');if(over)over.hidden=false;
  });
  window.addEventListener('mario-level-complete',e=>{
    currentMario=e.detail&&e.detail.mario;panel.hidden=true;window.__marioQuizPaused=true;
    const done=$('#level-complete-panel');
    if(done){
      const level=Number(new URLSearchParams(window.location.search).get('level')||1);
      const finalLevel=level>=3;
      if(window.LearnMarioSCORM){
        if(finalLevel)window.LearnMarioSCORM.complete(currentMario.score||0);
        else window.LearnMarioSCORM.progress({completedLevel:level,score:currentMario.score||0});
      }
      done.querySelector('h2').textContent=finalLevel?'🏆 Alle drei Level geschafft!':'🏆 Level '+level+' geschafft!';
      done.querySelector('p').textContent=level===1?'Die Wiesenwelt ist geschafft. Die Burgruinen warten!':level===2?'Die Burgruinen sind geschafft. Weiter geht es in die Naturwelt!':'Du hast auch die anspruchsvolle Naturwelt gemeistert!';
      $('#level-final-score').textContent='Gesamtpunktzahl: '+currentMario.score;
      if(nextLevel){
        nextLevel.hidden=finalLevel;
        if(!finalLevel)nextLevel.textContent='Weiter zu Level '+(level+1)+' ▶';
      }
      done.hidden=false;
    }
  });
  const restart=$('#game-restart');if(restart)restart.addEventListener('click',()=>{
    const level=Number(new URLSearchParams(window.location.search).get('level')||1);
    if(level===1){try{sessionStorage.removeItem('learnmario-total-score');}catch(e){}}
    const url=new URL(window.location.href);url.searchParams.set('level',String(level));window.location.href=url.pathname+url.search+url.hash;
  });
  const nextLevel=$('#level-next');if(nextLevel)nextLevel.addEventListener('click',()=>{
    const level=Number(new URLSearchParams(window.location.search).get('level')||1);
    try{sessionStorage.setItem('learnmario-total-score',String(currentMario&&currentMario.score||0));}catch(e){}
    const url=new URL(window.location.href);url.searchParams.set('level',String(level+1));window.location.href=url.pathname+url.search+url.hash;
  });
  const replay=$('#level-replay');if(replay)replay.addEventListener('click',()=>{
    try{sessionStorage.removeItem('learnmario-total-score');}catch(e){}
    window.location.href=window.location.pathname;
  });
  window.addEventListener('mario-super-question',e=>{
    currentMario=e.detail&&e.detail.mario;superMode=true;sourceReward='super';
    window.__marioQuizPaused=true;panel.hidden=false;title.textContent='🏆 Superfrage freigeschaltet!';next();
  });
  window.addEventListener('mario-enemy-reward',e=>{currentMario=e.detail&&e.detail.mario||currentMario;updateScore();});
  window.addEventListener('mario-coin-collected',e=>{
    currentMario=e.detail&&e.detail.mario||currentMario;updateScore();
  });
  $('#quiz-start-demo').addEventListener('click',()=>{if(!bank){status.textContent='Bitte zuerst einen Fragensatz laden.';return;}currentMario=null;superMode=false;panel.hidden=false;window.__marioQuizPaused=true;title.textContent='Frage ausprobieren';next();});
  manifest();
})();