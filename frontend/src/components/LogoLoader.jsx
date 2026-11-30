import { useEffect, useState } from "react";
import { useCms, useSlotImage } from "../lib/cms";
import T from "./T";
import "../styles/LogoLoader.css";

export default function LogoLoader({ enabled = true }) {
  const { siteInfo } = useCms();
  const logoSrc = useSlotImage("site.footer_logo", "/images/logo-white.png");
  const [phase, setPhase] = useState(() => {
    if (!enabled || typeof window === "undefined") return "gone";
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      return "gone";
    }
    return "show";
  });

  useEffect(() => {
    if (phase !== "show") return undefined;

    let minDone = false;
    let pageReady = document.readyState === "complete";
    let fadeTimer;
    let goneTimer;

    const triggerExit = () => {
      if (!minDone || !pageReady) return;
      setPhase("exiting");
      goneTimer = window.setTimeout(() => setPhase("gone"), 480);
    };

    const minTimer = window.setTimeout(() => {
      minDone = true;
      triggerExit();
    }, 1150);

    // Cap maximum wait at 2.2s so slow external assets never stall the page
    const maxTimer = window.setTimeout(() => {
      minDone = true;
      pageReady = true;
      triggerExit();
    }, 2200);

    const onLoad = () => {
      pageReady = true;
      triggerExit();
    };

    if (!pageReady) {
      window.addEventListener("load", onLoad, { once: true });
    }

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(goneTimer);
      window.removeEventListener("load", onLoad);
    };
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div
      className={`zk-loader${phase === "exiting" ? " is-exiting" : ""}`}
      aria-hidden="true"
    >
      <div className="zk-loader-glow zk-loader-glow-a" />
      <div className="zk-loader-glow zk-loader-glow-b" />

      <div className="zk-loader-stage">
        <div className="zk-loader-emblem">
          <span className="zk-loader-halo" />
          <svg
            className="zk-loader-ring"
            viewBox="0 0 140 140"
            fill="none"
          >
            <defs>
              <linearGradient id="zkRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffcf6b" />
                <stop offset="55%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="rgba(167, 139, 250, 0.15)" />
              </linearGradient>
            </defs>
            <circle
              cx="70"
              cy="70"
              r="63"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1.5"
            />
            <circle
              cx="70"
              cy="70"
              r="63"
              stroke="url(#zkRingGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="128 270"
            />
          </svg>
          <svg
            className="zk-loader-ring-inner"
            viewBox="0 0 120 120"
            fill="none"
          >
            <circle
              cx="60"
              cy="60"
              r="53"
              stroke="rgba(233, 213, 255, 0.25)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </svg>

          <div className="zk-loader-crest">
            <img src={logoSrc} alt={siteInfo.brandShort} />
          </div>
        </div>

        <div className="zk-loader-wordmark">
          <strong>{siteInfo.name}</strong>
          <span>
            <T k="site.footer.tagline" d="ACADEMY OF HIGHER LEARNING" />
          </span>
        </div>

        <div className="zk-loader-bar">
          <i />
        </div>
      </div>
    </div>
  );
}
