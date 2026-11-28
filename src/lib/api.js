import { SITE } from "../data/siteData";

const API_BASE = import.meta.env.VITE_API_URL || "";

const ENDPOINTS = {
  demo: "/api/public/demo-bookings/",
  enquiry: "/api/public/enquiries/",
};

export function isValidPhone(value) {
  const clean = String(value || "").replace(/[\s\-()]/g, "");
  return /^(?:\+?91)?[6-9]\d{9}$/.test(clean) || /^\+\d{8,15}$/.test(clean);
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}

export function buildWhatsAppLink(text, phone = SITE.whatsapp) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export async function submitLead(kind, payload) {
  const endpoint = ENDPOINTS[kind] || ENDPOINTS.enquiry;

  // Persist locally so submissions work cleanly even when no backend URL is wired yet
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

  if (!API_BASE) {
    return { ok: true, mode: "local" };
  }

  let res;
  try {
    res = await fetch(API_BASE.replace(/\/$/, "") + endpoint, {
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

  return res.json().catch(() => ({ ok: true }));
}
