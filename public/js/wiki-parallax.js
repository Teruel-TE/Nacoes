(() => {
  const cover = document.querySelector(".wiki-cover");
  const image = cover?.querySelector("img");
  if (!(cover instanceof HTMLElement) || !(image instanceof HTMLImageElement)) return;

  const maxOffset = 24;
  let frameRequested = false;

  function updateParallax() {
    frameRequested = false;
    const bounds = cover.getBoundingClientRect();
    const viewportHeight = window.innerHeight;

    if (bounds.bottom < 0 || bounds.top > viewportHeight) return;

    const centerDistance = viewportHeight / 2 - (bounds.top + bounds.height / 2);
    const progress = centerDistance / (viewportHeight + bounds.height);
    const offset = Math.max(-1, Math.min(1, progress)) * maxOffset;
    image.style.setProperty("--parallax-offset", `${offset.toFixed(2)}px`);
  }

  function scheduleParallaxUpdate() {
    if (frameRequested) return;
    frameRequested = true;
    window.requestAnimationFrame(updateParallax);
  }

  function cleanupParallax() {
    window.removeEventListener("scroll", scheduleParallaxUpdate);
    window.removeEventListener("resize", scheduleParallaxUpdate);
  }

  window.addEventListener("scroll", scheduleParallaxUpdate, { passive: true });
  window.addEventListener("resize", scheduleParallaxUpdate);
  document.addEventListener("page-content:before-change", cleanupParallax, { once: true });
  scheduleParallaxUpdate();
})();
