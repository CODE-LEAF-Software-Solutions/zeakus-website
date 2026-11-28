import {
  MapPin,
  Mail,
  Phone,
  Facebook,
  Instagram,
  Linkedin,
  MessageCircle,
  ChevronRight,
  GraduationCap,
} from "lucide-react";

import { motion } from "framer-motion";
import "../styles/Footer.css";

const programs = [
  "GCC Accounting & Taxation (UAE / KSA)",
  "Indian & UAE Payroll Management",
  "Human Resource Management (HRM)",
  "GCC Pharmacy Licensing Prep",
  "AI-Driven Financial Analytics",
];

const software = [
  "TallyPrime",
  "Zoho Books",
  "Adv. Excel",
  "SAP FICO",
  "HRMS Portal",
];

const ease = [0.22, 1, 0.36, 1];
const stag = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.65, ease } } };

export default function Footer() {
  return (
    <footer className="footer">

      <motion.div className="container footer-main" variants={stag} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>

        {/* BRAND SECTION */}
        <motion.div className="footer-brand" variants={item}>

          <a href="#home" className="footer-logo">

            <div className="footer-logo-icon">
              <GraduationCap size={34} />
              <span>Z</span>
            </div>

            <div className="footer-logo-text">
              <h3>Z Institution</h3>
              <p>ACADEMY OF HIGHER LEARNING</p>
            </div>

          </a>

          <div className="footer-status">
            <span className="status-dot"></span>
            Admissions Open 2026
            <span className="footer-accreditation">
              • GCC Accredited
            </span>
          </div>

        </motion.div>

        {/* CONTACT SECTION */}
        <motion.div className="footer-column" variants={item}>

          <h4>Get in touch</h4>

          <div className="footer-contact-item">
            <div className="footer-icon">
              <MapPin size={16} />
            </div>

            <p>
              No. 39, Jawaharlal Nehru Stadium,
              Kaloor, Ernakulam, Kochi,
              Kerala – 682017
            </p>
          </div>

          <div className="footer-contact-item">
            <div className="footer-icon">
              <Mail size={16} />
            </div>

            <a href="mailto:info@zeakus.example">
              info@zeakus.example
            </a>
          </div>

          <div className="footer-contact-item">
            <div className="footer-icon">
              <Phone size={16} />
            </div>

            <p>
              <a href="tel:+918281865244">
                +91 82818 65244
              </a>
              <br />
              <a href="tel:+917994199902">
                +91 79941 99902
              </a>
            </p>
          </div>

        </motion.div>

        {/* PROGRAMS SECTION */}
        <motion.div className="footer-column" variants={item}>

          <h4>Programs &amp; Courses</h4>

          <ul className="footer-programs">

            {programs.map((program) => (
              <li key={program}>
                <a href="#courses">
                  <ChevronRight size={14} />
                  {program}
                </a>
              </li>
            ))}

          </ul>

        </motion.div>

        {/* SOFTWARE AND SOCIAL SECTION */}
        <motion.div className="footer-column" variants={item}>

          <h4>Software Modules</h4>

          <div className="footer-modules">

            {software.map((item) => (
              <span key={item}>{item}</span>
            ))}

          </div>

          <h4 className="follow-heading">Follow Us</h4>

          <div className="footer-social">

            <a href="#" aria-label="Instagram">
              <Instagram size={16} />
            </a>

            <a href="#" aria-label="Facebook">
              <Facebook size={16} />
            </a>

            <a href="#" aria-label="LinkedIn">
              <Linkedin size={16} />
            </a>

            <a href="#" aria-label="WhatsApp">
              <MessageCircle size={16} />
            </a>

          </div>

        </motion.div>

      </motion.div>

      {/* COPYRIGHT SECTION */}
      <motion.div className="container footer-bottom" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 }}>

        <p>
          Copyright © 2026 <strong>Z Institution.</strong>
          {" "}All rights reserved.
        </p>

        <div className="footer-bottom-links">

          <a href="#">Privacy Policy</a>
          <span>•</span>

          <a href="#">Terms of Service</a>
          <span>•</span>

          <a href="#">Refund Policy</a>
          <span>•</span>

          <a href="#branches">Kochi Campuses</a>

        </div>

      </motion.div>

    </footer>
  );
}
