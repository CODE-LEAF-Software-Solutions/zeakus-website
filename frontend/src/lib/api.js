import { SITE } from "../data/siteData";
import { trackFormConversion } from "./analytics";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const DEFAULT_LEAD_EMAIL = "zeakusinstitution@gmail.com";

const ENDPOINTS = {
  demo: "/api/public/demo-bookings/",
  enquiry: "/api/public/enquiries/",
};

export function getLeadNotificationEmail() {
  const envEmail = String(import.meta.env.VITE_LEAD_EMAIL || "").trim();
  if (envEmail) return envEmail;
  try {
    const raw = window.localStorage.getItem("zeakus_cms_state_v1");
    const parsed = raw ? JSON.parse(raw) : null;
    const cmsEmail = String(parsed?.texts?.["site.contact.lead_email"] || "").trim();
    if (cmsEmail) return cmsEmail;
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_LEAD_EMAIL;
}

export function isValidPhone(value) {
  const clean = String(value || "").replace(/[\s\-()]/g, "");
  return /^(?:\+?91)?[6-9]\d{9}$/.test(clean) || /^\+\d{8,15}$/.test(clean);
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}

const LEGACY_INVALID_WA_DIGITS = new Set([
  "918281865244",
  "917994199902",
  "91744919482",
]);

export function normalizeWhatsAppNumber(value, fallback = SITE.whatsapp) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]/.test(digits.slice(1))) {
    digits = `91${digits.slice(1)}`;
  } else if (digits.length === 10 && /^[6-9]/.test(digits)) {
    digits = `91${digits}`;
  }

  if (digits.length >= 10 && !LEGACY_INVALID_WA_DIGITS.has(digits)) {
    return digits;
  }

  const fb = String(fallback || "918129108777").replace(/\D/g, "");
  return fb.length >= 10 ? fb : "918129108777";
}

export function buildWhatsAppLink(text, phone = SITE.whatsapp) {
  const cleanPhone = normalizeWhatsAppNumber(phone);
  return text
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${cleanPhone}`;
}

async function sendLeadEmailDirect(kind, payload) {
  const recipient = getLeadNotificationEmail();
  const isDemo = kind === "demo";
  const label = isDemo ? "Demo Booking" : "Enquiry";
  const senderLabel =
    payload.full_name || payload.mobile || payload.email || "Website Visitor";

  const body = {
    _subject: `New ${label} — ${senderLabel}`,
    _template: "table",
    _captcha: "false",
    _honey: payload.website || "",
    Type: isDemo ? "Book a Demo" : "Course / Admissions Enquiry",
    Name: payload.full_name || "-",
    Phone: payload.mobile || "-",
    Email: payload.email || "-",
    "Course / Program": payload.course || "-",
    "Preferred Contact": payload.preferred_contact_method || "-",
    "Preferred Demo Date": payload.preferred_demo_date || "-",
    "Source Page": payload.source_page || "/",
    Message: payload.message || "-",
  };
  if (isValidEmail(payload.email)) {
    body._replyto = payload.email.trim();
  }

  let res;
  try {
    res = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(body),
      }
    );
  } catch {
    const err = new Error(
      "Network error while sending email. Please check your connection or try WhatsApp."
    );
    err.code = "NETWORK";
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  const ok = res.ok && (data?.success === true || data?.success === "true");
  if (!ok) {
    const err = new Error(
      data?.message || "Could not send enquiry email. Please try again or use WhatsApp."
    );
    err.code = "EMAIL_DELIVERY";
    throw err;
  }

  return { ok: true, mode: "email", recipient };
}

export async function submitLead(kind, payload) {
  if (String(payload?.website || "").trim()) {
    return { ok: true, mode: "ignored" };
  }

  const endpoint = ENDPOINTS[kind] || ENDPOINTS.enquiry;

  // Persist locally so submissions are also visible in local /admin Leads preview
  try {
    const existing = JSON.parse(localStorage.getItem("zeakus_leads") || "[]");
    existing.unshift({
      kind,
      ...payload,
      submittedAt: new Date().toISOString(),
    });
    localStorage.setItem("zeakus_leads", JSON.stringify(existing.slice(0, 25)));
  } catch {
    // Ignore storage quota errors
  }

  let result;
  if (!API_BASE) {
    result = await sendLeadEmailDirect(kind, payload);
  } else {
    let res;
    try {
      res = await fetch(API_BASE + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      const err = new Error(
        "Network error. Please check your connection and try again."
      );
      err.code = "NETWORK";
      throw err;
    }

    if (!res.ok) {
      const err = new Error(
        res.status === 429
          ? "Too many attempts. Please try again in a few minutes."
          : "We could not submit your request. Please try again."
      );
      err.code = res.status === 429 ? "RATE_LIMIT" : "SERVER";
      try {
        err.fields = (await res.json()).errors;
      } catch {
        // Ignore invalid JSON error bodies
      }
      throw err;
    }

    result = await res.json().catch(() => ({ ok: true }));
  }

  trackFormConversion({
    kind,
    courseName: payload?.course,
    sourcePage: payload?.source_page,
  });

  return result;
}
