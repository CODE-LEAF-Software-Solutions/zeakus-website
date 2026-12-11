import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

/* Consistent, accessible reveal used across homepage sections. */
export function Reveal({ children, delay = 0, y = 24, className = "", as = "div", x = 0 }) {
  const Tag = motion[as];
  const reduce = useReducedMotion();
  const nodeRef = useRef(null);
  return (
    <Tag
      ref={nodeRef}
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y, x }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: reduce ? 0.2 : 0.65, delay: reduce ? 0 : delay, ease }}
      onAnimationComplete={() => {
        if (nodeRef.current) {
          nodeRef.current.style.transform = "";
        }
      }}
    >
      {children}
    </Tag>
  );
}

/* Image with graceful fallback while you add the real files to /public/images. */
export function Img({ src, alt, className = "", eager = false }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`img-wrap ${className}`}>
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : undefined}
          onError={() => setFailed(true)}
        />
      )}
      {failed && <span className="img-fallback">{alt}</span>}
    </div>
  );
}

/* Scroll-triggered animated number counter. */
export function Counter({ to, suffix = "", decimals = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setV(to); return; }
    let raf, start;
    const tick = (t) => {
      start ??= t;
      const p = Math.min((t - start) / 1400, 1);
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, reduce]);
  return <span ref={ref}>{v.toFixed(decimals)}{suffix}</span>;
}

export const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });


/* Counts up any display string such as "+165%", "12,000+", "3.8" or "15:1" when scrolled into view. */
export function CountUp({ value }) {
  const m = String(value).match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const reduce = useReducedMotion();
  const target = m ? parseFloat(m[2].replace(/,/g, "")) : 0;
  const decimals = m && m[2].includes(".") ? m[2].split(".")[1].length : 0;
  const commas = m ? m[2].includes(",") : false;
  const [v, setV] = useState(m && !reduce ? 0 : target);
  useEffect(() => {
    if (!m || !inView) return;
    if (reduce) { setV(target); return; }
    let raf, start;
    const tick = (t) => {
      start ??= t;
      const p = Math.min((t - start) / 1600, 1);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, reduce]);
  if (!m) return <span>{value}</span>;
  const n = v.toFixed(decimals);
  const shown = commas ? Number(n).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : n;
  return <span ref={ref}>{m[1]}{shown}{m[3]}</span>;
}

/* Thin purple-to-orange reading progress bar pinned under the header. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

/* Soft fade/slide-in for every route change. */
export function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease }}
    >
      {children}
    </motion.div>
  );
}
