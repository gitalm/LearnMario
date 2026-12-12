(function () {
  const canvas = document.getElementById('plot');
  const ctx = canvas.getContext('2d');
  const topicSelect = document.getElementById('topic');
  const controls = document.getElementById('controls');
  const legend = document.getElementById('legend');
  const state = { topic: null, values: {} };
  const colors = ['#2463c7', '#e07826'];
  let width = 700, height = 425, dpr = 1;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(320, rect.width);
    height = Math.max(260, width / 1.65);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function f(x) {
    const v = state.values, id = state.topic.id;
    if (id === 'linear') return v.m * x + v.b;
    if (id === 'quadratic') return v.a * x * x + v.b * x + v.c;
    return v.a * x * x * x - v.c * x;
  }
  function derivative(x) {
    const v = state.values;
    if (state.topic.id === 'derivative') return 3 * v.a * x * x - v.c;
    if (state.topic.id === 'linear') return v.m;
    return 2 * v.a * x + v.b;
  }
  function format(n) { return Number(n).toFixed(1).replace('.', ','); }
  function draw() {
    if (!state.topic || !ctx) return;
    const left=48, right=width-18, top=18, bottom=height-38;
    const xmin=-5, xmax=5, ymin=-8, ymax=8;
    const X=x=>left+(x-xmin)/(xmax-xmin)*(right-left);
    const Y=y=>bottom-(y-ymin)/(ymax-ymin)*(bottom-top);
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle='#fbfcff'; ctx.fillRect(0,0,width,height);
    ctx.lineWidth=1; ctx.strokeStyle='#e7ebf2';
    for(let x=-5;x<=5;x++){ctx.beginPath();ctx.moveTo(X(x),top);ctx.lineTo(X(x),bottom);ctx.stroke();}
    for(let y=-8;y<=8;y+=2){ctx.beginPath();ctx.moveTo(left,Y(y));ctx.lineTo(right,Y(y));ctx.stroke();}
    ctx.strokeStyle='#526078';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(left,Y(0));ctx.lineTo(right,Y(0));ctx.stroke();
    ctx.beginPath();ctx.moveTo(X(0),top);ctx.lineTo(X(0),bottom);ctx.stroke();
    ctx.fillStyle='#66738a';ctx.font='11px system-ui';ctx.textAlign='center';
    for(let x=-5;x<=5;x++) if(x!==0) ctx.fillText(x,X(x),bottom+17);
    ctx.textAlign='right';for(let y=-8;y<=8;y+=2)if(y!==0)ctx.fillText(y,left-8,Y(y)+4);
    ctx.fillText('x',right,bottom+31);ctx.fillText('y',X(0)-8,top+8);

    function plot(fn,color,dash) {
      ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=2.8;ctx.setLineDash(dash||[]);
      let started=false;
      for(let px=left;px<=right;px+=2){
        const x=xmin+(px-left)/(right-left)*(xmax-xmin), y=fn(x);
        if(!Number.isFinite(y)||y<ymin-20||y>ymax+20){started=false;continue;}
        if(!started){ctx.moveTo(px,Y(y));started=true;}else ctx.lineTo(px,Y(y));
      }
      ctx.stroke();ctx.setLineDash([]);
    }
    plot(f,colors[0]);
    plot(derivative,colors[1],[7,5]);
  }
  function renderControls() {
    controls.replaceChildren();
    state.topic.parameters.forEach(p=>{
      const wrap=document.createElement('div');wrap.className='control';
      const label=document.createElement('label');
      const name=document.createElement('span');name.textContent=p.label;
      const output=document.createElement('output');output.textContent=format(state.values[p.key]);
      label.append(name,output);
      const input=document.createElement('input');input.type='range';input.min=p.min;input.max=p.max;input.step=p.step;input.value=state.values[p.key];
      input.setAttribute('aria-label',p.label);
      input.addEventListener('input',()=>{
        state.values[p.key]=Number(input.value);output.textContent=format(state.values[p.key]);draw();
      });
      wrap.append(label,input);controls.append(wrap);
    });
    document.getElementById('graph-title').textContent=state.topic.title;
    document.getElementById('graph-description').textContent=state.topic.description;
    document.getElementById('hint').textContent='💡 '+state.topic.hint;
    document.getElementById('learning').textContent=state.topic.learning;
    legend.replaceChildren();
    const entries=[['f(x)',colors[0]],["f'(x)",colors[1]]];
    entries.forEach((entry,i)=>{
      const item=document.createElement('span'), swatch=document.createElement('i');
      swatch.className='swatch';swatch.style.background=entry[1];
      if(i===1)swatch.style.background='repeating-linear-gradient(90deg,'+entry[1]+' 0 5px,transparent 5px 8px)';
      item.append(swatch,document.createTextNode(entry[0]));legend.append(item);
    });
    draw();
  }
  function selectTopic(topic) {
    state.topic=topic;state.values={};
    topic.parameters.forEach(p=>state.values[p.key]=p.value);
    renderControls();
  }
  fetch('katalog.json').then(r=>{if(!r.ok)throw new Error('Katalog nicht geladen');return r.json();}).then(data=>{
    data.topics.forEach(topic=>{const option=document.createElement('option');option.value=topic.id;option.textContent=topic.title;topicSelect.append(option);});
    topicSelect.addEventListener('change',()=>selectTopic(data.topics.find(t=>t.id===topicSelect.value)));
    document.getElementById('reset').addEventListener('click',()=>selectTopic(state.topic));
    selectTopic(data.topics[0]);
    if('ResizeObserver' in window){new ResizeObserver(resize).observe(canvas);}else window.addEventListener('resize',resize);
    resize();
  }).catch(err=>{document.getElementById('graph-title').textContent='Graphen konnten nicht geladen werden';document.getElementById('graph-description').textContent=err.message;});
})();