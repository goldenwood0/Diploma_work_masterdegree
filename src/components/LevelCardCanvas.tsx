import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { cardHeight, cardWidth, drawLevelCard, type CardContent } from '../app/levelCardImage';

const LevelCardCanvas = forwardRef<HTMLCanvasElement, { content: CardContent }>(function LevelCardCanvas({ content }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useImperativeHandle(ref, () => canvas.current!, []);
  useEffect(() => {
    if (!canvas.current) return;
    let current = true;
    void drawLevelCard(canvas.current, content, () => current);
    return () => { current = false; };
  }, [content]);
  return <canvas ref={canvas} width={cardWidth} height={cardHeight} role="img" className="w-full rounded-2xl"
    aria-label={[content.profile.nickname, content.level, content.points, ...content.courses.map(c => `${c.name}, ${c.level}, ${content.wordsLabel}: ${c.words}`), ...content.footer.map(f => `${f.label}: ${f.value}`)].join('. ')} />;
});
export default LevelCardCanvas;
