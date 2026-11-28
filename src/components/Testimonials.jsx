import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";

import { Img, Reveal } from "./shared";
import "../styles/Testimonials.css";

const testimonials = [
  {
    name: "Mohammed Shanil N",
    role: "Accountant | Al Ahsan Trading Ajman",
    image: "achiever-1.jpg",
    quote:
      "Taking this course was the best decision ever! It gave me all the skills I needed, and I was so excited to land a job in the UAE right after finishing. This experience has been amazing, and I'm so thankful for all the support and guidance along the way! Thank you team.",
  },
  {
    name: "Hakeem K",
    role: "Financial Analyst | Gulf Contracting",
    image: "achiever-2.jpg",
    quote:
      "I had an incredible experience at Z Institution. The practical syllabus and computerized lab training gave me deep real-world confidence. Grateful to my mentors and the corporate placement team!",
  },
  {
    name: "Aswathy P",
    role: "HR Executive | Dubai",
    image: "achiever-3.jpg",
    quote:
      "The HRM programme combined theory with live projects. My internship converted into a full-time offer within weeks of completing the course.",
  },
  {
    name: "Dr. Nimisha R",
    role: "Pharmacist | Abu Dhabi",
    image: "achiever-1.jpg",
    quote:
      "The licensing preparation was structured, focused and exam-oriented. I cleared the GCC exam on my first attempt.",
  },
];

export default function Testimonials() {
  const [index, setIndex] = useState(0);

  const visibleTestimonials = [
    testimonials[index],
    testimonials[(index + 1) % testimonials.length],
  ];

  const changeSlide = (direction) => {
    setIndex(
      (previous) =>
        (previous + direction + testimonials.length) %
        testimonials.length
    );
  };

  return (
    <section className="voices" id="placements">

      <div className="container voices-in">

        {/* LEFT HEADING */}

        <Reveal className="v-head">

          <span className="voices-tag">
            HEAR FROM THE
          </span>

          <h2>
            Voices of
            <br />
            <span>Achievers</span>
          </h2>

          <p>
            Inspiring Stories Of Individuals Who Have
            <strong> Overcome Challenges</strong> And Achieved
            Extraordinary <span>Success.</span>
          </p>

          {/* SLIDER CONTROLS */}

          <div className="voices-controls">

            <button
              className="round"
              onClick={() => changeSlide(-1)}
              aria-label="Previous testimonial"
            >
              <ArrowLeft size={17} />
            </button>

            <button
              className="round dark"
              onClick={() => changeSlide(1)}
              aria-label="Next testimonial"
            >
              <ArrowRight size={17} />
            </button>

          </div>

        </Reveal>

        {/* TESTIMONIAL CARDS */}

        <div className="v-cards">

          <AnimatePresence mode="popLayout">

            {visibleTestimonials.map((person, cardIndex) => (

              <motion.article
                key={person.name}
                className={`vcard ${cardIndex === 0 ? "dark" : ""}`}
                initial={{
                  opacity: 0,
                  x: 25,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                exit={{
                  opacity: 0,
                  x: -25,
                }}
                transition={{
                  duration: 0.35,
                }}
              >

                {/* STUDENT IMAGE */}

                <div className="v-image-box">
                  <Img
                    src={`/images/${person.image}`}
                    alt={person.name}
                    className="v-photo"
                  />
                </div>

                {/* TESTIMONIAL CONTENT */}

                <div className="v-content">

                  <Quote className="v-quote-icon" size={22} />

                  <p className="v-text">
                    {person.quote}
                  </p>

                  <div className="v-line"></div>

                  <div className="v-author">
                    <h4>
                      – {person.name}
                    </h4>

                    <span>{person.role}</span>
                  </div>

                </div>

              </motion.article>

            ))}

          </AnimatePresence>

        </div>

      </div>

    </section>
  );
}