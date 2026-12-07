import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Play,
  Video,
  ThumbsUp,
  ArrowRight,
  CirclePlay,
} from "lucide-react";

import { Img, Reveal } from "./shared";
import VideoModal from "./VideoModal";
import { useCms } from "../lib/cms";
import T from "./T";
import InstagramIcon from "./InstagramIcon";
import "../styles/VideoGallery.css";

export default function VideoGallery() {
  const { getList, resolveMedia, siteInfo } = useCms();
  const videos = getList("videoGallery");
  const [video, setVideo] = useState(null);

  return (
    <section className="gallery" id="media">
      <div className="container g-grid">
        {/* LEFT INFORMATION CARD */}
        <Reveal className="g-copy">
          <span className="g-label">
            <CirclePlay size={14} />
            <T k="home.gallery.tag" d="CAMPUS LIFE" />
          </span>

          <h2>
            <T k="home.gallery.heading1" d="Learn More" />
            <br />
            <span>
              <T k="home.gallery.heading2" d="About" />
            </span>
          </h2>

          <div className="g-chip">{siteInfo.brandShort}</div>

          <p>
            <T
              k="home.gallery.desc"
              d="Watch our exclusive student conversations, campus fest highlights, and industry podcast episodes."
            />
          </p>

          <Link to="/gallery" className="g-link"><T k="home.campus.explore_media_hub" d="Explore Media Hub" /><ArrowRight size={16} />
          </Link>

          <a
            href={siteInfo.instagram}
            target="_blank"
            rel="noreferrer"
            className="g-insta-btn"
          >
            <InstagramIcon size={17} /><T k="home.campus.visit_instagram" d="Visit Instagram" /></a>

          <div className="g-count">
            <div className="g-count-icon">
              <Video size={22} />
            </div>

            <strong>
              <T k="home.gallery.count" d="30+ Video Stories" />
            </strong>
            <small><T k="home.campus.updated_weekly" d="Updated Weekly" /></small>
          </div>
        </Reveal>

        {/* RIGHT VIDEO GRID */}
        <div className="g-videos">
          {videos.map((v, i) => {
            const rawImg = v.img?.startsWith("idb:") || v.img?.startsWith("/") || v.img?.startsWith("http")
              ? v.img
              : `/images/${v.img}`;
            const imgSrc = resolveMedia(rawImg, "/images/video-1.webp");
            const videoSrc = resolveMedia(v.src, "/videos/podcast.mp4");

            return (
              <Reveal
                key={v.id || v.title}
                delay={i * 0.12}
                className={`gv ${v.wide ? "wide" : ""}`}
              >
                <button
                  type="button"
                  className="gv-btn"
                  onClick={() => setVideo({ ...v, src: videoSrc })}
                  aria-label={`Play ${v.title}`}
                >
                  <Img src={imgSrc} alt={v.title} />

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
            );
          })}
        </div>
      </div>

      <VideoModal video={video} onClose={() => setVideo(null)} />
    </section>
  );
}
