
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
import {
  buildWhatsAppLink,
  isValidPhone,
  normalizeWhatsAppNumber,
  submitLead,
} from "../lib/api";
import { useCms } from "../lib/cms";
import { getRouteMeta } from "../data/seo";
import { usePageMeta } from "../lib/usePageMeta";
import WhatsAppIcon from "../components/WhatsAppIcon";
import T from "../components/T";
import Vis from "../components/Vis";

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

const HELPLINE_ICONS = {
  GraduationCap,
  Headphones,
  BriefcaseBusiness,
  Phone,
  Mail,
  MessageCircle: WhatsAppIcon,
};

function resolveHelplineWhatsAppUrl(item, fallbackDigits) {
  const phoneDigits = normalizeWhatsAppNumber(item?.phone, fallbackDigits);
  const rawLink = String(item?.link || "").trim();
  if (!rawLink) {
    return `https://wa.me/${phoneDigits}`;
  }
  const waMatch = rawLink.match(/(?:wa\.me\/|api\.whatsapp\.com\/send\?[^#]*phone=)([^&#?]+)/i);
  if (waMatch) {
    const clean = normalizeWhatsAppNumber(decodeURIComponent(waMatch[1]), phoneDigits);
    return `https://wa.me/${clean}`;
  }
  return `https://wa.me/${phoneDigits}`;
}

function Contact() {
  usePageMeta(getRouteMeta("/contact"));
  const { getList, getSlot, siteInfo, getText, isSectionHidden } = useCms();
  const helplines = getList("helplines");
  const programs = getList("courses").map((c) => c.title);
  const heroSlot = getSlot("contact.hero_image", "/images/campus.webp", {
    title: "Global Academic Hubs",
    body: "Kochi Infopark",
  });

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
        getText("contact.x.err_phone", "Please enter a valid mobile number (e.g. +91 81291 08777).")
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
        err.message || getText("contact.x.err_submit", "We could not submit your enquiry. Please try again.")
      );
      setSubmitStatus("error");
    }
  };

  return (
    <div className="contact-page" id="contact">

      {/* HERO SECTION */}

      <Vis page="contact" id="hero">
<section className="contact-hero">
        <div className="contact-container contact-hero-grid">

          <div className="contact-hero-content">
            <div className="contact-eyebrow">
              <span className="eyebrow-dot"></span>
              <T
                k="contact.hero.eyebrow"
                d="Admissions & Campus Enquiries"
              />
            </div>

            <h1><T k="contact.x.let_s" d="Let's" />{" "}<span><T k="contact.x.connect" d="Connect." /></span>
            </h1>

            <p>
              <T
                k="contact.hero.desc"
                d="Have questions about curriculum, admissions, or prospective cohorts? Connect directly with our advisors across our flagship Kochi and Dubai campuses."
              />
            </p>

            <div className="contact-highlights">
              <span><Clock />{" "}<T k="contact.x.2hr_response_time" d="< 2hr Response Time" /></span>
              <span><MapPin />{" "}<T k="contact.x.walk_ins_welcome" d="Walk-ins Welcome" /></span>
              <span><Globe />{" "}<T k="contact.x.kochi_dubai_desks" d="Kochi & Dubai Desks" /></span>
            </div>

            <div className="contact-hero-buttons">
              <a href="#admission-form" className="contact-primary-btn"><T k="contact.x.fast_track_enquiry" d="Fast-Track Enquiry" />{" "}<ArrowDown size={15} />
              </a>

              <a href={`tel:${siteInfo.phone1.replace(/\s/g, "")}`} className="contact-outline-btn">
                <Phone size={15} />{" "}<T k="contact.x.call_desk" d="Call Desk" /></a>
            </div>
          </div>

          <motion.div
            className="contact-hero-image"
            initial={{ opacity: 1, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <img
              src={heroSlot.src}
              alt="Zeakus Institution Academic Campus"
            />

            <div className="campus-image-overlay">
              <div className="campus-overlay-icon">
                <Building2 size={21} />
              </div>

              <div className="campus-overlay-text">
                <h4>{heroSlot.title}</h4>
                <p>{heroSlot.body}</p>
              </div>

              <span className="open-today"><T k="contact.x.open_today" d="Open Today" /></span>
            </div>
          </motion.div>

        </div>
      </section>
</Vis>


      {/* CAMPUS AND ADMISSION FORM */}

      {!(isSectionHidden("contact", "campus") && isSectionHidden("contact", "form")) && (
<section className="contact-campus-section">
        <div className="contact-container contact-campus-grid">

          <Vis page="contact" id="campus">
            <motion.div
              className="campus-details-column"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: "some" }}
              variants={stagger}
            >
              <motion.div className="contact-section-heading" variants={fadeUp}>
                <span><T k="contact.x.our_locations" d="OUR LOCATIONS" /></span>
                <h2><T k="contact.x.campuses_desks" d="Campuses & Desks" /></h2>
              </motion.div>

              <motion.div className="campus-card" variants={fadeUp} whileHover={{ y: -4 }}>
                <div className="campus-card-top">
                  <span className="campus-tag"><T k="contact.x.india_academic_hq" d="India Academic HQ" /></span>
                  <div className="campus-card-icon">
                    <Building2 size={19} />
                  </div>
                </div>

                <h3><T k="contact.x.kochi_campus" d="Kochi Campus" /></h3>

                <div className="campus-info">
                  <MapPin />
                  <span>{siteInfo.address}</span>
                </div>

                <div className="campus-info">
                  <Phone />
                  <span>{siteInfo.phone1}</span>
                  <small><T k="contact.x.mon_sat_9am_6_30pm" d="Mon – Sat, 9am – 6:30pm" /></small>
                </div>

                <div className="campus-info">
                  <Mail />
                  <span>{siteInfo.email}</span>
                </div>

                <div className="campus-card-divider"></div>

                <div className="campus-card-actions">
                  <a
                    href={`https://wa.me/${siteInfo.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon size={14} /><T k="contact.x.whatsapp_kochi" d="WhatsApp Kochi" /></a>

                  <a href={`tel:${siteInfo.phone1.replace(/\s/g, "")}`}>
                    <Phone size={14} /><T k="contact.x.call_desk" d="Call Desk" /></a>
                </div>
              </motion.div>
            </motion.div>
          </Vis>


          {/* ADMISSION FORM */}

          <Vis page="contact" id="form">
            <motion.div
              className="admission-form-card"
              id="admission-form"
            initial={{ opacity: 0, y: 45 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="form-heading">
              <span>{getText("contact.form.eyebrow", getText("contact.x.fast_track_consultation", "FAST-TRACK CONSULTATION"))}</span>
              <h3>{getText("contact.form.heading", getText("contact.x.admission_enquiry", "Admission Enquiry"))}</h3>
              <p>{getText("contact.form.desc", getText("contact.x.send_your_details_and_an", "Send your details and an advisor will connect within 2 hours."))}</p>
            </div>

            {submitted ? (
              <div className="form-success">
                <CheckCircle2 size={48} />
                <h3><T k="contact.x.enquiry_submitted" d="Enquiry Submitted!" /></h3>
                <p><T k="contact.x.thank_you_for_contacting_zeakus" d="Thank you for contacting Zeakus Institution. Our admissions team will get in touch with you." /></p>
                <div className="form-success-actions">
                  <a
                    className="form-success-wa"
                    href={buildWhatsAppLink(
                      `Hi ZEAKUS Team, I submitted an enquiry on Contact Us.\nName: ${formData.name}\nPhone: ${formData.phone}\nEmail: ${formData.email}\nProgram: ${formData.program || "General"}`,
                      siteInfo.whatsapp
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon size={15} />
                    <span><T k="contact.x.continue_on_whatsapp" d="Continue on WhatsApp" /></span>
                  </a>
                  <button type="button" onClick={() => setSubmitted(false)}>
                    <T k="contact.x.submit_another_enquiry" d="Submit Another Enquiry" />
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>

                <div className="form-field">
                  <label><T k="contact.x.full_name" d="Full Name *" /></label>
                  <input
                    type="text"
                    name="name"
                    placeholder={getText("contact.x.e_g_rahul_sharma", "e.g. Rahul Sharma")}
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label><T k="contact.x.phone_number" d="Phone Number *" /></label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder={getText("contact.x.phone_placeholder", "+91 81291 08777")}
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label><T k="contact.x.email_address" d="Email Address *" /></label>
                  <input
                    type="email"
                    name="email"
                    placeholder={getText("contact.x.rahul_example_com", "rahul@example.com")}
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label><T k="contact.x.program_of_interest" d="Program of Interest *" /></label>
                  <select
                    name="program"
                    value={formData.program}
                    onChange={handleChange}
                    required
                  >
                    <option value=""><T k="contact.x.select_an_academic_program" d="Select an academic program" /></option>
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
                  {submitStatus === "loading" ? getText("contact.x.btn_loading", "SENDING…") : getText("contact.x.btn", "SUBMIT ENQUIRY")}{" "}
                  <ArrowRight size={16} />
                </button>

              </form>
            )}
          </motion.div>
          </Vis>

        </div>
      </section>
      )}


      {/* SPECIALIZED HELPLINES */}

      <Vis page="contact" id="helpline">
<section className="contact-helpline-section">
        <div className="contact-container">

          <motion.div
            className="helpline-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span><T k="contact.x.quick_support" d="QUICK SUPPORT" /></span>
            <h2><T k="contact.x.specialized_helplines" d="Specialized Helplines" /></h2>
          </motion.div>

          <motion.div
            className="helpline-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            variants={stagger}
          >
            {helplines.map((item) => {
              const Icon = HELPLINE_ICONS[item.iconKey] || GraduationCap;

              return (
                <motion.div
                  className="helpline-card"
                  key={item.id || item.title}
                  variants={fadeUp}
                  whileHover={{ y: -7 }}
                  whileTap={{ scale: 0.985 }}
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
                      href={resolveHelplineWhatsAppUrl(item, siteInfo.whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                    ><T k="contact.x.whatsapp" d="WhatsApp" /></a>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

        </div>
      </section>
</Vis>

    </div>
  );
}

export default Contact;
