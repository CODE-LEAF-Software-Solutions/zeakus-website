import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import "../styles/Carousel.css";

const HOLD_AFTER_INTERACTION_MS = 8000;

/* Horizontally scrolling row with manual navigation:
   previous / next arrows, clickable dots, swipe / trackpad scrolling and
   keyboard arrow keys. Every direct child becomes one slide.

   `autoplay` (milliseconds) turns on auto-scroll: it moves one card at a time,
   loops back to the start, pauses while the mouse is over the row, while a
   control has keyboard focus, after any manual interaction, when the tab is
   hidden or the row is off-screen, and never runs for visitors who prefer
   reduced motion. A pause / play button lets visitors stop it. */
export default function Carousel({
  children,
  label = "items",
  trackClassName = "",
  className = "",
  autoplay = 0,
}) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const frame = useRef(0);
  const navRef = useRef(null);
  const hovering = useRef(false);
  const keyboardFocus = useRef(false);
  const inView = useRef(true);
  const holdUntil = useRef(0);
  const [playing, setPlaying] = useState(true);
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
    navRef.current = nav;
  });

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

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    !!window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const smooth = () => (prefersReducedMotion() ? "auto" : "smooth");

  // Pause auto-scroll for a few seconds after the visitor takes over.
  const hold = () => {
    holdUntil.current = Date.now() + HOLD_AFTER_INTERACTION_MS;
  };

  const measure = () => {
    const el = trackRef.current;
    const first = el.firstElementChild;
    const style = window.getComputedStyle(el);
    const gap = parseFloat(style.columnGap || style.gap) || 0;
    const card = first ? first.getBoundingClientRect().width + gap : el.clientWidth;
    const perView = Math.max(1, Math.floor((el.clientWidth + gap) / card));
    return { el, card, perView };
  };

  const scrollByPage = (dir) => {
    if (!trackRef.current) return;
    const { el, card, perView } = measure();
    el.scrollBy({ left: dir * card * perView, behavior: smooth() });
  };

  // Auto-scroll: one card at a time, then loop back to the first card.
  useEffect(() => {
    if (!autoplay || !playing || prefersReducedMotion()) return undefined;
    const id = window.setInterval(() => {
      const el = trackRef.current;
      const n = navRef.current;
      if (!el || !n || (!n.canPrev && !n.canNext)) return;
      if (document.hidden || !inView.current) return;
      if (hovering.current || keyboardFocus.current) return;
      if (Date.now() < holdUntil.current) return;
      if (!n.canNext) {
        el.scrollTo({ left: 0, behavior: smooth() });
      } else {
        const { card } = measure();
        el.scrollBy({ left: card, behavior: smooth() });
      }
    }, autoplay);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, playing]);

  // Only auto-scroll while the row is actually on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.isIntersecting;
      },
      { threshold: 0.25 }
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const scrollToPage = (index) => {
    hold();
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: (max * index) / Math.max(1, nav.pages - 1), behavior: smooth() });
  };

  const onKeyDown = (e) => {
    hold();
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
    <div
      ref={rootRef}
      className={`cx ${className}`}
      onMouseEnter={() => {
        hovering.current = true;
      }}
      onMouseLeave={() => {
        hovering.current = false;
      }}
      onFocus={(e) => {
        keyboardFocus.current = !!e.target.matches?.(":focus-visible");
      }}
      onBlur={() => {
        keyboardFocus.current = false;
      }}
      onPointerDown={hold}
      onTouchStart={hold}
      onWheel={hold}
    >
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
            onClick={() => {
              hold();
              scrollByPage(-1);
            }}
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
            onClick={() => {
              hold();
              scrollByPage(1);
            }}
            disabled={!nav.canNext}
          >
            <ChevronRight size={20} />
          </button>

          {autoplay > 0 && (
            <button
              type="button"
              className="cx-play"
              aria-label={playing ? `Pause auto-scroll of ${label}` : `Start auto-scroll of ${label}`}
              aria-pressed={!playing}
              title={playing ? "Pause auto-scroll" : "Start auto-scroll"}
              onClick={() => {
                // Pressing Play should start moving again straight away.
                holdUntil.current = 0;
                setPlaying((p) => !p);
              }}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
