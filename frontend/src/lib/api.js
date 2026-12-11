import { trackFormConversion } from "./analytics";

const DEFAULT_LEAD_EMAIL = "enquiry@zeakusinstitution.com";
const WHATSAPP_DESTINATION = "918129108777";

export function getLeadNotificationEmail() {
  return DEFAULT_LEAD_EMAIL;
}

export function isValidPhone(value) {
  const clean = String(value || "").replace(/[\s\-()]/g, "");
  return /^(?:\+?91)?[6-9]\d{9}$/.test(clean) || /^\+\d{8,15}$/.test(clean);
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}

export function normalizeWhatsAppNumber(_value, _fallback = WHATSAPP_DESTINATION) {
  // All form follow-ups intentionally use the approved ZEAKUS WhatsApp destination.
  return WHATSAPP_DESTINATION;
}

export function buildWhatsAppLink(text, phone = WHATSAPP_DESTINATION) {
  const cleanPhone = normalizeWhatsAppNumber(phone);
  return text
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${cleanPhone}`;
}

/**
 * Sends all public lead submissions through the same-origin Vercel function.
 * No browser-to-Django lead writes and no client-side email provider calls.
 */
export async function submitLead(kind, payload, options = {}) {
  if (String(payload?.website || "").trim()) return { ok: true, mode: "ignored" };

  const data = {
    kind,
    ...payload,
    recipient: DEFAULT_LEAD_EMAIL,
    whatsapp: WHATSAPP_DESTINATION,
  };
  const file = options.file || payload?.cvFile || null;
  if (file) {
    if (!(file instanceof File)) throw new Error("Please select a valid CV file.");
    const allowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.includes(file.type)) throw new Error("CV must be a PDF, DOC or DOCX file.");
    if (file.size > 2.5 * 1024 * 1024) throw new Error("CV must be 2.5 MB or smaller.");
    data.cvName = file.name;
    data.cvType = file.type;
    data.cvBase64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
      reader.onerror = () => reject(new Error("Could not read the CV file."));
      reader.readAsDataURL(file);
    });
  }
  delete data.cvFile;
  let response;
  try {
    response = await fetch("/api/send-enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    throw new Error("Network error. Please check your connection and try again.");
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) throw new Error(result.message || "We could not send your enquiry. Please try again.");
  trackFormConversion({ kind, courseName: payload?.course, sourcePage: payload?.source_page });
  return result;
}
