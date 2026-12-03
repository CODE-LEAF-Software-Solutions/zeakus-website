const GA_ID = (import.meta.env?.VITE_GA_ID || "").trim();
const CLARITY_ID = (import.meta.env?.VITE_CLARITY_ID || "").trim();

const SAFE_QUERY_KEY = /^(utm_[a-z0-9_]+|gclid|fbclid)$/i;

let gaLoaded = false;
let clarityLoaded = false;
let lastTrackedPath = "";

function sanitizePath(rawPath) {
  try {
    const u = new URL(rawPath || window.location.pathname, window.location.origin);
    const kept = new URLSearchParams();
    u.searchParams.forEach((v, k) => {
      if (SAFE_QUERY_KEY.test(k)) kept.append(k, v);
    });
    const qs = kept.toString();
    return qs ? `${u.pathname}?${qs}` : u.pathname;
  } catch {
    return window.location.pathname || "/";
  }
}

/**
 * Lazily injects Google Analytics 4 and Microsoft Clarity scripts when
 * VITE_GA_ID / VITE_CLARITY_ID are configured. Safe no-op when unset.
 */
export function initAnalytics() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  if (GA_ID && !gaLoaded) {
    gaLoaded = true;
    const existingGtag = document.querySelector(
      'script[src*="googletagmanager.com/gtag/js"]'
    );
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
    }
    if (!existingGtag) {
      window.gtag("js", new Date());
      window.gtag("config", GA_ID, {
        send_page_view: false,
        anonymize_ip: true,
      });

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
      document.head.appendChild(script);
    }
  }

  if (CLARITY_ID && !clarityLoaded) {
    clarityLoaded = true;
    const existingClarity = document.querySelector(
      'script[src*="clarity.ms/tag/"]'
    );
    if (!existingClarity) {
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
}

/**
 * Records a virtual page view for SPA route transitions in GA4,
 * deduplicated for React StrictMode and stripped of non-marketing query params.
 */
export function trackPageView(path) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!GA_ID || typeof window.gtag !== "function") return;

  const cleanPath = sanitizePath(path);
  if (cleanPath === lastTrackedPath) return;
  lastTrackedPath = cleanPath;

  window.gtag("event", "page_view", {
    page_path: cleanPath,
    page_location: `${window.location.origin}${cleanPath}`,
    page_title: document.title,
  });
}
