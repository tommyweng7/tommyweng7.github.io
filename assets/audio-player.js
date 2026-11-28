const audio = document.getElementById('portfolio-audio');
const guide = document.querySelector('.audio-guide');
const dock = document.querySelector('.audio-dock');
const toggles = [...document.querySelectorAll('[data-audio-toggle]')];
const seek = document.querySelector('.audio-seek');
const status = document.querySelector('.audio-status');
let started = false;
let inlineVisible = true;
let userControlled = false;

const formatTime = seconds => {
  const value = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
};

function updateDock() {
  dock.hidden = !started || inlineVisible;
  document.body.classList.toggle('audio-docked', !dock.hidden);
}

function updateProgress() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  const progress = duration ? audio.currentTime / duration * 100 : 0;
  seek.disabled = !duration;
  seek.value = progress;
  seek.style.setProperty('--audio-progress', `${progress}%`);
  seek.setAttribute('aria-valuetext', `${formatTime(audio.currentTime)} of ${formatTime(duration)}`);
  document.querySelectorAll('[data-audio-time]').forEach(element => {
    element.textContent = `${formatTime(audio.currentTime)} / ${duration ? formatTime(duration) : '—:—'}`;
  });
}

function updatePlayback() {
  const playing = !audio.paused && !audio.ended;
  guide.classList.toggle('is-playing', playing);
  dock.classList.toggle('is-playing', playing);
  toggles.forEach(button => {
    button.classList.toggle('is-playing', playing);
    button.setAttribute('aria-label', playing ? 'Pause audio guide' : 'Play audio guide');
    const label = button.querySelector('[data-audio-label]');
    if (label) label.textContent = playing ? 'pause' : audio.ended ? 'replay' : audio.currentTime > 0 ? 'resume' : 'play me';
  });
  updateDock();
  updateProgress();
}

async function togglePlayback() {
  userControlled = true;
  if (!audio.paused) {
    audio.pause();
    return;
  }
  status.textContent = '';
  if (audio.ended) audio.currentTime = 0;
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') status.textContent = 'The guide could not play. Please try again.';
    updatePlayback();
  }
}

toggles.forEach(button => button.addEventListener('click', togglePlayback));
document.querySelector('[data-audio-restart]').addEventListener('click', () => {
  userControlled = true;
  audio.currentTime = 0;
  updatePlayback();
});
document.querySelector('[data-audio-stop]').addEventListener('click', () => {
  userControlled = true;
  audio.pause();
  audio.currentTime = 0;
  started = false;
  updatePlayback();
  document.getElementById('main-content').focus({preventScroll: true});
});
seek.addEventListener('input', () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * Number(seek.value) / 100;
  updateProgress();
});

audio.addEventListener('play', () => {
  try { sessionStorage.setItem('tommy-audio-tour-played', 'true'); } catch {}
  started = true;
  guide.classList.add('has-listened');
  toggles.forEach(button => button.classList.add('has-listened'));
  updatePlayback();
});
audio.addEventListener('playing', () => {
  status.textContent = '';
  updatePlayback();
});
audio.addEventListener('pause', updatePlayback);
audio.addEventListener('ended', () => {
  started = false;
  updatePlayback();
});
audio.addEventListener('error', () => {
  status.textContent = 'The guide could not load. Please try again.';
  started = false;
  updatePlayback();
});
['timeupdate', 'loadedmetadata', 'durationchange'].forEach(event => audio.addEventListener(event, updateProgress));

// A single audio element keeps playing when either set of controls leaves view.
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inlineVisible = entry.intersectionRatio >= .65;
    updateDock();
  }, {threshold: [0, .65, 1], rootMargin: '-68px 0px 0px'}).observe(guide);
}
updatePlayback();

// Start after the opening montage; keep explicit playback controls if sound is blocked.
async function autoplayTour() {
  if (userControlled || !audio.paused || audio.ended) return;
  try { if (sessionStorage.getItem('tommy-audio-tour-played')) return; } catch {}
  try {
    await audio.play();
  } catch (error) {
    if (error.name === 'NotAllowedError') {
      status.textContent = 'Press Play Me to start the audio tour.';
    } else if (error.name !== 'AbortError') {
      status.textContent = 'The guide could not play. Please try again.';
    }
    updatePlayback();
  }
}
if (document.documentElement.dataset.projectIntro) {
  document.addEventListener('portfolio-intro-complete', autoplayTour, {once: true});
} else {
  autoplayTour();
}
