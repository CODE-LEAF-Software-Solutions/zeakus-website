import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Calendar,
  CheckCircle2,
  MapPin,
  Phone,
  X,
  Zap,
} from "lucide-react";

import { buildWhatsAppLink, isValidPhone, submitLead } from "../lib/api";
import { useCms } from "../lib/cms";
import T from "./T";
import WhatsAppIcon from "./WhatsAppIcon";

const LAST_SHOWN_KEY = "zeakus_welcome_popup_last_shown_v2";
const SUBMITTED_KEY = "zeakus_welcome_popup_submitted_v2";
const INITIAL_DELAY_MS = 5000;
const COOLDOWN_MS = 30 * 1000; // brief cooldown on rapid reloads within the same tab
const REMINDER_MS = 45 * 1000; // 45 seconds reminder after closing

export default function AdmissionsPopup() {
  const { siteInfo, getText, isSectionHidden } = useCms();
  const popupHidden = isSectionHidden("site", "admissions_popup");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [custom, setCustom] = useState(null);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dismissCount, setDismissCount] = useState(0);

  const isSubmitted = () => {
    try {
      return sessionStorage.getItem(SUBMITTED_KEY) === "1";
    } catch {
      return false;
    }
  };

  useEffect(() => {
    if (popupHidden || isSubmitted()) return;

    let delay = INITIAL_DELAY_MS;
    try {
      const lastShown = Number(sessionStorage.getItem(LAST_SHOWN_KEY) || 0);
      const elapsed = Date.now() - lastShown;
      if (lastShown && elapsed < COOLDOWN_MS) {
        delay = Math.max(INITIAL_DELAY_MS, COOLDOWN_MS - elapsed);
      }
    } catch {
      // Ignore storage errors
    }

    const timer = setTimeout(() => {
      if (isSubmitted()) return;
      setOpen(true);
      try {
        sessionStorage.setItem(LAST_SHOWN_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [popupHidden]);

  // Re-open gently after closing (up to 3 reminders per session unless submitted)
  useEffect(() => {
    if (popupHidden || open || done || dismissCount === 0 || dismissCount > 3 || isSubmitted()) {
      return;
    }

    const reminderTimer = setTimeout(() => {
      if (isSubmitted()) return;
      setOpen(true);
      try {
        sessionStorage.setItem(LAST_SHOWN_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }
    }, REMINDER_MS);

    return () => clearTimeout(reminderTimer);
  }, [popupHidden, open, done, dismissCount]);

  useEffect(() => {
    const onOpen = (e) => {
      setCustom(e.detail?.heading ? e.detail : null);
      setDone(false);
      setError("");
      setOpen(true);
    };
    window.addEventListener("zeakus:open-admission", onOpen);
    return () => window.removeEventListener("zeakus:open-admission", onOpen);
  }, []);

  const close = () => {
    setOpen(false);
    setCustom(null);
    setDismissCount((c) => c + 1);
    try {
      sessionStorage.setItem(LAST_SHOWN_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const clean = phone.trim();
    if (!name.trim()) {
      setError(getText("site.popupx.err_name", "Please enter your name."));
      return;
    }
    if (!isValidPhone(clean)) {
      setError(getText("site.popupx.err_phone", "Please enter a valid WhatsApp or mobile number."));
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await submitLead(custom?.emailKind || "admission", {
        full_name: name.trim(),
        fullName: name.trim(),
        email: "",
        mobile: clean,
        course: "2026 Cohort Enquiry",
        preferred_contact_method: "WhatsApp",
        message: custom?.heading ? `Request from: ${custom.heading}` : "Requested seat callback from Admissions Have Started popup",
        source_page: window.location.pathname,
      });
      setDone(true);
      try {
        sessionStorage.setItem(SUBMITTED_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    } catch (err) {
      setError(err.message || getText("site.popupx.err_submit", "Could not submit right now. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const advisorLink = buildWhatsAppLink(
    "Hi ZEAKUS Academic Advisor, I would like to know more about the 2026 Batch admissions.",
    siteInfo.whatsapp
  );

  const seatWhatsAppLink = buildWhatsAppLink(
    `Hi ZEAKUS Team, I would like to claim my seat for the 2026 Batch. My name is ${name.trim()} and my number is ${phone.trim()}.`,
    siteInfo.whatsapp
  );

  if (popupHidden && !open) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="adm-popup-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className="adm-popup-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="adm-popup-title"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* TOP PURPLE GRADIENT BANNER */}
            <div className="adm-popup-head">
              <button
                type="button"
                className="adm-popup-close"
                onClick={close}
                aria-label="Close admissions popup"
              >
                <X size={16} strokeWidth={2.5} />
              </button>

              <span className="adm-popup-badge">
                <T k="site.popup.badge" d="ADMISSIONS OPEN • 2026 BATCH" />
              </span>

              <h2 id="adm-popup-title">
                {custom?.heading || <T k="site.popup.title" d="Admissions Have Started!" />}
              </h2>
              <p>
                <T
                  k="site.popup.sub"
                  d="Fast-track your career with industry-recognized certifications across India & GCC. Limited seats available for this cohort."
                />
              </p>
            </div>

            {/* WHITE BODY */}
            <div className="adm-popup-body">
              <div className="adm-popup-stats">
                <div className="adm-popup-stat">
                  <span className="adm-stat-ico purple">
                    <Calendar size={16} />
                  </span>
                  <small><T k="site.popupx.next_batch" d="NEXT BATCH" /></small>
                  <strong><T k="site.popupx.dec_15_starts" d="Dec 15 Starts" /></strong>
                </div>

                <div className="adm-popup-stat">
                  <span className="adm-stat-ico amber">
                    <MapPin size={16} />
                  </span>
                  <small><T k="site.popupx.format" d="FORMAT" /></small>
                  <strong><T k="site.popupx.campus_hybrid" d="Campus / Hybrid" /></strong>
                </div>

                <div className="adm-popup-stat">
                  <span className="adm-stat-ico teal">
                    <BadgeCheck size={16} />
                  </span>
                  <small><T k="site.popupx.placement" d="PLACEMENT" /></small>
                  <strong><T k="site.popupx.100_support" d="100% Support" /></strong>
                </div>
              </div>

              {done ? (
                <div className="adm-popup-done">
                  <CheckCircle2 size={40} />
                  <h4><T k="site.popupx.seat_request_received" d="Seat Request Received!" /></h4>
                  <p><T k="site.popupx.our_academic_advisor_will_call" d="Our academic advisor will call or WhatsApp you on" />{" "}
                    <strong>{phone.trim()}</strong>{" "}<T k="site.popupx.within_15_minutes" d="within 15 minutes." /></p>
                  <a
                    href={seatWhatsAppLink}
                    target="_blank"
                    rel="noreferrer"
                    className="adm-popup-submit"
                    style={{ display: "grid", placeItems: "center" }}
                  ><T k="site.popupx.continue_on_whatsapp" d="Continue on WhatsApp" /></a>
                </div>
              ) : (
                <form
                  className="adm-popup-form"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <div className="adm-popup-input-wrap">
<input type="text" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); setError(""); }} placeholder={getText("site.popupx.name_placeholder", "Your name")} aria-label="Your name" />
</div>
<div className="adm-popup-input-wrap">
                    <Phone size={16} />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder={getText("site.popupx.enter_whatsapp_mobile_number", "Enter WhatsApp / Mobile Number...")}
                      aria-label="WhatsApp or Mobile Number"
                    />
                  </div>

                  {error && (
                    <p className="adm-popup-err" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="adm-popup-submit"
                    disabled={submitting}
                  >
                    {submitting ? getText("site.popupx.btn_loading", "Submitting...") : getText("site.popupx.btn", "Claim Your Seat Now")}
                  </button>
                </form>
              )}

              <div className="adm-popup-foot">
                <a
                  href={advisorLink}
                  target="_blank"
                  rel="noreferrer"
                  className="adm-popup-advisor"
                >
                  <WhatsAppIcon size={16} /><T k="site.popupx.chat_with_academic_advisor" d="Chat with Academic Advisor" /></a>

                <span className="adm-popup-callback">
                  <Zap size={14} fill="currentColor" /><T k="site.popupx.15_min_instant_callback" d="15-min instant callback" /></span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
