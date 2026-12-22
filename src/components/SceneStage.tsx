import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/** A drawing on a fixed canvas, scaled as ONE object to fit the room the slide leaves.
 *  Inside it the type tiers are fixed (`.scene-stage__canvas` in tokens.css: 80 / 32 / 24 canvas px)
 *  instead of following the viewport, so a scene that places things by coordinates looks the
 *  same on every screen. Use it for diagrams and scenes, not for text slides. */
export function SceneStage({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) setScale(Math.min(el.clientWidth / width, el.clientHeight / height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, height]);
  return (
    <div className="scene-stage" ref={host}>
      <div className="scene-stage__canvas" style={{ width, height, transform: `translate(-50%, -50%) scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
