import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronRight } from "lucide-react";

import { Reveal } from "./shared";
import "../styles/ExtraPages.css";

const SITE_ORIGIN = "https://zeakusinstitution.com";

export function usePageMeta({ title, description, path, jsonLd }) {
  useEffect(() => {
    if (title) document.title = title;

    const setMeta = (selector, attr, val, tagSpec) => {
      let el = document.head.querySelector(selector);
      if (!el && tagSpec) {
        el = document.createElement(tagSpec.tag);
        Object.entries(tagSpec.attrs).forEach(([k, v]) => el.setAttribute(k, v));
        document.head.appendChild(el);
      }
      if (el) el.setAttribute(attr, val);
    };

    if (description) {
      setMeta('meta[name="description"]', "content", description, {
        tag: "meta",
        attrs: { name: "description" },
      });
      setMeta('meta[property="og:description"]', "content", description, {
        tag: "meta",
        attrs: { property: "og:description" },
      });
    }
    if (title) {
      setMeta('meta[property="og:title"]', "content", title, {
        tag: "meta",
        attrs: { property: "og:title" },
      });
    }
    if (path !== undefined) {
      setMeta('link[rel="canonical"]', "href", SITE_ORIGIN + path, {
        tag: "link",
        attrs: { rel: "canonical" },
      });
    }

    let script;
    if (jsonLd) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
    return () => {
      if (script) script.remove();
    };
  }, [title, description, path, jsonLd]);
}

export function Eyebrow({ children }) {
  return (
    <span className="xp-eyebrow">
      <i /> {children}
    </span>
  );
}

export function PageHero({
  eyebrow,
  title,
  accent,
  text,
  crumbs = [],
  children,
  image,
}) {
  return (
    <section className="xp-hero">
      <div className="xp-container xp-hero-grid">
        <Reveal className="xp-hero-copy">
          {crumbs.length > 0 && (
            <nav className="xp-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              {crumbs.map((c) => (
                <span key={c.label}>
                  <ChevronRight size={12} />
                  {c.to ? <Link to={c.to}>{c.label}</Link> : <b>{c.label}</b>}
                </span>
              ))}
            </nav>
          )}
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1>
            {title} {accent && <span>{accent}</span>}
          </h1>
          {text && <p>{text}</p>}
          {children && <div className="xp-actions">{children}</div>}
        </Reveal>
        {image && (
          <Reveal className="xp-hero-img" delay={0.1}>
            <img src={image} alt="" loading="eager" />
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function Section({ eyebrow, title, accent, sub, children, tint, id }) {
  return (
    <section className={`xp-section${tint ? " tint" : ""}`} id={id}>
      <div className="xp-container">
        {(title || eyebrow) && (
          <Reveal className="xp-head">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            {title && (
              <h2>
                {title} {accent && <span>{accent}</span>}
              </h2>
            )}
            {sub && <p>{sub}</p>}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

export function FAQ({ items }) {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <div className="xp-faq">
      {items.map(([q, a], idx) => (
        <div
          key={q}
          className={`xp-faq-item${openIndex === idx ? " open" : ""}`}
        >
          <button
            type="button"
            onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
            aria-expanded={openIndex === idx}
          >
            {q}
            <ChevronDown size={18} />
          </button>
          <AnimatePresence initial={false}>
            {openIndex === idx && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="xp-faq-a"
              >
                <p>{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

export function CTABand({ title, text, children }) {
  return (
    <section className="xp-section">
      <div className="xp-container">
        <Reveal className="xp-cta">
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="xp-actions">{children}</div>
        </Reveal>
      </div>
    </section>
  );
}
