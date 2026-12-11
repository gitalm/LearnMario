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
  let bank = null, pool = [], current = null, currentMario = null, answered = false;
  let correctCount = 0, askedCount = 0;

  function validBank(data) {
    if (!data || !Array.isArray(data.questions) || !data.questions.length) throw new Error('Keine Fragen gefunden.');
    data.questions.forEach((q, i) => {
      if (!q.question || !Array.isArray(q.answers) || q.answers.length < 2 || !Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.answers.length) {
        throw new Error(`Frage ${i + 1} ist unvollständig (question, answers, correct).`);
      }
    });
    return data;
  }
  function useBank(data, label) {
    bank = validBank(data); pool = [...bank.questions];
    title.textContent = bank.title || label || 'Quiz';
    status.textContent = `${title.textContent}: ${pool.length} Fragen geladen`;
  }
  async function loadManifest() {
    try {
      const res = await fetch('fragen/index.json');
      if (!res.ok) throw new Error('Fragenliste nicht gefunden');
      const manifest = await res.json();
      for (const set of (manifest.sets || [])) {
        const opt = document.createElement('option'); opt.value = set.file; opt.textContent = set.title || set.file; setSelect.append(opt);
      }
      if (manifest.sets && manifest.sets.length) await loadSet(manifest.sets[0].file);
    } catch (e) { status.textContent = 'Noch kein Fragensatz geladen – bitte JSON auswählen.'; }
  }
  async function loadSet(file) {
    const res = await fetch(`fragen/${encodeURIComponent(file)}`);
    if (!res.ok) throw new Error('Fragensatz konnte nicht geladen werden.');
    useBank(await res.json(), file);
  }
  setSelect.addEventListener('change', () => loadSet(setSelect.value).catch(e => status.textContent = e.message));
  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try { useBank(JSON.parse(await file.text()), file.name); }
    catch (err) { status.textContent = `JSON-Fehler: ${err.message}`; }
  });
  function nextQuestion() {
    if (!bank || !bank.questions.length) { feedback.textContent = 'Bitte zuerst einen gültigen Fragensatz laden.'; return; }
    if (!pool.length) pool = [...bank.questions];
    const index = Math.floor(Math.random() * pool.length);
    current = pool.splice(index, 1)[0]; answered = false;
    prompt.textContent = current.question; feedback.textContent = ''; answers.replaceChildren();
    continueBtn.hidden = true;
    current.answers.forEach((answer, i) => {
      const btn = document.createElement('button'); btn.className = 'quiz-answer'; btn.textContent = answer;
      btn.addEventListener('click', () => answerQuestion(i, btn)); answers.append(btn);
    });
  }
  function answerQuestion(index, button) {
    if (answered) return; answered = true; askedCount++;
    [...answers.children].forEach((b, i) => { b.disabled = true; if (i === current.correct) b.classList.add('right'); });
    if (index === current.correct) {
      correctCount++; feedback.textContent = '⭐ Richtig! Mario wird groß!'; feedback.className = 'good';
      if (currentMario) currentMario.lives = 2;
    } else {
      button.classList.add('wrong'); feedback.textContent = `Noch nicht ganz. ${current.explanation || 'Versuche es bei der nächsten Frage erneut.'}`; feedback.className = 'bad';
    }
    $('#quiz-score').textContent = `Richtig: ${correctCount} / ${askedCount}`;
    continueBtn.hidden = false;
  }
  continueBtn.addEventListener('click', () => { panel.hidden = true; window.__marioQuizPaused = false; currentMario = null; });
  window.addEventListener('mario-quiz-question', (e) => {
    currentMario = e.detail && e.detail.mario; window.__marioQuizPaused = true;
    panel.hidden = false; nextQuestion();
  });
  $('#quiz-start-demo').addEventListener('click', () => {
    if (!bank) { status.textContent = 'Bitte zuerst einen Fragensatz laden.'; return; }
    panel.hidden = false; currentMario = null; window.__marioQuizPaused = true; nextQuestion();
  });
  loadManifest();
})();
