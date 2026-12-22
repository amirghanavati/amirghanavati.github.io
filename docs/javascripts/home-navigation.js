(() => {
  const header = document.querySelector(".kb-home-header");
  const menu = header.querySelector(".kb-home-menu");
  const toggle = header.querySelector(".kb-home-menu-toggle");
  const sections = Array.from(menu.querySelectorAll('a[href^="#"]'), (link) => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }));
  let current = sections[0];
  let framePending = false;

  function setMenuExpanded(expanded) {
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.setAttribute("aria-label", expanded ? "Close menu" : "Open menu");
  }

  toggle.hidden = false;
  toggle.addEventListener("click", () => setMenuExpanded(toggle.getAttribute("aria-expanded") === "false"));
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || toggle.getAttribute("aria-expanded") !== "true") return;

    setMenuExpanded(false);
    toggle.focus({ preventScroll: true });

    const entry = sections.find((entry) => entry.link === link);
    if (!entry || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.hash !== link.hash) window.history.pushState(null, "", link.hash);
    entry.section.scrollIntoView();
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) setMenuExpanded(false);
  });
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenuExpanded(false);
      toggle.focus({ preventScroll: true });
    }
  });
  window.matchMedia("(max-width: 720px)").addEventListener("change", () => setMenuExpanded(false));

  function highlightSection() {
    framePending = false;
    const activationLine = header.getBoundingClientRect().bottom + 24;
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    let active = sections[0];

    for (const entry of sections) {
      if (entry.section.getBoundingClientRect().top <= activationLine) active = entry;
    }

    // The last section can be too short to reach the activation line.
    if (scrollRange > 0 && window.scrollY > 0 && window.scrollY >= scrollRange - 1) {
      active = sections.at(-1);
    } else if (scrollRange <= 0) {
      active = sections.find(({ link }) => link.hash === window.location.hash) ?? active;
    }

    if (active !== current) {
      current.link.removeAttribute("aria-current");
      active.link.setAttribute("aria-current", "location");
      current = active;
    }
  }

  function scheduleHighlight() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(highlightSection);
  }

  window.addEventListener("scroll", scheduleHighlight, { passive: true });
  window.addEventListener("resize", scheduleHighlight);
  window.addEventListener("hashchange", scheduleHighlight);
  window.addEventListener("pageshow", scheduleHighlight);
  scheduleHighlight();
})();
