document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('intervalGrid');
  const baseNote = 60;

  INTERVALS.forEach((interval, index) => {
    const card = document.createElement('div');
    card.className = 'interval-card';
    card.dataset.index = index;

    const qualityLabel = interval.quality === 'consonant' ? 'Консонанс' : 'Диссонанс';

    card.innerHTML = `
      <div class="interval-card-header">
        <span class="interval-card-emoji">${interval.emoji}</span>
        <span class="interval-card-badge ${interval.quality}">${qualityLabel}</span>
      </div>
      <div class="interval-card-title">${interval.shortName}</div>
      <div class="interval-card-subtitle">${interval.name}</div>
      <div class="interval-card-character">${interval.character}</div>
      <div class="interval-card-play">▶ Сыграть</div>
      <div class="interval-card-details">
        <div class="interval-card-details-inner">
          <div class="interval-card-desc">${interval.description}</div>
          <div class="interval-card-songs">
            <h4>С каких песен начинается:</h4>
            <ul>${interval.songs.map(s => `<li>${s}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
    `;

    const playBtn = card.querySelector('.interval-card-play');
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      AudioEngine.playInterval(baseNote, interval.semitones, 'melodic');
    });

    card.addEventListener('click', () => {
      card.classList.toggle('open');
    });

    grid.appendChild(card);
  });
});
