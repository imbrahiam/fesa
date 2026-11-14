import { useEffect } from 'react';

/**
 * Rubber-band scrolling shows the root canvas. Towards the end of the page the canvas takes the
 * footer's colour, so pulling past the end stretches the footer; towards the start it keeps the
 * page surface, so pulling down at the top stretches the header. On a page too short to scroll,
 * the direction of the last gesture decides. Only the colour changes: overscroll itself, and with
 * it pull-to-refresh, is left alone.
 */
export function CanvasTone() {
  useEffect(() => {
    const root = document.documentElement;
    let towardsEnd = false;
    let touchY = 0;

    const update = () => {
      const reach = root.scrollHeight - window.innerHeight;
      const atEnd = reach > 1 ? window.scrollY > reach / 2 : towardsEnd;
      if (atEnd) root.dataset.canvas = 'end';
      else delete root.dataset.canvas;
    };
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY === 0) return;
      towardsEnd = event.deltaY > 0;
      update();
    };
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;
      if (y === touchY) return;
      // A finger moving up pulls the page towards its end.
      towardsEnd = y < touchY;
      touchY = y;
      update();
    };

    update();
    const passive = { passive: true } as const;
    window.addEventListener('scroll', update, passive);
    window.addEventListener('resize', update);
    window.addEventListener('wheel', onWheel, passive);
    window.addEventListener('touchstart', onTouchStart, passive);
    window.addEventListener('touchmove', onTouchMove, passive);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      delete root.dataset.canvas;
    };
  }, []);
  return null;
}
