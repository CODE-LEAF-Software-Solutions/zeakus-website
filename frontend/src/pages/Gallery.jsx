import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Monitor,
  Users,
  X,
} from "lucide-react";

import { Img, Reveal } from "../components/shared";
import { usePageMeta } from "../components/ExtraLayout";
import { getRouteMeta } from "../data/seo";
import { useLeadModal } from "../components/LeadModal";
import { useCms } from "../lib/cms";
import T from "../components/T";
import InstagramIcon from "../components/InstagramIcon";
import Vis from "../components/Vis";
import "../styles/pages/GalleryBlogs.css";

export default function Gallery() {
  const { openDemo, openEnquiry } = useLeadModal();
  const { getList, getSlot, resolveMedia, siteInfo, getText } = useCms();
  const GALLERY_ITEMS = getList("gallery");
  const heroSlot = getSlot("gallery.hero_image", "/images/classroom.webp", {
    eyebrow: "LIFE AT ZEAKUS",
    title: "Kaloor Smart Campus, Kochi",
  });
  const allLabel = getText("gallery.x.filter_all", "All");
  const [activeCategory, setActiveCategory] = useState("__all__");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  usePageMeta(getRouteMeta("/gallery"));

  const categories = [
    { value: "__all__", label: allLabel },
    ...[...new Set(GALLERY_ITEMS.map((item) => item.cat))].map((c) => ({
      value: c,
      label: c,
    })),
  ];
  const filteredItems = GALLERY_ITEMS.filter(
    (item) => activeCategory === "__all__" || item.cat === activeCategory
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
    <div className="gb-page">
      {/* HERO SECTION */}
      <Vis page="gallery" id="hero">
<section className="gb-hero">
        <div className="gb-hero-glow gb-glow-one" />
        <div className="gb-hero-glow gb-glow-two" />

        <div className="gb-container gb-hero-grid">
          <div className="gb-hero-copy">
            <h1><T k="gallery.x.campus" d="Campus" />{" "}<span><T k="gallery.x.gallery" d="Gallery" /></span>
            </h1>

            <p>
              <T
                k="gallery.hero.desc"
                d="Explore classroom workshops, live ERP lab sessions, cultural events, and everyday student moments across our Kaloor, Kochi campus."
              />
            </p>

            <div className="gb-highlights">
              <div>
                <Camera />
                <span><T k="gallery.x.classroom_moments" d="Classroom Moments" /></span>
              </div>
              <i />
              <div>
                <Monitor />
                <span><T k="gallery.x.simulated_erp_labs" d="Simulated ERP Labs" /></span>
              </div>
              <i />
              <div>
                <Users />
                <span><T k="gallery.x.student_workshops" d="Student Workshops" /></span>
              </div>
              <i />
              <div>
                <GraduationCap />
                <span><T k="gallery.x.graduations" d="Graduations" /></span>
              </div>
            </div>

            <div className="gb-hero-buttons">
              <button
                type="button"
                className="gb-btn-primary"
                onClick={() => openDemo()}
              ><T k="gallery.x.book_a_demo_class" d="Book a Demo" /></button>
              <a
                href={siteInfo.instagram}
                target="_blank"
                rel="noreferrer"
                className="gb-btn-outline"
              >
                <InstagramIcon size={16} /><T k="gallery.x.visit_instagram" d="Visit Instagram" /></a>
            </div>
          </div>

          <div className="gb-hero-image-card">
            <img
              src={heroSlot.src}
              alt="ZEAKUS Institution classroom training session"
            />
            <div className="gb-hero-image-caption">
              <div>
                <span>{heroSlot.eyebrow}</span>
                <strong>{heroSlot.title}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>
</Vis>

      {/* FILTER & GALLERY GRID */}
      <Vis page="gallery" id="list">
<section className="gb-list-section">
        <div className="gb-container">
          <div className="gb-toolbar centered">
            <div className="gb-filters">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  className={cat.value === activeCategory ? "active" : ""}
                  onClick={() => {
                    setActiveCategory(cat.value);
                    setLightboxIndex(null);
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="gb-gallery-grid">
            {filteredItems.map((item, idx) => {
              const imgSrc = resolveMedia(item.img, "/images/classroom.webp");
              return (
                <Reveal key={item.id || item.title} delay={idx * 0.05}>
                  <button
                    type="button"
                    className="gb-gal-card"
                    style={{ width: "100%" }}
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Open ${item.title}`}
                  >
                    <Img src={imgSrc} alt={item.title} />
                    <span>
                      {item.title}
                      <small>{item.cat}</small>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
</Vis>

      <section id="campus" className="gb-container" style={{ padding: "44px 0", display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <button type="button" className="gb-btn-primary zbtn zbtn-primary" onClick={() => openDemo()}><T k="gallery.x.book_a_demo" d="Book a Demo" /></button>
        <button type="button" className="gb-btn-outline zbtn zbtn-blue" onClick={() => openEnquiry()}><T k="gallery.x.enquire_now" d="Enquire Now" /></button>
      </section>

      {lightboxIndex !== null &&
        filteredItems[lightboxIndex] &&
        (typeof document !== "undefined"
          ? createPortal(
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
                  src={resolveMedia(filteredItems[lightboxIndex].img, "/images/classroom.webp")}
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
              </div>,
              document.body
            )
          : null)}
    </div>
  );
}
