import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState, Fragment } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Monitor,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import WhatsAppIcon from "./WhatsAppIcon";

import {
  buildWhatsAppLink,
  isValidEmail,
  isValidPhone,
  submitLead,
} from "../lib/api";
import { useCms, useSlotImage } from "../lib/cms";
import { openAdmissionPopup } from "../lib/admissionPopup";
import T from "./T";

const METHODS = [
  { label: "Phone call", icon: Phone },
  { label: "WhatsApp", icon: WhatsAppIcon },
  { label: "Email", icon: Mail },
];

const DEFAULT_TIME_SLOTS =
  "Morning (10 AM - 1 PM)\nAfternoon (2 PM - 5 PM)\nEvening (6 PM - 8 PM)";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  course: "",
  method: "Phone call",
  date: "",
  slot: "",
  message: "",
  website: "",
};

const LeadModalContext = createContext({
  openDemo: () => {},
  openEnquiry: () => {},
  openCustomEnquiry: () => {},
  openApplication: () => {},
});

export const useLeadModal = () => useContext(LeadModalContext);

function LeadModal({ state, onClose }) {
  const { getList, siteInfo, getText } = useCms();
  const t = getText;
  const COURSES = getList("courses");
  const whiteLogo = useSlotImage("site.footer_logo", "/images/logo-white.png");
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const nameRef = useRef(null);
  const boxRef = useRef(null);

  const isDemo = state?.kind === "demo";
  const TIME_SLOTS = String(getText("site.demo.slots", DEFAULT_TIME_SLOTS))
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);

  // "Thank you, {name}. ... via {method} shortly." with the method in bold.
  const renderDoneText = () => {
    const first = form.name ? form.name.trim().split(" ")[0] : "";
    let template = String(
      getText(
        "site.demo.done_text",
        "Thank you, {name}. Our academic team will reach out via {method} shortly."
      )
    );
    template = first
      ? template.replace(/\{name\}/g, first)
      : template.replace(/,?\s*\{name\}/g, "");
    return template.split(/(\{method\})/).map((part, i) =>
      part === "{method}" ? (
        <strong key={i}>{form.method.toLowerCase()}</strong>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      )
    );
  };

  useEffect(() => {
    if (!state) return;
    setForm({ ...INITIAL_FORM, course: state.course || "" });
    setErrors({});
    setStatus("idle");
    setErrorMsg("");
    document.body.style.overflow = "hidden";

    if (boxRef.current) {
      boxRef.current.scrollTop = 0;
    }

    const timer = setTimeout(() => {
      const desktopPointer =
        typeof window !== "undefined" &&
        window.matchMedia?.("(pointer: fine) and (min-width: 781px)")?.matches;
      if (desktopPointer) {
        nameRef.current?.focus();
      } else {
        boxRef.current?.focus({ preventScroll: true });
      }
    }, 80);
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [state, onClose]);

  const setField = (key) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) {
      next.name = t("site.demo.err_name", "Please enter your full name.");
    }
    if (!isValidEmail(form.email)) {
      next.email = t("site.demo.err_email", "Enter a valid email address.");
    }
    if (!isValidPhone(form.phone)) {
      next.phone = t("site.demo.err_phone", "Enter a valid mobile number (e.g. +91 81291 08777).");
    }
    if (!form.course) {
      next.course = t("site.demo.err_course", "Please choose a course.");
    }
    if (
      isDemo &&
      form.date &&
      new Date(form.date) < new Date(new Date().toDateString())
    ) {
      next.date = t("site.demo.err_date", "Choose today or a later date.");
    }
    return next;
  };

  const composedMessage = [
    isDemo && form.slot ? `Preferred time: ${form.slot}` : "",
    form.message.trim(),
  ]
    .filter(Boolean)
    .join(" | ");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "loading") return;

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || form.website) return;

    setStatus("loading");
    setErrorMsg("");

    try {
      await submitLead(state.emailKind || state.kind, {
        full_name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.phone.trim(),
        course: form.course,
        preferred_contact_method: form.method,
        preferred_demo_date: isDemo && form.date ? form.date : null,
        message: composedMessage,
        source_page: window.location.pathname,
        website: form.website,
      });
      setStatus("done");
    } catch (err) {
      setErrorMsg(
        err.message || t("site.demo.err_submit", "We could not submit your request. Please try again.")
      );
      setStatus("error");
    }
  };

  const whatsappSummary = buildWhatsAppLink(
    `Hi ZEAKUS Team, I would like to ${
      isDemo ? "book a free demo class" : "enquire"
    } for ${form.course || "your courses"}.\nName: ${form.name}\nPhone: ${
      form.phone
    }\nEmail: ${form.email}${
      isDemo && form.date ? `\nPreferred Date: ${form.date}` : ""
    }${isDemo && form.slot ? `\nPreferred Time: ${form.slot}` : ""}\nPreferred Contact: ${
      form.method
    }${form.message ? `\nNote: ${form.message}` : ""}`,
    siteInfo.whatsapp
  );

  const renderField = (key, label, inputNode) => (
    <div className={`lead-field${errors[key] ? " has-err" : ""}`}>
      <label htmlFor={`lead-${key}`}>{label}</label>
      {inputNode}
      {errors[key] && <small role="alert">{errors[key]}</small>}
    </div>
  );

  return (
    <AnimatePresence>
      {state && (
        <motion.div
          className="lead-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={boxRef}
            tabIndex={-1}
            className="lead-box"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-title"
            initial={{ y: 28, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="lead-x"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="lead-layout">
              <aside className="lead-aside">
                <div className="lead-brand">
                  <img src={whiteLogo} alt={siteInfo.brandShort} />
                  <div>
                    <strong>{siteInfo.brandUpper}</strong>
                    <span>{siteInfo.brandLower}</span>
                  </div>
                </div>

                <span className="lead-aside-pill">
                  <Sparkles size={12} />
                  {isDemo ? t("site.demo.pill", "Free 1-on-1 Live Demo") : t("site.enquiry.pill", "Admissions Desk")}
                </span>

                <h4>
                  {isDemo
                    ? t("site.demo.heading", "See How Practical Training Builds Real Careers")
                    : (state?.heading || t("site.enquiry.heading", "Talk With Our Career Advisors"))}
                </h4>

                <p className="lead-aside-copy">
                  {isDemo
                    ? t("site.demo.copy", "Get a guided walkthrough of our ERP labs, dual GCC syllabus, and placement roadmap before you enroll.")
                    : t("site.enquiry.copy", "Receive tailored guidance on eligibility, upcoming Kochi & online batches, and certification pathways.")}
                </p>

                <ul className="lead-perks">
                  <li>
                    <Monitor size={15} />
                    <span><T k="site.demo.perk1" d="Live Tally Prime, Zoho & SAP HR lab preview" /></span>
                  </li>
                  <li>
                    <Clock size={15} />
                    <span><T k="site.demo.perk2" d="30-minute interactive session with a faculty mentor" /></span>
                  </li>
                  <li>
                    <Award size={15} />
                    <span><T k="site.demo.perk3" d="Course roadmap, internship & GCC placement brief" /></span>
                  </li>
                </ul>

                <div className="lead-aside-foot">
                  <span><T k="site.demo.help_label" d="Need quick help?" /></span>
                  <div className="lead-aside-links">
                    <a href={`tel:${siteInfo.phone1.replace(/\s/g, "")}`}>
                      <Phone size={13} />
                      {siteInfo.phone1}
                    </a>
                    <a
                      href={buildWhatsAppLink("", siteInfo.whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <WhatsAppIcon size={13} />
                      <T k="site.demo.whatsapp_label" d="WhatsApp" />
                    </a>
                  </div>
                </div>
              </aside>

              <div className="lead-main">
                {status === "done" ? (
                  <div className="lead-done">
                    <div className="lead-done-badge">
                      <CheckCircle2 size={40} />
                    </div>
                    <h3>
                      {isDemo
                        ? t("site.demo.done_title_demo", "Demo Session Requested!")
                        : t("site.demo.done_title_enquiry", "Enquiry Received!")}
                    </h3>
                    <p>{renderDoneText()}</p>

                    <div className="lead-done-summary">
                      <div>
                        <span><T k="site.demo.done_program" d="Program" /></span>
                        <strong>{form.course}</strong>
                      </div>
                      {isDemo && (form.date || form.slot) && (
                        <div>
                          <span><T k="site.demo.done_schedule" d="Preferred Schedule" /></span>
                          <strong>
                            {[form.date, form.slot].filter(Boolean).join(" • ")}
                          </strong>
                        </div>
                      )}
                      <div>
                        <span><T k="site.demo.done_contact" d="Contact Via" /></span>
                        <strong>{form.method}</strong>
                      </div>
                    </div>

                    <div className="lead-done-actions">
                      <a
                        className="xp-btn lead-wa-btn"
                        href={whatsappSummary}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <WhatsAppIcon size={15} />
                        <T k="site.demo.done_whatsapp" d="Confirm on WhatsApp" />
                      </a>
                      <button
                        type="button"
                        className="xp-btn ghost"
                        onClick={onClose}
                      >
                        <T k="site.demo.done_close" d="Done" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <span className="xp-eyebrow">
                      <i /> {isDemo ? t("site.demo.eyebrow", "BOOK YOUR FREE SESSION") : t("site.enquiry.eyebrow", "ADMISSION ENQUIRY")}
                    </span>
                    <h3 id="lead-title">
                      {isDemo ? t("site.demo.title", "Book a Free Demo") : t("site.enquiry.title", "Enquire Now")}
                    </h3>
                    <p className="lead-sub">
                      {isDemo
                        ? t("site.demo.sub", "Pick your preferred program and schedule — we'll handle the rest.")
                        : t("site.enquiry.sub", "Share your details and an advisor will get back to you.")}
                    </p>

                    <div className="lead-grid">
                      {renderField(
                        "name",
                        t("site.demo.label_name", "Full name *"),
                        <input
                          id="lead-name"
                          ref={nameRef}
                          value={form.name}
                          onChange={setField("name")}
                          autoComplete="name"
                          placeholder={t("site.demo.ph_name", "e.g. Rahul Sharma")}
                        />
                      )}
                      {renderField(
                        "phone",
                        t("site.demo.label_phone", "Mobile number *"),
                        <input
                          id="lead-phone"
                          type="tel"
                          value={form.phone}
                          onChange={setField("phone")}
                          autoComplete="tel"
                          placeholder={t("site.demo.ph_phone", "+91 81291 08777")}
                        />
                      )}
                      {renderField(
                        "email",
                        t("site.demo.label_email", "Email address *"),
                        <input
                          id="lead-email"
                          type="email"
                          value={form.email}
                          onChange={setField("email")}
                          autoComplete="email"
                          placeholder={t("site.demo.ph_email", "rahul@example.com")}
                        />
                      )}
                      {renderField(
                        "course",
                        t("site.demo.label_course", "Interested course *"),
                        <select
                          id="lead-course"
                          value={form.course}
                          onChange={setField("course")}
                        >
                          <option value="">{t("site.demo.select_course", "Select a program")}</option>
                          {COURSES.map((c) => (
                            <option key={c.slug} value={c.title}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {isDemo && (
                      <div className="lead-demo-schedule">
                        {renderField(
                          "date",
                          <span className="lead-label-inline">
                            <Calendar size={12} /> {t("site.demo.label_date", "Preferred demo date")}
                          </span>,
                          <input
                            id="lead-date"
                            type="date"
                            value={form.date}
                            onChange={setField("date")}
                            min={new Date().toISOString().slice(0, 10)}
                          />
                        )}

                        <div className="lead-field">
                          <label id="lead-slot-l">
                            <span className="lead-label-inline">
                              <Clock size={12} /> {t("site.demo.label_slot", "Preferred time slot")}
                            </span>
                          </label>
                          <div
                            className="lead-chips compact"
                            role="radiogroup"
                            aria-labelledby="lead-slot-l"
                          >
                            {TIME_SLOTS.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                role="radio"
                                aria-checked={form.slot === slot}
                                className={form.slot === slot ? "on" : ""}
                                onClick={() =>
                                  setForm((prev) => ({
                                    ...prev,
                                    slot: prev.slot === slot ? "" : slot,
                                  }))
                                }
                              >
                                {slot.split(" (")[0]}
                                <small>{slot.match(/\((.*)\)/)?.[1]}</small>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="lead-field">
                      <label id="lead-method-l">{t("site.demo.label_method", "Preferred contact method")}</label>
                      <div
                        className="lead-chips"
                        role="radiogroup"
                        aria-labelledby="lead-method-l"
                      >
                        {METHODS.map(({ label, icon: Icon }) => {
                          const displayLabel =
                            label === "Phone call"
                              ? t("site.demo.method_call", label)
                              : label === "WhatsApp"
                              ? t("site.demo.method_wa", label)
                              : t("site.demo.method_email", label);
                          return (
                            <button
                              key={label}
                              type="button"
                              role="radio"
                              aria-checked={form.method === label}
                              className={form.method === label ? "on" : ""}
                              onClick={() =>
                                setForm((prev) => ({ ...prev, method: label }))
                              }
                            >
                              <Icon size={13} />
                              {displayLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {renderField(
                      "message",
                      t("site.demo.label_message", "Questions or goals (optional)"),
                      <textarea
                        id="lead-message"
                        rows={2}
                        value={form.message}
                        onChange={setField("message")}
                        maxLength={600}
                        placeholder={t("site.demo.ph_message", "E.g., Looking for UAE payroll placement or weekend batch timings")}
                      />
                    )}

                    <input
                      className="lead-hp"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      name="website"
                      value={form.website}
                      onChange={setField("website")}
                    />

                    {status === "error" && (
                      <div className="lead-err" role="alert">
                        <AlertCircle size={16} />
                        <div>
                          {errorMsg}
                          <div className="lead-fallback">
                            <a href={`tel:${siteInfo.phone1.replace(/\s/g, "")}`}>
                              <Phone size={13} /> {siteInfo.phone1}
                            </a>
                            <a
                              href={buildWhatsAppLink("", siteInfo.whatsapp)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <WhatsAppIcon size={13} /> <T k="site.demo.whatsapp_label" d="WhatsApp" />
                            </a>
                          </div>
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="lead-submit-btn"
                      disabled={status === "loading"}
                    >
                      {status === "loading" ? (
                        <>
                          <Loader2 size={16} className="spin" />{" "}
                          {isDemo
                            ? t("site.demo.btn_loading", "Booking…")
                            : t("site.enquiry.btn_loading", "Sending…")}
                        </>
                      ) : (
                        <>
                          <span>
                            {isDemo ? t("site.demo.btn_demo", "Confirm Free Demo") : t("site.enquiry.btn", "Submit Enquiry")}
                          </span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>

                    <p className="lead-note">
                      <ShieldCheck size={13} />
                      <T k="site.demo.note" d="100% free consultation • Fee structure & syllabus shared during session." />
                    </p>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


function ApplicationModal({ open, onClose }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    if (status === "loading") return;
    if (name.trim().length < 2 || !isValidPhone(phone)) {
      setError("Please enter your name and a valid phone number.");
      return;
    }
    setStatus("loading"); setError("");
    try {
      await submitLead("application", { full_name: name.trim(), mobile: phone.trim(), source_page: window.location.pathname }, { file });
      setStatus("done");
    } catch (err) { setError(err.message || "Could not send your application."); setStatus("error"); }
  };
  useEffect(() => { if (open) { setName(""); setPhone(""); setFile(null); setStatus("idle"); setError(""); } }, [open]);
  if (!open) return null;
  return <div className="lead-overlay" onClick={onClose}>
    <div className="lead-box" role="dialog" aria-modal="true" aria-labelledby="application-title" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520, padding: 28 }}>
      <button type="button" className="lead-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
      {status === "done" ? <div className="lead-done"><CheckCircle2 size={42} /><h3><T k="site.x.application_sent" d="Application Sent" /></h3><p><T k="site.x.thank_you_the_zeakus_team_will_contact_y" d="Thank you. The ZEAKUS team will contact you soon." /></p><button type="button" className="xp-btn ghost" onClick={onClose}><T k="site.x.done" d="Done" /></button></div> : <form onSubmit={submit}>
        <h3 id="application-title"><T k="site.x.apply_as_student" d="Apply as Student" /></h3><p className="lead-sub"><T k="site.x.share_your_details_and_optionally_attach" d="Share your details and optionally attach your CV." /></p>
        <div className="lead-field"><label htmlFor="application-name"><T k="site.x.full_name" d="Full Name *" /></label><input id="application-name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="lead-field"><label htmlFor="application-phone"><T k="site.x.phone_number" d="Phone Number *" /></label><input id="application-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required /></div>
        <div className="lead-field"><label htmlFor="application-cv"><T k="site.x.upload_cv_optional" d="Upload CV (Optional)" /></label><input id="application-cv" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => setFile(e.target.files?.[0] || null)} /><small><T k="site.x.pdf_doc_or_docx_maximum_2_5_mb" d="PDF, DOC or DOCX · Maximum 2.5 MB" /></small></div>
        {error && <p role="alert" style={{ color: "#b3261e" }}>{error}</p>}
        <button type="submit" className="xp-btn" disabled={status === "loading"}>{status === "loading" ? "Sending…" : "Apply Now"}</button>
      </form>}
    </div>
  </div>;
}

export function LeadModalProvider({ children }) {
  const [modalState, setModalState] = useState(null);
  const [applicationOpen, setApplicationOpen] = useState(false);

  const openDemo = useCallback(
    (course = "") => setModalState({ kind: "demo", course }),
    []
  );
  const openEnquiry = useCallback(
    (course = "") => setModalState({ kind: "enquiry", course }),
    []
  );
  const openCustomEnquiry = useCallback(
    ({ heading = "Enquire Now", emailKind = "enquiry", course = "" } = {}) =>
      setModalState({ kind: "enquiry", heading, emailKind, course }),
    []
  );

  const openApplication = useCallback(() => openAdmissionPopup({ heading: "Apply as Student", emailKind: "application" }), []);
  const value = useMemo(
    () => ({ openDemo, openEnquiry, openCustomEnquiry, openApplication }),
    [openDemo, openEnquiry, openCustomEnquiry, openApplication]
  );

  return (
    <LeadModalContext.Provider value={value}>
      {children}
      <LeadModal state={modalState} onClose={() => setModalState(null)} />
      <ApplicationModal open={applicationOpen} onClose={() => setApplicationOpen(false)} />
    </LeadModalContext.Provider>
  );
}
