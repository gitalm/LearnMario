(() => {
  const $ = (s) => document.querySelector(s);
  const panel = $('#quiz-panel');
  const title = $('#quiz-title');
  const prompt = $('#quiz-question');
  const answers = $('#quiz-answers');
  const feedback = $('#quiz-feedback');
  const continueBtn = $('#quiz-continue');
  const setSelect = $('#question-set');
  const fileInput = $('#question-file');
  const status = $('#question-status');
  const typeLabel = $('#quiz-type');
  const hintButton = $('#quiz-show-hint');
  const hintBox = $('#quiz-hint');
  let bank = null, pool = [], wrongPool = [], current = null, currentMario = null, answered = false;
  let correctCount = 0, askedCount = 0;
  let lifeMode = false, lifeSolved = false, learningEnergy = 10;

  const labels = {
    question: '❓ Quizfrage', quiz: '❓ Quizfrage', challenge: '🧩 Denkaufgabe',
    fact: '⭐ Merkwissen', hint: '💡 Tipp'
  };

  function renderMath(element) {
    if (window.renderMathInElement) {
      window.renderMathInElement(element, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '\\[', right: '\\]', display: true},
          {left: '\\(', right: '\\)', display: false}
        ],
        throwOnError: false
      });
    }
  }

  function normalizeItems(data) {
    if (Array.isArray(data.items)) return data.items;
    if (Array.isArray(data.questions)) {
      return data.questions.map((q) => ({...q, type: q.type || 'question'}));
    }
    throw new Error('Keine items- oder questions-Liste gefunden.');
  }

  function validBank(data) {
    if (!data || typeof data !== 'object') throw new Error('Die JSON-Datei muss ein Objekt sein.');
    const items = normalizeItems(data);
    if (!items.length) throw new Error('Keine Lerninhalte gefunden.');
    items.forEach((item, i) => {
      const type = item.type || 'question';
      if (!['question', 'quiz', 'challenge', 'fact', 'hint'].includes(type)) {
        throw new Error(`Element ${i + 1}: unbekannter Typ "${type}".`);
      }
      if (['question', 'quiz', 'challenge'].includes(type)) {
        if (!item.question || !Array.isArray(item.answers) || item.answers.length < 2 ||
            !Number.isInteger(item.correct) || item.correct < 0 || item.correct >= item.answers.length) {
          throw new Error(`Element ${i + 1}: question, answers und gültiger correct-Index fehlen.`);
        }
      } else if (!(item.content || item.text)) {
        throw new Error(`Element ${i + 1}: Für ${type} fehlt content.`);
      }
    });
    data.items = items;
    return data;
  }

  function useBank(data, label) {
    bank = validBank(data);
    pool = [...bank.items];
    wrongPool = [];
    correctCount = 0;
    askedCount = 0;
    $('#quiz-score').textContent = 'Lernenergie: 10 | Richtig: 0 / 0';
    title.textContent = bank.title || label || 'Lernabenteuer';
    status.textContent = `${title.textContent}: ${pool.length} Lernbausteine geladen`;
  }

  async function loadManifest() {
    try {
      const res = await fetch('fragen/index.json');
      if (!res.ok) throw new Error('Fragenliste nicht gefunden');
      const manifest = await res.json();
      for (const set of (manifest.sets || [])) {
        const opt = document.createElement('option');
        opt.value = set.file;
        opt.textContent = set.title || set.file;
        setSelect.append(opt);
      }
      if (manifest.sets && manifest.sets.length) await loadSet(manifest.sets[0].file);
    } catch (e) {
      status.textContent = 'Noch kein Fragensatz geladen – bitte JSON auswählen.';
    }
  }

  async function loadSet(file) {
    const res = await fetch(`fragen/${encodeURIComponent(file)}`);
    if (!res.ok) throw new Error('Fragensatz konnte nicht geladen werden.');
    useBank(await res.json(), file);
  }

  setSelect.addEventListener('change', () => loadSet(setSelect.value).catch(e => status.textContent = e.message));
  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { useBank(JSON.parse(await file.text()), file.name); }
    catch (err) { status.textContent = `JSON-Fehler: ${err.message}`; }
  });

  function chooseNext() {
    // Falsch beantwortete Quizfragen tauchen nach einigen anderen Lernbausteinen erneut auf.
    if (wrongPool.length && (pool.length === 0 || (askedCount > 0 && askedCount % 4 === 0))) {
      return wrongPool.shift();
    }
    if (!pool.length) {
      if (wrongPool.length) return wrongPool.shift();
      pool = [...bank.items];
    }
    return pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
  }

  function nextQuestion() {
    if (!bank || !bank.items.length) {
      feedback.textContent = 'Bitte zuerst einen gültigen Fragensatz laden.';
      return;
    }
    if (lifeMode && bank) {
      const lifePool = bank.items.filter(item => ['question', 'quiz', 'challenge'].includes(item.type || 'question'));
      current = lifePool.length ? lifePool[Math.floor(Math.random() * lifePool.length)] : chooseNext();
    } else current = chooseNext();
    answered = false;
    prompt.textContent = '';
    answers.replaceChildren();
    feedback.textContent = '';
    feedback.className = 'quiz-feedback';
    continueBtn.hidden = true;
    hintButton.hidden = !current.hint || ['fact', 'hint'].includes(current.type);
    hintBox.hidden = true;
    hintBox.textContent = '';
    typeLabel.textContent = labels[current.type || 'question'] || '🍄 Lernmoment';

    if (['fact', 'hint'].includes(current.type)) {
      prompt.textContent = current.title || (current.type === 'fact' ? 'Merke dir das!' : 'Ein kleiner Tipp');
      const card = document.createElement('div');
      card.className = 'learning-content';
      card.textContent = current.content || current.text;
      answers.append(card);
      renderMath(prompt);
      renderMath(card);
      feedback.textContent = current.explanation || (current.type === 'fact' ? '⭐ Merke dir diesen Zusammenhang!' : '💡 Nutze den Hinweis bei der nächsten Aufgabe.');
      feedback.className = 'learning-feedback';
      continueBtn.hidden = false;
      return;
    }

    prompt.textContent = current.question;
    renderMath(prompt);
    current.answers.forEach((answer, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-answer';
      btn.textContent = answer;
      renderMath(btn);
      btn.addEventListener('click', () => answerQuestion(i, btn));
      answers.append(btn);
    });
  }

  function answerQuestion(index, button) {
    if (answered) return;
    answered = true;
    askedCount++;
    [...answers.children].forEach((b, i) => {
      b.disabled = true;
      if (i === current.correct) b.classList.add('right');
    });
    if (index === current.correct) {
      correctCount++;
      feedback.textContent = `⭐ Richtig! ${current.explanation || 'Sehr gut!'}`;
      feedback.className = 'quiz-feedback good';
      if (lifeMode) { lifeSolved = true; continueBtn.textContent = 'Weiter an dieser Stelle ▶'; }
      else if (currentMario) currentMario.lives = 2;
    } else {
      button.classList.add('wrong');
      feedback.textContent = `Noch nicht ganz. ${current.explanation || 'Schau dir die richtige Lösung an und versuche es später erneut.'}`;
      feedback.className = 'quiz-feedback bad';
      if (lifeMode) {
        feedback.textContent += ' Beantworte eine Lebensfrage richtig, um an dieser Stelle weiterzumachen.';
        continueBtn.textContent = 'Neue Lebensfrage';
      } else if (current.type !== 'challenge' && !wrongPool.some(q => q.id === current.id)) wrongPool.push(current);
    }
    renderMath(feedback);
    $('#quiz-score').textContent = `Lernenergie: ${learningEnergy} | Richtig: ${correctCount} / ${askedCount}`;
    continueBtn.hidden = false;
  }

  hintButton.addEventListener('click', () => {
    if (!current || !current.hint) return;
    hintBox.textContent = current.hint;
    hintBox.hidden = false;
    hintButton.hidden = true;
    renderMath(hintBox);
  });

  continueBtn.addEventListener('click', () => {
    if (lifeMode && !lifeSolved) {
      nextQuestion();
      return;
    }
    if (lifeMode && currentMario && currentMario.resumeAfterLifeQuestion) currentMario.resumeAfterLifeQuestion();
    panel.hidden = true;
    window.__marioQuizPaused = false;
    currentMario = null;
    lifeMode = false;
    lifeSolved = false;
    continueBtn.textContent = 'Weiter spielen ▶';
  });

  window.addEventListener('mario-quiz-question', (e) => {
    lifeMode = false; lifeSolved = false; continueBtn.textContent = 'Weiter spielen ▶';
    currentMario = e.detail && e.detail.mario;
    window.__marioQuizPaused = true;
    panel.hidden = false;
    nextQuestion();
  });

  window.addEventListener('mario-life-question', (e) => {
    currentMario = e.detail && e.detail.mario;
    lifeMode = true;
    lifeSolved = false;
    learningEnergy = currentMario ? (currentMario.quizEnergy ?? learningEnergy) : learningEnergy;
    window.__marioQuizPaused = true;
    panel.hidden = false;
    title.textContent = 'Lebensfrage – schaffe dir den Weg frei!';
    typeLabel.textContent = 'LEBENSFRAGE';
    continueBtn.textContent = 'Neue Lebensfrage';
    nextQuestion();
  });

  window.addEventListener('mario-enemy-reward', (e) => {
    const mario = e.detail && e.detail.mario;
    learningEnergy = mario ? (mario.quizEnergy ?? Math.min(10, learningEnergy + 1)) : Math.min(10, learningEnergy + 1);
    $('#quiz-score').textContent = `Lernenergie: ${learningEnergy} | Richtig: ${correctCount} / ${askedCount}`;
  });

  $('#quiz-start-demo').addEventListener('click', () => {
    if (!bank) {
      status.textContent = 'Bitte zuerst einen Fragensatz laden.';
      return;
    }
    panel.hidden = false;
    currentMario = null;
    window.__marioQuizPaused = true;
    nextQuestion();
  });

  loadManifest();
})();
