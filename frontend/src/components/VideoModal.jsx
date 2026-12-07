import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import T from "./T";

export default function VideoModal({ video, onClose }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [video]);

  useEffect(() => {
    if (!video) return;
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [video, onClose]);

  const content = (
    <AnimatePresence>
      {video && (
        <motion.div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-label={video.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`modal-box${video.portrait ? " portrait" : ""}`}
            initial={{ scale: 0.92, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-x"
              onClick={onClose}
              aria-label="Close video"
            >
              <X size={20} />
            </button>
            {failed || !video.src ? (
              <p className="video-unavailable"><T k="site.video.this_video_is_not_available" d="This video is not available yet. Please check back soon." /></p>
            ) : (
              <video
                src={video.src}
                controls
                autoPlay
                playsInline
                preload="metadata"
                onError={() => setFailed(true)}
              />
            )}
            <p>{video.title}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : content;
}
