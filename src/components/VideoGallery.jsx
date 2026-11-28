import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Play,
  Video,
  ThumbsUp,
  ArrowRight,
  CirclePlay,
  Instagram,
} from "lucide-react";

import { Img, Reveal } from "./shared";
import VideoModal from "./VideoModal";
import { SITE } from "../data/siteData";
import "../styles/VideoGallery.css";

const videos = [
  {
    tag: "THE Z PODCAST • EP. 14",
    title: "Careers in UAE & GCC Corporate World",
    sub: "Insider tips with industry practitioners & mentors",
    img: "video-1.jpg",
    src: "/videos/podcast.mp4",
    dur: "24 min",
  },
  {
    tag: "GRADUATION SPOTLIGHT",
    title: "Meet the Class of 2026 Achievers",
    sub: "Placement stories across Top 4 consultancies & hospitals",
    img: "video-2.jpg",
    src: "/videos/class2026.mp4",
    dur: "12 min",
  },
  {
    tag: "CAMPUS LIFE & CULTURAL FEST",
    title: "Zeakus Institution Vibes!",
    sub: "Ripples annual fest, acoustic jams, hackathons & leadership meetups",
    img: "video-3.jpg",
    src: "/videos/vibes.mp4",
    dur: "Highlights • 4K",
    wide: true,
    likes: "4.9k Likes",
    place: "Campus in Kochi",
  },
];

export default function VideoGallery() {
  const [video, setVideo] = useState(null);

  return (
    <section className="gallery" id="media">
      <div className="container g-grid">
        {/* LEFT INFORMATION CARD */}
        <Reveal className="g-copy">
          <span className="g-label">
            <CirclePlay size={14} />
            CAMPUS LIFE
          </span>

          <h2>
            Learn More
            <br />
            <span>About</span>
          </h2>

          <div className="g-chip">Zeakus Institution</div>

          <p>
            Watch our exclusive student conversations, campus fest highlights,
            and industry podcast episodes.
          </p>

          <Link to="/gallery" className="g-link">
            Explore Media Hub
            <ArrowRight size={16} />
          </Link>

          <a
            href={SITE.instagram}
            target="_blank"
            rel="noreferrer"
            className="g-insta-btn"
          >
            <Instagram size={16} />
            Visit Instagram
          </a>

          <div className="g-count">
            <div className="g-count-icon">
              <Video size={22} />
            </div>

            <strong>30+ Video Stories</strong>
            <small>Updated Weekly</small>
          </div>
        </Reveal>

        {/* RIGHT VIDEO GRID */}
        <div className="g-videos">
          {videos.map((v, i) => (
            <Reveal
              key={v.title}
              delay={i * 0.12}
              className={`gv ${v.wide ? "wide" : ""}`}
            >
              <button
                type="button"
                className="gv-btn"
                onClick={() => setVideo(v)}
                aria-label={`Play ${v.title}`}
              >
                <Img src={`/images/${v.img}`} alt={v.title} />

                <span className="gv-shade" />

                <span className="gv-tag">{v.tag}</span>

                <span className="gv-dur">{v.dur}</span>

                <span className="gv-play">
                  <Play size={19} fill="currentColor" />
                </span>

                <span className="gv-txt">
                  <strong>{v.title}</strong>
                  <small>{v.sub}</small>
                </span>

                {v.likes && (
                  <span className="gv-foot">
                    <span>{v.place}</span>

                    <span className="gv-likes">
                      <ThumbsUp size={15} />
                      {v.likes}
                    </span>
                  </span>
                )}
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <VideoModal video={video} onClose={() => setVideo(null)} />
    </section>
  );
}
