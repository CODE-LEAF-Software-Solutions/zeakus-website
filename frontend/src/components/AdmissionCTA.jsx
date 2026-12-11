import { CalendarDays, MessageCircle } from "lucide-react";
import { Reveal } from "./shared";
import { useLeadModal } from "./LeadModal";
import T from "./T";
import "../styles/AdmissionCTA.css";

export default function AdmissionCTA() {
  const { openDemo, openEnquiry } = useLeadModal();
  return (
    <section id="contact" className="cta">
      <div className="container cta-container">
        <Reveal className="cta-box">
          <span className="cta-tag"><T k="home.cta.tag" d="ADMISSIONS OPEN" /></span>
          <h2><T k="home.cta.title" d="Ready to Take the Next Step?" /></h2>
          <p className="cta-description"><T k="home.cta.desc" d="Connect with our admissions team for course guidance, fee structures, and upcoming batches." /></p>
          <div className="cta-form" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" className="cta-submit zbtn zbtn-primary" onClick={() => openDemo()}><CalendarDays size={16} /> <T k="home.x.book_a_demo" d="Book a Demo" /></button>
            <button type="button" className="cta-demo zbtn zbtn-blue" onClick={() => openEnquiry()}><MessageCircle size={16} /> <T k="home.x.enquire_now" d="Enquire Now" /></button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
