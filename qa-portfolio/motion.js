// Track inspected examples separately from whether a simulated retest passed.
const inspected = new Set();
all(".pin").forEach((pin, index) => {
  const hint = pin.getAttribute("aria-label");
  pin.setAttribute("aria-label", "Bug " + (index + 1) + " · " + hint);
  pin.setAttribute("aria-haspopup", "dialog");
  pin.addEventListener("click", () => {
    if (inspected.has(index)) return;
    inspected.add(index);
    pin.classList.add("seen");
    pin.setAttribute("aria-label", "Bug " + (index + 1) + " · " + hint + " · Reviewed");
    $("#bug-count").textContent = inspected.size === 3 ? "All 3 bugs explored!" : inspected.size + " of 3 bugs explored";
  });
});

// Animate only visible pieces. Content stays accessible without JS or motion.
if (!reduce.matches && "IntersectionObserver" in window) {
  const groups = [
    [".hello > *", 58], [".scene", 0], [".tools > *", 68],
    [".skill-notes > div", 95], [".chapter .script", 0], [".chapter h2", 0],
    [".lead p, .lab-intro, .flow > div:first-child > p, .farewell p", 0],
    [".workspace .boardTitle, .workspace .project", 65], [".ticket", 95], [".workspace .detail", 0],
    [".bench .intro", 0], [".bench .slip", 0], [".track > button", 85],
    [".stages > details", 72], [".bio figure", 0], [".bio p, .bio .pill", 75],
    [".lineup", 0], [".lineup button", 130], ["#memory", 0],
    [".email, .flight", 115]
  ];
  const delays = new Map();
  const play = new IntersectionObserver(entries => {
    const order = new Map();
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting) {
        // Replay the entrance only after scrolling well past it.
        if (entry.boundingClientRect.top >= innerHeight || entry.boundingClientRect.bottom <= 0)
          el.classList.remove("enter", "enter-line");
        continue;
      }
      const group = delays.get(el);
      const n = order.get(group) || 0;
      order.set(group, n+1);
      const extra = el.matches(".scene, .slip, .detail, #memory") ? 100 : 0;
      el.style.setProperty("--lag", Math.min(410, n * group[1] + extra) + "ms");
      el.classList.add(el.matches(".lineup") ? "enter-line" : "enter");
    }
  });
  for (const group of groups) {
    for (const el of all(group[0])) {
      delays.set(el, group);
      play.observe(el);
    }
  }
}
