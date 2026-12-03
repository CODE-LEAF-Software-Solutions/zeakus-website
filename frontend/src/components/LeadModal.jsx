import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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

const METHODS = [
  { label: "Phone call", icon: Phone },
  { label: "WhatsApp", icon: WhatsAppIcon },
  { label: "Email", icon: Mail },
];

const TIME_SLOTS = [
  "Morning (10 AM - 1 PM)",
  "Afternoon (2 PM - 5 PM)",
  "Evening (6 PM - 8 PM)",
];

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
});

export const useLeadModal = () => useContext(LeadModalContext);

function LeadModal({ state, onClose }) {
  const { getList, siteInfo } = useCms();
  const COURSES = getList("courses");
  const whiteLogo = useSlotImage("site.footer_logo", "/images/logo-white.png");
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const nameRef = useRef(null);
  const boxRef = useRef(null);

  const isDemo = state?.kind === "demo";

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
      next.name = "Please enter your full name.";
    }
    if (!isValidEmail(form.email)) {
      next.email = "Enter a valid email address.";
    }
    if (!isValidPhone(form.phone)) {
      next.phone = "Enter a valid mobile number (e.g. +91 82818 65244).";
    }
    if (!form.course) {
      next.course = "Please choose a course.";
    }
    if (
      isDemo &&
      form.date &&
      new Date(form.date) < new Date(new Date().toDateString())
    ) {
      next.date = "Choose today or a later date.";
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
      await submitLead(state.kind, {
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
        err.message || "We could not submit your request. Please try again."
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
                  {isDemo ? "Free 1-on-1 Live Demo" : "Admissions Desk"}
                </span>

                <h4>
                  {isDemo
                    ? "See How Practical Training Builds Real Careers"
                    : "Talk With Our Career Advisors"}
                </h4>

                <p className="lead-aside-copy">
                  {isDemo
                    ? "Get a guided walkthrough of our ERP labs, dual GCC syllabus, and placement roadmap before you enroll."
                    : "Receive tailored guidance on eligibility, upcoming Kochi & online batches, and certification pathways."}
                </p>

                <ul className="lead-perks">
                  <li>
                    <Monitor size={15} />
                    <span>Live Tally Prime, Zoho &amp; SAP HR lab preview</span>
                  </li>
                  <li>
                    <Clock size={15} />
                    <span>30-minute interactive session with a faculty mentor</span>
                  </li>
                  <li>
                    <Award size={15} />
                    <span>Course roadmap, internship &amp; GCC placement brief</span>
                  </li>
                </ul>

                <div className="lead-aside-foot">
                  <span>Need quick help?</span>
                  <div className="lead-aside-links">
                    <a href={`tel:${siteInfo.phone1.replace(/\s/g, "")}`}>
                      <Phone size={13} />
                      {siteInfo.phone1}
                    </a>
                    <a
                      href={`https://wa.me/${siteInfo.whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <WhatsAppIcon size={13} />
                      WhatsApp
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
                      {isDemo ? "Demo Session Requested!" : "Enquiry Received!"}
                    </h3>
                    <p>
                      Thank you{form.name ? `, ${form.name.split(" ")[0]}` : ""}.
                      Our academic team will reach out via{" "}
                      <strong>{form.method.toLowerCase()}</strong> shortly.
                    </p>

                    <div className="lead-done-summary">
                      <div>
                        <span>Program</span>
                        <strong>{form.course}</strong>
                      </div>
                      {isDemo && (form.date || form.slot) && (
                        <div>
                          <span>Preferred Schedule</span>
                          <strong>
                            {[form.date, form.slot].filter(Boolean).join(" • ")}
                          </strong>
                        </div>
                      )}
                      <div>
                        <span>Contact Via</span>
                        <strong>{form.method}</strong>
                      </div>
                    </div>

                    <div className="lead-done-actions">
                      <a
                        className="xp-btn lead-wa-btn"
                        href={whatsappSummary}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <WhatsAppIcon size={15} />
                        Confirm on WhatsApp
                      </a>
                      <button
                        type="button"
                        className="xp-btn ghost"
                        onClick={onClose}
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <span className="xp-eyebrow">
                      <i /> {isDemo ? "BOOK YOUR FREE SESSION" : "ADMISSION ENQUIRY"}
                    </span>
                    <h3 id="lead-title">
                      {isDemo ? "Book a Free Demo" : "Enquire Now"}
                    </h3>
                    <p className="lead-sub">
                      {isDemo
                        ? "Pick your preferred program and schedule — we'll handle the rest."
                        : "Share your details and an advisor will get back to you."}
                    </p>

                    <div className="lead-grid">
                      {renderField(
                        "name",
                        "Full name *",
                        <input
                          id="lead-name"
                          ref={nameRef}
                          value={form.name}
                          onChange={setField("name")}
                          autoComplete="name"
                          placeholder="e.g. Rahul Sharma"
                        />
                      )}
                      {renderField(
                        "phone",
                        "Mobile number *",
                        <input
                          id="lead-phone"
                          type="tel"
                          value={form.phone}
                          onChange={setField("phone")}
                          autoComplete="tel"
                          placeholder="+91 82818 65244"
                        />
                      )}
                      {renderField(
                        "email",
                        "Email address *",
                        <input
                          id="lead-email"
                          type="email"
                          value={form.email}
                          onChange={setField("email")}
                          autoComplete="email"
                          placeholder="rahul@example.com"
                        />
                      )}
                      {renderField(
                        "course",
                        "Interested course *",
                        <select
                          id="lead-course"
                          value={form.course}
                          onChange={setField("course")}
                        >
                          <option value="">Select a program</option>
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
                            <Calendar size={12} /> Preferred demo date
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
                              <Clock size={12} /> Preferred time slot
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
                      <label id="lead-method-l">Preferred contact method</label>
                      <div
                        className="lead-chips"
                        role="radiogroup"
                        aria-labelledby="lead-method-l"
                      >
                        {METHODS.map(({ label, icon: Icon }) => (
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
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {renderField(
                      "message",
                      "Questions or goals (optional)",
                      <textarea
                        id="lead-message"
                        rows={2}
                        value={form.message}
                        onChange={setField("message")}
                        maxLength={600}
                        placeholder="E.g., Looking for UAE payroll placement or weekend batch timings"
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
                              href={`https://wa.me/${siteInfo.whatsapp}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <WhatsAppIcon size={13} /> WhatsApp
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
                          <Loader2 size={16} className="spin" /> Booking…
                        </>
                      ) : (
                        <>
                          <span>
                            {isDemo ? "Confirm Free Demo" : "Submit Enquiry"}
                          </span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>

                    <p className="lead-note">
                      <ShieldCheck size={13} />
                      100% free consultation • Fee structure &amp; syllabus shared during session.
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

export function LeadModalProvider({ children }) {
  const [modalState, setModalState] = useState(null);

  const openDemo = useCallback(
    (course = "") => setModalState({ kind: "demo", course }),
    []
  );
  const openEnquiry = useCallback(
    (course = "") => setModalState({ kind: "enquiry", course }),
    []
  );

  const value = useMemo(
    () => ({ openDemo, openEnquiry }),
    [openDemo, openEnquiry]
  );

  return (
    <LeadModalContext.Provider value={value}>
      {children}
      <LeadModal state={modalState} onClose={() => setModalState(null)} />
    </LeadModalContext.Provider>
  );
}
