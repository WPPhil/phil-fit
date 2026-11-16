/* =========================================================
   charts.js – kleine SVG-Diagramme ohne Bibliothek
   ========================================================= */

/**
 * Liniendiagramm
 * @param {Array} series [{ name, color, points:[{x:'Label', y:Zahl}] }]
 * @param {object} o     { height, min, max, unit }
 */
export function lineChart(series, o = {}) {
  const W = 340, H = o.height || 170, L = 34, R = 10, T = 12, B = 26;
  const all = series.flatMap(s => s.points.map(p => p.y)).filter(v => v != null && !isNaN(v));
  if (!all.length) return '<p class="muted center">Noch keine Daten.</p>';
  let min = o.min != null ? o.min : Math.min(...all);
  let max = o.max != null ? o.max : Math.max(...all);
  if (min === max) { min -= 1; max += 1; }
  const labels = series[0].points.map(p => p.x);
  const n = Math.max(...series.map(s => s.points.length));
  const xs = i => L + (n <= 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1));
  const ys = v => T + (1 - (v - min) / (max - min)) * (H - T - B);
  let grid = '';
  for (let i = 0; i <= 3; i++) {
    const v = min + (max - min) * i / 3; const y = ys(v);
    grid += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" class="grid"/><text x="${L - 4}" y="${y + 3}" class="axis" text-anchor="end">${Math.round(v * 10) / 10}</text>`;
  }
  const step = Math.ceil(labels.length / 5);
  labels.forEach((l, i) => { if (i % step === 0 || i === labels.length - 1) grid += `<text x="${xs(i)}" y="${H - 8}" class="axis" text-anchor="middle">${l}</text>`; });
  const lines = series.map(s => {
    const pts = s.points.map((p, i) => p.y == null ? null : `${xs(i)},${ys(p.y)}`).filter(Boolean);
    const dots = s.points.map((p, i) => p.y == null ? '' : `<circle cx="${xs(i)}" cy="${ys(p.y)}" r="3" fill="${s.color}"/>`).join('');
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${dots}`;
  }).join('');
  const legend = series.length > 1 ? `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('')}</div>` : '';
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">${grid}${lines}</svg>${legend}`;
}

/** Balkendiagramm (eine Reihe) */
export function barChart(points, o = {}) {
  const W = 340, H = o.height || 160, L = 30, R = 6, T = 10, B = 26;
  if (!points.length) return '<p class="muted center">Noch keine Daten.</p>';
  const max = Math.max(1, ...points.map(p => p.y));
  const bw = (W - L - R) / points.length;
  const step = Math.ceil(points.length / 6);
  const bars = points.map((p, i) => {
    const h = (p.y / max) * (H - T - B);
    const x = L + i * bw + bw * 0.15;
    const lab = (i % step === 0) ? `<text x="${x + bw * 0.35}" y="${H - 8}" class="axis" text-anchor="middle">${p.x}</text>` : '';
    return `<rect x="${x}" y="${H - B - h}" width="${bw * 0.7}" height="${h}" rx="3" fill="var(--accent)"/>${lab}`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart"><line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" class="grid"/><text x="${L - 4}" y="${T + 6}" class="axis" text-anchor="end">${max}</text>${bars}</svg>`;
}
