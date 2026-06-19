'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function stop() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }

  function start() {
    stop();
    if (hideTimerRef.current) { clearTimeout(hideTimerRef.current); hideTimerRef.current = null; }
    setVisible(true);
    setProgress(8);
    timerRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 90) return p;
        const inc = p < 30 ? 6 : p < 60 ? 3 : p < 80 ? 1.5 : 0.5;
        return Math.min(90, p + inc);
      });
    }, 180);
  }

  function finish() {
    stop();
    setProgress(100);
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 280);
  }

  useEffect(() => {
    function isInternalNav(target: EventTarget | null) {
      let el = target as HTMLElement | null;
      while (el && el.tagName !== 'A') el = el.parentElement;
      if (!el) return false;
      const a = el as HTMLAnchorElement;
      if (a.target && a.target !== '_self') return false;
      if (a.hasAttribute('download')) return false;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return false;
      try {
        const url = new URL(a.href, window.location.href);
        if (url.origin !== window.location.origin) return false;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return false;
        return true;
      } catch { return false; }
    }
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (isInternalNav(e.target)) start();
    }
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true } as any);
  }, []);

  useEffect(() => {
    finish();
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  if (!visible) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100] h-[3px] w-full overflow-hidden"
    >
      <div
        className="h-full bg-gradient-to-r from-[hsl(var(--brand-4))] via-primary to-[hsl(var(--brand-6))] shadow-[0_0_8px_hsl(var(--brand-5)/0.7)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
