(() => {
  const tabs = [...document.querySelectorAll('.wiki-tab[role="tab"]')];
  if (tabs.length === 0) return;

  const panels = tabs.map((tab) => {
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    if (!panel) throw new Error(`Missing tab panel for ${tab.id}.`);
    return panel;
  });

  function activateTab(activeTab, moveFocus = false) {
    tabs.forEach((tab, index) => {
      const selected = tab === activeTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[index].hidden = !selected;
    });

    if (moveFocus) activeTab.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;

      event.preventDefault();
      activateTab(tabs[nextIndex], true);
    });
  });
})();
