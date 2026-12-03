const GA_ID = (import.meta.env?.VITE_GA_ID || "").trim();
const CLARITY_ID = (import.meta.env?.VITE_CLARITY_ID || "").trim();

let gaLoaded = false;
let clarityLoaded = false;

/**
 * Lazily injects Google Analytics 4 and Microsoft Clarity scripts when
 * VITE_GA_ID / VITE_CLARITY_ID are configured. Safe no-op when unset.
 */
export function initAnalytics() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  if (GA_ID && !gaLoaded) {
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
    }
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { send_page_view: false });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(script);
  }

  if (CLARITY_ID && !clarityLoaded) {
    clarityLoaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      t = l.createElement(r);
      t.async = 1;
      t.src = `https://www.clarity.ms/tag/${encodeURIComponent(i)}`;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_ID);
  }
}

/**
 * Records a virtual page view for SPA route transitions in GA4.
 */
export function trackPageView(path) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!GA_ID || typeof window.gtag !== "function") return;

  window.gtag("event", "page_view", {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}
