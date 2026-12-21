import { useEffect, useRef, useState, type Ref } from 'react';
import type { Device } from '../lib/types';

export const DEVICE_WIDTHS: Record<Device, number> = {
  desktop: 1280,
  tablet: 834,
  mobile: 390,
};

interface ScaledFrameProps {
  html: string;
  width: number;
  interactive?: boolean;
  title: string;
  sandbox?: string;
  className?: string;
  frameRef?: Ref<HTMLIFrameElement>;
  onLoad?: () => void;
  allow?: string;
}

/**
 * Renders a fixed-width website document inside an iframe and scales it down
 * to fit the available box — the same way a real browser would render the
 * chosen device width. The iframe viewport stays at full logical height so
 * scrolling inside the page works naturally.
 */
export function ScaledFrame({
  html,
  width,
  interactive = false,
  title,
  sandbox = 'allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox',
  className = '',
  frameRef,
  onLoad,
  allow,
}: ScaledFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const next = { w: el.clientWidth, h: el.clientHeight };
      setBox((prev) => (prev.w === next.w && prev.h === next.h ? prev : next));
    };
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = box.w > 0 ? Math.min(1, box.w / width) : 1;
  const frameWidth = box.w > 0 ? Math.round(width * scale) : width;
  const frameHeight = box.h > 0 ? box.h / scale : undefined;

  return (
    <div ref={containerRef} className={`scaled-frame ${interactive ? '' : 'is-static'} ${className}`}>
      <div className="scaled-frame-inner" style={{ width: box.w > 0 ? frameWidth : '100%' }}>
        <iframe
          ref={frameRef}
          title={title}
          srcDoc={html}
          sandbox={sandbox}
          allow={allow}
          tabIndex={interactive ? 0 : -1}
          onLoad={onLoad}
          style={{
            width,
            height: frameHeight ?? '100%',
            transform: `scale(${box.w > 0 ? scale : 1})`,
          }}
        />
      </div>
    </div>
  );
}
