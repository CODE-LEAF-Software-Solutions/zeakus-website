import { useState } from "react";
import {
  Smartphone,
  Phone,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import WhatsAppIcon from "./WhatsAppIcon";

import { Reveal } from "./shared";
import { useLeadModal } from "./LeadModal";
import { buildWhatsAppLink, submitLead } from "../lib/api";
import { useCms } from "../lib/cms";
import T from "./T";
import "../styles/AdmissionCTA.css";

export default function AdmissionCTA() {
  const { openDemo } = useLeadModal();
  const { siteInfo, getList, getText } = useCms();
  const programs = getList("courses").map((c) => c.title);
  const [form, setForm] = useState({
    contact: "",
    program: "",
  });

  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);

  const validate = () => {
    const newErrors = {};
    const value = form.contact.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[\d\s-]{10,14}$/;

    if (!value) {
      newErrors.contact = getText("home.ctax.err_empty", "Please enter your mobile or email.");
    } else if (!emailRegex.test(value) && !phoneRegex.test(value)) {
      newErrors.contact = getText("home.ctax.err_invalid", "Please enter a valid email or mobile number.");
    }

    if (!form.program) {
      newErrors.program = getText("home.ctax.err_program", "Please select a programme.");
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    const contactVal = form.contact.trim();
    const isEmail = contactVal.includes("@");

    setSending(true);
    try {
      await submitLead("enquiry", {
        full_name: "Prospectus request",
        email: isEmail ? contactVal : "",
        mobile: isEmail ? "" : contactVal,
        course: form.program,
        preferred_contact_method: isEmail ? "Email" : "Phone call",
        message: "Prospectus request from homepage",
        source_page: "/",
      });
      setDone(true);
    } catch {
      setErrors({
        contact: getText("home.ctax.err_submit", "Unable to submit right now. Please try WhatsApp or Call."),
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="cta">
      <div className="container cta-container">
        <Reveal className="cta-box">
          <span className="cta-tag">
            <T k="home.cta.tag" d="Quick Admissions Connect" />
          </span>

          <h2>
            <T k="home.cta.title" d="Ready to Take the Next Step?" />
          </h2>

          <p className="cta-description">
            <T
              k="home.cta.desc"
              d="Connect with our admissions team for course guidance, fee structures, and immediate batch availability."
            />
          </p>

          {done ? (
            <div className="cta-success">
              <CheckCircle2 size={22} />
              <span>
                <T k="home.ctax.thank_you_your_admission_enquiry" d="Thank you! Your admission enquiry has been received." />
              </span>
              <a
                className="cta-whatsapp"
                href={buildWhatsAppLink(
                  `Hi ZEAKUS Team, I requested the prospectus for ${form.program || "your courses"}. Contact: ${form.contact}`,
                  siteInfo.whatsapp
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon size={15} />
                <span>WhatsApp</span>
              </a>
            </div>
          ) : (
            <form className="cta-form" onSubmit={handleSubmit} noValidate>
              <div className="cta-field">
                <Smartphone size={17} />

                <input
                  type="text"
                  placeholder={getText("home.ctax.enter_mobile_or_email", "Enter mobile or email...")}
                  value={form.contact}
                  onChange={(e) => {
                    setForm({ ...form, contact: e.target.value });
                    setErrors({ ...errors, contact: "" });
                  }}
                  aria-label="Mobile or email"
                  aria-invalid={!!errors.contact}
                />

                {errors.contact && <em>{errors.contact}</em>}
              </div>

              <div className="cta-field">
                <select
                  value={form.program}
                  onChange={(e) => {
                    setForm({ ...form, program: e.target.value });
                    setErrors({ ...errors, program: "" });
                  }}
                  aria-label="Select programme"
                  aria-invalid={!!errors.program}
                >
                  <option value=""><T k="home.ctax.select_program" d="Select Program" /></option>

                  {programs.map((program) => (
                    <option key={program} value={program}>
                      {program}
                    </option>
                  ))}
                </select>

                {errors.program && <em>{errors.program}</em>}
              </div>

              <button type="submit" className="cta-submit" disabled={sending}>
                {sending ? getText("home.ctax.btn_loading", "Sending…") : getText("home.ctax.btn", "Get Prospectus")}
              </button>
            </form>
          )}

          <button
            type="button"
            className="cta-demo"
            onClick={() => openDemo()}
          ><T k="home.ctax.or_book_a_demo_class" d="Or Book a Demo Class" /></button>

          <div className="cta-contact">
            <a
              className="cta-whatsapp"
              href={buildWhatsAppLink("Hi, I want to know about admissions", siteInfo.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon size={16} /><T k="home.ctax.chat_on_whatsapp" d="Chat on WhatsApp" /></a>

            <a className="cta-phone" href={`tel:${siteInfo.phone1.replace(/\s/g, "")}`}>
              <Phone size={15} />
              {siteInfo.phone1}
            </a>

            <span className="cta-location">
              <MapPin size={16} /><T k="home.ctax.kochi_campus_mon_sat_9am" d="Kochi Campus • Mon-Sat 9AM-6:30PM" /></span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
