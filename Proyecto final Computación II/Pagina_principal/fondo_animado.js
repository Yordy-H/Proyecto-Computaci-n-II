document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("animated-bg");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const introScreen = document.getElementById("intro-screen");
  const introImage = document.getElementById("intro-image");
  const placeholder = document.getElementById("image-placeholder");
  const mainScene = document.getElementById("main-scene");
  const startBtn = document.getElementById("start-btn");

  const player = document.getElementById("music-player");
  const audio = document.getElementById("bg-audio");
  const playBtn = document.getElementById("play-btn");
  const iconPlay = document.getElementById("icon-play");
  const iconPause = document.getElementById("icon-pause");
  const statusText = document.getElementById("track-status");
  const slider = document.getElementById("volume-slider");
  const volText = document.getElementById("volume-text");

  if (introImage && placeholder) {
    const showImg = () => {
      introImage.classList.remove("is-hidden");
      placeholder.classList.add("is-hidden");
    };
    if ((introImage.getAttribute("src") || "").trim()) {
      introImage.addEventListener("load", showImg);
      if (introImage.complete && introImage.naturalWidth > 0) showImg();
    }
  }

  const setPlayingUI = (playing) => {
    if (iconPlay) iconPlay.style.display = playing ? "none" : "block";
    if (iconPause) iconPause.style.display = playing ? "block" : "none";
    if (statusText) statusText.textContent = playing ? "Reproduciendo" : "Pausado";
    if (player) player.classList.toggle("is-playing", playing);
  };

  const setVolumeUI = (val) => {
    if (volText) volText.textContent = `${val}%`;
    if (slider) slider.style.background = `linear-gradient(to right, #ff6b4a ${val}%, #3d4856 ${val}%)`;
  };

  if (audio) {
    if (slider) {
      const startVol = Number(slider.value);
      audio.volume = startVol / 100;
      setVolumeUI(startVol);

      slider.addEventListener("input", (e) => {
        const val = Number(e.target.value);
        audio.volume = val / 100;
        setVolumeUI(val);
      });
    }

    audio.addEventListener("play", () => setPlayingUI(true));
    audio.addEventListener("pause", () => setPlayingUI(false));
    audio.addEventListener("ended", () => setPlayingUI(false));
    audio.addEventListener("error", () => {
      setPlayingUI(false);
      if (statusText) statusText.textContent = "No se encontró el audio";
    });

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (audio.paused) {
          audio.play().catch(() => {
            setPlayingUI(false);
            if (statusText) statusText.textContent = "Revisa ruta del audio";
          });
        } else {
          audio.pause();
        }
      });
    }
  }

  if (canvas && ctx) {
    const PX = 3;
    const PALETTES = [
      ["#c92a2a", "#ff6b6b", "#7a1414"],
      ["#7048e8", "#9775fa", "#42249c"],
      ["#0b7285", "#22b8cf", "#064452"],
      ["#d97706", "#fbbf24", "#78350f"],
      ["#2b8a3e", "#51cf66", "#174d22"],
      ["#c2255c", "#f06595", "#6e1132"]
    ];
    let cols = 0;
    let rows = 0;
    let stars = [];
    let clouds = [];
    let lights = [];
    let vehicles = [];
    let started = false;

    const px = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x) * PX, Math.floor(y) * PX, Math.floor(w) * PX, Math.floor(h) * PX);
    };

    const addVehicle = (randomX) => {
      const truck = Math.random() < 0.35;
      const back = Math.random() < 0.45;
      const w = truck ? 44 : 28;
      vehicles.push({
        x: randomX ? Math.random() * cols : -w - Math.random() * 60,
        truck,
        back,
        w,
        speed: back ? 0.35 + Math.random() * 0.25 : 0.65 + Math.random() * 0.45,
        pal: PALETTES[Math.floor(Math.random() * PALETTES.length)]
      });
    };

    const initScene = () => {
      const starColors = ["#ffffff", "#dbe4ff", "#ffe8cc", "#ffd6e7"];
      const cityColors = ["#ffd166", "#ff6b6b", "#4cc9f0", "#ffffff", "#f72585"];
      const deckY = Math.floor(rows * 0.72);

      stars = Array.from({ length: Math.floor((cols * rows) / 140) }, (_, i) => ({
        x: Math.floor(Math.random() * cols),
        y: Math.floor(Math.random() * rows),
        cross: Math.random() < 0.14,
        color: starColors[i % starColors.length],
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.05
      }));

      clouds = Array.from({ length: 8 }, () => ({
        x: Math.random() * cols,
        y: Math.floor(rows * (0.08 + Math.random() * 0.28)),
        w: 35 + Math.floor(Math.random() * 45),
        speed: 0.03 + Math.random() * 0.04
      }));

      lights = Array.from({ length: Math.floor(cols * 0.7) }, (_, i) => ({
        x: Math.floor(Math.random() * cols),
        y: deckY - 26 + Math.floor(Math.random() * 24),
        w: Math.random() < 0.3 ? 2 : 1,
        color: cityColors[i % cityColors.length],
        blink: Math.random() < 0.25,
        phase: Math.random() * Math.PI * 2
      }));

      vehicles = [];
      for (let i = 0; i < Math.max(6, Math.floor(cols / 65)); i++) addVehicle(true);
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.ceil(canvas.width / PX);
      rows = Math.ceil(canvas.height / PX);
      initScene();
    };

    const drawVehicle = (v, deckY) => {
      const x = Math.floor(v.x);
      const y = v.back ? deckY - 1 : deckY + 3;
      const [main, light, dark] = v.pal;

      if (v.truck) {
        px(x, y - 16, 28, 12, main);
        px(x, y - 16, 28, 2, light);
        px(x + 2, y - 11, 24, 2, dark);
        px(x + 2, y - 4, 38, 2, "#212529");
        px(x + 28, y - 14, 10, 10, main);
        px(x + 34, y - 10, 8, 6, main);
        px(x + 30, y - 13, 6, 4, "#4cc9f0");
        px(x + 40, y - 7, 2, 2, "#fff3bf");
        px(x, y - 8, 1, 2, "#ff4d4d");
        px(x + 6, y - 4, 5, 4, "#111317");
        px(x + 32, y - 4, 5, 4, "#111317");
      } else {
        px(x + 5, y - 12, 14, 5, main);
        px(x + 6, y - 12, 12, 1, light);
        px(x + 7, y - 11, 5, 3, "#1c2541");
        px(x + 13, y - 11, 5, 3, "#4cc9f0");
        px(x + 1, y - 7, 25, 4, main);
        px(x + 2, y - 7, 23, 1, light);
        px(x + 1, y - 3, 25, 2, "#ced4da");
        px(x + 25, y - 5, 2, 2, "#fff3bf");
        px(x, y - 6, 1, 2, "#ff4d4d");
        px(x + 4, y - 3, 5, 3, "#111317");
        px(x + 18, y - 3, 5, 3, "#111317");
      }
    };

    const drawLane = (deckY, backLane) => {
      for (const v of vehicles) {
        if (v.back !== backLane) continue;
        v.x += v.speed;
        if (v.x > cols + 20) {
          v.x = -v.w - Math.random() * 50;
          v.pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
        }
        drawVehicle(v, deckY);
      }
    };

    const drawStars = () => {
      px(0, 0, cols, rows, "#000000");
      for (const s of stars) {
        s.phase += s.speed;
        const p = Math.sin(s.phase);
        if (p < -0.55) continue;
        px(s.x, s.y, 1, 1, s.color);
        if (s.cross && p > 0.35) {
          px(s.x - 1, s.y, 3, 1, s.color);
          px(s.x, s.y - 1, 1, 3, s.color);
        }
      }
    };

    const drawHighway = () => {
      const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
      sky.addColorStop(0, "#1b0d26");
      sky.addColorStop(0.45, "#2f183b");
      sky.addColorStop(0.75, "#4a2540");
      sky.addColorStop(1, "#161826");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const deckY = Math.floor(rows * 0.72);
      for (const c of clouds) {
        c.x -= c.speed;
        if (c.x + c.w < 0) c.x = cols + 10;
        px(c.x + 6, c.y, c.w - 12, 2, "#59334d");
        px(c.x, c.y + 2, c.w, 3, "#47263f");
        px(c.x + 10, c.y + 5, c.w - 18, 2, "#381c33");
      }

      px(0, deckY - 28, cols, 28, "#16192b");
      for (let bx = 0; bx < cols; bx += 12) px(bx, deckY - (6 + ((bx * 7) % 14)), 10, 20, "#20253d");
      for (const l of lights) {
        if (l.blink) {
          l.phase += 0.05;
          if (Math.sin(l.phase) < -0.3) continue;
        }
        px(l.x, l.y, l.w, 1, l.color);
      }

      const lowerY = deckY + 28;
      px(0, lowerY, cols, rows - lowerY, "#282e3d");
      for (let lx = 0; lx < cols; lx += 16) px(lx, lowerY + 12, 8, 1, "#6c7a96");
      for (let bx = 0; bx < cols; bx += 8) {
        px(bx, lowerY + 20, 4, 2, "#d9480f");
        px(bx + 4, lowerY + 20, 4, 2, "#dee2e6");
      }

      drawLane(deckY, true);
      px(0, deckY, cols, 6, "#3b4254");
      px(0, deckY + 2, cols, 1, "#8c9bb5");
      px(0, deckY + 6, cols, 18, "#4c8c64");
      px(0, deckY + 6, cols, 3, "#74b88c");
      px(0, deckY + 12, cols, 2, "#2f5e41");
      px(0, deckY + 21, cols, 3, "#264d35");
      for (let pxPos = 45; pxPos < cols; pxPos += 110) {
        px(pxPos, deckY + 6, 22, rows - deckY, "#4c8c64");
        px(pxPos, deckY + 6, 3, rows - deckY, "#74b88c");
        px(pxPos + 19, deckY + 6, 3, rows - deckY, "#2b573c");
      }

      drawLane(deckY, false);
      for (let lx = 90; lx < cols; lx += 140) {
        px(lx - 2, deckY - 8, 7, 12, "#742a68");
        px(lx, deckY - 42, 3, 34, "#9c3688");
        px(lx - 3, deckY - 52, 9, 10, "#4c8c64");
        px(lx - 10, deckY - 58, 10, 2, "#fff3bf");
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (started) drawHighway();
      else drawStars();
      requestAnimationFrame(animate);
    };

    if (startBtn) {
      startBtn.addEventListener("click", () => {
        started = true;
        document.body.classList.add("highway-active");
        if (introScreen) introScreen.remove();
        if (mainScene) mainScene.classList.remove("is-hidden");
// Reproduce la música automáticamente al presionar Iniciar
if (audio) {
audio.play().catch(() => {
setPlayingUI(false);
if (statusText) statusText.textContent = "Revisa ruta del audio";
});
}
});
}
window.addEventListener("resize", resize);
resize();
animate();
}
});

