import { useEffect, useRef } from 'react';
import { drawScene, type Background } from '../app/cardScenes';

export default function ProfileBackground({ background, width = 1536, height = 512, className = '' }: { background: Background; width?: number; height?: number; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let current = true;
    const draw = () => {
      const context = canvas.current?.getContext('2d');
      if (context && current) drawScene(context, background, width, height);
    };
    draw();
    // The character on the classic background needs its web font.
    if (background === 'classic') void document.fonts.load('700 40px "Noto Sans SC"', '学').then(draw, () => undefined);
    return () => { current = false; };
  }, [background, width, height]);
  return <canvas ref={canvas} width={width} height={height} aria-hidden="true" className={`block object-cover ${className}`} />;
}
