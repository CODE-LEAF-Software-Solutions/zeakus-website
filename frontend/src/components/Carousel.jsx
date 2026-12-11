import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "../styles/Carousel.css";

/* Same pace as the "Voices of Achievers" row: pixels per 60fps frame. */
const DEFAULT_SPEED = 0.55;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Slow, continuous, endless scrolling row (like "Voices of Achievers").
   - Scrolls by itself and loops forever when the cards do not all fit.
   - Pauses while the mouse is over it, while a control has keyboard focus,
     and briefly after touch / wheel / arrow use.
   - Two round arrow buttons scroll one card at a time.
   - If every card already fits on screen, nothing moves and no arrows show.
   Every direct child becomes one card. */
export default function Carousel({
  children,
  label = "items",
  trackClassName = "",
  className = "",
  autoScroll = true,
  speed = DEFAULT_SPEED,
}) {
  const items = Children.toArray(children);
  const count = items.length;

  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const countRef = useRef(count);
  const loopRef = useRef(false);
  const floatRef = useRef(0);
  const lastSetRef = useRef(0);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const pauseUntilRef = useRef(0);

  const [loop, setLoop] = useState(false);
  const [inView, setInView] = useState(true);

  countRef.current = count;
  loopRef.current = loop;

  // Do the cards overflow the row? Only then do we loop (and add the copies).
  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const kids = Array.from(el.children).slice(0, countRef.current);
    if (kids.length < 2) {
      setLoop(false);
      return;
    }
    const cs = window.getComputedStyle(el);
    const inner =
      el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const first = kids[0];
    const last = kids[kids.length - 1];
    const span = last.offsetLeft + last.offsetWidth - first.offsetLeft;
    setLoop(span > inner + 1);
  }, []);

  // Re-measure after each render (cards can be added / removed in the admin).
  useEffect(measure);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    window.addEventListener("resize", measure);
    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    }
    return () => {
      window.removeEventListener("resize", measure);
      if (observer) observer.disconnect();
    };
  }, [measure]);

  // Copies of the cards are for the loop only: keep them out of the tab order.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.querySelectorAll(
      "[data-cx-clone] a, [data-cx-clone] button, [data-cx-clone] [tabindex]"
    ).forEach((node) => node.setAttribute("tabindex", "-1"));
  });

  // Only auto-scroll while the row is on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const getLoopWidth = () => {
    const el = trackRef.current;
    if (!el || !loopRef.current || el.children.length <= countRef.current) return 0;
    // exact (fractional) distance from the first card to its copy
    return (
      el.children[countRef.current].getBoundingClientRect().left -
      el.children[0].getBoundingClientRect().left
    );
  };

  // The slow endless scroll.
  useEffect(() => {
    if (!loop || !autoScroll || !inView || prefersReducedMotion()) return undefined;
    const el = trackRef.current;
    if (!el) return undefined;

    floatRef.current = el.scrollLeft;
    lastSetRef.current = el.scrollLeft;
    let raf;
    let last = performance.now();

    const step = (now) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const actual = el.scrollLeft;

      // Someone else moved the row (finger, wheel, arrows): continue from there.
      if (Math.abs(actual - lastSetRef.current) > 2) floatRef.current = actual;

      if (!hoverRef.current && !focusRef.current && now > pauseUntilRef.current) {
        const loopWidth = getLoopWidth();
        if (loopWidth > 0) {
          floatRef.current += speed * (dt / 16.67);
          if (floatRef.current >= loopWidth) floatRef.current -= loopWidth;
          el.scrollLeft = floatRef.current;
          lastSetRef.current = floatRef.current;
        }
      } else {
        floatRef.current = actual;
        lastSetRef.current = actual;
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [loop, autoScroll, inView, speed]);

  // Arrow buttons: one card per click, wrapping around the loop.
  const scrollTrack = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.children[0];
    const style = window.getComputedStyle(el);
    const gap = parseFloat(style.columnGap || style.gap) || 14;
    const stepSize = (card ? card.offsetWidth : 200) + gap;
    const loopWidth = getLoopWidth();

    pauseUntilRef.current = performance.now() + 1600;

    if (dir < 0 && loopWidth > 0 && el.scrollLeft < stepSize) {
      el.scrollLeft += loopWidth;
      floatRef.current = el.scrollLeft;
      lastSetRef.current = el.scrollLeft;
    } else if (dir > 0 && loopWidth > 0 && el.scrollLeft >= loopWidth) {
      el.scrollLeft -= loopWidth;
      floatRef.current = el.scrollLeft;
      lastSetRef.current = el.scrollLeft;
    }

    el.scrollBy({
      left: dir * stepSize,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollTrack(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollTrack(-1);
    }
  };

  const clones = loop
    ? items.map((child, i) =>
        isValidElement(child)
          ? cloneElement(child, {
              key: `cx-clone-${i}`,
              "aria-hidden": true,
              "data-cx-clone": "",
            })
          : child
      )
    : null;

  return (
    <div
      ref={rootRef}
      className={`cx ${className}`}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
      }}
      onFocus={(e) => {
        focusRef.current = !!e.target.matches?.(":focus-visible");
      }}
      onBlur={() => {
        focusRef.current = false;
      }}
      onWheel={() => {
        pauseUntilRef.current = performance.now() + 1800;
      }}
      onTouchStart={() => {
        pauseUntilRef.current = performance.now() + 2200;
      }}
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
        {items}
        {clones}
      </div>

      {loop && (
        <div className="cx-controls">
          <button
            type="button"
            className="cx-btn"
            aria-label={`Scroll ${label} left`}
            onClick={() => scrollTrack(-1)}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            type="button"
            className="cx-btn dark"
            aria-label={`Scroll ${label} right`}
            onClick={() => scrollTrack(1)}
          >
            <ArrowRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
