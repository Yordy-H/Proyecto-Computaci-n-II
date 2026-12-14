document.addEventListener('DOMContentLoaded', () => {
    /* =========================================================
       1. AUDIO (EFECTO DE CURSOR 16-BITS SIN MÚSICA DE FONDO)
       ========================================================= */
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;

    function getAudioContext() {
        if (!audioCtx && AudioCtx) {
            audioCtx = new AudioCtx();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    }

    // Desbloquear audio en cualquier interacción
    ['pointerdown', 'keydown', 'click'].forEach(evt => {
        document.addEventListener(evt, getAudioContext, { once: true });
    });

    function playCursorSound() {
        const ctx = getAudioContext();
        if (!ctx) return;

        // Asegura que suene incluso justo después de reanudar el contexto
        const playTone = () => {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'square';
            osc.frequency.setValueAtTime(587.33, now);        // D5
            osc.frequency.setValueAtTime(880.00, now + 0.03); // A5

            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + 0.08);
        };

        if (ctx.state === 'suspended') {
            ctx.resume().then(playTone).catch(() => {});
        } else {
            playTone();
        }
    }

    /* =========================================================
       2. INTERACCIÓN DE LOS 8 CUADROS Y EL VISOR CENTRAL
       ========================================================= */
    const cards = document.querySelectorAll('.card');
    const centerDisplay = document.getElementById('center-display');
    const centerImg = document.getElementById('center-img');
    const centerTitle = document.getElementById('center-title');
    const centerDesc = document.getElementById('center-desc');

    // Toma automáticamente la imagen inicial que ya tiene el HTML (Imagenes/Mapa.jpg)
    const defaultImgSrc = centerImg ? centerImg.getAttribute('src') : "Imagenes/Mapa.jpg";

    const defaultState = {
        title: "EN ESPERA",
        desc: "Pasa el cursor sobre un sector para analizar datos.",
        color: "#38b6ff",
        bg: "rgba(7, 13, 31, 0.92)",
        img: defaultImgSrc
    };

    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            playCursorSound();

            const titleEl = card.querySelector('.card-title');
            const title = card.getAttribute('data-title') || (titleEl ? titleEl.textContent : "");
            const desc = card.getAttribute('data-desc') || "";
            const color = card.getAttribute('data-color') || "#ffde59";
            const bg = card.getAttribute('data-bg') || "rgba(18, 32, 68, 0.95)";

            // Imagen secundaria y respaldo
            const secondaryImg = card.getAttribute('data-img');
            const cardImgEl = card.querySelector('img');
            const fallbackImg = cardImgEl ? cardImgEl.getAttribute('src') : defaultState.img;

            if (centerDisplay) {
                centerDisplay.style.borderColor = color;
                centerDisplay.style.backgroundColor = bg;
                centerDisplay.style.boxShadow = `0 0 25px ${color}, inset 0 0 20px ${color}`;
            }

            if (centerTitle) {
                centerTitle.textContent = title;
                centerTitle.style.color = color;
            }

            if (centerDesc) {
                centerDesc.textContent = desc;
            }

            if (centerImg) {
                if (secondaryImg && secondaryImg.trim() !== "") {
                    centerImg.onerror = () => {
                        centerImg.onerror = null;
                        centerImg.src = fallbackImg;
                    };
                    centerImg.src = secondaryImg;
                } else {
                    centerImg.src = fallbackImg;
                }
                centerImg.style.borderColor = color;
                centerImg.style.transform = "scale(1.04)";
            }
        });

        card.addEventListener('mouseleave', () => {
            if (centerDisplay) {
                centerDisplay.style.borderColor = defaultState.color;
                centerDisplay.style.backgroundColor = defaultState.bg;
                centerDisplay.style.boxShadow = "inset 0 0 15px rgba(56, 182, 255, 0.4)";
            }

            if (centerTitle) {
                centerTitle.textContent = defaultState.title;
                centerTitle.style.color = defaultState.color;
            }

            if (centerDesc) {
                centerDesc.textContent = defaultState.desc;
            }

            if (centerImg) {
                centerImg.onerror = null;
                centerImg.src = defaultState.img;
                centerImg.style.borderColor = "rgba(255, 255, 255, 0.35)";
                centerImg.style.transform = "scale(1)";
            }
        });
    });

    /* =========================================================
       3. ESCENARIO PIXEL ART DETALLADO (ESTILO MEGA MAN X)
       ========================================================= */
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const PIXEL_SCALE = 3;
    let width = 0;
    let height = 0;

    const stars = Array.from({ length: 42 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.72,
        size: Math.random() > 0.85 ? 2 : 1,
        blinkOffset: Math.random() * Math.PI * 2
    }));

    const explosions = [
        { dx: -24, dy: -31, maxR: 7.5, speed: 0.055, phase: 0.4, ring: false },
        { dx: -4,  dy: -25, maxR: 6.5, speed: 0.070, phase: 2.0, ring: false },
        { dx: -44, dy: -24, maxR: 4.5, speed: 0.065, phase: 3.8, ring: false },
        { dx: 12,  dy: -11, maxR: 8.5, speed: 0.050, phase: 1.2, ring: true  },
        { dx: -22, dy: -16, maxR: 5.5, speed: 0.075, phase: 4.5, ring: true  }
    ];

    function resizeCanvas() {
        width = Math.floor(window.innerWidth / PIXEL_SCALE);
        height = Math.floor(window.innerHeight / PIXEL_SCALE);
        canvas.width = width;
        canvas.height = height;
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    let time = 0;

    function drawPixelScene() {
        time += 0.05;
        const seaY = Math.floor(height * 0.88);

        // 1. Cielo nocturno profundo
        ctx.fillStyle = '#030716';
        ctx.fillRect(0, 0, width, seaY);

        // 2. Estrellas
        stars.forEach(star => {
            const alpha = 0.5 + 0.5 * Math.sin(time * 0.7 + star.blinkOffset);
            ctx.fillStyle = `rgba(225, 238, 255, ${alpha})`;
            ctx.fillRect(Math.floor(star.x * width), Math.floor(star.y * height), star.size, star.size);
        });

        // 3. Horizonte con patrón dithering (16-bits)
        const horizonTop = seaY - 22;
        ctx.fillStyle = '#0a1533';
        ctx.fillRect(0, horizonTop, width, 10);
        ctx.fillStyle = '#132654';
        ctx.fillRect(0, horizonTop + 10, width, 12);

        ctx.fillStyle = '#1d397a';
        for (let y = horizonTop + 6; y < seaY; y += 2) {
            for (let x = (y % 4 === 0 ? 0 : 2); x < width; x += 4) {
                ctx.fillRect(x, y, 1, 1);
            }
        }

        // 4. Océano con olas animadas
        ctx.fillStyle = '#18326e';
        ctx.fillRect(0, seaY, width, height - seaY);

        for (let y = seaY; y < height; y += 2) {
            const depth = (y - seaY) / Math.max(1, height - seaY);
            const density = 14 - Math.floor(depth * 5);
            for (let x = 0; x < width; x += density) {
                const shift = Math.floor(Math.sin(time * 0.9 + y * 0.6 + x * 0.1) * 4);
                const wx = (x + shift + width) % width;
                ctx.fillStyle = '#0d1d47';
                ctx.fillRect(wx, y, 6, 1);
                ctx.fillStyle = depth > 0.4 ? '#8ab4f8' : '#4b74c4';
                ctx.fillRect((wx + 2) % width, y + 1, 4, 1);
            }
        }

        // 5. Isla Flotante / Ciudad en llamas
        const islandX = Math.floor(width * 0.33);
        const islandY = seaY - 26 + Math.floor(Math.sin(time * 0.65) * 1.2);

        ctx.fillStyle = '#4a89dc';
        ctx.fillRect(islandX - 26, seaY - 2, 52, 3);
        ctx.fillStyle = '#9ec5fe';
        ctx.fillRect(islandX - 22, seaY - 4, 44, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(islandX - 16, seaY - 6, 32, 3);
        ctx.fillRect(islandX - 10, seaY - 8, 20, 2);

        ctx.fillStyle = '#291709';
        ctx.fillRect(islandX - 14, islandY + 14, 10, 12);
        ctx.fillRect(islandX + 4, islandY + 14, 10, 12);

        ctx.fillStyle = '#4a2e16';
        ctx.beginPath();
        ctx.moveTo(islandX - 48, islandY - 16);
        ctx.lineTo(islandX + 48, islandY - 16);
        ctx.lineTo(islandX + 42, islandY - 2);
        ctx.lineTo(islandX + 24, islandY + 14);
        ctx.lineTo(islandX - 24, islandY + 14);
        ctx.lineTo(islandX - 42, islandY - 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#2b190a';
        ctx.fillRect(islandX - 36, islandY - 12, 26, 20);
        ctx.fillRect(islandX - 10, islandY - 6, 22, 18);
        ctx.fillStyle = '#6e4723';
        ctx.fillRect(islandX + 12, islandY - 14, 28, 12);
        ctx.fillRect(islandX - 44, islandY - 15, 16, 8);
        ctx.fillStyle = '#8c5c30';
        ctx.fillRect(islandX + 16, islandY - 14, 18, 4);

        ctx.fillStyle = '#1b365d';
        ctx.fillRect(islandX - 40, islandY - 11, 8, 5);
ctx.fillRect(islandX + 32, islandY - 11, 8, 5);
ctx.fillStyle = '#63b3ed';
ctx.fillRect(islandX - 38, islandY - 10, 2, 3);
ctx.fillRect(islandX - 35, islandY - 10, 2, 3);
ctx.fillRect(islandX + 34, islandY - 10, 2, 3);
ctx.fillRect(islandX + 37, islandY - 10, 2, 3);
ctx.fillStyle = '#1a202c';
ctx.fillRect(islandX - 38, islandY - 22, 76, 6);
ctx.fillStyle = '#2d3748';
ctx.fillRect(islandX - 32, islandY - 30, 12, 12);
ctx.fillRect(islandX - 18, islandY - 34, 10, 16);
ctx.fillRect(islandX + 10, islandY - 33, 11, 15);
ctx.fillRect(islandX + 23, islandY - 29, 10, 11);
ctx.fillStyle = '#253042';
ctx.fillRect(islandX - 8, islandY - 46, 16, 28);
ctx.fillStyle = '#4a5568';
ctx.fillRect(islandX - 6, islandY - 52, 12, 6);
ctx.fillRect(islandX - 3, islandY - 56, 6, 4);
ctx.fillStyle = '#718096';
ctx.fillRect(islandX - 1, islandY - 60, 2, 4);
ctx.fillStyle = '#4fd1c5';
ctx.fillRect(islandX - 5, islandY - 49, 10, 1);
ctx.fillRect(islandX - 7, islandY - 42, 14, 1);
ctx.fillRect(islandX - 7, islandY - 36, 14, 1);
ctx.fillRect(islandX - 7, islandY - 30, 14, 1);
ctx.fillRect(islandX - 16, islandY - 30, 6, 1);
ctx.fillRect(islandX + 12, islandY - 29, 7, 1);
ctx.fillRect(islandX - 28, islandY - 26, 5, 1);
ctx.fillRect(islandX + 25, islandY - 25, 5, 1);
explosions.forEach(exp => {
const cycle = (time * exp.speed * 14 + exp.phase) % Math.PI;
const r = Math.sin(cycle) * exp.maxR;
if (r > 1.2) {
const ex = islandX + exp.dx;
const ey = islandY + exp.dy;
if (exp.ring) {
ctx.strokeStyle = '#ed8936';
ctx.lineWidth = 1;
ctx.beginPath();
ctx.arc(ex, ey, r + 2, 0, Math.PI * 2);
ctx.stroke();
}
ctx.fillStyle = '#dd6b20';
ctx.beginPath();
ctx.arc(ex, ey, r, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#fbd38d';
ctx.beginPath();
ctx.arc(ex, ey, r * 0.72, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.arc(ex, ey, r * 0.42, 0, Math.PI * 2);
ctx.fill();
}
});
// 6. Acantilado rocoso detallado a la derecha
const cliffX = Math.floor(width * 0.65);
const cliffY = Math.floor(height * 0.56);
const cliffW = width - cliffX;
const cliffH = height - cliffY;
ctx.fillStyle = '#291504';
ctx.fillRect(cliffX, cliffY, cliffW, cliffH);
ctx.fillStyle = '#b7791f';
ctx.fillRect(cliffX, cliffY, cliffW, 8);
ctx.fillStyle = '#ecc94b';
ctx.fillRect(cliffX, cliffY, cliffW, 4);
ctx.fillStyle = '#fefcbf';
ctx.fillRect(cliffX, cliffY, cliffW, 2);
for (let tx = cliffX; tx < width; tx += 4) {
const toothH = 3 + ((tx * 7) % 6);
ctx.fillStyle = '#d69e2e';
ctx.fillRect(tx, cliffY + 2, 3, toothH);
ctx.fillStyle = '#744210';
ctx.fillRect(tx + 2, cliffY + 2 + toothH, 2, 4);
}
ctx.fillStyle = '#b7791f';
ctx.fillRect(cliffX, cliffY + 4, 4, cliffH - 4);
ctx.fillStyle = '#ecc94b';
ctx.fillRect(cliffX, cliffY + 4, 2, Math.floor(cliffH * 0.65));
for (let rx = cliffX + 5; rx < width; rx += 7) {
const colSeed = (rx * 13) % 40;
ctx.fillStyle = '#5c3409';
ctx.fillRect(rx, cliffY + 8, 5, 25 + colSeed);
ctx.fillStyle = '#8c5311';
ctx.fillRect(rx + 1, cliffY + 10, 2, 16 + (colSeed % 25));
ctx.fillStyle = '#1a0c02';
ctx.fillRect(rx + 4, cliffY + 14 + (colSeed % 15), 2, 35 + colSeed);
}
ctx.fillStyle = 'rgba(15, 7, 1, 0.55)';
ctx.fillRect(cliffX + 4, cliffY + Math.floor(cliffH * 0.55), cliffW - 4, Math.floor(cliffH * 0.45));
requestAnimationFrame(drawPixelScene);
}
drawPixelScene();
});