const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
let particles = [];
let particlesRunning = true;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function initParticles() {
    particles = [];
    const count = Math.min(60, Math.floor(window.innerWidth / 25));
    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            r: Math.random() * 2 + 1,
            alpha: Math.random() * 0.3 + 0.1,
            color: Math.random() > 0.5 ? '255,122,89' : '255,209,102',
        });
    }
}
initParticles();

function drawParticles() {
    if (!particlesRunning) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
    });
    requestAnimationFrame(drawParticles);
}
drawParticles();

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        particlesRunning = false;
    } else if (!particlesRunning) {
        particlesRunning = true;
        drawParticles();
    }
});

const app = document.getElementById('app');
const progressLabel = document.getElementById('progress-label');
const progressBarFill = document.getElementById('progress-bar-fill');

const TOTAL_STEPS = 5;

let currentStep = 0;
let startTime = Date.now();
let totalClicks = 0;

let stepCleanup = [];
let stepAdvancing = false;

function setProgress(step) {
    currentStep = step;
    progressLabel.textContent = `Шаг ${Math.min(step + 1, TOTAL_STEPS)} из ${TOTAL_STEPS}`;
    progressBarFill.style.width = ((step + 1) / TOTAL_STEPS) * 100 + '%';
}

function clearApp() {
    app.innerHTML = '';
}

function flashSuccess() {
    const container = document.querySelector('.container');
    container.classList.remove('success-flash');
    void container.offsetWidth;
    container.classList.add('success-flash');
    playSound('success');
}

function shakeContainer() {
    const container = document.querySelector('.container');
    container.classList.remove('shake');
    void container.offsetWidth;
    container.classList.add('shake');
    playSound('error');
}

function registerCleanup(fn) {
    stepCleanup.push(fn);
}

function cleanupCurrentStep() {
    stepCleanup.forEach((fn) => {
        try { fn(); } catch (e) { }
    });
    stepCleanup = [];
}

function advanceStep() {
    if (stepAdvancing) return;
    stepAdvancing = true;
    cleanupCurrentStep();
    currentStep++;
    if (currentStep >= TOTAL_STEPS) {
        renderFinal();
    } else {
        renderStep(currentStep);
    }
    setTimeout(() => { stepAdvancing = false; }, 1200);
}

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function ensureAudio() {
    if (!audioCtx && AudioCtx) {
        try { audioCtx = new AudioCtx(); } catch (e) { audioCtx = null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => { });
    }
}

document.addEventListener('pointerdown', ensureAudio, { once: false });

function playSound(type) {
    try {
        ensureAudio();
        if (!audioCtx) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === 'success') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523, now);
            osc.frequency.setValueAtTime(659, now + 0.1);
            osc.frequency.setValueAtTime(784, now + 0.2);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
            osc.start(now); osc.stop(now + 0.4);
        } else if (type === 'error') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(200, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc.start(now); osc.stop(now + 0.3);
        } else if (type === 'click') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(800, now);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.start(now); osc.stop(now + 0.08);
        } else if (type === 'whoosh') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.15);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.start(now); osc.stop(now + 0.2);
        } else if (type === 'nom') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(150, now + 0.15);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now); osc.stop(now + 0.25);
        } else if (type === 'meow') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(700, now);
            osc.frequency.exponentialRampToValueAtTime(1100, now + 0.08);
            osc.frequency.exponentialRampToValueAtTime(500, now + 0.22);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now); osc.stop(now + 0.25);
        } else if (type === 'purr') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(28, now);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            osc.start(now); osc.stop(now + 0.6);
        } else if (type === 'sneeze') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(1200, now);
            osc.frequency.exponentialRampToValueAtTime(200, now + 0.12);
            gain.gain.setValueAtTime(0.07, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.start(now); osc.stop(now + 0.15);
        }
    } catch (e) { }
}

function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

function renderStep0() {
    setProgress(0);
    clearApp();

    const touch = isTouchDevice();
    const idleDelay = 5000;
    const TAP_TARGET = 5;

    app.innerHTML = `
    <div class="step-title">Докажите, что вы не робот</div>
    <div class="step-desc">
      ${touch
            ? `Поймайте кнопку.`
            : `Нажмите на кнопку, если вы человек.`
        }
      <small id="step0-hint">Кнопка уже нервничает.</small>
    </div>
    <div class="runaway-area" id="runaway-area">
      <button class="btn" id="runaway-btn">Я ЧЕЛОВЕК</button>
      <div class="btn-trail" id="btn-trail"></div>
    </div>
  `;

    const area = document.getElementById('runaway-area');
    const btn = document.getElementById('runaway-btn');
    const hintEl = document.getElementById('step0-hint');

    let lastActivity = Date.now();
    let lastPointer = { x: null, y: null };
    let done = false;
    let teleportCooldown = false;
    let dodgeCount = 0;
    let tapCount = 0;
    let idleTimer = null;
    let approaching = false;

    const btnPhrases = [
        'Я ЧЕЛОВЕК',
        'НЕ НАЖИМАЙ',
        'Я НЕ РОБОТ',
        'ОТСТАНЬ',
        'МНЕ СТРАШНО',
        'Я УСТАЛ',
        'ДАЙ ПОДУМАТЬ',
        'НЕ СЕЙЧАС'
    ];

    const dodgeHints = [
        'Кнопка уклонилась. Она явно не хочет быть нажатой.',
        'Кнопка считает, что вы робот. Обидно, да?',
        'Кнопка убежала. Это её право.',
        'Кнопка просит не торопить события.',
        'Кнопка устала. Дайте ей секунду.',
        'Кнопка задумалась о жизни.',
        'Кнопка говорит: «Я не для этого создана».'
    ];

    function moveButton(avoidX, avoidY) {
        if (done || teleportCooldown) return;
        teleportCooldown = true;
        dodgeCount++;
        btn.classList.add('teleport');
        playSound('whoosh');
        setTimeout(() => btn.classList.remove('teleport'), 300);

        if (dodgeCount === 1) btn.textContent = 'НЕ НАЖИМАЙ';
        else if (dodgeCount === 2) btn.textContent = 'Я НЕ РОБОТ';
        else if (dodgeCount === 3) btn.textContent = 'ОТСТАНЬ';
        else if (dodgeCount === 4) btn.textContent = 'МНЕ СТРАШНО';
        else if (dodgeCount === 5) btn.textContent = 'Я УСТАЛ';
        else if (dodgeCount === 6) btn.textContent = 'ДАЙ ПОДУМАТЬ';
        else if (dodgeCount > 6) btn.textContent = btnPhrases[dodgeCount % btnPhrases.length];

        hintEl.textContent = dodgeHints[(dodgeCount - 1) % dodgeHints.length];

        const trail = document.createElement('div');
        trail.className = 'btn-ghost';
        trail.textContent = btn.textContent;
        trail.style.left = btn.style.left || '50%';
        trail.style.top = btn.style.top || '50%';
        area.appendChild(trail);
        setTimeout(() => trail.remove(), 800);

        const areaRect = area.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();
        const maxX = Math.max(0, areaRect.width - btnRect.width - 20);
        const maxY = Math.max(0, areaRect.height - btnRect.height - 20);

        let x, y, tries = 0;
        do {
            x = 10 + Math.random() * maxX;
            y = 10 + Math.random() * maxY;
            tries++;
        } while (
            avoidX != null &&
            Math.hypot((x + btnRect.width / 2) - avoidX, (y + btnRect.height / 2) - avoidY) < 160 &&
            tries < 10
        );

        btn.style.left = x + 'px';
        btn.style.top = y + 'px';

        setTimeout(() => { teleportCooldown = false; }, 400);
    }

    function approachPointer(clientX, clientY) {
        if (done || approaching) return;
        approaching = true;
        const areaRect = area.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();

        let targetX, targetY;
        if (clientX != null && clientY != null) {
            targetX = clientX - areaRect.left - btnRect.width / 2;
            targetY = clientY - areaRect.top - btnRect.height / 2;
        } else {
            targetX = areaRect.width / 2 - btnRect.width / 2;
            targetY = areaRect.height / 2 - btnRect.height / 2;
        }

        targetX = Math.max(10, Math.min(areaRect.width - btnRect.width - 10, targetX));
        targetY = Math.max(10, Math.min(areaRect.height - btnRect.height - 10, targetY));

        btn.textContent = 'ЛАДНО, НАЖМИ';
        hintEl.textContent = 'Кнопка сдалась и сама подошла к вам. Нажмите, пока она не передумала.';
        btn.style.transition = 'left 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)';
        btn.style.left = targetX + 'px';
        btn.style.top = targetY + 'px';

        setTimeout(() => { approaching = false; }, 900);
    }

    function finishByClick() {
        if (done) return;
        const btnRect = btn.getBoundingClientRect();
        const visible =
            btnRect.width > 0 && btnRect.height > 0 &&
            btnRect.bottom > 0 && btnRect.right > 0 &&
            btnRect.top < window.innerHeight && btnRect.left < window.innerWidth;
        if (!visible) return;

        done = true;
        totalClicks++;
        clearInterval(idleTimer);
        hintEl.textContent = 'Кнопка нажата. Кнопка в шоке. Но вы прошли.';
        flashSuccess();
        setTimeout(() => advanceStep(), 900);
    }

    function tryDodge(clientX, clientY) {
        const btnRect = btn.getBoundingClientRect();
        const cx = btnRect.left + btnRect.width / 2;
        const cy = btnRect.top + btnRect.height / 2;
        const dist = Math.hypot(clientX - cx, clientY - cy);
        if (dist < 120) {
            moveButton(clientX, clientY);
            return true;
        }
        return false;
    }

    function onPointerMove(e) {
        if (done) return;
        lastActivity = Date.now();
        lastPointer.x = e.clientX;
        lastPointer.y = e.clientY;
        if (!touch) tryDodge(e.clientX, e.clientY);
    }

    function onTouchStart(e) {
        if (done) return;
        lastActivity = Date.now();
        const t = e.touches[0];
        lastPointer.x = t.clientX;
        lastPointer.y = t.clientY;

        const btnRect = btn.getBoundingClientRect();
        const cx = btnRect.left + btnRect.width / 2;
        const cy = btnRect.top + btnRect.height / 2;
        const dist = Math.hypot(t.clientX - cx, t.clientY - cy);

        if (dist < 100) {
            if (tapCount < TAP_TARGET) {
                tapCount++;
                moveButton(t.clientX, t.clientY);
            } else {
                finishByClick();
            }
        } else if (dist < 160) {
            moveButton(t.clientX, t.clientY);
        }
    }

    function onTouchMove(e) {
        if (done) return;
        lastActivity = Date.now();
        const t = e.touches[0];
        lastPointer.x = t.clientX;
        lastPointer.y = t.clientY;
    }

    function onMouseDown(e) {
        if (done) return;
        lastActivity = Date.now();
        lastPointer.x = e.clientX;
        lastPointer.y = e.clientY;

        const btnRect = btn.getBoundingClientRect();
        const cx = btnRect.left + btnRect.width / 2;
        const cy = btnRect.top + btnRect.height / 2;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);

        if (dist < 80) return;
        if (dist < 140) moveButton(e.clientX, e.clientY);
    }

    if (touch) {
        area.addEventListener('touchstart', onTouchStart, { passive: true });
        area.addEventListener('touchmove', onTouchMove, { passive: true });
        registerCleanup(() => area.removeEventListener('touchstart', onTouchStart));
        registerCleanup(() => area.removeEventListener('touchmove', onTouchMove));
    } else {
        area.addEventListener('mousemove', onPointerMove);
        area.addEventListener('mousedown', onMouseDown);
        btn.addEventListener('click', finishByClick);
        registerCleanup(() => area.removeEventListener('mousemove', onPointerMove));
        registerCleanup(() => area.removeEventListener('mousedown', onMouseDown));
        registerCleanup(() => btn.removeEventListener('click', finishByClick));
    }

    function startIdleTimer() {
        idleTimer = setInterval(() => {
            if (done || approaching) return;
            const idle = Date.now() - lastActivity;
            if (idle >= idleDelay) approachPointer(lastPointer.x, lastPointer.y);
        }, 200);
    }
    startIdleTimer();
    registerCleanup(() => clearInterval(idleTimer));
}

function renderStep1() {
    setProgress(1);
    clearApp();

    app.innerHTML = `
    <div class="step-title">Докажите, что вы не робот</div>
    <div class="step-desc">
      Перетащите ползунок <b>ровно на 50%</b>. Кот-ползунок будет сопротивляться.
      <small id="step1-hint">Кот-ползунок уже принюхивается.</small>
    </div>
    <div class="slider-wrap" id="slider-wrap">
      <div class="slider-track">
        <div class="slider-fill" id="slider-fill"></div>
      </div>
      <div id="slider-thumb">🐾</div>
    </div>
  `;

    const wrap = document.getElementById('slider-wrap');
    const thumb = document.getElementById('slider-thumb');
    const fill = document.getElementById('slider-fill');
    const hintEl = document.getElementById('step1-hint');

    let dragging = false;
    let value = 0;
    let frozen = false;
    let done = false;
    let velocity = 0;
    let lastX = 0;
    let lastTime = 0;
    let inertiaTimer = null;
    let autoTimer = null;
    let autoDirection = 1;
    let autoSpeed = 0.4;
    let sneezeCooldown = false;
    let holdTimer = null;
    let lastPointerX = 0;
    let struggleTimer = null;
    let struggling = false;
    let struggleTimeout = null;

    const TRACK_PADDING = 10;

    function trackWidth() {
        return wrap.clientWidth - TRACK_PADDING * 2;
    }

    function setValue(v) {
        value = Math.max(0, Math.min(100, v));
        const w = trackWidth();
        if (w <= 0) return;
        const left = TRACK_PADDING + (value / 100) * w;
        thumb.style.left = left + 'px';
        fill.style.width = (value / 100) * w + 'px';
    }

    setValue(0);

    function autoMove() {
        if (done || dragging || frozen) return;
        value += autoDirection * autoSpeed;
        if (value >= 100) { value = 100; autoDirection = -1; }
        else if (value <= 0) { value = 0; autoDirection = 1; }
        setValue(value);
    }

    autoTimer = setInterval(autoMove, 30);
    registerCleanup(() => clearInterval(autoTimer));

    function onWrapMouseEnter() {
        if (done || dragging || frozen || sneezeCooldown) return;
        if (Math.random() < 0.4) {
            sneezeCooldown = true;
            frozen = true;
            thumb.classList.add('frozen');
            thumb.textContent = '🤧';
            hintEl.textContent = 'Кот-ползунок чихнул! Он не в форме. Подождите, пока он придёт в себя.';
            playSound('sneeze');
            setTimeout(() => {
                if (done) return;
                frozen = false;
                sneezeCooldown = false;
                thumb.classList.remove('frozen');
                thumb.textContent = '🐾';
                hintEl.textContent = 'Кот-ползунок пришёл в себя. Продолжайте.';
            }, 900);
        }
    }
    wrap.addEventListener('mouseenter', onWrapMouseEnter);
    registerCleanup(() => wrap.removeEventListener('mouseenter', onWrapMouseEnter));

    function startStruggle() {
        if (struggling) return;
        struggling = true;
        struggleTimer = setInterval(() => {
            if (!dragging || frozen || done) return;
            const w = trackWidth();
            if (w <= 0) return;
            const jolt = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 18);
            value += jolt;
            setValue(value);
            playSound('whoosh');
            const rot = (Math.random() - 0.5) * 30;
            const sc = 1 + Math.random() * 0.3;
            thumb.style.transform = `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`;
            clearTimeout(struggleTimeout);
            struggleTimeout = setTimeout(() => {
                thumb.style.transform = 'translate(-50%, -50%) rotate(0deg) scale(1)';
            }, 160);
        }, 160);
    }

    function stopStruggle() {
        if (struggleTimer) {
            clearInterval(struggleTimer);
            struggleTimer = null;
        }
        clearTimeout(struggleTimeout);
        thumb.style.transform = 'translate(-50%, -50%) rotate(0deg) scale(1)';
        struggling = false;
    }

    function sleepThumb() {
        if (done || !dragging) return;
        frozen = true;
        stopStruggle();
        thumb.classList.add('frozen');
        thumb.textContent = '😴';
        hintEl.textContent = 'Кот-ползунок уснул. Он устал от ваших попыток. Отпустите и попробуйте снова.';
    }

    function startDrag(clientX, clientY) {
        if (done) return;
        dragging = true;
        frozen = false;
        thumb.classList.remove('frozen');
        lastX = clientX;
        lastTime = Date.now();
        velocity = 0;
        lastPointerX = clientX;
        hintEl.textContent = 'Кот-ползунок сопротивляется. Держитесь!';

        clearTimeout(holdTimer);
        holdTimer = setTimeout(sleepThumb, 3000);

        startStruggle();
    }

    function onThumbDown(e) {
        if (done) return;
        startDrag(e.clientX, e.clientY);
        e.preventDefault();
    }
    thumb.addEventListener('mousedown', onThumbDown);
    registerCleanup(() => thumb.removeEventListener('mousedown', onThumbDown));

    function onThumbTouchStart(e) {
        if (done) return;
        const t = e.touches[0];
        startDrag(t.clientX, t.clientY);
        e.preventDefault();
    }
    thumb.addEventListener('touchstart', onThumbTouchStart, { passive: false });
    registerCleanup(() => thumb.removeEventListener('touchstart', onThumbTouchStart));

    function resetHold() {
        clearTimeout(holdTimer);
        holdTimer = setTimeout(sleepThumb, 3000);
    }

    function updateFromClientX(clientX) {
        if (!dragging || done) return;
        const rect = wrap.getBoundingClientRect();
        const x = clientX - rect.left - TRACK_PADDING;
        const w = trackWidth();
        if (w <= 0) return;
        const now = Date.now();
        const dt = now - lastTime;
        if (dt > 0) velocity = ((x - lastX) / w * 100) / dt * 16;
        lastX = x;
        lastTime = now;
        setValue((x / w) * 100);

        const moved = Math.abs(clientX - lastPointerX);
        if (moved > 4) resetHold();
        lastPointerX = clientX;
    }

    function onWindowMove(e) {
        updateFromClientX(e.clientX);
    }
    window.addEventListener('mousemove', onWindowMove);
    registerCleanup(() => window.removeEventListener('mousemove', onWindowMove));

    function onWindowTouchMove(e) {
        if (!dragging) return;
        updateFromClientX(e.touches[0].clientX);
        if (e.cancelable) e.preventDefault();
    }
    window.addEventListener('touchmove', onWindowTouchMove, { passive: false });
    registerCleanup(() => window.removeEventListener('touchmove', onWindowTouchMove));

    function endDrag() {
        if (!dragging) return;
        dragging = false;
        clearTimeout(holdTimer);
        stopStruggle();
        if (done) return;

        if (frozen) {
            if (Math.abs(value - 50) < 4) {
                done = true;
                clearInterval(autoTimer);
                hintEl.textContent = 'Кот-ползунок уснул, но вы попали в 50%. Он даже не заметил.';
                flashSuccess();
                setTimeout(() => advanceStep(), 900);
            } else {
                hintEl.textContent = 'Кот-ползунок уснул, а вы не попали в 50%. Он расстроен.';
                shakeContainer();
                setValue(0);
            }
            frozen = false;
            thumb.classList.remove('frozen');
            thumb.textContent = '🐾';
            return;
        }

        if (Math.abs(velocity) > 0.5) {
            inertiaTimer = setInterval(() => {
                if (done || dragging) {
                    clearInterval(inertiaTimer);
                    inertiaTimer = null;
                    return;
                }
                velocity *= 0.92;
                setValue(value + velocity);
                if (Math.abs(velocity) < 0.1) {
                    clearInterval(inertiaTimer);
                    inertiaTimer = null;
                }
            }, 16);
            registerCleanup(() => inertiaTimer && clearInterval(inertiaTimer));
        }

        if (Math.abs(value - 50) < 4) {
            done = true;
            clearInterval(autoTimer);
            hintEl.textContent = 'Точно в 50%! Кот-ползунок уважительно мяукает.';
            flashSuccess();
            setTimeout(() => advanceStep(), 900);
        } else {
            hintEl.textContent = 'Мимо. Кот-ползунок вернулся в начало и смотрит с укором.';
            shakeContainer();
            setValue(0);
        }
    }
    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchend', endDrag);
    registerCleanup(() => window.removeEventListener('mouseup', endDrag));
    registerCleanup(() => window.removeEventListener('touchend', endDrag));
}

function renderStep2() {
    setProgress(2);
    clearApp();

    const CELLS = 16;
    const SPY_INDEX = Math.floor(Math.random() * CELLS);
    const SPY_FORMS = ['🐶', '🐹', '🐸', '🦝', '🐰'];
    const spyForm = SPY_FORMS[Math.floor(Math.random() * SPY_FORMS.length)];

    app.innerHTML = `
    <div class="step-title">Найдите шпиона</div>
    <div class="step-desc">
      Среди котов затесался <b>не кот</b>. Он маскируется под кота, но иногда проколется.
      <small id="step2-hint">Кликните по нему, когда он покажет своё истинное лицо. У вас 10 секунд.</small>
    </div>
    <div class="cat-grid" id="spy-grid"></div>
    <div style="text-align:center;margin-top:12px;color:var(--muted);font-size:0.85rem;">
      Осталось: <b id="spy-timer">10</b> сек
    </div>
  `;

    const grid = document.getElementById('spy-grid');
    const timerEl = document.getElementById('spy-timer');
    const hintEl = document.getElementById('step2-hint');

    let spyExposed = false;
    let done = false;
    let timeLeft = 10;

    const cells = [];

    for (let i = 0; i < CELLS; i++) {
        const el = document.createElement('div');
        el.className = 'cat-cell';
        el.textContent = '🐱';
        el.dataset.idx = i;
        el.addEventListener('click', () => onCellClick(i, el));
        grid.appendChild(el);
        cells.push(el);
    }

    function exposeSpy() {
        if (done) return;
        spyExposed = true;
        cells[SPY_INDEX].textContent = spyForm;
        cells[SPY_INDEX].classList.add('suspect');
        playSound('whoosh');

        const hideDelay = 350 + Math.random() * 300;
        setTimeout(() => {
            if (done) return;
            spyExposed = false;
            cells[SPY_INDEX].textContent = '🐱';
            cells[SPY_INDEX].classList.remove('suspect');
        }, hideDelay);
    }

    function scheduleExpose() {
        if (done) return;
        const delay = 900 + Math.random() * 1600;
        setTimeout(() => {
            if (done) return;
            exposeSpy();
            scheduleExpose();
        }, delay);
    }
    scheduleExpose();

    const timerInterval = setInterval(() => {
        if (done) return;
        timeLeft--;
        timerEl.textContent = timeLeft;
        if (timeLeft <= 0) {
            done = true;
            clearInterval(timerInterval);
            hintEl.textContent = 'Шпион сбежал! Он вернётся. Попробуйте ещё раз.';
            shakeContainer();
            setTimeout(() => {
                renderStep2();
            }, 1200);
        }
    }, 1000);
    registerCleanup(() => clearInterval(timerInterval));

    function onCellClick(i, el) {
        if (done || stepAdvancing) return;

        if (i === SPY_INDEX && spyExposed) {
            done = true;
            clearInterval(timerInterval);
            el.textContent = '😱';
            el.classList.add('selected');
            hintEl.textContent = 'Шпион раскрыт! Это был ' + spyForm + '. Он больше не притворяется котом.';
            flashSuccess();
            playSound('meow');
            setTimeout(() => advanceStep(), 1000);
        } else if (i === SPY_INDEX && !spyExposed) {
            el.textContent = '😼';
            hintEl.textContent = 'Это шпион, но он сейчас в маске кота. Подождите, пока он проколется.';
            playSound('error');
            setTimeout(() => { if (!done) el.textContent = '🐱'; }, 500);
        } else {
            el.textContent = '😾';
            hintEl.textContent = 'Это обычный кот. Он обиделся, что вы его подозреваете.';
            shakeContainer();
            setTimeout(() => { if (!done) el.textContent = '🐱'; }, 500);
        }
    }
}

function renderStep3() {
    setProgress(3);
    clearApp();

    const QUESTIONS = [
        {
            q: 'Что кот любит больше всего?',
            options: ['Еду', 'Спать', 'Игнорировать тебя', 'Всё вышеперечисленное'],
            correct: 3,
            wrongLines: [
                'Кот обиделся. Кот любит не только это.',
                'Кот смотрит на тебя с презрением. Ты не знаешь котов.',
                'Кот зевнул. Это значит «не угадал».'
            ]
        },
        {
            q: 'Почему кот смотрит на тебя, когда ты ешь?',
            options: ['Он голоден', 'Он тебя любит', 'Он проверяет, не отравился ли ты', 'Он ждёт, когда ты подавишься'],
            correct: 2,
            wrongLines: [
                'Кот не голоден. Кот — эксперт по безопасности.',
                'Кот любит тебя, но не настолько, чтобы смотреть просто так.',
                'Кот не ждёт твоей смерти. Он ждёт твоей проверки.'
            ]
        },
        {
            q: 'Что означает «мяу»?',
            options: ['Дай еды', 'Открой дверь', 'Почеши пузо', 'Всё сразу и одновременно'],
            correct: 3,
            wrongLines: [
                'Кот мяукает не только про еду. Кот многогранен.',
                'Кот мяукает не только про дверь. Кот — философ.',
                'Кот мяукает не только про пузо. Кот — загадка.'
            ]
        },
        {
            q: 'Кот сел на клавиатуру. Что он хотел сказать?',
            options: ['«Я помогаю»', '«Обрати на меня внимание»', '«Твой код — отстой»', '«Всё вышеперечисленное»'],
            correct: 3,
            wrongLines: [
                'Кот помогает. Но не только. Кот ещё и критикует.',
                'Кот хочет внимания. Но не только. Кот ещё и помогает.',
                'Кот критикует. Но не только. Кот ещё и хочет внимания.'
            ]
        },
        {
            q: 'Что делать, если кот принёс тебе дохлую мышь?',
            options: ['Сказать «спасибо»', 'Выбросить', 'Сделать вид, что съел', 'Всё вышеперечисленное по очереди'],
            correct: 3,
            wrongLines: [
                'Кот ждёт не только «спасибо». Кот ждёт ритуала.',
                'Выбросить? Кот обидится. Нужно сначала сказать «спасибо».',
                'Сделать вид, что съел — хорошо, но сначала «спасибо».'
            ]
        }
    ];

    let currentQ = 0;
    let done = false;
    let wrongCount = 0;

    app.innerHTML = `
    <div class="step-title">Кот-экзамен</div>
    <div class="step-desc">
      Кот-экзаменатор задаёт вопросы. Отвечайте правильно, иначе кот обидится.
      <small id="step3-hint">Кот уже смотрит на вас с подозрением.</small>
    </div>
    <div class="exam-cat" id="exam-cat">🐱</div>
    <div class="exam-question" id="exam-question"></div>
    <div class="exam-options" id="exam-options"></div>
    <div class="exam-progress" id="exam-progress"></div>
  `;

    const catEl = document.getElementById('exam-cat');
    const questionEl = document.getElementById('exam-question');
    const optionsEl = document.getElementById('exam-options');
    const progressEl = document.getElementById('exam-progress');
    const hintEl = document.getElementById('step3-hint');

    function renderQuestion() {
        if (done) return;
        wrongCount = 0;
        const q = QUESTIONS[currentQ];
        questionEl.textContent = q.q;
        optionsEl.innerHTML = '';
        progressEl.textContent = `Вопрос ${currentQ + 1} из ${QUESTIONS.length}`;
        catEl.textContent = '🐱';
        hintEl.textContent = 'Кот ждёт ответа. Кот не любит ждать.';

        q.options.forEach((text, idx) => {
            const btn = document.createElement('button');
            btn.className = 'btn exam-btn';
            btn.textContent = text;
            btn.addEventListener('click', () => onAnswer(idx, btn, q));
            optionsEl.appendChild(btn);
        });
    }

    function onAnswer(idx, btn, q) {
        if (done || stepAdvancing) return;

        if (idx === q.correct) {
            btn.classList.add('exam-correct');
            catEl.textContent = '😺';
            hintEl.textContent = 'Кот одобряет. Кот даже чуть-чуть уважает тебя.';
            playSound('purr');
            flashSuccess();

            currentQ++;
            if (currentQ >= QUESTIONS.length) {
                done = true;
                catEl.textContent = '😻';
                hintEl.textContent = 'Экзамен сдан! Кот признал тебя человеком. Ну, почти.';
                setTimeout(() => advanceStep(), 1000);
            } else {
                setTimeout(() => renderQuestion(), 900);
            }
        } else {
            wrongCount++;
            btn.classList.add('exam-wrong');
            btn.disabled = true;
            catEl.textContent = '😾';
            hintEl.textContent = q.wrongLines[Math.min(wrongCount - 1, q.wrongLines.length - 1)];
            shakeContainer();
            playSound('error');

            if (wrongCount >= 3) {
                const correctBtn = optionsEl.children[q.correct];
                correctBtn.classList.add('exam-correct');
                hintEl.textContent = 'Кот смилостивился. Правильный ответ подсвечен. Нажмите на него.';
            }
        }
    }

    renderQuestion();
}

function renderStep4() {
    setProgress(4);
    clearApp();

    app.innerHTML = `
    <div class="step-title">Покормите котика</div>
    <div class="step-desc">
      Перетащите еду к котику. Котик будет уворачиваться, но он не злой — он просто голодный и с характером.
      <small id="step4-hint">Котик уже присматривается к рыбе.</small>
    </div>
    <div class="cat-hunger">
      <span>Голод котика:</span>
      <div class="hunger-bar"><div class="hunger-fill" id="hunger-fill"></div></div>
      <span id="hunger-label">0%</span>
    </div>
    <div class="feed-area" id="feed-area">
      <div id="feed-cat">🐱</div>
      <div id="feed-food">🐟</div>
    </div>
  `;

    const area = document.getElementById('feed-area');
    const cat = document.getElementById('feed-cat');
    const food = document.getElementById('feed-food');
    const hungerFill = document.getElementById('hunger-fill');
    const hungerLabel = document.getElementById('hunger-label');
    const hintEl = document.getElementById('step4-hint');

    let done = false;
    let dragging = false;
    let catX = 0, catY = 0;
    let foodX = 0, foodY = 0;
    let hunger = 0;
    let catFrozen = false;
    let foodIdleTimer = null;
    let catTeleportCooldown = false;

    const catSize = 64;
    const foodSize = 40;

    function areaRect() { return area.getBoundingClientRect(); }

    function setCatPos(x, y) {
        const rect = areaRect();
        catX = Math.max(0, Math.min(rect.width - catSize, x));
        catY = Math.max(0, Math.min(rect.height - catSize, y));
        cat.style.left = catX + 'px';
        cat.style.top = catY + 'px';
    }

    function setFoodPos(x, y) {
        const rect = areaRect();
        foodX = Math.max(0, Math.min(rect.width - foodSize, x));
        foodY = Math.max(0, Math.min(rect.height - foodSize, y));
        food.style.left = foodX + 'px';
        food.style.top = foodY + 'px';
    }

    requestAnimationFrame(() => {
        const rect = areaRect();
        setCatPos(rect.width - catSize - 20, 20);
        setFoodPos(20, rect.height - foodSize - 40);
    });

    function distCenters() {
        const catCx = catX + catSize / 2;
        const catCy = catY + catSize / 2;
        const foodCx = foodX + foodSize / 2;
        const foodCy = foodY + foodSize / 2;
        return Math.hypot(catCx - foodCx, catCy - foodCy);
    }

    function teleportCat() {
        if (done || catFrozen || catTeleportCooldown) return;
        catTeleportCooldown = true;

        const rect = areaRect();
        const maxX = Math.max(0, rect.width - catSize - 10);
        const maxY = Math.max(0, rect.height - catSize - 10);

        const foodCx = foodX + foodSize / 2;
        const foodCy = foodY + foodSize / 2;

        let x, y, tries = 0;
        do {
            x = 10 + Math.random() * maxX;
            y = 10 + Math.random() * maxY;
            tries++;
        } while (
            Math.hypot((x + catSize / 2) - foodCx, (y + catSize / 2) - foodCy) < 180 &&
            tries < 15
        );

        cat.style.transition = 'none';
        cat.style.transform = 'scale(0.2) rotate(180deg)';
        cat.style.opacity = '0.3';

        setTimeout(() => {
            if (done) return;
            setCatPos(x, y);
            requestAnimationFrame(() => {
                cat.style.transform = 'scale(1) rotate(0deg)';
                cat.style.opacity = '1';
                cat.style.transition = 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease';
            });
        }, 150);

        setTimeout(() => {
            cat.style.transition = 'left 0.12s ease, top 0.12s ease, transform 0.3s ease';
            catTeleportCooldown = false;
        }, 600);

        playSound('whoosh');
        hintEl.textContent = 'Котик увернулся. Он не злой, он просто голодный и с характером.';
    }

    function checkProximity() {
        if (done) return;
        if (distCenters() < 100 && !catFrozen) teleportCat();
    }

    function resetFoodIdle() {
        clearTimeout(foodIdleTimer);
        if (!catFrozen && !catTeleportCooldown) catFrozen = false;
        if (done) return;
        foodIdleTimer = setTimeout(() => {
            if (done) return;
            if (catTeleportCooldown) { resetFoodIdle(); return; }
            catFrozen = true;
            const targetX = foodX + foodSize / 2 - catSize / 2;
            const targetY = foodY + foodSize / 2 - catSize / 2;
            cat.style.transition = 'left 1s cubic-bezier(0.34, 1.56, 0.64, 1), top 1s cubic-bezier(0.34, 1.56, 0.64, 1)';
            setCatPos(targetX, targetY);
            hintEl.textContent = 'Котик сам подошёл к еде. Он не гордый, он голодный.';
            setTimeout(() => {
                cat.style.transition = 'left 0.12s ease, top 0.12s ease';
                catFrozen = false;
            }, 1000);
        }, 1500);
    }
    registerCleanup(() => clearTimeout(foodIdleTimer));

    function updateHunger() {
        if (done) return;
        if (catFrozen && distCenters() < 70) {
            hunger = Math.min(100, hunger + 12);
            hungerFill.style.width = hunger + '%';
            hungerLabel.textContent = Math.round(hunger) + '%';
            if (hunger >= 100) {
                done = true;
                cat.classList.add('fed');
                cat.textContent = '😻';
                food.style.display = 'none';
                hintEl.textContent = 'Котик накормлен! Котик доволен. Котик даже мурчит.';
                flashSuccess();
                playSound('purr');
                setTimeout(() => advanceStep(), 1200);
            }
        }
    }

    function startDrag(e) {
        if (done) return;
        dragging = true;
        food.classList.add('dragging');
        if (e.cancelable) e.preventDefault();
    }

    food.addEventListener('mousedown', startDrag);
    registerCleanup(() => food.removeEventListener('mousedown', startDrag));

    food.addEventListener('touchstart', startDrag, { passive: false });
    registerCleanup(() => food.removeEventListener('touchstart', startDrag));

    function onMove(clientX, clientY) {
        if (!dragging || done) return;
        const rect = areaRect();
        setFoodPos(clientX - rect.left - foodSize / 2, clientY - rect.top - foodSize / 2);
        checkProximity();
        resetFoodIdle();
        updateHunger();
    }

    function onWindowMouseMove(e) { onMove(e.clientX, e.clientY); }
    window.addEventListener('mousemove', onWindowMouseMove);
    registerCleanup(() => window.removeEventListener('mousemove', onWindowMouseMove));

    function onWindowTouchMove(e) {
        if (!dragging) return;
        const t = e.touches[0];
        onMove(t.clientX, t.clientY);
        if (e.cancelable) e.preventDefault();
    }
    window.addEventListener('touchmove', onWindowTouchMove, { passive: false });
    registerCleanup(() => window.removeEventListener('touchmove', onWindowTouchMove));

    function endDrag() {
        if (!dragging) return;
        dragging = false;
        food.classList.remove('dragging');
        resetFoodIdle();
        updateHunger();
    }
    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchend', endDrag);
    registerCleanup(() => window.removeEventListener('mouseup', endDrag));
    registerCleanup(() => window.removeEventListener('touchend', endDrag));
}

function renderFinal() {
    clearApp();
    progressLabel.textContent = 'Финал';
    progressBarFill.style.width = '100%';

    const totalTime = Math.round((Date.now() - startTime) / 1000);

    app.innerHTML = `
    <div class="final">
      <div class="moderator-cat" id="mod-cat">🐱</div>
      <h2>Поздравляем. Ты человек.</h2>
      <p>Вы успешно прошли все проверки на человечность.</p>
      <p>Время прохождения: ${totalTime} сек.</p>
      <p class="rejected">Но Вы отклонены модерацией.<br>Причина: «Не соответствует правилам площадки».</p>
      <button class="btn" id="appeal-btn">Обжаловать</button>
      <div class="appeal-note" id="appeal-note"></div>
    </div>
  `;

    const appealBtn = document.getElementById('appeal-btn');
    const note = document.getElementById('appeal-note');
    const modCat = document.getElementById('mod-cat');

    let clicks = 0;

    function onAppeal() {
        clicks++;
        playSound('click');
        if (clicks === 1) {
            note.textContent = 'Обжалование отправлено... Ожидайте.';
            note.style.color = 'var(--muted)';
            modCat.textContent = '🐱';
            setTimeout(() => {
                note.textContent = 'Модератор — кот. Кот уже ушёл. Обжалование невозможно.';
                note.style.color = 'var(--red)';
                modCat.textContent = '🐈';
                modCat.style.opacity = '0.3';
                playSound('error');
                appealBtn.textContent = 'Обжаловать ещё раз';
            }, 1500);
        } else if (clicks === 2) {
            note.textContent = 'Кот вернулся, посмотрел на вас и ушёл снова.';
            note.style.color = 'var(--accent2)';
            modCat.textContent = '😼';
            modCat.style.opacity = '1';
            playSound('meow');
            setTimeout(() => {
                modCat.textContent = '🐈';
                modCat.style.opacity = '0.3';
            }, 1200);
        } else if (clicks === 3) {
            note.textContent = 'Кот назначил вас модератором. Теперь вы сами должны себя отклонить.';
            note.style.color = 'var(--blue)';
            modCat.textContent = '😺';
            modCat.style.opacity = '1';
        } else if (clicks >= 4) {
            note.textContent = 'Хватит. Кот устал. Кот пошёл спать.';
            note.style.color = 'var(--muted)';
            modCat.textContent = '😴';
            modCat.style.opacity = '0.6';
        }
    }
    appealBtn.addEventListener('click', onAppeal);
    registerCleanup(() => appealBtn.removeEventListener('click', onAppeal));

    launchConfetti();
}

function launchConfetti() {
    const emojis = ['🐱', '🐾', '😺', '😸', '😻', '🐈', '🐈‍⬛', '🎉', '✨', '🐟'];
    const elements = [];
    for (let i = 0; i < 70; i++) {
        const el = document.createElement('div');
        el.className = 'confetti';
        el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        el.style.left = Math.random() * 100 + 'vw';
        el.style.top = '-40px';
        el.style.animationDuration = (2 + Math.random() * 2.5) + 's';
        el.style.animationDelay = (Math.random() * 1) + 's';
        el.style.fontSize = (1 + Math.random() * 1.8) + 'rem';
        document.body.appendChild(el);
        elements.push(el);
    }
    setTimeout(() => {
        elements.forEach((el) => el.remove());
    }, 6000);
}

function renderStep(step) {
    switch (step) {
        case 0: renderStep0(); break;
        case 1: renderStep1(); break;
        case 2: renderStep2(); break;
        case 3: renderStep3(); break;
        case 4: renderStep4(); break;
        default: renderFinal();
    }
}

startTime = Date.now();
renderStep(0);