import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";

import { Img, Reveal } from "./shared";
import VideoModal from "./VideoModal";
import { useCms } from "../lib/cms";
import T from "./T";
import "../styles/Testimonials.css";

export default function Testimonials() {
  const { getList, resolveMedia } = useCms();
  const testimonials = getList("testimonials");
  const loopItems =
    testimonials.length >= 2 ? [...testimonials, ...testimonials] : testimonials;

  const [activeVideo, setActiveVideo] = useState(null);
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const floatScrollRef = useRef(0);
  const isPausedRef = useRef(false);
  const pauseUntilRef = useRef(0);

  const reduce = useReducedMotion();
  const inView = useInView(sectionRef, { amount: "some" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [20, -20]);

  const getLoopWidth = () => {
    const track = trackRef.current;
    if (!track || testimonials.length < 2 || track.children.length <= testimonials.length) {
      return 0;
    }
    const first = track.children[0];
    const secondSet = track.children[testimonials.length];
    return secondSet.offsetLeft - first.offsetLeft;
  };

  useEffect(() => {
    if (reduce || !inView || activeVideo) return;
    const track = trackRef.current;
    if (!track) return;

    floatScrollRef.current = track.scrollLeft;
    let rafId;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;

      if (!isPausedRef.current && now > pauseUntilRef.current) {
        const loopWidth = getLoopWidth();
        if (loopWidth > 0) {
          floatScrollRef.current += 0.55 * (dt / 16.67);
          if (floatScrollRef.current >= loopWidth) {
            floatScrollRef.current -= loopWidth;
          }
          track.scrollLeft = floatScrollRef.current;
        }
      } else {
        floatScrollRef.current = track.scrollLeft;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [reduce, inView, activeVideo]);

  const scrollTrack = (dir) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[0];
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 14;
    const stepSize = (card ? card.offsetWidth : 200) + gap;
    const loopWidth = getLoopWidth();

    pauseUntilRef.current = performance.now() + 1600;

    if (dir < 0 && loopWidth > 0 && track.scrollLeft < stepSize) {
      track.scrollLeft += loopWidth;
      floatScrollRef.current = track.scrollLeft;
    } else if (dir > 0 && loopWidth > 0 && track.scrollLeft >= loopWidth) {
      track.scrollLeft -= loopWidth;
      floatScrollRef.current = track.scrollLeft;
    }

    track.scrollBy({
      left: dir * stepSize,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  return (
    <section className="voices" id="placements" ref={sectionRef}>
      <div className="container voices-in">
        <Reveal className="v-head">
          <span className="voices-tag">
            <T k="home.voices.tag" d="HEAR FROM THE" />
          </span>

          <h2>
            <T k="home.voices.title1" d="Voices of" />
            <br />
            <span>
              <T k="home.voices.title2" d="Achievers" />
            </span>
          </h2>

          <p>
            <T
              k="home.voices.sub"
              d="Inspiring Stories Of Individuals Who Have Overcome Challenges And Achieved Extraordinary Success."
            />
          </p>

          <div className="voices-controls">
            <button
              type="button"
              className="round"
              onClick={() => scrollTrack(-1)}
              aria-label="Scroll left through videos"
            >
              <ArrowLeft size={17} />
            </button>

            <button
              type="button"
              className="round dark"
              onClick={() => scrollTrack(1)}
              aria-label="Scroll right through videos"
            >
              <ArrowRight size={17} />
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.12} className="v-videos-wrap">
          <motion.div
            className="v-videos-shell"
            style={{ y: parallaxY }}
            onMouseEnter={() => {
              isPausedRef.current = true;
            }}
            onMouseLeave={() => {
              isPausedRef.current = false;
            }}
            onFocusCapture={(e) => {
              isPausedRef.current = !!e.target.matches?.(":focus-visible");
            }}
            onBlurCapture={() => {
              isPausedRef.current = false;
            }}
          >
            <div
              className="v-cards v-videos v-videos-track"
              ref={trackRef}
              onScroll={() => {
                if (trackRef.current) {
                  floatScrollRef.current = trackRef.current.scrollLeft;
                }
              }}
              onWheel={() => {
                pauseUntilRef.current = performance.now() + 1800;
              }}
              onTouchStart={() => {
                pauseUntilRef.current = performance.now() + 2200;
              }}
            >
              {loopItems.map((person, idx) => {
                const posterSrc = resolveMedia(person.poster, "/images/arya-payroll-poster.jpg");
                const videoSrc = resolveMedia(person.src, "/videos/arya-payroll.mp4");
                return (
                  <article
                    key={`${person.id || person.src}-${idx}`}
                    className="vvideo"
                    aria-hidden={idx >= testimonials.length ? true : undefined}
                  >
                    <button
                      type="button"
                      className="vvideo-btn"
                      tabIndex={idx >= testimonials.length ? -1 : 0}
                      onClick={() =>
                        setActiveVideo({
                          ...person,
                          poster: posterSrc,
                          src: videoSrc,
                          title: `${person.name} – ${person.role}`,
                          portrait: true,
                        })
                      }
                      aria-label={`Play video: ${person.name}`}
                    >
                      <Img
                        src={posterSrc}
                        alt={`${person.name}, ${person.role}`}
                        className="vvideo-img"
                      />
                      <span className="vvideo-shade" />
                      <span className="vvideo-tag">{person.tag}</span>
                      <span className="vvideo-play">
                        <Play size={20} fill="currentColor" />
                      </span>
                      <span className="vvideo-txt">
                        <strong>{person.name}</strong>
                        <small>{person.role}</small>
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          </motion.div>
        </Reveal>
      </div>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
}
