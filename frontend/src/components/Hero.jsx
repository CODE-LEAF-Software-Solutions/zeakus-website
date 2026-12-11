import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Star, X } from "lucide-react";

import { Img } from "./shared";
import { useLeadModal } from "./LeadModal";
import { useCms, useSlotImage } from "../lib/cms";
import T from "./T";
import "../styles/Hero.css";

const testimonials = [
  {
    nameKey: "home.hero_review1.name",
    nameDefault: "Jack Dawson",
    batchKey: "home.hero_review1.batch",
    batchDefault: "Student | Batch '25",
    initials: "JD",
    color: "#e9a16b",
    ratingKey: "home.hero_review1.rating",
    rating: "5.0",
    messageKey: "home.hero_review1.message",
    messageDefault:
      "An amazing course that makes learning super easy! Highly recommended for beginners.",
  },
  {
    nameKey: "home.hero_review2.name",
    nameDefault: "Sarah Williams",
    batchKey: "home.hero_review2.batch",
    batchDefault: "Student | Batch '25",
    initials: "SW",
    color: "#a77bd0",
    ratingKey: "home.hero_review2.rating",
    rating: "5.0",
    messageKey: "home.hero_review2.message",
    messageDefault:
      "The trainers are excellent and the practical learning experience helped me build confidence.",
  },
  {
    nameKey: "home.hero_review3.name",
    nameDefault: "Michael Anderson",
    batchKey: "home.hero_review3.batch",
    batchDefault: "Student | Batch '24",
    initials: "MA",
    color: "#579bb7",
    ratingKey: "home.hero_review3.rating",
    rating: "4.9",
    messageKey: "home.hero_review3.message",
    messageDefault:
      "Great learning environment, professional guidance and amazing career opportunities.",
  },
  {
    nameKey: "home.hero_review4.name",
    nameDefault: "Emma Johnson",
    batchKey: "home.hero_review4.batch",
    batchDefault: "Student | Batch '25",
    initials: "EJ",
    color: "#d47c9b",
    ratingKey: "home.hero_review4.rating",
    rating: "5.0",
    messageKey: "home.hero_review4.message",
    messageDefault:
      "I really enjoyed my learning journey. The courses are practical, engaging and career-focused.",
  },
  {
    nameKey: "home.hero_review5.name",
    nameDefault: "David Miller",
    batchKey: "home.hero_review5.batch",
    batchDefault: "Student | Batch '24",
    initials: "DM",
    color: "#658d70",
    ratingKey: "home.hero_review5.rating",
    rating: "4.9",
    messageKey: "home.hero_review5.message",
    messageDefault:
      "A wonderful place to improve your skills and prepare for a successful professional future.",
  },
];

const floatingAnimation = {
  animate: {
    y: [0, -13, 0],
    rotate: [0, 5, 0],
  },
  transition: {
    duration: 4,
    repeat: Infinity,
    ease: "easeInOut",
  },
};

const decorationImages = [
  {
    src: "/images/hero-stars.png",
    className: "decoration-stars",
    delay: 0,
    duration: 4,
  },
  {
    src: "/images/hero-bulb.png",
    className: "decoration-bulb",
    delay: 0.5,
    duration: 3.5,
  },
  {
    src: "/images/hero-checklist.png",
    className: "decoration-checklist",
    delay: 0.8,
    duration: 4.5,
  },
  {
    src: "/images/hero-book.png",
    className: "decoration-book",
    delay: 0.3,
    duration: 4,
  },
];

function getInitials(name, fallback) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return fallback;
}

export default function Hero() {
  const { openDemo, openEnquiry } = useLeadModal();
  const { getText, getSlot, getList } = useCms();
  const extraReviews = getList("heroReviews").map((r) => ({
    ...r,
    batch: r.batch || "",
    rating: r.rating || "5.0",
    initials: (r.name || "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
    color: "#e9a16b",
  }));
  const reviewCount = testimonials.length + extraReviews.length;
  const heroBg = useSlotImage("home.hero_bg", "/images/hero-bg.webp");
  const heroBgMobile = getSlot("home.hero_bg_mobile", "/images/hero-bg.webp");
  const studentFemale = useSlotImage("home.hero_student_female", "/images/hero-student-1.webp");
  const studentMale = useSlotImage("home.hero_student_male", "/images/hero-student-2.webp");
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [paused, setPaused] = useState(false);
  const [modalIndex, setModalIndex] = useState(null);

  useEffect(() => {
    if (paused || modalIndex !== null) return undefined;
    const testimonialInterval = setInterval(() => {
      setActiveTestimonial((previous) => (previous + 1) % reviewCount);
    }, 3800);

    return () => clearInterval(testimonialInterval);
  }, [paused, modalIndex]);

  useEffect(() => {
    if (modalIndex === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setModalIndex(null);
      } else if (e.key === "ArrowRight") {
        setModalIndex((i) => (i === null ? null : (i + 1) % reviewCount));
      } else if (e.key === "ArrowLeft") {
        setModalIndex((i) =>
          i === null ? null : (i - 1 + reviewCount) % reviewCount
        );
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [modalIndex]);

  const resolvedTestimonials = testimonials.map((item) => {
    const name = getText(item.nameKey, item.nameDefault);
    const batch = getText(item.batchKey, item.batchDefault);
    const rating = getText(item.ratingKey, item.rating);
    const message = getText(item.messageKey, item.messageDefault);
    const initials = getInitials(name, item.initials);
    return {
      ...item,
      name,
      batch,
      rating,
      message,
      initials,
    };
  });
  resolvedTestimonials.push(...extraReviews);

  const currentTestimonial = resolvedTestimonials[activeTestimonial];
  const needsReadMore =
    currentTestimonial.message.length > 90 ||
    currentTestimonial.message.includes("\n");

  const modalItem =
    modalIndex !== null ? resolvedTestimonials[modalIndex] : null;
  const modalParagraphs = modalItem
    ? String(modalItem.message || "")
        .split(/\r?\n\s*\r?\n|\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <section id="home" className="hero">
      <div className="container hero-container">
        <div
          className="hero-card"
          style={
            heroBg || heroBgMobile.isCustom
              ? {
                  ...(heroBg ? { "--hero-bg": `url(${heroBg})` } : {}),
                  ...(heroBgMobile.isCustom
                    ? { "--hero-bg-mobile": `url(${heroBgMobile.src})` }
                    : {}),
                }
              : undefined
          }
        >
          <div className="hero-decoration hero-decoration-one" />
          <div className="hero-decoration hero-decoration-two" />

          {/* LEFT CONTENT */}
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
          >
            <div className="hero-label">
              <ShieldCheck size={13} />
              <T
                k="home.hero.badge"
                d="Accredited Global Excellence • Admissions Open 2026"
              />
            </div>

            <h1>
              <T k="home.hero.title1" d="Learn Today." />
              <br />
              <span>
                <T k="home.hero.title2" d="Lead Tomorrow." />
              </span>
            </h1>

            <p>
              <T
                k="home.hero.subtitle"
                d="Empowering individuals with industry-relevant skills, expert guidance and practical learning experiences to build successful careers."
              />
            </p>

            {/* ACTION BUTTONS */}
            <div className="hero-btns">
              <Link className="hero-primary-btn" to="/courses">
                <T k="home.hero.btn_primary" d="Explore Courses" />
                <ArrowRight size={16} />
              </Link>

              <button
                type="button"
                className="hero-secondary-btn zbtn zbtn-blue"
                onClick={() => openEnquiry()}
              >
                <T k="home.x.enquire_now" d="Enquire Now" />
                <ArrowRight size={15} />
              </button>
            </div>

            {/* STUDENT RATINGS */}
            <div className="hero-proof">
              <div className="hero-avatars">
                <span><T k="home.hero.avatar1" d="MK" /></span>
                <span><T k="home.hero.avatar2" d="AL" /></span>
                <span><T k="home.hero.avatar3" d="RS" /></span>
                <span className="avatar-more"><T k="home.hero.avatar_more" d="+45k" /></span>
              </div>

              <div className="hero-rating">
                <div className="hero-stars">
                  {[1, 2, 3, 4, 5].map((item) => (
                    <Star key={item} size={13} fill="currentColor" />
                  ))}

                  <strong>
                    <T k="home.hero.rating_score" d="4.9/5" />
                  </strong>
                  <small>
                    <T k="home.hero.rating_count" d="(3.2k reviews)" />
                  </small>
                </div>

                <p>
                  <T
                    k="home.hero.proof_line"
                    d="Over 45,000+ graduates placed worldwide"
                  />
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT VISUAL */}
          <div className="hero-visual">
            {decorationImages.map((decoration) => (
              <motion.div
                key={decoration.className}
                className={`hero-decoration-image ${decoration.className}`}
                animate={{
                  y: [0, -12, 0],
                  rotate: [0, 5, 0],
                }}
                transition={{
                  duration: decoration.duration,
                  delay: decoration.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <img src={decoration.src} alt="" draggable="false" />
              </motion.div>
            ))}

            <motion.div className="hero-icon icon-cap" {...floatingAnimation} />

            {/* FEMALE STUDENT */}
            <motion.div
              className="hero-img hero-female"
              initial={{ opacity: 1, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                ease: "easeOut",
              }}
            >
              <Img
                src={studentFemale}
                alt="ZEAKUS Institution student trained in HR and payroll management"
                eager
              />
            </motion.div>

            {/* MALE STUDENT */}
            <motion.div
              className="hero-img hero-male"
              initial={{ opacity: 1, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.5,
                ease: "easeOut",
              }}
            >
              <Img
                src={studentMale}
                alt="ZEAKUS Institution graduate prepared for GCC corporate careers"
                eager
              />
            </motion.div>

            {/* AUTOMATIC TESTIMONIAL CARD (bounded height + Read more) */}
            <div
              className="hero-notification-wrapper"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeTestimonial}
                  className="hero-notification"
                  initial={{ opacity: 0, y: 14, x: 12 }}
                  animate={{ opacity: 1, y: 0, x: 0 }}
                  exit={{ opacity: 0, y: -10, x: -8 }}
                  transition={{ duration: 0.45, ease: "easeInOut" }}
                >
                  <div
                    className="notification-avatar"
                    style={{ background: currentTestimonial.color }}
                  >
                    {currentTestimonial.initials}
                  </div>

                  <div className="notification-content">
                    <div className="notification-header">
                      <div>
                        <strong>{currentTestimonial.name}</strong>
                        <small>{currentTestimonial.batch}</small>
                      </div>

                      <div className="notification-rating">
                        <Star size={12} fill="currentColor" />
                        {currentTestimonial.rating}
                      </div>
                    </div>

                    <p className="hero-testimonial-excerpt">
                      <span className="quote-mark">“</span>
                      {currentTestimonial.message}
                    </p>

                    {needsReadMore && (
                      <button
                        type="button"
                        className="hero-read-more"
                        onClick={() => setModalIndex(activeTestimonial)}
                      >
                        {getText("home.hero.review_read_more", "Read more")}
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* TESTIMONIAL INDICATORS */}
            <div className="testimonial-indicators" aria-label="Select student review">
              {resolvedTestimonials.map((item, index) => (
                <button
                  type="button"
                  key={item.nameKey}
                  className={index === activeTestimonial ? "active" : ""}
                  aria-label={`Show review by ${item.name}`}
                  onClick={() => {
                    setActiveTestimonial(index);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FULL TESTIMONIAL READER MODAL */}
      <AnimatePresence>
        {modalItem && (
          <motion.div
            className="hero-review-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalIndex(null)}
          >
            <motion.div
              className="hero-review-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="hero-review-modal-name"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="hero-review-close"
                aria-label="Close full review"
                onClick={() => setModalIndex(null)}
              >
                <X size={18} />
              </button>

              <div className="hero-review-modal-head">
                <div
                  className="hero-review-modal-avatar"
                  style={{ background: modalItem.color }}
                >
                  {modalItem.initials}
                </div>
                <div className="hero-review-modal-meta">
                  <strong id="hero-review-modal-name">{modalItem.name}</strong>
                  <span>{modalItem.batch}</span>
                </div>
                <div className="hero-review-modal-stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={13} fill="currentColor" />
                  ))}
                  <span>{modalItem.rating}</span>
                </div>
              </div>

              <div className="hero-review-modal-body">
                {modalParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="hero-review-modal-foot">
                <div className="hero-review-nav">
                  <button
                    type="button"
                    aria-label="Previous review"
                    onClick={() =>
                      setModalIndex(
                        (i) => (i - 1 + resolvedTestimonials.length) % resolvedTestimonials.length
                      )
                    }
                  >
                    <ChevronLeft size={16} />
                    <span><T k="home.hero.review_prev" d="Previous" /></span>
                  </button>
                  <small>
                    {modalIndex + 1} / {resolvedTestimonials.length}
                  </small>
                  <button
                    type="button"
                    aria-label="Next review"
                    onClick={() =>
                      setModalIndex((i) => (i + 1) % resolvedTestimonials.length)
                    }
                  >
                    <span><T k="home.hero.review_next" d="Next" /></span>
                    <ChevronRight size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  className="hero-review-done"
                  onClick={() => setModalIndex(null)}
                >
                  <T k="home.hero.review_close" d="Close" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
