import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Star,
  ShieldCheck,
  // GraduationCap,
} from "lucide-react";

import { Img, go } from "./shared";
import "../styles/Hero.css";

const testimonials = [
  {
    name: "Jack Dawson",
    batch: "Student | Batch '25",
    initials: "JD",
    color: "#e9a16b",
    rating: "5.0",
    message:
      "An amazing course that makes learning super easy! Highly recommended for beginners.",
  },
  {
    name: "Sarah Williams",
    batch: "Student | Batch '25",
    initials: "SW",
    color: "#a77bd0",
    rating: "5.0",
    message:
      "The trainers are excellent and the practical learning experience helped me build confidence.",
  },
  {
    name: "Michael Anderson",
    batch: "Student | Batch '24",
    initials: "MA",
    color: "#579bb7",
    rating: "4.9",
    message:
      "Great learning environment, professional guidance and amazing career opportunities.",
  },
  {
    name: "Emma Johnson",
    batch: "Student | Batch '25",
    initials: "EJ",
    color: "#d47c9b",
    rating: "5.0",
    message:
      "I really enjoyed my learning journey. The courses are practical, engaging and career-focused.",
  },
  {
    name: "David Miller",
    batch: "Student | Batch '24",
    initials: "DM",
    color: "#658d70",
    rating: "4.9",
    message:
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

export default function Hero() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Change testimonial automatically every 2 seconds
  useEffect(() => {
    const testimonialInterval = setInterval(() => {
      setActiveTestimonial((previous) =>
        (previous + 1) % testimonials.length
      );
    }, 3000);

    return () => clearInterval(testimonialInterval);
  }, []);

  const currentTestimonial = testimonials[activeTestimonial];

  return (
    <section id="home" className="hero">
      <div className="container hero-container">
        <div className="hero-card">

          {/* Background Decorations */}
          <div className="hero-decoration hero-decoration-one" />
          <div className="hero-decoration hero-decoration-two" />

          {/* LEFT CONTENT */}
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, x: -45 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
          >
            <div className="hero-label">
              <ShieldCheck size={13} />
              Accredited Global Excellence • Admissions Open 2026
            </div>

            <h1>
              Learn Today.
              <br />
              <span>Lead Tomorrow.</span>
            </h1>

            <p>
              Empowering individuals with industry-relevant skills,
              expert guidance and practical learning experiences
              to build successful careers.
            </p>

            {/* ACTION BUTTONS */}
            <div className="hero-btns">
              <button
                className="hero-primary-btn"
                onClick={() => go("courses")}
              >
                Explore Courses
                <ArrowRight size={16} />
              </button>

              <button
                className="hero-secondary-btn"
                onClick={() => go("contact")}
              >
                Get Started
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
                    <Star
                      key={item}
                      size={13}
                      fill="currentColor"
                    />
                  ))}

                  <strong>4.9/5</strong>
                  <small>(3.2k reviews)</small>
                </div>

                <p>
                  Over 45,000+ graduates placed worldwide
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT VISUAL */}
          <div className="hero-visual">

            {/* CARTOON DECORATION IMAGES */}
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
                <img
                  src={decoration.src}
                  alt=""
                  draggable="false"
                />
              </motion.div>
            ))}

            {/* EXTRA GRADUATION ICON */}
            <motion.div
              className="hero-icon icon-cap"
              {...floatingAnimation}
            >
              {/* <GraduationCap size={42} /> */}
            </motion.div>

            {/* FEMALE STUDENT */}
            <motion.div
              className="hero-img hero-female"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 1.1,
                delay: 0.3,
                ease: "easeOut",
              }}
            >
              <Img
                src="/images/hero-student-1.png"
                alt="Female graduate student"
              />
            </motion.div>

            {/* MALE STUDENT */}
            <motion.div
              className="hero-img hero-male"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 1.1,
                delay: 0.5,
                ease: "easeOut",
              }}
            >
              <Img
                src="/images/hero-student-2.png"
                alt="Male graduate student"
              />
            </motion.div>

            {/* AUTOMATIC TESTIMONIAL CARD */}
            <div className="hero-notification-wrapper">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial}
                  className="hero-notification"
                  initial={{
                    opacity: 0,
                    y: 18,
                    x: 15,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    x: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -12,
                    x: -10,
                  }}
                  transition={{
                    duration: 0.55,
                    ease: "easeInOut",
                  }}
                >
                  <div
                    className="notification-avatar"
                    style={{
                      background: currentTestimonial.color,
                    }}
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
                        <Star
                          size={12}
                          fill="currentColor"
                        />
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
                  key={item.name}
                  className={
                    index === activeTestimonial ? "active" : ""
                  }
                />
              ))}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
