
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Building2,
  GraduationCap,
  ArrowDown,
  ArrowRight,
  MessageCircle,
  Headphones,
  BriefcaseBusiness,
  Instagram,
  Facebook,
  Linkedin,
  Send,
  CheckCircle2,
  Globe,
  ChevronRight,
  CalendarDays,
} from "lucide-react";

import "../styles/pages/Contact.css";
import { isValidPhone, submitLead } from "../lib/api";

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.13,
    },
  },
};

const helplines = [
  {
    icon: GraduationCap,
    title: "Admissions Desk",
    description:
      "Application status, fees, and prospective batch timings.",
    phone: "+91 82818 65244",
    link: "https://wa.me/918281865244",
  },
  {
    icon: Headphones,
    title: "Student Support",
    description:
      "Transcript assistance, LMS access, and student services.",
    phone: "+91 79941 99902",
    link: "https://wa.me/917994199902",
  },
  {
    icon: BriefcaseBusiness,
    title: "Corporate Partnerships",
    description:
      "Executive training, placements, and enterprise MoUs.",
    phone: "+91 74491 9482",
    link: "https://wa.me/91744919482",
  },
];

const programs = [
  "GCC Accounting & Taxation (UAE / KSA)",
  "Indian & UAE Payroll Management",
  "Human Resource Management (HRM)",
  "GCC Pharmacy Licensing Prep",
  "AI-Driven Financial Analytics",
];

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    program: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitStatus === "loading") return;

    if (!isValidPhone(formData.phone)) {
      setSubmitError(
        "Please enter a valid mobile number (e.g. +91 82818 65244)."
      );
      setSubmitStatus("error");
      return;
    }

    setSubmitStatus("loading");
    setSubmitError("");
    try {
      await submitLead("enquiry", {
        full_name: formData.name.trim(),
        email: formData.email.trim(),
        mobile: formData.phone.trim(),
        course: formData.program,
        preferred_contact_method: "Phone call",
        message: "",
        source_page: "/contact",
      });
      setSubmitted(true);
      setSubmitStatus("idle");
    } catch (err) {
      setSubmitError(
        err.message || "We could not submit your enquiry. Please try again."
      );
      setSubmitStatus("error");
    }
  };

  return (
    <main className="contact-page" id="contact">

      {/* HERO SECTION */}

      <section className="contact-hero">
        <div className="contact-container contact-hero-grid">

          <div className="contact-hero-content">
            <div className="contact-eyebrow">
              <span className="eyebrow-dot"></span>
              Admissions &amp; Campus Enquiries
            </div>

            <h1>
              Let's <span>Connect.</span>
            </h1>

            <p>
              Have questions about curriculum, admissions, or prospective
              cohorts? Connect directly with our advisors across our
              flagship Kochi and Dubai campuses.
            </p>

            <div className="contact-highlights">
              <span><Clock /> &lt; 2hr Response Time</span>
              <span><MapPin /> Walk-ins Welcome</span>
              <span><Globe /> Kochi &amp; Dubai Desks</span>
            </div>

            <div className="contact-hero-buttons">
              <a href="#admission-form" className="contact-primary-btn">
                Fast-Track Enquiry <ArrowDown size={15} />
              </a>

              <a href="tel:+918281865244" className="contact-outline-btn">
                <Phone size={15} /> Call Desk
              </a>
            </div>
          </div>

          <motion.div
            className="contact-hero-image"
            initial={{ opacity: 1, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <img
              src="/images/campus.png"
              alt="Zeakus Institution Academic Campus"
            />

            <div className="campus-image-overlay">
              <div className="campus-overlay-icon">
                <Building2 size={21} />
              </div>

              <div className="campus-overlay-text">
                <h4>Global Academic Hubs</h4>
                <p>Kochi Infopark</p>
              </div>

              <span className="open-today">Open Today</span>
            </div>
          </motion.div>

        </div>
      </section>


      {/* CAMPUS AND ADMISSION FORM */}

      <section className="contact-campus-section">
        <div className="contact-container contact-campus-grid">

          <motion.div
            className="campus-details-column"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            <motion.div className="contact-section-heading" variants={fadeUp}>
              <span>OUR LOCATIONS</span>
              <h2>Campuses & Desks</h2>
            </motion.div>

            <motion.div className="campus-card" variants={fadeUp} whileHover={{ y: -4 }}>
              <div className="campus-card-top">
                <span className="campus-tag">India Academic HQ</span>
                <div className="campus-card-icon">
                  <Building2 size={19} />
                </div>
              </div>

              <h3>Kochi Campus</h3>

              <div className="campus-info">
                <MapPin />
                <span>
                  Infopark Expressway, Kakkanad, Kochi, Kerala – 682017
                </span>
              </div>

              <div className="campus-info">
                <Phone />
                <span>+91 82818 65244</span>
                <small>Mon – Sat, 9am – 6:30pm</small>
              </div>

              <div className="campus-info">
                <Mail />
                <span>kochi@zeakus.example</span>
              </div>

              <div className="campus-card-divider"></div>

              <div className="campus-card-actions">
                <a
                  href="https://wa.me/918281865244"
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={14} />
                  WhatsApp Kochi
                </a>

                <a href="tel:+918281865244">
                  <Phone size={14} />
                  Call Desk
                </a>
              </div>
            </motion.div>
          </motion.div>


          {/* ADMISSION FORM */}

          <motion.div
            className="admission-form-card"
            id="admission-form"
            initial={{ opacity: 0, y: 45 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="form-heading">
              <span>FAST-TRACK CONSULTATION</span>
              <h3>Admission Enquiry</h3>
              <p>
                Send your details and an advisor will connect within 2 hours.
              </p>
            </div>

            {submitted ? (
              <div className="form-success">
                <CheckCircle2 size={48} />
                <h3>Enquiry Submitted!</h3>
                <p>
                  Thank you for contacting Zeakus Institution.
                  Our admissions team will get in touch with you.
                </p>
                <button onClick={() => setSubmitted(false)}>
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>

                <div className="form-field">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. Rahul Sharma"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+91 82818 65244"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="rahul@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Program of Interest *</label>
                  <select
                    name="program"
                    value={formData.program}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select an academic program</option>
                    {programs.map((program) => (
                      <option key={program} value={program}>
                        {program}
                      </option>
                    ))}
                  </select>
                </div>

                {submitStatus === "error" && (
                  <p
                    role="alert"
                    style={{
                      color: "#b3261e",
                      fontSize: 13,
                      fontWeight: 600,
                      margin: "0 0 12px",
                    }}
                  >
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  className="submit-enquiry-btn"
                  disabled={submitStatus === "loading"}
                >
                  {submitStatus === "loading" ? "SENDING…" : "SUBMIT ENQUIRY"}{" "}
                  <ArrowRight size={16} />
                </button>

              </form>
            )}
          </motion.div>

        </div>
      </section>


      {/* SPECIALIZED HELPLINES */}

      <section className="contact-helpline-section">
        <div className="contact-container">

          <motion.div
            className="helpline-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span>QUICK SUPPORT</span>
            <h2>Specialized Helplines</h2>
          </motion.div>

          <motion.div
            className="helpline-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            {helplines.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  className="helpline-card"
                  key={item.title}
                  variants={fadeUp}
                  whileHover={{ y: -7 }}
                >
                  <div className="helpline-icon">
                    <Icon size={19} />
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <div className="helpline-card-bottom">
                    <a href={`tel:${item.phone.replaceAll(" ", "")}`}>
                      <Phone size={14} />
                      {item.phone}
                    </a>

                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

        </div>
      </section>

    </main>
  );
}

export default Contact;
