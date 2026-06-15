document.addEventListener('DOMContentLoaded', () => {
  const state = {
    correctInterval: null,
    rootNote: null,
    options: [],
    answered: false,
    score: { correct: 0, total: 0 },
    difficulty: 'medium',
    mode: 'melodic'
  };

  const difficultyPools = {
    easy: ['m3', 'M3', 'P4', 'P5', 'm6', 'M6', 'P8'],
    medium: ['m2', 'M2', 'm3', 'M3', 'P4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'],
    hard: ['m2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8']
  };

  const playBtn = document.getElementById('playBtn');
  const optionsContainer = document.getElementById('optionsContainer');
  const feedbackEl = document.getElementById('feedback');
  const nextBtn = document.getElementById('nextBtn');
  const scoreCorrect = document.getElementById('scoreCorrect');
  const scoreTotal = document.getElementById('scoreTotal');
  const scorePercent = document.getElementById('scorePercent');
  const difficultySelect = document.getElementById('difficulty');
  const modeSelect = document.getElementById('mode');
  const trainerInfo = document.getElementById('trainerInfo');

  function getIntervalById(id) {
    return INTERVALS.find(i => i.id === id);
  }

  function getPool() {
    return difficultyPools[state.difficulty] || difficultyPools.medium;
  }

  function pickRandomRoot() {
    return Math.floor(Math.random() * 20) + 52;
  }

  function pickDistractors(correctId, pool) {
    const correct = getIntervalById(correctId);
    const candidates = pool
      .map(id => getIntervalById(id))
      .filter(i => i.id !== correctId)
      .sort((a, b) => Math.abs(a.semitones - correct.semitones) - Math.abs(b.semitones - correct.semitones))
      .slice(0, 3);
    return candidates;
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function newQuestion() {
    state.answered = false;
    nextBtn.style.display = 'none';
    feedbackEl.className = 'feedback';
    feedbackEl.innerHTML = '';
    optionsContainer.innerHTML = '';
    trainerInfo.textContent = '';

    const pool = getPool();
    const correctId = pool[Math.floor(Math.random() * pool.length)];
    state.correctInterval = getIntervalById(correctId);
    state.rootNote = pickRandomRoot();

    const distractors = pickDistractors(correctId, pool);
    state.options = shuffle([state.correctInterval, ...distractors]);

    state.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'btn-option';
      btn.textContent = `${opt.shortName} (${opt.name})`;
      btn.dataset.id = opt.id;
      btn.addEventListener('click', () => handleAnswer(opt.id));
      optionsContainer.appendChild(btn);
    });

    enableButtons(true);
    playBtn.disabled = false;
  }

  function enableButtons(enabled) {
    document.querySelectorAll('.btn-option').forEach(b => b.disabled = !enabled);
  }

  function handleAnswer(selectedId) {
    if (state.answered) return;
    state.answered = true;
    state.score.total++;
    enableButtons(false);

    const buttons = document.querySelectorAll('.btn-option');
    buttons.forEach(btn => {
      if (btn.dataset.id === state.correctInterval.id) {
        btn.classList.add('correct');
      } else if (btn.dataset.id === selectedId) {
        btn.classList.add('wrong');
      }
      btn.disabled = true;
    });

    const isCorrect = selectedId === state.correctInterval.id;
    if (isCorrect) {
      state.score.correct++;
      feedbackEl.className = 'feedback correct';
      feedbackEl.innerHTML = '✅ Верно!';
    } else {
      feedbackEl.className = 'feedback wrong';
      feedbackEl.innerHTML = `❌ Неверно. Правильный ответ: ${state.correctInterval.shortName} (${state.correctInterval.name})`;
    }

    updateScore();
    nextBtn.style.display = 'block';
  }

  function updateScore() {
    scoreCorrect.textContent = state.score.correct;
    scoreTotal.textContent = state.score.total;
    const pct = state.score.total > 0 ? Math.round((state.score.correct / state.score.total) * 100) : 0;
    scorePercent.textContent = `${pct}%`;
    scorePercent.className = 'trainer-score-percent ' + (pct >= 70 ? 'good' : pct >= 40 ? 'ok' : 'bad');
  }

  playBtn.addEventListener('click', () => {
    if (!state.correctInterval) return;
    AudioEngine.playInterval(state.rootNote, state.correctInterval.semitones, state.mode);
    trainerInfo.textContent = `Состояние: ${state.mode === 'harmonic' ? 'гармонически' : state.mode === 'descending' ? 'мелодически (сверху вниз)' : 'мелодически (снизу вверх)'}`;
  });

  nextBtn.addEventListener('click', newQuestion);

  difficultySelect.addEventListener('change', () => {
    state.difficulty = difficultySelect.value;
    newQuestion();
  });

  modeSelect.addEventListener('change', () => {
    state.mode = modeSelect.value;
  });

  newQuestion();
});
