import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Play,
  TrendingUp,
  BookOpen,
  Users,
  GraduationCap,
  UsersRound,
} from "lucide-react";

import { Img, Reveal } from "./shared";
import VideoModal from "./VideoModal";
import { useCms } from "../lib/cms";
import T from "./T";
import "../styles/Knowledge.css";

const articles = [
  {
    icon: TrendingUp,
    tag: "SKILL GAPS",
    title: "Essential Skills For Finance & Accounting Jobs",
    text: "Bridge the critical talent gap with GCC VAT, corporate tax strategy, and automated payroll mastery.",
    more:
      "Employers across the GCC expect practical knowledge of VAT returns, e-invoicing, payroll systems and cloud accounting tools. Build these skills through live projects and workplace-focused training.",
    meta: "5 min read • Practical Guide",
    cta: "Explore Guide",
  },
  {
    icon: GraduationCap,
    tag: "BEST COURSES",
    title: "How To Find Best Accounting & Healthcare Courses?",
    text: "A complete roadmap to choosing industry-accredited certifications recognized in India & the Gulf.",
    more:
      "Compare accreditation, internship opportunities, faculty experience, practical training and placement support before selecting your professional course.",
    meta: "7 min read • Comparison",
    cta: "Read Comparison",
  },
];

export default function Knowledge() {
  const { getList, resolveMedia } = useCms();
  const videos = getList("storyVideos");
  const [open, setOpen] = useState(null);
  const [video, setVideo] = useState(null);

  return (
    <section className="knowledge" id="knowledge">
      <div className="container">

        {/* SECTION HEADING */}
        <Reveal className="knowledge-heading">
          <span className="tag">
            <T k="home.knowledge.tag" d="CAREER INSIGHTS & STORIES" />
          </span>

          <h2>
            <T k="home.knowledge.heading1" d="Practical Knowledge." />
            <br />
            <span>
              <T k="home.knowledge.heading2" d="Inspiring Journeys." />
            </span>
          </h2>

          <p className="sub">
            <T
              k="home.knowledge.sub"
              d="Stay ahead with curated industry guides, skill gap roadmaps, and real career transformations from our global alumni community."
            />
          </p>
        </Reveal>

        {/* ARTICLE CARDS */}
        <div className="k-articles">
          {articles.map((a, i) => {
            const Icon = a.icon;

            return (
              <Reveal
                key={a.title}
                delay={i * 0.12}
                className={`article article-${i + 1}`}
              >
                <div className="article-top">
                  <span className="article-tag">
                    {a.tag}
                  </span>

                  <Icon className="article-icon" size={17} />
                </div>

                <h3>{a.title}</h3>

                <p>{a.text}</p>

                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div
                      className="article-more"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p>{a.more}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="a-foot">
                  <span>{a.meta}</span>

                  <button
                    className="article-action"
                    onClick={() =>
                      setOpen(open === i ? null : i)
                    }
                  >
                    {open === i ? "Show Less" : a.cta}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* LEARNER STORIES */}
        <Reveal className="k-learners">

          {/* LEFT CONTENT */}
          <div className="kl-copy">

            <span className="kl-label">
              <UsersRound size={15} />
              LEARNERS
            </span>

            <h3>
              Hear From The Learners Of Zeakus Institution
            </h3>

            <p>
              Watch honest journey stories from students who
              transitioned from campus to corporate careers.
            </p>

            <div className="kl-alumni">
              <div className="kl-alumni-icon">
                <Users size={19} fill="currentColor" />
              </div>

              <div>
                <strong>1,200+ Alumni Network</strong>
                <span>Placed in UAE, Qatar &amp; India</span>
              </div>
            </div>

          </div>

          {/* RIGHT VIDEO CARDS */}
          <div className="kl-vids">
            {videos.map((v, i) => {
              const rawImg =
                v.img?.startsWith("idb:") || v.img?.startsWith("/") || v.img?.startsWith("http")
                  ? v.img
                  : `/images/${v.img}`;
              const imgSrc = resolveMedia(rawImg, "/images/story-1.webp");
              const vidSrc = resolveMedia(v.src, "/videos/story-1.mp4");

              return (
                <Reveal
                  key={v.id || v.title}
                  delay={i * 0.12}
                  className="kv-wrap"
                >
                  <button
                    type="button"
                    className="kv"
                    onClick={() => setVideo({ ...v, src: vidSrc })}
                    aria-label={`Play ${v.title}`}
                  >
                    <Img
                      src={imgSrc}
                      alt={v.title}
                    />

                    <span className="kv-shade" />

                    <span className={`kv-tag kv-tag-${i + 1}`}>
                      {v.tag}
                    </span>

                    <span className="kv-duration">
                      {v.duration}
                    </span>

                    <span className="kv-play">
                      <Play size={17} fill="currentColor" />
                    </span>

                    <span className="kv-txt">
                      <strong>{v.title}</strong>
                      <small>{v.sub}</small>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>

        </Reveal>
      </div>

      <VideoModal
        video={video}
        onClose={() => setVideo(null)}
      />
    </section>
  );
}
