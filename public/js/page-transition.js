(() => {
  const page = document.documentElement;
  const fadeDuration = 650;

  window.addEventListener("pageshow", () => {
    page.classList.remove("is-page-leaving");
    window.requestAnimationFrame(() => page.classList.add("is-page-visible"));
  });

  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      page.classList.contains("is-page-leaving") ||
      !(event.target instanceof Element)
    ) {
      return;
    }

    const link = event.target.closest("a[href]");
    if (!link || link.target || link.hasAttribute("download")) return;

    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin) return;
    if (
      destination.pathname === window.location.pathname &&
      destination.search === window.location.search
    ) {
      return;
    }

    event.preventDefault();
    page.classList.remove("is-page-visible");
    page.classList.add("is-page-leaving");
    window.setTimeout(() => window.location.assign(destination.href), fadeDuration);
  });
})();
