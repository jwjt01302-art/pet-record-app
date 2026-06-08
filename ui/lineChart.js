/**
 * Render a pure-SVG line chart into `container`.
 * @param {HTMLElement} container
 * @param {{ points: Array<{x:string, y:number}>, yLabel?: string, color?: string }} opts
 */
export function renderLineChart(container, { points, yLabel = '', color = 'var(--accent)' }) {
  if (!points || points.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:var(--text-3);padding:var(--space-6)">尚無資料</p>';
    return;
  }

  const W = 320, H = 180;
  const PAD = { top: 16, right: 16, bottom: 36, left: 46 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const yValues = points.map(p => p.y);
  const yMin    = Math.min(...yValues);
  const yMax    = Math.max(...yValues);
  const yRange  = yMax - yMin || 1;
  const yPad    = yRange * 0.15;

  const effectiveMin = yMin - yPad;
  const effectiveMax = yMax + yPad;
  const effectiveRange = effectiveMax - effectiveMin;

  const xScale = (i) => PAD.left + (i / Math.max(points.length - 1, 1)) * innerW;
  const yScale = (v)  => PAD.top  + (1 - (v - effectiveMin) / effectiveRange) * innerH;

  // Unique gradient ID to avoid collisions when multiple charts are on the page
  const gradId = 'lc-grad-' + Math.random().toString(36).slice(2, 8);

  // Polyline path
  const linePoints = points.map((p, i) => `${xScale(i)},${yScale(p.y)}`).join(' ');

  // Area fill
  const firstX = xScale(0), lastX = xScale(points.length - 1);
  const baseY  = PAD.top + innerH;
  const areaPoints = `${firstX},${baseY} ${linePoints} ${lastX},${baseY}`;

  // Y axis ticks
  const TICK_COUNT = 4;
  const yTicks = Array.from({ length: TICK_COUNT + 1 }, (_, i) => {
    const v = effectiveMin + (effectiveRange * i / TICK_COUNT);
    const y = yScale(v);
    const label = yLabel === 'kg' ? v.toFixed(1) : Math.round(v);
    return `
      <line x1="${PAD.left}" y1="${y}" x2="${W - PAD.right}" y2="${y}" class="chart-grid"/>
      <text x="${PAD.left - 6}" y="${y + 4}" class="chart-label" text-anchor="end">${label}</text>
    `;
  }).join('');

  // X axis labels (show first, last, and evenly spaced)
  const step = Math.max(1, Math.ceil(points.length / 5));
  const xLabels = points.map((p, i) => {
    if (i !== 0 && i !== points.length - 1 && i % step !== 0) return '';
    const label = String(p.x).slice(5); // Show MM-DD from YYYY-MM-DD
    return `<text x="${xScale(i)}" y="${H - 6}" class="chart-label" text-anchor="middle">${label}</text>`;
  }).join('');

  // Data point circles
  const circles = points.map((p, i) =>
    `<circle cx="${xScale(i)}" cy="${yScale(p.y)}" r="4" fill="${color}" stroke="var(--surface)" stroke-width="2"/>`
  ).join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" class="line-chart" role="img" aria-label="趨勢圖${yLabel ? ' (' + yLabel + ')' : ''}">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g class="chart-axes">
        <line x1="${PAD.left}" y1="${PAD.top}" x2="${PAD.left}" y2="${PAD.top + innerH}"
              stroke="var(--border)" stroke-width="1"/>
      </g>
      ${yTicks}
      <polygon points="${areaPoints}" fill="url(#${gradId})" opacity="0.7"/>
      <polyline points="${linePoints}" fill="none" stroke="${color}"
                stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${circles}
      ${xLabels}
    </svg>
  `;
}
