const STYLE_PROPS = ["fill", "stroke", "stop-color", "color", "font-family", "font-size"];

// Recharts' SVG leans on CSS custom properties (var(--color-primary), etc.)
// for theme-aware colors. Those only resolve while the node is attached to
// the live document, so once it's cloned into a standalone image the vars
// would render as black. Baking in the already-resolved computed values
// keeps the exported PNG matching whatever theme was on screen.
function bakeComputedStyles(svgEl) {
  const clone = svgEl.cloneNode(true);
  const originals = [svgEl, ...svgEl.querySelectorAll("*")];
  const clones = [clone, ...clone.querySelectorAll("*")];

  originals.forEach((original, i) => {
    const computed = getComputedStyle(original);
    for (const prop of STYLE_PROPS) {
      const value = computed.getPropertyValue(prop);
      if (value) clones[i].style.setProperty(prop, value);
    }
  });

  return clone;
}

export async function downloadChartAsPng(svgEl, filename, backgroundColor) {
  if (!svgEl) return;

  const rect = svgEl.getBoundingClientRect();
  const width = Math.ceil(rect.width) || Number(svgEl.getAttribute("width")) || 600;
  const height = Math.ceil(rect.height) || Number(svgEl.getAttribute("height")) || 300;

  const clone = bakeComputedStyles(svgEl);
  clone.setAttribute("width", width);
  clone.setAttribute("height", height);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

  const svgString = new XMLSerializer().serializeToString(clone);
  const svgDataUrl = `data:image/svg+xml;charset=utf-8;base64,${btoa(unescape(encodeURIComponent(svgString)))}`;

  const image = new Image();
  const loaded = new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
  });
  image.src = svgDataUrl;
  await loaded;

  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  if (backgroundColor) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(image, 0, 0, width, height);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
