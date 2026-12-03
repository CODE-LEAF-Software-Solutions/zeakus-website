const GA_ID = (import.meta.env?.VITE_GA_ID || "").trim();
const CLARITY_ID = (import.meta.env?.VITE_CLARITY_ID || "").trim();

const SAFE_QUERY_KEY = /^(utm_[a-z0-9_]+|gclid|fbclid)$/i;
const WHATSAPP_URL_RE = /^(?:https?:\/\/(?:wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)|whatsapp:)/i;
const TEL_URL_RE = /^tel:/i;

let gaLoaded = false;
let clarityLoaded = false;
let lastTrackedPath = "";
let clickListenerActive = false;

const recentEvents = new Map();

function isAdminRoute(path) {
  const target =
    path ?? (typeof window !== "undefined" ? window.location.pathname : "");
  return /^\/admin(?:\/|$)/i.test(String(target));
}

function sanitizePath(rawPath) {
  try {
    const u = new URL(
      rawPath || (typeof window !== "undefined" ? window.location.pathname : "/"),
      typeof window !== "undefined" ? window.location.origin : "https://www.zeakusinstitution.com"
    );
    const kept = new URLSearchParams();
    u.searchParams.forEach((v, k) => {
      if (SAFE_QUERY_KEY.test(k)) kept.append(k, v);
    });
    const qs = kept.toString();
    return qs ? `${u.pathname}?${qs}` : u.pathname;
  } catch {
    return typeof window !== "undefined" ? window.location.pathname || "/" : "/";
  }
}

function sanitizeLabel(value, maxLen = 80) {
  const text = String(value || "").trim().slice(0, maxLen);
  if (!text) return "";
  // Drop values resembling emails or phone numbers to prevent accidental PII leakage
  if (/@|\d{6,}/.test(text)) return "";
  return text;
}

function isDuplicateEvent(key, windowMs) {
  const now = Date.now();
  const prev = recentEvents.get(key);
  if (prev && now - prev < windowMs) return true;
  recentEvents.set(key, now);
  return false;
}

function resolveClickLocation(anchor) {
  if (!anchor || typeof anchor.closest !== "function") return "page_link";
  if (anchor.classList.contains("wa-float")) return "floating_whatsapp";
  if (anchor.closest(".adm-popup-card")) return "admissions_popup";
  if (anchor.closest(".lead-modal")) return "lead_modal";
  if (anchor.closest("footer, .footer")) return "footer";
  if (anchor.closest("header, .header")) return "header";
  if (anchor.closest(".cta, #contact")) return "cta_or_contact";
  if (anchor.closest(".course-cta, .xp-page")) return "inner_page";
  return "page_link";
}

function handleDocumentClick(event) {
  if (typeof window === "undefined" || isAdminRoute()) return;
  if (!GA_ID || typeof window.gtag !== "function") return;

  const anchor = event.target?.closest?.("a[href]");
  if (!anchor) return;

  const href = String(anchor.getAttribute("href") || "").trim();
  if (!href) return;

  const pagePath = sanitizePath(window.location.pathname);
  const locationTag = resolveClickLocation(anchor);

  if (WHATSAPP_URL_RE.test(href)) {
    const key = `whatsapp_click:${locationTag}:${pagePath}`;
    if (isDuplicateEvent(key, 800)) return;
    window.gtag("event", "whatsapp_click", {
      link_location: locationTag,
      page_path: pagePath,
    });
    return;
  }

  if (TEL_URL_RE.test(href)) {
    const key = `phone_click:${locationTag}:${pagePath}`;
    if (isDuplicateEvent(key, 800)) return;
    window.gtag("event", "phone_click", {
      link_location: locationTag,
      page_path: pagePath,
    });
  }
}

/**
 * Lazily injects Google Analytics 4 and Microsoft Clarity scripts when
 * VITE_GA_ID / VITE_CLARITY_ID are configured, and registers delegated
 * non-PII WhatsApp / phone click tracking on public routes.
 */
export function initAnalytics() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => {};
  }
  if (isAdminRoute()) {
    return () => {};
  }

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

  if (GA_ID && !clickListenerActive) {
    clickListenerActive = true;
    document.addEventListener("click", handleDocumentClick, { passive: true });
    return () => {
      document.removeEventListener("click", handleDocumentClick);
      clickListenerActive = false;
    };
  }

  return () => {};
}

/**
 * Records a virtual page view for SPA route transitions in GA4,
 * deduplicated for React StrictMode and stripped of non-marketing query params.
 */
export function trackPageView(path) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (isAdminRoute(path) || !GA_ID || typeof window.gtag !== "function") return;

  const cleanPath = sanitizePath(path);
  if (cleanPath === lastTrackedPath) return;
  lastTrackedPath = cleanPath;

  window.gtag("event", "page_view", {
    page_path: cleanPath,
    page_location: `${window.location.origin}${cleanPath}`,
    page_title: document.title,
  });
}

/**
 * Tracks a successful enquiry (`generate_lead`) or demo (`demo_booking`)
 * conversion without sending any visitor PII.
 */
export function trackFormConversion({ kind, courseName, sourcePage } = {}) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (isAdminRoute() || !GA_ID || typeof window.gtag !== "function") return;

  const isDemo = kind === "demo";
  const eventName = isDemo ? "demo_booking" : "generate_lead";
  const cleanCourse = sanitizeLabel(courseName);
  const cleanSource = sanitizePath(sourcePage || window.location.pathname);

  const dedupeKey = `${eventName}:${cleanCourse}:${cleanSource}`;
  if (isDuplicateEvent(dedupeKey, 2500)) return;

  const params = {
    form_type: isDemo ? "demo" : "enquiry",
    page_path: cleanSource,
  };
  if (cleanCourse) {
    params.course_name = cleanCourse;
  }

  window.gtag("event", eventName, params);
}
