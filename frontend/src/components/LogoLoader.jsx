import { useEffect, useState } from "react";
import { useCms, useSlotImage } from "../lib/cms";
import T from "./T";
import "../styles/LogoLoader.css";

export default function LogoLoader({ enabled = true }) {
  const { siteInfo } = useCms();
  const logoSrc = useSlotImage("site.header_logo", "/images/logo.png");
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
    let goneTimer;

    const triggerExit = () => {
      if (!minDone || !pageReady) return;
      setPhase("exiting");
      goneTimer = window.setTimeout(() => setPhase("gone"), 560);
    };

    const minTimer = window.setTimeout(() => {
      minDone = true;
      triggerExit();
    }, 2100);

    const maxTimer = window.setTimeout(() => {
      minDone = true;
      pageReady = true;
      triggerExit();
    }, 3000);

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
          <span className="zk-loader-ripple zk-loader-ripple-1" />
          <span className="zk-loader-ripple zk-loader-ripple-2" />
          <span className="zk-loader-halo" />

          <svg className="zk-loader-ring" viewBox="0 0 180 180" fill="none">
            <defs>
              <linearGradient id="zkRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="45%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="rgba(124, 58, 237, 0.08)" />
              </linearGradient>
            </defs>
            <circle
              cx="90"
              cy="90"
              r="82"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.5"
            />
            <circle
              cx="90"
              cy="90"
              r="82"
              stroke="url(#zkRingGrad)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="165 360"
            />
          </svg>

          <svg className="zk-loader-ring-inner" viewBox="0 0 156 156" fill="none">
            <circle
              cx="78"
              cy="78"
              r="71"
              stroke="rgba(233, 213, 255, 0.34)"
              strokeWidth="1.2"
              strokeDasharray="5 7"
            />
          </svg>

          <div className="zk-loader-medallion">
            <img src={logoSrc} alt={siteInfo.brandShort} />
            <span className="zk-loader-sheen" />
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
