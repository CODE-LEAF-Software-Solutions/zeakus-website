import { useEffect, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Instagram,
  Monitor,
  Users,
  X,
} from "lucide-react";

import { GALLERY_ITEMS, SITE } from "../data/siteData";
import { Img, Reveal } from "../components/shared";
import { usePageMeta } from "../components/ExtraLayout";
import { useLeadModal } from "../components/LeadModal";
import "../styles/pages/GalleryBlogs.css";

export default function Gallery() {
  const { openDemo } = useLeadModal();
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  usePageMeta({
    title: "Gallery – ZEAKUS Institution",
    description:
      "Classroom sessions, practical training and moments from ZEAKUS INSTITUTION, Kochi.",
    path: "/gallery",
  });

  const categories = ["All", ...new Set(GALLERY_ITEMS.map((item) => item.cat))];
  const filteredItems = GALLERY_ITEMS.filter(
    (item) => activeCategory === "All" || item.cat === activeCategory
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((i) => (i + 1) % filteredItems.length);
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex(
          (i) => (i - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [lightboxIndex, filteredItems.length]);

  return (
    <main className="gb-page">
      {/* HERO SECTION */}
      <section className="gb-hero">
        <div className="gb-hero-glow gb-glow-one" />
        <div className="gb-hero-glow gb-glow-two" />

        <div className="gb-container gb-hero-grid">
          <div className="gb-hero-copy">
            <h1>
              Campus <span>Gallery</span>
            </h1>

            <p>
              Explore classroom workshops, live ERP lab sessions, cultural
              events, and everyday student moments across our Kaloor, Kochi
              campus.
            </p>

            <div className="gb-highlights">
              <div>
                <Camera />
                <span>Classroom Moments</span>
              </div>
              <i />
              <div>
                <Monitor />
                <span>Simulated ERP Labs</span>
              </div>
              <i />
              <div>
                <Users />
                <span>Student Workshops</span>
              </div>
              <i />
              <div>
                <GraduationCap />
                <span>Graduations</span>
              </div>
            </div>

            <div className="gb-hero-buttons">
              <button
                type="button"
                className="gb-btn-primary"
                onClick={() => openDemo()}
              >
                Book a Demo Class
              </button>

              <a
                href={SITE.instagram}
                target="_blank"
                rel="noreferrer"
                className="gb-btn-outline"
              >
                <Instagram size={15} />
                Visit Instagram
              </a>
            </div>
          </div>

          <div className="gb-hero-image-card">
            <img
              src="/images/classroom.png"
              alt="ZEAKUS Institution classroom training session"
            />
            <div className="gb-hero-image-caption">
              <div>
                <span>LIFE AT ZEAKUS</span>
                <strong>Kaloor Smart Campus, Kochi</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FILTER & GALLERY GRID */}
      <section className="gb-list-section">
        <div className="gb-container">
          <div className="gb-toolbar centered">
            <div className="gb-filters">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={cat === activeCategory ? "active" : ""}
                  onClick={() => {
                    setActiveCategory(cat);
                    setLightboxIndex(null);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="gb-gallery-grid">
            {filteredItems.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.05}>
                <button
                  type="button"
                  className="gb-gal-card"
                  style={{ width: "100%" }}
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${item.title}`}
                >
                  <Img src={item.img} alt={item.title} />
                  <span>
                    {item.title}
                    <small>{item.cat}</small>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {lightboxIndex !== null && filteredItems[lightboxIndex] && (
        <div
          className="xp-lb"
          role="dialog"
          aria-modal="true"
          aria-label={filteredItems[lightboxIndex].title}
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            className="xp-lb-x"
            aria-label="Close"
            onClick={() => setLightboxIndex(null)}
          >
            <X size={20} />
          </button>

          <button
            type="button"
            className="xp-lb-n prev"
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex(
                (lightboxIndex - 1 + filteredItems.length) %
                  filteredItems.length
              );
            }}
          >
            <ChevronLeft size={22} />
          </button>

          <img
            src={filteredItems[lightboxIndex].img}
            alt={filteredItems[lightboxIndex].title}
            onClick={(e) => e.stopPropagation()}
          />

          <button
            type="button"
            className="xp-lb-n next"
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex + 1) % filteredItems.length);
            }}
          >
            <ChevronRight size={22} />
          </button>

          <p>
            {filteredItems[lightboxIndex].title} ·{" "}
            {filteredItems[lightboxIndex].cat}
          </p>
        </div>
      )}
    </main>
  );
}
