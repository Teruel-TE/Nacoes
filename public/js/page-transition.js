(() => {
  const contentFadeDuration = 260;
  const backgroundFadeDuration = 1100;
  const contentRevealDuration = 380;
  const pageScripts = new Set(["menu.js", "wiki-topics.js", "wiki-parallax.js"]);
  let isNavigating = false;
  let queuedNavigation = null;

  if (["localhost", "127.0.0.1", "::1"].includes(window.location.hostname)) {
    const liveReload = new EventSource("/__livereload");
    liveReload.addEventListener("message", () => window.location.reload());
  }

  function wait(duration) {
    return new Promise((resolve) => window.setTimeout(resolve, duration));
  }

  function updateMeta(documentToCopy, name) {
    const nextMeta = documentToCopy.head.querySelector(`meta[name="${name}"]`);
    const currentMeta = document.head.querySelector(`meta[name="${name}"]`);

    if (!nextMeta) {
      currentMeta?.remove();
      return;
    }

    const meta = currentMeta || document.createElement("meta");
    meta.name = name;
    meta.content = nextMeta.content;
    if (!currentMeta) document.head.append(meta);
  }

  function loadPageScripts(pageDocument, baseUrl) {
    const sources = [...pageDocument.querySelectorAll("script[src]")]
      .map((script) => new URL(script.getAttribute("src"), baseUrl))
      .filter((source) => pageScripts.has(source.pathname.split("/").pop()));

    return Promise.all(sources.map((source) => new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = source.href;
      script.addEventListener("load", () => {
        script.remove();
        resolve();
      }, { once: true });
      script.addEventListener("error", () => {
        script.remove();
        reject(new Error(`Could not load page script: ${source.href}`));
      }, { once: true });
      document.body.append(script);
    })));
  }

  async function replacePage(destination, pushHistory) {
    const responsePromise = fetch(destination.href, {
      headers: { Accept: "text/html" }
    });

    document.body.classList.add("is-page-transitioning");

    try {
      const [response] = await Promise.all([
        responsePromise,
        wait(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : contentFadeDuration)
      ]);
      if (!response.ok) throw new Error(`Page request failed with status ${response.status}.`);

      const pageDocument = new DOMParser().parseFromString(await response.text(), "text/html");
      const nextContent = pageDocument.body.querySelector(".menu, .wiki-shell");
      if (!nextContent) throw new Error(`No page content found at ${response.url}.`);

      const finalUrl = new URL(response.url);
      if (finalUrl.origin !== window.location.origin) {
        throw new Error(`Page redirected to another origin: ${finalUrl.origin}.`);
      }

      if (pushHistory) window.history.pushState({}, "", finalUrl.href);

      document.dispatchEvent(new Event("page-content:before-change"));
      document.querySelector(".menu, .wiki-shell")?.remove();

      document.body.className = pageDocument.body.className;
      document.body.classList.add("is-page-transitioning");
      document.body.append(nextContent);
      document.documentElement.lang = pageDocument.documentElement.lang || "pt-BR";
      document.title = pageDocument.title;
      updateMeta(pageDocument, "description");
      updateMeta(pageDocument, "theme-color");
      window.scrollTo(0, 0);

      await Promise.all([
        wait(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : backgroundFadeDuration),
        loadPageScripts(pageDocument, finalUrl)
      ]);

      window.requestAnimationFrame(() => document.body.classList.remove("is-page-transitioning"));
      await wait(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : contentRevealDuration);
    } catch (error) {
      document.body.classList.remove("is-page-transitioning");
      console.error("Could not complete the page transition; loading the destination normally.", error);
      if (pushHistory) window.location.assign(destination.href);
      else window.location.reload();
    }
  }

  function navigate(destination, pushHistory) {
    if (isNavigating) {
      queuedNavigation = { destination, pushHistory };
      return;
    }

    isNavigating = true;
    void replacePage(destination, pushHistory).finally(() => {
      isNavigating = false;
      const queued = queuedNavigation;
      queuedNavigation = null;
      if (queued) navigate(queued.destination, queued.pushHistory);
    });
  }

  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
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
    if (!isNavigating) navigate(destination, true);
  });

  window.addEventListener("popstate", () => {
    navigate(new URL(window.location.href), false);
  });
})();
