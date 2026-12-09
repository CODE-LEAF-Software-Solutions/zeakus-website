import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Mail,
  MessageCircle,
  Phone,
  Search,
  X,
} from "lucide-react";
import { useCms } from "../lib/cms";
import { normalizeWhatsAppNumber } from "../lib/api";
import { SITE } from "../data/siteData";
import { HELP_TOPICS, getFieldHelp } from "../data/adminHelpContent";

/* ====================================================================
   Zeakus Admin Help Centre
   Reusable HelpButton, HelpPanel (drawer), and FieldHelpTooltip.
   Works completely independently of form state.
   ==================================================================== */

const GUIDE_SECTIONS = [
  { key: "purpose", title: "What this page is used for" },
  { key: "steps", title: "Step-by-step instructions" },
  { key: "fields", title: "Important fields explained" },
  { key: "mediaRequirements", title: "Image & file upload requirements" },
  { key: "publishSteps", title: "How to save and publish changes" },
  { key: "commonMistakes", title: "Common mistakes & how to fix them" },
  { key: "safetyTips", title: "Important safety tips" },
];

const DEFAULT_OPEN = {
  purpose: true,
  steps: true,
  fields: false,
  mediaRequirements: false,
  publishSteps: false,
  commonMistakes: false,
  safetyTips: false,
};

function topicMatchesQuery(topic, q) {
  if (!q) return true;
  const hay = [
    topic.label,
    topic.badge,
    topic.purpose,
    ...topic.steps,
    ...topic.fields.map((f) => `${f.name} ${f.detail}`),
    topic.mediaRequirements,
    ...topic.publishSteps,
    ...topic.commonMistakes.map((m) => `${m.mistake} ${m.fix}`),
    ...topic.safetyTips,
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

export function HelpButton({ open, onClick }) {
  return (
    <button
      type="button"
      className={`zca-help-trigger ${open ? "active" : ""}`}
      onClick={onClick}
      aria-expanded={open}
      aria-controls="zca-help-drawer"
      title="Open page-specific CMS Help Centre"
    >
      <HelpCircle size={16} aria-hidden="true" />
      <span>Help</span>
    </button>
  );
}

export function FieldHelpTooltip({ field, editorId }) {
  const info = useMemo(() => getFieldHelp(field, editorId), [field, editorId]);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!info) return null;

  return (
    <span className="zca-tip-wrap" ref={wrapRef}>
      <button
        type="button"
        className="zca-tip-btn"
        aria-expanded={open}
        aria-label={`Help for ${field.label}`}
        title={info.title}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        ?
      </button>
      {open && (
        <div className="zca-tip-popover" role="note">
          <div className="zca-tip-head">
            <strong>{info.title}</strong>
            <button
              type="button"
              className="zca-tip-close"
              aria-label="Close field help"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>
          <p>{info.body}</p>
        </div>
      )}
    </span>
  );
}

export function HelpPanel({ open, activeSection, onClose }) {
  const { siteInfo } = useCms();
  const matchedTopic = useMemo(
    () =>
      HELP_TOPICS.find((t) => t.sectionKeys.includes(activeSection)) ||
      HELP_TOPICS[0],
    [activeSection]
  );

  const [selectedId, setSelectedId] = useState(matchedTopic.id);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(DEFAULT_OPEN);
  const closeBtnRef = useRef(null);
  const lastFocusedRef = useRef(null);

  // Sync the active page guide whenever the user switches admin sections
  useEffect(() => {
    setSelectedId(matchedTopic.id);
    setQuery("");
    setExpanded(DEFAULT_OPEN);
  }, [matchedTopic.id]);

  // Restore focus & handle Escape when drawer is open
  useEffect(() => {
    if (!open) {
      if (lastFocusedRef.current && typeof lastFocusedRef.current.focus === "function") {
        lastFocusedRef.current.focus();
        lastFocusedRef.current = null;
      }
      return undefined;
    }

    lastFocusedRef.current = document.activeElement;
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const trimmedQuery = query.trim().toLowerCase();

  const matchingTopics = useMemo(
    () => HELP_TOPICS.filter((t) => topicMatchesQuery(t, trimmedQuery)),
    [trimmedQuery]
  );

  const currentTopic = useMemo(() => {
    if (trimmedQuery && matchingTopics.length > 0) {
      return (
        matchingTopics.find((t) => t.id === selectedId) || matchingTopics[0]
      );
    }
    return HELP_TOPICS.find((t) => t.id === selectedId) || matchedTopic;
  }, [matchedTopic, matchingTopics, selectedId, trimmedQuery]);

  const allExpanded = GUIDE_SECTIONS.every((s) => expanded[s.key]);

  function toggleAll() {
    const nextState = !allExpanded;
    const next = {};
    GUIDE_SECTIONS.forEach((s) => {
      next[s.key] = nextState;
    });
    setExpanded(next);
  }

  function toggleSection(key) {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  // Approved existing ZEAKUS contact information (never invented)
  const supportEmail = siteInfo?.email || SITE.email;
  const supportPhone = siteInfo?.phone1 || SITE.phone1;
  const supportWhatsapp = normalizeWhatsAppNumber(
    siteInfo?.whatsapp || SITE.whatsapp
  );

  if (!open) return null;

  return (
    <>
      <button
        type="button"
        className="zca-help-backdrop"
        aria-label="Close Help Centre"
        onClick={onClose}
      />

      <aside
        id="zca-help-drawer"
        className="zca-help-drawer"
        role="dialog"
        aria-modal="false"
        aria-labelledby="zca-help-title"
      >
        <header className="zca-help-head">
          <div>
            <span className="zca-help-eyebrow">Admin Help Centre</span>
            <h2 id="zca-help-title">{currentTopic.label}</h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="zca-help-close"
            onClick={onClose}
            aria-label="Close Help Centre"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="zca-help-controls">
          <label className="zca-help-search-wrap">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              className="zca-help-search"
              placeholder="Search guides, fields, Undo/Reset, slugs…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search admin help guides"
            />
          </label>

          <div className="zca-help-topic-row">
            <label htmlFor="zca-help-topic-select">Guide:</label>
            <select
              id="zca-help-topic-select"
              value={currentTopic.id}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setExpanded(
                  trimmedQuery
                    ? Object.fromEntries(
                        GUIDE_SECTIONS.map((s) => [s.key, true])
                      )
                    : DEFAULT_OPEN
                );
              }}
            >
              {HELP_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                  {t.sectionKeys.includes(activeSection) ? " (Current page)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="zca-help-quickpills" aria-label="Quick topic shortcuts">
            <button
              type="button"
              className={
                currentTopic.id === "getting-started"
                  ? "zca-help-pill active"
                  : "zca-help-pill"
              }
              onClick={() => setSelectedId("getting-started")}
            >
              Getting Started
            </button>
            <button
              type="button"
              className={
                currentTopic.id === matchedTopic.id
                  ? "zca-help-pill active"
                  : "zca-help-pill"
              }
              onClick={() => setSelectedId(matchedTopic.id)}
            >
              This Page ({matchedTopic.label})
            </button>
            {activeSection === "leads" && (
              <button
                type="button"
                className={
                  currentTopic.id === "demo-bookings"
                    ? "zca-help-pill active"
                    : "zca-help-pill"
                }
                onClick={() => setSelectedId("demo-bookings")}
              >
                Demo Bookings
              </button>
            )}
          </div>
        </div>

        <div className="zca-help-body">
          {trimmedQuery && (
            <div className="zca-help-search-meta">
              {matchingTopics.length === 0 ? (
                <p className="zca-empty">
                  No help guides matched "{query.trim()}". Try keywords like{" "}
                  <strong>slug</strong>, <strong>image</strong>,{" "}
                  <strong>Undo</strong>, or <strong>Demo</strong>.
                </p>
              ) : (
                <div className="zca-help-matches">
                  <span>
                    {matchingTopics.length} matching guide
                    {matchingTopics.length === 1 ? "" : "s"}:
                  </span>
                  {matchingTopics.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={
                        t.id === currentTopic.id
                          ? "zca-help-pill active"
                          : "zca-help-pill"
                      }
                      onClick={() => {
                        setSelectedId(t.id);
                        setExpanded(
                          Object.fromEntries(
                            GUIDE_SECTIONS.map((s) => [s.key, true])
                          )
                        );
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {(!trimmedQuery || matchingTopics.length > 0) && (
            <>
              <div className="zca-help-guide-bar">
                <span className="zca-help-badge">{currentTopic.badge}</span>
                <button
                  type="button"
                  className="zca-help-expand-btn"
                  onClick={toggleAll}
                >
                  {allExpanded ? "Collapse all" : "Expand all"}
                </button>
              </div>

              <div className="zca-help-accordions">
                {GUIDE_SECTIONS.map((sec) => {
                  const isOpen = trimmedQuery ? true : !!expanded[sec.key];
                  return (
                    <section key={sec.key} className="zca-help-card">
                      <button
                        type="button"
                        className="zca-help-acc-btn"
                        aria-expanded={isOpen}
                        onClick={() => toggleSection(sec.key)}
                      >
                        <span>{sec.title}</span>
                        {isOpen ? (
                          <ChevronDown size={16} aria-hidden="true" />
                        ) : (
                          <ChevronRight size={16} aria-hidden="true" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="zca-help-acc-body">
                          {sec.key === "purpose" && <p>{currentTopic.purpose}</p>}

                          {sec.key === "steps" && (
                            <ol className="zca-help-ol">
                              {currentTopic.steps.map((step, idx) => (
                                <li key={idx}>{step}</li>
                              ))}
                            </ol>
                          )}

                          {sec.key === "fields" && (
                            <dl className="zca-help-dl">
                              {currentTopic.fields.map((f, idx) => (
                                <div key={idx}>
                                  <dt>{f.name}</dt>
                                  <dd>{f.detail}</dd>
                                </div>
                              ))}
                            </dl>
                          )}

                          {sec.key === "mediaRequirements" && (
                            <p>{currentTopic.mediaRequirements}</p>
                          )}

                          {sec.key === "publishSteps" && (
                            <ul className="zca-help-ul">
                              {currentTopic.publishSteps.map((step, idx) => (
                                <li key={idx}>{step}</li>
                              ))}
                            </ul>
                          )}

                          {sec.key === "commonMistakes" && (
                            <div className="zca-help-mistakes">
                              {currentTopic.commonMistakes.map((item, idx) => (
                                <div key={idx} className="zca-help-mistake">
                                  <strong>Issue: {item.mistake}</strong>
                                  <span>Fix: {item.fix}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {sec.key === "safetyTips" && (
                            <ul className="zca-help-ul">
                              {currentTopic.safetyTips.map((tip, idx) => (
                                <li key={idx}>{tip}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </>
          )}

          <div className="zca-help-support">
            <h3>Need Admin Support?</h3>
            <p>
              Contact ZEAKUS Institution support using our official contact
              channels:
            </p>
            <div className="zca-help-support-links">
              <a href={`mailto:${supportEmail}?subject=ZEAKUS%20CMS%20Help`}>
                <Mail size={15} aria-hidden="true" />
                <span>{supportEmail}</span>
              </a>
              <a href={`tel:${String(supportPhone).replace(/\s/g, "")}`}>
                <Phone size={15} aria-hidden="true" />
                <span>{supportPhone}</span>
              </a>
              <a
                href={`https://wa.me/${supportWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={15} aria-hidden="true" />
                <span>WhatsApp Support</span>
              </a>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
