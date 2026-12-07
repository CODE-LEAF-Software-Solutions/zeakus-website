import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Star, ShieldCheck } from "lucide-react";

import { Img } from "./shared";
import { useLeadModal } from "./LeadModal";
import { useSlotImage } from "../lib/cms";
import T from "./T";
import "../styles/Hero.css";

const testimonials = [
  {
    name: <T k="home.hero_review1.name" d="Jack Dawson" />,
    batch: <T k="home.hero_review1.batch" d="Student | Batch '25" />,
    initials: "JD",
    color: "#e9a16b",
    rating: "5.0",
    message: <T k="home.hero_review1.message" d="An amazing course that makes learning super easy! Highly recommended for beginners." />,
  },
  {
    name: <T k="home.hero_review2.name" d="Sarah Williams" />,
    batch: <T k="home.hero_review2.batch" d="Student | Batch '25" />,
    initials: "SW",
    color: "#a77bd0",
    rating: "5.0",
    message: <T k="home.hero_review2.message" d="The trainers are excellent and the practical learning experience helped me build confidence." />,
  },
  {
    name: <T k="home.hero_review3.name" d="Michael Anderson" />,
    batch: <T k="home.hero_review3.batch" d="Student | Batch '24" />,
    initials: "MA",
    color: "#579bb7",
    rating: "4.9",
    message: <T k="home.hero_review3.message" d="Great learning environment, professional guidance and amazing career opportunities." />,
  },
  {
    name: <T k="home.hero_review4.name" d="Emma Johnson" />,
    batch: <T k="home.hero_review4.batch" d="Student | Batch '25" />,
    initials: "EJ",
    color: "#d47c9b",
    rating: "5.0",
    message: <T k="home.hero_review4.message" d="I really enjoyed my learning journey. The courses are practical, engaging and career-focused." />,
  },
  {
    name: <T k="home.hero_review5.name" d="David Miller" />,
    batch: <T k="home.hero_review5.batch" d="Student | Batch '24" />,
    initials: "DM",
    color: "#658d70",
    rating: "4.9",
    message: <T k="home.hero_review5.message" d="A wonderful place to improve your skills and prepare for a successful professional future." />,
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

export default function Hero() {
  const { openDemo } = useLeadModal();
  const heroBg = useSlotImage("home.hero_bg", "/images/hero-bg.webp");
  const studentFemale = useSlotImage("home.hero_student_female", "/images/hero-student-1.webp");
  const studentMale = useSlotImage("home.hero_student_male", "/images/hero-student-2.webp");
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const testimonialInterval = setInterval(() => {
      setActiveTestimonial(
        (previous) => (previous + 1) % testimonials.length
      );
    }, 3000);

    return () => clearInterval(testimonialInterval);
  }, []);

  const currentTestimonial = testimonials[activeTestimonial];

  return (
    <section id="home" className="hero">
      <div className="container hero-container">
        <div
          className="hero-card"
          style={heroBg ? { backgroundImage: `url(${heroBg})` } : undefined}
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
                className="hero-secondary-btn"
                onClick={() => openDemo()}
              >
                <T k="home.hero.btn_secondary" d="Book a Demo" />
                <ArrowRight size={15} />
              </button>
            </div>

            {/* STUDENT RATINGS */}
            <div className="hero-proof">
              <div className="hero-avatars">
                <span>MK</span>
                <span>AL</span>
                <span>RS</span>
                <span className="avatar-more">+45k</span>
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

            {/* AUTOMATIC TESTIMONIAL CARD */}
            <div className="hero-notification-wrapper">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeTestimonial}
                  className="hero-notification"
                  initial={{ opacity: 0, y: 18, x: 15 }}
                  animate={{ opacity: 1, y: 0, x: 0 }}
                  exit={{ opacity: 0, y: -12, x: -10 }}
                  transition={{ duration: 0.55, ease: "easeInOut" }}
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

                    <p>
                      <span className="quote-mark">“</span>
                      {currentTestimonial.message}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* TESTIMONIAL INDICATORS */}
            <div className="testimonial-indicators">
              {testimonials.map((item, index) => (
                <span
                  key={index}
                  className={index === activeTestimonial ? "active" : ""}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
