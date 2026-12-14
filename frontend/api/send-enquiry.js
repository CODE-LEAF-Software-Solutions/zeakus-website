const DESTINATION = "enquiry@zeakusinstitution.com";
const PLACEMENT_DESK = "christeena@zeakusinstitution.com";
const DESTINATION_BY_KIND = { hiring: PLACEMENT_DESK, application: PLACEMENT_DESK };
const SUBJECTS = {
  demo: "DEMO BOOKING",
  enquiry: "COURSE ENQUIRY",
  admission: "ADMISSION ENQUIRY",
  career: "CAREER CONSULTATION",
  hiring: "HIRING ENQUIRY",
  application: "STUDENT APPLICATION",
  contact: "CONTACT",
};
const MAX_BODY = 4 * 1024 * 1024;
const recentByIp = new Map();
export const config = { api: { bodyParser: { sizeLimit: "4mb" } } };

function clean(value, max = 2000) {
  return String(value || "").replace(/[\r\n]+/g, " ").trim().slice(0, max);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, message: "Method not allowed." });
  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > MAX_BODY) return res.status(413).json({ ok: false, message: "Submission is too large." });
  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const now = Date.now();
  const prior = (recentByIp.get(ip) || []).filter((stamp) => now - stamp < 10 * 60 * 1000);
  if (prior.length >= 5) return res.status(429).json({ ok: false, message: "Too many requests. Please try again in a few minutes." });
  prior.push(now); recentByIp.set(ip, prior);
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    return res.status(503).json({ ok: false, message: "Email service is not configured yet. Please contact ZEAKUS by phone." });
  }

  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    if (clean(body.website)) return res.status(200).json({ ok: true });
    const kind = clean(body.kind, 40);
    const category = SUBJECTS[kind] || SUBJECTS.enquiry;
    const name = clean(body.full_name || body.name || "Website Visitor", 120);
    const phone = clean(body.mobile || body.phone, 40);
    const email = clean(body.email, 180);
    if (name.length < 2 || !phone) return res.status(400).json({ ok: false, message: "Please provide your name and phone number." });
    const phoneDigits = phone.replace(/[\s()+-]/g, "");
    if (!/^\d{10,15}$/.test(phoneDigits)) return res.status(400).json({ ok: false, message: "Please enter a valid phone number." });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ ok: false, message: "Please enter a valid email address." });

    const fields = [
      ["Form", clean(body.form_label, 120) || category], ["Name", name], ["Phone", phone], ["Email", email],
      ["Course / Program", clean(body.course, 180)],
      ["Preferred contact", clean(body.preferred_contact_method, 60)],
      ["Preferred demo date", clean(body.preferred_demo_date, 40)],
      ["Preferred time", clean(body.slot, 80)],
      ["Source page", clean(body.source_page, 180)],
      ["Message", clean(body.message, 3000)],
    ].filter(([, value]) => value);
    const text = fields.map(([label, value]) => `${label}: ${value}`).join("\n");
    const payload = {
      from: process.env.EMAIL_FROM,
      to: [DESTINATION_BY_KIND[kind] || DESTINATION],
      subject: `[${category}] ${name} (${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })})`,
      text,
      reply_to: email || undefined,
    };
    if (body.cvBase64 && body.cvName) {
      const bytes = Buffer.from(body.cvBase64, "base64");
      if (bytes.length > 2.5 * 1024 * 1024) return res.status(413).json({ ok: false, message: "CV must be 2.5 MB or smaller." });
      const ext = String(body.cvName).toLowerCase().split(".").pop();
      if (!["pdf", "doc", "docx"].includes(ext)) return res.status(400).json({ ok: false, message: "CV must be a PDF, DOC or DOCX file." });
      const signature = bytes.subarray(0, 4).toString("hex");
      const validSignature = ext === "pdf" ? bytes.subarray(0, 4).toString() === "%PDF" : ext === "doc" ? signature.startsWith("d0cf11e0") : signature.startsWith("504b0304");
      if (!validSignature) return res.status(400).json({ ok: false, message: "The uploaded CV does not match its file type." });
      payload.attachments = [{ filename: clean(body.cvName, 120), content: bytes.toString("base64") }];
    }
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const emailResult = await emailResponse.json().catch(() => ({}));
    if (!emailResponse.ok) {
      console.error("Email provider rejected enquiry", emailResponse.status, emailResult?.message || "");
      return res.status(502).json({ ok: false, message: "Your enquiry could not be emailed. Please try again." });
    }
    return res.status(200).json({ ok: true, id: emailResult.id });
  } catch (error) {
    console.error("Enquiry email handler failed", error?.message || error);
    return res.status(500).json({ ok: false, message: "We could not send your enquiry. Please try again." });
  }
}
