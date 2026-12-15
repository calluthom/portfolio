(() => {
  const canvas = document.querySelector(".dots");
  const ctx = canvas.getContext("2d");

  const LINK = 70; // max px between two dots for a line
  const RADIUS = 300; // lines only draw this close to the pointer
  const SPEED = 0.25;
  // Share of dots per colour; the rest use --dot.
  const PALETTE = [
    ["--accent", 0.14],
    ["--yellow", 0.13],
    ["--purple", 0.13],
  ];

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  // Touch screens never get a hover position, so show dots evenly instead.
  const noHover = matchMedia("(hover: none)");
  const pointer = { x: -1e4, y: -1e4 };
  let w, h, fade, cols, rows, dots, grid, colors, seededWidth;

  function readColors() {
    const style = getComputedStyle(document.documentElement);
    const read = (name) => style.getPropertyValue(name).trim();
    colors = { dot: read("--dot"), fills: [read("--dot"), ...PALETTE.map(([name]) => read(name))] };
  }

  // Index into colors.fills; 0 is the default --dot.
  function pickFill() {
    let roll = Math.random();
    for (let i = 0; i < PALETTE.length; i++) {
      roll -= PALETTE[i][1];
      if (roll < 0) return i + 1;
    }
    return 0;
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    fade = Math.max(w, h) * 0.6;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.ceil(w / LINK);
    rows = Math.ceil(h / LINK);
    grid = Array.from({ length: cols * rows }, () => []);
  }

  function seed() {
    seededWidth = w;
    // Density by area, capped so very large monitors stay cheap.
    const count = Math.min(5000, Math.round((w * h) / 1100));
    dots = Array.from({ length: count }, (_, i) => ({
      i,
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 2 * SPEED,
      vy: (Math.random() - 0.5) * 2 * SPEED,
      r: 0.5 + Math.random() * 1.2,
      fill: pickFill(),
      pd: 0,
    }));
  }

  function step() {
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx = -d.vx;
      if (d.y < 0 || d.y > h) d.vy = -d.vy;
    }
  }

  function cellOf(d) {
    const cx = Math.min(cols - 1, Math.max(0, Math.floor(d.x / LINK)));
    const cy = Math.min(rows - 1, Math.max(0, Math.floor(d.y / LINK)));
    return [cx, cy];
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const cell of grid) cell.length = 0;

    for (const d of dots) {
      d.pd = Math.hypot(d.x - pointer.x, d.y - pointer.y);
      const [cx, cy] = cellOf(d);
      grid[cy * cols + cx].push(d);

      // Every dot keeps a visible baseline; the pointer brightens the ones near it.
      ctx.globalAlpha = noHover.matches ? 0.9 : 0.7 + 0.3 * Math.max(0, 1 - d.pd / fade);
      ctx.fillStyle = colors.fills[d.fill];
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = colors.dot;
    ctx.lineWidth = 0.5;

    for (const a of dots) {
      if (a.pd > RADIUS) continue;
      ctx.globalAlpha = Math.min(1, 1.3 * (1 - a.pd / RADIUS));
      ctx.beginPath();

      // The pointer acts as one more node in the network.
      if (a.pd < LINK * 1.4) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(pointer.x, pointer.y);
      }

      const [cx, cy] = cellOf(a);
      for (let y = Math.max(0, cy - 1); y <= Math.min(rows - 1, cy + 1); y++) {
        for (let x = Math.max(0, cx - 1); x <= Math.min(cols - 1, cx + 1); x++) {
          for (const b of grid[y * cols + x]) {
            // Draw each pair once: skip if b will draw it from its own turn.
            if (b === a || (b.pd <= RADIUS && b.i < a.i)) continue;
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            if (dx * dx + dy * dy < LINK * LINK) {
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
            }
          }
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    // Skip the work once the hero has scrolled out of view.
    if (scrollY < h) {
      step();
      draw();
    }
    requestAnimationFrame(loop);
  }

  // The canvas scrolls with the page, so map the viewport pointer into page space.
  let client = null;
  function syncPointer() {
    if (!client) return;
    pointer.x = client.x;
    pointer.y = client.y + scrollY;
    if (reducedMotion.matches) draw();
  }

  addEventListener(
    "pointermove",
    (e) => {
      // Touch only reports a position until the scroll starts, so lines would flash.
      if (e.pointerType !== "mouse") return;
      client = { x: e.clientX, y: e.clientY };
      syncPointer();
    },
    { passive: true },
  );

  addEventListener("scroll", syncPointer, { passive: true });

  document.addEventListener("pointerout", (e) => {
    if (e.relatedTarget) return;
    client = null;
    pointer.x = pointer.y = -1e4;
    if (reducedMotion.matches) draw();
  });

  let resizeTimer;
  addEventListener("resize", () => {
    // Resize the bitmap right away, or CSS stretches the old one until the debounce fires.
    resize();
    draw();
    clearTimeout(resizeTimer);
    // Mobile URL bars change the height while scrolling; only reshuffle on width changes.
    resizeTimer = setTimeout(() => {
      if (w === seededWidth) return;
      seed();
      draw();
    }, 150);
  });

  readColors();
  resize();
  seed();
  // Reduced motion: no drift, the network still follows the pointer.
  if (reducedMotion.matches) draw();
  else requestAnimationFrame(loop);
})();
