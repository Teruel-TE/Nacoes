(() => {
  const navigationEntries = performance.getEntriesByType("navigation");
  if (navigationEntries.length > 0 && navigationEntries[0].type === "reload") {
    window.localStorage.removeItem("cinzas-unlocked-level");
    window.localStorage.removeItem("cinzas-pending-unlock");
  }

  const canvas = document.getElementById("ashCanvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Ash canvas was not found.");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas 2D context is not available.");
  }

  const config = {
    density: 250,
    speed: 0.95,
    wind: 0.28,
    glowRatio: 0.01
  };
  const wikiStyles = document.body.classList.contains("wiki-body")
    ? window.getComputedStyle(document.body)
    : null;
  const wikiParticleFill = wikiStyles?.getPropertyValue("--wiki-particle-fill").trim();
  const wikiParticleGlow = wikiStyles?.getPropertyValue("--wiki-particle-glow").trim();
  const wikiParticleStroke = wikiStyles?.getPropertyValue("--wiki-particle-stroke").trim();

  let particles = [];
  let width = 0;
  let height = 0;
  let time = 0;

  const pointer = {
    x: -1000,
    y: -1000,
    vx: 0,
    vy: 0,
    prevX: -1000,
    prevY: -1000,
    active: false,
    radius: 120
  };

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  class AshFlake {
    constructor(initialSpawn = false) {
      this.reset(initialSpawn);
    }

    reset(initialSpawn = false) {
      this.hasGlow = Math.random() < config.glowRatio;
      this.depth = 0.3 + Math.random();
      this.x = Math.random() * (width + 240) - 120;
      this.y = initialSpawn ? Math.random() * height : height + 15 + Math.random() * 90;
      this.baseVy = (0.38 + Math.random() * 0.95) * this.depth;
      this.vx = (Math.random() - 0.5) * 0.45;
      this.vy = -this.baseVy;
      this.wobbleFreq = 0.014 + Math.random() * 0.024;
      this.wobbleAmp = (0.35 + Math.random() * 0.95) * this.depth;
      this.phase = Math.random() * Math.PI * 2;
      this.angle = Math.random() * Math.PI * 2;
      this.spinSpeed = (Math.random() - 0.5) * 0.055;
      this.flipAngle = Math.random() * Math.PI * 2;
      this.flipSpeed = 0.02 + Math.random() * 0.048;
      this.size = (2.2 + Math.random() * 5.2) * this.depth;
      this.alpha = 0.25 + Math.random() * 0.52;

      const toneRoll = Math.random();
      if (toneRoll < 0.45) {
        const tone = Math.floor(32 + Math.random() * 30);
        this.ashColor = `rgb(${tone}, ${tone - 1}, ${tone - 2})`;
      } else if (toneRoll < 0.8) {
        const tone = Math.floor(68 + Math.random() * 38);
        this.ashColor = `rgb(${tone}, ${tone + 2}, ${tone + 5})`;
      } else {
        const tone = Math.floor(115 + Math.random() * 45);
        this.ashColor = `rgb(${tone}, ${tone - 2}, ${tone - 4})`;
      }

      if (this.hasGlow) {
        this.pulseSpeed = 0.03 + Math.random() * 0.05;
        this.pulseOffset = Math.random() * Math.PI * 2;
        const tone = Math.floor(28 + Math.random() * 24);
        this.ashColor = wikiParticleFill || `rgb(${tone + 30}, ${Math.floor(tone * 0.32)}, ${Math.floor(tone * 0.28)})`;
      }

      this.vertices = [];
      const sides = 5 + Math.floor(Math.random() * 3);
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const radius = 0.55 + Math.random() * 0.65;
        this.vertices.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
      }
    }

    update() {
      const targetVy = -this.baseVy * config.speed;
      this.vy += (targetVy - this.vy) * 0.05;

      const turbulence = Math.sin(time * this.wobbleFreq + this.phase) * this.wobbleAmp;
      const targetVx = config.wind * 1.35 * this.depth + turbulence;
      this.vx += (targetVx - this.vx) * 0.04;

      if (pointer.active) {
        const dx = this.x - pointer.x;
        const dy = this.y - pointer.y;
        const distanceSquared = dx * dx + dy * dy;
        const maxDistance = pointer.radius * (0.8 + this.depth * 0.3);

        if (distanceSquared < maxDistance * maxDistance && distanceSquared > 1) {
          const distance = Math.sqrt(distanceSquared);
          const force = (1 - distance / maxDistance) ** 2;
          const swirlX = -dy / distance;
          const swirlY = dx / distance;
          this.vx += (pointer.vx * 0.08 + swirlX * 0.35) * force;
          this.vy += (pointer.vy * 0.08 + swirlY * 0.35 - 0.18) * force;
        }
      }

      this.x += this.vx;
      this.y += this.vy;
      this.angle += this.spinSpeed;
      this.flipAngle += this.flipSpeed;

      if (this.y < -35) this.reset();
      if (this.x < -130) this.x = width + 110;
      else if (this.x > width + 130) this.x = -110;
    }

    draw() {
      const topFade = this.y < 150 ? Math.max(0, this.y / 150) : 1;
      const alpha = this.alpha * topFade;
      if (alpha <= 0.01) return;

      context.save();
      context.translate(this.x, this.y);
      context.rotate(this.angle);
      context.scale(1, 0.28 + 0.72 * Math.abs(Math.cos(this.flipAngle)));
      context.globalAlpha = alpha;
      context.beginPath();

      this.vertices.forEach((vertex, index) => {
        const x = vertex.x * this.size;
        const y = vertex.y * this.size;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });

      context.closePath();

      if (this.hasGlow) {
        const flicker = 0.55 + 0.45 * Math.sin(time * this.pulseSpeed + this.pulseOffset);
        context.shadowColor = wikiParticleGlow
          ? `rgba(${wikiParticleGlow}, ${0.9 * flicker})`
          : `rgba(255, 35, 18, ${0.9 * flicker})`;
        context.shadowBlur = 8 * this.depth;
        context.fillStyle = this.ashColor;
        context.fill();
        context.lineWidth = 0.85;
        context.strokeStyle = wikiParticleStroke
          ? `rgba(${wikiParticleStroke}, ${0.9 * flicker})`
          : `rgba(255, 70, 38, ${0.9 * flicker})`;
        context.stroke();
      } else {
        context.fillStyle = this.ashColor;
        context.fill();
      }

      context.restore();
    }
  }

  function initializeParticles() {
    particles = Array.from({ length: config.density }, () => new AshFlake(true));
  }

  function animate() {
    time++;
    context.clearRect(0, 0, width, height);
    pointer.vx *= 0.88;
    pointer.vy *= 0.88;

    for (const particle of particles) {
      particle.update();
      particle.draw();
    }

    window.requestAnimationFrame(animate);
  }

  function updatePointer(clientX, clientY) {
    if (!pointer.active) {
      pointer.prevX = clientX;
      pointer.prevY = clientY;
      pointer.active = true;
    }

    pointer.vx = (clientX - pointer.prevX) * 0.22;
    pointer.vy = (clientY - pointer.prevY) * 0.22;
    pointer.x = clientX;
    pointer.y = clientY;
    pointer.prevX = clientX;
    pointer.prevY = clientY;
  }

  window.addEventListener("pointermove", (event) => {
    updatePointer(event.clientX, event.clientY);
  }, { passive: true });

  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  window.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") pointer.active = false;
  });

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();
  initializeParticles();
  animate();
})();
