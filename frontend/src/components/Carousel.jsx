import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "../styles/Carousel.css";

/* Horizontally scrolling row with manual navigation:
   previous / next arrows, clickable dots, swipe / trackpad scrolling and
   keyboard arrow keys. Every direct child becomes one slide. */
export default function Carousel({
  children,
  label = "items",
  trackClassName = "",
  className = "",
}) {
  const trackRef = useRef(null);
  const frame = useRef(0);
  const [nav, setNav] = useState({ canPrev: false, canNext: false, pages: 1, page: 0 });

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    let next;
    if (max <= 2) {
      next = { canPrev: false, canNext: false, pages: 1, page: 0 };
    } else {
      const pages = Math.max(2, Math.ceil(el.scrollWidth / el.clientWidth - 0.05));
      const page = Math.min(pages - 1, Math.round((el.scrollLeft / max) * (pages - 1)));
      next = {
        canPrev: el.scrollLeft > 4,
        canNext: el.scrollLeft < max - 4,
        pages,
        page,
      };
    }
    setNav((cur) =>
      cur.canPrev === next.canPrev &&
      cur.canNext === next.canNext &&
      cur.pages === next.pages &&
      cur.page === next.page
        ? cur
        : next
    );
  }, []);

  // Re-measure after every render (slides can be added / removed in the admin).
  useEffect(update);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const onScroll = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(update);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(onScroll);
      observer.observe(el);
    }
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (observer) observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [update]);

  const smooth = () =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";

  const scrollByPage = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const first = el.firstElementChild;
    const style = window.getComputedStyle(el);
    const gap = parseFloat(style.columnGap || style.gap) || 0;
    const card = first ? first.getBoundingClientRect().width + gap : el.clientWidth;
    const perView = Math.max(1, Math.floor((el.clientWidth + gap) / card));
    el.scrollBy({ left: dir * card * perView, behavior: smooth() });
  };

  const scrollToPage = (index) => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: (max * index) / Math.max(1, nav.pages - 1), behavior: smooth() });
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollByPage(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollByPage(-1);
    }
  };

  const scrollable = nav.canPrev || nav.canNext;

  return (
    <div className={`cx ${className}`}>
      <div
        ref={trackRef}
        className={`cx-track ${trackClassName}`}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {children}
      </div>

      {scrollable && (
        <div className="cx-controls">
          <button
            type="button"
            className="cx-btn"
            aria-label={`Previous ${label}`}
            onClick={() => scrollByPage(-1)}
            disabled={!nav.canPrev}
          >
            <ChevronLeft size={20} />
          </button>

          <div className="cx-dots">
            {Array.from({ length: nav.pages }).map((_, i) => (
              <button
                type="button"
                key={i}
                className={`cx-dot ${i === nav.page ? "active" : ""}`}
                aria-label={`Go to ${label} page ${i + 1} of ${nav.pages}`}
                aria-current={i === nav.page ? "true" : undefined}
                onClick={() => scrollToPage(i)}
              />
            ))}
          </div>

          <button
            type="button"
            className="cx-btn"
            aria-label={`Next ${label}`}
            onClick={() => scrollByPage(1)}
            disabled={!nav.canNext}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
