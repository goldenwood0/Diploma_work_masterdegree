import type { CardProfile } from '../api/levelCard';
import { drawScene, scenes } from './cardScenes';

// The preview on the page and the saved PNG are the same canvas, so a friend sees exactly what the learner saw.
export const cardWidth = 1080;
export const cardHeight = 1350;
const maxPhotoBytes = 60_000;

export const avatarStyle: Record<CardProfile['avatar'], { emoji: string; label: string; color: string }> = {
  panda: { emoji: '🐼', label: 'Панда', color: '#CFE3D4' },
  dragon: { emoji: '🐲', label: 'Дракон', color: '#F6D9A8' },
  tiger: { emoji: '🐯', label: 'Тигр', color: '#FBE3B5' },
  fox: { emoji: '🦊', label: 'Лиса', color: '#F9D3C6' },
  cat: { emoji: '🐱', label: 'Кошка', color: '#DCE4F5' },
  rabbit: { emoji: '🐰', label: 'Кролик', color: '#F4D9E4' },
  monkey: { emoji: '🐵', label: 'Обезьяна', color: '#E8DBCB' },
  owl: { emoji: '🦉', label: 'Сова', color: '#D9D6EE' },
};

export type CardContent = {
  profile: CardProfile;
  heading: string;
  level: string;
  levelProgress: number;
  points: string;
  wordsLabel: string;
  courses: Array<{ name: string; level: string; words: number; total: number; totalLabel: string }>;
  footer: Array<{ label: string; value: string }>;
  date: string;
};

const green = '#164934', lime = '#D9F46F', cream = '#FFFDF9', sage = '#B9D2C0', muted = '#4F6858';
const sans = 'Manrope, "Noto Sans SC", system-ui, sans-serif';
const hanzi = '"Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif';
const emoji = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('image'));
    image.src = src;
  });
}

export async function drawLevelCard(canvas: HTMLCanvasElement, card: CardContent, isCurrent: () => boolean = () => true) {
  const everything = JSON.stringify({ ...card, profile: card.profile.nickname });
  // Web fonts load in parts by character; without the network the card falls back to system fonts.
  await Promise.all([
    ...[500, 700].map(weight => document.fonts.load(`${weight} 40px Manrope`, everything)),
    document.fonts.load('700 40px "Noto Sans SC"', `中学${card.profile.nickname}`),
  ]).catch(() => undefined);
  const photo = card.profile.photo ? await loadImage(card.profile.photo).catch(() => null) : null;
  const context = canvas.getContext('2d');
  if (!context || !isCurrent()) return;
  const ctx = context;
  canvas.width = cardWidth; canvas.height = cardHeight;

  function text(value: string, x: number, y: number, size: number, color: string, options: { weight?: number; align?: CanvasTextAlign; max?: number; font?: string } = {}) {
    const { weight = 700, align = 'left', max = Infinity, font = sans } = options;
    let fitted = size;
    ctx.font = `${weight} ${fitted}px ${font}`;
    while (ctx.measureText(value).width > max && fitted > 22) ctx.font = `${weight} ${--fitted}px ${font}`;
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }
  function panel(x: number, y: number, width: number, height: number, radius: number, color: string) {
    ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.fillStyle = color; ctx.fill();
  }

  const scene = scenes[card.profile.background];
  ctx.fillStyle = scene.base; ctx.fillRect(0, 0, cardWidth, cardHeight);
  const classic = card.profile.background === 'classic';
  // The other scenes end above the results, so the sun or the moon stands beside the nickname, not behind the level.
  const sceneHeight = classic ? 700 : 500;
  drawScene(ctx, card.profile.background, cardWidth, sceneHeight);
  if (!classic) {
    // Darker towards the text, so the nickname and the level stay readable on every scene.
    ctx.globalAlpha = 0.5; ctx.fillStyle = scene.base; ctx.fillRect(0, 0, cardWidth, sceneHeight); ctx.globalAlpha = 1;
  }

  panel(72, 64, 72, 72, 18, lime);
  text('中', 108, 118, 48, green, { align: 'center', font: hanzi });
  text('ZhPath', 164, 116, 44, cream);
  const soft = classic ? sage : cream;
  text(card.heading, 1008, 114, 32, soft, { weight: 500, align: 'right', max: 480 });

  // The ring around the avatar shows how close the next level is.
  const cx = 238, cy = 372, radius = 142;
  ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.strokeStyle = scene.line; ctx.beginPath(); ctx.arc(cx, cy, radius + 22, 0, Math.PI * 2); ctx.stroke();
  if (card.levelProgress > 0) {
    ctx.strokeStyle = lime; ctx.beginPath();
    ctx.arc(cx, cy, radius + 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, card.levelProgress)); ctx.stroke();
  }
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.clip();
  const style = avatarStyle[card.profile.avatar];
  ctx.fillStyle = style.color; ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  if (photo) ctx.drawImage(photo, cx - radius, cy - radius, radius * 2, radius * 2);
  else {
    ctx.font = `170px ${emoji}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = green;
    const box = ctx.measureText(style.emoji);
    ctx.fillText(style.emoji, cx, cy + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
  }
  ctx.restore();

  text(card.profile.nickname, 452, 318, 68, cream, { max: 556 });
  text(card.level, 452, 420, 84, lime, { max: 556 });
  text(card.points, 452, 480, 36, soft, { weight: 500, max: 556 });

  const top = 612, bottom = 1130;
  panel(48, top, 984, bottom - top, 48, cream);
  const row = (bottom - top) / card.courses.length;
  card.courses.forEach((course, index) => {
    const single = card.courses.length === 1;
    const middle = top + row * (index + 0.5) - (single ? 64 : 0);
    const big = single ? 190 : card.courses.length === 2 ? 128 : 88;
    if (index) { ctx.fillStyle = '#CDD8CB'; ctx.fillRect(96, top + row * index - 1, 888, 2); }
    text(course.name, 96, middle - 8, 48, green, { max: 470 });
    text(course.level, 96, middle + 48, 38, muted, { weight: 500, max: 470 });
    text(String(course.words), 984, middle + big * 0.22, big, green, { align: 'right', max: 400 });
    text(card.wordsLabel, 984, middle + big * 0.22 + 48, 32, muted, { weight: 500, align: 'right', max: 400 });
    // One language leaves room for the way through the whole course vocabulary.
    if (single && course.total > 0) {
      panel(96, 1010, 888, 20, 10, '#E7EEE3');
      if (course.words > 0) panel(96, 1010, Math.max(20, 888 * Math.min(1, course.words / course.total)), 20, 10, '#226447');
      text(course.totalLabel, 96, 1078, 32, muted, { weight: 500, max: 888 });
    }
  });

  card.footer.forEach((item, index) => {
    const x = 72 + index * 330;
    text(item.value, x, 1222, 54, cream, { max: 300 });
    text(item.label, x, 1270, 30, sage, { weight: 500, max: 300 });
  });
  text(card.date, 1008, 1270, 30, sage, { weight: 500, align: 'right', max: 260 });
}

export function cardFile(canvas: HTMLCanvasElement) {
  return new Promise<File>((resolve, reject) => canvas.toBlob(blob =>
    blob ? resolve(new File([blob], 'zhpath-level.png', { type: 'image/png' })) : reject(new Error('png')), 'image/png'));
}

// Square crop, re-encoded in the browser: small, and without the camera data (place, time) of the original.
export async function preparePhoto(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const side = Math.min(bitmap.width, bitmap.height), size = 320;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#ffffff'; context.fillRect(0, 0, size, size);
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  for (const quality of [0.86, 0.7, 0.5, 0.3]) {
    const url = canvas.toDataURL('image/jpeg', quality);
    if ((url.length - 'data:image/jpeg;base64,'.length) * 0.75 <= maxPhotoBytes) return url;
  }
  throw new Error('size');
}
