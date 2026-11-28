import { useState } from "react";
import {
  Smartphone,
  Phone,
  MapPin,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";

import { Reveal } from "./shared";
import { useLeadModal } from "./LeadModal";
import { submitLead } from "../lib/api";
import "../styles/AdmissionCTA.css";

const programs = [
  "Human Resource Management (HRM)",
  "Indian & UAE Payroll Management",
  "GCC Accounting & Taxation",
  "GCC Pharmacy Licensing Preparation",
];

const PHONE = "+91 82818 65244";

export default function AdmissionCTA() {
  const { openDemo } = useLeadModal();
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
      newErrors.contact = "Please enter your mobile or email.";
    } else if (!emailRegex.test(value) && !phoneRegex.test(value)) {
      newErrors.contact = "Please enter a valid email or mobile number.";
    }

    if (!form.program) {
      newErrors.program = "Please select a programme.";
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
        contact: "Unable to submit right now. Please try WhatsApp or Call.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="cta">
      <div className="container cta-container">
        <Reveal className="cta-box">
          <span className="cta-tag">Quick Admissions Connect</span>

          <h2>
            Ready to Take the <span>Next Step?</span>
          </h2>

          <p className="cta-description">
            Connect with our admissions team for course guidance, fee
            structures, and immediate batch availability.
          </p>

          {done ? (
            <div className="cta-success">
              <CheckCircle2 size={22} />
              Thank you! Your admission enquiry has been received.
            </div>
          ) : (
            <form className="cta-form" onSubmit={handleSubmit} noValidate>
              <div className="cta-field">
                <Smartphone size={17} />

                <input
                  type="text"
                  placeholder="Enter mobile or email..."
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
                  <option value="">Select Program</option>

                  {programs.map((program) => (
                    <option key={program} value={program}>
                      {program}
                    </option>
                  ))}
                </select>

                {errors.program && <em>{errors.program}</em>}
              </div>

              <button type="submit" className="cta-submit" disabled={sending}>
                {sending ? "Sending…" : "Get Prospectus"}
              </button>
            </form>
          )}

          <button
            type="button"
            className="cta-demo"
            onClick={() => openDemo()}
          >
            Or Book a Demo Class
          </button>

          <div className="cta-contact">
            <a
              className="cta-whatsapp"
              href="https://wa.me/918281865244?text=Hi%2C%20I%20want%20to%20know%20about%20admissions"
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={16} />
              Chat on WhatsApp
            </a>

            <a className="cta-phone" href="tel:+918281865244">
              <Phone size={15} />
              {PHONE}
            </a>

            <span className="cta-location">
              <MapPin size={16} />
              Kochi Campus • Mon-Sat 9AM-6:30PM
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
