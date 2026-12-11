import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  adminApiRequest,
  createLocalAdminAccount,
  hasBackendApi,
  hasLocalAdminAccount,
  isAdminAuthenticated,
  loginAdmin,
  logoutAdmin,
  useCms,
  verifyAdminSession,
} from "../lib/cms";
import { SLOT_MANIFEST, TEXT_MANIFEST } from "../lib/cmsManifest";
import { VIS_DEFAULT_HIDDEN, VIS_PAGES, isHiddenIn, visKey } from "../lib/visibility";
import {
  AdminUnsavedProvider,
  useAdminUnsaved,
  useRegisterUnsaved,
  useUndoRedoDraft,
  useUndoResetForm,
} from "../lib/useAdminFormSafety";
import {
  FieldHelpTooltip,
  HelpButton,
  HelpPanel,
} from "../components/AdminHelpCentre";
import { optimizeImageFile } from "../lib/imageOptimize";
import "../styles/AdminPage.css";

/* ====================================================================
   Zeakus Institution — Custom Website Admin (/admin)
   Controls text, images/videos, structured lists, contact info, logos,
   and lead submissions across all website pages.
   ==================================================================== */

const ADMIN_BUILD = "Zeakus CMS 1.0";
const MAX_IMAGE_MB = 12;
const MAX_VIDEO_MB = 80;

/* ------------------------------ helpers ------------------------------ */

function Notice({ kind = "info", children, onClose }) {
  if (!children) return null;
  return (
    <div
      className={`zca-notice ${kind}`}
      role={kind === "error" ? "alert" : "status"}
    >
      <span>{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}

function PasswordInput({ value, onChange, autoComplete, required = true }) {
  const [show, setShow] = useState(false);
  return (
    <div className="zca-pw-wrap">
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required={required}
      />
      <button
        type="button"
        className="zca-pw-eye"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "Hide password" : "Show password"}
        title={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}

function Thumb({ src, kind }) {
  if (!src) {
    return (
      <div className="zca-thumb empty">{kind === "video" ? "▶" : "—"}</div>
    );
  }
  if (kind === "video") {
    return (
      <video
        className="zca-thumb"
        src={`${src}#t=0.1`}
        muted
        preload="metadata"
      />
    );
  }
  return <img className="zca-thumb" src={src} alt="" />;
}

/* ------------------------------ image cropper (fixed-ratio photos) ------------------------------ */

function ImageCropper({ file, width, height, onCancel, onDone }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);

  const layout = useCallback(
    (img, z, p) => {
      const base = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const scale = base * z;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const x = Math.min(0, Math.max(width - dw, p.x));
      const y = Math.min(0, Math.max(height - dh, p.y));
      return { dw, dh, x, y };
    },
    [width, height]
  );

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      // Start centred horizontally, biased to the top so faces are not cut off.
      const base = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const dw = img.naturalWidth * base;
      const dh = img.naturalHeight * base;
      setPos({ x: (width - dw) / 2, y: (height - dh) * 0.2 });
      setReady(true);
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file, width, height]);

  useEffect(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!ready || !img || !canvas) return;
    const { dw, dh, x, y } = layout(img, zoom, pos);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, x, y, dw, dh);
  }, [ready, zoom, pos, layout, width, height]);

  const onZoom = (next) => {
    const img = imgRef.current;
    if (!img) return setZoom(next);
    // Keep the centre of the frame fixed while zooming.
    const cur = layout(img, zoom, pos);
    const fx = (width / 2 - cur.x) / cur.dw;
    const fy = (height / 2 - cur.y) / cur.dh;
    const base = Math.max(width / img.naturalWidth, height / img.naturalHeight);
    const nw = img.naturalWidth * base * next;
    const nh = img.naturalHeight * base * next;
    setZoom(next);
    setPos({ x: width / 2 - fx * nw, y: height / 2 - fy * nh });
  };

  const onPointerDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    dragRef.current = {
      sx: e.clientX,
      sy: e.clientY,
      ratio: width / rect.width,
      start: imgRef.current ? layout(imgRef.current, zoom, pos) : pos,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d || !imgRef.current) return;
    setPos({
      x: d.start.x + (e.clientX - d.sx) * d.ratio,
      y: d.start.y + (e.clientY - d.sy) * d.ratio,
    });
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  const confirm = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    canvas.toBlob(
      (blob) => {
        setBusy(false);
        if (!blob) {
          window.alert("Could not process this image. Please try another one.");
          return;
        }
        const base = (file.name || "photo").replace(/\.[^.]+$/, "");
        onDone(new File([blob], `${base}.webp`, { type: "image/webp" }));
      },
      "image/webp",
      0.9
    );
  };

  return (
    <div className="zca-crop-overlay" role="dialog" aria-modal="true">
      <div className="zca-crop-box">
        <h3>Adjust photo</h3>
        <p className="zca-crop-help">
          Drag the photo to position the face, and use the slider to zoom. This
          is exactly how it will appear on the website.
        </p>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="zca-crop-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        <label className="zca-crop-zoom">
          Zoom
          <input
            type="range"
            min="1"
            max="3"
            step="0.02"
            value={zoom}
            onChange={(e) => onZoom(Number(e.target.value))}
          />
        </label>
        <div className="zca-crop-actions">
          <button type="button" className="zca-btn ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="zca-btn"
            onClick={confirm}
            disabled={!ready || busy}
          >
            {busy ? "Processing…" : "Use this photo"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ media upload field ------------------------------ */

function FileField({
  field,
  currentUrl,
  file,
  cleared,
  urlInput,
  fallback,
  required,
  fileResetKey = 0,
  onPick,
  onUrlChange,
  onClear,
}) {
  const isVideo = field.type === "video";
  const [cropSource, setCropSource] = useState(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const shown = preview || (!cleared ? urlInput || currentUrl : null);
  const original = !shown && fallback ? fallback : null;
  const media = shown || original;

  return (
    <div className="zca-file">
      {media ? (
        isVideo ? (
          <video src={media} controls preload="metadata" />
        ) : (
          <img src={media} alt="" />
        )
      ) : (
        <div className="zca-file-empty">
          No {isVideo ? "video" : "image"} selected
        </div>
      )}

      {original && (
        <small className="zca-file-note">
          Original design — shown on the website until you upload or link a
          replacement.
        </small>
      )}

      <div className="zca-file-actions">
        <label className="zca-btn ghost">
          {shown ? "Replace file" : "Upload file"}
          <input
            key={fileResetKey}
            type="file"
            accept={
              isVideo ? "video/mp4,video/webm,video/quicktime" : "image/*"
            }
            required={required && !shown}
            hidden
            onChange={async (e) => {
              const input = e.target;
              const picked = input.files?.[0];
              if (!picked) return;
              const limit = isVideo ? MAX_VIDEO_MB : MAX_IMAGE_MB;
              if (picked.size > limit * 1024 * 1024) {
                window.alert(
                  `That file is larger than ${limit} MB. Please choose a smaller one.`
                );
                input.value = "";
                return;
              }
              const croppable =
                field.crop &&
                !isVideo &&
                /^image\/(jpeg|png|webp)$/i.test(picked.type);
              if (croppable) {
                setCropSource(picked);
                input.value = "";
                return;
              }
              if (isVideo) {
                onPick(picked);
                return;
              }
              // Every other image is resized + converted to WebP before upload.
              onPick(await optimizeImageFile(picked));
              input.value = "";
            }}
          />
        </label>

        {(shown || currentUrl) && !required && (
          <button
            type="button"
            className="zca-btn ghost danger"
            onClick={onClear}
          >
            {isVideo ? "Remove video" : "Remove photo"}
          </button>
        )}
      </div>

      <input
        type="text"
        value={urlInput ?? ""}
        onChange={(e) => onUrlChange(e.target.value)}
        placeholder={
          isVideo
            ? "Or paste video path/URL (e.g. /videos/example.mp4)"
            : "Or paste image path/URL (e.g. /images/hero.png)"
        }
      />
      {cropSource && field.crop && (
        <ImageCropper
          file={cropSource}
          width={field.crop.width}
          height={field.crop.height}
          onCancel={() => setCropSource(null)}
          onDone={(cropped) => {
            setCropSource(null);
            onPick(cropped);
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------ serializing multi-line fields ------------------------------ */

function serializeValue(val, field) {
  if (val === undefined || val === null) return "";
  if (field.kind === "csv" && Array.isArray(val)) return val.join(", ");
  if (field.kind === "lines" && Array.isArray(val)) return val.join("\n");
  if (field.kind === "paragraphs" && Array.isArray(val)) {
    return val.join("\n\n");
  }
  if (field.kind === "pairs" && Array.isArray(val)) {
    return val.map(([a, b]) => `${a} | ${b}`).join("\n");
  }
  return val;
}

function parseFieldValue(raw, field) {
  if (field.type === "checkbox") return Boolean(raw);
  if (field.type === "number") return Number(raw) || 0;
  if (field.kind === "csv") {
    return String(raw || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (field.kind === "lines") {
    return String(raw || "")
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (field.kind === "paragraphs") {
    return String(raw || "")
      .split(/\r?\n\s*\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (field.kind === "pairs") {
    return String(raw || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [title, ...rest] = line.split("|");
        return [title.trim(), rest.join("|").trim()];
      });
  }
  return String(raw ?? "");
}

/* ------------------------------ record form ------------------------------ */

function RecordForm({
  fields,
  item,
  defaults = {},
  noun,
  onSave,
  onCancel,
  saveLabel,
  resolveMedia,
  editorId = "record-form",
}) {
  const isNew = !item || !item.id;
  const [savedItem, setSavedItem] = useState(item);
  const itemKey = `${editorId}:${isNew ? "new" : item.id}`;

  useEffect(() => {
    setSavedItem(item);
  }, [itemKey, item]);

  const buildSnapshot = useCallback(
    (sourceOverride) => {
      const target = sourceOverride || savedItem || item;
      const targetIsNew = !target || !target.id;
      const startValues = {};
      const startUrls = {};

      fields.forEach((f) => {
        if (f.type === "heading") return;
        if (f.type === "image" || f.type === "video") {
          const raw = !targetIsNew && target[f.name] ? target[f.name] : "";
          startUrls[f.name] = raw && !String(raw).startsWith("idb:") ? raw : "";
          return;
        }
        const source =
          !targetIsNew && target[f.name] !== undefined
            ? target[f.name]
            : defaults[f.name];
        if (f.type === "checkbox") {
          startValues[f.name] = Boolean(source);
        } else if (f.type === "number") {
          startValues[f.name] = source ?? 0;
        } else {
          startValues[f.name] = serializeValue(source, f);
        }
      });

      return {
        values: startValues,
        files: {},
        urlInputs: startUrls,
        cleared: {},
      };
    },
    [defaults, fields, item, savedItem]
  );

  const {
    values,
    files,
    urlInputs,
    cleared,
    fileResetKey,
    hasChanges,
    canUndo,
    canRedo,
    saving,
    setSaving,
    error,
    setError,
    notice,
    setNotice,
    updateValue,
    pickFile,
    changeUrl,
    clearMedia,
    undoChanges,
    redoChanges,
    guardClose,
    markSaved,
  } = useUndoResetForm({
    editorId,
    itemKey,
    buildSnapshot,
  });

  const set = updateValue;
  const activeItem = savedItem || item;

  async function submit(e) {
    e.preventDefault();
    if (saving || !hasChanges) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const nextRecord = {
        ...(activeItem || {}),
        ...defaults,
      };
      const mediaUpdates = {};

      fields.forEach((f) => {
        if (f.type === "heading") return;
        if (f.type === "image" || f.type === "video") {
          if (files[f.name]) {
            mediaUpdates[f.name] = { file: files[f.name] };
          } else if (cleared[f.name]) {
            mediaUpdates[f.name] = { cleared: true };
            nextRecord[f.name] = "";
          } else if (urlInputs[f.name]?.trim()) {
            nextRecord[f.name] = urlInputs[f.name].trim();
          }
        } else {
          nextRecord[f.name] = parseFieldValue(values[f.name], f);
        }
      });

      await onSave(nextRecord, mediaUpdates);
      markSaved();
    } catch (err) {
      setError(err.message || "Could not save item.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="zca-form" onSubmit={submit}>
      <div className="zca-form-head">
        <div className="zca-form-title">
          <h3>{isNew ? `Add ${noun}` : `Edit ${noun}`}</h3>
          {hasChanges ? (
            <span className="zca-dirty-pill">Unsaved changes</span>
          ) : !isNew ? (
            <span className="zca-saved-pill">All changes saved</span>
          ) : null}
        </div>
        {onCancel && (
          <button
            type="button"
            className="zca-btn ghost"
            disabled={saving}
            onClick={() => guardClose(onCancel)}
          >
            Cancel
          </button>
        )}
      </div>
      <Notice kind="error" onClose={() => setError("")}>
        {error}
      </Notice>
      <Notice kind="success" onClose={() => setNotice("")}>
        {notice}
      </Notice>

      <div className="zca-fields">
        {fields.map((f, i) => {
          if (f.type === "heading") {
            return (
              <h4 key={`h-${i}`} className="zca-group">
                {f.label}
              </h4>
            );
          }
          const id = `zf-${f.name}`;
          return (
            <div
              className={`zca-field ${f.type === "checkbox" ? "check" : ""}`}
              key={f.name}
            >
              {f.type === "checkbox" ? (
                <div className="zca-field-label-row">
                  <label htmlFor={id} className="zca-check">
                    <input
                      id={id}
                      type="checkbox"
                      checked={!!values[f.name]}
                      onChange={(e) => set(f.name, e.target.checked)}
                    />
                    <span>{f.label}</span>
                  </label>
                  <FieldHelpTooltip field={f} editorId={editorId} />
                </div>
              ) : (
                <>
                  <div className="zca-field-label-row">
                    <label htmlFor={id}>
                      {f.label}
                      {f.required && <em> *</em>}
                    </label>
                    <FieldHelpTooltip field={f} editorId={editorId} />
                  </div>
                  {f.type === "textarea" ? (
                    <textarea
                      id={id}
                      rows={f.rows || 3}
                      value={values[f.name]}
                      onChange={(e) => set(f.name, e.target.value)}
                      required={f.required}
                    />
                  ) : f.type === "select" ? (
                    <select
                      id={id}
                      value={values[f.name]}
                      onChange={(e) => set(f.name, e.target.value)}
                    >
                      {f.options.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "image" || f.type === "video" ? (
                    <FileField
                      field={f}
                      currentUrl={
                        activeItem && activeItem[f.name]
                          ? resolveMedia(activeItem[f.name], activeItem[f.name])
                          : ""
                      }
                      file={files[f.name]}
                      cleared={cleared[f.name]}
                      urlInput={urlInputs[f.name] ?? ""}
                      fallback={f.fallback}
                      required={f.required}
                      fileResetKey={fileResetKey}
                      onPick={(file) => pickFile(f.name, file)}
                      onUrlChange={(val) => changeUrl(f.name, val)}
                      onClear={() => clearMedia(f.name)}
                    />
                  ) : (
                    <input
                      id={id}
                      type={
                        f.type === "number"
                          ? "number"
                          : f.type === "url"
                          ? "url"
                          : "text"
                      }
                      min={f.type === "number" ? 0 : undefined}
                      value={values[f.name]}
                      onChange={(e) => set(f.name, e.target.value)}
                      required={f.required}
                    />
                  )}
                  {f.help && <small>{f.help}</small>}
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="zca-form-actions">
        <button
          className="zca-btn primary"
          type="submit"
          disabled={saving || !hasChanges}
        >
          {saving
            ? "Saving…"
            : saveLabel || (isNew ? `Add ${noun}` : "Save changes")}
        </button>
        <button
          type="button"
          className="zca-btn ghost"
          disabled={!canUndo || saving}
          onClick={undoChanges}
        >
          Undo
        </button>
        <button
          type="button"
          className="zca-btn ghost"
          disabled={!canRedo || saving}
          onClick={redoChanges}
        >
          Redo
        </button>
        {onCancel && (
          <button
            type="button"
            className="zca-btn ghost"
            disabled={saving}
            onClick={() => guardClose(onCancel)}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/* ------------------------------ list panel ------------------------------ */

function SectionVisPill({ page, section = "__page", label, onChanged }) {
  const { rawState, updateTexts } = useCms();
  const [busy, setBusy] = useState(false);
  const key = visKey(page, section);
  const hidden = isHiddenIn(rawState.texts, page, section);
  const def = !!VIS_DEFAULT_HIDDEN[key];

  async function toggle(e) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    const nextHidden = !hidden;
    const nextVal = nextHidden === def ? null : nextHidden ? "hidden" : "visible";
    const prevVal = rawState.texts?.[key] ?? null;
    setBusy(true);
    try {
      await updateTexts({ [key]: nextVal });
      onChanged?.({ key, prevVal, nextVal, label: label || section, nextHidden });
    } catch {
      // Errors surface in parent panel if needed
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className={`zca-vis-pill ${hidden ? "off" : "on"}`}
      aria-pressed={!hidden}
      disabled={busy}
      onClick={toggle}
      title={hidden ? "Currently hidden on website — click to show" : "Visible on website — click to hide"}
    >
      <span className="zca-vis-dot" aria-hidden="true" />
      <span>{label ? `${label}: ` : ""}{busy ? "…" : hidden ? "Hidden" : "Visible"}</span>
    </button>
  );
}

function PageVisibilityBar({ page, title, includeSections = null }) {
  const { rawState, updateTexts } = useCms();
  const pageList = Array.isArray(page) ? page : [page];
  const pages = VIS_PAGES.filter((p) => pageList.includes(p.id));
  const [hist, setHist] = useState({ past: [], future: [] });
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    setHist({ past: [], future: [] });
    setStatusMsg("");
    setErrMsg("");
  }, [pageList.join("+")]);

  const recordToggle = (entry) => {
    setHist((h) => ({
      past: [...h.past.slice(-29), entry],
      future: [],
    }));
    setErrMsg("");
    setStatusMsg(
      `${entry.label} is now ${entry.nextHidden ? "hidden" : "visible"} on the website.`
    );
  };

  async function undoVis() {
    if (!hist.past.length || busy) return;
    const last = hist.past[hist.past.length - 1];
    setBusy(true);
    setErrMsg("");
    try {
      await updateTexts({ [last.key]: last.prevVal });
      setHist((h) => ({
        past: h.past.slice(0, -1),
        future: [last, ...h.future.slice(0, 29)],
      }));
      setStatusMsg(`Undid visibility change for ${last.label}.`);
    } catch (err) {
      setErrMsg(err?.message || "Could not undo visibility change.");
    } finally {
      setBusy(false);
    }
  }

  async function redoVis() {
    if (!hist.future.length || busy) return;
    const next = hist.future[0];
    setBusy(true);
    setErrMsg("");
    try {
      await updateTexts({ [next.key]: next.nextVal });
      setHist((h) => ({
        past: [...h.past.slice(-29), next],
        future: h.future.slice(1),
      }));
      setStatusMsg(`Re-applied visibility change for ${next.label}.`);
    } catch (err) {
      setErrMsg(err?.message || "Could not redo visibility change.");
    } finally {
      setBusy(false);
    }
  }

  if (pages.length === 0) return null;

  return (
    <div className="zca-visbar">
      <div className="zca-visbar-head">
        <div>
          <strong>{title || "Show / Hide Sections on Website"}</strong>
          {statusMsg ? (
            <small className="zca-visbar-status">{statusMsg}</small>
          ) : (
            <small>Toggle any page or section below right from here.</small>
          )}
          {errMsg && <small className="zca-visbar-err">{errMsg}</small>}
        </div>
        <div className="zca-visbar-actions">
          <button
            type="button"
            className="zca-btn ghost"
            disabled={!hist.past.length || busy}
            onClick={undoVis}
          >
            Undo
          </button>
          <button
            type="button"
            className="zca-btn ghost"
            disabled={!hist.future.length || busy}
            onClick={redoVis}
          >
            Redo
          </button>
        </div>
      </div>

      <div className="zca-visbar-grid">
        {pages.map((p) => {
          const secs = includeSections
            ? p.sections.filter((s) => includeSections.includes(s.id))
            : p.sections;
          return (
            <React.Fragment key={p.id}>
              {p.canHidePage && (
                <SectionVisPill
                  page={p.id}
                  section="__page"
                  label={`${p.label} Page`}
                  onChanged={recordToggle}
                />
              )}
              {secs.map((s) => (
                <SectionVisPill
                  key={`${p.id}.${s.id}`}
                  page={p.id}
                  section={s.id}
                  label={s.label}
                  onChanged={recordToggle}
                />
              ))}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

function ResourcePanel({
  listKey,
  noun,
  nounPlural,
  fields,
  defaults,
  renderMeta,
  thumbField = "img",
  thumbFallback = "",
  intro,
  visPage = null,
  visSection = null,
  visLabel = "Section on website",
}) {
  const {
    getList,
    resolveMedia,
    saveListItem,
    deleteListItem,
  } = useCms();

  const items = getList(listKey, true);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  if (editing) {
    const isNew = editing === "new";
    const liveEditingItem = isNew
      ? null
      : items.find((x) => x.id === editing.id) || editing;

    return (
      <RecordForm
        fields={fields}
        item={liveEditingItem}
        defaults={defaults}
        noun={noun}
        editorId={`list:${listKey}:${isNew ? "new" : editing.id}`}
        resolveMedia={resolveMedia}
        onCancel={() => setEditing(null)}
        onSave={async (nextRecord, mediaUpdates) => {
          await saveListItem(listKey, nextRecord, mediaUpdates);
          setEditing(null);
          setNotice(
            `${noun[0].toUpperCase()}${noun.slice(1)} saved. The website is updated.`
          );
        }}
      />
    );
  }

  async function togglePublished(item) {
    try {
      await saveListItem(listKey, {
        ...item,
        is_published: item.is_published === false,
      });
      const label = item.title || item.name || item.shortTitle || noun;
      setNotice(
        item.is_published === false
          ? `"${label}" is now published.`
          : `"${label}" is now hidden from the website.`
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(item) {
    const label = item.title || item.name || item.shortTitle || noun;
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;
    try {
      await deleteListItem(listKey, item.id);
      setNotice(`Deleted "${label}".`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="zca-panel">
      {intro && <p className="zca-intro">{intro}</p>}
      <Notice kind="error" onClose={() => setError("")}>
        {error}
      </Notice>
      <Notice kind="success" onClose={() => setNotice("")}>
        {notice}
      </Notice>

      <div className="zca-toolbar">
        <button
          type="button"
          className="zca-btn primary"
          onClick={() => setEditing("new")}
        >
          + Add {noun}
        </button>

        {visPage && visSection && (
          <SectionVisPill
            page={visPage}
            section={visSection}
            label={visLabel}
            onChanged={(info) =>
              setNotice(
                `${info.label} is now ${info.nextHidden ? "hidden" : "visible"} on the website.`
              )
            }
          />
        )}
      </div>

      {items.length === 0 ? (
        <p className="zca-empty">No {nounPlural} yet.</p>
      ) : (
        <ul className="zca-list">
          {items.map((item) => {
            const rawThumb = thumbField ? item[thumbField] : "";
            const thumbSrc = rawThumb
              ? resolveMedia(rawThumb, thumbFallback)
              : "";
            const label =
              item.title ||
              item.name ||
              item.shortTitle ||
              item.label ||
              `${noun} #${item.id}`;
            return (
              <li
                key={item.id}
                className={item.is_published === false ? "hidden-item" : ""}
              >
                <Thumb
                  src={thumbSrc}
                  kind={thumbField === "src" ? "video" : "image"}
                />
                <div className="zca-list-main">
                  <strong>{label}</strong>
                  <span>{renderMeta ? renderMeta(item) : ""}</span>
                </div>
                <span
                  className={`zca-pill ${
                    item.is_published === false ? "off" : "on"
                  }`}
                >
                  {item.is_published === false ? "Hidden" : "Published"}
                </span>
                <div className="zca-actions">
                  <button
                    type="button"
                    className="zca-btn ghost"
                    onClick={() => setEditing(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="zca-btn ghost"
                    onClick={() => togglePublished(item)}
                  >
                    {item.is_published === false ? "Publish" : "Hide"}
                  </button>
                  <button
                    type="button"
                    className="zca-btn ghost danger"
                    onClick={() => handleDelete(item)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------ image / media slots panel ------------------------------ */

function SlotPanel({ groups, intro, visPage = null, visSection = null, visLabel = "Section on website" }) {
  const { getSlot, saveSlot } = useCms();
  const [editKey, setEditKey] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const slots = SLOT_MANIFEST.filter((s) => groups.includes(s.group));
  const resolveSlotFallback = (slot) =>
    slot.inheritSlot
      ? getSlot(slot.inheritSlot, slot.defaultImage).src
      : slot.defaultImage;

  if (editKey) {
    const slot = slots.find((s) => s.key === editKey);
    const effectiveFallback = resolveSlotFallback(slot);
    const live = getSlot(slot.key, effectiveFallback);
    const formFields = [
      {
        name: "media",
        label: "Photo",
        type: "image",
        fallback: effectiveFallback,
      },
      ...(slot.fields.includes("eyebrow")
        ? [{ name: "eyebrow", label: "Small label above title" }]
        : []),
      ...(slot.fields.includes("title")
        ? [{ name: "title", label: "Caption Title" }]
        : []),
      ...(slot.fields.includes("body")
        ? [{ name: "body", label: "Caption Subtitle" }]
        : []),
    ];

    return (
      <RecordForm
        fields={formFields}
        item={{
          id: slot.key,
          media: live.isCustom ? live.src : "",
          title: live.title,
          eyebrow: live.eyebrow,
          body: live.body,
        }}
        noun={slot.label}
        editorId={`slot:${slot.key}`}
        saveLabel="Save changes"
        resolveMedia={(_, fb) => fb || live.src}
        onCancel={() => setEditKey(null)}
        onSave={async (nextRecord, mediaUpdates) => {
          await saveSlot(slot.key, {
            file: mediaUpdates.media?.file || null,
            clearMedia: Boolean(mediaUpdates.media?.cleared),
            mediaUrlInput: nextRecord.media || "",
            title: nextRecord.title,
            eyebrow: nextRecord.eyebrow,
            body: nextRecord.body,
          });
          setEditKey(null);
          setNotice(`"${slot.label}" updated on the website.`);
        }}
      />
    );
  }

  return (
    <div className="zca-panel">
      {intro && <p className="zca-intro">{intro}</p>}
      <Notice kind="error" onClose={() => setError("")}>
        {error}
      </Notice>
      <Notice kind="success" onClose={() => setNotice("")}>
        {notice}
      </Notice>
      {visPage && visSection && (
        <div className="zca-toolbar">
          <SectionVisPill
            page={visPage}
            section={visSection}
            label={visLabel}
            onChanged={(info) =>
              setNotice(
                `${info.label} is now ${info.nextHidden ? "hidden" : "visible"} on the website.`
              )
            }
          />
        </div>
      )}
      <div className="zca-slots">
        {slots.map((slot) => {
          const live = getSlot(slot.key, resolveSlotFallback(slot));
          return (
            <article key={slot.key} className="zca-slot">
              <Thumb src={live.src} />
              <div className="zca-slot-body">
                <strong>{slot.label}</strong>
                <span>{slot.help}</span>
                <span className={`zca-pill ${live.isCustom ? "on" : "off"}`}>
                  {live.isCustom
                    ? "Customised"
                    : slot.inheritSlot
                    ? "Inherited from Desktop"
                    : "Original design"}
                </span>
              </div>
              <div className="zca-actions">
                <button
                  type="button"
                  className="zca-btn ghost"
                  onClick={() => setEditKey(slot.key)}
                >
                  {live.isCustom ? "Edit" : "Customise"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------ page text editor ------------------------------ */

const SECTION_VIS_MAP = {
  "Hero Section": { page: "home", section: "hero", label: "Hero banner" },
  "Career Journey": { page: "home", section: "journey", label: "Career journey" },
  "Featured Courses": { page: "home", section: "courses", label: "Featured courses" },
  "Voices of Achievers": { page: "home", section: "testimonials", label: "Voices of Achievers" },
  "Mentors Section": { page: "home", section: "mentors", label: "Mentors" },
  "Campus Life Section": { page: "home", section: "videos", label: "Campus life videos" },
  "Practical Knowledge": { page: "home", section: "insights", label: "Career insights" },
  "Bottom Enquiry CTA": { page: "home", section: "admission", label: "Admission CTA" },
  "Admission CTA Banner": { page: "home", section: "admission", label: "Admission CTA" },
  "Admission CTA Banner — Buttons & Messages": { page: "home", section: "admission", label: "Admission CTA" },
  "About Hero": { page: "about", section: "hero", label: "Hero banner" },
  "Mission & Vision": { page: "about", section: "mission", label: "Mission & Vision" },
  "Pedagogical Method": { page: "about", section: "approach", label: "Curriculum / approach" },
  "Bottom CTA Banner": { page: "about", section: "cta", label: "Corporate CTA banner" },
  "Courses Hero": { page: "courses", section: "hero", label: "Hero banner" },
  "Courses Page": { page: "courses", section: "list", label: "Course list" },
  "Employer Benefits": { page: "courses", section: "employer", label: "Employer cards" },
  "Counselling CTA": { page: "courses", section: "cta", label: "Profile evaluation CTA" },
  "Course Detail Page": { page: "coursedetail", section: "modules", label: "Course Modules section" },
  "Placements Hero": { page: "placements", section: "hero", label: "Hero banner" },
  "Impact Stat Card 1": { page: "placements", section: "impact", label: "Career Impact stats" },
  "Impact Stat Card 2": { page: "placements", section: "impact", label: "Career Impact stats" },
  "Impact Stat Card 3": { page: "placements", section: "impact", label: "Career Impact stats" },
  "Impact Stat Card 4": { page: "placements", section: "impact", label: "Career Impact stats" },
  "4-Step Pathway": { page: "placements", section: "pathway", label: "4-Step Pathway" },
  "Employer Network CTA": { page: "placements", section: "employer", label: "Employer Network CTA" },
  "Gallery Hero": { page: "gallery", section: "hero", label: "Hero banner" },
  "Blogs Hero": { page: "blogs", section: "hero", label: "Hero banner" },
  "Blog Detail Page": { page: "blogdetail", section: "content", label: "Article Body" },
  "Contact Hero": { page: "contact", section: "hero", label: "Hero banner" },
  "Enquiry Form Card": { page: "contact", section: "form", label: "Enquiry form" },
  "Enquiry Form & Validation": { page: "contact", section: "form", label: "Enquiry form" },
  "Admissions Welcome Popup": { page: "site", section: "admissions_popup", label: "Admissions Welcome Popup" },
  "Footer": { page: "site", section: "footer", label: "Website Footer" },
  "Policy — Privacy Policy": { page: "privacy", section: "__page", label: "Privacy Policy Page" },
  "Policy — Terms of Service": { page: "terms", section: "__page", label: "Terms Page" },
  "Policy — Refund & Cancellation Policy": { page: "refund-policy", section: "__page", label: "Refund Policy Page" },
  "Careers Page": { page: "careers", section: "__page", label: "Careers Page" },
  "Hire Our Graduates Page": { page: "hire", section: "__page", label: "Hire Page" },
};

const TEXT_KINDS = [
  { id: "all", label: "All" },
  { id: "heading", label: "Headings" },
  { id: "button", label: "Buttons & links" },
  { id: "text", label: "Paragraphs" },
  { id: "label", label: "Labels" },
  { id: "message", label: "Messages" },
];

const kindOfText = (e) => {
  if (e.kind) return e.kind;
  const l = `${e.label || ""}`.toLowerCase();
  if (/heading|headline|title/.test(l)) return "heading";
  if (/button|cta/.test(l)) return "button";
  if (/placeholder|badge|chip|eyebrow|tag|label/.test(l)) return "label";
  return "text";
};

function TextPanel({
  page,
  only = "all",
  intro,
  sectionPrefix = null,
  excludeSectionPrefix = null,
  simple = false,
}) {
  const { rawState, updateTexts } = useCms();
  const pageList = Array.isArray(page) ? page : [page];
  const pageId = pageList.join("+");
  const inc = sectionPrefix ? [].concat(sectionPrefix) : null;
  const exc = excludeSectionPrefix ? [].concat(excludeSectionPrefix) : [];
  const filterId = `${(inc || []).join("|")}~${exc.join("|")}`;
  const entries = useMemo(
    () =>
      TEXT_MANIFEST.filter((e) => {
        if (!pageList.includes(e.page)) return false;
        if (only === "settings" && !e.setting) return false;
        if (only === "text" && e.setting) return false;
        const sec = e.section || "";
        if (inc && !inc.some((p) => sec.startsWith(p))) return false;
        if (exc.some((p) => sec.startsWith(p))) return false;
        return true;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pageId, only, filterId]
  );

  const {
    draft,
    canUndo,
    canRedo,
    setField,
    undo,
    redo,
    clear,
  } = useUndoRedoDraft(`text:${pageId}:${only}:${filterId}`);
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [openMap, setOpenMap] = useState({});
  const [openAll, setOpenAll] = useState(simple ? true : null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const liveValue = (e) => {
    const val = rawState.texts[e.key];
    return typeof val === "string" && val.trim() !== "" ? val : e.text;
  };
  const current = (e) =>
    draft[e.key] !== undefined ? draft[e.key] : liveValue(e);
  const isEdited = (e) => current(e).trim() !== e.text.trim();
  const dirtyKeys = entries
    .filter((e) => draft[e.key] !== undefined && draft[e.key] !== liveValue(e))
    .map((e) => e.key);

  useRegisterUnsaved(`text:${pageId}:${only}:${filterId}`, dirtyKeys.length > 0);

  const q = query.trim().toLowerCase();
  const kindCounts = entries.reduce((acc, e) => {
    const k = kindOfText(e);
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
  const visible = entries.filter(
    (e) =>
      (kindFilter === "all" || kindOfText(e) === kindFilter) &&
      (!q ||
        (e.label || "").toLowerCase().includes(q) ||
        current(e).toLowerCase().includes(q) ||
        e.text.toLowerCase().includes(q))
  );

  const sections = [];
  visible.forEach((e) => {
    let group = sections.find((g) => g.name === e.section);
    if (!group) sections.push((group = { name: e.section, items: [] }));
    group.items.push(e);
  });

  async function save() {
    if (saving || dirtyKeys.length === 0) return;
    const updates = {};
    dirtyKeys.forEach((key) => {
      updates[key] = draft[key];
    });
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await updateTexts(updates);
      clear();
      setNotice(
        `Saved ${dirtyKeys.length} change${dirtyKeys.length === 1 ? "" : "s"}. Website updated.`
      );
    } catch (err) {
      setError(err?.message || "Could not save text changes.");
    } finally {
      setSaving(false);
    }
  }

  function handleUndo() {
    if (!canUndo || saving) return;
    undo();
    setError("");
    setNotice("Undid last text edit.");
  }

  function handleRedo() {
    if (!canRedo || saving) return;
    redo();
    setError("");
    setNotice("Re-applied text edit.");
  }

  return (
    <div className="zca-panel">
      {intro && <p className="zca-intro">{intro}</p>}
      <Notice kind="error" onClose={() => setError("")}>
        {error}
      </Notice>
      <Notice kind="success" onClose={() => setNotice("")}>
        {notice}
      </Notice>

      {!simple && (<>
      <div className="zca-toolbar">
        <input
          className="zca-search"
          type="search"
          placeholder="Search headings, buttons, or labels…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="zca-muted">{visible.length} of {entries.length} fields</span>
        {sections.length > 1 && (
          <span className="zca-toolbar-actions">
            <button
              type="button"
              className="zca-btn ghost"
              onClick={() => {
                setOpenMap({});
                setOpenAll(true);
              }}
            >
              Expand all
            </button>
            <button
              type="button"
              className="zca-btn ghost"
              onClick={() => {
                setOpenMap({});
                setOpenAll(false);
              }}
            >
              Collapse all
            </button>
          </span>
        )}
      </div>

      <div className="zca-chips" role="tablist" aria-label="Filter by type">
        {TEXT_KINDS.filter(
          (k) => k.id === "all" || kindCounts[k.id]
        ).map((k) => (
          <button
            type="button"
            key={k.id}
            role="tab"
            aria-selected={kindFilter === k.id}
            className={`zca-chip ${kindFilter === k.id ? "active" : ""}`}
            onClick={() => setKindFilter(k.id)}
          >
            {k.label}
            <em>{k.id === "all" ? entries.length : kindCounts[k.id]}</em>
          </button>
        ))}
      </div>
      </>)}

      {sections.length === 0 && (
        <p className="zca-empty">No matching text fields found.</p>
      )}

      {sections.map((group) => {
        const visTarget = SECTION_VIS_MAP[group.name];
        return (
          <details
            className="zca-textgroup"
            key={group.name}
            open={
              openMap[group.name] ??
              (openAll ?? (!!q || kindFilter !== "all" || sections.length === 1))
            }
            onToggle={(ev) => {
              const isOpen = ev.currentTarget.open;
              setOpenMap((m) => (m[group.name] === isOpen ? m : { ...m, [group.name]: isOpen }));
            }}
          >
            <summary>
              <strong>{group.name}</strong>
              <span className="zca-textgroup-right">
                <span>
                  {group.items.length} text{group.items.length === 1 ? "" : "s"}
                  {group.items.some(isEdited) ? " · edited" : ""}
                </span>
                {visTarget && (
                  <SectionVisPill
                    page={visTarget.page}
                    section={visTarget.section}
                    onChanged={(info) =>
                      setNotice(
                        `${visTarget.label} is now ${info.nextHidden ? "hidden" : "visible"} on the website.`
                      )
                    }
                  />
                )}
              </span>
            </summary>

            <div className="zca-textlist">
              {group.items.map((e) => {
                const value = current(e);
                const long =
                  value.length > 65 ||
                  value.includes("\n") ||
                  e.text.length > 65 ||
                  e.text.includes("\n");
                const rows = Math.min(
                  e.tall ? 26 : 7,
                  Math.max(
                    2,
                    value.split("\n").length + Math.floor(value.length / 80)
                  )
                );
                const id = `zt-${e.key}`;

                return (
                  <div
                    className={`zca-textrow ${isEdited(e) ? "edited" : ""}`}
                    key={e.key}
                  >
                    <label htmlFor={id}>
                      <span className={`zca-kind ${kindOfText(e)}`}>
                        {kindOfText(e) === "heading"
                          ? "Heading"
                          : kindOfText(e) === "button"
                          ? "Button"
                          : kindOfText(e) === "message"
                          ? "Message"
                          : kindOfText(e) === "label"
                          ? "Label"
                          : "Text"}
                      </span>
                      {e.label}
                      {isEdited(e) && <em className="zca-edited">edited</em>}
                    </label>
                    {long ? (
                      <textarea
                        id={id}
                        rows={rows}
                        value={value}
                        onChange={(ev) => setField(e.key, ev.target.value)}
                      />
                    ) : (
                      <input
                        id={id}
                        type="text"
                        value={value}
                        onChange={(ev) => setField(e.key, ev.target.value)}
                      />
                    )}
                    {e.lines && (
                      <small>
                        Press Enter to break lines, matching the original heading layout.
                      </small>
                    )}
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}

      <div className="zca-savebar">
        <div className="zca-savebar-status">
          {dirtyKeys.length ? (
            <span className="zca-dirty-pill">
              {dirtyKeys.length} unsaved change{dirtyKeys.length === 1 ? "" : "s"}
            </span>
          ) : (
            <span className="zca-saved-pill">All changes saved</span>
          )}
        </div>
        <div className="zca-savebar-actions">
          <button
            type="button"
            className="zca-btn ghost"
            disabled={!canUndo || saving}
            onClick={handleUndo}
          >
            Undo
          </button>
          <button
            type="button"
            className="zca-btn ghost"
            disabled={!canRedo || saving}
            onClick={handleRedo}
          >
            Redo
          </button>
          <button
            type="button"
            className="zca-btn primary"
            disabled={!dirtyKeys.length || saving}
            onClick={save}
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ leads viewer ------------------------------ */

function LeadsPanel() {
  const isRemote = hasBackendApi();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(isRemote);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    if (!isRemote) {
      try {
        setLeads(
          JSON.parse(window.localStorage.getItem("zeakus_leads") || "[]")
        );
      } catch {
        setLeads([]);
      }
      return;
    }
    setLoading(true);
    try {
      const data = await adminApiRequest("cms/leads");
      setLeads(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isRemote]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleReviewed(item) {
    if (!isRemote) return;
    try {
      await adminApiRequest(`cms/leads/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_reviewed: !item.is_reviewed }),
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeLead(item) {
    if (!window.confirm(`Delete enquiry from ${item.full_name || item.mobile}?`)) return;
    try {
      await adminApiRequest(`cms/leads/${item.id}`, { method: "DELETE" });
      setNotice("Lead removed.");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="zca-panel">
      <p className="zca-intro">
        {isRemote
          ? "Historical enquiry records remain available here; new website enquiries are delivered to the ZEAKUS enquiry email inbox."
          : "New enquiries are sent to the ZEAKUS enquiry email inbox and are not stored in this browser."}
      </p>
      <Notice kind="error" onClose={() => setError("")}>{error}</Notice>
      <Notice kind="success" onClose={() => setNotice("")}>{notice}</Notice>

      <div className="zca-toolbar">
        <button type="button" className="zca-btn ghost" onClick={load}>
          Refresh
        </button>
        {!isRemote && leads.length > 0 && (
          <button
            type="button"
            className="zca-btn ghost danger"
            onClick={() => {
              if (window.confirm("Clear local enquiry log?")) {
                window.localStorage.removeItem("zeakus_leads");
                setLeads([]);
              }
            }}
          >
            Clear log
          </button>
        )}
      </div>

      {loading ? (
        <p className="zca-muted">Loading enquiries…</p>
      ) : leads.length === 0 ? (
        <p className="zca-empty">No demo or enquiry submissions logged yet.</p>
      ) : (
        <div className="zca-leads-table">
          {leads.map((item, idx) => (
            <div className="zca-lead-item" key={item.id || idx}>
              <div className="zca-lead-head">
                <strong>
                  {item.full_name || "Visitor"} · {item.course || "General"}
                </strong>
                <div className="zca-actions">
                  <span className={`zca-pill ${item.is_reviewed ? "off" : "on"}`}>
                    {(item.kind || "enquiry").toUpperCase()}
                    {isRemote ? (item.is_reviewed ? " · REVIEWED" : " · NEW") : ""}
                  </span>
                  {isRemote && (
                    <>
                      <button
                        type="button"
                        className="zca-btn ghost"
                        onClick={() => toggleReviewed(item)}
                      >
                        {item.is_reviewed ? "Mark New" : "Mark Reviewed"}
                      </button>
                      <button
                        type="button"
                        className="zca-btn ghost danger"
                        onClick={() => removeLead(item)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="zca-lead-meta">
                {item.mobile && <span>Phone: {item.mobile}</span>}
                {item.email && <span>Email: {item.email}</span>}
                {item.preferred_contact_method && (
                  <span>Via: {item.preferred_contact_method}</span>
                )}
                {item.preferred_demo_date && (
                  <span>Date: {item.preferred_demo_date}</span>
                )}
                {(item.created_at || item.submittedAt) && (
                  <span>
                    {new Date(item.created_at || item.submittedAt).toLocaleString("en-IN")}
                  </span>
                )}
              </div>
              {item.message && <small>{item.message}</small>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ backup & account ------------------------------ */

function BackupPanel() {
  const { exportConfig, importConfig } = useCms();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function handleExport() {
    try {
      const bundle = await exportConfig();
      const blob = new Blob([JSON.stringify(bundle, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cms-config.json";
      a.click();
      URL.revokeObjectURL(url);
      setNotice(
        "Exported cms-config.json! To bake edits permanently into a static/Vercel deploy, place it in public/cms-config.json."
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importConfig(JSON.parse(text));
      setNotice("Imported configuration and updated the website.");
    } catch (err) {
      setError(err.message || "Invalid JSON file.");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="zca-panel">
      <Notice kind="error" onClose={() => setError("")}>
        {error}
      </Notice>
      <Notice kind="success" onClose={() => setNotice("")}>
        {notice}
      </Notice>

      <div className="zca-card-box">
        <h3>Export &amp; Publish Website Config</h3>
        <p>
          Export all text edits, course/blog/mentor/gallery updates, and uploaded
          images/videos as a portable <code>cms-config.json</code> backup. Drop
          this file into <code>public/cms-config.json</code> before building to
          publish changes statically to everyone, or import it anytime to restore.
        </p>
        <div className="zca-toolbar">
          <button
            type="button"
            className="zca-btn primary"
            onClick={handleExport}
          >
            Export cms-config.json
          </button>
          <label className="zca-btn ghost">
            Import config JSON
            <input
              type="file"
              accept="application/json,.json"
              hidden
              onChange={handleImport}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

function AccountPanel() {
  const isRemote = hasBackendApi();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function save(e) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    try {
      if (isRemote) {
        await adminApiRequest("auth/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ new_password: password }),
        });
        setPassword("");
        setConfirm("");
        setNotice("Staff password updated in the backend database.");
      } else {
        await createLocalAdminAccount(username, password);
        setUsername("");
        setPassword("");
        setConfirm("");
        setNotice("Admin credentials updated successfully.");
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="zca-card-box">
      <h3>{isRemote ? "Change Staff Password" : "Update Local Admin Login"}</h3>
      <p>
        {isRemote
          ? "Update your password for the Django backend admin account. Manage additional staff accounts in Django /admin."
          : "Update the username and password used to unlock this admin dashboard in your browser."}
      </p>
      <Notice kind="error" onClose={() => setError("")}>
        {error}
      </Notice>
      <Notice kind="success" onClose={() => setNotice("")}>
        {notice}
      </Notice>
      <form className="zca-fields" onSubmit={save}>
        {!isRemote && (
          <div className="zca-field">
            <label>New Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
        )}
        <div className="zca-field">
          <label>New Password (min 8 characters)</label>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>
        <div className="zca-field">
          <label>Confirm Password</label>
          <PasswordInput
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
        </div>
        <div className="zca-form-actions">
          <button type="submit" className="zca-btn primary">
            Save Credentials
          </button>
        </div>
      </form>
    </div>
  );
}

/* ------------------------------ field schemas per section ------------------------------ */

const courseFields = [
  { type: "heading", label: "Course Card & Basics" },
  { name: "title", label: "Course Title", required: true },
  { name: "slug", label: "URL Slug", required: true, help: "e.g. hr-management (no spaces)" },
  { name: "cat", label: "Short Category Tag", required: true, help: "e.g. HR, Payroll, Accounting, Pharmacy" },
  { name: "cardCategory", label: "Filter Tab Category", help: "e.g. HR & Corporate" },
  { name: "badge", label: "Top Image Badge", help: "e.g. Corporate Cohort" },
  { name: "rating", label: "Rating", help: "e.g. 4.9" },
  { name: "reviews", label: "Reviews Count", help: "e.g. 420+" },
  { name: "img", label: "Course Card Photo", type: "image" },
  { name: "short", label: "Short Summary", type: "textarea", rows: 2 },
  { name: "cardDescription", label: "Courses Grid Description", type: "textarea", rows: 2 },
  { name: "cardDuration", label: "Duration Label", help: "e.g. 3 Months Comprehensive" },
  { name: "cardMode", label: "Learning Mode", help: "e.g. Hybrid (Classroom & Online)" },
  { name: "cardCertificate", label: "Certificate / Highlights Line" },
  { name: "tags", label: "Skill Tags", kind: "csv", help: "Comma-separated: SHRM Aligned, HRMS Tools" },

  { type: "heading", label: "Full Course Detail Page" },
  { name: "duration", label: "Detailed Duration" },
  { name: "mode", label: "Detailed Format" },
  { name: "who", label: "Who Should Attend", type: "textarea", rows: 2 },
  { name: "overview", label: "Detailed Overview", type: "textarea", rows: 3 },
  { name: "objectives", label: "Learning Objectives", type: "textarea", rows: 4, kind: "lines", help: "One objective per line." },
  { name: "syllabus", label: "Curriculum Modules", type: "textarea", rows: 5, kind: "pairs", help: "One module per line: Module Title | Topics covered" },
  { name: "outcomes", label: "Career Outcomes", type: "textarea", rows: 3, kind: "lines", help: "One outcome per line." },
  { name: "benefits", label: "Course Benefits", type: "textarea", rows: 4, kind: "lines", help: "One benefit per line." },
  { name: "faqs", label: "FAQs", type: "textarea", rows: 3, kind: "pairs", help: "One per line: Question | Answer" },

  { type: "heading", label: "Publishing" },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const featureFields = [
  { name: "title", label: "Title", required: true },
  { name: "text", label: "Description", type: "textarea", rows: 2, required: true },
  { name: "iconKey", label: "Icon", type: "select", options: [["GraduationCap", "Graduation Cap"], ["CalendarDays", "Calendar"], ["Rocket", "Rocket"], ["Award", "Award"], ["Monitor", "Monitor"], ["BriefcaseBusiness", "Briefcase"], ["ShieldCheck", "Shield"], ["Sparkles", "Sparkles"]] },
  { name: "color", label: "Icon Color", type: "select", options: [["purple", "Purple"], ["pink", "Pink"], ["orange", "Orange"]] },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const voiceFields = [
  { name: "name", label: "Student Name", required: true },
  { name: "role", label: "Course / Placement Role", required: true },
  { name: "tag", label: "Top Badge", help: "e.g. Success Story" },
  { name: "poster", label: "Poster Thumbnail", type: "image", required: true },
  { name: "src", label: "Testimonial Video", type: "video", required: true },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const mentorFields = [
  { name: "name", label: "Mentor Name", required: true },
  { name: "area", label: "Specialty Area", help: "e.g. GCC LABOR LAW & HR" },
  { name: "exp", label: "Experience Badge", help: "e.g. 14+ Yrs Exp" },
  { name: "role", label: "Description", type: "textarea", rows: 2, required: true },
  { name: "tags", label: "Tags (comma-separated)", kind: "csv" },
  { name: "img", label: "Photo", type: "image", required: true },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const videoGalleryFields = [
  { name: "title", label: "Title", required: true },
  { name: "tag", label: "Category Badge" },
  { name: "sub", label: "Subtitle", type: "textarea", rows: 2 },
  { name: "dur", label: "Duration Label", help: "e.g. 12 min" },
  { name: "img", label: "Cover Photo", type: "image", required: true },
  { name: "src", label: "Video File", type: "video", required: true },
  { name: "wide", label: "Wide Featured Card (spans bottom row)", type: "checkbox" },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const storyVideoFields = [
  { name: "title", label: "Title", required: true },
  { name: "tag", label: "Category Badge", help: "e.g. FINANCE or HEALTHCARE" },
  { name: "sub", label: "Subtitle", type: "textarea", rows: 2 },
  { name: "duration", label: "Duration Label", help: "e.g. 0:08" },
  { name: "img", label: "Cover Photo", type: "image", required: true },
  { name: "src", label: "Video File", type: "video", required: true },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const aboutStatFields = [
  { name: "number", label: "Metric Number", required: true, help: "e.g. 12,000+ or 94%" },
  { name: "label", label: "Label", required: true },
  { name: "description", label: "Description", type: "textarea", rows: 2 },
  { name: "color", label: "Color Style", type: "select", options: [["dark", "Dark Ink"], ["purple", "Brand Purple"]] },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const pillarFields = [
  { name: "number", label: "Tab Number", required: true, help: "e.g. PILLAR 01" },
  { name: "shortTitle", label: "Short Tab Title", required: true },
  { name: "title", label: "Full Panel Heading", required: true },
  { name: "description", label: "Description", type: "textarea", rows: 4 },
  { name: "features", label: "Bullet Features", type: "textarea", rows: 4, kind: "lines", help: "One feature per line." },
  { name: "tag", label: "Image Pill Label" },
  { name: "subtitle", label: "Image Sub-label" },
  { name: "footer", label: "Panel Footer Label" },
  { name: "image", label: "Panel Photo", type: "image" },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const partnerFields = [
  { name: "name", label: "Company Name", required: true },
  { name: "logo", label: "Logo Text / Mark", required: true, help: "e.g. Deloitte." },
  { name: "description", label: "Category Pill", required: true, help: "e.g. Audit & Advisory" },
  { name: "color", label: "Text Hex Color", help: "e.g. #222222" },
  { name: "type", label: "Pill Color", type: "select", options: [["purple", "Purple"], ["orange", "Orange"]] },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const alumniFields = [
  { name: "name", label: "Graduate Name", required: true },
  { name: "role", label: "Job Role", required: true },
  { name: "company", label: "Company & City", help: "Optional. Leave blank to hide the company line on the card." },
  { name: "salary", label: "Salary Package Badge", help: "e.g. AED 8,500/mo" },
  { name: "quote", label: "Quote", type: "textarea", rows: 2 },
  { name: "image", label: "Graduate Photo", type: "image", required: true, crop: { width: 674, height: 470 }, help: "Landscape head-and-shoulders photo. You can position and zoom it after choosing the file." },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const stepFields = [
  { name: "number", label: "Step Number", required: true, help: "e.g. 01" },
  { name: "title", label: "Step Title", required: true },
  { name: "description", label: "Description", type: "textarea", rows: 2 },
  { name: "color", label: "Hover Color Theme", type: "select", options: [["purple", "Deep Purple"], ["lavender", "Violet"], ["orange", "Warm Orange"], ["dark", "Dark Purple"]] },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const galleryFields = [
  { name: "title", label: "Caption Title", required: true },
  { name: "cat", label: "Category", required: true, help: "Classroom, Campus, Training, Workshops, Events" },
  { name: "img", label: "Photo", type: "image", required: true },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const blogFields = [
  { name: "title", label: "Article Title", required: true },
  { name: "slug", label: "URL Slug", required: true },
  { name: "cat", label: "Category", required: true },
  { name: "date", label: "Publish Date (YYYY-MM-DD)", required: true },
  { name: "read", label: "Reading Time", help: "e.g. 2 min read" },
  { name: "excerpt", label: "Short Excerpt", type: "textarea", rows: 2 },
  { name: "body", label: "Article Paragraphs", type: "textarea", rows: 7, kind: "paragraphs", help: "Separate paragraphs with a blank line." },
  { name: "img", label: "Cover Photo", type: "image", required: true },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

const helplineFields = [
  { name: "title", label: "Desk Title", required: true },
  { name: "description", label: "Description", type: "textarea", rows: 2 },
  { name: "phone", label: "Phone Number", required: true },
  { name: "link", label: "WhatsApp URL", type: "url" },
  { name: "iconKey", label: "Icon", type: "select", options: [["GraduationCap", "Admissions Cap"], ["Headphones", "Headphones"], ["BriefcaseBusiness", "Briefcase"], ["Phone", "Phone"]] },
  { name: "order", label: "Order", type: "number" },
  { name: "is_published", label: "Published on website", type: "checkbox" },
];

/* ------------------------------ shell tabs & navigation ------------------------------ */

function Tabs({ tabs }) {
  const [active, setActive] = useState(tabs[0].key);
  const { guardNavigation } = useAdminUnsaved();
  const tab = tabs.find((t) => t.key === active) || tabs[0];
  return (
    <div className="zca-panel">
      <div className="zca-tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={t.key === tab.key}
            className={t.key === tab.key ? "active" : ""}
            onClick={() => {
              if (t.key === tab.key) return;
              guardNavigation(() => setActive(t.key));
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div key={tab.key}>{tab.render()}</div>
    </div>
  );
}

const HOME_SECTIONS = [
  ["hero", "Top banner", ["Hero"], ["images", "reviews"]],
  ["features", "Feature cards", [], ["features"]],
  ["journey", "Career journey", ["Career Journey"], []],
  ["courses", "Featured courses", ["Featured Courses"], []],
  ["testimonials", "Student stories", ["Voices of Achievers"], ["voices"]],
  ["mentors", "Mentors", ["Mentors"], ["mentors"]],
  ["videos", "Campus life videos", ["Campus Life"], ["videos"]],
  ["insights", "Career insights", ["Practical Knowledge", "Career Insights"], ["storyVideos"]],
  ["admission", "Admission banner", ["Admission CTA", "Bottom Enquiry"], []],
];

function HomeSections({ tabs }) {
  const [open, setOpen] = useState(null);
  return (
    <div>
      <p className="zca-intro">Pick a part of the home page to change it. Use the button beside it to show or hide it.</p>
      {HOME_SECTIONS.map(([id, title, texts, parts]) => (
        <div key={id} style={{ border: "1px solid #e3e3ea", borderRadius: 10, marginBottom: 8, padding: 12 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
            <button type="button" className="zca-btn ghost" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}>
              {open === id ? "▾" : "▸"} {title}
            </button>
            <SectionVisPill page="home" section={id} label={title} />
          </div>
          {open === id && (
            <>
              {tabs.filter((t) => parts.includes(t.key)).map((t) => <div key={t.key}>{t.render()}</div>)}
              {texts.length > 0 && <TextPanel key={id} page="home" sectionPrefix={texts} simple />}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function PageSections({ tabs }) {
  const [open, setOpen] = useState(null);
  const rows = new Map();
  const row = (id, title, page) => {
    if (!rows.has(id)) rows.set(id, { id, title, page, panels: [], texts: [] });
    return rows.get(id);
  };
  let textEl = null;
  tabs.forEach((t) => {
    const el = t.render();
    if (el.type === TextPanel) textEl = el;
    else row(el.props.visSection || t.key, t.label, el.props.visPage).panels.push(el);
  });
  if (textEl) {
    const pages = [].concat(textEl.props.page);
    [...new Set(TEXT_MANIFEST.filter((e) => pages.includes(e.page)).map((e) => e.section))].forEach((name) => {
      const vis = SECTION_VIS_MAP[name];
      row(vis ? vis.section : name, vis?.label || name, vis?.page).texts.push(name);
    });
  }
  return (
    <div>
      <p className="zca-intro">Pick a part of the page to change it.</p>
      {[...rows.values()].map((r) => (
        <div key={r.id} style={{ border: "1px solid #e3e3ea", borderRadius: 10, marginBottom: 8, padding: 12 }}>
          <div style={{ display: "flex", gap: 8, justifyContent: "space-between", flexWrap: "wrap" }}>
            <button type="button" className="zca-btn ghost" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)}>
              {open === r.id ? "▾" : "▸"} {r.title}
            </button>
            {r.page && <SectionVisPill page={r.page} section={r.id} label={r.title} />}
          </div>
          {open === r.id && (
            <>
              {r.panels.map((el, i) => <div key={i}>{el}</div>)}
              {r.texts.length > 0 && <textEl.type {...textEl.props} key={r.id} intro={null} sectionPrefix={r.texts} simple />}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

const heroReviewFields = [
  { name: "name", label: "Student name", required: true },
  { name: "batch", label: "Course or batch" },
  { name: "rating", label: "Rating (out of 5)" },
  { name: "message", label: "What they said", required: true },
];

const SECTIONS = [
  {
    key: "home",
    label: "Home Page",
    hint: "Hero, backgrounds, videos, mentors, CTA",
    render: () => (
      <div className="zca-panel">
                <HomeSections
          tabs={[
            {
              key: "reviews",
              render: () => (
                <ResourcePanel
                  listKey="heroReviews"
                  noun="testimonial"
                  nounPlural="testimonials"
                  fields={heroReviewFields}
                  defaults={{ order: 0, is_published: true, rating: "5.0" }}
                  thumbField=""
                  renderMeta={(r) => r.batch}
                  intro="Add more student testimonials. They appear after the first five, which you edit in the text boxes below."
                />
              ),
            },
            {
              key: "images",
              label: "Backgrounds & Images",
              render: () => (
                <SlotPanel
                  groups={["home"]}
                  visPage="home"
                  visSection="hero"
                  visLabel="Hero Banner"
                  intro="Replace desktop & mobile hero background graphics, student illustrations, and Career Journey classroom photo."
                />
              ),
            },
            {
              key: "text",
              label: "Page Text & Reviews",
              render: () => (
                <TextPanel
                  page="home"
                  intro="Edit every heading, button, badge, testimonial quote/rating, stat number, and admission CTA copy on Home. Toggle section visibility directly on any section header."
                />
              ),
            },
            {
              key: "features",
              label: "Hero Highlights",
              render: () => (
                <ResourcePanel
                  listKey="features"
                  noun="highlight"
                  nounPlural="highlights"
                  fields={featureFields}
                  defaults={{ order: 0, is_published: true, iconKey: "GraduationCap", color: "purple" }}
                  thumbField=""
                  renderMeta={(f) => f.text}
                  visPage="home"
                  visSection="features"
                  visLabel="Feature cards section"
                  intro="The feature cards right below the Home hero."
                />
              ),
            },
            {
              key: "voices",
              label: "Voices of Achievers",
              render: () => (
                <ResourcePanel
                  listKey="testimonials"
                  noun="video story"
                  nounPlural="video stories"
                  fields={voiceFields}
                  defaults={{ order: 0, is_published: true, tag: "Success Story" }}
                  thumbField="poster"
                  renderMeta={(v) => v.role}
                  visPage="home"
                  visSection="testimonials"
                  visLabel="Voices of Achievers section"
                  intro="Scrolling video testimonials under 'Voices of Achievers'."
                />
              ),
            },
            {
              key: "mentors",
              label: "Mentors",
              render: () => (
                <ResourcePanel
                  listKey="mentors"
                  noun="mentor"
                  nounPlural="mentors"
                  fields={mentorFields}
                  defaults={{ order: 0, is_published: true }}
                  thumbField="img"
                  renderMeta={(m) => `${m.area}${m.exp ? ` · ${m.exp}` : ""}`}
                  visPage="home"
                  visSection="mentors"
                  visLabel="Mentors section"
                  intro="Faculty & mentors shown on the Home page."
                />
              ),
            },
            {
              key: "videos",
              label: "Campus Life Videos",
              render: () => (
                <ResourcePanel
                  listKey="videoGallery"
                  noun="video"
                  nounPlural="videos"
                  fields={videoGalleryFields}
                  defaults={{ order: 0, is_published: true }}
                  thumbField="img"
                  renderMeta={(v) => `${v.tag} · ${v.dur}`}
                  visPage="home"
                  visSection="videos"
                  visLabel="Campus Life section"
                  intro="Videos displayed in the 'Campus Life' showcase on the Home page."
                />
              ),
            },
            {
              key: "storyVideos",
              label: "Career Insights Videos",
              render: () => (
                <ResourcePanel
                  listKey="storyVideos"
                  noun="story video"
                  nounPlural="story videos"
                  fields={storyVideoFields}
                  defaults={{ order: 0, is_published: true }}
                  thumbField="img"
                  renderMeta={(v) => `${v.tag} · ${v.duration}`}
                  visPage="home"
                  visSection="insights"
                  visLabel="Career Insights section"
                  intro="Learner journey videos displayed under 'Career Insights & Stories' on the Home page."
                />
              ),
            },
          ]}
        />
      </div>
    ),
  },
  {
    key: "about",
    label: "About Page",
    hint: "Photo, text, mission, stats, pillars",
    render: () => (
      <div className="zca-panel">
        <details><summary>Show or hide the whole page or a section</summary><PageVisibilityBar page="about" title="Show / Hide About Page & Sections" /></details>
        <PageSections
          tabs={[
            {
              key: "images",
              label: "Banner Photo",
              render: () => (
                <SlotPanel
                  groups={["about"]}
                  visPage="about"
                  visSection="hero"
                  visLabel="About Hero section"
                  intro="Hero campus photo & caption card on the About page."
                />
              ),
            },
            {
              key: "text",
              label: "Page Text",
              render: () => (
                <TextPanel
                  page="about"
                  intro="Edit About Hero, Mission & Vision cards, Approach intro, Syllabus URL, and bottom banner text."
                />
              ),
            },
            {
              key: "stats",
              label: "Statistics",
              render: () => (
                <ResourcePanel
                  listKey="aboutStats"
                  noun="statistic"
                  nounPlural="statistics"
                  fields={aboutStatFields}
                  defaults={{ order: 0, is_published: true, color: "purple" }}
                  thumbField=""
                  renderMeta={(s) => `${s.number} — ${s.label}`}
                  visPage="about"
                  visSection="stats"
                  visLabel="Statistics cards section"
                  intro="The 4 institutional metrics below the About Hero."
                />
              ),
            },
            {
              key: "pillars",
              label: "Approach Pillars",
              render: () => (
                <ResourcePanel
                  listKey="aboutPillars"
                  noun="pillar"
                  nounPlural="pillars"
                  fields={pillarFields}
                  defaults={{ order: 0, is_published: true }}
                  thumbField="image"
                  renderMeta={(p) => `${p.number} · ${p.shortTitle}`}
                  visPage="about"
                  visSection="approach"
                  visLabel="Curriculum / Approach section"
                  intro="Interactive pillar tabs under 'Our Approach: How We Prepare You'."
                />
              ),
            },
          ]}
        />
      </div>
    ),
  },
  {
    key: "courses",
    label: "Courses Page",
    hint: "Programs, syllabus, detail text",
    render: () => (
      <div className="zca-panel">
        <details><summary>Show or hide the whole page or a section</summary><PageVisibilityBar page={["courses", "coursedetail"]} title="Show / Hide Courses & Course Detail Sections" /></details>
        <PageSections
          tabs={[
            {
              key: "list",
              label: "Programs & Syllabus",
              render: () => (
                <ResourcePanel
                  listKey="courses"
                  noun="course"
                  nounPlural="courses"
                  fields={courseFields}
                  defaults={{ order: 0, is_published: true, cat: "Career Track" }}
                  thumbField="img"
                  renderMeta={(c) => `${c.cardCategory || c.cat} · ${c.cardDuration || c.duration}`}
                  visPage="courses"
                  visSection="list"
                  visLabel="Course list section"
                  intro="Manage courses shown across Homepage Featured Courses, /courses, Course Detail pages, Footer, and Lead forms."
                />
              ),
            },
            {
              key: "text",
              label: "Page & Detail Text",
              render: () => (
                <TextPanel
                  page="courses"
                  intro="Edit Courses Hero, Employer cards, Free Counselling CTA, and Course Detail page headings & buttons."
                />
              ),
            },
          ]}
        />
      </div>
    ),
  },
  {
    key: "placements",
    label: "Placements Page",
    hint: "Banner, stats, partners, alumni, steps",
    render: () => (
      <div className="zca-panel">
        <details><summary>Show or hide the whole page or a section</summary><PageVisibilityBar page="placements" title="Show / Hide Placements Page & Sections" /></details>
        <PageSections
          tabs={[
            {
              key: "images",
              label: "Hero Banner",
              render: () => (
                <SlotPanel
                  groups={["placements"]}
                  visPage="placements"
                  visSection="hero"
                  visLabel="Placements Hero section"
                  intro="Main banner photo on the Placements page."
                />
              ),
            },
            {
              key: "text",
              label: "Page Text & Impact Stats",
              render: () => (
                <TextPanel
                  page="placements"
                  intro="Edit Placements Hero, Impact Stat values/labels, Career Pathway heading, and Employer Network text."
                />
              ),
            },
            {
              key: "partners",
              label: "Hiring Partners",
              render: () => (
                <ResourcePanel
                  listKey="partners"
                  noun="partner"
                  nounPlural="partners"
                  fields={partnerFields}
                  defaults={{ order: 0, is_published: true, type: "purple", color: "#222222" }}
                  thumbField=""
                  renderMeta={(p) => `${p.description}`}
                  visPage="placements"
                  visSection="partners"
                  visLabel="Hiring Partners section"
                  intro="Partner company tiles under 'Our Trusted Hiring Partners'."
                />
              ),
            },
            {
              key: "alumni",
              label: "Placed Achievers",
              render: () => (
                <ResourcePanel
                  listKey="alumni"
                  noun="achiever"
                  nounPlural="achievers"
                  fields={alumniFields}
                  defaults={{ order: 0, is_published: true }}
                  thumbField="image"
                  renderMeta={(a) => `${a.role} · ${a.salary}`}
                  visPage="placements"
                  visSection="alumni"
                  visLabel="Placed Achievers section"
                  intro="Graduate placement cards under 'Placed Achievers'."
                />
              ),
            },
            {
              key: "steps",
              label: "Career Pathway Steps",
              render: () => (
                <ResourcePanel
                  listKey="pathwaySteps"
                  noun="step"
                  nounPlural="steps"
                  fields={stepFields}
                  defaults={{ order: 0, is_published: true, color: "purple" }}
                  thumbField=""
                  renderMeta={(s) => `${s.number} · ${s.description}`}
                  visPage="placements"
                  visSection="pathway"
                  visLabel="4-Step Pathway section"
                  intro="The 4 hover-color cards under '4-Step Career Pathway'."
                />
              ),
            },
          ]}
        />
      </div>
    ),
  },
  {
    key: "gallery",
    label: "Gallery Page",
    hint: "Photos, hero image & categories",
    render: () => (
      <div className="zca-panel">
        <details><summary>Show or hide the whole page or a section</summary><PageVisibilityBar page="gallery" title="Show / Hide Gallery Page & Sections" /></details>
        <PageSections
          tabs={[
            {
              key: "photos",
              label: "Gallery Photos",
              render: () => (
                <ResourcePanel
                  listKey="gallery"
                  noun="photo"
                  nounPlural="photos"
                  fields={galleryFields}
                  defaults={{ order: 0, is_published: true, cat: "Campus" }}
                  thumbField="img"
                  renderMeta={(g) => g.cat}
                  visPage="gallery"
                  visSection="list"
                  visLabel="Gallery grid section"
                  intro="Photos displayed in /gallery and lightbox viewer."
                />
              ),
            },
            {
              key: "banner",
              label: "Hero Image",
              render: () => (
                <SlotPanel
                  groups={["gallery"]}
                  visPage="gallery"
                  visSection="hero"
                  visLabel="Gallery Hero section"
                  intro="Featured hero photo on the Gallery page."
                />
              ),
            },
            {
              key: "text",
              label: "Page Text",
              render: () => (
                <TextPanel
                  page="gallery"
                  intro="Edit headings, category filter labels, and buttons on the Gallery page."
                />
              ),
            },
          ]}
        />
      </div>
    ),
  },
  {
    key: "blogs",
    label: "Blogs Page",
    hint: "Articles, cover photos & sharing",
    render: () => (
      <div className="zca-panel">
        <details><summary>Show or hide the whole page or a section</summary><PageVisibilityBar page={["blogs", "blogdetail"]} title="Show / Hide Blogs & Article Page Sections" /></details>
        <PageSections
          tabs={[
            {
              key: "articles",
              label: "Blog Articles",
              render: () => (
                <ResourcePanel
                  listKey="blogs"
                  noun="article"
                  nounPlural="articles"
                  fields={blogFields}
                  defaults={{ order: 0, is_published: true, read: "2 min read", date: new Date().toISOString().slice(0, 10) }}
                  thumbField="img"
                  renderMeta={(b) => `${b.cat} · ${b.date}`}
                  visPage="blogs"
                  visSection="list"
                  visLabel="Blog articles section"
                  intro="Add, edit, hide, or remove articles displayed in /blogs."
                />
              ),
            },
            {
              key: "banner",
              label: "Hero Image",
              render: () => (
                <SlotPanel
                  groups={["blogs"]}
                  visPage="blogs"
                  visSection="hero"
                  visLabel="Blogs Hero section"
                  intro="Featured hero photo in the Blogs / Knowledge Centre."
                />
              ),
            },
            {
              key: "text",
              label: "Page & Article Text",
              render: () => (
                <TextPanel
                  page="blogs"
                  intro="Edit Blogs page headings, filter pills, search placeholder, and Blog Article page wording."
                />
              ),
            },
          ]}
        />
      </div>
    ),
  },
  {
    key: "contact",
    label: "Contact Page",
    hint: "Campus photo, GET IN TOUCH form, helplines",
    render: () => (
      <div className="zca-panel">
        <details><summary>Show or hide the whole page or a section</summary><PageVisibilityBar page="contact" title="Show / Hide Contact Page & Sections" /></details>
        <PageSections
          tabs={[
            {
              key: "text",
              label: "Page Text & Enquiry Form",
              render: () => (
                <TextPanel
                  page="contact"
                  intro="Edit Contact Hero, Campus location details labels, GET IN TOUCH enquiry form header, form fields, and confirmation messages."
                />
              ),
            },
            {
              key: "images",
              label: "Campus Photo",
              render: () => (
                <SlotPanel
                  groups={["contact"]}
                  visPage="contact"
                  visSection="hero"
                  visLabel="Contact Hero section"
                  intro="Campus photo and overlay caption on the Contact Us hero."
                />
              ),
            },
            {
              key: "helplines",
              label: "Specialized Helplines",
              render: () => (
                <ResourcePanel
                  listKey="helplines"
                  noun="helpline"
                  nounPlural="helplines"
                  fields={helplineFields}
                  defaults={{ order: 0, is_published: true, iconKey: "GraduationCap" }}
                  thumbField=""
                  renderMeta={(h) => `${h.phone}`}
                  visPage="contact"
                  visSection="helpline"
                  visLabel="Specialized Helplines section"
                  intro="Support desk cards at the bottom of the Contact Us page."
                />
              ),
            },
          ]}
        />
      </div>
    ),
  },
  {
    key: "popups",
    label: "Popups & Modals",
    hint: "Admissions welcome, Demo, Enquire, Video",
    render: () => (
      <div className="zca-panel">
        <PageVisibilityBar
          page="site"
          includeSections={["admissions_popup"]}
          title="Show / Hide Admissions Welcome Popup"
        />
        <Tabs
          tabs={[
          {
            key: "admissions",
            label: "Admissions Welcome Popup",
            render: () => (
              <TextPanel
                page="site"
                sectionPrefix={["Admissions Welcome Popup"]}
                intro="Edit the 'Admissions Have Started!' popup that appears automatically: badge, headline, stats (Next Batch, Format, Placement), input placeholder, buttons, errors, and confirmation text."
              />
            ),
          },
          {
            key: "demo",
            label: "Book a Demo & Enquire Modals",
            render: () => (
              <TextPanel
                page="site"
                sectionPrefix={["Book a Demo Popup"]}
                intro="Edit every heading, perk bullet, contact method chip, time slot (one per line), field label, placeholder, loading/submit button, error, and success confirmation inside Book a Demo & Enquire Now popups."
              />
            ),
          },
          {
            key: "video",
            label: "Video & Shared Popups",
            render: () => (
              <TextPanel
                page="site"
                sectionPrefix={["Video Popup", "Shared Page Labels"]}
                intro="Edit video unavailable messages and shared breadcrumb/popup labels."
              />
            ),
          },
        ]}
        />
      </div>
    ),
  },
  {
    key: "policies",
    label: "Policies & Extra Pages",
    hint: "Privacy, Terms, Refund, Careers, Hire, 404",
    render: () => (
      <Tabs
        tabs={[
          {
            key: "policy",
            label: "Privacy, Terms & Refund",
            render: () => (
              <div className="zca-panel">
                <PageVisibilityBar
                  page={["privacy", "terms", "refund-policy"]}
                  title="Show / Hide Policy Pages"
                />
                <TextPanel
                  page="policy"
                  intro="Edit Privacy Policy, Terms of Service, and Refund & Cancellation Policy. Start each section with '## Heading' on its own line, then its paragraph below, and leave a blank line between sections. Use {email} or {phone} to pull your global contact info automatically. Leave Optional Notice Banner blank to hide it."
                />
              </div>
            ),
          },
          {
            key: "careers",
            label: "Careers Page",
            render: () => (
              <div className="zca-panel">
                <PageVisibilityBar page="careers" title="Show / Hide Careers Page & Sections" />
                <TextPanel
                  page="other"
                  sectionPrefix="Careers Page"
                  intro="Edit all headings, role cards, openings text, and CTA wording on the /careers page."
                />
              </div>
            ),
          },
          {
            key: "hire",
            label: "Hire Graduates Page",
            render: () => (
              <div className="zca-panel">
                <PageVisibilityBar page="hire" title="Show / Hide Hire Graduates Page & Sections" />
                <TextPanel
                  page="other"
                  sectionPrefix="Hire Our Graduates Page"
                  intro="Edit all headings, employer benefit cards, and contact banners on the /hire page."
                />
              </div>
            ),
          },
          {
            key: "notfound",
            label: "404 Page",
            render: () => (
              <TextPanel
                page="other"
                sectionPrefix="404 Page"
                intro="Edit the 'Page not found' message and button labels."
              />
            ),
          },
        ]}
      />
    ),
  },
  {
    key: "leads",
    label: "Enquiries",
    hint: "Demo bookings & leads",
    render: () => <LeadsPanel />,
  },
  {
    key: "site",
    label: "Header, Footer & Contact",
    hint: "Logos, menus, contact info, backup",
    render: () => (
      <div className="zca-panel">
        <PageVisibilityBar
          page="site"
          includeSections={["whatsapp_float", "footer"]}
          title="Show / Hide Floating WhatsApp & Footer"
        />
        <Tabs
          tabs={[
          {
            key: "contact",
            label: "Contact & WhatsApp",
            render: () => (
              <TextPanel
                page="site"
                only="settings"
                sectionPrefix={["Contact Details", "Social Links"]}
                intro="Update global phone numbers, WhatsApp destination, email, enquiry alert email, campus address, and Instagram link everywhere at once."
              />
            ),
          },
          {
            key: "logos",
            label: "Logos",
            render: () => (
              <SlotPanel
                groups={["site"]}
                intro="Replace Header logo mark or Footer white logo crest (also used in Loading screen and Popups)."
              />
            ),
          },
          {
            key: "header",
            label: "Header & Navbar",
            render: () => (
              <TextPanel
                page="site"
                sectionPrefix={["Brand & Navigation", "Navbar Menu Links"]}
                intro="Edit the brand wordmark next to the Header logo, every navigation menu item, and the top-right action button."
              />
            ),
          },
          {
            key: "footer",
            label: "Footer",
            render: () => (
              <TextPanel
                page="site"
                only="text"
                sectionPrefix={["Footer"]}
                intro="Edit every part of the website footer: tagline, status, column headings, software chips (one per line), copyright line, and bottom links. Programs fill automatically from Courses; contact details & Instagram come from 'Contact & WhatsApp'."
              />
            ),
          },
          {
            key: "backup",
            label: "Backup (Export / Import)",
            render: () => <BackupPanel />,
          },
          {
            key: "account",
            label: "Account",
            render: () => <AccountPanel />,
          },
        ]}
        />
      </div>
    ),
  },
];

/* ------------------------------ login / first-run setup ------------------------------ */

function LoginScreen({ onLoggedIn, initialError = "" }) {
  const needsSetup = !hasLocalAdminAccount();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (initialError) setError(initialError);
  }, [initialError]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (needsSetup) {
        if (password !== confirm) {
          throw new Error("Passwords do not match.");
        }
        await createLocalAdminAccount(username, password);
      } else {
        await loginAdmin(username, password);
      }
      onLoggedIn();
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="zca-login">
      <form onSubmit={submit}>
        <div className="zca-login-brand">
          <img src="/images/logo.png" alt="Zeakus Institution" />
          <h1>Zeakus Admin</h1>
        </div>
        <p>
          {needsSetup
            ? "First-time setup: create an admin username and password to manage all website pages."
            : "Website CMS — sign in with your admin credentials."}
        </p>
        <Notice kind="error" onClose={() => setError("")}>
          {error}
        </Notice>
        <label>
          Username
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
        </label>
        <label>
          Password
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={needsSetup ? "new-password" : "current-password"}
          />
        </label>
        {needsSetup && (
          <label>
            Confirm Password
            <PasswordInput
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </label>
        )}
        <button type="submit" className="zca-btn primary" disabled={busy}>
          {busy
            ? "Please wait…"
            : needsSetup
            ? "Create Account & Sign In"
            : "Sign In"}
        </button>
        <a href="/" className="zca-back">
          ← Back to website
        </a>
        <small className="zca-build">{ADMIN_BUILD}</small>
      </form>
    </div>
  );
}

/* ------------------------------ root page ------------------------------ */

function AdminWorkspace({ onSignOut }) {
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const { hasUnsavedChanges, guardNavigation } = useAdminUnsaved();

  const section = SECTIONS.find((s) => s.key === active) || SECTIONS[0];

  return (
    <div className="zca-shell">
      {menuOpen && (
        <button
          type="button"
          className="zca-backdrop"
          aria-label="Close admin menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`zca-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="zca-brand">
          <img src="/images/logo-white.png" alt="Zeakus" />
          <div>
            <strong>Zeakus CMS</strong>
            <span>Website Admin</span>
          </div>
        </div>

        <nav>
          {SECTIONS.map((s) => (
            <button
              type="button"
              key={s.key}
              className={s.key === active ? "active" : ""}
              onClick={() => {
                setMenuOpen(false);
                if (s.key === active) return;
                guardNavigation(() => {
                  setActive(s.key);
                });
              }}
            >
              <strong>{s.label}</strong>
              <span>{s.hint}</span>
            </button>
          ))}
        </nav>

        <div className="zca-sidebar-foot">
          <a href="/" target="_blank" rel="noreferrer">
            View website ↗
          </a>
          <small className="zca-build">{ADMIN_BUILD}</small>
          <button
            type="button"
            onClick={() => {
              guardNavigation(onSignOut, {
                title: "Sign out with unsaved changes?",
                message:
                  "You have unsaved edits. Signing out will discard them without modifying the website.",
                confirmLabel: "Sign out & discard",
              });
            }}
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="zca-main">
        <header className="zca-topbar">
          <button
            type="button"
            className="zca-menu"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle admin menu"
            aria-expanded={menuOpen}
          >
            ☰
          </button>
          <h1>{section.label}</h1>
          <div className="zca-topbar-right">
            {hasUnsavedChanges && (
              <span className="zca-dirty-pill">Unsaved changes</span>
            )}
            <HelpButton
              open={helpOpen}
              onClick={() => setHelpOpen((prev) => !prev)}
            />
          </div>
        </header>

        <div className="zca-content" key={active}>
          {section.render()}
        </div>
      </main>

      <HelpPanel
        open={helpOpen}
        activeSection={active}
        onClose={() => setHelpOpen(false)}
      />
    </div>
  );
}

export default function AdminPage() {
  const { reloadAdminCms } = useCms();
  const [loggedIn, setLoggedIn] = useState(isAdminAuthenticated);
  const [sessionNotice, setSessionNotice] = useState("");

  useEffect(() => {
    const onExpired = () => {
      setSessionNotice("Your admin session expired. Please sign in again.");
      setLoggedIn(false);
    };
    window.addEventListener("zeakus_auth_expired", onExpired);
    return () => window.removeEventListener("zeakus_auth_expired", onExpired);
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    verifyAdminSession().then((ok) => {
      if (ok && hasBackendApi()) reloadAdminCms();
    });
  }, [loggedIn, reloadAdminCms]);

  useEffect(() => {
    document.title = "Zeakus Institution — Website Admin";
    let robots = document.head.querySelector('meta[name="robots"]');
    const prev = robots?.getAttribute("content");
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, nofollow");
    return () => {
      if (prev) robots.setAttribute("content", prev);
      else robots.remove();
    };
  }, []);

  if (!loggedIn) {
    return (
      <LoginScreen
        initialError={sessionNotice}
        onLoggedIn={() => {
          setSessionNotice("");
          setLoggedIn(true);
          reloadAdminCms();
        }}
      />
    );
  }

  return (
    <AdminUnsavedProvider>
      <AdminWorkspace
        onSignOut={() => {
          logoutAdmin();
          setLoggedIn(false);
        }}
      />
    </AdminUnsavedProvider>
  );
}
