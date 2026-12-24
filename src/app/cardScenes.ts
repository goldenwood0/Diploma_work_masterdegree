import type { CardProfile } from '../api/levelCard';

// Profile backgrounds. One function draws the banner in the profile, the small samples and the top of the card,
// so they always match and no pictures have to be downloaded or checked.
export type Background = CardProfile['background'];
type Scene = {
  label: string;
  // The bottom of the scene ends in this color: the card continues with it.
  base: string;
  // Lines and the empty part of the level ring on the card.
  line: string;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
};

// The same picture every time: "random" places come from a fixed sequence.
function sequence(seed: number) {
  let state = seed;
  return () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
}
function sky(ctx: CanvasRenderingContext2D, w: number, h: number, stops: string[]) {
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach((color, index) => gradient.addColorStop(index / (stops.length - 1), color));
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
}
function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color); gradient.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  ctx.fillStyle = gradient; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// Hills from summed waves; "sharp" folds them into mountain peaks.
function ridge(ctx: CanvasRenderingContext2D, w: number, h: number, top: number, size: number, seed: number, color: string, sharp = false) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, h);
  for (let x = 0; x <= w + 4; x += 4) {
    const at = x / h;
    const wave = sharp
      ? 1 - Math.abs(Math.sin(at * 1.7 + seed)) * 0.75 - Math.abs(Math.sin(at * 5.3 + seed * 2)) * 0.18 - Math.abs(Math.sin(at * 13 + seed)) * 0.07
      : 0.5 + Math.sin(at * 1.5 + seed) * 0.35 + Math.sin(at * 3.7 + seed * 3) * 0.15;
    ctx.lineTo(x, h * (top - size * wave));
  }
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
}
function blossom(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number, petal: string, heart: string) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    ctx.rotate(Math.PI * 2 / 5);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.62, -r * 0.4, -r * 0.42, -r * 1.05, 0, -r * 0.84);
    ctx.bezierCurveTo(r * 0.42, -r * 1.05, r * 0.62, -r * 0.4, 0, 0); ctx.fill();
  }
  ctx.restore();
  disc(ctx, x, y, r * 0.2, heart);
}

// On the card the nickname and the level stand in the middle: there the sun, the moon and the yurt move aside.
const narrow = (w: number, h: number) => w < h * 2.4;

export const scenes: Record<Background, Scene> = {
  classic: { label: 'Классический', base: '#164934', line: '#2F6A50', draw(ctx, w, h) {
    ctx.fillStyle = '#164934'; ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = 0.06; ctx.fillStyle = '#FFFDF9'; ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
    // 学 means "to learn" in both Chinese and Japanese.
    ctx.font = `700 ${h * 1.25}px "Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif`;
    ctx.fillText('学', w + h * 0.06, h * 0.54);
    ctx.restore();
  } },
  dawn: { label: 'Рассвет в горах', base: '#2A1B33', line: '#6B4560', draw(ctx, w, h) {
    sky(ctx, w, h, ['#2C2145', '#6A3153', '#A34B4B', '#B9674A']);
    glow(ctx, w * 0.76, h * 0.5, h * 0.62, 'rgba(255, 196, 120, .5)');
    disc(ctx, w * 0.76, h * 0.5, h * 0.15, '#FFD9A0');
    ridge(ctx, w, h, 0.86, 0.46, 0.7, '#7A3B55', true);
    ridge(ctx, w, h, 0.98, 0.42, 2.2, '#51294A', true);
    ridge(ctx, w, h, 1.02, 0.24, 4.4, '#2A1B33', true);
  } },
  night: { label: 'Лунная ночь', base: '#0E1A33', line: '#34486F', draw(ctx, w, h) {
    sky(ctx, w, h, ['#0B1530', '#16274E', '#28406F']);
    const next = sequence(41);
    for (let i = 0; i < w / h * 46; i++) disc(ctx, next() * w, next() * h * 0.7, h * (0.0022 + next() * 0.0038), `rgba(255, 253, 240, ${0.35 + next() * 0.6})`);
    const y = h * (narrow(w, h) ? 0.44 : 0.3);
    glow(ctx, w * 0.8, y, h * 0.46, 'rgba(214, 226, 255, .34)');
    disc(ctx, w * 0.8, y, h * 0.13, '#F4F1DC');
    disc(ctx, w * 0.8 - h * 0.04, y - h * 0.03, h * 0.026, '#DEDAC0'); disc(ctx, w * 0.8 + h * 0.05, y + h * 0.04, h * 0.035, '#DEDAC0');
    ridge(ctx, w, h, 0.92, 0.3, 1.1, '#1A2D55');
    ridge(ctx, w, h, 1, 0.24, 3.6, '#0E1A33');
  } },
  sakura: { label: 'Сакура', base: '#3A1F35', line: '#75475F', draw(ctx, w, h) {
    sky(ctx, w, h, ['#4B2946', '#6C3A57', '#3A1F35']);
    ctx.strokeStyle = '#24121F'; ctx.lineCap = 'round';
    const branch = (points: number[], width: number) => {
      ctx.lineWidth = h * width; ctx.beginPath(); ctx.moveTo(w - points[0] * h, points[1] * h);
      ctx.quadraticCurveTo(w - points[2] * h, points[3] * h, w - points[4] * h, points[5] * h); ctx.stroke();
    };
    branch([-0.05, 0.06, 0.5, 0.12, 1.1, 0.42], 0.036); branch([0.5, 0.17, 0.75, 0.08, 1.05, 0.12], 0.016); branch([0.3, 0.12, 0.42, 0.4, 0.38, 0.62], 0.018); branch([0.72, 0.24, 0.8, 0.42, 0.98, 0.6], 0.012);
    const next = sequence(17);
    const flowers = [[0.08, 0.1], [0.22, 0.17], [0.36, 0.06], [0.44, 0.24], [0.4, 0.42], [0.33, 0.55], [0.44, 0.64], [0.58, 0.2], [0.68, 0.1], [0.7, 0.32], [0.84, 0.44], [0.98, 0.62], [0.86, 0.08], [1.04, 0.14], [0.9, 0.3], [1.1, 0.42], [0.1, 0.27]];
    for (const [x, y] of flowers) blossom(ctx, w - x * h, y * h, h * (0.05 + next() * 0.03), next() * 6, next() > 0.5 ? '#F6C3D3' : '#EBA3BC', '#A8425F');
    for (let i = 0; i < w / h * 12; i++) {
      ctx.save(); ctx.translate(next() * w, h * (0.1 + next() * 0.85)); ctx.rotate(next() * 6); ctx.fillStyle = `rgba(246, 195, 211, ${0.3 + next() * 0.4})`;
      ctx.beginPath(); ctx.ellipse(0, 0, h * 0.016, h * 0.009, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  } },
  waves: { label: 'Волны', base: '#0D3445', line: '#2C6278', draw(ctx, w, h) {
    ctx.fillStyle = '#0D3445'; ctx.fillRect(0, 0, w, h);
    // Seigaiha, the traditional pattern of overlapping waves.
    const r = h * 0.17;
    for (let row = 0; row * r * 0.5 < h + r; row++) for (let x = (row % 2) * r; x < w + r; x += r * 2) {
      const y = row * r * 0.5;
      ['#1F6073', '#0D3445', '#2A7484', '#0D3445', '#3B8C95', '#0D3445'].forEach((color, ring) => disc(ctx, x, y, r * (1 - ring * 0.165), color));
    }
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, 'rgba(13, 52, 69, .1)'); shade.addColorStop(0.45, 'rgba(13, 52, 69, .35)'); shade.addColorStop(1, '#0D3445');
    ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
  } },
  lanterns: { label: 'Фонарики', base: '#2B0F16', line: '#6E2C32', draw(ctx, w, h) {
    sky(ctx, w, h, ['#1D0B14', '#43151E', '#2B0F16']);
    const lantern = (x: number, y: number, s: number) => {
      ctx.strokeStyle = '#8A5A35'; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - s * 0.5); ctx.stroke();
      glow(ctx, x, y, s * 1.7, 'rgba(255, 130, 60, .42)');
      const body = ctx.createRadialGradient(x, y, s * 0.05, x, y, s * 0.62);
      body.addColorStop(0, '#FFB65C'); body.addColorStop(0.55, '#E2492F'); body.addColorStop(1, '#A9231F');
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(x, y, s * 0.56, s * 0.44, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(110, 18, 18, .5)'; ctx.lineWidth = s * 0.018;
      for (const rib of [0.2, 0.4]) { ctx.beginPath(); ctx.ellipse(x, y, s * rib, s * 0.44, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#E0AE55'; ctx.fillRect(x - s * 0.2, y - s * 0.5, s * 0.4, s * 0.08); ctx.fillRect(x - s * 0.2, y + s * 0.42, s * 0.4, s * 0.08);
      ctx.strokeStyle = '#E0AE55'; ctx.lineWidth = s * 0.025;
      for (const dx of [-0.07, 0, 0.07]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y + s * 0.5); ctx.lineTo(x + dx * s, y + s * 0.8); ctx.stroke(); }
    };
    for (const [x, y, s] of [[1.5, 0.16, 0.12], [1.16, 0.3, 0.17], [0.82, 0.17, 0.15], [0.5, 0.42, 0.28], [0.16, 0.24, 0.2]]) lantern(w - x * h, y * h, s * h);
    if (w > h * 2) for (const [x, y, s] of [[0.2, 0.2, 0.14], [0.55, 0.32, 0.11], [0.95, 0.14, 0.12]]) lantern(x * h, y * h, s * h);
  } },
  bamboo: { label: 'Бамбук', base: '#12331F', line: '#3A6A45', draw(ctx, w, h) {
    sky(ctx, w, h, ['#3C6B42', '#23502F', '#12331F']);
    glow(ctx, w * 0.66, h * 0.05, h * 0.9, 'rgba(226, 240, 160, .26)');
    const next = sequence(97);
    const leaf = (x: number, y: number, size: number, turn: number, color: string) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(size * 0.4, -size * 0.13, size, 0); ctx.quadraticCurveTo(size * 0.4, size * 0.13, 0, 0); ctx.fill(); ctx.restore();
    };
    for (const [layer, dark, light, width] of [[0, '#2F5E39', '#376A41', 0.026], [1, '#568B4B', '#6BA257', 0.046]] as const)
      for (let x = (layer ? 0.2 : 0.05) * h; x < w; x += h * (layer ? 0.36 : 0.2) * (0.7 + next() * 0.7)) {
        const size = h * width * (0.8 + next() * 0.4), step = h * (0.2 + next() * 0.08);
        for (let y = -next() * step; y < h; y += step) {
          ctx.fillStyle = dark; ctx.fillRect(x - size / 2, y, size, step - h * 0.007);
          ctx.fillStyle = light; ctx.fillRect(x - size / 2, y, size * 0.35, step - h * 0.007);
          if (layer && next() > 0.45) for (let i = 0; i < 3; i++) leaf(x, y, h * (0.12 + next() * 0.06), (next() > 0.5 ? 0.35 : 2.4) + i * 0.3, i % 2 ? '#7DB061' : '#4E8547');
        }
      }
    const shade = ctx.createLinearGradient(0, h * 0.4, 0, h);
    shade.addColorStop(0, 'rgba(18, 51, 31, 0)'); shade.addColorStop(1, '#12331F');
    ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
  } },
  steppe: { label: 'Степь', base: '#23301F', line: '#56683F', draw(ctx, w, h) {
    sky(ctx, w, h, ['#154059', '#2F6E7F', '#A98A55', '#C59A4F']);
    const sun = w * (narrow(w, h) ? 0.84 : 0.7);
    glow(ctx, sun, h * 0.62, h * 0.6, 'rgba(255, 224, 150, .5)');
    disc(ctx, sun, h * (narrow(w, h) ? 0.52 : 0.6), h * 0.12, '#FFE7B0');
    ridge(ctx, w, h, 0.82, 0.2, 0.4, '#7D7A45');
    ridge(ctx, w, h, 0.92, 0.18, 2.6, '#4F5D35');
    const x = w - h * (narrow(w, h) ? 0.24 : 0.42), y = h * 0.86, s = h * 0.15;
    ctx.fillStyle = '#F0E4CB'; ctx.fillRect(x - s, y - s * 0.62, s * 2, s * 0.66);
    ctx.fillStyle = '#DCC9A3'; ctx.beginPath(); ctx.moveTo(x - s * 1.08, y - s * 0.6); ctx.quadraticCurveTo(x - s * 0.7, y - s * 1.22, x - s * 0.2, y - s * 1.3); ctx.lineTo(x + s * 0.2, y - s * 1.3); ctx.quadraticCurveTo(x + s * 0.7, y - s * 1.22, x + s * 1.08, y - s * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9C3B2C'; ctx.fillRect(x - s, y - s * 0.62, s * 2, s * 0.12); ctx.fillRect(x - s * 0.22, y - s * 0.46, s * 0.44, s * 0.5);
    ctx.strokeStyle = '#23301F'; ctx.lineWidth = h * 0.007; ctx.lineCap = 'round';
    for (const [bx, by, b] of [[1.25, 0.24, 0.05], [1.05, 0.15, 0.035]]) { ctx.beginPath(); ctx.moveTo(w - (bx + b) * h, (by - b * 0.35) * h); ctx.quadraticCurveTo(w - (bx + b * 0.4) * h, (by - b * 0.6) * h, w - bx * h, by * h); ctx.quadraticCurveTo(w - (bx - b * 0.4) * h, (by - b * 0.6) * h, w - (bx - b) * h, (by - b * 0.35) * h); ctx.stroke(); }
    ridge(ctx, w, h, 1, 0.13, 5.2, '#23301F');
  } },
};

export function drawScene(ctx: CanvasRenderingContext2D, background: Background, w: number, h: number) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  scenes[background].draw(ctx, w, h);
  ctx.restore();
}
