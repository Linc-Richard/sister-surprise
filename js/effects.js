class EffectsManager {
  constructor() {
    this.layer = document.getElementById("effects-layer");
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.ambientInterval = null;
  }

  spawnHeart(x, y) {
    if (this.reducedMotion) return;
    const el = document.createElement("div");
    el.className = "fx-heart";
    el.textContent = ["❤️", "💗", "💖", "💕", "🌸"][Math.floor(Math.random() * 5)];
    el.style.left = (x || Math.random() * 100) + "vw";
    el.style.top = (y || 80 + Math.random() * 20) + "vh";
    this.layer.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  spawnSparkle(x, y) {
    if (this.reducedMotion) return;
    const el = document.createElement("div");
    el.className = "fx-sparkle";
    el.textContent = ["✨", "⭐", "🌟", "💫"][Math.floor(Math.random() * 4)];
    el.style.left = (x || Math.random() * 100) + "vw";
    el.style.top = (y || Math.random() * 100) + "vh";
    this.layer.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }

  spawnFlower(x, y) {
    if (this.reducedMotion) return;
    const el = document.createElement("div");
    el.className = "fx-flower";
    el.textContent = ["🌸", "🌷", "🌺", "💮", "🏵️"][Math.floor(Math.random() * 5)];
    el.style.left = (x || Math.random() * 100) + "vw";
    el.style.top = (y || 70 + Math.random() * 30) + "vh";
    this.layer.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  burst(x, y, count) {
    if (this.reducedMotion) return;
    for (let i = 0; i < (count || 8); i++) {
      setTimeout(() => {
        const ox = (x || 50) + (Math.random() - 0.5) * 20;
        const oy = (y || 50) + (Math.random() - 0.5) * 20;
        this.spawnHeart(ox, oy);
        this.spawnSparkle(ox, oy);
      }, i * 60);
    }
  }

  confetti(container, count) {
    if (this.reducedMotion) return;
    const colors = ["#FF69B4", "#FFB6C1", "#FF1493", "#DDA0DD", "#FFC0CB", "#FFD700", "#FF6B6B"];
    const shapes = ["❤️", "💗", "💖", "🌸", "✨", "🌟", "🌺"];
    for (let i = 0; i < (count || 30); i++) {
      setTimeout(() => {
        const el = document.createElement("div");
        el.className = "fx-confetti";
        el.textContent = shapes[Math.floor(Math.random() * shapes.length)];
        el.style.left = Math.random() * 100 + "%";
        el.style.color = colors[Math.floor(Math.random() * colors.length)];
        el.style.animationDuration = (1.5 + Math.random() * 2) + "s";
        el.style.fontSize = (12 + Math.random() * 16) + "px";
        container.appendChild(el);
        setTimeout(() => el.remove(), 4000);
      }, i * 50);
    }
  }

  startAmbient() {
    if (this.reducedMotion) return;
    this.ambientInterval = setInterval(() => {
      const r = Math.random();
      if (r < 0.33) this.spawnHeart(Math.random() * 100, 105);
      else if (r < 0.66) this.spawnSparkle(Math.random() * 100, Math.random() * 100);
      else this.spawnFlower(Math.random() * 100, 105);
    }, 2000);
  }

  stopAmbient() {
    clearInterval(this.ambientInterval);
  }

  onClickEffect(e) {
    this.spawnHeart(e.clientX / window.innerWidth * 100, e.clientY / window.innerHeight * 100);
    this.spawnSparkle(e.clientX / window.innerWidth * 100, e.clientY / window.innerHeight * 100);
  }
}
