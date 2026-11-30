import { CARS_DATA, CATEGORY_META } from './cars.js';
import { CAR_PHOTOS, BRAND_LOGOS } from './carAssets.js';
import { renderCarSvg } from './carSvg.js';
import {
  playCarSound,
  playSuccessSound,
  playGentleWrongSound,
  playMilestoneFanfare,
  speakText,
} from './sound.js';

const STORAGE_KEY = 'baby_car_cards_100_v1';
const MILESTONE_STEP = 5; // Every 5 correct answers -> celebration reward!

const REWARD_BADGES = [
  { emoji: '🏅', title: '小小汽车探险家', desc: '太棒了！你已经认识好多车车啦！' },
  { emoji: '🏆', title: '闪电小车手', desc: '哇塞！你的眼睛亮晶晶，猜得又快又准！' },
  { emoji: '🚒', title: '超级救援小英雄', desc: '嘀嘀呜！所有汽车朋友都为你鼓掌！' },
  { emoji: '👑', title: '百车大收藏家', desc: '太厉害了！你快把 100 辆车都收进车库啦！' },
];

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        collectedIds: Array.isArray(parsed.collectedIds) ? parsed.collectedIds : [1, 2, 23],
        totalCorrect: Number(parsed.totalCorrect) || 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { collectedIds: [1, 2, 23], totalCorrect: 0 };
}

function saveProgress(collectedIds, totalCorrect) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ collectedIds, totalCorrect })
    );
  } catch {
    // ignore storage errors
  }
}

// Lightweight Confetti Engine
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#FF6B35', '#FACC15', '#22C55E', '#38BDF8', '#F472B6', '#A855F7'];
  const pieces = Array.from({ length: 75 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 120,
    w: 8 + Math.random() * 8,
    h: 6 + Math.random() * 6,
    vx: (Math.random() - 0.5) * 6,
    vy: 3 + Math.random() * 5,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.25,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (frame < 110) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  requestAnimationFrame(tick);
}

// Application State
const saved = loadProgress();
const state = {
  mode: 'big', // 'big' | 'game' | 'album'
  soundEnabled: false, // Default OFF: no sound effects on click unless enabled
  voiceEnabled: false, // Default OFF: only speak when user turns voice on or clicks speak button
  // Big Card Mode
  bigIndex: 0,
  isFullscreen: false,
  autoPlay: false,
  autoPlayTimer: null,
  // Collection
  collectedIds: new Set(saved.collectedIds),
  albumCategory: 'all',
  // Game Mode
  totalCorrect: saved.totalCorrect,
  choiceCount: 3, // 2 or 3
  gameQuestion: null,
  wrongPickedIds: new Set(),
  questionSolved: false,
  feedbackText: '',
  showMilestoneModal: false,
  milestoneCount: 0,
};

function persist() {
  saveProgress([...state.collectedIds], state.totalCorrect);
}

function pickRandomQuestion() {
  // Prefer uncollected cars first so the child can collect all 100!
  const uncollected = CARS_DATA.filter((c) => !state.collectedIds.has(c.id));
  const pool = uncollected.length > 0 ? uncollected : CARS_DATA;
  const target = pool[Math.floor(Math.random() * pool.length)];

  // Pick distractors with different bodyTypes/colors when possible for toddler clarity
  const others = CARS_DATA.filter((c) => c.id !== target.id);
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  const distractors = [];
  for (const cand of shuffled) {
    if (distractors.length >= state.choiceCount - 1) break;
    if (cand.bodyType !== target.bodyType || distractors.length === 0) {
      distractors.push(cand);
    }
  }

  const options = [target, ...distractors].sort(() => Math.random() - 0.5);
  state.gameQuestion = { target, options };
  state.wrongPickedIds = new Set();
  state.questionSolved = false;
  state.feedbackText = '';

  speakText(`找一找，哪一辆是${target.shortName}？`, state.voiceEnabled);
}

function stopAutoPlay() {
  if (state.autoPlayTimer) {
    clearInterval(state.autoPlayTimer);
    state.autoPlayTimer = null;
  }
  state.autoPlay = false;
}

function toggleAutoPlay() {
  if (state.autoPlay) {
    stopAutoPlay();
  } else {
    state.autoPlay = true;
    state.autoPlayTimer = setInterval(() => {
      if (state.mode !== 'big') {
        stopAutoPlay();
        return;
      }
      goBigCard(1, true);
    }, 4500);
  }
  render();
}

function goBigCard(delta, speak = true) {
  state.bigIndex = (state.bigIndex + delta + CARS_DATA.length) % CARS_DATA.length;
  const car = CARS_DATA[state.bigIndex];
  render();
  if (speak) {
    playCarSound(car.soundType, state.soundEnabled);
    if (state.voiceEnabled) {
      setTimeout(() => {
        speakText(`${car.shortName}。${car.funFact}`, true);
      }, 280);
    }
  }
}

function triggerBigCardInteraction() {
  const car = CARS_DATA[state.bigIndex];
  const cardEl = document.getElementById('hero-card');
  if (cardEl) {
    cardEl.classList.remove('pop');
    void cardEl.offsetWidth;
    cardEl.classList.add('pop');
  }
  playCarSound(car.soundType, state.soundEnabled);
  if (state.voiceEnabled) {
    setTimeout(() => {
      speakText(`${car.shortName}！${car.funFact}`, true);
    }, 250);
  }
}

function toggleCollect(carId) {
  if (state.collectedIds.has(carId)) {
    state.collectedIds.delete(carId);
  } else {
    state.collectedIds.add(carId);
    playSuccessSound(state.soundEnabled);
  }
  persist();
  render();
}

function handleGameChoice(car) {
  if (state.questionSolved || !state.gameQuestion) return;
  const target = state.gameQuestion.target;

  if (car.id === target.id) {
    state.questionSolved = true;
    state.totalCorrect += 1;
    state.collectedIds.add(car.id);
    persist();

    playSuccessSound(state.soundEnabled);
    launchConfetti();
    state.feedbackText = `🎉 答对啦！这就是【${target.shortName}】！`;

    const hitMilestone = state.totalCorrect % MILESTONE_STEP === 0;
    if (hitMilestone) {
      state.milestoneCount = state.totalCorrect;
      setTimeout(() => {
        state.showMilestoneModal = true;
        playMilestoneFanfare(state.soundEnabled);
        launchConfetti();
        speakText(
          `哇！太棒了！你已经答对${state.totalCorrect}道题啦，送你一颗超级大徽章！`,
          state.voiceEnabled
        );
        render();
      }, 850);
    } else {
      speakText(`答对啦！这就是${target.shortName}！`, state.voiceEnabled);
      setTimeout(() => {
        if (state.mode === 'game' && state.questionSolved && !state.showMilestoneModal) {
          pickRandomQuestion();
          render();
        }
      }, 1700);
    }
    render();
  } else {
    if (!state.wrongPickedIds.has(car.id)) {
      state.wrongPickedIds.add(car.id);
      playGentleWrongSound(state.soundEnabled);
      state.feedbackText = `这是【${car.shortName}】哦，再找找【${target.shortName}】吧~`;
      speakText(`这是${car.shortName}哦，再找找${target.shortName}！`, state.voiceEnabled);
      render();
    }
  }
}

function switchMode(newMode) {
  if (newMode !== 'big') {
    stopAutoPlay();
    state.isFullscreen = false;
  }
  state.mode = newMode;
  if (newMode === 'game' && !state.gameQuestion) {
    pickRandomQuestion();
  }
  render();
  syncHash();
}

function renderTopNav() {
  return `
    <header class="top-nav">
      <div class="brand-pill">
        <span>🚗</span>
        <span class="brand-title">宝宝汽车卡片大全</span>
        <span class="brand-badge">${state.collectedIds.size} / 100</span>
      </div>
      <nav class="nav-tabs" aria-label="模式切换">
        <button class="nav-tab ${state.mode === 'big' ? 'active' : ''}" data-mode="big">
          🖼️ 大图看车
        </button>
        <button class="nav-tab ${state.mode === 'game' ? 'active' : ''}" data-mode="game">
          🎮 猜猜看
        </button>
        <button class="nav-tab ${state.mode === 'album' ? 'active' : ''}" data-mode="album">
          🏆 100车库
        </button>
      </nav>
      <div class="nav-actions">
        <button class="pill-btn ${state.voiceEnabled ? 'active' : ''}" id="toggle-voice-btn" title="开关自动语音播报">
          ${state.voiceEnabled ? '🗣️ 语音: 开' : '🔇 语音: 关'}
        </button>
        <button class="pill-btn ${state.soundEnabled ? 'active' : ''}" id="toggle-sound-btn" title="开关点击音效">
          ${state.soundEnabled ? '🔊 音效: 开' : '🔈 音效: 关'}
        </button>
      </div>
    </header>
  `;
}

function renderRealCarPhoto(car, { locked = false } = {}) {
  const src = CAR_PHOTOS[car.id];
  if (!src) {
    return renderCarSvg(car, { silhouette: locked });
  }
  return `<img class="car-photo ${locked ? 'is-locked' : ''}" data-car-id="${car.id}" src="${src}" alt="${car.name}" loading="lazy" />`;
}

function renderBrandLogoChip(car) {
  const logoSrc = BRAND_LOGOS[car.brand];
  if (logoSrc) {
    return `
      <span class="brand-logo-chip">
        <img class="brand-logo-img" src="${logoSrc}" alt="${car.brand} logo" />
        <span>${car.brand}</span>
      </span>
    `;
  }
  return `<span class="brand-logo-chip">🚘 ${car.brand}</span>`;
}

function renderBigCardMode() {
  const car = CARS_DATA[state.bigIndex];
  const cat = CATEGORY_META[car.category];
  const isCollected = state.collectedIds.has(car.id);

  return `
    <section class="big-card-wrapper ${state.isFullscreen ? 'is-fullscreen' : ''}">
      <div class="big-topbar">
        <div class="counter-pill">
          卡片 <strong>${car.id}</strong> / 100
        </div>
        <div class="big-controls-row">
          <button class="pill-btn ${state.autoPlay ? 'active' : ''}" id="autoplay-btn">
            ${state.autoPlay ? '⏸ 暂停轮播' : '▶ 自动轮播'}
          </button>
          <button class="pill-btn ${state.isFullscreen ? 'active' : ''}" id="fullscreen-btn">
            ${state.isFullscreen ? '✕ 退出全屏' : '⛶ 全屏大图'}
          </button>
        </div>
      </div>

      <div class="big-stage">
        <button class="arrow-btn" id="prev-car-btn" aria-label="上一张">◀</button>

        <div class="hero-card" id="hero-card">
          <div class="car-visual-box">
            ${renderRealCarPhoto(car)}
            <div class="photo-overlay-top">
              <span class="glass-badge">
                ${cat.emoji} ${cat.label}
              </span>
              <button class="collect-star-btn ${isCollected ? 'collected' : ''}" id="collect-btn">
                ${isCollected ? '⭐ 已收藏' : '☆ 收藏'}
              </button>
            </div>
          </div>

          <div class="hero-card-info">
            <div class="hero-title-row">
              <div>
                <h1 class="car-title-zh">${car.name}</h1>
                <div class="car-subtitle">${car.englishName}</div>
              </div>
              ${renderBrandLogoChip(car)}
            </div>

            <div class="hero-fact-row">
              <div class="car-fact">${car.funFact}</div>
              <button class="pill-btn" id="speak-card-btn">
                🗣️ 读给我听
              </button>
            </div>
          </div>
        </div>

        <button class="arrow-btn" id="next-car-btn" aria-label="下一张">▶</button>
      </div>
    </section>
  `;
}

function renderGameMode() {
  if (!state.gameQuestion) pickRandomQuestion();
  const { target, options } = state.gameQuestion;
  const currentStep = state.totalCorrect % MILESTONE_STEP;
  const starsHtml = Array.from({ length: MILESTONE_STEP }, (_, i) => {
    const filled = i < currentStep;
    return `<div class="star-slot ${filled ? 'filled' : ''}">${filled ? '⭐' : '☆'}</div>`;
  }).join('');

  const remaining = MILESTONE_STEP - currentStep;

  return `
    <section class="game-wrapper">
      <div class="game-status-bar">
        <div class="milestone-track">
          <div class="milestone-label">
            <span>🎁 再答对 <strong>${remaining}</strong> 题就有小奖章！</span>
            <span>累计答对：${state.totalCorrect} 题</span>
          </div>
          <div class="stars-row">${starsHtml}</div>
        </div>
        <button class="pill-btn" id="toggle-choice-count">
          ${state.choiceCount === 2 ? '👶 宝宝模式 (2选1)' : '🌟 标准模式 (3选1)'}
        </button>
      </div>

      <div class="prompt-banner">
        <div class="prompt-text-wrap">
          <span class="prompt-kicker">听一听，猜一猜：</span>
          <h2 class="prompt-target">哪一辆是【${target.shortName}】？</h2>
        </div>
        <button class="speak-again-btn" id="replay-prompt-btn">
          🔊 再听一遍
        </button>
      </div>

      <div class="choices-grid ${state.choiceCount === 2 ? 'two-cols' : ''}">
        ${options
          .map((car) => {
            const isCorrect = state.questionSolved && car.id === target.id;
            const isWrong = state.wrongPickedIds.has(car.id);
            return `
              <button class="choice-card ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}" data-choice-id="${car.id}">
                <div class="choice-photo-box">
                  ${renderRealCarPhoto(car)}
                </div>
                ${
                  state.questionSolved && isCorrect
                    ? `<div style="display:flex; align-items:center; gap:8px; font-size:1.15rem; font-weight:900; color:#15803D;">✅ ${car.shortName} ${renderBrandLogoChip(car)}</div>`
                    : ''
                }
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="game-feedback-row">
        ${
          state.feedbackText
            ? `<div class="feedback-pill">${state.feedbackText}</div>`
            : `<div style="color:#64748B; font-weight:700;">👆 点一点你找到的汽车卡片吧！</div>`
        }
        ${
          state.questionSolved
            ? `<button class="next-q-btn" id="next-question-btn">下一题 ➡️</button>`
            : ''
        }
      </div>
    </section>
  `;
}

function renderAlbumMode() {
  const collectedCount = state.collectedIds.size;
  const pct = Math.round((collectedCount / CARS_DATA.length) * 100);
  const filtered =
    state.albumCategory === 'all'
      ? CARS_DATA
      : CARS_DATA.filter((c) => c.category === state.albumCategory);

  return `
    <section class="album-wrapper">
      <div class="album-header">
        <div class="album-progress-top">
          <div>
            <h2 style="margin:0; font-size:1.35rem; font-weight:900;">🏆 我的 100 辆世界名车库</h2>
            <div style="color:#64748B; font-weight:700; font-size:0.95rem; margin-top:4px;">
              点任意一张卡片可以打开大图看车；在“猜猜看”里答对就能点亮新车！
            </div>
          </div>
          <div class="counter-pill">
            已收集 <span style="color:#FF6B35">${collectedCount}</span> / 100 (${pct}%)
          </div>
        </div>
        <div class="album-progress-bar">
          <div class="album-progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="category-pills">
          ${Object.entries(CATEGORY_META)
            .map(
              ([key, meta]) => `
              <button class="cat-filter-btn ${state.albumCategory === key ? 'active' : ''}" data-cat="${key}">
                ${meta.emoji} ${meta.label}
              </button>
            `
            )
            .join('')}
        </div>
      </div>

      <div class="album-grid">
        ${filtered
          .map((car) => {
            const isCollected = state.collectedIds.has(car.id);
            return `
              <div class="album-card ${isCollected ? 'collected' : 'locked'}" data-open-id="${car.id}">
                <div class="album-photo-box">
                  <span class="album-num">#${car.id}</span>
                  <span class="album-star">${isCollected ? '⭐' : '🔒'}</span>
                  ${renderRealCarPhoto(car, { locked: !isCollected })}
                </div>
                <div>
                  <div class="album-name">${car.shortName}</div>
                  <div class="album-brand">${car.brand}</div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

function renderMilestoneModal() {
  if (!state.showMilestoneModal) return '';
  const badgeIdx = Math.floor(state.milestoneCount / MILESTONE_STEP - 1) % REWARD_BADGES.length;
  const badge = REWARD_BADGES[Math.max(0, badgeIdx)];

  return `
    <div class="modal-backdrop" id="milestone-backdrop">
      <div class="reward-modal">
        <div class="reward-trophy">${badge.emoji}</div>
        <h2 class="reward-title">${badge.title}</h2>
        <p class="reward-desc">
          哇！宝宝已经答对 <strong>${state.milestoneCount}</strong> 道题啦！<br/>
          ${badge.desc}
        </p>
        <button class="reward-btn" id="close-milestone-btn">太棒了！继续玩 🎉</button>
      </div>
    </div>
  `;
}

function bindEvents() {
  // Nav tabs
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.mode));
  });

  // Voice toggle
  document.getElementById('toggle-voice-btn')?.addEventListener('click', () => {
    state.voiceEnabled = !state.voiceEnabled;
    if (!state.voiceEnabled && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    render();
  });

  // Sound toggle
  document.getElementById('toggle-sound-btn')?.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    render();
  });

  // Explicit speak button on Big Card
  document.getElementById('speak-card-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const car = CARS_DATA[state.bigIndex];
    speakText(`${car.shortName}。${car.funFact}`, true);
  });

  // Big Card Mode events
  document.getElementById('prev-car-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    goBigCard(-1, true);
  });
  document.getElementById('next-car-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    goBigCard(1, true);
  });
  document.getElementById('autoplay-btn')?.addEventListener('click', toggleAutoPlay);
  document.getElementById('fullscreen-btn')?.addEventListener('click', () => {
    state.isFullscreen = !state.isFullscreen;
    render();
  });
  document.getElementById('collect-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleCollect(CARS_DATA[state.bigIndex].id);
  });

  const heroCard = document.getElementById('hero-card');
  if (heroCard) {
    let startX = 0;
    heroCard.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
    });
    heroCard.addEventListener('pointerup', (e) => {
      const diff = e.clientX - startX;
      if (Math.abs(diff) > 45) {
        goBigCard(diff < 0 ? 1 : -1, true);
      } else if (!e.target.closest('button')) {
        triggerBigCardInteraction();
      }
    });
  }

  // Game Mode events
  document.getElementById('replay-prompt-btn')?.addEventListener('click', () => {
    if (state.gameQuestion) {
      speakText(`哪一辆是${state.gameQuestion.target.shortName}？`, true);
    }
  });
  document.getElementById('toggle-choice-count')?.addEventListener('click', () => {
    state.choiceCount = state.choiceCount === 3 ? 2 : 3;
    pickRandomQuestion();
    render();
  });
  document.querySelectorAll('[data-choice-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.choiceId);
      const car = CARS_DATA.find((c) => c.id === id);
      if (car) handleGameChoice(car);
    });
  });
  document.getElementById('next-question-btn')?.addEventListener('click', () => {
    pickRandomQuestion();
    render();
  });
  document.getElementById('close-milestone-btn')?.addEventListener('click', () => {
    state.showMilestoneModal = false;
    pickRandomQuestion();
    render();
  });

  // Album Mode events
  document.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.albumCategory = btn.dataset.cat;
      render();
    });
  });
  document.querySelectorAll('[data-open-id]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = Number(card.dataset.openId);
      const idx = CARS_DATA.findIndex((c) => c.id === id);
      if (idx !== -1) {
        state.bigIndex = idx;
        state.mode = 'big';
        render();
        const car = CARS_DATA[idx];
        playCarSound(car.soundType, state.soundEnabled);
        if (state.voiceEnabled) {
          setTimeout(() => speakText(`${car.shortName}。${car.funFact}`, true), 260);
        }
      }
    });
  });
}

// 深链接：#big / #game / #album 直达对应模式（iPhone 主屏幕、分享链接都受益）
function modeFromHash() {
  const h = (window.location.hash || '').replace('#', '');
  return ['big', 'game', 'album'].includes(h) ? h : null;
}

// 打开页面时按 hash 定位模式
(function applyInitialMode() {
  const m = modeFromHash();
  if (m && m !== 'big') switchMode(m);
})();

window.addEventListener('hashchange', () => {
  const m = modeFromHash();
  if (m && m !== state.mode) switchMode(m);
});

function syncHash() {
  const wanted = '#' + state.mode;
  if (window.location.hash !== wanted && modeFromHash() !== state.mode) {
    history.replaceState(null, '', wanted);
  }
}

// Keyboard arrows for Big Card Mode
window.addEventListener('keydown', (e) => {
  if (state.mode === 'big') {
    if (e.key === 'ArrowRight') goBigCard(1, true);
    if (e.key === 'ArrowLeft') goBigCard(-1, true);
    if (e.key === 'Escape' && state.isFullscreen) {
      state.isFullscreen = false;
      render();
    }
  }
});

function render() {
  const root = document.getElementById('app');
  if (!root) return;
  syncHash();

  let bodyHtml = '';
  if (state.mode === 'big') bodyHtml = renderBigCardMode();
  else if (state.mode === 'game') bodyHtml = renderGameMode();
  else bodyHtml = renderAlbumMode();

  root.innerHTML = `
    <div class="app-shell">
      ${state.isFullscreen ? '' : renderTopNav()}
      <main class="main-area">
        ${bodyHtml}
      </main>
    </div>
    ${renderMilestoneModal()}
  `;

  bindEvents();
  bindImageFallbacks(root);
}

// 图片加载失败（离线且未缓存 / 文件缺失）时回落到代码绘制的 SVG 车车，
// 保证任何网络状态下卡片都完整可用。
function bindImageFallbacks(root) {
  root.querySelectorAll('img.car-photo').forEach((img) => {
    img.addEventListener('error', () => {
      const car = CARS_DATA.find((c) => c.id === Number(img.dataset.carId));
      const box = img.closest('.car-visual-box, .choice-photo-box, .album-photo-box');
      if (car && box) {
        box.innerHTML = renderCarSvg(car, { silhouette: img.classList.contains('is-locked') });
      }
    });
  });
}

// Service Worker：让 App 可安装到主屏幕并支持离线
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .catch(() => {
        /* 本地 file:// 打开或旧浏览器会失败，忽略 */
      });
  });
}

render();
