(() => {
  const cards = [...document.querySelectorAll(".menu-button[data-level]")];
  if (cards.length === 0) return;

  const progressKey = "cinzas-unlocked-level";
  const pendingKey = "cinzas-pending-unlock";
  const lastLevel = cards.length - 1;
  const storedProgress = Number.parseInt(window.localStorage.getItem(progressKey) ?? "0", 10);
  let unlockedThrough = Number.isInteger(storedProgress)
    ? Math.max(0, Math.min(storedProgress, lastLevel))
    : 0;

  function setLocked(card, locked) {
    card.classList.toggle("is-locked", locked);
    if (locked) card.setAttribute("aria-disabled", "true");
    else card.removeAttribute("aria-disabled");
  }

  cards.forEach((card) => {
    const level = Number(card.dataset.level);
    setLocked(card, level > unlockedThrough);

    card.addEventListener("click", (event) => {
      if (level > unlockedThrough) {
        event.preventDefault();
        card.classList.remove("lock-hit");
        void card.offsetWidth;
        card.classList.add("lock-hit");
        window.setTimeout(() => card.classList.remove("lock-hit"), 650);
        return;
      }

      if (level === unlockedThrough && unlockedThrough < lastLevel) {
        unlockedThrough = level + 1;
        window.localStorage.setItem(progressKey, String(unlockedThrough));
        window.localStorage.setItem(pendingKey, String(unlockedThrough));
      }
    });
  });

  const pendingLevel = Number.parseInt(window.localStorage.getItem(pendingKey) ?? "-1", 10);
  const pendingCard = cards.find((card) => Number(card.dataset.level) === pendingLevel);

  if (pendingCard && pendingLevel <= unlockedThrough) {
    setLocked(pendingCard, false);
    pendingCard.classList.add("is-unlocking");
    pendingCard.addEventListener("animationend", (event) => {
      if (event.target === pendingCard.querySelector(".lock-overlay")) {
        pendingCard.classList.remove("is-unlocking");
      }
    });
  }

  window.localStorage.removeItem(pendingKey);
})();
